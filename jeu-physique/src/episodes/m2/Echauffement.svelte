<!--
  ÉPISODE M2 — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  LIGNE-MESURE.md, 4.1, étape 3. Trois questions :
    1. compléter 2 → 6, 5 → 15, 8 → ? (la règle « multiplier par 3 »). Le scénario donne les
       nombres seuls ; ici ils sont portés par une situation, un robinet qui coule ;
    2. un bâton de 1 m a une ombre de 1,5 m ; un poteau de 2 m, au même instant ? Cette
       question sème l'idée de l'épisode. Une mauvaise réponse est MONTRÉE : les deux
       rayons dessinés ne sont plus parallèles ;
    3. un triangle à angle droit de côtés 6 et 8 : son troisième côté ? C'est le triangle
       3, 4, 5 de l'épisode M1 agrandi deux fois, ce qui sème l'idée de « même forme ».
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { QUESTION_DU_ROBINET, QUESTION_DU_POTEAU, QUESTION_DU_TRIANGLE } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  const QUESTIONS = [QUESTION_DU_ROBINET, QUESTION_DU_POTEAU, QUESTION_DU_TRIANGLE];
  let numero = $state(0);           // 0, 1 ou 2 : la question en cours
  let choisie = $state(null);       // la réponse touchée, ou null

  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  function suivante() {
    numero = numero + 1;
    choisie = null;
  }

  // ---- Question 2 : le dessin des deux ombres ------------------------------------------------
  const SOL_2 = 128;                // la hauteur du sol dans le dessin
  const METRE_2 = 36;               // dans ce dessin, un mètre vaut 36 unités
  const PIED_DU_BATON = 40;         // où le bâton est planté
  const PIED_DU_POTEAU = 150;       // où le poteau est planté

  // Le rayon qui passe par le sommet d'un objet et finit au bout de son ombre. On le
  // prolonge un peu vers le haut, pour qu'on voie d'où il vient.
  //   pied : où l'objet est planté ;  hauteur et ombre : en mètres.
  function rayon(pied, hauteur, ombre) {
    const sommet = { x: pied, y: SOL_2 - hauteur * METRE_2 };
    const bout = { x: pied + ombre * METRE_2, y: SOL_2 };
    // On recule du sommet d'un tiers du chemin sommet → bout.
    return { x1: sommet.x - (bout.x - sommet.x) / 3, y1: sommet.y - (bout.y - sommet.y) / 3, x2: bout.x, y2: bout.y };
  }
  const RAYON_DU_BATON = rayon(PIED_DU_BATON, 1, 1.5);
  // Le rayon du poteau dépend de la réponse touchée ; null tant qu'aucune ne l'est.
  let rayonDuPoteau = $derived(numero === 1 && choisie !== null ? rayon(PIED_DU_POTEAU, 2, choisie.ombre) : null);
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur 3</p>

  <!-- La situation d'abord, la question ensuite. -->
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>

  {#if numero === 0}
    <!-- Question 1 : un petit tableau, que la réponse touchée vient compléter. -->
    <table class="tableau">
      <tbody>
        <tr><th>minutes</th><td>2</td><td>5</td><td>8</td></tr>
        <tr><th>litres</th><td>6</td><td>15</td><td class="a-trouver" class:detour={choisie !== null && !juste}>{choisie === null ? "?" : choisie.litres}</td></tr>
      </tbody>
    </table>
  {:else if numero === 1}
    <!-- Question 2 : le bâton, le poteau, leurs ombres et leurs rayons. -->
    <svg viewBox="0 0 340 150" class="dessin" role="img" aria-label="Un bâton de 1 mètre et son ombre de 1,5 mètre ; à côté, un poteau de 2 mètres.">
      <rect x="0" y={SOL_2} width="340" height="22" class="sable" />
      <line x1="0" y1={SOL_2} x2="340" y2={SOL_2} class="sol" />

      <!-- Le bâton : son ombre, son rayon, lui-même, et ses deux longueurs. -->
      <line x1={PIED_DU_BATON} y1={SOL_2} x2={PIED_DU_BATON + 1.5 * METRE_2} y2={SOL_2} class="ombre" />
      <line x1={RAYON_DU_BATON.x1} y1={RAYON_DU_BATON.y1} x2={RAYON_DU_BATON.x2} y2={RAYON_DU_BATON.y2} class="rayon" />
      <line x1={PIED_DU_BATON} y1={SOL_2} x2={PIED_DU_BATON} y2={SOL_2 - METRE_2} class="objet" />
      <text x={PIED_DU_BATON - 6} y={SOL_2 - METRE_2 / 2 + 4} class="cote fin">1 m</text>
      <text x={PIED_DU_BATON + 0.75 * METRE_2} y={SOL_2 + 16} class="cote">1,5 m</text>

      <!-- Le poteau. Son ombre n'est dessinée qu'une fois une réponse touchée. -->
      {#if rayonDuPoteau !== null}
        <line x1={PIED_DU_POTEAU} y1={SOL_2} x2={rayonDuPoteau.x2} y2={SOL_2} class="ombre" />
        <line x1={rayonDuPoteau.x1} y1={rayonDuPoteau.y1} x2={rayonDuPoteau.x2} y2={rayonDuPoteau.y2} class="rayon" class:detour={!juste} />
        <text x={(PIED_DU_POTEAU + rayonDuPoteau.x2) / 2} y={SOL_2 + 16} class="cote">{choisie.texte}</text>
      {:else}
        <text x={PIED_DU_POTEAU + 40} y={SOL_2 + 16} class="cote">?</text>
      {/if}
      <line x1={PIED_DU_POTEAU} y1={SOL_2} x2={PIED_DU_POTEAU} y2={SOL_2 - 2 * METRE_2} class="objet" />
      <text x={PIED_DU_POTEAU - 6} y={SOL_2 - METRE_2 + 4} class="cote fin">2 m</text>
    </svg>
  {:else}
    <!-- Question 3 : le petit triangle 3, 4, 5 et le grand, deux fois plus grand. -->
    <svg viewBox="0 0 340 132" class="dessin" role="img" aria-label="Deux triangles à angle droit : un petit de côtés 3, 4 et 5, et un grand de côtés 6 et 8.">
      <!-- Le petit : angle droit en bas à gauche. Un carreau vaut 12 unités. -->
      <polygon points="40,112 88,112 40,76" class="triangle petit" />
      <rect x="40" y="104" width="8" height="8" class="equerre" />
      <text x="64" y="127" class="cote">4</text>
      <text x="33" y="98" class="cote fin">3</text>
      <text x="72" y="88" class="cote">5</text>

      <!-- Le grand : les mêmes angles, des côtés doublés. -->
      <polygon points="160,112 256,112 160,40" class="triangle grand" />
      <rect x="160" y="102" width="10" height="10" class="equerre" />
      <text x="208" y="127" class="cote">8</text>
      <text x="153" y="80" class="cote fin">6</text>
      <text x="222" y="68" class="cote inconnue">{juste ? "10" : "?"}</text>

      {#if juste}
        <!-- La flèche « × 2 » entre les deux triangles. -->
        <text x="116" y="64" class="fois">× 2</text>
        <line x1="96" y1="72" x2="128" y2="72" class="fleche" />
        <polygon points="128,67 138,72 128,77" class="pointe-de-fleche" />
      {/if}
    </svg>
  {/if}

  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={(reponse) => { choisie = reponse; }} />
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

  /* Le tableau de la question 1 : deux rangées, quatre colonnes de même largeur. */
  .tableau { width: 100%; margin: 10px 0; border-collapse: collapse; table-layout: fixed; font-size: 17px; }
  .tableau th, .tableau td { padding: 8px 4px; border: 1.5px solid #b9b3a3; text-align: center; }
  .tableau th { background: #ece8dc; font-size: 14px; }
  .tableau td { background: #ffffff; font-weight: 700; }
  .tableau td.a-trouver { color: var(--action); }
  .tableau td.detour { color: #b45309; background: #fff6e5; }

  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  .sable { fill: #f3ead2; }
  .sol { stroke: #8a6a2a; stroke-width: 2; }
  .ombre { stroke: #2b2f3a; stroke-width: 5; }
  .objet { stroke: #6b3f12; stroke-width: 5; stroke-linecap: round; }
  .rayon { stroke: #e0900a; stroke-width: 2; stroke-dasharray: 6 4; }
  .rayon.detour { stroke: var(--repere); }
  .cote { font-size: 13px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.fin { text-anchor: end; }
  .cote.inconnue { fill: var(--action); font-size: 15px; }

  .triangle { stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .triangle.petit { fill: #dcefd6; }
  .triangle.grand { fill: #d7e6f7; }
  .equerre { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .fois { font-size: 14px; font-weight: 700; fill: var(--encre-douce); text-anchor: middle; }
  .fleche { stroke: var(--encre-douce); stroke-width: 2; }
  .pointe-de-fleche { fill: var(--encre-douce); }
</style>
