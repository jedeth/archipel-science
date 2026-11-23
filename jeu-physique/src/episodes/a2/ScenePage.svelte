<!--
  STATION A2 — ÉTAPE 6 : « LA PAGE »
  ==================================
  Quatre scènes. LE TABLEUR D'ABORD, la formule ensuite (décision du 23 novembre 2026) :

    Scène 1 — la règle de A1, dans la colonne C. Elle dit jusqu'où va la masse… à peu près :
              le sommet tombe entre deux images.
    Scène 2 — les flèches qui tournent. Deux annonces à Giac : la vitesse d'un cosinus,
              puis son changement de vitesse. La troisième flèche est à l'opposé de la
              première : c'est l'équation du ressort.
    Scène 3 — la cadence : la racine de k ÷ m, demandée à Giac avec les unités.
    Scène 4 — la formule. Giac la donne ; le joueur l'écrit dans la colonne D et la
              recopie ; elle passe par toutes les images. Puis il calcule le sommet que
              ni le film ni la règle ne montraient.

  Une formule fausse n'est pas refusée : un diagnostic dit ce qu'elle donne, et le
  graphique montre où elle mène.

  Ce qui est fait reste écrit sur la page de calcul. Si le joueur s'arrête, il reprend à
  la première scène dont la ligne manque.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, étape 6.
