<!--
  COMPOSANT « MONTAGE »
  =====================
  Le dessin de l'expérience : un support, un ressort vertical, une règle graduée,
  un repère rouge au bout du ressort, des masses suspendues, et une réserve de masses.

  Le dessin est fait en SVG : chaque trait est un objet de la page (une ligne, un rectangle),
  que l'on peut donc colorer, animer et rendre touchable.

  REPÈRE DU DESSIN. Le dessin a ses propres unités, indépendantes de la taille de l'écran :
  il mesure 220 de large et 470 de haut (attribut viewBox). L'écran l'agrandit ou le réduit
  d'un seul bloc. Dans ces unités, 1 cm de règle vaut 10, et le zéro de la règle est à y = 30.
  Attention : en SVG, l'axe y pointe vers le BAS.

  Ce composant ne décide de rien : il montre ce qu'on lui dit et prévient son parent
  quand le joueur agit (fonctions "auLire" et "auSuspendre").
-->
<script>
  // Tween anime une valeur : au lieu de sauter de 12 à 16,9, elle y glisse en douceur.
  import { Tween } from "svelte/motion";
  // elasticOut : la valeur dépasse un peu sa cible et revient, comme une masse
  // qui oscille brièvement avant de s'immobiliser au bout du ressort.
  import { elasticOut } from "svelte/easing";

  let {
    positionCible,            // où doit se trouver le bout du ressort, en cm sur la règle
    nbSuspendues = 0,         // combien de masses pendent au ressort
    nbDisponibles = 0,        // combien de masses restent dans la réserve
    masseEnGrammes = 100,     // la valeur gravée sur chaque masse
    peutLire = false,         // le repère est-il touchable en ce moment ?
    peutSuspendre = false,    // peut-on prendre une masse dans la réserve ?
    loupe = false,            // la loupe est-elle affichée ?
    lectureTexte = null,      // le texte de la lecture, sous la loupe ("16,9 cm")
    auLire = () => {},        // appelée quand le joueur touche le repère
    auSuspendre = () => {}    // appelée quand le joueur accroche une masse
  } = $props();

  // ---- Dimensions du dessin -------------------------------------------------
  const Y_ZERO = 30;          // hauteur du zéro de la règle (et du support)
  const PAR_CM = 10;          // unités de dessin par centimètre
  const LONGUEUR_REGLE = 38;  // la règle va de 0 à 38 cm
  const X_RESSORT = 100;      // l'axe vertical du ressort
  const HAUT_MASSE = 22;      // hauteur d'une masse
  const LARG_MASSE = 44;      // largeur d'une masse
  const PAS_MASSE = 24;       // distance entre deux masses empilées

  // Transforme une position en cm sur la règle en hauteur y dans le dessin.
  function y(cm) {
    return Y_ZERO + cm * PAR_CM;
  }

  // ---- Animation du ressort -------------------------------------------------
  // "position.current" est la position affichée à cet instant ; elle rejoint la cible en 1,2 s.
  const position = new Tween(positionCible, { duration: 1200, easing: elasticOut });

  // $effect : un morceau de code que Svelte relance chaque fois qu'une donnée
  // qu'il utilise change. Ici : dès que la cible change, on lance l'animation.
  $effect(() => {
    position.set(positionCible);
  });

  // La hauteur du bout du ressort dans le dessin, à cet instant.
  let yBout = $derived(y(position.current));

  // ---- Le tracé du ressort --------------------------------------------------
  // Un ressort est dessiné comme une ligne en zigzag entre le support et le bout.
  // On rend la liste des points sous la forme "x1,y1 x2,y2 …" attendue par <polyline>.
  function traceDuRessort(yHaut, yBas) {
    const DROIT = 8;          // petit bout droit à chaque extrémité
    const DEMI_SPIRES = 14;   // nombre de zigzags
    const AMPLITUDE = 13;     // demi-largeur du zigzag
    const points = [[X_RESSORT, yHaut], [X_RESSORT, yHaut + DROIT]];
    const hauteur = yBas - yHaut - 2 * DROIT;
    for (let i = 0; i < DEMI_SPIRES; i = i + 1) {
      // Un point à gauche, le suivant à droite, et ainsi de suite.
      const cote = i % 2 === 0 ? -1 : 1;
      const yPoint = yHaut + DROIT + ((i + 0.5) / DEMI_SPIRES) * hauteur;
      points.push([X_RESSORT + cote * AMPLITUDE, yPoint]);
    }
    points.push([X_RESSORT, yBas - DROIT], [X_RESSORT, yBas]);
    return points.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  }

  // ---- Les graduations de la règle ------------------------------------------
  // Une graduation par centimètre ; plus longue et numérotée tous les 5 cm.
  const graduations = [];
  for (let cm = 0; cm <= LONGUEUR_REGLE; cm = cm + 1) {
    graduations.push({ cm: cm, longue: cm % 5 === 0 });
  }

  // ---- La loupe -------------------------------------------------------------
  // La règle est graduée en millimètres, mais à cette échelle on ne les distingue pas.
  // La loupe montre la règle grossie 5 fois autour du repère.
  const LOUPE = { x: 120, y: 40, largeur: 92, hauteur: 150, parCm: 50 };
  const yCentreLoupe = LOUPE.y + LOUPE.hauteur / 2;

  // Les graduations visibles dans la loupe : tous les millimètres, à 1,6 cm de part et d'autre.
  let graduationsLoupe = $derived.by(() => {
    const centre = position.current;
    const liste = [];
    const premier = Math.ceil((centre - 1.6) * 10);
    const dernier = Math.floor((centre + 1.6) * 10);
    for (let mm = premier; mm <= dernier; mm = mm + 1) {
      liste.push({
        mm: mm,
        y: yCentreLoupe + (mm / 10 - centre) * LOUPE.parCm,
        // 22 pour un centimètre entier, 14 pour un demi-centimètre, 8 pour un millimètre.
        longueur: mm % 10 === 0 ? 22 : mm % 5 === 0 ? 14 : 8,
        numero: mm % 10 === 0 ? String(mm / 10) : null
      });
    }
    return liste;
  });

  // ---- Faire glisser une masse ----------------------------------------------
  let dessin;                       // la balise <svg>, remplie par bind:this plus bas
  let glisse = $state(null);        // null, ou { x, y, departX, departY, aBouge }

  // Où la masse doit-elle être lâchée pour s'accrocher ? Sous la dernière masse suspendue.
  let yCrochet = $derived(yBout + 12 + nbSuspendues * PAS_MASSE);

  // Transforme la position du doigt sur l'écran en position dans le repère du dessin.
  function versLeDessin(evenement) {
    const point = new DOMPoint(evenement.clientX, evenement.clientY);
    return point.matrixTransform(dessin.getScreenCTM().inverse());
  }

  // Le doigt se pose sur la masse du dessus de la réserve.
  function debutGlisse(evenement) {
    if (!peutSuspendre) { return; }
    // setPointerCapture : la masse continue de recevoir les mouvements du doigt
    // même s'il sort de son rectangle.
    evenement.currentTarget.setPointerCapture(evenement.pointerId);
    const p = versLeDessin(evenement);
    glisse = { x: p.x, y: p.y, departX: p.x, departY: p.y, aBouge: false };
  }

  // Le doigt se déplace.
  function suiteGlisse(evenement) {
    if (glisse === null) { return; }
    const p = versLeDessin(evenement);
    glisse.x = p.x;
    glisse.y = p.y;
    // Math.hypot calcule la distance parcourue depuis le départ (théorème de Pythagore).
    if (Math.hypot(p.x - glisse.departX, p.y - glisse.departY) > 6) {
      glisse.aBouge = true;
    }
  }

  // Le doigt se lève.
  function finGlisse() {
    if (glisse === null) { return; }
    const distanceAuCrochet = Math.hypot(glisse.x - X_RESSORT, glisse.y - (yCrochet + HAUT_MASSE / 2));
    // La masse s'accroche si elle est lâchée près du crochet… ou si le joueur l'a
    // simplement touchée sans la déplacer (plus commode pour qui préfère toucher).
    const accrochee = distanceAuCrochet < 60 || !glisse.aBouge;
    glisse = null;
    if (accrochee) { auSuspendre(); }
  }

  // Les masses de la réserve, empilées en bas à droite. L'indice 0 est celle du bas.
  const X_RESERVE = 163;
  const Y_RESERVE = 436;
