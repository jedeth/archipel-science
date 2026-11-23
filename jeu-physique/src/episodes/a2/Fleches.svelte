<!--
  STATION A2 — LES FLÈCHES QUI TOURNENT
  =====================================
  Le dessin central de la station : une flèche qui tourne autour d'un point, et son OMBRE
  sur une règle posée dessous. Quand la flèche tourne à cadence régulière, son ombre va et
  vient comme la masse au bout du ressort (c'est ce que montrait l'épisode 4).

  On peut ajouter deux autres flèches :
    - celle de la VITESSE : la même, tournée d'un quart de tour en avance ;
    - celle du CHANGEMENT DE VITESSE : la même, tournée d'un demi-tour.
  Leurs ombres sont la vitesse et le changement de vitesse de l'ombre de la première
  (à un facteur près : ω pour l'une, ω² pour l'autre). La troisième flèche est toujours
  à l'opposé de la première : c'est toute l'équation du ressort, en image.

  Ce composant ne fait que DESSINER un instant : on lui donne l'angle de la flèche.
  C'est la scène qui fait tourner (src/lib/horloge.svelte.js).

  Chaque flèche a sa couleur ET sa forme de marque sur la règle (rond, carré, losange) :
  on ne compte jamais sur la couleur seule.

  Utilisation :
    <Fleches angle={1.2} vitesse changement />
-->
<script>
  let {
    angle = 0,              // l'angle de la flèche de la position, en radians (0 : vers la droite)
    vitesse = false,        // montrer la flèche de la vitesse ?
    changement = false,     // montrer la flèche du changement de vitesse ?
    description = "Une flèche tourne autour d'un point. Son ombre va et vient sur la règle placée dessous."
  } = $props();

  // ---- Les repères du dessin, en unités du dessin ----------------------------------
  const CX = 150;           // le centre du cercle
  const CY = 62;
  const RAYON = 46;         // la longueur des flèches
  const Y_REGLE = 132;      // la hauteur de la règle où tombent les ombres

  // Le bout d'une flèche tournée de « tour » (en radians) par rapport à la première.
  // Sur un écran, les y descendent : pour que la flèche tourne dans le sens habituel
  // (inverse des aiguilles d'une montre), on SOUSTRAIT le sinus.
  function bout(tour) {
    return { x: CX + RAYON * Math.cos(angle + tour), y: CY - RAYON * Math.sin(angle + tour) };
  }
  let position = $derived(bout(0));
  let boutVitesse = $derived(bout(Math.PI / 2));        // un quart de tour en avance
  let boutChangement = $derived(bout(Math.PI));         // un demi-tour

  // La pointe d'une flèche : un petit triangle au bout du trait qui va du centre à (x, y).
  // Rend le texte « x,y x,y x,y » attendu par la balise <polygon>.
  function pointe(x, y) {
    const longueur = Math.hypot(x - CX, y - CY);        // Math.hypot : la longueur de la diagonale
    const ux = (x - CX) / longueur;                     // la direction de la flèche…
    const uy = (y - CY) / longueur;
    const px = -uy;                                     // …et la direction en travers
    const py = ux;
    const base = { x: x - ux * 9, y: y - uy * 9 };      // le pied du triangle, 9 unités avant le bout
    return x + "," + y + " " + (base.x + px * 4.5) + "," + (base.y + py * 4.5) + " " + (base.x - px * 4.5) + "," + (base.y - py * 4.5);
  }
</script>

