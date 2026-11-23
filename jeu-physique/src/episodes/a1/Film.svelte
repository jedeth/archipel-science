<!--
  STATION A1 — LE DESSIN D'UNE IMAGE DU FILM
  ==========================================
  Un mur à gauche, un ressort, une masse, et une règle graduée en dessous.
  Le zéro de la règle est la position de repos de la masse.

  Ce composant ne décide de rien : on lui donne une position (en centimètres), il la
  dessine. On peut lui donner en plus la position d'un TÉMOIN : une silhouette en
  pointillés, qui montre où une règle de calcul place la masse.

  Utilisation :
    <Film position={4.75} />
    <Film position={4.03} temoin={4.025} description="…" />
-->
<script>
  import { ecrire } from "./donnees.js";

  let {
    position,            // où est la vraie masse, en cm (0 : la position de repos)
    temoin = null,       // où est le témoin, en cm ; null : pas de témoin
    lecture = true,      // true : on écrit la position lue sur la règle
    description = "Une masse au bout d'un ressort, au-dessus d'une règle graduée."
  } = $props();

  // ---- Les mesures du dessin, en points du dessin (pas en centimètres) ----------
  const LARGEUR = 360;        // largeur du dessin
  const HAUTEUR = 118;        // hauteur du dessin
  const X_MUR = 14;           // le bord droit du mur
  const X_REPOS = 190;        // l'abscisse du zéro de la règle
  const POINTS_PAR_CM = 22;   // 1 cm sur la règle = 22 points sur le dessin
  const Y_MASSE = 40;         // la hauteur du centre de la masse
  const COTE = 26;            // le côté du carré qui représente la masse
  const Y_REGLE = 78;         // la hauteur du trait de la règle
  const BORD = 6.9;           // au-delà de 6,9 cm, le témoin sortirait du dessin : on le retient au bord

  // Les graduations de la règle : de −7 à +7 cm.
  const GRADUATIONS = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];

  // Passe d'une position en centimètres à une abscisse sur le dessin.
  function enX(cm) {
    return X_REPOS + cm * POINTS_PAR_CM;
  }

  // Le tracé du ressort : une ligne en zigzag du mur jusqu'au bord gauche de la masse.
  // Un tracé SVG est un texte : « M x y » pose le crayon, « L x y » trace jusqu'à un point.
  function traceDuRessort(debut, fin) {
    const dents = 14;                              // le nombre de segments du zigzag
    const longueur = (fin - debut) / dents;        // la longueur de chaque segment
    let trace = "M " + debut + " " + Y_MASSE;
    for (let i = 1; i < dents; i = i + 1) {
      // Une dent sur deux monte, l'autre descend. « % » rend le reste de la division.
      const y = i % 2 === 1 ? Y_MASSE - 7 : Y_MASSE + 7;
      trace = trace + " L " + (debut + i * longueur) + " " + y;
    }
    return trace + " L " + fin + " " + Y_MASSE;
  }

  // $derived : ces valeurs sont recalculées chaque fois que « position » ou « temoin » change.
  let xMasse = $derived(enX(position));
  let ressort = $derived(traceDuRessort(X_MUR, xMasse - COTE / 2));

  // Le témoin peut partir très loin (quand la règle s'emballe). On le retient alors au
  // bord du dessin, et on écrit qu'il est sorti.
  let temoinSorti = $derived(temoin !== null && Math.abs(temoin) > BORD);
  let xTemoin = $derived(temoin === null ? 0 : enX(Math.max(-BORD, Math.min(BORD, temoin))));
</script>

<!-- role="img" et aria-label : un lecteur d'écran lit la description à la place du dessin. -->
<svg class="dessin film" viewBox="0 0 {LARGEUR} {HAUTEUR}" role="img" aria-label={description}>
  <!-- Le mur, à gauche. -->
  <rect x="0" y="14" width={X_MUR} height="52" class="mur" />

  <!-- Le ressort, puis la masse. -->
  <path d={ressort} class="ressort" />
  <rect x={xMasse - COTE / 2} y={Y_MASSE - COTE / 2} width={COTE} height={COTE} rx="3" class="masse" />

  <!-- Le repère rouge : un trait du centre de la masse jusqu'à la règle. -->
  <line x1={xMasse} y1={Y_MASSE + COTE / 2} x2={xMasse} y2={Y_REGLE + 6} class="repere" />

  <!-- Le témoin : un carré vide, en pointillés, et son propre repère. -->
  {#if temoin !== null}
    <rect x={xTemoin - COTE / 2} y={Y_MASSE - COTE / 2} width={COTE} height={COTE} rx="3" class="temoin" />
    <line x1={xTemoin} y1={Y_MASSE + COTE / 2} x2={xTemoin} y2={Y_REGLE + 6} class="repere-temoin" />
    {#if temoinSorti}
      <text x={xTemoin} y="12" class="sorti" text-anchor={temoin > 0 ? "end" : "start"}>le témoin est sorti</text>
    {/if}
  {/if}

  <!-- La règle : un trait, des graduations, des nombres tous les centimètres. -->
  <line x1={enX(-7.6)} y1={Y_REGLE} x2={enX(7.6)} y2={Y_REGLE} class="regle" />
  {#each GRADUATIONS as cm (cm)}
    <line x1={enX(cm)} y1={Y_REGLE} x2={enX(cm)} y2={Y_REGLE + (cm === 0 ? 9 : 6)} class="regle" />
    <text x={enX(cm)} y={Y_REGLE + 20} class="nombre" text-anchor="middle">{cm}</text>
  {/each}
  <text x={enX(7.6)} y={Y_REGLE + 34} class="unite" text-anchor="end">cm</text>

  <!-- La lecture, écrite en clair au-dessus de la masse. -->
  {#if lecture}
    <text x={xMasse} y={Y_MASSE - COTE / 2 - 5} class="lecture" text-anchor="middle">{ecrire(position, 2)} cm</text>
  {/if}
</svg>

<style>
  .film {
    width: 100%;
    max-width: 420px;
    align-self: center;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
  }
  .mur { fill: var(--trait); }
  .ressort { fill: none; stroke: var(--encre-douce); stroke-width: 1.6; stroke-linejoin: round; }
  .masse { fill: var(--action); }
  .repere { stroke: var(--repere); stroke-width: 1.4; }
  .temoin { fill: none; stroke: var(--calculee); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .repere-temoin { stroke: var(--calculee); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .regle { stroke: var(--encre); stroke-width: 1; }
  .nombre { font-size: 9px; fill: var(--encre-douce); }
  .unite { font-size: 9px; fill: var(--encre-douce); }
  .lecture { font-size: 10px; font-weight: 600; fill: var(--lue); }
  .sorti { font-size: 9px; fill: var(--calculee); }
</style>
