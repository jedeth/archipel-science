<!--
  ÉPISODE M2 — LE GRAPHIQUE DES DEUX OMBRES
  =========================================
  Un graphique qui se remplit mesure après mesure :
    - en abscisse (axe horizontal), l'ombre du bâton, en mètres ;
    - en ordonnée (axe vertical), l'ombre de la pyramide, en mètres.

  Quand le parent donne une droite, elle est tracée d'un bord à l'autre, et l'endroit où
  elle coupe l'axe vertical est marqué d'un anneau, avec sa valeur. C'est là que se voit la
  conséquence d'une ombre mal comptée : la droite ne passe pas par zéro.

  L'axe vertical descend sous zéro (jusqu'à −150 m), justement pour qu'on voie où la droite
  finit quand elle manque zéro. Le composant « Graphique » des autres épisodes ne sait
  tracer que des droites qui passent par zéro : c'est pourquoi celui-ci existe.

  Comme les autres dessins, il a ses propres unités (viewBox de 340 sur 204).
-->
<script>
  import { formaterNombre } from "../../lib/valeurs.js";

  let {
    points = [],        // les points mesurés : [{ x: 2.4, y: 60.77 }, …]
    droite = null,      // la droite à tracer : { pente, ordonnee }, ou null
    depuis = "pied"     // d'où l'ombre de la pyramide est comptée : "pied" ou "milieu" (change la couleur)
  } = $props();

  // ---- Le cadre du tracé ---------------------------------------------------------------------
  // Les marges laissent la place aux nombres des axes.
  const GAUCHE = 46;
  const DROITE = 330;
  const HAUT = 20;
  const BAS = 172;

  // Les valeurs extrêmes des deux axes.
  const X_MAX = 3;          // l'ombre du bâton, de 0 à 3 m
  const Y_MIN = -150;       // l'ombre de la pyramide, de −150 m…
  const Y_MAX = 250;        // …à 250 m

  // Les graduations écrites sur chaque axe.
  const GRADUATIONS_X = [0, 1, 2, 3];
  const GRADUATIONS_Y = [-100, 0, 100, 200];

  // Change une abscisse (en mètres) en position dans le dessin : une règle de trois.
  function px(x) {
    return GAUCHE + (x / X_MAX) * (DROITE - GAUCHE);
  }
  // Même chose pour une ordonnée. Dans un dessin SVG, y grandit vers le BAS : on part
  // donc du bas du cadre, et on remonte.
  function py(y) {
    return BAS - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (BAS - HAUT);
  }

  // Écrit un nombre des axes avec le vrai signe « moins » (−), plus lisible que le tiret (-).
  function ecrire(nombre, decimales) {
    return formaterNombre(nombre, decimales).replace("-", "−");
  }

  // Les deux bouts de la droite : au bord gauche (x = 0) et au bord droit (x = X_MAX).
  let bouts = $derived(
    droite === null
      ? null
      : { gauche: droite.ordonnee, droit: droite.pente * X_MAX + droite.ordonnee }
  );
  // La droite passe-t-elle par zéro ? On tolère un demi-mètre : c'est invisible à cette échelle.
  let parZero = $derived(droite !== null && Math.abs(droite.ordonnee) < 0.5);
</script>

<svg viewBox="0 0 340 204" class="graphique" role="img"
     aria-label="Un graphique : l'ombre de la pyramide en fonction de l'ombre du bâton. {points.length} point(s) mesuré(s).">
  <!-- Le quadrillage : un trait fin à chaque graduation. -->
  {#each GRADUATIONS_Y as y (y)}
    <line x1={GAUCHE} y1={py(y)} x2={DROITE} y2={py(y)} class="grille" />
    <!-- 11 unités à gauche de l'axe : la place de l'anneau qui marque la droite. -->
    <text x={GAUCHE - 11} y={py(y) + 4} class="nombre fin">{ecrire(y, 0)}</text>
  {/each}
  {#each GRADUATIONS_X as x (x)}
    <line x1={px(x)} y1={HAUT} x2={px(x)} y2={BAS} class="grille" />
    <text x={px(x)} y={BAS + 13} class="nombre">{x}</text>
  {/each}

  <!-- Les deux axes, plus épais : la ligne « zéro » de chaque grandeur. -->
  <line x1={GAUCHE} y1={py(0)} x2={DROITE} y2={py(0)} class="axe" />
  <line x1={px(0)} y1={HAUT} x2={px(0)} y2={BAS} class="axe" />

  <!-- Les légendes des axes. -->
  <text x={GAUCHE - 40} y="11" class="legende">ombre de la pyramide (m)</text>
  <text x={DROITE} y="200" class="legende fin">ombre du bâton (m)</text>

  <!-- La droite, d'un bord à l'autre, et l'endroit où elle coupe l'axe vertical. -->
  {#if bouts !== null}
    <line x1={px(0)} y1={py(bouts.gauche)} x2={px(X_MAX)} y2={py(bouts.droit)} class="droite {depuis}" />
    <circle cx={px(0)} cy={py(bouts.gauche)} r="7" class="anneau" class:par-zero={parZero} />
    <!-- La valeur est écrite sous l'anneau, à droite : la droite, elle, monte. -->
    <text x={px(0) + 12} y={py(bouts.gauche) + 16} class="coupe" class:par-zero={parZero}>
      {parZero ? "zéro" : ecrire(bouts.gauche, 2) + " m"}
    </text>
  {/if}

  <!-- Les points mesurés. Chacun est placé par un déplacement (transform) : quand sa
       hauteur change, le navigateur le fait glisser en douceur jusqu'à sa nouvelle place. -->
  {#each points as point, numero (numero)}
    <circle r="5" class="point {depuis}" style="transform: translate({px(point.x)}px, {py(point.y)}px);" />
  {/each}
</svg>

<style>
  .graphique { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }

  .grille { stroke: #d9d4c6; stroke-width: 1; }
  .axe { stroke: var(--encre); stroke-width: 1.8; }
  .nombre { font-size: 10.5px; fill: var(--encre-douce); text-anchor: middle; }
  .nombre.fin { text-anchor: end; }
  .legende { font-size: 10.5px; font-weight: 600; fill: var(--encre); }
  .legende.fin { text-anchor: end; }

  .droite { stroke-width: 2; }
  .droite.pied { stroke: #e65100; }
  .droite.milieu { stroke: #0b6e4f; }

  .point { stroke: #ffffff; stroke-width: 1.5; transition: transform 0.45s ease; }
  .point.pied { fill: #e65100; }
  .point.milieu { fill: #0b6e4f; }

  /* L'anneau qui marque l'endroit où la droite coupe l'axe vertical. */
  .anneau { fill: none; stroke: #e65100; stroke-width: 2; }
  .anneau.par-zero { stroke: #0b6e4f; }
  .coupe { font-size: 12px; font-weight: 700; fill: #b23c00; }
  .coupe.par-zero { fill: #0b6e4f; }
</style>
