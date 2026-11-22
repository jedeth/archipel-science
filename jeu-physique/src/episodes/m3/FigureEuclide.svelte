<!--
  ÉPISODE M3 — LA FIGURE D'EUCLIDE, DESSINÉE
  ==========================================
  Ce composant dessine la figure de la preuve : le triangle à angle droit, les trois carrés
  construits sur ses côtés, et la hauteur prolongée qui coupe le grand carré en deux
  rectangles. Il ne décide de rien : on lui dit quelles pièces montrer et où est la poignée,
  et il prévient quand le doigt tire cette poignée.

  Il sert deux fois : en grand, dans la scène des trois gestes (SceneEuclide.svelte), où le
  joueur tire la poignée ; en petit et sans poignée, dans « les pas de la preuve »
  (ScenePas.svelte), où il rappelle chaque geste.

  Tous les calculs de la figure sont dans src/lib/euclide.js, vérifiés par des tests.
  LES COORDONNÉES : la figure est décrite en « carreaux », avec y vers le haut ; le dessin
  SVG compte en unités d'écran, avec y vers le bas. Les fonctions versLeDessin et
  versLaFigure font le passage de l'une à l'autre.
-->
<script>
  import {
    carreDuCote, carreDeLHypotenuse, rectangleSousLHypotenuse, cadre, versLeDessin, versLaFigure
  } from "../../lib/euclide.js";
  import { pointDuDoigt } from "../m1/dessin.js";

  let {
    f,                        // la figure (rendue par la fonction « figure » de euclide.js)
    pieces = [],              // les pièces qui bougent : [{ cote: "gauche" | "droite", points: [...] }]
    rectangles = [],          // les côtés dont le rectangle est rempli : ["gauche", "droite"]
    fantomes = [],            // des contours en pointillés (où était la pièce) : des listes de points
    poignee = null,           // le point rouge à tirer, ou null s'il n'y en a pas
    guide = null,             // le chemin de la poignée : { type: "ligne", de, a } ou { type: "arc", centre, de, a, horaire }
    auTirer = null,           // appelée quand le doigt tire la poignée, avec le point du doigt dans la figure
    petite = false,           // true : un dessin plus petit, pour un rappel
    description               // ce que dit un lecteur d'écran à la place du dessin
  } = $props();

  // La taille du dessin, dans ses propres unités (il s'étire ensuite à la largeur de l'écran).
  const LARGEUR = 340;
  const HAUTEUR = 344;
  const MARGE = 14;
  // À quelle distance de la poignée le doigt peut se poser pour la saisir. Large : la poignée
  // est petite, un doigt est gros.
  const PRISE = 54;

  // Le cadre : l'échelle et la place de la figure dans le dessin. $derived : recalculé tout
  // seul quand la figure change (quand on change de triangle).
  let c = $derived(cadre(f, LARGEUR, HAUTEUR, MARGE));

  // Écrit une liste de points de la figure sous la forme que le SVG attend : "x1,y1 x2,y2 …".
  function enPoints(polygone) {
    return polygone.map((point) => {
      const p = versLeDessin(point, c);
      return p.x.toFixed(1) + "," + p.y.toFixed(1);      // toFixed(1) : un chiffre après la virgule suffit
    }).join(" ");
  }

  // Les parties fixes de la figure, recalculées quand le triangle change.
  let triangle = $derived(enPoints([f.A, f.B, f.C]));
  let carreGauche = $derived(enPoints(carreDuCote(f, "gauche")));
  let carreDroit = $derived(enPoints(carreDuCote(f, "droite")));
  let grandCarre = $derived(enPoints(carreDeLHypotenuse(f)));
  // La hauteur prolongée : du sommet C jusqu'au bas du grand carré.
  let hautDeLaHauteur = $derived(versLeDessin(f.C, c));
  let basDeLaHauteur = $derived(versLeDessin({ x: f.L.x, y: -f.c }, c));

  // La petite marque de l'angle droit, au sommet C : un carré posé dans le coin.
  let marqueDeLAngle = $derived.by(() => {
    const taille = 0.42;                                  // le côté de la marque, en carreaux
    // Un pas de « taille » depuis C vers A, et un autre depuis C vers B.
    const versA = { x: (f.A.x - f.C.x) / Math.hypot(f.A.x - f.C.x, f.A.y - f.C.y) * taille, y: (f.A.y - f.C.y) / Math.hypot(f.A.x - f.C.x, f.A.y - f.C.y) * taille };
    const versB = { x: (f.B.x - f.C.x) / Math.hypot(f.B.x - f.C.x, f.B.y - f.C.y) * taille, y: (f.B.y - f.C.y) / Math.hypot(f.B.x - f.C.x, f.B.y - f.C.y) * taille };
    return enPoints([
      { x: f.C.x + versA.x, y: f.C.y + versA.y },
      { x: f.C.x + versA.x + versB.x, y: f.C.y + versA.y + versB.y },
      { x: f.C.x + versB.x, y: f.C.y + versB.y }
    ]);
  });

  // Le chemin de la poignée, écrit pour le SVG.
  //   Une ligne : « M x y L x y » (aller à un point, tracer jusqu'à un autre).
  //   Un arc de cercle : « M x y A rayon rayon 0 0 sens x y ».
  let cheminDuGuide = $derived.by(() => {
    if (guide === null) { return ""; }
    const de = versLeDessin(guide.de, c);
    const a = versLeDessin(guide.a, c);
    if (guide.type === "ligne") {
      return "M " + de.x + " " + de.y + " L " + a.x + " " + a.y;
    }
    const centre = versLeDessin(guide.centre, c);
    const rayon = Math.hypot(de.x - centre.x, de.y - centre.y);
    // Le dernier chiffre avant le point d'arrivée dit dans quel sens tourner : 1 pour le sens
    // des aiguilles d'une montre, 0 pour l'autre.
    return "M " + de.x + " " + de.y + " A " + rayon + " " + rayon + " 0 0 " + (guide.horaire ? 1 : 0) + " " + a.x + " " + a.y;
  });

  let pointDeLaPoignee = $derived(poignee === null ? null : versLeDessin(poignee, c));

  // ---- Le doigt ------------------------------------------------------------------------------
  let dessin = $state(null);            // la balise <svg>, remplie par bind:this
  let tenue = $state(false);            // le doigt tient-il la poignée ?

  // Le doigt se pose : s'il est assez près de la poignée, il la saisit.
  function poser(evenement) {
    if (pointDeLaPoignee === null || auTirer === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    if (Math.hypot(doigt.x - pointDeLaPoignee.x, doigt.y - pointDeLaPoignee.y) > PRISE) { return; }
    tenue = true;
    // setPointerCapture : le dessin continue de recevoir les mouvements du doigt même s'il
    // sort du dessin.
    dessin.setPointerCapture(evenement.pointerId);
  }

  // Le doigt bouge : on dit au parent où il est, dans les coordonnées de la figure.
  function bouger(evenement) {
    // Si la poignée a disparu (le geste vient de finir), on lâche : la pièce ne doit plus bouger.
    if (!tenue || pointDeLaPoignee === null) { tenue = false; return; }
    auTirer(versLaFigure(pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR), c));
  }

  function lacher() { tenue = false; }
