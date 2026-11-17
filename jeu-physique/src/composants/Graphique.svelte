<!--
  COMPOSANT « GRAPHIQUE »
  =======================
  Un graphique qui se construit point par point : en abscisse (axe horizontal) une grandeur,
  en ordonnée (axe vertical) une autre. Dans l'épisode 1 : la masse suspendue et l'allongement.

  Il sait aussi recueillir un PARI : le joueur touche l'endroit où il pense que le prochain
  point tombera. Pendant le pari, une ligne pointillée verticale montre l'abscisse du
  prochain point ; seul le choix de la hauteur appartient au joueur.

  Il sait enfin montrer un CURSEUR (scène 2) : un anneau mobile, relié aux deux axes par
  des pointillés. Il sert à montrer « où en est le ressort » parmi les points déjà mesurés.

  Comme le montage, ce dessin a ses propres unités (viewBox de 230 sur 210).
-->
<script>
  let {
    points = [],            // la liste des points mesurés : [{ x: 100, y: 4.9 }, …]
    xMax = 500,             // la plus grande valeur de l'axe horizontal
    yMax = 25,              // la plus grande valeur de l'axe vertical
    pasX = 100,             // l'écart entre deux graduations horizontales
    pasY = 5,               // l'écart entre deux graduations verticales
    titreX = "",            // la légende de l'axe horizontal
    titreY = "",            // la légende de l'axe vertical
    pari = null,            // le pari du joueur : { x, y }, ou null
    attendPari = false,     // le graphique attend-il un toucher en ce moment ?
    xDuPari = null,         // l'abscisse du point à deviner
    auParier = () => {},    // appelée avec { x, y } quand le joueur touche le graphique
    curseur = null          // scène 2 : la position de l'anneau mobile, { x, y }, ou null
  } = $props();

  // Le cadre du tracé à l'intérieur du dessin : les marges laissent la place aux nombres.
  const GAUCHE = 38;
  const DROITE = 222;
  const HAUT = 12;
  const BAS = 176;

  // Transforme une valeur en position dans le dessin.
  function px(x) { return GAUCHE + (x / xMax) * (DROITE - GAUCHE); }
  function py(y) { return BAS - (y / yMax) * (BAS - HAUT); }   // y pointe vers le bas : on soustrait

  // Les graduations des deux axes.
  let gradX = $derived(Array.from({ length: Math.floor(xMax / pasX) + 1 }, (_, i) => i * pasX));
  let gradY = $derived(Array.from({ length: Math.floor(yMax / pasY) + 1 }, (_, i) => i * pasY));

  let dessin;   // la balise <svg>

  // Le joueur touche le graphique pendant un pari.
  function toucher(evenement) {
    if (!attendPari) { return; }
    // Position du doigt dans le repère du dessin.
    const point = new DOMPoint(evenement.clientX, evenement.clientY)
      .matrixTransform(dessin.getScreenCTM().inverse());
    // Transformation inverse de py : de la hauteur dans le dessin vers la valeur.
    let y = ((BAS - point.y) / (BAS - HAUT)) * yMax;
    // On garde la valeur dans les limites de l'axe, et on l'arrondi au dixième.
    y = Math.min(yMax, Math.max(0, y));
    y = Math.round(y * 10) / 10;
    auParier({ x: xDuPari, y: y });
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<svg bind:this={dessin} viewBox="0 0 230 210" class="graphique" class:attend={attendPari}
     role="img" aria-label="Graphique : {titreY} en fonction de {titreX}" onclick={toucher}>

  <!-- Le quadrillage et les nombres. -->
  {#each gradX as x (x)}
    <line x1={px(x)} y1={HAUT} x2={px(x)} y2={BAS} class="quadrillage" />
    <text x={px(x)} y={BAS + 12} class="nombre-x">{x}</text>
  {/each}
  {#each gradY as y (y)}
    <line x1={GAUCHE} y1={py(y)} x2={DROITE} y2={py(y)} class="quadrillage" />
    <text x={GAUCHE - 5} y={py(y) + 3} class="nombre-y">{y}</text>
  {/each}

  <!-- Les deux axes. -->
  <line x1={GAUCHE} y1={BAS} x2={DROITE} y2={BAS} class="axe" />
  <line x1={GAUCHE} y1={HAUT} x2={GAUCHE} y2={BAS} class="axe" />

  <!-- Les légendes des axes. -->
  <text x={(GAUCHE + DROITE) / 2} y="204" class="titre">{titreX}</text>
  <text x="10" y={(HAUT + BAS) / 2} class="titre" transform="rotate(-90 10 {(HAUT + BAS) / 2})">{titreY}</text>

  <!-- Pendant le pari : la ligne pointillée où le prochain point tombera. -->
  {#if attendPari && xDuPari !== null}
    <line x1={px(xDuPari)} y1={HAUT} x2={px(xDuPari)} y2={BAS} class="guide" />
  {/if}

  <!-- Le pari du joueur : une croix. -->
  {#if pari !== null}
    <g transform="translate({px(pari.x)}, {py(pari.y)})" class="pari">
      <line x1="-6" y1="-6" x2="6" y2="6" />
      <line x1="-6" y1="6" x2="6" y2="-6" />
    </g>
  {/if}

  <!-- Les points mesurés : des disques. -->
  {#each points as p (p.x)}
    <circle cx={px(p.x)} cy={py(p.y)} r="4.5" class="point" />
  {/each}

  <!-- Scène 2 : le curseur. Deux pointillés le relient aux axes, pour y lire ses deux
       valeurs ; l'anneau est dessiné en dernier, par-dessus les points. -->
  {#if curseur !== null}
    <line x1={px(curseur.x)} y1={py(curseur.y)} x2={px(curseur.x)} y2={BAS} class="rappel" />
    <line x1={GAUCHE} y1={py(curseur.y)} x2={px(curseur.x)} y2={py(curseur.y)} class="rappel" />
    <circle cx={px(curseur.x)} cy={py(curseur.y)} r="6.5" class="curseur" />
  {/if}
</svg>

<style>
  .graphique {
    display: block;
    width: 100%;
    height: auto;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 8px;
    user-select: none;
    -webkit-user-select: none;
  }

  /* Quand le graphique attend un pari, son cadre prend la couleur d'action. */
  .graphique.attend {
    border: 2px solid var(--action);
    touch-action: none;
  }

  .quadrillage { stroke: #e3dfd4; stroke-width: 0.6; }
  .axe         { stroke: var(--encre); stroke-width: 1.4; }
  .nombre-x    { font-size: 8.5px; text-anchor: middle; fill: var(--encre-douce); }
  .nombre-y    { font-size: 8.5px; text-anchor: end; fill: var(--encre-douce); }
  .titre       { font-size: 9.5px; text-anchor: middle; fill: var(--encre); }
  .guide       { stroke: var(--action); stroke-width: 1.4; stroke-dasharray: 4 3; }
  .point       { fill: var(--calculee); stroke: #ffffff; stroke-width: 1; }
  .pari line   { stroke: #d97706; stroke-width: 2.4; stroke-linecap: round; }
  /* Le curseur a la couleur de la flèche du ressort : c'est le ressort qu'il décrit. */
  .rappel      { stroke: var(--fleche-ressort); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .curseur     { fill: none; stroke: var(--fleche-ressort); stroke-width: 2.6; }
</style>
