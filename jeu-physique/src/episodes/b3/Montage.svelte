<!--
  STATION B3 — LE MONTAGE SECOUÉ
  ==============================
  Le dessin de la station : à gauche, le SUPPORT, une plaque qu'on secoue de part et
  d'autre de sa place ; un ressort ; la masse ; et sous la masse, une règle graduée en
  centimètres, dont le zéro est la position de repos de la masse.

  Ce composant ne fait que DESSINER un instant : on lui donne où sont le support et la
  masse. C'est la scène qui fait avancer le temps.

  On peut lui demander en plus :
    - un TÉMOIN : un carré vide, en pointillés, qui suit une règle de calcul ;
    - deux BUTÉES : deux petits curseurs que la masse a poussés de chaque côté, et qui
      restent au plus loin qu'elle est allée. On y lit l'amplitude du mouvement.

  ÉCHELLE : 17 points de dessin par centimètre, pour le support comme pour la masse.

  Utilisation :
    <Montage support={0.4} position={-3.2} butees={6.3} />
-->
<script>
  import { ecrire } from "../analytique/outils.js";

  let {
    support = 0,         // où est le support, en cm (0 : sa place)
    position,            // où est la masse, en cm (0 : sa position de repos)
    temoin = null,       // où est le témoin, en cm ; null : pas de témoin
    butees = null,       // la distance des deux butées au zéro, en cm ; null : pas de butées
    description = "Un support qu'on secoue, un ressort, une masse au-dessus d'une règle graduée."
  } = $props();

  // ---- Les mesures du dessin, en points du dessin (pas en centimètres) ----------
  const LARGEUR = 360;
  const HAUTEUR = 122;
  const POINTS_PAR_CM = 17;
  const X_SUPPORT = 30;       // l'abscisse de la face droite du support, quand il est à sa place
  const X_REPOS = 210;        // l'abscisse du zéro de la règle
  const Y_MASSE = 46;         // la hauteur du centre de la masse
  const COTE = 24;            // le côté du carré qui représente la masse
  const Y_REGLE = 84;         // la hauteur du trait de la règle
  const BORD = 8.2;           // au-delà, la masse ou le témoin sortirait du dessin : on le retient au bord

  // Les graduations de la règle : de −8 à +8 cm.
  const GRADUATIONS = Array.from({ length: 17 }, (rien, i) => i - 8);

  // Passe d'une position de la masse (en cm) à une abscisse sur le dessin.
  // Math.max et Math.min retiennent la valeur entre −BORD et +BORD.
  function enX(cm) {
    return X_REPOS + Math.max(-BORD, Math.min(BORD, cm)) * POINTS_PAR_CM;
  }

  // Le tracé du ressort : une ligne en zigzag du support jusqu'au bord gauche de la masse.
  // Un tracé SVG est un texte : « M x y » pose le crayon, « L x y » trace jusqu'à un point.
  function traceDuRessort(debut, fin) {
    const dents = 14;
    const longueur = (fin - debut) / dents;
    let trace = "M " + debut + " " + Y_MASSE;
    for (let i = 1; i < dents; i = i + 1) {
      const y = i % 2 === 1 ? Y_MASSE - 7 : Y_MASSE + 7;       // une dent monte, la suivante descend
      trace = trace + " L " + (debut + i * longueur) + " " + y;
    }
    return trace + " L " + fin + " " + Y_MASSE;
  }

  let xSupport = $derived(X_SUPPORT + support * POINTS_PAR_CM);
  let xMasse = $derived(enX(position));
  let ressort = $derived(traceDuRessort(xSupport, xMasse - COTE / 2));
</script>

