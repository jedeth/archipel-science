<!--
  STATION A1 — ÉTAPE 6 : « LA PAGE »
  ==================================
  Le cœur de la station : quatre scènes de calcul.

    Scène 1 — la vitesse entre deux images : une formule dans la case C2, recopiée vers le bas ;
    Scène 2 — le changement de vitesse : une formule dans la case D2, recopiée ;
    Scène 3 — la règle « image suivante » dans la case E4, recopiée, puis BRANCHÉE sur le
              film : le témoin suit la colonne que le joueur a calculée lui-même ;
    Scène 4 — ce que devient une différence quand le pas rétrécit, avec Giac.

  LE TABLEUR (ajout du 23 novembre 2026). Dans la première version, le joueur choisissait
  entre trois réponses et devait calculer à côté, sur une calculatrice. Jérôme l'a essayé :
  ce n'était pas pratique. Les calculs se font maintenant dans un petit tableur intégré
  (src/composants/Tableur.svelte). Une formule fausse n'est pas refusée : on dit ce
  qu'elle voudrait dire, et pour la règle, on peut la brancher pour le voir sur le témoin.

  La feuille du tableur est rangée avec la page : si le joueur s'arrête, il la retrouve.

  LE GRAPHIQUE (ajout du 23 novembre 2026, sur une idée de Jérôme). Au-dessus du tableur,
  un graphique montre les nombres de la feuille en fonction du temps :
    Scène 1 — les positions du film, et le segment entre l'image de la ligne choisie et la
              suivante (sa pente est la vitesse) ;
    Scène 2 — les vitesses, et le segment entre deux vitesses voisines ;
    Scène 3 — les positions du film et, par-dessus, la colonne de la règle (ici le
              graphique est sous le tableur, faute de place au-dessus).
  Il ne fait aucun calcul à la place du joueur : la pente d'un segment n'est écrite
  qu'une fois la case correspondante remplie. Un bouton permet de le masquer.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1, étape 6.
