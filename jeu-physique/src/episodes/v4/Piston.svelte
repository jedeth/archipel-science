<!--
  ÉPISODE V4 — LE DESSIN DU PISTON
  ================================
  Un cylindre fermé à gauche, plein d'air, et un piston que l'on enfonce par la droite.

      ┌──────────────────────┬─┐
      │ · ·  ·   · ·  ·  ·   │█│━━━━━┥  la poignée
      └──────────────────────┴─┘

  Ce composant ne calcule rien : on lui dit si le piston est enfoncé, et s'il l'a été vite.
  Le piston glisse lentement (une seconde et demie) ou d'un coup (deux dixièmes de seconde) :
  c'est toute la différence entre les deux essais. Quand il a été enfoncé vite, l'air est
  teinté d'orange : il s'est échauffé.

  L'animation est faite par le navigateur lui-même, avec la propriété CSS « transition » :
  on change la place du piston, et le navigateur fait glisser le dessin d'une place à
  l'autre pendant la durée demandée.
-->
<script>
  let {
    enfonce = false,        // le piston est-il enfoncé d'un dixième ?
    vite = false,           // a-t-il été enfoncé vite ?
    description = "Un cylindre plein d'air, fermé par un piston."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 96;
  const X_FOND = 40;              // le fond du cylindre, à gauche
  const X_PISTON = 240;           // la face du piston, quand il n'est pas enfoncé
  const COURSE = (X_PISTON - X_FOND) / 10;    // un dixième de la longueur d'air : 20 points
  const Y_HAUT = 24;
  const Y_BAS = 72;
  const NOMBRE_DE_POINTS = 36;

  // Un nombre « au hasard » entre 0 et 1, toujours le même pour le même numéro.
  function hasard(numero) {
    const grand = Math.sin(numero * 12.9898) * 43758.5453;
    return grand - Math.floor(grand);
  }
  // Les points d'air : « u » dit où est le point dans la longueur (0 : au fond ; 1 : contre
  // le piston), « y » sa hauteur.
  const POINTS = [];
  for (let numero = 1; numero <= NOMBRE_DE_POINTS; numero += 1) {
    POINTS.push({ u: hasard(numero), y: Y_HAUT + 5 + hasard(numero + 0.5) * (Y_BAS - Y_HAUT - 10) });
  }

  // De combien le piston est décalé vers la gauche, en points.
  let decalage = $derived(enfonce ? COURSE : 0);
  // La durée du glissement, en secondes.
  let duree = $derived(vite ? 0.2 : 1.5);
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- L'air : un fond de couleur, qui tourne à l'orange quand l'air s'est échauffé. -->
  <rect x={X_FOND} y={Y_HAUT} width={X_PISTON - X_FOND} height={Y_BAS - Y_HAUT} class="gaz" class:chaud={enfonce && vite} />

  <!-- Les points d'air. Chacun se décale en proportion de sa place : un point collé au
       piston le suit, un point collé au fond ne bouge pas. -->
  {#each POINTS as point (point.u)}
    <circle cx={X_FOND + 4 + point.u * (X_PISTON - X_FOND - 8)} cy={point.y} r="1.8" class="air"
            style="transform: translateX({-decalage * point.u}px); transition: transform {duree}s linear" />
  {/each}

  <!-- Le cylindre : trois côtés (le quatrième est le piston). -->
  <path d="M {X_PISTON + 46} {Y_HAUT} L {X_FOND} {Y_HAUT} L {X_FOND} {Y_BAS} L {X_PISTON + 46} {Y_BAS}" class="cylindre" />

  <!-- Le piston, sa tige et sa poignée : un groupe qui glisse d'un bloc. -->
  <g style="transform: translateX({-decalage}px); transition: transform {duree}s linear">
    <rect x={X_PISTON} y={Y_HAUT + 1} width="12" height={Y_BAS - Y_HAUT - 2} class="piston" />
    <line x1={X_PISTON + 12} y1={(Y_HAUT + Y_BAS) / 2} x2={X_PISTON + 78} y2={(Y_HAUT + Y_BAS) / 2} class="tige" />
    <line x1={X_PISTON + 78} y1={Y_HAUT + 6} x2={X_PISTON + 78} y2={Y_BAS - 6} class="poignee" />
  </g>

  <!-- Le repère du dixième : jusqu'où l'on enfonce. -->
  <line x1={X_PISTON - COURSE} y1={Y_BAS + 4} x2={X_PISTON - COURSE} y2={Y_BAS + 12} class="repere" />
  <line x1={X_PISTON} y1={Y_BAS + 4} x2={X_PISTON} y2={Y_BAS + 12} class="repere" />
  <text x={X_PISTON - COURSE / 2} y={HAUTEUR - 2} class="etiquette">un dixième</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .gaz { fill: rgba(120, 170, 200, 0.16); transition: fill 0.4s; }
  .gaz.chaud { fill: rgba(240, 150, 60, 0.3); }
  .air { fill: var(--fleche-ressort); }
  .cylindre { fill: none; stroke: var(--encre); stroke-width: 2.5; stroke-linejoin: round; }
  .piston { fill: var(--encre); }
  .tige { stroke: var(--encre); stroke-width: 4; }
  .poignee { stroke: var(--encre); stroke-width: 5; stroke-linecap: round; }
  .repere { stroke: var(--encre-douce); stroke-width: 1; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
</style>
