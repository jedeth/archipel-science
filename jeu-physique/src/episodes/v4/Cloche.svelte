<!--
  ÉPISODE V4 — LE DESSIN DE LA POMPE À AIR
  ========================================
  Une cloche de verre posée sur un plateau. Sous la cloche, une montre pend à un fil. À
  droite, la pompe qui retire l'air. À gauche, ce qu'on entend au-dehors.

        ((   ╭─────╮
       ((    │  |  │    ┌─┐
        ((   │ (◷) │    │ │  la pompe
             └─────┴────┴─┘

  Ce composant ne calcule rien : on lui dit quelle part de l'air reste, et quelle est la
  force du tic-tac entendu. Il dessine l'air comme des points : moins il en reste, moins il
  y a de points. (C'est une image : les grains de l'air sont bien trop petits pour être vus.)
-->
<script>
  let {
    part = 1,               // la part de l'air qui reste sous la cloche, de 0 à 1
    force = 1,              // la force du tic-tac entendu au-dehors, de 0 à 1
    description = "Une montre suspendue sous la cloche de verre d'une pompe à air."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 170;
  const CENTRE = 150;             // l'abscisse du milieu de la cloche
  const RAYON = 58;               // le rayon du dôme de la cloche
  const Y_DOME = 72;              // la hauteur où le dôme devient droit
  const Y_PLATEAU = 142;          // la hauteur du plateau
  const MONTRE = { x: CENTRE, y: 84, rayon: 17 };
  const NOMBRE_DE_POINTS = 48;    // le nombre de points d'air quand la cloche est pleine

  // Un nombre « au hasard » entre 0 et 1, mais toujours le même pour le même numéro : le
  // dessin ne change pas d'une fois sur l'autre. (Une recette classique : on prend les
  // décimales d'un grand nombre fabriqué avec un sinus.)
  function hasard(numero) {
    const grand = Math.sin(numero * 12.9898) * 43758.5453;
    return grand - Math.floor(grand);
  }

  // Les places des points d'air, calculées une fois pour toutes. On tire des places au
  // hasard dans le rectangle de la cloche, et on ne garde que celles qui sont bien sous le
  // verre, et pas sur la montre.
  const PLACES = [];
  for (let numero = 1; PLACES.length < NOMBRE_DE_POINTS && numero < 2000; numero += 1) {
    const x = CENTRE - RAYON + 6 + hasard(numero) * (2 * RAYON - 12);
    const y = Y_DOME - RAYON + 6 + hasard(numero + 0.5) * (Y_PLATEAU - Y_DOME + RAYON - 12);
    // Au-dessus de la partie droite, il faut être dans le rond du dôme.
    // Math.hypot(a, b) : la longueur de l'hypoténuse, donc la distance entre deux points.
    const sousLeDome = y >= Y_DOME || Math.hypot(x - CENTRE, y - Y_DOME) < RAYON - 6;
    const surLaMontre = Math.hypot(x - MONTRE.x, y - MONTRE.y) < MONTRE.rayon + 5;
    if (sousLeDome && !surLaMontre) { PLACES.push({ x: x, y: y }); }
  }

  // Les points à dessiner : d'autant moins nombreux qu'il reste peu d'air.
  // slice(0, n) : les n premiers de la liste.
  let points = $derived(PLACES.slice(0, Math.round(NOMBRE_DE_POINTS * part)));
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- Ce qu'on entend au-dehors : trois arcs, d'autant plus pâles que le tic-tac est faible. -->
  <g class="ondes" style="opacity: {force}">
    <path d="M 70 62 Q 58 84 70 106" />
    <path d="M 54 50 Q 36 84 54 118" />
    <path d="M 38 38 Q 14 84 38 130" />
  </g>
  <text x="44" y="164" class="etiquette">ce qu'on entend</text>

  <!-- L'air sous la cloche : des points. -->
  {#each points as point (point.x)}
    <circle cx={point.x} cy={point.y} r="1.6" class="air" />
  {/each}

  <!-- La cloche de verre : deux côtés droits et un dôme. -->
  <path d="M {CENTRE - RAYON} {Y_PLATEAU} L {CENTRE - RAYON} {Y_DOME} A {RAYON} {RAYON} 0 0 1 {CENTRE + RAYON} {Y_DOME} L {CENTRE + RAYON} {Y_PLATEAU}" class="verre" />

  <!-- Le fil et la montre. -->
  <line x1={CENTRE} y1={Y_DOME - RAYON} x2={CENTRE} y2={MONTRE.y - MONTRE.rayon} class="fil" />
  <circle cx={MONTRE.x} cy={MONTRE.y} r={MONTRE.rayon} class="montre" />
  <!-- Les deux aiguilles. -->
  <line x1={MONTRE.x} y1={MONTRE.y} x2={MONTRE.x} y2={MONTRE.y - 11} class="aiguille" />
  <line x1={MONTRE.x} y1={MONTRE.y} x2={MONTRE.x + 8} y2={MONTRE.y + 4} class="aiguille" />

  <!-- Le plateau, le tuyau, et la pompe. -->
  <rect x={CENTRE - RAYON - 12} y={Y_PLATEAU} width={2 * RAYON + 24} height="7" rx="2" class="plateau" />
  <path d="M {CENTRE + RAYON + 12} {Y_PLATEAU + 4} L 262 {Y_PLATEAU + 4}" class="tuyau" />
  <rect x="262" y="78" width="30" height="72" rx="3" class="pompe" />
  <line x1="277" y1="78" x2="277" y2="50" class="tige" />
  <line x1="262" y1="50" x2="292" y2="50" class="tige" />
  <text x="277" y="164" class="etiquette">la pompe</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .ondes path { fill: none; stroke: var(--action); stroke-width: 2.5; stroke-linecap: round; }
  /* transition : la force du tic-tac change en douceur, en un tiers de seconde. */
  .ondes { transition: opacity 0.3s; }
  .air { fill: var(--fleche-ressort); }
  .verre { fill: rgba(120, 170, 200, 0.12); stroke: var(--encre-douce); stroke-width: 2; }
  .fil { stroke: var(--encre); stroke-width: 1; }
  .montre { fill: #ffffff; stroke: var(--encre); stroke-width: 2; }
  .aiguille { stroke: var(--encre); stroke-width: 1.6; stroke-linecap: round; }
  .plateau { fill: var(--encre); }
  .tuyau { stroke: var(--encre); stroke-width: 3; }
  .pompe { fill: none; stroke: var(--encre); stroke-width: 2; }
  .tige { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
</style>
