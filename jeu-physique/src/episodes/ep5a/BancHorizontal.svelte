<!--
  ÉPISODES 5a ET 5b — LE BANC DU RESSORT COUCHÉ
  =============================================
  Le dessin vu de côté : un mur à gauche, le ressort couché, la masse posée sur la table, et
  une règle horizontale qui part du mur. Le joueur peut SAISIR la masse avec le doigt et la
  tirer (vers la droite) ou la pousser (vers le mur), quand la scène le permet.

  Ce composant ne fait que dessiner et signaler les gestes : c'est la scène qui décide de
  ce qui est permis (les bornes) et de ce qui se passe au lâcher.

  ÉCHELLE : 9 points de dessin par centimètre. La règle se lit depuis le mur ; la position
  de repos est à 20 cm (donnees.js).
-->
<script>
  import { POSITION_DE_REPOS_SUR_LA_REGLE } from "./donnees.js";

  let {
    ecart = 0,                 // l'écart de la masse à sa position de repos, en cm (positif à droite)
    saisissable = false,       // le doigt peut-il saisir la masse ?
    auDeplacer = () => {},     // appelée pendant le geste, avec l'écart voulu par le doigt (en cm)
    auLacher = () => {},       // appelée quand le doigt lâche la masse
    force = null,              // (scène 3) la force du ressort sur la masse, en newtons : une flèche
    fleche = null,             // (5b) une flèche vitesse, en cm/s : { vitesse }
    barriere = false           // (5b) une barrière lumineuse à la position de repos
  } = $props();

  const ECHELLE = 9;
  const X_MUR = 16;
  const X_REPOS = X_MUR + POSITION_DE_REPOS_SUR_LA_REGLE * ECHELLE;   // 196
  const Y_TABLE = 70;
  const LARG = 26;
  const HAUT = 22;

  let xMasse = $derived(X_REPOS + ecart * ECHELLE);

  // Le ressort : une ligne brisée du mur jusqu'à la face gauche de la masse.
  let ressort = $derived.by(() => {
    const debut = X_MUR;
    const fin = xMasse - LARG / 2;
    const y = Y_TABLE - HAUT / 2;
    const spires = 14;
    let points = debut + "," + y;
    for (let i = 1; i < spires * 2; i++) {
      points += " " + (debut + 4 + ((fin - debut - 8) * i) / (spires * 2)) + "," + (y + (i % 2 === 0 ? -6 : 6));
    }
    return points + " " + fin + "," + y;
  });

  // Les graduations : un trait par centimètre de 8 à 32 cm, un nombre tous les deux.
  const GRADUATIONS = [];
  for (let cm = 8; cm <= 32; cm++) {
    GRADUATIONS.push({ x: X_MUR + cm * ECHELLE, cm: cm, long: cm % 2 === 0 });
  }

  // ---- Le geste du doigt ------------------------------------------------------
  let dessin = $state(null);     // la balise <svg>, pour convertir les coordonnées
  let tenu = $state(false);
  // L'écart entre l'endroit où le doigt a saisi la masse et le centre de la masse : la masse
  // ne doit pas « sauter » sous le doigt au moment où on la saisit (relecture du 20/11).
  let decalage = 0;

  // Passe de la position du doigt à l'écART en cm, dans le repère du dessin.
  function ecartSousLeDoigt(evenement) {
    const point = dessin.createSVGPoint();
    point.x = evenement.clientX;
    point.y = evenement.clientY;
    const dansLeDessin = point.matrixTransform(dessin.getScreenCTM().inverse());
    return (dansLeDessin.x - X_REPOS) / ECHELLE;
  }

  function saisir(evenement) {
    if (!saisissable) { return; }
    tenu = true;
    // Le dessin « capture » le doigt : il continue de recevoir ses mouvements même si le
    // doigt sort un peu de la masse.
    dessin.setPointerCapture(evenement.pointerId);
    decalage = ecartSousLeDoigt(evenement) - ecart;
  }

  function deplacer(evenement) {
    if (tenu) { auDeplacer(ecartSousLeDoigt(evenement) - decalage); }
  }

  function lacher() {
    if (!tenu) { return; }
    tenu = false;
    auLacher();
  }

  // Les flèches : longueur de dessin proportionnelle à la force (0,32 N → 70 points) ou à
  // la vitesse (50 cm/s → 70 points).
  let longueurForce = $derived(force === null ? 0 : force * 220);
  let longueurVitesse = $derived(fleche === null ? 0 : fleche.vitesse * 1.4);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg bind:this={dessin} viewBox="0 0 320 112" class="banc" class:saisissable
     onpointermove={deplacer} onpointerup={lacher} onpointercancel={lacher}
     role="img" aria-label="Un ressort couché sur une table, fixé au mur à gauche, avec une masse au bout et une règle dessous">
  <!-- Le mur et la table. -->
  <rect x="4" y="18" width={X_MUR - 4} height={Y_TABLE - 18} class="mur" />
  <line x1="4" y1={Y_TABLE} x2="316" y2={Y_TABLE} class="table" />

  <!-- La position de repos. -->
  <line x1={X_REPOS} y1="20" x2={X_REPOS} y2={Y_TABLE + 4} class="repos" />
  <text x={X_REPOS} y="16" class="legende">repos</text>

  <!-- (5b) La barrière lumineuse : une source et un capteur, de part et d'autre du passage,
       et le faisceau entre les deux. Elle est à la position de repos. -->
  {#if barriere}
    <rect x={X_REPOS - 3} y="22" width="6" height="8" class="capteur" />
    <line x1={X_REPOS} y1="30" x2={X_REPOS} y2={Y_TABLE - 2} class="faisceau" />
    <text x={X_REPOS + 6} y="28" class="legende-gauche">barrière</text>
  {/if}

  <!-- Le ressort et la masse. -->
  <polyline points={ressort} class="ressort" />
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <g class="masse-groupe" onpointerdown={saisir}>
    <!-- Une zone touchable plus grande que la masse : le doigt est plus gros qu'elle. -->
    <rect x={xMasse - LARG / 2 - 10} y={Y_TABLE - HAUT - 14} width={LARG + 28} height={HAUT + 22} class="zone" />
    <rect x={xMasse - LARG / 2} y={Y_TABLE - HAUT} width={LARG} height={HAUT} rx="3" class="masse" class:tenue={tenu} />
    <text x={xMasse} y={Y_TABLE - 8} class="etiquette">100 g</text>
    {#if saisissable}
      <!-- L'anneau, à droite de la masse : la poignée. -->
      <circle cx={xMasse + LARG / 2 + 7} cy={Y_TABLE - HAUT / 2} r="5" class="anneau" />
    {/if}
  </g>

  <!-- La force du ressort sur la masse (scène 3) : vers la droite quand il est comprimé. -->
  {#if force !== null && longueurForce > 1}
    <line x1={xMasse} y1={Y_TABLE - HAUT - 6} x2={xMasse + longueurForce} y2={Y_TABLE - HAUT - 6} class="f-force" />
    <polygon points={(xMasse + longueurForce) + "," + (Y_TABLE - HAUT - 6) + " " + (xMasse + longueurForce - 6) + "," + (Y_TABLE - HAUT - 10) + " " + (xMasse + longueurForce - 6) + "," + (Y_TABLE - HAUT - 2)} class="p-force" />
    <text x={xMasse + longueurForce / 2} y={Y_TABLE - HAUT - 12} class="legende-force">force du ressort</text>
  {/if}

  <!-- La flèche vitesse (épisode 5b). -->
  {#if fleche !== null && Math.abs(longueurVitesse) > 1}
    <line x1={xMasse} y1={Y_TABLE - HAUT - 6} x2={xMasse + longueurVitesse} y2={Y_TABLE - HAUT - 6} class="f-vitesse" />
    <text x={xMasse + longueurVitesse / 2} y={Y_TABLE - HAUT - 12} class="legende-vitesse">vitesse</text>
  {/if}

  <!-- La règle, sous la table. -->
  <rect x={X_MUR} y={Y_TABLE + 6} width={316 - X_MUR} height="20" class="regle" />
  {#each GRADUATIONS as g (g.cm)}
    <line x1={g.x} y1={Y_TABLE + 6} x2={g.x} y2={Y_TABLE + (g.long ? 14 : 11)} class="graduation" />
    {#if g.long}<text x={g.x} y={Y_TABLE + 23} class="nombre">{g.cm}</text>{/if}
  {/each}
  <text x="314" y={Y_TABLE + 36} class="unite">cm</text>
</svg>

<style>
  .banc {
    display: block;
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
    touch-action: none;          /* le doigt qui tire la masse ne fait pas défiler la page */
    user-select: none;           /* ni ne sélectionne les textes du dessin */
    -webkit-user-select: none;
  }

  .mur          { fill: #9aa3b0; }
  .table        { stroke: #6b5b4b; stroke-width: 3; }
  .repos        { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .legende      { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }
  .legende-gauche { font-size: 7px; fill: var(--encre-douce); }
  .capteur      { fill: #2b3440; }
  .faisceau     { stroke: var(--repere); stroke-width: 1.2; stroke-dasharray: 2 2; }
  .ressort      { fill: none; stroke: #55606e; stroke-width: 1.8; stroke-linejoin: round; }
  .zone         { fill: transparent; }
  .masse        { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .masse.tenue  { stroke: var(--action); stroke-width: 2.4; }
  .saisissable .masse-groupe { cursor: grab; }
  .etiquette    { font-size: 7px; font-weight: 700; text-anchor: middle; fill: #2b3440; pointer-events: none; }
  .anneau       { fill: var(--fond); stroke: var(--action); stroke-width: 2.4; }
  .f-force      { stroke: var(--fleche-ressort); stroke-width: 2.6; }
  .p-force      { fill: var(--fleche-ressort); }
  .legende-force { font-size: 7px; text-anchor: middle; fill: var(--fleche-ressort); font-weight: 700; }
  .f-vitesse    { stroke: var(--fleche-vitesse); stroke-width: 2.6; }
  .legende-vitesse { font-size: 7px; text-anchor: middle; fill: var(--fleche-vitesse); font-weight: 700; }
  .regle        { fill: #f6e7a8; stroke: #b59b3a; stroke-width: 1; }
  .graduation   { stroke: #4a3f18; stroke-width: 0.8; }
  .nombre       { font-size: 6px; text-anchor: middle; fill: #4a3f18; }
  .unite        { font-size: 6px; text-anchor: end; fill: var(--encre-douce); }
</style>
