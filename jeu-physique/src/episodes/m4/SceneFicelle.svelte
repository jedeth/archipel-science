<!--
  ÉPISODE M4 — MANIPULATION, DEUXIÈME TEMPS : « LA COURBE À LA FICELLE »
  ======================================================================
  LIGNE-MESURE.md, 6.1, étape 5 : « Puis le joueur trace une parabole point par point avec
  une règle et une ficelle (construction par foyer et directrice). »

  LE MONTAGE. Une droite tracée en bas. Une punaise plantée au-dessus. Une règle debout,
  qui glisse le long de la droite. Une ficelle aussi longue que la règle : un bout est noué
  en haut de la règle, l'autre à la punaise. Le crayon tend la ficelle contre la règle.

            haut de la règle  T
                              |        Le crayon P partage la ficelle en deux :
                    ficelle   |          - de T à P, le long de la règle ;
                              P          - de P à la punaise F.
                            / |        La ficelle est aussi longue que la règle : ce que
              punaise  F  /   |        le crayon prend vers la punaise, il le laisse sous
                              |        lui, le long de la règle. Le crayon est donc aussi
          droite du bas ------H---     loin de la punaise F que de la droite (en H).

  Le joueur fait glisser la règle d'un bord à l'autre ; le crayon trace la courbe.
  Les mots « foyer », « directrice » et « parabole » attendent la trouvaille.

  PRÉCAUTION : pendant que le doigt fait glisser la règle, rien ne change de hauteur
  au-dessus du dessin.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { hauteurDeLaCourbe } from "../../lib/coniques.js";
  import { pointDuDoigt } from "../m1/dessin.js";
  import { PUNAISE, DEMI_LARGEUR, HAUT_DE_LA_REGLE, PAS_DE_LA_REGLE, BORD_ATTEINT, ADMIS_DE_LA_FICELLE } from "./donnees.js";
  import { LARGEUR, HAUTEUR, px, py, versLesCarreaux, TRAITS_VERTICAUX, TRAITS_HORIZONTAUX, morceauDeCourbe } from "./dessin.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  // La place de la règle : sa distance à l'axe, en carreaux (négative à gauche).
  let regle = $state(-3);
  // Jusqu'où la règle est allée, à gauche et à droite : la courbe est tracée entre les deux.
  let plusAGauche = $state(-3);
  let plusADroite = $state(-3);
  let dessin = $state(null);            // la balise <svg>, remplie par bind:this
  let tenue = $state(false);            // le doigt tient-il la règle ?

  // ---- Ce qui se calcule tout seul -----------------------------------------------------------
  // Le crayon : sur la règle, à la hauteur de la courbe.
  let crayon = $derived({ x: regle, y: hauteurDeLaCourbe(regle, PUNAISE) });
  // La courbe est-elle tracée d'un bord à l'autre ?
  let tracee = $derived(plusAGauche <= -BORD_ATTEINT && plusADroite >= BORD_ATTEINT);
  // Le morceau de courbe déjà tracé, écrit pour une balise <polyline>.
  let trace = $derived(morceauDeCourbe(plusAGauche, plusADroite));

  // Place la règle, sans sortir du dessin, et retient jusqu'où elle est allée.
  function placer(x) {
    regle = Math.min(DEMI_LARGEUR, Math.max(-DEMI_LARGEUR, x));
    plusAGauche = Math.min(plusAGauche, regle);
    plusADroite = Math.max(plusADroite, regle);
  }

  // Le doigt se pose : il saisit la règle, où qu'il soit sur le dessin.
  function poser(evenement) {
    tenue = true;
    dessin.setPointerCapture(evenement.pointerId);       // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }
  function bouger(evenement) {
    if (!tenue) { return; }
    placer(versLesCarreaux(pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR)).x);
  }
  function lacher() { tenue = false; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Une punaise, une droite, une règle debout qui glisse, et une ficelle aussi longue que
    la règle. Le crayon tend la ficelle contre la règle.
    <strong>Fais glisser la règle d'un bord à l'autre : le crayon trace une courbe.</strong>
  </div>

  <!-- touch-action: none (dans le style) : le doigt qui glisse ne fait pas défiler la page. -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img"
       aria-label="Un quadrillage. En bas, une droite. Au-dessus, une punaise. Une règle debout porte une ficelle tendue par un crayon, qui trace une courbe en creux."
       onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
    <!-- Le quadrillage. -->
    {#each TRAITS_VERTICAUX as x (x)}
      <line x1={px(x)} y1={py(-PUNAISE)} x2={px(x)} y2={py(HAUT_DE_LA_REGLE)} class="quadrillage" />
    {/each}
    {#each TRAITS_HORIZONTAUX as y (y)}
      <line x1={px(-DEMI_LARGEUR)} y1={py(y)} x2={px(DEMI_LARGEUR)} y2={py(y)} class="quadrillage" />
    {/each}

    <!-- La droite du bas, et la courbe déjà tracée. -->
    <line x1={px(-DEMI_LARGEUR) - 6} y1={py(-PUNAISE)} x2={px(DEMI_LARGEUR) + 6} y2={py(-PUNAISE)} class="droite" />
    <polyline points={trace} class="courbe" />

    <!-- La règle : une bande debout, de la droite du bas jusqu'en haut. -->
    <rect x={px(regle) - 5} y={py(HAUT_DE_LA_REGLE)} width="10" height={py(-PUNAISE) - py(HAUT_DE_LA_REGLE)} class="regle" />
    <!-- La ficelle : du haut de la règle au crayon, puis du crayon à la punaise. -->
    <polyline points="{px(regle)},{py(HAUT_DE_LA_REGLE)} {px(crayon.x)},{py(crayon.y)} {px(0)},{py(PUNAISE)}" class="ficelle" />
    <!-- La punaise, puis le crayon. -->
    <circle cx={px(0)} cy={py(PUNAISE)} r="6" class="punaise" />
    <circle cx={px(crayon.x)} cy={py(crayon.y)} r="16" class="halo" />
    <circle cx={px(crayon.x)} cy={py(crayon.y)} r="7" class="crayon" />
  </svg>

  <div class="ecran-panneau">
    <!-- Deux boutons, pour qui préfère ne pas glisser le doigt. -->
    <div class="boutons">
      <button class="bouton-secondaire" disabled={regle <= -DEMI_LARGEUR} onclick={() => placer(regle - PAS_DE_LA_REGLE)}>Règle à gauche</button>
      <button class="bouton-secondaire" disabled={regle >= DEMI_LARGEUR} onclick={() => placer(regle + PAS_DE_LA_REGLE)}>Règle à droite</button>
    </div>
    {#if !tracee}
      <p class="ecran-note">La courbe n'est pas encore tracée jusqu'aux deux bords.</p>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        La courbe est tracée. La ficelle est aussi longue que la règle : le morceau qui va
        du crayon à la punaise a donc la longueur du morceau de règle qui reste sous le
        crayon. Le crayon est toujours aussi loin de la punaise que de la droite.
      </p>
      <Admis phrases={ADMIS_DE_LA_FICELLE} />
      <button class="bouton-principal" onclick={auContinuer}>Relever des points</button>
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; touch-action: none; user-select: none; -webkit-user-select: none; }
  .quadrillage { stroke: #e3e0d6; stroke-width: 1; }
  .droite { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .courbe { fill: none; stroke: var(--calculee); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  .regle { fill: rgba(163, 90, 0, 0.22); stroke: var(--admise); stroke-width: 1; }
  .ficelle { fill: none; stroke: #e65100; stroke-width: 2; stroke-linejoin: round; }
  .punaise { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .halo { fill: rgba(106, 63, 160, 0.16); }
  .crayon { fill: var(--calculee); stroke: #ffffff; stroke-width: 2; }
  .boutons { display: flex; gap: 10px; justify-content: center; }
</style>
