<!--
  ÉPISODE M3 — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  LIGNE-MESURE.md, 5.1, étape 3. Trois questions :
    1. un triangle glisse, son sommet suivant une parallèle à sa base : son aire change-t-elle ?
       (Non. Cette question SÈME L'IDÉE CLÉ de la preuve d'Euclide : faire glisser une figure
       sans changer son aire.) Le joueur peut faire glisser le sommet avant de répondre ;
    2. la somme des angles d'un triangle ;
    3. une règle de trois : la proportion de l'épisode M2.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { pointDuDoigt } from "../m1/dessin.js";
  import {
    QUESTION_DU_TRIANGLE_QUI_GLISSE, QUESTION_DES_ANGLES, QUESTION_DE_L_ARBRE,
    BASE_DU_TRIANGLE, HAUTEUR_DU_TRIANGLE
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  const QUESTIONS = [QUESTION_DU_TRIANGLE_QUI_GLISSE, QUESTION_DES_ANGLES, QUESTION_DE_L_ARBRE];
  let numero = $state(0);           // 0, 1 ou 2 : la question en cours
  let choisie = $state(null);       // la réponse touchée, ou null

  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  function suivante() {
    numero = numero + 1;
    choisie = null;
  }

  // ---- Question 1 : le triangle dont le sommet glisse ----------------------------------------
  // Le dessin est un quadrillage : un carreau vaut 20 unités. Les positions ci-dessous sont
  // comptées en carreaux, depuis le coin en haut à gauche.
  const CARREAU = 20;
  const COLONNES = 17;              // le dessin fait 17 carreaux de large…
  const RANGEES = 8;                // …et 8 de haut
  const RANGEE_DE_LA_BASE = 7;      // la droite qui porte la base
  const RANGEE_DU_SOMMET = RANGEE_DE_LA_BASE - HAUTEUR_DU_TRIANGLE;      // la droite parallèle
  const DEBUT_DE_LA_BASE = 6;       // la base va de la colonne 6…
  const FIN_DE_LA_BASE = DEBUT_DE_LA_BASE + BASE_DU_TRIANGLE;           // …à la colonne 12
  const SOMMET_MIN = 1;             // le sommet glisse entre ces deux colonnes
  const SOMMET_MAX = 16;

  let sommet = $state(9);           // la colonne du sommet ; au départ, au-dessus du milieu de la base
  let tenu = $state(false);         // le doigt tient-il le sommet ?
  let dessin = $state(null);        // la balise <svg> de la question 1

  function poser(evenement) {
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);     // le dessin suit le doigt même s'il en sort
    glisser(evenement);
  }
  function glisser(evenement) {
    if (!tenu) { return; }
    const doigt = pointDuDoigt(dessin, evenement, COLONNES * CARREAU, RANGEES * CARREAU);
    // On change la position du doigt en carreaux, arrondie au demi-carreau, puis on la
    // garde entre les deux bornes.
    const colonne = Math.round((doigt.x / CARREAU) * 2) / 2;
    sommet = Math.min(SOMMET_MAX, Math.max(SOMMET_MIN, colonne));
  }
  function lever() { tenu = false; }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur 3</p>

  <!-- La situation d'abord, la question ensuite. -->
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>

  {#if numero === 0}
    <!-- Question 1 : le quadrillage, les deux droites parallèles, le triangle. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <svg bind:this={dessin} viewBox="0 0 {COLONNES * CARREAU} {RANGEES * CARREAU}" class="dessin glissant" role="img"
         aria-label="Un triangle sur un quadrillage. Sa base mesure {BASE_DU_TRIANGLE} carreaux ; son sommet glisse sur une droite parallèle, {HAUTEUR_DU_TRIANGLE} carreaux plus haut."
         onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>
      <!-- Les traits du quadrillage : { length: n } fabrique une liste de n éléments à parcourir. -->
      {#each { length: COLONNES + 1 } as _, colonne (colonne)}
        <line x1={colonne * CARREAU} y1="0" x2={colonne * CARREAU} y2={RANGEES * CARREAU} class="grille" />
      {/each}
      {#each { length: RANGEES + 1 } as _, rangee (rangee)}
        <line x1="0" y1={rangee * CARREAU} x2={COLONNES * CARREAU} y2={rangee * CARREAU} class="grille" />
      {/each}

      <!-- Les deux droites parallèles. -->
      <line x1="0" y1={RANGEE_DE_LA_BASE * CARREAU} x2={COLONNES * CARREAU} y2={RANGEE_DE_LA_BASE * CARREAU} class="droite" />
      <line x1="0" y1={RANGEE_DU_SOMMET * CARREAU} x2={COLONNES * CARREAU} y2={RANGEE_DU_SOMMET * CARREAU} class="droite parallele" />

      <!-- Le triangle. -->
      <polygon points="{DEBUT_DE_LA_BASE * CARREAU},{RANGEE_DE_LA_BASE * CARREAU} {FIN_DE_LA_BASE * CARREAU},{RANGEE_DE_LA_BASE * CARREAU} {sommet * CARREAU},{RANGEE_DU_SOMMET * CARREAU}" class="triangle" />

      <!-- Après une réponse : la hauteur, tracée du sommet jusqu'à la droite de la base. -->
      {#if choisie !== null}
        <line x1={sommet * CARREAU} y1={RANGEE_DU_SOMMET * CARREAU} x2={sommet * CARREAU} y2={RANGEE_DE_LA_BASE * CARREAU} class="hauteur" />
        <text x={sommet * CARREAU + 6} y={(RANGEE_DU_SOMMET + 2) * CARREAU + 4} class="cote debut">{HAUTEUR_DU_TRIANGLE}</text>
        <text x={(DEBUT_DE_LA_BASE + BASE_DU_TRIANGLE / 2) * CARREAU} y={RANGEE_DE_LA_BASE * CARREAU + 15} class="cote">{BASE_DU_TRIANGLE}</text>
      {/if}

      <!-- Le sommet : un point rouge, entouré d'un anneau pour dire qu'il se saisit. -->
      <circle cx={sommet * CARREAU} cy={RANGEE_DU_SOMMET * CARREAU} r="15" class="poignee" />
      <circle cx={sommet * CARREAU} cy={RANGEE_DU_SOMMET * CARREAU} r="7" class="sommet" class:tenu />
    </svg>
  {:else if numero === 1}
    <!-- Question 2 : le triangle et ses trois angles. -->
    <svg viewBox="0 0 340 160" class="dessin" role="img" aria-label="Un triangle avec un angle droit et un angle de 35 degrés.">
      <polygon points="80,140 230,140 80,35" class="triangle" />
      <rect x="80" y="130" width="10" height="10" class="equerre" />
      <text x="104" y="126" class="cote">90°</text>
      <text x="190" y="134" class="cote">35°</text>
      <text x="92" y="72" class="cote inconnue">{choisie === null ? "?" : choisie.texte}</text>
    </svg>
  {:else}
    <!-- Question 3 : un petit tableau, que la réponse touchée vient compléter. -->
    <table class="tableau">
      <tbody>
        <tr><th></th><th>le bâton</th><th>l'arbre</th></tr>
        <tr><th>hauteur</th><td>2 m</td><td class="a-trouver" class:detour={choisie !== null && !juste}>{choisie === null ? "?" : choisie.texte}</td></tr>
        <tr><th>ombre</th><td>3 m</td><td>12 m</td></tr>
      </tbody>
    </table>
  {/if}

  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} enColonne={numero === 0} auChoisir={(reponse) => { choisie = reponse; }} />
    {#if choisie !== null}
      <!-- class:detour : un liseré orange quand la réponse mène à une impasse. -->
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
    {#if juste && !derniere}
      <button class="bouton-principal" onclick={suivante}>Question suivante</button>
    {:else if juste}
      <button class="bouton-principal" onclick={auContinuer}>Commencer</button>
    {:else if choisie !== null}
      <p class="ecran-note">Touche une autre réponse.</p>
    {/if}
  </div>
</div>

<style>
  .progression { margin: 4px 2px 8px 2px; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .situation { margin: 0 0 6px 0; }
  .demande { margin: 0; font-weight: 700; }
  p.detour { border-left: 5px solid #d97706; background: #fff6e5; }

  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  /* Sur le dessin où le sommet glisse, le doigt ne doit pas faire défiler la page. */
  .glissant { touch-action: none; background: #ffffff; }
  .grille { stroke: #e2ddd0; stroke-width: 1; }
  .droite { stroke: var(--encre); stroke-width: 2; }
  .droite.parallele { stroke-dasharray: 7 5; }
  .triangle { fill: rgba(27, 94, 191, 0.22); stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .hauteur { stroke: var(--repere); stroke-width: 2; stroke-dasharray: 4 4; }
  .sommet { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .sommet.tenu { stroke: var(--encre); }
  .poignee { fill: rgba(200, 30, 30, 0.1); stroke: var(--repere); stroke-width: 1.5; stroke-dasharray: 4 4; }
  .equerre { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .cote { font-size: 13px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.debut { text-anchor: start; }
  .cote.inconnue { fill: var(--action); font-size: 15px; text-anchor: start; }

  /* Le tableau de la question 3. */
  .tableau { width: 100%; margin: 10px 0; border-collapse: collapse; table-layout: fixed; font-size: 17px; }
  .tableau th, .tableau td { padding: 8px 4px; border: 1.5px solid #b9b3a3; text-align: center; }
  .tableau th { background: #ece8dc; font-size: 14px; }
  .tableau td { background: #ffffff; font-weight: 700; }
  .tableau td.a-trouver { color: var(--action); }
  .tableau td.detour { color: #b45309; background: #fff6e5; }
</style>