<figure class="fleches">
  <svg class="dessin" viewBox="0 0 300 150" role="img" aria-label={description}>
    <!-- Le cercle que parcourt le bout des flèches, et son centre. -->
    <circle cx={CX} cy={CY} r={RAYON} class="cercle" />
    <circle cx={CX} cy={CY} r="2.5" class="centre" />

    <!-- La règle, avec le zéro sous le centre. -->
    <line x1={CX - RAYON - 14} y1={Y_REGLE} x2={CX + RAYON + 14} y2={Y_REGLE} class="regle" />
    <line x1={CX} y1={Y_REGLE - 5} x2={CX} y2={Y_REGLE + 5} class="regle" />
    <text x={CX} y={Y_REGLE + 15} class="nombre" text-anchor="middle">0</text>

    <!-- La flèche du changement de vitesse (dessinée d'abord : elle passe sous les autres). -->
    {#if changement}
      <line x1={boutChangement.x} y1={boutChangement.y} x2={boutChangement.x} y2={Y_REGLE} class="rayon" />
      <line x1={CX} y1={CY} x2={boutChangement.x} y2={boutChangement.y} class="trait f-changement" />
      <polygon points={pointe(boutChangement.x, boutChangement.y)} class="f-changement plein" />
      <!-- Sa marque sur la règle : un losange (un carré tourné d'un huitième de tour). -->
      <rect x={boutChangement.x - 4} y={Y_REGLE - 4} width="8" height="8" class="f-changement plein"
            transform="rotate(45 {boutChangement.x} {Y_REGLE})" />
    {/if}

    <!-- La flèche de la vitesse. -->
    {#if vitesse}
      <line x1={boutVitesse.x} y1={boutVitesse.y} x2={boutVitesse.x} y2={Y_REGLE} class="rayon" />
      <line x1={CX} y1={CY} x2={boutVitesse.x} y2={boutVitesse.y} class="trait f-vitesse" />
      <polygon points={pointe(boutVitesse.x, boutVitesse.y)} class="f-vitesse plein" />
      <!-- Sa marque sur la règle : un carré. -->
      <rect x={boutVitesse.x - 4} y={Y_REGLE - 4} width="8" height="8" class="f-vitesse plein" />
    {/if}

    <!-- La flèche de la position, son rayon de lumière, et son ombre : un rond. -->
    <line x1={position.x} y1={position.y} x2={position.x} y2={Y_REGLE} class="rayon" />
    <line x1={CX} y1={CY} x2={position.x} y2={position.y} class="trait f-position" />
    <polygon points={pointe(position.x, position.y)} class="f-position plein" />
    <circle cx={position.x} cy={Y_REGLE} r="5" class="f-position plein" />
  </svg>

  <!-- La légende : la même marque que sur la règle, puis ce qu'elle veut dire. -->
  <figcaption>
    <span class="entree"><svg viewBox="0 0 12 12" class="marque" aria-hidden="true"><circle cx="6" cy="6" r="4.5" class="f-position plein" /></svg>la position</span>
    {#if vitesse}
      <span class="entree"><svg viewBox="0 0 12 12" class="marque" aria-hidden="true"><rect x="2" y="2" width="8" height="8" class="f-vitesse plein" /></svg>la vitesse : un quart de tour en avance</span>
    {/if}
    {#if changement}
      <span class="entree"><svg viewBox="0 0 12 12" class="marque" aria-hidden="true"><rect x="2.5" y="2.5" width="7" height="7" class="f-changement plein" transform="rotate(45 6 6)" /></svg>le changement de vitesse : un demi-tour</span>
    {/if}
  </figcaption>
</figure>

<style>
  .fleches {
    margin: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .dessin {
    width: 100%;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
  }
  .cercle { fill: none; stroke: var(--trait); stroke-width: 1; stroke-dasharray: 3 3; }
  .centre { fill: var(--encre-douce); }
  .regle { stroke: var(--encre-douce); stroke-width: 1.2; }
  .nombre { font-size: 10px; fill: var(--encre-douce); }
  /* Le rayon de lumière : du bout de la flèche jusqu'à la règle. */
  .rayon { stroke: var(--trait); stroke-width: 1; stroke-dasharray: 2 3; }
  .trait { stroke-width: 2.6; stroke-linecap: round; }
  /* Les trois couleurs : la position (bleu), la vitesse (violet), le changement (rouge). */
  .f-position { stroke: var(--action); }
  .f-vitesse { stroke: var(--calculee); }
  .f-changement { stroke: var(--repere); }
  .f-position.plein { fill: var(--action); }
  .f-vitesse.plein { fill: var(--calculee); }
  .f-changement.plein { fill: var(--repere); }
  .plein { stroke-width: 0; }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12px;
    color: var(--encre-douce);
  }
  .entree { display: inline-flex; align-items: center; gap: 4px; }
  .marque { width: 12px; height: 12px; }
</style>
