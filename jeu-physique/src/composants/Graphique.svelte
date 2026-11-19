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

  Il sait aussi faire LIRE UNE PENTE (scène 3) : le joueur touche deux points mesurés,
  et le graphique dessine entre eux le triangle de pente.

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
    curseur = null,         // scène 2 : la position de l'anneau mobile, { x, y }, ou null
    // Scènes 3 et 4 :
    autresPoints = [],      // une seconde série de points, dessinés comme des carrés
    droites = [],           // des droites passant par l'origine : [{ pente: 0.2, sorte: "principale" }, …]
                            // (sorte "secondaire" pour la droite de la seconde série)
    // Scène 3, lecture de la pente :
    auToucherPoint = null,  // si une fonction est donnée, les points mesurés deviennent touchables ;
                            // elle est appelée avec le numéro du point touché (0 pour le premier)
    choisis = [],           // les numéros des points choisis : ils sont entourés d'un anneau
    triangle = null,        // le triangle de pente entre deux points : { bas: { x, y }, haut: { x, y } }
    // Épisode 2 :
    niveaux = []            // des lignes horizontales en pointillés : [{ y: 0.99, nom: "0,99 s" }, …]
  } = $props();

  // Écrit un nombre des axes à la française : 0.5 devient « 0,5 ». Un nombre entier
  // ne change pas. On arrondit d'abord à six décimales : pour l'ordinateur, 3 × 0,2 vaut
  // 0,6000000000000001, et c'est « 0,6 » qu'il faut écrire sur l'axe.
  function enFrancais(nombre) {
    return String(Number(nombre.toFixed(6))).replace(".", ",");
  }

  // Le clavier permet aussi de choisir un point : la touche Entrée ou la barre d'espace.
  function auClavier(evenement, numero) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      auToucherPoint(numero);
    }
  }

  // Où une droite de pente donnée, partie de l'origine, sort-elle du cadre ?
  // Elle sort par le bord droit (x = xMax) si elle est peu inclinée, par le bord du haut
  // (y = yMax) si elle est très inclinée. Rend le point de sortie { x, y }.
  function sortie(pente) {
    if (pente * xMax <= yMax) {
      return { x: xMax, y: pente * xMax };
    }
    return { x: yMax / pente, y: yMax };
  }

  // Le cadre du tracé à l'intérieur du dessin : les marges laissent la place aux nombres.
  const GAUCHE = 38;
  const DROITE = 222;
  const HAUT = 12;
  const BAS = 176;

  // Transforme une valeur en position dans le dessin.
  function px(x) { return GAUCHE + (x / xMax) * (DROITE - GAUCHE); }
  function py(y) { return BAS - (y / yMax) * (BAS - HAUT); }   // y pointe vers le bas : on soustrait

  // Combien de graduations tiennent sur un axe, celle du zéro comprise. On ajoute une
  // miette avant d'arrondir : pour l'ordinateur, 1,2 ÷ 0,2 vaut 5,999…, et il faut compter 6.
  function nombreDeGraduations(maximum, pas) {
    return Math.floor(maximum / pas + 0.000001) + 1;
  }

  // Les graduations des deux axes.
  let gradX = $derived(Array.from({ length: nombreDeGraduations(xMax, pasX) }, (_, i) => i * pasX));
  let gradY = $derived(Array.from({ length: nombreDeGraduations(yMax, pasY) }, (_, i) => i * pasY));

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
    <text x={px(x)} y={BAS + 12} class="nombre-x">{enFrancais(x)}</text>
  {/each}
  {#each gradY as y (y)}
    <line x1={GAUCHE} y1={py(y)} x2={DROITE} y2={py(y)} class="quadrillage" />
    <text x={GAUCHE - 5} y={py(y) + 3} class="nombre-y">{enFrancais(y)}</text>
  {/each}

  <!-- Épisode 2 : des lignes horizontales, pour montrer que des points sont à la même hauteur. -->
  {#each niveaux as niveau (niveau.nom)}
    <line x1={GAUCHE} y1={py(niveau.y)} x2={DROITE} y2={py(niveau.y)} class="niveau" />
    <text x={DROITE - 3} y={py(niveau.y) - 4} class="nom-niveau">{niveau.nom}</text>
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

  <!-- Scènes 3 et 4 : les droites passant par l'origine, dessinées sous les points. -->
  {#each droites as d (d.sorte)}
    <line x1={px(0)} y1={py(0)} x2={px(sortie(d.pente).x)} y2={py(sortie(d.pente).y)}
          class="droite {d.sorte}" />
  {/each}

  <!-- Scènes 3 et 4 : la seconde série de points, des carrés de 8 de côté centrés sur le point. -->
  {#each autresPoints as p (p.x)}
    <rect x={px(p.x) - 4} y={py(p.y) - 4} width="8" height="8" class="point-bis" />
  {/each}

  <!-- Scène 3 : le triangle de pente. Un côté horizontal (l'écart sur l'axe du bas), puis
       un côté vertical (l'écart sur l'axe de gauche) ; le troisième côté est la droite. -->
  {#if triangle !== null}
    <line x1={px(triangle.bas.x)} y1={py(triangle.bas.y)}
          x2={px(triangle.haut.x)} y2={py(triangle.bas.y)} class="cote-triangle" />
    <line x1={px(triangle.haut.x)} y1={py(triangle.bas.y)}
          x2={px(triangle.haut.x)} y2={py(triangle.haut.y)} class="cote-triangle" />
  {/if}

  <!-- Les points mesurés : des disques. Un point choisi est entouré d'un anneau. -->
  {#each points as p, numero (p.x)}
    {#if choisis.includes(numero)}
      <circle cx={px(p.x)} cy={py(p.y)} r="8.5" class="anneau-choisi" />
    {/if}
    <circle cx={px(p.x)} cy={py(p.y)} r="4.5" class="point" />
  {/each}

  <!-- Scène 3 : quand les points sont touchables, chacun reçoit une zone de toucher
       invisible, bien plus large que le disque, pour qu'un doigt l'atteigne sans peine. -->
  {#if auToucherPoint !== null}
    {#each points as p, numero (p.x)}
      <circle cx={px(p.x)} cy={py(p.y)} r="15" class="zone-de-toucher"
              role="button" tabindex="0"
              aria-label={"point " + (numero + 1)} aria-pressed={choisis.includes(numero)}
              onclick={() => auToucherPoint(numero)}
              onkeydown={(evenement) => auClavier(evenement, numero)} />
    {/each}
  {/if}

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
  .niveau      { stroke: var(--calculee); stroke-width: 1.2; stroke-dasharray: 5 3; }
  .nom-niveau  { font-size: 8.5px; text-anchor: end; fill: var(--calculee); font-weight: 700; }
  .point       { fill: var(--calculee); stroke: #ffffff; stroke-width: 1; }
  /* La seconde série : une autre forme ET une autre couleur, pour ne pas dépendre de la couleur seule. */
  .point-bis   { fill: #d97706; stroke: #ffffff; stroke-width: 1; }
  .droite      { stroke-width: 1.4; }
  .droite.principale { stroke: var(--calculee); }
  .droite.secondaire { stroke: #d97706; stroke-dasharray: 5 3; }
  .pari line   { stroke: #d97706; stroke-width: 2.4; stroke-linecap: round; }
  /* La lecture de la pente : la couleur d'action, celle de ce que le joueur touche. */
  .cote-triangle  { stroke: var(--action); stroke-width: 2; stroke-dasharray: 5 3; }
  .anneau-choisi  { fill: none; stroke: var(--action); stroke-width: 2.4; }
  /* fill: transparent (et non « none ») : une zone transparente reçoit quand même le toucher. */
  .zone-de-toucher { fill: transparent; cursor: pointer; }
  /* Le curseur a la couleur de la flèche du ressort : c'est le ressort qu'il décrit. */
  .rappel      { stroke: var(--fleche-ressort); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .curseur     { fill: none; stroke: var(--fleche-ressort); stroke-width: 2.6; }
</style>