<svg class="dessin montage" viewBox="0 0 {LARGEUR} {HAUTEUR}" role="img" aria-label={description}>
  <!-- Les deux bornes du support : il va de l'une à l'autre (1 cm de chaque côté). -->
  <line x1={X_SUPPORT - POINTS_PAR_CM} y1="12" x2={X_SUPPORT - POINTS_PAR_CM} y2="18" class="borne" />
  <line x1={X_SUPPORT + POINTS_PAR_CM} y1="12" x2={X_SUPPORT + POINTS_PAR_CM} y2="18" class="borne" />
  <line x1={X_SUPPORT - POINTS_PAR_CM} y1="15" x2={X_SUPPORT + POINTS_PAR_CM} y2="15" class="borne" />
  <text x={X_SUPPORT} y="9" class="nombre" text-anchor="middle">support</text>

  <!-- Le support : une plaque, dont la face droite tient le ressort. -->
  <rect x={xSupport - 10} y="22" width="10" height="48" class="support" />

  <!-- Le ressort, puis la masse. -->
  <path d={ressort} class="ressort" />
  <rect x={xMasse - COTE / 2} y={Y_MASSE - COTE / 2} width={COTE} height={COTE} rx="3" class="masse" />
  <!-- Le repère rouge : un trait du centre de la masse jusqu'à la règle. -->
  <line x1={xMasse} y1={Y_MASSE + COTE / 2} x2={xMasse} y2={Y_REGLE + 6} class="repere" />

  <!-- Le témoin : un carré vide, en pointillés, et son propre repère. -->
  {#if temoin !== null}
    <rect x={enX(temoin) - COTE / 2} y={Y_MASSE - COTE / 2} width={COTE} height={COTE} rx="3" class="temoin" />
    <line x1={enX(temoin)} y1={Y_MASSE + COTE / 2} x2={enX(temoin)} y2={Y_REGLE + 6} class="repere-temoin" />
  {/if}

  <!-- La règle : un trait, une graduation par centimètre, un nombre tous les deux centimètres. -->
  <line x1={enX(-8.3)} y1={Y_REGLE} x2={enX(8.3)} y2={Y_REGLE} class="regle" />
  {#each GRADUATIONS as cm (cm)}
    <line x1={enX(cm)} y1={Y_REGLE} x2={enX(cm)} y2={Y_REGLE + (cm === 0 ? 9 : 6)} class="regle" />
    {#if cm % 2 === 0}
      <text x={enX(cm)} y={Y_REGLE + 20} class="nombre" text-anchor="middle">{cm}</text>
    {/if}
  {/each}
  <text x={enX(8.3)} y={Y_REGLE + 33} class="nombre" text-anchor="end">cm</text>

  <!-- Les butées : deux petits curseurs restés au plus loin, avec la distance écrite au-dessus. -->
  {#if butees !== null}
    {#each [-1, 1] as cote (cote)}
      <!-- Un triangle posé sur la règle, pointe en bas. -->
      <polygon points="{enX(cote * butees)},{Y_REGLE - 1} {enX(cote * butees) - 5},{Y_REGLE - 10} {enX(cote * butees) + 5},{Y_REGLE - 10}" class="butee" />
    {/each}
    <!-- La distance n'est écrite qu'une fois, à droite de la butée de droite : quand
         l'amplitude est petite, deux nombres se chevaucheraient. -->
    <text x={enX(butees) + 8} y={Y_REGLE - 4} class="lecture">{ecrire(butees, 1)} cm</text>
  {/if}
</svg>

<style>
  .montage {
    width: 100%;
    max-width: 420px;
    align-self: center;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
  }
  .borne { stroke: var(--encre-douce); stroke-width: 1; }
  .support { fill: var(--encre-douce); }
  .ressort { fill: none; stroke: var(--encre-douce); stroke-width: 1.6; stroke-linejoin: round; }
  .masse { fill: var(--action); }
  .repere { stroke: var(--repere); stroke-width: 1.4; }
  .temoin { fill: none; stroke: var(--calculee); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .repere-temoin { stroke: var(--calculee); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .regle { stroke: var(--encre); stroke-width: 1; }
  .nombre { font-size: 9px; fill: var(--encre-douce); }
  .butee { fill: var(--lue); }
  .lecture { font-size: 10px; font-weight: 600; fill: var(--lue); }
</style>
