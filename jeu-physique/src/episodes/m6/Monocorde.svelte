<!--
  ÉPISODE M6 — LE DESSIN DU MONOCORDE
  ===================================
  Une planche, une corde tendue dessus, une règle graduée, et un chevalet (une petite cale)
  qui glisse sous la corde. Seule vibre la partie de la corde comprise entre le bout fixe, à
  gauche, et le chevalet.

  Ce composant ne décide de rien : on lui donne la longueur qui vibre, et il dessine. Si on
  lui donne une fonction « auGlisser », le doigt peut déplacer le chevalet : le composant
  prévient alors, avec la longueur où se trouve le doigt (c'est le parent qui l'arrondit et
  la pose sur un repère).

  Avec « vibre » à true, la partie qui vibre est dessinée en fuseau, comme une corde qu'on
  voit floue parce qu'elle bouge trop vite.

  Il sert aussi de manche de guitare, dans le défi : le chevalet y est un doigt.
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { LONGUEUR_A_VIDE, LONGUEUR_MIN, REPERES } from "./donnees.js";

  let {
    longueur,                 // la longueur qui vibre, en centimètres
    vibre = false,            // la corde est-elle en train de vibrer ?
    auGlisser = null,         // appelée avec une longueur (en cm) quand le doigt déplace le chevalet
    doigt = false,            // true : le chevalet est dessiné comme un doigt (le défi)
    description               // ce que dit un lecteur d'écran à la place du dessin
  } = $props();

  // ---- La taille du dessin et son échelle ----------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 150;
  const GAUCHE = 30;                                 // où est le bout fixe de la corde
  const DROITE = 310;                                // où est l'autre bout
  const CORDE = 62;                                  // la hauteur de la corde dans le dessin
  const CM = (DROITE - GAUCHE) / LONGUEUR_A_VIDE;    // ce que vaut un centimètre, en unités du dessin
  // D'une longueur en centimètres à une position dans le dessin, et l'inverse.
  function px(centimetres) { return GAUCHE + centimetres * CM; }
  function enCm(position) { return (position - GAUCHE) / CM; }

  // Les graduations de la règle : un petit trait tous les 5 cm, un chiffre tous les 10.
  const GRADUATIONS = [];
  for (let cm = 0; cm <= LONGUEUR_A_VIDE; cm = cm + 5) { GRADUATIONS.push(cm); }

  // Le fuseau de la corde qui vibre : deux courbes, l'une vers le haut, l'autre vers le bas,
  // entre le bout fixe et le chevalet. « Q » trace une courbe qui se penche vers un point.
  let fuseau = $derived.by(() => {
    const fin = px(longueur);
    const milieu = (GAUCHE + fin) / 2;
    const ventre = 13;                               // la moitié de l'épaisseur du fuseau en son milieu
    return "M " + GAUCHE + " " + CORDE + " Q " + milieu + " " + (CORDE - 2 * ventre) + " " + fin + " " + CORDE +
           " Q " + milieu + " " + (CORDE + 2 * ventre) + " " + GAUCHE + " " + CORDE + " Z";
  });

  // ---- Le doigt du joueur --------------------------------------------------------------------
  let dessin = $state(null);            // la balise <svg>, remplie par bind:this
  let tenu = $state(false);             // le doigt tient-il le chevalet ?

  function poser(evenement) {
    if (auGlisser === null) { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);       // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }
  function bouger(evenement) {
    if (!tenu) { return; }
    const position = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR).x;
    auGlisser(Math.min(LONGUEUR_A_VIDE, Math.max(LONGUEUR_MIN, enCm(position))));
  }
  function lacher() { tenu = false; }
</script>