</script>

<!-- touch-action: none (dans le style) : le doigt qui tire ne fait pas défiler la page. -->
<svg
  bind:this={dessin}
  viewBox="0 0 {LARGEUR} {HAUTEUR}"
  class="figure" class:petite class:active={poignee !== null}
  role="img" aria-label={description}
  onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}
>
  <!-- Le grand carré, sous le triangle, et la hauteur prolongée qui le coupe en deux. -->
  <polygon points={grandCarre} class="grand-carre" />
  <!-- Les rectangles déjà remplis par une pièce arrivée au bout de ses trois gestes. -->
  {#each rectangles as cote (cote)}
    <polygon points={enPoints(rectangleSousLHypotenuse(f, cote))} class="piece {cote} posee" />
  {/each}
  <line x1={hautDeLaHauteur.x} y1={hautDeLaHauteur.y} x2={basDeLaHauteur.x} y2={basDeLaHauteur.y} class="hauteur" />

  <!-- Les deux petits carrés et le triangle. -->
  <polygon points={carreGauche} class="carre gauche" />
  <polygon points={carreDroit} class="carre droite" />
  <polygon points={triangle} class="triangle" />
  <polyline points={marqueDeLAngle} class="angle-droit" />

  <!-- Où était la pièce avant le geste : un contour en pointillés. -->
  {#each fantomes as fantome, i (i)}
    <polygon points={enPoints(fantome)} class="fantome" />
  {/each}

  <!-- Les pièces qui bougent. -->
  {#each pieces as piece (piece.cote)}
    <polygon points={enPoints(piece.points)} class="piece {piece.cote}" />
  {/each}

  <!-- Le chemin de la poignée, puis la poignée elle-même. -->
  {#if guide !== null}<path d={cheminDuGuide} class="guide" />{/if}
  {#if pointDeLaPoignee !== null}
    <circle cx={pointDeLaPoignee.x} cy={pointDeLaPoignee.y} r="20" class="halo" />
    <circle cx={pointDeLaPoignee.x} cy={pointDeLaPoignee.y} r="10" class="poignee" />
  {/if}
</svg>

<style>
  .figure { display: block; width: 100%; max-width: 420px; margin: 0 auto; }
  .figure.petite { max-width: 190px; }
  /* touch-action: none : pendant qu'on tire la poignée, la page ne défile pas. */
  .figure.active { touch-action: none; user-select: none; -webkit-user-select: none; }

  .grand-carre { fill: #ffffff; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .hauteur { stroke: var(--encre-douce); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .triangle { fill: #e9e6dc; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .angle-droit { fill: none; stroke: var(--encre); stroke-width: 1.5; }

  /* Les deux petits carrés : un contour de la couleur de leur pièce. */
  .carre { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .carre.gauche { stroke: #1d5fbf; }
  .carre.droite { stroke: #c2410c; }

  /* Les pièces : pleines, un peu transparentes pour laisser voir la figure dessous. */
  .piece { stroke-width: 2; stroke-linejoin: round; }
  .piece.gauche { fill: rgba(29, 95, 191, 0.38); stroke: #1d5fbf; }
  .piece.droite { fill: rgba(194, 65, 12, 0.34); stroke: #c2410c; }
  .piece.posee { stroke-width: 1; }

  .fantome { fill: none; stroke: var(--encre-douce); stroke-width: 1.5; stroke-dasharray: 3 4; }
  .guide { fill: none; stroke: var(--repere); stroke-width: 2; stroke-dasharray: 2 6; stroke-linecap: round; }
  .halo { fill: rgba(198, 40, 40, 0.18); }
  .poignee { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
</style>
