<!--
  ÉPISODE 4 — LE BANC « MASSE ET OMBRE »
  ======================================
  Le dessin des scènes de l'épisode 4 : à gauche, le ressort souple et sa masse devant un
  mur clair, avec la règle ; à droite, le disque vertical, son plot, et une lampe lointaine
  qui éclaire à l'horizontale. L'ombre du plot tombe sur le mur, juste à côté de la masse.

  Ce composant ne fait que DESSINER un instant : il reçoit le temps « t » et la vitesse du
  disque, et place tout. C'est la scène qui fait avancer le temps (src/lib/horloge.svelte.js).

  ÉCHELLE : 10 points de dessin par centimètre. On ne montre qu'une fenêtre de la règle,
  autour de la position de repos (de 8 cm au-dessus à 8 cm au-dessous) : la masse ne
  s'écarte que de 4 cm, et le dessin reste lisible sur un téléphone.
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { ecartDeLaMasse, POSITION_DE_REPOS, RAYON, creerEcartLu } from "./donnees.js";
  import { positionDuPlot } from "../../lib/disque.js";

  let {
    t = 0,                    // le temps de l'expérience, en secondes
    vitesse = 1,              // la vitesse du disque, en tours par seconde
    montrerEcart = false,     // arrêt sur image : relier la masse et l'ombre, et écrire l'écart
    montrerRayon = true,      // dessiner le rayon de lumière qui va du plot au mur
    prevision = null          // (défi) l'écart prévu par le joueur, en cm sous le repos : une ligne en pointillé
  } = $props();

  // ---- Les repères du dessin ------------------------------------------------------
  const ECHELLE = 10;         // points par centimètre
  const Y_REPOS = 95;         // la hauteur de la position de repos (et de l'axe du disque)
  const X_MASSE = 72;         // le milieu de la masse
  const X_MUR = 112;          // où tombe l'ombre, sur le mur derrière la masse
  const X_AXE = 225;          // l'axe du disque
  const LARG_MASSE = 30;
  const HAUT_MASSE = 16;

  // Passe d'un écart en centimètres (positif vers le bas) à une hauteur de dessin.
  function y(ecartEnCm) {
    return Y_REPOS + ecartEnCm * ECHELLE;
  }

  // ---- Ce qui bouge -----------------------------------------------------------------
  let ecart = $derived(ecartDeLaMasse(t));
  let plot = $derived(positionDuPlot(RAYON, vitesse, t));
  let yMasse = $derived(y(ecart));
  let yOmbre = $derived(y(plot.y));
  // L'écart entre la masse et l'ombre, au millimètre (ce qu'on lit sur la règle).
  let ecartLu = $derived(Math.round((ecart - plot.y) * 10) / 10);
  // À l'arrêt sur image, l'écart devient une valeur LUE, que le joueur peut toucher.
  let valeurDeLEcart = $derived(montrerEcart ? creerEcartLu(Math.abs(ecartLu)) : null);

  // Le ressort : une ligne brisée du haut du dessin jusqu'au haut de la masse.
  let ressort = $derived.by(() => {
    const haut = 4;
    const bas = yMasse - HAUT_MASSE / 2;
    const spires = 12;
    let points = X_MASSE + "," + haut;
    for (let i = 1; i < spires * 2; i++) {
      const yy = haut + 6 + ((bas - haut - 12) * i) / (spires * 2);
      points += " " + (X_MASSE + (i % 2 === 0 ? -7 : 7)) + "," + yy;
    }
    return points + " " + X_MASSE + "," + bas;
  });

  // Les graduations de la règle : un trait par centimètre, un nombre tous les deux.
  const GRADUATIONS = [];
  for (let cm = -8; cm <= 8; cm++) {
    const position = POSITION_DE_REPOS + cm;
    GRADUATIONS.push({ y: Y_REPOS + cm * ECHELLE, nombre: Math.round(position), long: cm % 2 === 0 });
  }
</script>

