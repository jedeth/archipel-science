<!--
  ÉPISODE M1 — LE TRIANGLE ET SES TROIS CARRÉS
  ============================================
  Le dessin central de l'épisode : un triangle dont deux côtés mesurent 3 et 4 carreaux,
  et un carré construit sur chacun de ses trois côtés.

  Le côté de 3 est couché et ne bouge pas. Le côté de 4 tourne autour du sommet commun :
  à 90°, il est debout, et le triangle a un angle droit. Si le parent le permet
  (« saisissable »), le joueur pousse ce côté avec le doigt, et les carrés suivent.

  Utilisation :
    <TroisCarres />                                        le triangle à angle droit, immobile
    <TroisCarres angle={angle} saisissable auTourner={(a) => { angle = a; }} />
-->
<script>
  import Grille from "./Grille.svelte";
  import { enPoints, pointDuDoigt } from "./dessin.js";
  import { boutDuCote, angleVers } from "../../lib/geoplan.js";
  import { COTE_A, COTE_B, ANGLE_MIN, ANGLE_MAX, AIMANT } from "./donnees.js";

  let {
    angle = 90,              // l'angle entre les deux petits côtés, en degrés
    etiquetteC = "?",        // ce qui est écrit dans le grand carré : « ? », « 25 », « 20,8 »…
    saisissable = false,     // le joueur peut-il pousser le sommet ?
    auTourner = () => {}     // appelée avec le nouvel angle quand le joueur pousse
  } = $props();

  // ---- Les réglages du dessin -------------------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 264;
  const PAS = 21;            // la taille d'un carreau
  const X0 = 140;            // où se trouve, dans le dessin, le sommet de l'angle
  const Y0 = 190;

  // ---- Les points de la figure, en carreaux, à partir du sommet de l'angle ----------------
  const O = { x: 0, y: 0 };              // le sommet de l'angle
  const A = { x: COTE_A, y: 0 };         // le bout du côté couché

  // Le bout du côté qui tourne. $derived : recalculé chaque fois que l'angle change.
  let B = $derived(boutDuCote(COTE_B, angle));

  // Le carré sur le côté couché : il pend en dessous.
  const CARRE_A = [O, A, { x: COTE_A, y: COTE_A }, { x: 0, y: COTE_A }];

  // Le carré sur le côté qui tourne. Pour le construire, on part des deux bouts du côté et
  // on avance, à angle droit, d'une longueur égale au côté, du côté opposé au triangle.
  let carreB = $derived.by(() => {
    const radians = (angle * Math.PI) / 180;
    // La direction « à angle droit du côté, en s'éloignant du triangle », longue de COTE_B.
    const ecart = { x: -Math.sin(radians) * COTE_B, y: -Math.cos(radians) * COTE_B };
    return [O, B, { x: B.x + ecart.x, y: B.y + ecart.y }, { x: ecart.x, y: ecart.y }];
  });

  // Le carré sur le troisième côté, celui qui relie A à B. Même construction : on tourne
  // le côté d'un quart de tour pour savoir de combien avancer.
  let carreC = $derived.by(() => {
    const cote = { x: B.x - A.x, y: B.y - A.y };         // le chemin de A vers B
    const ecart = { x: -cote.y, y: cote.x };             // le même chemin, tourné d'un quart de tour
    return [A, B, { x: B.x + ecart.x, y: B.y + ecart.y }, { x: A.x + ecart.x, y: A.y + ecart.y }];
  });

  // Le milieu d'un carré : la moyenne de ses quatre sommets. C'est là qu'on écrit son nombre.
  function milieu(carre) {
    return {
      x: X0 + ((carre[0].x + carre[1].x + carre[2].x + carre[3].x) / 4) * PAS,
      y: Y0 + ((carre[0].y + carre[1].y + carre[2].y + carre[3].y) / 4) * PAS
    };
  }

  // ---- Suivre le doigt ----------------------------------------------------------------------
  let dessin = $state(null);       // la balise <svg>
  let tenu = $state(false);        // le doigt pousse-t-il le sommet ?

  // Calcule l'angle que demande la position du doigt, et prévient le parent.
  function tourner(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    // La position du doigt en carreaux, à partir du sommet de l'angle.
    let demande = angleVers({ x: (doigt.x - X0) / PAS, y: (doigt.y - Y0) / PAS });
    // On reste entre les deux angles permis.
    demande = Math.min(ANGLE_MAX, Math.max(ANGLE_MIN, demande));
    // Tout près de l'angle droit, le sommet s'y aimante.
    if (Math.abs(demande - 90) <= AIMANT) { demande = 90; }
    auTourner(Math.round(demande));
  }

  function saisir(evenement) {
    if (!saisissable) { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);
    tourner(evenement);
  }

  function pousser(evenement) {
    if (tenu) { tourner(evenement); }
  }

  function lacher() {
    tenu = false;
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="figure" class:saisissable role="img"
     aria-label={"Un triangle de côtés 3 et 4 qui font un angle de " + angle + " degrés, et un carré sur chacun de ses trois côtés."}
     onpointerdown={saisir} onpointermove={pousser} onpointerup={lacher} onpointercancel={lacher}>
  <Grille colonnes={13} lignes={12} pas={PAS} x={X0 - 6 * PAS} y={Y0 - 9 * PAS} />

  <!-- Les trois carrés, puis le triangle par-dessus. -->
  <polygon points={enPoints(CARRE_A, PAS, X0, Y0)} class="carre petit-a" />
  <polygon points={enPoints(carreB, PAS, X0, Y0)} class="carre petit-b" />
  <polygon points={enPoints(carreC, PAS, X0, Y0)} class="carre grand" />
  <polygon points={enPoints([O, A, B], PAS, X0, Y0)} class="triangle" />

  <!-- L'équerre : elle n'apparaît que si l'angle est droit. -->
  {#if angle === 90}
    <rect x={X0} y={Y0 - 9} width="9" height="9" class="equerre" />
  {/if}

  <!-- Le nombre de carreaux de chaque carré, écrit en son milieu. -->
  <text x={milieu(CARRE_A).x} y={milieu(CARRE_A).y + 6} class="nombre">9</text>
  <text x={milieu(carreB).x} y={milieu(carreB).y + 6} class="nombre">16</text>
  <text x={milieu(carreC).x} y={milieu(carreC).y + 6} class="nombre grand-nombre">{etiquetteC}</text>

  <!-- L'angle, écrit près du sommet. -->
  <text x={X0 + 8} y={Y0 + 15} class="angle">{angle}°</text>

  {#if saisissable}
    <!-- La poignée, au bout du côté qui tourne. -->
    <circle cx={X0 + B.x * PAS} cy={Y0 + B.y * PAS} r="11" class="poignee" class:tenu />
  {/if}
</svg>

<style>
  .figure {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
    -webkit-user-select: none;
  }
  /* Quand on peut pousser le sommet, le doigt ne doit pas faire défiler la page. */
  .figure.saisissable { touch-action: none; }

  .carre { stroke-width: 2; }
  .petit-a { fill: rgba(11, 110, 79, 0.22); stroke: #0b6e4f; }
  .petit-b { fill: rgba(21, 101, 168, 0.22); stroke: #1565a8; }
  .grand { fill: rgba(230, 81, 0, 0.20); stroke: #e65100; }
  .triangle { fill: #ffffff; stroke: var(--encre); stroke-width: 2.5; stroke-linejoin: round; }
  .equerre { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .nombre { font-size: 16px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .grand-nombre { fill: #b33f00; }
  .angle { font-size: 12px; font-weight: 700; fill: var(--encre-douce); }
  .poignee { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .poignee.tenu { fill: #8e1b1b; }
</style>
