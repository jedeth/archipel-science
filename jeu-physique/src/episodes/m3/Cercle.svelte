<!--
  ÉPISODE M3 — LE CERCLE, SES POINTS, SES CORDES ET SES RÉGIONS
  =============================================================
  Le dessin que partagent le pari et la manipulation. On y voit :
    - un cercle ;
    - les points déjà placés, tous reliés deux à deux par des cordes ;
    - l'emplacement du point suivant, sous la forme d'un anneau qui clignote ;
    - les régions coloriées.

  Ce composant ne décide rien : il dessine ce que ses propriétés lui disent, et prévient
  son parent quand le doigt touche l'emplacement du point suivant, ou l'intérieur du cercle.

  Le dessin a ses propres unités (viewBox de 340 sur 320) ; le navigateur l'agrandit ou le
  réduit pour qu'il occupe la largeur de l'écran.
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { CENTRE, RAYON, EMPLACEMENTS, cordesPour } from "./donnees.js";

  let {
    nombre,                  // combien de points sont placés (de 1 à 6)
    aPlacer = false,         // true : l'emplacement du point suivant est montré, et se touche
    auPlacer = () => {},     // appelée quand le doigt touche cet emplacement
    coloriees = [],          // les régions coloriées : une liste de polygones (listes de points { x, y })
    auToucher = null         // une fonction : appelée avec le point touché, s'il est dans le cercle
  } = $props();

  const LARGEUR = 340;
  const HAUT = 320;
  // À moins de cette distance de l'emplacement du point suivant, le doigt le « touche ».
  const PRES = 30;

  // Les couleurs des régions, prises l'une après l'autre ; après la dernière, on recommence.
  const COULEURS = ["#f8c9a0", "#bfe0c8", "#c5d8f2", "#f3e2a1", "#e3c6ea", "#f5b9bd", "#b9e3e6", "#d9d2c1"];

  // $derived : recalculé tout seul quand « nombre » change.
  let points = $derived(EMPLACEMENTS.slice(0, nombre));       // les points placés
  let cordes = $derived(cordesPour(nombre));                   // les cordes qui les relient
  // L'emplacement du point suivant, s'il en reste un.
  let suivant = $derived(aPlacer && nombre < EMPLACEMENTS.length ? EMPLACEMENTS[nombre] : null);

  // Écrit un polygone comme l'attend la balise <polygon> : « x,y x,y x,y ».
  function enTexte(polygone) {
    return polygone.map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
  }

  let dessin = $state(null);      // la balise <svg>, pour savoir où est le doigt

  // Le doigt se pose : sur l'emplacement du point suivant, ou dans le cercle.
  function poser(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    // Math.hypot donne la distance entre deux points (le théorème de l'épisode M1).
    if (suivant !== null && Math.hypot(doigt.x - suivant.x, doigt.y - suivant.y) <= PRES) {
      auPlacer();
      return;
    }
    if (auToucher !== null && Math.hypot(doigt.x - CENTRE.x, doigt.y - CENTRE.y) < RAYON) {
      auToucher(doigt);
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUT}" class="cercle" role="img"
     aria-label="Un cercle avec {nombre} point(s), tous reliés deux à deux. {coloriees.length} région(s) coloriée(s)."
     onpointerdown={poser}>

  <!-- Le fond du disque, blanc : une région non coloriée reste blanche. -->
  <circle cx={CENTRE.x} cy={CENTRE.y} r={RAYON} class="fond" />

  <!-- Les régions coloriées. -->
  {#each coloriees as region, numero (numero)}
    <polygon points={enTexte(region)} fill={COULEURS[numero % COULEURS.length]} class="region" />
  {/each}

  <!-- Les cordes, puis le cercle par-dessus. -->
  {#each cordes as corde, numero (numero)}
    <line x1={corde.a.x} y1={corde.a.y} x2={corde.b.x} y2={corde.b.y} class="corde" />
  {/each}
  <circle cx={CENTRE.x} cy={CENTRE.y} r={RAYON} class="bord" />

  <!-- Les points placés. -->
  {#each points as point, numero (numero)}
    <circle cx={point.x} cy={point.y} r="6" class="point" />
  {/each}

  <!-- L'emplacement du point suivant : un anneau qui clignote. -->
  {#if suivant !== null}
    <circle cx={suivant.x} cy={suivant.y} r="13" class="emplacement" />
    <circle cx={suivant.x} cy={suivant.y} r="4" class="graine" />
  {/if}
</svg>

<style>
  .cercle { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }

  .fond { fill: #ffffff; }
  .bord { fill: none; stroke: var(--encre); stroke-width: 2.5; }
  .corde { stroke: var(--encre); stroke-width: 1.4; }
  .region { stroke: none; }
  .point { fill: var(--encre); stroke: #ffffff; stroke-width: 1.5; }

  .emplacement { fill: rgba(27, 94, 191, 0.12); stroke: var(--action); stroke-width: 2.5; stroke-dasharray: 5 4; animation: clignoter 1.2s ease-in-out infinite; }
  .graine { fill: var(--action); }
  /* L'anneau devient plus pâle puis revient, sans fin : il attire l'œil. */
  @keyframes clignoter {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
</style>