-->
<script>
  import { onDestroy } from "svelte";
  import Tableur from "../../composants/Tableur.svelte";
  import NuageDePoints from "../../composants/NuageDePoints.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Page from "../a1/Page.svelte";
  import Annonce from "../a1/Annonce.svelte";
  import Fleches from "./Fleches.svelte";
  import { calculerLaFeuille } from "../../lib/tableur.js";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { positionLancee } from "../../lib/film.js";
  import { ecrire, pointsDUneColonne } from "../analytique/outils.js";
  import {
    RAIDEUR, MASSE_EN_KG, DEPART, ELAN, LECTURES, IMAGE_LA_PLUS_LOINTAINE,
    COLONNES, PREMIERE_LIGNE, DERNIERE_LIGNE, CIBLES, CONSIGNES, FONCTIONS, feuilleDeDepart, instantDeLaLigne,
    diagnosticDeLaRegle, diagnosticDeLaFormule, diagnosticDuSommet, colonne,
    ANNONCE_VITESSE, ANNONCE_CHANGEMENT, ANNONCE_CADENCE, ANNONCE_FORMULE,
    RAPPEL_DU_PARI, TEXTES_DU_GRAPHIQUE, CADRE
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    pari = null,              // l'identifiant du pari ("trois", "quatre", "six"), ou null
    auContinuer = () => {}    // appelée à la fin de la scène 4
  } = $props();

  // ---- La feuille du tableur ---------------------------------------------------------
  // On reprend celle qui est rangée avec la page ; sinon on part de la feuille de départ.
  // svelte-ignore state_referenced_locally
  let feuille = $state.raw(Object.keys(page.feuille).length > 0 ? page.feuille : feuilleDeDepart());

  // Le tableur prévient quand le joueur écrit ou recopie : on garde la feuille, et on la range.
  function changerLaFeuille(nouvelle) {
    feuille = nouvelle;
    page.rangerLaFeuille(nouvelle);
  }

  // Ce que valent toutes les cases, recalculé à chaque changement de la feuille.
  let valeurs = $derived(calculerLaFeuille(feuille));

  // ---- Où en est chaque scène, lu sur la feuille ---------------------------------------
  let dRegle = $derived(diagnosticDeLaRegle(valeurs[CIBLES.regle.cellule] ?? null));
  let colonneC = $derived(colonne(valeurs, "C"));
  let regleRecopiee = $derived(dRegle.juste && colonneC.every((position) => position !== null));
  // Le plus grand nombre de la colonne de la règle, et l'image où il se trouve.
  let sommetDeLaRegle = $derived(regleRecopiee ? Math.max(...colonneC) : null);
  let imageDuSommet = $derived(regleRecopiee ? colonneC.indexOf(sommetDeLaRegle) : null);

  let dFormule = $derived(diagnosticDeLaFormule(valeurs));
  let dSommet = $derived(diagnosticDuSommet(valeurs[CIBLES.sommet.cellule] ?? null));

  // ---- La scène en cours ------------------------------------------------------------------
  // Une scène est finie quand sa ligne est écrite sur la page.
  function fait(cle) {
    return page.lignes.some((ligne) => ligne.cle === cle);
  }
  // Si le joueur reprend la station, on repart de la première scène qui n'est pas finie.
  // svelte-ignore state_referenced_locally
  let scene = $state(!fait("regle") ? 1 : !fait(ANNONCE_CHANGEMENT.cle) ? 2 : !fait(ANNONCE_CADENCE.cle) ? 3 : 4);

  // Scène 2 : où en est-on avec les flèches ?  0 : la flèche seule ; 1 : l'annonce de la
  // vitesse ; 2 : l'annonce du changement ; 3 : la conclusion.
  let pasDesFleches = $state(0);
  // Scène 3 : Giac a-t-il donné la cadence ?
  let cadenceRendue = $state(false);
  // Scène 4 : "annonce" (demander la formule à Giac), "colonne" (l'écrire et la recopier),
  // "sommet" (calculer le plus loin).
  // svelte-ignore state_referenced_locally
  let phase = $state(!fait(ANNONCE_FORMULE.cle) ? "annonce" : !fait("formule") ? "colonne" : "sommet");

  // La case choisie dans le tableur.
  // svelte-ignore state_referenced_locally
  let choisie = $state(scene === 1 ? CIBLES.regle.cellule : phase === "sommet" ? CIBLES.sommet.cellule : CIBLES.formule.cellule);

  // Quelles cases le joueur a-t-il le droit de modifier ? Celles de la scène en cours.
  function modifiable(nom) {
    const lettre = nom[0];
    const ligne = Number(nom.slice(1));          // slice(1) retire la lettre : "C4" donne 4
    if (scene === 1) return lettre === "C" && ligne >= 4;
    if (scene === 4 && phase === "colonne") return lettre === "D";
    if (scene === 4 && phase === "sommet") return nom === CIBLES.sommet.cellule;
    return false;
  }

  // Jusqu'où peut-on recopier une case ? Seule la case cible de la scène se recopie.
  function finDeRecopie(nom) {
    if (scene === 1 && nom === CIBLES.regle.cellule) return CIBLES.regle.finDeRecopie;
    if (scene === 4 && phase === "colonne" && nom === CIBLES.formule.cellule) return CIBLES.formule.finDeRecopie;
    return null;
  }

  // ---- Le graphique ---------------------------------------------------------------------------
  let graphiqueVisible = $state(true);

  // L'instant d'une ligne du tableur : l'abscisse de ses points.
  function points(lettre) {
    return pointsDUneColonne(valeurs, lettre, PREMIERE_LIGNE, DERNIERE_LIGNE, instantDeLaLigne);
  }

  // La formule calculée à tous les instants, et pas seulement à ceux du film : deux cents
  // points très serrés, qui dessinent une courbe. Elle ne sert qu'à la fin (le sommet).
  const COURBE = Array.from({ length: 201 }, (rien, i) => {
    const t = i * 0.005;
    return { x: t, y: positionLancee(RAIDEUR, MASSE_EN_KG, DEPART, ELAN, t) };
  });

  // Les séries du graphique, selon la scène : le film, puis la colonne dont on s'occupe.
  let series = $derived.by(() => {
    const T = TEXTES_DU_GRAPHIQUE;
    const film = { nom: T.film, couleur: "lue", points: points("B") };
    if (scene === 1) {
      return [film, { nom: T.regle, couleur: "action", creux: true, points: points("C") }];
    }
    const liste = [];
    // À la dernière phase, la courbe continue de la formule passe derrière les points.
    if (phase === "sommet") liste.push({ nom: T.courbe, couleur: "calculee", ligne: true, points: COURBE });
    liste.push(film, { nom: T.formule, couleur: "action", creux: true, points: points("D") });
    return liste;
  });

  // ---- Les flèches de la scène 2 : elles tournent, au ralenti ---------------------------------
  const horloge = creerHorloge();
  const CADENCE_DU_DESSIN = 1.6;      // en radians par seconde : un tour en quatre secondes environ
  function tourner() {
    if (horloge.etat.enMarche) horloge.arreter();
    else horloge.demarrer({ depuis: horloge.etat.temps });      // on repart d'où l'on s'était arrêté
  }
  onDestroy(horloge.arreter);

  // ---- Passer d'une scène à l'autre, en écrivant sur la page ce qui vient d'être fait ----------
  function finDeLaRegle() {
    page.ajouter({
      cle: "regle", origine: "toi",
      texte: "La règle (case C4) : " + feuille.C4 + ". Au plus loin : " + ecrire(sommetDeLaRegle, 2) +
        " cm, à l'image " + imageDuSommet + ". Le film : " + ecrire(LECTURES[IMAGE_LA_PLUS_LOINTAINE], 2) + " cm.",
    });
    scene = 2;
    window.scrollTo(0, 0);
  }
  function finDesFleches() {
    horloge.arreter();
    scene = 3;
    window.scrollTo(0, 0);
  }
  function finDeLaCadence() {
    scene = 4;
    choisie = CIBLES.formule.cellule;
    window.scrollTo(0, 0);
  }
  function finDeLaFormule() {
    page.ajouter({
      cle: "formule", origine: "toi",
      texte: "La formule (case D2) : " + feuille.D2 + ". Recopiée, elle passe par toutes les images du film.",
    });
    phase = "sommet";
    choisie = CIBLES.sommet.cellule;
    window.scrollTo(0, 0);
  }
  function finDuSommet() {
    page.ajouter({
      cle: "sommet", origine: "toi",
      texte: "Le plus loin (case E2) : " + feuille.E2 + "  →  " + ecrire(valeurs.E2, 3) + " cm",
    });
    auContinuer();
  }