-->
<script>
  import Tableur from "../../composants/Tableur.svelte";
  import NuageDePoints from "../../composants/NuageDePoints.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Defilement from "./Defilement.svelte";
  import Page from "./Page.svelte";
  import Annonce from "./Annonce.svelte";
  import { calculerLaFeuille } from "../../lib/tableur.js";
  import {
    FILM, LECTURES, NOMBRE_D_IMAGES, FORCE_A_L_IMAGE_1, MASSE_FOIS_CHANGEMENT,
    COLONNES, DERNIERE_LIGNE, CIBLES, CONSIGNES_DU_TABLEUR, feuilleDeDepart, ligneDeLImage,
    diagnosticDeLaVitesse, diagnosticDuChangement, diagnosticDeLaRegle, premiereImageEcartee,
    ANNONCE_DIFFERENCE, ANNONCE_LIMITE, RAPPEL_DU_PARI, ecrire,
    PAS_DU_FILM, CADRE_DES_POSITIONS, CADRE_DES_VITESSES, TEXTES_DU_GRAPHIQUE,
    pointsDeLaColonne, segmentDeLaVitesse, segmentDuChangement
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    pari = null,              // l'identifiant du pari fait à l'étape 4 ("oui", "presque", "non"), ou null
    auContinuer = () => {}    // appelée à la fin de la scène 4
  } = $props();

  // ---- La feuille du tableur --------------------------------------------------------
  // On reprend celle qui est rangée avec la page ; s'il n'y en a pas, on part de la feuille
  // de départ (les images et les positions lues sur le film).
  // svelte-ignore state_referenced_locally
  let feuille = $state.raw(Object.keys(page.feuille).length > 0 ? page.feuille : feuilleDeDepart());

  // Le tableur prévient quand le joueur écrit ou recopie : on garde la feuille, et on la range.
  function changerLaFeuille(nouvelle) {
    feuille = nouvelle;
    page.rangerLaFeuille(nouvelle);
  }

  // Ce que valent toutes les cases, recalculé à chaque changement de la feuille.
  let valeurs = $derived(calculerLaFeuille(feuille));

  // Une case contient-elle un nombre (et non rien, ou une erreur) ?
  function estUnNombre(nom) {
    return typeof valeurs[nom] === "number";
  }

  // ---- Où en est chaque scène, lu sur la feuille ----------------------------------------
  // Le diagnostic de la case cible, et : la formule est-elle recopiée jusqu'en bas ?
  let dVitesse = $derived(diagnosticDeLaVitesse(valeurs[CIBLES.vitesse.cellule] ?? null));
  let vitesseRecopiee = $derived(dVitesse.juste && estUnNombre("C" + CIBLES.vitesse.finDeRecopie));
  let dChangement = $derived(diagnosticDuChangement(valeurs[CIBLES.changement.cellule] ?? null));
  let changementRecopie = $derived(dChangement.juste && estUnNombre("D" + CIBLES.changement.finDeRecopie));
  let dRegle = $derived(diagnosticDeLaRegle(valeurs[CIBLES.regle.cellule] ?? null));

  // La colonne E entière, image par image (un nombre, ou null si la case n'en contient pas).
  let colonneE = $derived(
    Array.from({ length: NOMBRE_D_IMAGES }, (rien, n) => {
      const nom = "E" + ligneDeLImage(n);
      return estUnNombre(nom) ? valeurs[nom] : null;
    })
  );
  let colonneComplete = $derived(colonneE.every((valeur) => valeur !== null));
  // La première image où la colonne du joueur quitte le film (null : elle le suit jusqu'au bout).
  let imageEcartee = $derived(colonneComplete ? premiereImageEcartee(colonneE) : null);

  // ---- La scène en cours -------------------------------------------------------------------
  // Si le joueur reprend la station, on repart de la première scène qui n'est pas finie.
  // svelte-ignore state_referenced_locally
  let scene = $state(!vitesseRecopiee ? 1 : !changementRecopie ? 2 : 3);
  // svelte-ignore state_referenced_locally
  let choisie = $state(scene === 1 ? "C2" : scene === 2 ? "D2" : "E4");   // la case choisie dans le tableur
  let branchee = $state(false);        // scène 3 : la colonne E est-elle branchée sur le film ?
  let image = $state(0);               // scène 3 : l'image affichée quand la colonne est branchée
  let limiteDemandee = $state(false);  // scène 4 : la première annonce est-elle passée ?
  let limiteRendue = $state(false);    // scène 4 : Giac a-t-il répondu à la seconde ?

  // ---- Le graphique ----------------------------------------------------------------------------
  let graphiqueVisible = $state(true);      // le joueur peut masquer le graphique pour gagner de la place

  // La ligne de la case choisie dans le tableur : "C7" donne 7. (slice(1) enlève la lettre.)
  let ligneChoisie = $derived(choisie === null ? null : Number(choisie.slice(1)));

  // Ce que le graphique montre dépend de la scène. $derived.by : cette fonction est
  // rejouée chaque fois qu'une des valeurs qu'elle lit change (la scène, la feuille, la
  // case choisie, l'image affichée). Elle rend null quand il n'y a pas de graphique.
  let graphique = $derived.by(() => {
    const T = TEXTES_DU_GRAPHIQUE;
    if (scene === 1) {
      return {
        titreY: T.vitesse.axe, bornes: CADRE_DES_POSITIONS,
        series: [{ nom: T.vitesse.film, couleur: "lue", points: pointsDeLaColonne(valeurs, "B") }],
        segment: segmentDeLaVitesse(valeurs, ligneChoisie),
        curseurX: null, note: T.vitesse.note, description: T.vitesse.description,
      };
    }
    if (scene === 2) {
      return {
        titreY: T.changement.axe, bornes: CADRE_DES_VITESSES,
        // 0,5 : une vitesse est attachée à deux images, on la place au milieu.
        series: [{ nom: T.changement.vitesses, couleur: "action", points: pointsDeLaColonne(valeurs, "C", 0.5) }],
        segment: segmentDuChangement(valeurs, ligneChoisie),
        curseurX: null, note: T.changement.note, description: T.changement.description,
      };
    }
    if (scene === 3) {
      return {
        titreY: T.regle.axe, bornes: CADRE_DES_POSITIONS,
        series: [
          { nom: T.regle.film, couleur: "lue", points: pointsDeLaColonne(valeurs, "B") },
          { nom: T.regle.colonne, couleur: "action", creux: true, points: pointsDeLaColonne(valeurs, "E") },
        ],
        segment: null,
        // Quand la colonne est branchée, un trait marque l'image affichée sur le film.
        curseurX: branchee ? image * PAS_DU_FILM : null,
        note: branchee ? T.regle.noteBranchee : T.regle.note, description: T.regle.description,
      };
    }
    return null;
  });

  // Quelles cases le joueur a-t-il le droit de modifier ? Seulement celles de la colonne de
  // la scène en cours (et, pour la règle, à partir de la ligne 4).
  function modifiable(nom) {
    const lettre = nom[0];
    const ligne = Number(nom.slice(1));
    if (scene === 1) return lettre === "C" && ligne <= CIBLES.vitesse.finDeRecopie;
    if (scene === 2) return lettre === "D" && ligne <= CIBLES.changement.finDeRecopie;
    if (scene === 3) return lettre === "E" && ligne >= 4;
    return false;
  }

  // Jusqu'où peut-on recopier une case ? Seule la case cible de la scène se recopie.
  function finDeRecopie(nom) {
    if (scene === 1 && nom === CIBLES.vitesse.cellule) return CIBLES.vitesse.finDeRecopie;
    if (scene === 2 && nom === CIBLES.changement.cellule) return CIBLES.changement.finDeRecopie;
    if (scene === 3 && nom === CIBLES.regle.cellule) return CIBLES.regle.finDeRecopie;
    return null;
  }

  // ---- Passer d'une scène à l'autre, en écrivant sur la page ce qui vient d'être fait ---------
  function finDeLaVitesse() {
    page.ajouter({ cle: "vitesse-0-1", origine: "toi",
      texte: "Vitesse (case C2) : " + feuille.C2 + "  →  " + ecrire(valeurs.C2, 1) + " cm/s" });
    page.ajouter({ cle: "vitesse-1-2", origine: "toi",
      texte: "La même formule, recopiée vers le bas : " + ecrire(valeurs.C3, 1) + " cm/s entre les images 1 et 2" });
    scene = 2;
    choisie = CIBLES.changement.cellule;
    window.scrollTo(0, 0);
  }
  function finDuChangement() {
    page.ajouter({ cle: "changement", origine: "toi",
      texte: "Changement de vitesse (case D2) : " + feuille.D2 + "  →  " + ecrire(valeurs.D2, 0) + " cm/s en une seconde" });
    page.ajouter({ cle: "loi", origine: "admise",
      texte: "Loi du mouvement : masse × changement de vitesse en une seconde = force" });
    scene = 3;
    choisie = CIBLES.regle.cellule;
    window.scrollTo(0, 0);
  }
  function brancher() {
    branchee = true;
    image = 0;
    window.scrollTo(0, 0);
  }
  function finDeLaRegle() {
    page.ajouter({ cle: "regle", origine: "toi",
      texte: "La règle (case E4) : " + feuille.E4 + "  →  " + ecrire(valeurs.E4, 3) + " cm. Recopiée, elle suit le film." });
    scene = 4;
    window.scrollTo(0, 0);
  }
