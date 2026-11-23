<!--
  STATION B3 — ÉTAPE 6 : « LA PAGE »
  ==================================
  Cinq scènes. LE TABLEUR D'ABORD, la formule ensuite (décision du 23 novembre 2026) :

    Scène 1 — la règle. Le joueur écrit la colonne du support (avec cos), puis la règle
              « image suivante » de la masse, et la recopie sur 200 lignes : dix secondes
              de mouvement. Le graphique montre un départ désordonné, puis un mouvement
              régulier. Le témoin peut suivre la colonne sur le montage.
    Scène 2 — la courbe point par point. Une feuille donne UN point (une cadence, une
              amplitude). L'application refait la feuille pour les cadences que le joueur
              choisit : une bosse se dessine.
    Scène 3 — les trois flèches. La formule sort d'un rectangle et de sa diagonale. Giac
              cherche son sommet. La courbe de la formule passe par les points du tableur.
    Scène 4 — le frottement. Un curseur ; la bosse s'abaisse, glisse, et disparaît.
    Scène 5 — la surface : toutes ces courbes rangées selon le facteur de qualité.

  Ce qui est fait reste écrit sur la page de calcul. Si le joueur s'arrête, il reprend à
  la première scène dont la ligne manque.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5, étape 6.
-->
<script>
  import { onDestroy } from "svelte";
  import Tableur from "../../composants/Tableur.svelte";
  import NuageDePoints from "../../composants/NuageDePoints.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Page from "../a1/Page.svelte";
  import Annonce from "../a1/Annonce.svelte";
  import Montage from "./Montage.svelte";
  import TroisFleches from "./TroisFleches.svelte";
  import Surface from "./Surface.svelte";
  import { calculerLaFeuille } from "../../lib/tableur.js";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { positionDuTemoin } from "../../lib/film.js";
  import { ecrire, pointsDUneColonne } from "../analytique/outils.js";
  import {
    PAS, CADENCE_DE_LA_FEUILLE, DUREE_DE_LA_FEUILLE, EXTINCTION, support, masseDepuisLeRepos,
    COLONNES, PREMIERE_LIGNE, DERNIERE_LIGNE, CIBLES, CONSIGNES, FONCTIONS, feuilleDeDepart, instantDeLaLigne,
    colonne, diagnosticDuSupport, diagnosticDeLaMasse, amplitudeDeLaFeuille,
    CADENCES_A_ESSAYER, POINTS_DEMANDES, amplitudeParLeTableur, bossePour, qualitePour,
    CADRE_DE_LA_FEUILLE, CADRE_DE_LA_COURBE, CADRE_DU_FROTTEMENT, courbeDeLaFormule,
    FROTTEMENTS, FROTTEMENT, lectureDeLaBosse, ANNONCE_BOSSE, TEXTES_DU_GRAPHIQUE
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    auContinuer = () => {}    // appelée à la fin de la scène 5
  } = $props();

  // ---- La feuille du tableur ---------------------------------------------------------
  // svelte-ignore state_referenced_locally
  let feuille = $state.raw(Object.keys(page.feuille).length > 0 ? page.feuille : feuilleDeDepart());
  function changerLaFeuille(nouvelle) {
    feuille = nouvelle;
    page.rangerLaFeuille(nouvelle);
  }
  let valeurs = $derived(calculerLaFeuille(feuille));

  // ---- Où en est la scène 1, lu sur la feuille -------------------------------------------
  let dSupport = $derived(diagnosticDuSupport(valeurs));
  let dMasse = $derived(diagnosticDeLaMasse(valeurs));
  let supportFait = $derived(dSupport.juste && dSupport.complete);
  let positionsDeLaMasse = $derived(colonne(valeurs, "C"));
  let colonneComplete = $derived(positionsDeLaMasse.every((position) => position !== null));
  // L'amplitude du mouvement installé, lue sur les cinquante dernières lignes.
  let amplitudeLue = $derived(colonneComplete ? amplitudeDeLaFeuille(positionsDeLaMasse) : null);

  // ---- La scène en cours ------------------------------------------------------------------
  function fait(cle) {
    return page.lignes.some((ligne) => ligne.cle === cle);
  }
  // svelte-ignore state_referenced_locally
  let scene = $state(!fait("regle") ? 1 : !fait("courbe") ? 2 : !fait(ANNONCE_BOSSE.cle) ? 3 : !fait("frottement") ? 4 : 5);

  // La case choisie dans le tableur : la cible de la colonne du support, puis celle de la masse.
  // svelte-ignore state_referenced_locally
  let choisie = $state(supportFait ? CIBLES.masse.cellule : CIBLES.support.cellule);

  // Le support fini, la case choisie passe d'elle-même en C4 : c'est là qu'on écrit ensuite.
  $effect(() => {
    if (supportFait && !(choisie ?? "").startsWith("C")) choisie = CIBLES.masse.cellule;
  });

  // Le joueur écrit dans la colonne B tant que le support n'est pas fait, puis dans la colonne C.
  function modifiable(nom) {
    if (scene !== 1) return false;
    const lettre = nom[0];
    const ligne = Number(nom.slice(1));
    if (!supportFait) return lettre === "B";
    return lettre === "C" && ligne >= 4;
  }
  function finDeRecopie(nom) {
    if (scene !== 1) return null;
    if (!supportFait && nom === CIBLES.support.cellule) return CIBLES.support.finDeRecopie;
    if (supportFait && nom === CIBLES.masse.cellule) return CIBLES.masse.finDeRecopie;
    return null;
  }

  // ---- Le témoin : la colonne C branchée sur le montage -------------------------------------
  const horloge = creerHorloge();
  onDestroy(horloge.arreter);
  let branchee = $state(false);
  function brancher() {
    branchee = true;
    // Si l'appareil demande de réduire les animations, on montre directement la fin du film.
    const sansAnimation = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    horloge.demarrer({ depuis: sansAnimation ? DUREE_DE_LA_FEUILLE : 0, jusqua: DUREE_DE_LA_FEUILLE });
    window.scrollTo(0, 0);
  }
  function debrancher() {
    horloge.remettreAZero();
    branchee = false;
  }
  // Où est le témoin : il glisse d'une image de la colonne à la suivante.
  let temoin = $derived(
    branchee && colonneComplete ? positionDuTemoin(positionsDeLaMasse, PAS, Math.min(horloge.etat.temps, DUREE_DE_LA_FEUILLE - PAS)) : null
  );

  // ---- Le graphique de la feuille (scène 1) -------------------------------------------------
  let graphiqueVisible = $state(true);
  let seriesDeLaFeuille = $derived([
    { nom: TEXTES_DU_GRAPHIQUE.support, couleur: "lue", rayon: 1.4,
      points: pointsDUneColonne(valeurs, "B", PREMIERE_LIGNE, DERNIERE_LIGNE, instantDeLaLigne) },
    { nom: TEXTES_DU_GRAPHIQUE.masse, couleur: "action", creux: true, rayon: 2.2,
      points: pointsDUneColonne(valeurs, "C", PREMIERE_LIGNE, DERNIERE_LIGNE, instantDeLaLigne) },
  ]);

  // ---- La courbe point par point (scènes 2 et 3) ---------------------------------------------
  // Les points déjà calculés sont des lignes de la page : « point-6 », « point-7.5 »…
  // Chaque ligne porte en plus sa cadence et son amplitude.
  let pointsCalcules = $derived(
    page.lignes.filter((ligne) => ligne.cle.startsWith("point-")).map((ligne) => ({ x: ligne.cadence, y: ligne.valeur }))
  );
  // Le point de la feuille du joueur, prolongée à trente secondes par l'application.
  const POINT_DE_LA_FEUILLE = { x: CADENCE_DE_LA_FEUILLE, y: amplitudeParLeTableur(CADENCE_DE_LA_FEUILLE) };
  function dejaCalcule(cadence) {
    return pointsCalcules.some((point) => point.x === cadence);
  }
  // L'application refait toute la feuille pour cette cadence, et pose le point.
  function calculer(cadence) {
    const amplitude = amplitudeParLeTableur(cadence);
    page.ajouter({
      cle: "point-" + cadence, origine: "calculee",
      texte: "Cadence " + ecrire(cadence, 2) + " rad/s : " + ecrire(amplitude, 2) + " cm, par le tableur (600 lignes)",
      cadence: cadence, valeur: amplitude,
    });
  }
  let assezDePoints = $derived(pointsCalcules.length >= POINTS_DEMANDES);

  let bosseRendue = $state(false);          // scène 3 : Giac a-t-il répondu ?
  let seriesDeLaCourbe = $derived.by(() => {
    const liste = [];
    // La courbe de la formule n'apparaît qu'après la réponse de Giac.
    if (scene === 3 && bosseRendue) {
      liste.push({ nom: TEXTES_DU_GRAPHIQUE.formule, couleur: "action", ligne: true, points: courbeDeLaFormule() });
    }
    liste.push({ nom: TEXTES_DU_GRAPHIQUE.application, couleur: "calculee", points: [POINT_DE_LA_FEUILLE, ...pointsCalcules] });
    return liste;
  });

  // ---- Le frottement (scènes 4 et 5) ----------------------------------------------------------
  // Le curseur donne un rang dans la liste FROTTEMENTS ; on part de celui du montage (0,1 kg/s).
  let rang = $state(FROTTEMENTS.indexOf(FROTTEMENT));
  let frottement = $derived(FROTTEMENTS[rang]);
  let sansBosse = $derived(bossePour(frottement) === null || bossePour(frottement).cadence < 0.5);
  // Le joueur a-t-il déjà vu la bosse disparaître ?
  let disparitionVue = $state(false);
  $effect(() => {
    if (sansBosse) disparitionVue = true;
  });
  let seriesDuFrottement = $derived([
    { nom: TEXTES_DU_GRAPHIQUE.ligneDuSupport, couleur: "lue", ligne: true, points: [{ x: 0, y: 1 }, { x: 12, y: 1 }] },
    { nom: TEXTES_DU_GRAPHIQUE.formule, couleur: "action", ligne: true, points: courbeDeLaFormule(frottement) },
  ]);

  // ---- Passer d'une scène à l'autre ----------------------------------------------------------
  function finDeLaRegle() {
    debrancher();
    page.ajouter({
      cle: "regle", origine: "toi",
      texte: "La règle (case C4) : " + feuille.C4 + ". Recopiée sur 200 lignes : une fois installée, la masse va jusqu'à " + ecrire(amplitudeLue, 2) + " cm.",
    });
    scene = 2;
    window.scrollTo(0, 0);
  }
  function finDeLaCourbe() {
    page.ajouter({ cle: "courbe", origine: "calculee", texte: "La courbe, point par point : une bosse vers 6,3 rad/s, haute de 6,4 cm." });
    scene = 3;
    window.scrollTo(0, 0);
  }
  function finDesFleches() {
    scene = 4;
    window.scrollTo(0, 0);
  }
  function finDuFrottement() {
    page.ajouter({ cle: "frottement", origine: "calculee", texte: "Quand le frottement grandit, la bosse s'abaisse et glisse vers les cadences lentes. À 0,894 kg/s, elle a disparu." });
    scene = 5;
    window.scrollTo(0, 0);
  }