<!-- touch-action: none (dans le style) : le doigt qui glisse ne fait pas défiler la page. -->
<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:actif={auGlisser !== null}
     role="img" aria-label={description}
     onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
  <!-- La planche. -->
  <rect x="12" y={CORDE + 10} width={LARGEUR - 24} height="34" rx="6" class="planche" />

  <!-- Les repères : la moitié, les deux tiers, les trois quarts de la corde. -->
  {#each REPERES as repere (repere.id)}
    <line x1={px(repere.part * LONGUEUR_A_VIDE)} y1={CORDE - 24} x2={px(repere.part * LONGUEUR_A_VIDE)} y2={CORDE + 10} class="repere" />
    <text x={px(repere.part * LONGUEUR_A_VIDE)} y={CORDE - 29} class="nom-de-repere">{repere.ecrit}</text>
  {/each}

  <!-- La corde : en fuseau si elle vibre, sinon un trait. Au-delà du chevalet, elle ne vibre pas. -->
  {#if vibre}
    <path d={fuseau} class="fuseau" />
  {:else}
    <line x1={GAUCHE} y1={CORDE} x2={px(longueur)} y2={CORDE} class="corde vibrante" />
  {/if}
  <line x1={px(longueur)} y1={CORDE} x2={DROITE} y2={CORDE} class="corde muette" />

  <!-- Les deux bouts de la corde. -->
  <rect x={GAUCHE - 5} y={CORDE - 9} width="5" height="19" class="sillet" />
  <rect x={DROITE} y={CORDE - 9} width="5" height="19" class="sillet" />

  <!-- Le chevalet : une cale en triangle, ou un doigt (un rond) dans le défi. -->
  {#if auGlisser !== null}<circle cx={px(longueur)} cy={CORDE + 2} r="22" class="halo" />{/if}
  {#if doigt}
    <circle cx={px(longueur)} cy={CORDE} r="9" class="doigt" />
  {:else}
    <polygon points="{px(longueur) - 9},{CORDE + 10} {px(longueur)},{CORDE - 3} {px(longueur) + 9},{CORDE + 10}" class="chevalet" />
  {/if}

  <!-- La règle, sous la planche. -->
  <line x1={GAUCHE} y1={CORDE + 54} x2={DROITE} y2={CORDE + 54} class="regle" />
  {#each GRADUATIONS as cm (cm)}
    <line x1={px(cm)} y1={CORDE + 54} x2={px(cm)} y2={CORDE + (cm % 10 === 0 ? 62 : 58)} class="regle" />
    {#if cm % 10 === 0}<text x={px(cm)} y={CORDE + 74} class="chiffre">{cm}</text>{/if}
  {/each}
  <text x={DROITE + 6} y={CORDE + 74} class="unite">cm</text>
</svg>

<style>
  /* user-select: none : en glissant, le doigt (ou la souris) ne sélectionne pas les chiffres de
     la règle. Sans cela, le navigateur croit qu'on veut déplacer du texte, et il arrête le geste. */
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; user-select: none; -webkit-user-select: none; }
  .dessin.actif { touch-action: none; }
  .planche { fill: #d9b98a; stroke: #a37a43; stroke-width: 1.5; }
  .repere { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .nom-de-repere { font-size: 11px; fill: var(--encre-douce); text-anchor: middle; }

  .corde { stroke-linecap: round; }
  .corde.vibrante { stroke: var(--encre); stroke-width: 2.5; }
  .corde.muette { stroke: #9aa0aa; stroke-width: 2; }
  /* Le fuseau : la corde qui vibre, vue floue. */
  .fuseau { fill: rgba(31, 36, 48, 0.18); stroke: var(--encre); stroke-width: 1; }
  .sillet { fill: var(--encre); }

  .halo { fill: rgba(198, 40, 40, 0.16); }
  .chevalet { fill: var(--repere); stroke: #ffffff; stroke-width: 1.5; stroke-linejoin: round; }
  .doigt { fill: #e7b48f; stroke: #a8683f; stroke-width: 2; }

  .regle { stroke: var(--encre-douce); stroke-width: 1.2; }
  .chiffre { font-size: 10px; fill: var(--encre-douce); text-anchor: middle; }
  .unite { font-size: 10px; fill: var(--encre-douce); }
</style>