</script>

<svg bind:this={dessin} viewBox="0 0 220 470" class="montage" role="img"
     aria-label="Un ressort vertical accroché à un support, à côté d'une règle graduée">

  <!-- Le support : une barre horizontale fixe, à la hauteur du zéro de la règle. -->
  <rect x="40" y={Y_ZERO - 12} width="110" height="12" class="support" />
  <!-- Des hachures au-dessus du support, signe conventionnel d'un objet fixe. -->
  {#each [0, 1, 2, 3, 4, 5, 6, 7] as i (i)}
    <line x1={48 + i * 13} y1={Y_ZERO - 12} x2={56 + i * 13} y2={Y_ZERO - 20} class="hachure" />
  {/each}

  <!-- La règle graduée. -->
  <rect x="10" y={Y_ZERO} width="34" height={LONGUEUR_REGLE * PAR_CM} class="regle" />
  {#each graduations as g (g.cm)}
    <line x1={g.longue ? 30 : 37} y1={y(g.cm)} x2="44" y2={y(g.cm)} class="graduation" />
    {#if g.longue}
      <text x="27" y={y(g.cm) + 3.5} class="numero">{g.cm}</text>
    {/if}
  {/each}
  <text x="27" y={Y_ZERO + LONGUEUR_REGLE * PAR_CM + 14} class="unite-regle">cm</text>

  <!-- Le ressort, du support jusqu'à son bout. -->
  <polyline points={traceDuRessort(Y_ZERO, yBout)} class="ressort" />

  <!-- Le repère rouge : un trait horizontal fixé au bout du ressort, qui pointe la règle. -->
  <line x1="44" y1={yBout} x2={X_RESSORT + 16} y2={yBout} class="repere" />
  <polygon points="44,{yBout} 52,{yBout - 4} 52,{yBout + 4}" class="pointe-repere" />

  <!-- Le crochet sous le bout du ressort. -->
  <line x1={X_RESSORT} y1={yBout} x2={X_RESSORT} y2={yBout + 12} class="crochet" />

  <!-- Les masses suspendues, empilées sous le crochet. -->
  {#each Array(nbSuspendues) as _, i (i)}
    <g transform="translate({X_RESSORT - LARG_MASSE / 2}, {yBout + 12 + i * PAS_MASSE})">
      <rect width={LARG_MASSE} height={HAUT_MASSE} rx="3" class="masse" />
      <text x={LARG_MASSE / 2} y="15" class="gravure">{masseEnGrammes} g</text>
    </g>
  {/each}

  <!-- La zone touchable du repère, plus grande que le trait pour être facile à viser.
       Elle n'existe que quand une lecture est attendue. -->
  {#if peutLire}
    <circle cx={X_RESSORT + 16} cy={yBout} r="9" class="halo" />
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <rect x="44" y={yBout - 24} width="92" height="48" class="zone-touchable"
          role="button" tabindex="0" aria-label="Lire la position du repère sur la règle"
          onclick={auLire} />
  {/if}

  <!-- La loupe. -->
  {#if loupe}
    <!-- clipPath : tout ce qui dépasse du cadre de la loupe est caché. -->
    <clipPath id="cadre-loupe">
      <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} rx="10" />
    </clipPath>
    <g clip-path="url(#cadre-loupe)">
      <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} class="fond-loupe" />
      <!-- Le morceau de règle grossi, sur la gauche de la loupe. -->
      <rect x={LOUPE.x} y={LOUPE.y} width="52" height={LOUPE.hauteur} class="regle" />
      {#each graduationsLoupe as g (g.mm)}
        <line x1={LOUPE.x + 52 - g.longueur} y1={g.y} x2={LOUPE.x + 52} y2={g.y} class="graduation" />
        {#if g.numero !== null}
          <text x={LOUPE.x + 16} y={g.y + 5} class="numero-loupe">{g.numero}</text>
        {/if}
      {/each}
      <!-- Le repère, vu dans la loupe : toujours au milieu. -->
      <line x1={LOUPE.x} y1={yCentreLoupe} x2={LOUPE.x + LOUPE.largeur} y2={yCentreLoupe} class="repere" />
    </g>
    <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} rx="10" class="cadre-loupe" />
    {#if lectureTexte !== null}
      <text x={LOUPE.x + LOUPE.largeur / 2} y={LOUPE.y + LOUPE.hauteur + 18} class="lecture">{lectureTexte}</text>
    {/if}
  {/if}

  <!-- La réserve de masses. Seule celle du dessus peut être prise. -->
  {#if nbDisponibles > 0}
    <text x={X_RESERVE + LARG_MASSE / 2} y={Y_RESERVE - nbDisponibles * 26 + 14} class="titre-reserve">masses</text>
  {/if}
  {#each Array(nbDisponibles) as _, i (i)}
    {@const dessus = i === nbDisponibles - 1}
    {@const enMain = dessus && glisse !== null}
    <!-- Si la masse est tenue par le doigt, elle suit le doigt ; sinon elle reste dans la pile. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <g transform="translate({enMain ? glisse.x - LARG_MASSE / 2 : X_RESERVE}, {enMain ? glisse.y - HAUT_MASSE / 2 : Y_RESERVE - i * 26})"
       class:prenable={dessus && peutSuspendre}
       onpointerdown={dessus ? debutGlisse : null}
       onpointermove={dessus ? suiteGlisse : null}
       onpointerup={dessus ? finGlisse : null}
       onpointercancel={dessus ? finGlisse : null}>
      <!-- Un rectangle invisible plus grand que la masse, pour qu'elle soit facile à saisir. -->
      {#if dessus && peutSuspendre}
        <rect x="-10" y="-12" width={LARG_MASSE + 20} height={HAUT_MASSE + 24} class="zone-touchable" />
      {/if}
      <rect width={LARG_MASSE} height={HAUT_MASSE} rx="3" class="masse" />
      <text x={LARG_MASSE / 2} y="15" class="gravure">{masseEnGrammes} g</text>
    </g>
  {/each}
</svg>

<style>
  .montage {
    display: block;
    width: 100%;
    height: auto;
    /* Le doigt posé sur le dessin ne fait pas défiler la page : indispensable
       pour pouvoir faire glisser une masse. */
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  .support   { fill: #6b5b4b; }
  .hachure   { stroke: #6b5b4b; stroke-width: 1.5; }
  .regle     { fill: #f6e7a8; stroke: #b59b3a; stroke-width: 1; }
  .graduation { stroke: #4a3f18; stroke-width: 0.8; }
  .numero    { font-size: 9px; text-anchor: end; fill: #4a3f18; }
  .unite-regle { font-size: 9px; text-anchor: middle; fill: #4a3f18; }
  .ressort   { fill: none; stroke: #55606e; stroke-width: 2.2; stroke-linejoin: round; }
  .repere    { stroke: var(--repere); stroke-width: 2; }
  .pointe-repere { fill: var(--repere); }
  .crochet   { stroke: #55606e; stroke-width: 2.2; }
  .masse     { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .gravure   { font-size: 10px; text-anchor: middle; fill: #2b2f36; font-weight: 600; pointer-events: none; }
  .titre-reserve { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); }

  /* Un rectangle invisible mais sensible au toucher. */
  .zone-touchable { fill: transparent; cursor: pointer; }

  /* Le halo qui bat autour du repère pour inviter à le toucher. */
  .halo {
    fill: none;
    stroke: var(--repere);
    stroke-width: 2;
    animation: battement 1.2s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }

  @keyframes battement {
    0%   { transform: scale(0.7); opacity: 0.9; }
    100% { transform: scale(1.9); opacity: 0; }
  }

  /* La masse que l'on peut prendre est entourée de la couleur d'action. */
  .prenable .masse { stroke: var(--action); stroke-width: 2.4; }
  .prenable { cursor: grab; }

  .fond-loupe  { fill: #ffffff; }
  .cadre-loupe { fill: none; stroke: var(--encre); stroke-width: 2; }
  .numero-loupe { font-size: 14px; text-anchor: middle; fill: #4a3f18; font-weight: 600; }
  .lecture     { font-size: 14px; text-anchor: middle; fill: var(--lue); font-weight: 700; }
</style>