</script>

<!-- UN « SNIPPET » : le curseur du frottement, écrit une fois et posé dans les scènes 4 et 5. -->
{#snippet curseurDuFrottement()}
  <label class="curseur">
    <span>Le frottement : <strong>{ecrire(frottement, 3)} kg/s</strong> (facteur de qualité {ecrire(qualitePour(frottement), qualitePour(frottement) < 1 ? 2 : 1)})</span>
    <!-- Le curseur va de 0 à 7 : le rang du frottement dans la liste. -->
    <input type="range" min="0" max={FROTTEMENTS.length - 1} step="1" bind:value={rang} aria-label="Le frottement de l'huile" />
  </label>
{/snippet}

<div class="ecran">
  {#if scene === 1}
    <div class="ecran-consigne">
      <strong>Scène 1 — la règle.</strong>
      {supportFait ? CONSIGNES.masse : CONSIGNES.support}
    </div>

    {#if branchee}
      <!-- La colonne C est branchée : le témoin (en pointillés) la suit, la masse suit le vrai mouvement. -->
      <Montage support={support(CADENCE_DE_LA_FEUILLE, horloge.etat.temps)}
               position={masseDepuisLeRepos(CADENCE_DE_LA_FEUILLE, horloge.etat.temps)} {temoin}
               description="Le support est secoué. La masse pleine suit le vrai mouvement ; le carré en pointillés suit la colonne du tableur." />
    {/if}

    <div class="ecran-panneau">
      {#if supportFait && !branchee}
        <p class="regle">{CONSIGNES.regle}</p>
      {/if}

      {#if branchee}
        <p class="ecran-note" aria-live="polite">
          Temps écoulé : {ecrire(horloge.etat.temps, 1)} s sur {ecrire(DUREE_DE_LA_FEUILLE, 0)}. Le carré en pointillés est le témoin : il suit ta colonne C.
        </p>
        <button class="bouton-secondaire" onclick={debrancher}>Débrancher le témoin</button>
      {/if}

      <button class="bascule" aria-expanded={graphiqueVisible}
              onclick={() => { graphiqueVisible = !graphiqueVisible; }}>
        {graphiqueVisible ? "Masquer le graphique" : "Montrer le graphique"}
      </button>
      {#if graphiqueVisible}
        <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.temps} titreY={TEXTES_DU_GRAPHIQUE.position}
                       bornes={CADRE_DE_LA_FEUILLE} hauteur={170} series={seriesDeLaFeuille}
                       curseurX={branchee ? horloge.etat.temps : null}
                       description={TEXTES_DU_GRAPHIQUE.descriptionFeuille} />
      {/if}

      {#if !branchee}
        <Tableur colonnes={COLONNES} derniereLigne={DERNIERE_LIGNE} {feuille} auChangement={changerLaFeuille}
                 {modifiable} {finDeRecopie} fonctions={FONCTIONS} bind:choisie />
        {#if !supportFait}
          {#if feuille.B2 !== undefined}
            <p class="ecran-encadre" aria-live="polite">{dSupport.texte}</p>
          {/if}
        {:else}
          <p class="ecran-encadre" aria-live="polite">{feuille.C4 === undefined ? dSupport.texte : dMasse.texte}</p>
        {/if}
      {/if}

      {#if colonneComplete}
        {#if dMasse.juste}
          <div class="ecran-encadre" aria-live="polite">
            <p>{TEXTES_DU_GRAPHIQUE.noteFeuille}</p>
            <p>Le désordre du départ est divisé par 2,7 toutes les {ecrire(EXTINCTION, 0)} secondes.
              Sur les cinquante dernières lignes, la masse va jusqu'à <strong>{ecrire(amplitudeLue, 2)} cm</strong> :
              le montage disait 6,3 cm.</p>
          </div>
        {/if}
        {#if !branchee}
          <button class={dMasse.juste ? "bouton-secondaire" : "bouton-principal"} onclick={brancher}>
            Brancher la colonne C sur le montage
          </button>
        {/if}
        {#if dMasse.juste}
          <button class="bouton-principal" onclick={finDeLaRegle}>Scène suivante</button>
        {/if}
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 2}
    <div class="ecran-consigne">
      <strong>Scène 2 — la courbe, point par point.</strong> Ta feuille donne un seul point :
      à 6,29 rad/s, la masse va à 6,4 cm une fois le mouvement bien installé (l'application
      a prolongé ta feuille jusqu'à trente secondes). <strong>Choisis d'autres cadences</strong> :
      l'application refait la feuille pour chacune.
    </div>
    <div class="ecran-panneau">
      <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.cadence} titreY={TEXTES_DU_GRAPHIQUE.amplitude}
                     bornes={CADRE_DE_LA_COURBE} hauteur={190} series={seriesDeLaCourbe}
                     description={TEXTES_DU_GRAPHIQUE.descriptionCourbe} />
      <p class="ecran-note">{TEXTES_DU_GRAPHIQUE.noteCourbe}</p>

      <p class="ecran-note">La cadence à calculer, en radians par seconde :</p>
      <div class="cadences" role="group" aria-label="La cadence à calculer, en radians par seconde">
        {#each CADENCES_A_ESSAYER as cadence (cadence)}
          <button class="bouton-secondaire" onclick={() => calculer(cadence)} disabled={dejaCalcule(cadence)}>
            {ecrire(cadence, cadence % 1 === 0 ? 0 : 1)}{#if dejaCalcule(cadence)} ✓{/if}
          </button>
        {/each}
      </div>

      {#if assezDePoints}
        <p class="ecran-encadre" aria-live="polite">
          Une bosse se dessine. D'après le tableur, elle est vers 6,3 rad/s et haute de 6,4 cm.
          Pour la connaître mieux, il faudrait calculer beaucoup d'autres points.
        </p>
        <button class="bouton-principal" onclick={finDeLaCourbe}>Scène suivante</button>
      {:else}
        <p class="ecran-note">Encore {POINTS_DEMANDES - pointsCalcules.length} point(s) à calculer.</p>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 3}
    <div class="ecran-consigne">
      <strong>Scène 3 — les trois flèches.</strong> Une fois installée, la masse a le rythme
      du support. Sa position est l'ombre d'une flèche de longueur X, comme à la station A2.
      Le rappel et le changement de vitesse sont sur la même ligne ; le frottement est de
      travers. La poussée du support est la diagonale.
    </div>

    <TroisFleches />

    <div class="ecran-panneau">
      <p class="ecran-note">Par le carré de la diagonale :</p>
      <Formule bloc latex={"X = \\dfrac{\\omega_0^2\\, s_0}{\\sqrt{(\\omega_0^2 - \\Omega^2)^2 + (2\\lambda\\,\\Omega)^2}}"} />
      {#if !bosseRendue}
        <Annonce annonce={ANNONCE_BOSSE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { bosseRendue = true; }} />
      {:else}
        <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.cadence} titreY={TEXTES_DU_GRAPHIQUE.amplitude}
                       bornes={CADRE_DE_LA_COURBE} hauteur={190} series={seriesDeLaCourbe}
                       description={TEXTES_DU_GRAPHIQUE.descriptionCourbe} />
        <p class="ecran-note">{TEXTES_DU_GRAPHIQUE.noteFormule}</p>
        <div class="ecran-encadre" aria-live="polite">
          <p>Giac rend trois cadences : 0, et deux fois la même au signe près. Avec ω₀² = 40 et
            λ = 0,5, la racine de 40 − 2 × 0,25 vaut <strong>6,28 rad/s</strong>. La bosse y vaut 6,3 cm.</p>
          <p>Les points du tableur sont un peu à droite de la courbe. Refait de près, cadence après cadence, le tableur place la bosse à 6,31 rad/s : c'est l'écart de 0,4 % de la station A1, celui du pas de 0,05 s.</p>
        </div>
        <button class="bouton-principal" onclick={finDesFleches}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 4}
    <div class="ecran-consigne">
      <strong>Scène 4 — le frottement.</strong> La formule donne la courbe pour n'importe quelle
      huile. <strong>Fais grandir le frottement, jusqu'à ce que la bosse disparaisse.</strong>
    </div>
    <div class="ecran-panneau">
      {@render curseurDuFrottement()}
      <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.cadence} titreY={TEXTES_DU_GRAPHIQUE.amplitude}
                     bornes={CADRE_DU_FROTTEMENT} hauteur={190} series={seriesDuFrottement}
                     description={TEXTES_DU_GRAPHIQUE.descriptionCourbe} />
      <p class="ecran-encadre" aria-live="polite">{lectureDeLaBosse(frottement)}</p>
      {#if disparitionVue}
        <p class="ecran-encadre" aria-live="polite">
          La réponse de Giac le disait : la racine de ω₀² − 2λ² n'existe que si 2λ² est plus
          petit que ω₀². C'est le cas tant que le facteur de qualité dépasse 0,71, soit un
          frottement de moins de 0,894 kg/s. À 1,265 kg/s, la masse seule n'oscille même plus.
        </p>
        <button class="bouton-principal" onclick={finDuFrottement}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Scène 5 — la surface.</strong> Toutes ces courbes, rangées l'une derrière l'autre
      selon le facteur de qualité. <strong>Tourne l'objet du doigt, et déplace la tranche avec
      le curseur.</strong>
    </div>
    <div class="ecran-panneau">
      {@render curseurDuFrottement()}
      <Surface qualite={qualitePour(frottement)} />
      <p class="ecran-encadre" aria-live="polite">{lectureDeLaBosse(frottement)}</p>
      <p class="ecran-encadre">
        La ligne en tirets suit le sommet des bosses. Elle descend, s'incurve vers les
        cadences lentes, et s'arrête là où la bosse disparaît.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Passer à l'épreuve</button>
      <Page lignes={page.lignes} />
    </div>
  {/if}
</div>

<style>
  .ecran-encadre p {
    margin: 2px 0;
  }
  /* La règle à écrire, montrée comme une ligne de tableur : une police à chasse fixe. */
  .regle {
    align-self: stretch;
    margin: 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--carte);
    border: 1px dashed var(--trait);
    font-family: ui-monospace, monospace;
    font-size: 13px;
  }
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
  .cadences {
    display: grid;
    grid-template-columns: repeat(4, 1fr);     /* quatre boutons par rangée */
    gap: 8px;
    align-self: stretch;
  }
  .curseur {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14px;
  }
  .curseur input {
    width: 100%;
    min-height: 44px;          /* assez haut pour être attrapé du doigt */
  }
</style>
