<!--
  ÉPISODE M4 — LE DESSIN DE LA LAMPE ET DU MUR
  ============================================
  Une lampe de poche éclaire un mur, dans une pièce sombre. Le dessin montre la même scène
  de deux façons, côte à côte et à la même échelle :

     à gauche, DE PROFIL          à droite, LE MUR VU DE FACE
     la lampe, son faisceau,      la tache de lumière, telle qu'on la voit
     le mur (un trait vertical)   en regardant le mur

  Les deux vues ont la même hauteur : le haut et le bas de la tache, à droite, sont à la
  hauteur où les deux bords du faisceau touchent le mur, à gauche.

  Ce composant ne décide de rien : on lui donne l'inclinaison de la lampe et sa distance au
  mur, et il dessine. Tous les calculs sont dans src/lib/coniques.js.
-->
<script>
  import { bordDeLaTache, natureDeLaTache, hautDeLaTache, basDeLaTache, enRadians } from "../../lib/coniques.js";
  import { DEMI_OUVERTURE } from "./donnees.js";

  let {
    inclinaison,              // de combien la lampe est penchée vers le haut, en degrés
    distance,                 // de la lampe au mur, en mètres
    allumee = true            // la lampe est-elle allumée ?
  } = $props();

  // ---- La taille du dessin et son échelle ----------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 300;
  const METRE = 68;                 // un mètre vaut 68 unités du dessin
  const SOL = 250;                  // la hauteur du dessin où se trouve la lampe (hauteur 0)
  const MUR_DE_PROFIL = 112;        // où est le mur dans la vue de profil
  const GAUCHE_DU_MUR = 130;        // le mur vu de face va de 130 à 340…
  const MILIEU_DU_MUR = 235;        // … et son milieu est en face de la lampe
  // Les graduations du mur : un trait par mètre.
  const GRADUATIONS = [1, 2, 3];

  // D'une hauteur en mètres à une position dans le dessin (le signe moins : l'écran descend).
  function py(metres) { return SOL - metres * METRE; }

  // ---- La vue de profil ----------------------------------------------------------------------
  // Où est la lampe : à « distance » mètres à gauche du mur.
  let lampe = $derived({ x: MUR_DE_PROFIL - distance * METRE, y: SOL });
  let nature = $derived(natureDeLaTache(inclinaison, DEMI_OUVERTURE));
  // Les hauteurs où les deux bords du faisceau touchent le mur (null si le bord du haut n'y arrive pas).
  let haut = $derived(hautDeLaTache(inclinaison, DEMI_OUVERTURE, distance));
  let bas = $derived(basDeLaTache(inclinaison, DEMI_OUVERTURE, distance));

  // Le bout d'un bord du faisceau, dans la vue de profil.
  //   angle : l'angle du bord avec la direction « droit vers le mur », en degrés.
  // Si le bord touche le mur, on s'arrête au mur ; sinon, on le prolonge très loin (le
  // dessin est rogné à son cadre : voir clip-path plus bas).
  function boutDuBord(angle, touche) {
    if (touche !== null) { return { x: MUR_DE_PROFIL, y: py(touche) }; }
    const a = enRadians(angle);
    return { x: lampe.x + 2000 * Math.cos(a), y: lampe.y - 2000 * Math.sin(a) };
  }
  let boutDuHaut = $derived(boutDuBord(inclinaison + DEMI_OUVERTURE, haut));
  let boutDuBas = $derived(boutDuBord(inclinaison - DEMI_OUVERTURE, bas));

  // Le faisceau, de profil : un triangle de lumière entre la lampe et le mur. Quand le bord
  // du haut ne touche plus le mur, on ajoute un point très haut sur le mur pour fermer la forme.
  let faisceau = $derived.by(() => {
    const points = [lampe, boutDuBas];
    if (haut === null) { points.push({ x: MUR_DE_PROFIL, y: -2000 }); }
    points.push(boutDuHaut);
    // "map" transforme chaque point en texte "x,y" ; "join" colle ces textes avec une espace.
    return points.map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
  });

  // ---- Le mur vu de face ---------------------------------------------------------------------
  // Le contour de la tache, écrit pour une balise <path> : « M x y L x y L x y … ».
  let tache = $derived.by(() => {
    const bord = bordDeLaTache(inclinaison, DEMI_OUVERTURE, distance);
    if (bord.length === 0) { return ""; }
    const textes = bord.map((p) => (MILIEU_DU_MUR + p.x * METRE).toFixed(1) + " " + py(p.y).toFixed(1));
    // « Z » referme le contour. Quand la tache est ouverte, on ne l'écrit pas : le navigateur
    // remplit alors la forme en joignant ses deux bouts, qui sont très haut hors du dessin.
    return "M " + textes.join(" L ") + (nature === "ronde" || nature === "fermee" ? " Z" : "");
  });

  // Ce que dit un lecteur d'écran à la place du dessin.
  let description = $derived(
    "Une lampe de poche à " + String(distance).replace(".", ",") + " mètre du mur, penchée de " + inclinaison + " degrés. " +
    (!allumee ? "Elle est éteinte."
      : nature === "ronde" ? "Sur le mur, une tache ronde."
      : nature === "fermee" ? "Sur le mur, une tache ovale, qui se referme."
      : "Sur le mur, une tache qui ne se referme pas.")
  );
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- Deux cadres pour rogner : ce qui dépasse d'une vue n'empiète pas sur l'autre. -->
  <defs>
    <clipPath id="m4-profil"><rect x="0" y="0" width={MUR_DE_PROFIL} height={HAUTEUR} /></clipPath>
    <clipPath id="m4-face"><rect x={GAUCHE_DU_MUR} y="0" width={LARGEUR - GAUCHE_DU_MUR} height={HAUTEUR - 18} /></clipPath>
  </defs>

  <!-- La pièce sombre, et le mur vu de face. -->
  <rect x="0" y="0" width={LARGEUR} height={HAUTEUR} class="piece" />
  <rect x={GAUCHE_DU_MUR} y="0" width={LARGEUR - GAUCHE_DU_MUR} height={HAUTEUR - 18} class="mur-de-face" />

  <!-- LE MUR VU DE FACE : la tache, puis les graduations. -->
  {#if allumee}
    <path d={tache} class="tache" clip-path="url(#m4-face)" />
  {/if}
  {#each GRADUATIONS as metres (metres)}
    <line x1={GAUCHE_DU_MUR} y1={py(metres)} x2={GAUCHE_DU_MUR + 8} y2={py(metres)} class="graduation" />
    <text x={GAUCHE_DU_MUR + 11} y={py(metres) + 4} class="chiffre">{metres} m</text>
  {/each}
  <!-- Le point du mur situé juste en face de la lampe. -->
  <line x1={MILIEU_DU_MUR - 5} y1={SOL} x2={MILIEU_DU_MUR + 5} y2={SOL} class="graduation" />
  <line x1={MILIEU_DU_MUR} y1={SOL - 5} x2={MILIEU_DU_MUR} y2={SOL + 5} class="graduation" />

  <!-- LA VUE DE PROFIL : le faisceau, ses deux bords, le mur, la lampe. -->
  <g clip-path="url(#m4-profil)">
    {#if allumee}
      <polygon points={faisceau} class="faisceau" />
      <line x1={lampe.x} y1={lampe.y} x2={boutDuBas.x} y2={boutDuBas.y} class="bord" />
      <!-- Le bord du haut devient rouge quand il ne touche plus le mur. -->
      <line x1={lampe.x} y1={lampe.y} x2={boutDuHaut.x} y2={boutDuHaut.y} class="bord" class:perdu={haut === null} />
    {/if}
    <!-- La lampe : un petit rectangle qui tourne autour de sa lentille. rotate(angle x y)
         fait tourner dans le sens des aiguilles d'une montre : d'où le signe moins. -->
    <g transform="rotate({-inclinaison} {lampe.x} {lampe.y})">
      <rect x={lampe.x - 24} y={lampe.y - 6} width="24" height="12" rx="3" class="corps" />
      <rect x={lampe.x - 5} y={lampe.y - 8} width="5" height="16" rx="2" class="tete" />
    </g>
  </g>
  <line x1={MUR_DE_PROFIL} y1="0" x2={MUR_DE_PROFIL} y2={HAUTEUR - 18} class="mur-de-profil" />

  <!-- Les noms des deux vues. -->
  <text x={MUR_DE_PROFIL / 2} y={HAUTEUR - 5} class="legende">de profil</text>
  <text x={(GAUCHE_DU_MUR + LARGEUR) / 2} y={HAUTEUR - 5} class="legende">le mur, de face</text>
</svg>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; border-radius: 12px; }
  .piece { fill: #20242f; }
  .mur-de-face { fill: #333a4b; }
  .mur-de-profil { stroke: #aeb6c8; stroke-width: 4; }

  /* La lumière : jaune pâle. Sur le mur, elle est presque opaque ; de profil, transparente. */
  .tache { fill: #ffe98a; fill-opacity: 0.92; stroke: #fff6c9; stroke-width: 1.5; }
  .faisceau { fill: #ffe98a; fill-opacity: 0.28; }
  .bord { stroke: #ffe98a; stroke-width: 1.5; }
  .bord.perdu { stroke: #ff7a66; stroke-width: 2.5; }

  .corps { fill: #7d8799; }
  .tete { fill: #d5dbe7; }
  .graduation { stroke: #aeb6c8; stroke-width: 1.5; }
  .chiffre { font-size: 11px; fill: #aeb6c8; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .legende { font-size: 12px; fill: #aeb6c8; text-anchor: middle; }
</style>