</script>

<!--
  UN « SNIPPET » : un morceau d'affichage écrit une seule fois et posé plusieurs fois avec
  {@render …}. Ici, le bouton qui masque le graphique, le graphique et sa note.
-->
{#snippet leGraphique(note)}
  <button class="bascule" aria-expanded={graphiqueVisible}
          onclick={() => { graphiqueVisible = !graphiqueVisible; }}>
    {graphiqueVisible ? "Masquer le graphique" : "Montrer le graphique"}
  </button>
  {#if graphiqueVisible}
    <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.axeDuTemps} titreY={TEXTES_DU_GRAPHIQUE.axe}
                   bornes={CADRE} hauteur={170} {series}
                   description={TEXTES_DU_GRAPHIQUE.description} />
    <p class="ecran-note">{note}</p>
  {/if}
{/snippet}

<!-- Le tableur est le même dans toutes les scènes : seul change ce qu'on a le droit d'y écrire. -->
{#snippet leTableur()}
  <Tableur colonnes={COLONNES} derniereLigne={DERNIERE_LIGNE} {feuille} auChangement={changerLaFeuille}
           {modifiable} {finDeRecopie} fonctions={FONCTIONS} bind:choisie />
{/snippet}

<div class="ecran">
  {#if scene === 1}
    <div class="ecran-consigne">
      <strong>Scène 1 — la règle d'abord.</strong> {CONSIGNES.regle}
    </div>
    <div class="ecran-panneau">
      {@render leGraphique(TEXTES_DU_GRAPHIQUE.noteRegle)}
      {@render leTableur()}
      <!-- Le diagnostic n'apparaît que lorsque quelque chose est écrit dans la case. -->
      {#if feuille.C4 !== undefined}
        <p class="ecran-encadre" aria-live="polite">{dRegle.texte}</p>
      {/if}
      {#if regleRecopiee}
        <div class="ecran-encadre" aria-live="polite">
          <p>Ta colonne monte jusqu'à <strong>{ecrire(sommetDeLaRegle, 2)} cm</strong>, à l'image {imageDuSommet}.
            Le film dit {ecrire(LECTURES[IMAGE_LA_PLUS_LOINTAINE], 2)} cm.</p>
          <p>Mais le vrai sommet tombe entre deux images : ni le film ni la règle ne le montrent.</p>
          {#if pari !== null}<p>{RAPPEL_DU_PARI[pari]}</p>{/if}
        </div>
        <button class="bouton-principal" onclick={finDeLaRegle}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 2}
    <div class="ecran-consigne">
      <strong>Scène 2 — la flèche qui tourne.</strong> Une flèche tourne à la cadence ω. Son
      ombre sur la règle est en cos(ωt), comme la masse. Que valent la vitesse et le
      changement de vitesse de cette ombre ?
    </div>

    <Fleches angle={0.6 + CADENCE_DU_DESSIN * horloge.etat.temps}
             vitesse={pasDesFleches >= 2} changement={pasDesFleches >= 3} />

    <div class="ecran-panneau">
      <button class="bouton-secondaire" onclick={tourner}>
        {horloge.etat.enMarche ? "Arrêter la flèche" : "Faire tourner la flèche (au ralenti)"}
      </button>

      {#if pasDesFleches === 0}
        <p class="ecran-encadre">Le rond, sur la règle, est l'ombre de la flèche. Quand la flèche tourne, il va et vient.</p>
        <button class="bouton-principal" onclick={() => { pasDesFleches = 1; }}>Chercher la vitesse</button>
      {:else if pasDesFleches === 1}
        <Annonce annonce={ANNONCE_VITESSE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { pasDesFleches = 2; }} />
      {:else if pasDesFleches === 2}
        <p class="ecran-encadre" aria-live="polite">
          La vitesse est en −ω × sin(ωt). C'est l'ombre d'une seconde flèche, ω fois plus
          longue, <strong>un quart de tour en avance</strong> sur la première : le carré, sur la règle.
        </p>
        <Annonce annonce={ANNONCE_CHANGEMENT} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { pasDesFleches = 3; }} />
      {:else}
        <div class="ecran-encadre" aria-live="polite">
          <p>Le changement de vitesse est en −ω² × cos(ωt). C'est l'ombre d'une troisième
            flèche, ω² fois plus longue, <strong>un demi-tour en avance</strong> : le losange.</p>
          <p>Elle est toujours à l'opposé de la première. Le changement de vitesse vaut donc
            −ω² fois la position, à chaque instant.</p>
        </div>
        <Formule bloc latex={"\\ddot x = -\\omega^2\\,x"} />
        <button class="bouton-principal" onclick={finDesFleches}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 3}
    <div class="ecran-consigne">
      <strong>Scène 3 — la cadence.</strong> L'ombre d'une flèche obéit à la même équation
      que le ressort, à une condition sur sa cadence.
    </div>
    <div class="ecran-panneau">
      <Formule bloc latex={"\\ddot x = -\\omega^2\\,x \\qquad\\text{et}\\qquad \\ddot x = -\\dfrac{k}{m}\\,x"} />
      {#if !cadenceRendue}
        <Annonce annonce={ANNONCE_CADENCE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { cadenceRendue = true; }} />
      {:else}
        <p class="ecran-encadre" aria-live="polite">
          La flèche tourne de 6,32 radians par seconde. Un tour entier fait 6,28 radians :
          il dure 6,28 ÷ 6,32 = 0,99 s. C'est la durée d'un aller-retour, celle du chronomètre.
        </p>
        <button class="bouton-principal" onclick={finDeLaCadence}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Scène 4 — la formule.</strong>
      {#if phase === "annonce"}
        La cadence est connue. Il reste à régler la flèche sur le départ : 3 cm, avec un élan de 20 cm/s.
      {:else if phase === "colonne"}
        {CONSIGNES.formule}
      {:else}
        {CONSIGNES.sommet}
      {/if}
    </div>
    <div class="ecran-panneau">
      {#if phase === "annonce"}
        <Annonce annonce={ANNONCE_FORMULE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { phase = "colonne"; window.scrollTo(0, 0); }} />
      {:else if phase === "colonne"}
        <p class="ecran-note">Giac écrit 2*sqrt(10) pour la cadence : c'est 6,325. Et sqrt(10) est la racine de 10.</p>
        {@render leGraphique(TEXTES_DU_GRAPHIQUE.noteFormule)}
        {@render leTableur()}
        {#if feuille.D2 !== undefined}
          <p class="ecran-encadre" aria-live="polite">{dFormule.texte}</p>
        {/if}
        {#if dFormule.juste && dFormule.complete}
          <p class="ecran-encadre" aria-live="polite">
            La règle s'écartait du film d'un millimètre en fin de seconde. La formule, elle,
            ne s'en écarte pas : elle ne s'appuie sur aucune image précédente.
          </p>
          <button class="bouton-principal" onclick={finDeLaFormule}>Chercher le sommet</button>
        {/if}
      {:else}
        {@render leGraphique(TEXTES_DU_GRAPHIQUE.noteSommet)}
        {@render leTableur()}
        {#if feuille.E2 !== undefined}
          <p class="ecran-encadre" aria-live="polite">{dSommet.texte}</p>
        {/if}
        {#if dSommet.juste}
          <button class="bouton-principal" onclick={finDuSommet}>Passer à l'épreuve</button>
        {/if}
      {/if}
      <Page lignes={page.lignes} />
    </div>
  {/if}
</div>

<style>
  .ecran-encadre p {
    margin: 2px 0;
  }
  /* Le bouton qui masque ou montre le graphique : discret, calé à droite, mais assez haut
     pour être touché du doigt sans viser (44 points). */
  .bascule {
    align-self: flex-end;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--trait);
    border-radius: 22px;
    background: var(--carte);
    color: var(--action);
    font-size: 14px;
  }
</style>
