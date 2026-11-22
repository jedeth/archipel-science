<!--
  ÉPISODE V6 — LE DESSIN DE L'ÉCRAN ET DE SA RÈGLE
  ================================================
  L'écran qui reçoit la lumière, vu de face : une bande de 6 cm de large. Dessous, une règle
  graduée en millimètres.

      ▓▓░░▓▓░░▓▓░░▓▓░░▓▓░░▓▓░░▓▓░░▓▓       les franges
      |····|····|····|····|····|····|       la règle
      0    10   20   30   40   50   60 mm

  L'éclat de chaque point de l'écran est calculé par eclatDesFentes (src/lib/interferences.js).
  L'écran est découpé en 300 tranches verticales, d'un cinquième de millimètre chacune :
  chaque tranche est un petit rectangle, colorié selon l'éclat de la lumière à cet endroit.

  LA LUMIÈRE BLANCHE est un mélange de couleurs. Le jeu la fabrique avec trois lumières :
  une rouge, une verte, une bleue. Chacune fait ses propres franges ; l'œil les additionne.

  LE DOIGT. Quand l'écran est « touchable », un toucher prévient le parent, qui reçoit la
  graduation de la règle où le doigt s'est posé.
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { eclatDesFentes } from "../../lib/interferences.js";
  import { LUMIERES, COULEURS_DU_BLANC, LARGEUR_DE_L_ECRAN, CENTRE_DE_L_ECRAN, montagePour } from "./donnees.js";

  let {
    lumiere = "rouge",      // "rouge", "vert", "bleu" ou "blanc"
    ouvertes = 2,           // le nombre de fentes ouvertes : 0, 1 ou 2
    reperes = [],           // les graduations (en mm) des franges visées, à marquer d'un triangle
    touchable = false,      // peut-on toucher l'écran pour viser une frange ?
    auToucher = null,       // appelée au toucher : auToucher(graduation en millimètres)
    description = "L'écran qui reçoit la lumière, et la règle posée dessous."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 118;
  const X_ZERO = 20;                // l'abscisse de la graduation 0 de la règle
  const PAR_MM = 5;                 // un millimètre d'écran vaut 5 points de dessin
  const Y_HAUT = 16;                // le haut de l'écran
  const Y_BAS = 66;                 // le bas de l'écran
  const Y_REGLE = 78;               // la ligne de la règle
  const TRANCHES = LARGEUR_DE_L_ECRAN * PAR_MM;    // 300 tranches d'un point de large

  // La couleur d'une lumière pure, à son plus brillant : [rouge, vert, bleu], de 0 à 255.
  const TEINTES = { rouge: [255, 48, 28], vert: [70, 255, 90], bleu: [70, 120, 255] };

  // La couleur d'une tranche de l'écran, à « millimetres » du bord gauche.
  // Rend un texte "rgb(r, v, b)" que le navigateur comprend.
  function couleurDeLaTranche(millimetres) {
    const y = millimetres - CENTRE_DE_L_ECRAN;        // la distance au centre de l'écran
    if (lumiere === "blanc") {
      // Les trois couleurs du mélange : chacune donne sa part de rouge, de vert ou de bleu.
      // Math.sqrt : l'œil est plus sensible aux faibles lumières ; la racine les relève un peu.
      const parts = COULEURS_DU_BLANC.map((couleur) => Math.sqrt(eclatDesFentes(y, montagePour(couleur), ouvertes)));
      return "rgb(" + Math.round(255 * parts[0]) + "," + Math.round(255 * parts[1]) + "," + Math.round(255 * parts[2]) + ")";
    }
    const eclat = Math.sqrt(eclatDesFentes(y, montagePour(LUMIERES[lumiere]), ouvertes));
    const teinte = TEINTES[lumiere];
    return "rgb(" + Math.round(teinte[0] * eclat) + "," + Math.round(teinte[1] * eclat) + "," + Math.round(teinte[2] * eclat) + ")";
  }

  // Les 300 tranches, recalculées quand la lumière ou les fentes changent.
  let tranches = $derived.by(() => {
    const liste = [];
    for (let numero = 0; numero < TRANCHES; numero += 1) {
      // Le milieu de la tranche, en millimètres depuis le bord gauche.
      liste.push({ x: X_ZERO + numero, couleur: couleurDeLaTranche((numero + 0.5) / PAR_MM) });
    }
    return liste;
  });

  // Les graduations de la règle : une par millimètre, de 0 à 60.
  const GRADUATIONS = [];
  for (let mm = 0; mm <= LARGEUR_DE_L_ECRAN; mm += 1) { GRADUATIONS.push(mm); }

  // ---- Le doigt ---------------------------------------------------------------------------------
  let dessin = $state(null);          // la balise <svg>, remplie par bind:this

  function poser(evenement) {
    if (!touchable || auToucher === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    const millimetres = (doigt.x - X_ZERO) / PAR_MM;
    if (millimetres >= 0 && millimetres <= LARGEUR_DE_L_ECRAN) { auToucher(millimetres); }
  }
</script>

<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:touchable role="img" aria-label={description} onpointerdown={poser}>
  <!-- Le fond noir de l'écran, puis les tranches de lumière. -->
  <rect x={X_ZERO} y={Y_HAUT} width={TRANCHES} height={Y_BAS - Y_HAUT} class="noir" />
  {#each tranches as tranche (tranche.x)}
    <!-- width 1.2 : chaque tranche déborde un peu sur la suivante, pour ne laisser aucun trait noir entre elles. -->
    <rect x={tranche.x} y={Y_HAUT} width="1.2" height={Y_BAS - Y_HAUT} fill={tranche.couleur} />
  {/each}

  <!-- Les franges visées : un triangle au-dessus de l'écran, avec son numéro. -->
  {#each reperes as repere, rang (rang)}
    <polygon points="{X_ZERO + repere * PAR_MM},{Y_HAUT - 2} {X_ZERO + repere * PAR_MM - 5},{Y_HAUT - 11} {X_ZERO + repere * PAR_MM + 5},{Y_HAUT - 11}" class="repere" />
    <text x={X_ZERO + repere * PAR_MM + 9} y={Y_HAUT - 4} class="numero">{rang + 1}</text>
    <line x1={X_ZERO + repere * PAR_MM} y1={Y_BAS} x2={X_ZERO + repere * PAR_MM} y2={Y_REGLE} class="visee" />
  {/each}

  <!-- La règle : un trait, une graduation par millimètre, un nombre tous les centimètres. -->
  <line x1={X_ZERO} y1={Y_REGLE} x2={X_ZERO + TRANCHES} y2={Y_REGLE} class="regle" />
  {#each GRADUATIONS as mm (mm)}
    <!-- « mm % 10 » : le reste de la division par 10. Il vaut 0 tous les centimètres, 5 aux demi-centimètres. -->
    <line x1={X_ZERO + mm * PAR_MM} y1={Y_REGLE} x2={X_ZERO + mm * PAR_MM} y2={Y_REGLE + (mm % 10 === 0 ? 10 : (mm % 5 === 0 ? 7 : 4))} class="graduation" />
    {#if mm % 10 === 0}
      <text x={X_ZERO + mm * PAR_MM} y={Y_REGLE + 21} class="etiquette">{mm}</text>
    {/if}
  {/each}
  <text x={X_ZERO + TRANCHES + 4} y={Y_REGLE + 33} class="etiquette unite">mm</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; user-select: none; -webkit-user-select: none; }
  /* Seul un dessin que l'on touche retient le doigt ; les autres laissent défiler la page. */
  .dessin.touchable { touch-action: none; }
  .noir { fill: #000000; }
  .repere { fill: var(--repere); }
  .numero { font-size: 10px; font-weight: 700; fill: var(--repere); }
  .visee { stroke: var(--repere); stroke-width: 1; stroke-dasharray: 2 2; }
  .regle { stroke: var(--encre); stroke-width: 1.5; }
  .graduation { stroke: var(--encre); stroke-width: 0.8; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
  .unite { text-anchor: end; }
</style>
