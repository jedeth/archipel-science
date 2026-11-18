<!--
  COMPOSANT « PENDULE »
  =====================
  Le dessin d'un pendule : un support, un fil, une bille, et derrière eux un rapporteur
  gradué qui permet de lire l'angle du fil avec la verticale.

  Ce composant ne décide de rien : il dessine le pendule à l'angle qu'on lui donne.
  C'est la scène qui fait avancer le temps et calcule l'angle (src/lib/pendule.js).

  REPÈRE DU DESSIN : 300 de large, 200 de haut (attribut viewBox) : assez large pour que
  la bille reste dans le dessin quand le fil est écarté de 60°. Le pivot, d'où pend
  le fil, est en haut au milieu. Le fil mesure 150 dans ces unités, quelle que soit sa
  vraie longueur : le dessin n'est pas à l'échelle de la règle des autres montages.

  CONVENTION : un angle positif écarte la bille vers la DROITE.
-->
<script>
  let {
    angle = 0,            // l'angle du fil avec la verticale, en degrés
    marques = [],         // des angles à signaler sur le rapporteur : [10, 60]
    defilable = true      // le doigt posé sur le dessin fait-il défiler la page ?
  } = $props();

  // ---- Dimensions du dessin ---------------------------------------------------
  const X_PIVOT = 150;
  const Y_PIVOT = 22;
  const LONGUEUR_FIL = 150;
  const RAYON_RAPPORTEUR = 110;
  const RAYON_BILLE = 9;

  // Où se trouve le point situé à une distance "rayon" du pivot, dans la direction qui
  // fait cet angle avec la verticale ? Les fonctions sin et cos veulent des radians :
  // on convertit les degrés en multipliant par π / 180.
  function point(angleEnDegres, rayon) {
    const radians = (angleEnDegres * Math.PI) / 180;
    return {
      x: X_PIVOT + rayon * Math.sin(radians),
      y: Y_PIVOT + rayon * Math.cos(radians)      // l'axe y du dessin pointe vers le bas
    };
  }

  // La position de la bille à cet instant.
  let bille = $derived(point(angle, LONGUEUR_FIL));

  // Les graduations du rapporteur : tous les 10°, de −70° à +70°.
  const graduations = [];
  for (let a = -70; a <= 70; a = a + 10) {
    graduations.push({
      angle: a,
      debut: point(a, RAYON_RAPPORTEUR - (a % 30 === 0 ? 10 : 6)),
      fin: point(a, RAYON_RAPPORTEUR),
      // Un nombre tous les 30°, écrit un peu au-delà de l'arc.
      etiquette: a % 30 === 0 ? point(a, RAYON_RAPPORTEUR + 11) : null
    });
  }

  // L'arc du rapporteur, de −70° à +70°. La commande « A » d'un tracé SVG dessine un arc
  // de cercle : rayon, rayon, puis le point d'arrivée.
  const debutArc = point(-70, RAYON_RAPPORTEUR);
  const finArc = point(70, RAYON_RAPPORTEUR);
  const traceArc = "M " + debutArc.x + " " + debutArc.y +
    " A " + RAYON_RAPPORTEUR + " " + RAYON_RAPPORTEUR + " 0 0 0 " + finArc.x + " " + finArc.y;
</script>

<svg viewBox="0 0 300 200" class="pendule" class:defilable role="img"
     aria-label="Un pendule : une bille au bout d'un fil, devant un rapporteur gradué">

  <!-- Le support : une barre fixe, avec ses hachures. -->
  <rect x={X_PIVOT - 50} y={Y_PIVOT - 12} width="100" height="12" class="support" />
  {#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
    <line x1={X_PIVOT - 42 + i * 13} y1={Y_PIVOT - 12} x2={X_PIVOT - 34 + i * 13} y2={Y_PIVOT - 20} class="hachure" />
  {/each}

  <!-- Le rapporteur : son arc, ses graduations et ses nombres. -->
  <path d={traceArc} class="arc" />
  {#each graduations as g (g.angle)}
    <line x1={g.debut.x} y1={g.debut.y} x2={g.fin.x} y2={g.fin.y} class="graduation" />
    {#if g.etiquette !== null}
      <!-- Math.abs retire le signe : on écrit 30° des deux côtés de la verticale. -->
      <text x={g.etiquette.x} y={g.etiquette.y + 3} class="numero">{Math.abs(g.angle)}°</text>
    {/if}
  {/each}

  <!-- La verticale, en pointillés : la position de repos du pendule. -->
  <line x1={X_PIVOT} y1={Y_PIVOT} x2={X_PIVOT} y2={Y_PIVOT + LONGUEUR_FIL + 16} class="verticale" />

  <!-- Les angles signalés : un trait fin du pivot jusqu'au rapporteur. -->
  {#each marques as marque (marque)}
    {@const bout = point(marque, RAYON_RAPPORTEUR)}
    <line x1={X_PIVOT} y1={Y_PIVOT} x2={bout.x} y2={bout.y} class="marque" />
  {/each}

  <!-- Le fil et la bille. -->
  <line x1={X_PIVOT} y1={Y_PIVOT} x2={bille.x} y2={bille.y} class="fil" />
  <circle cx={X_PIVOT} cy={Y_PIVOT} r="3" class="pivot" />
  <circle cx={bille.x} cy={bille.y} r={RAYON_BILLE} class="bille" />
</svg>

<style>
  .pendule {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
    -webkit-user-select: none;
  }

  /* Rien ne se fait glisser sur ce dessin : le doigt peut faire défiler la page. */
  .pendule.defilable {
    touch-action: pan-y;
  }

  .support    { fill: #6b5b4b; }
  .hachure    { stroke: #6b5b4b; stroke-width: 1.5; }
  .arc        { fill: none; stroke: #b59b3a; stroke-width: 1.4; }
  .graduation { stroke: #4a3f18; stroke-width: 1; }
  .numero     { font-size: 9px; text-anchor: middle; fill: #4a3f18; }
  .verticale  { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .marque     { stroke: var(--action); stroke-width: 1; stroke-dasharray: 4 3; }
  .fil        { stroke: #55606e; stroke-width: 1.6; }
  .pivot      { fill: #55606e; }
  .bille      { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.4; }
</style>