<svg viewBox="0 0 300 190" class="banc" role="img"
     aria-label="À gauche, une masse au bout d'un ressort, devant un mur et une règle. À droite, un disque qui tourne avec un plot sur son bord, éclairé par une lampe : l'ombre du plot tombe sur le mur, à côté de la masse.">
  <!-- Le mur, derrière la masse : une bande claire. -->
  <rect x="44" y="0" width="84" height="190" class="mur" />

  <!-- La règle, à gauche. -->
  <rect x="6" y="10" width="22" height="170" class="regle" />
  {#each GRADUATIONS as g (g.nombre)}
    <line x1="28" y1={g.y} x2={g.long ? 20 : 23} y2={g.y} class="graduation" />
    {#if g.long}<text x="17" y={g.y + 3} class="nombre">{g.nombre}</text>{/if}
  {/each}
  <text x="17" y="187" class="unite">cm</text>

  <!-- La position de repos, et la hauteur de l'axe du disque : la même ligne pointillée. -->
  <line x1="30" y1={Y_REPOS} x2={X_AXE} y2={Y_REPOS} class="repos" />

  <!-- Le ressort et la masse. -->
  <polyline points={ressort} class="ressort" />
  <rect x={X_MASSE - LARG_MASSE / 2} y={yMasse - HAUT_MASSE / 2} width={LARG_MASSE} height={HAUT_MASSE} rx="3" class="masse" />
  <text x={X_MASSE} y={yMasse + 4} class="etiquette">100 g</text>

  <!-- Le disque, son axe et son plot. -->
  <circle cx={X_AXE} cy={Y_REPOS} r={RAYON * ECHELLE} class="disque" />
  <circle cx={X_AXE} cy={Y_REPOS} r="3" class="axe" />
  <line x1={X_AXE} y1={Y_REPOS} x2={X_AXE + plot.x * ECHELLE} y2={yOmbre} class="rayon-disque" />
  <circle cx={X_AXE + plot.x * ECHELLE} cy={yOmbre} r="5" class="plot" />

  <!-- La lampe, au loin à droite, et le rayon de lumière qui frôle le plot. -->
  <g class="lampe">
    <rect x="282" y={Y_REPOS - 10} width="14" height="20" rx="3" />
    <text x="289" y={Y_REPOS + 22} class="legende">lampe</text>
  </g>
  {#if montrerRayon}
    <line x1="280" y1={yOmbre} x2={X_MUR} y2={yOmbre} class="lumiere" />
  {/if}

  <!-- L'ombre du plot, sur le mur. -->
  <circle cx={X_MUR} cy={yOmbre} r="5" class="ombre" />
  <text x={X_MUR} y="186" class="legende">ombre</text>

  <!-- Le défi : la prévision du joueur, une ligne pointillée à travers la règle et la masse. -->
  {#if prevision !== null}
    <line x1="6" y1={y(prevision)} x2={X_MUR + 10} y2={y(prevision)} class="prevision" />
    <text x={X_MUR + 12} y={y(prevision) + 3} class="legende-prevision">ta prévision</text>
  {/if}

  <!-- Arrêt sur image : l'écart entre la masse et l'ombre. -->
  {#if montrerEcart}
    <line x1={X_MASSE + LARG_MASSE / 2} y1={yMasse} x2={X_MUR - 6} y2={yMasse} class="liaison" />
    <line x1={X_MUR - 6} y1={yMasse} x2={X_MUR - 6} y2={yOmbre} class="ecart" />
  {/if}
</svg>

{#if montrerEcart}
  <p class="lecture">
    Écart lu sur la règle entre la masse et l'ombre :
    {#if ecartLu === 0}<strong>aucun, au millimètre près</strong>{:else}<ValeurAffichee valeur={valeurDeLEcart} avecSymbole={false} />{/if}
    {#if ecartLu !== 0}({ecartLu > 0 ? "la masse est plus bas" : "la masse est plus haut"}){/if}
  </p>
{/if}

<style>
  .banc {
    display: block;
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
  }

  .mur          { fill: #ecebe4; }
  .regle        { fill: #f6e7a8; stroke: #b59b3a; stroke-width: 1; }
  .graduation   { stroke: #4a3f18; stroke-width: 0.8; }
  .nombre       { font-size: 6px; text-anchor: middle; fill: #4a3f18; }
  .unite        { font-size: 6px; text-anchor: middle; fill: var(--encre-douce); }
  .repos        { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .ressort      { fill: none; stroke: #55606e; stroke-width: 1.6; stroke-linejoin: round; }
  .masse        { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .etiquette    { font-size: 7px; font-weight: 700; text-anchor: middle; fill: #2b3440; }
  .disque       { fill: #f2f0ea; stroke: #6b5b4b; stroke-width: 2; }
  .axe          { fill: #6b5b4b; }
  .rayon-disque { stroke: #9a8a78; stroke-width: 1.2; }
  .plot         { fill: var(--repere); stroke: #ffffff; stroke-width: 1; }
  .lampe rect   { fill: #f4d35e; stroke: #8a6d00; stroke-width: 1.2; }
  .legende      { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }
  .lumiere      { stroke: #e0b000; stroke-width: 1; stroke-dasharray: 4 3; }
  .ombre        { fill: #2b3440; }
  .prevision    { stroke: var(--repere); stroke-width: 1.4; stroke-dasharray: 4 2; }
  .legende-prevision { font-size: 7px; fill: var(--repere); font-weight: 700; }
  .liaison      { stroke: var(--action); stroke-width: 0.8; stroke-dasharray: 2 2; }
  .ecart        { stroke: var(--action); stroke-width: 2.5; }

  .lecture {
    margin: 4px 0 0 0;
    font-size: 14px;
    text-align: center;
  }
</style>