</script>

<!--
  UN « SNIPPET » : un morceau d'affichage qu'on écrit une seule fois, et qu'on pose plus bas
  autant de fois qu'on veut avec {@render leGraphique()}. Les trois premières scènes montrent
  le même bloc (le bouton pour masquer, le graphique, sa note) : sans le snippet, il
  faudrait le recopier trois fois, et corriger trois fois la moindre retouche.
-->
{#snippet leGraphique()}
  {#if graphique !== null}
    <!-- aria-expanded dit aux lecteurs d'écran si le bloc commandé par le bouton est ouvert. -->
    <button class="bascule" aria-expanded={graphiqueVisible}
            onclick={() => { graphiqueVisible = !graphiqueVisible; }}>
      {graphiqueVisible ? "Masquer le graphique" : "Montrer le graphique"}
    </button>
    {#if graphiqueVisible}
      <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.axeDuTemps} titreY={graphique.titreY}
                     bornes={graphique.bornes} hauteur={170} series={graphique.series}
                     segment={graphique.segment} curseurX={graphique.curseurX}
                     description={graphique.description} />
      <p class="ecran-note">{graphique.note}</p>
    {/if}
  {/if}
{/snippet}

<div class="ecran">
  {#if scene === 1}
    <div class="ecran-consigne">
      <strong>Scène 1 — la vitesse.</strong>
      {dVitesse.juste ? CONSIGNES_DU_TABLEUR.recopieVitesse : CONSIGNES_DU_TABLEUR.vitesse}
    </div>
    <div class="ecran-panneau">
      {@render leGraphique()}
      <Tableur colonnes={COLONNES} derniereLigne={DERNIERE_LIGNE} {feuille} auChangement={changerLaFeuille}
               {modifiable} {finDeRecopie} bind:choisie />
      <!-- Le diagnostic n'apparaît que lorsque quelque chose est écrit dans la case. -->
      {#if feuille.C2 !== undefined}
        <p class="ecran-encadre" aria-live="polite">{dVitesse.texte}</p>
      {/if}
      {#if vitesseRecopiee}
        <p class="ecran-encadre" aria-live="polite">
          La colonne C est remplie : la masse va de plus en plus vite vers le milieu, puis elle
          ralentit. Chaque vitesse est attachée à deux images.
        </p>
        <button class="bouton-principal" onclick={finDeLaVitesse}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 2}
    <div class="ecran-consigne">
      <strong>Scène 2 — le changement de vitesse.</strong>
      {dChangement.juste ? CONSIGNES_DU_TABLEUR.recopieChangement : CONSIGNES_DU_TABLEUR.changement}
    </div>
    <div class="ecran-panneau">
      {@render leGraphique()}
      <Tableur colonnes={COLONNES} derniereLigne={DERNIERE_LIGNE} {feuille} auChangement={changerLaFeuille}
               {modifiable} {finDeRecopie} bind:choisie />
      {#if feuille.D2 !== undefined}
        <p class="ecran-encadre" aria-live="polite">{dChangement.texte}</p>
      {/if}
      {#if changementRecopie}
        <div class="ecran-encadre" aria-live="polite">
          <p>Compare avec le ressort, à l'image 1 :</p>
          <p>le ressort tire 4 N/m × 0,0475 m = <strong>{ecrire(FORCE_A_L_IMAGE_1, 2)} N</strong> ;</p>
          <p>la masse fois le changement de vitesse : 0,1 kg × 1,88 m/s² = <strong>{ecrire(MASSE_FOIS_CHANGEMENT, 3)} N</strong>.</p>
          <p>Les deux nombres s'accordent à 1 % près. C'est la loi du mouvement, qu'on admet ici.</p>
        </div>
        <button class="bouton-principal" onclick={finDuChangement}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 3}
    <div class="ecran-consigne">
      <strong>Scène 3 — la règle.</strong> On écrit la loi du mouvement avec trois images qui
      se suivent, séparées par la durée <em>h</em>. Il en sort une règle qui donne l'image
      suivante. {CONSIGNES_DU_TABLEUR.regle}
    </div>

    {#if branchee}
      <!-- La colonne E est branchée : le témoin (en pointillés) la suit, la masse suit le film. -->
      <Defilement images={FILM} temoins={colonneE} bind:image />
    {/if}

    <div class="ecran-panneau">
      {#if !branchee}
        <Formule bloc latex={"x_{n+1} = 2\\,x_n - x_{n-1} - \\dfrac{k}{m}\\,h^2\\,x_n"} />
        <p class="ecran-note">Ici, (k ÷ m) × h² = 40 × 0,0025 = 0,1. La règle devient :
          image suivante = 1,9 × image − image d'avant.</p>
        <Tableur colonnes={COLONNES} derniereLigne={DERNIERE_LIGNE} {feuille} auChangement={changerLaFeuille}
                 {modifiable} {finDeRecopie} bind:choisie />
        {#if feuille.E4 !== undefined}
          <p class="ecran-encadre" aria-live="polite">{dRegle.texte}</p>
        {/if}
        <!-- Ici le graphique vient APRÈS le tableur : la consigne et la formule prennent déjà
             un demi-écran, et le graphique montre le résultat de la recopie. -->
        {@render leGraphique()}
        <button class="bouton-principal" onclick={brancher} disabled={!colonneComplete}>
          Brancher la colonne E sur le film
        </button>
        {#if !colonneComplete}
          <p class="ecran-note">Pour brancher la colonne, il faut un nombre dans chaque case, de E4 à E{DERNIERE_LIGNE}.</p>
        {/if}
      {:else if imageEcartee === null}
        <p class="ecran-encadre" aria-live="polite">
          La silhouette en pointillés est le <strong>témoin</strong> : il suit ta colonne E. La
          masse pleine suit le film. Fais défiler jusqu'à l'image 10, puis jusqu'à la dernière :
          le témoin ne quitte pas la masse de plus d'un millimètre.
        </p>
        {#if image >= 10}
          {#if pari !== null}
            <p class="ecran-encadre" aria-live="polite">{RAPPEL_DU_PARI[pari]}</p>
          {/if}
          <button class="bouton-principal" onclick={finDeLaRegle}>Scène suivante</button>
        {/if}
        {@render leGraphique()}
      {:else}
        <!-- La règle du joueur ne suit pas le film : on le montre, sans la refuser. -->
        <p class="ecran-encadre" aria-live="polite">
          Fais défiler : dès l'image {imageEcartee}, le témoin quitte la masse. Ta colonne dit
          {ecrire(colonneE[imageEcartee], 2)} cm, le film {ecrire(LECTURES[imageEcartee], 2)} cm.
          À l'image 20, elle dit {ecrire(colonneE[NOMBRE_D_IMAGES - 1], 2)} cm.
        </p>
        <button class="bouton-principal" onclick={() => { branchee = false; }}>Débrancher et corriger la règle</button>
        {@render leGraphique()}
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Scène 4 — quand le pas rétrécit.</strong> Une vitesse entre deux images dépend
      du pas. Que devient-elle si les images sont de plus en plus rapprochées ?
    </div>
    <div class="ecran-panneau">
      {#if !limiteDemandee}
        <Annonce annonce={ANNONCE_DIFFERENCE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { limiteDemandee = true; }} />
      {:else if !limiteRendue}
        <Annonce annonce={ANNONCE_LIMITE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { limiteRendue = true; }} />
      {:else}
        <p class="ecran-encadre" aria-live="polite">
          Tant que <em>h</em> n'est pas nul, la différence divisée par la durée vaut
          <em>h</em> + 2<em>t</em>. Quand <em>h</em> devient aussi petit qu'on veut, il reste
          2<em>t</em> : un nombre attaché à l'instant <em>t</em> lui-même, et non plus à deux
          images.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Passer à l'épreuve</button>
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
