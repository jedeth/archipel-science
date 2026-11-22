<!--
  ÉPISODE M3 — ÉTAPE « DISPOSITIF »
  =================================
  LIGNE-MESURE.md, 5.1, étape 2 : « une règle sans graduation et un compas, les seuls outils
  d'Euclide. Une feuille blanche. Ce qu'on néglige : ici, les traits n'ont pas d'épaisseur,
  et les points n'ont pas de taille. »

  Pour prendre ces deux outils en main, le joueur refait la toute première construction
  des Éléments (livre I, proposition 1) : sur un segment AB, un triangle dont les trois
  côtés sont égaux. Trois touchers :
    1. toucher A : le compas, piqué en A et ouvert jusqu'à B, trace un cercle ;
    2. toucher B : même chose depuis B ;
    3. toucher un des deux points où les cercles se croisent : la règle trace les deux côtés.
  (Les deux premiers touchers se font dans l'ordre qu'on veut.)

  À la fin, les trois côtés sont égaux SANS AVOIR RIEN MESURÉ : chacun est le rayon d'un
  cercle. C'est déjà une démonstration, sans que le mot soit dit.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { pointDuDoigt } from "../m1/dessin.js";
  import { ADMIS_DU_DISPOSITIF } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Le dessin (viewBox de 340 sur 290) ----------------------------------------------------
  const LARGEUR = 340;
  const HAUT = 290;
  const A = { x: 120, y: 152 };
  const B = { x: 220, y: 152 };
  const RAYON = B.x - A.x;                 // l'écartement du compas : la longueur AB
  // Les deux points où les cercles se croisent. Ils sont à égale distance de A et de B :
  // au milieu, de gauche à droite ; et à une hauteur donnée par le théorème de l'épisode M1
  // (un triangle à angle droit de grand côté RAYON et de petit côté RAYON ÷ 2).
  const ECART = Math.sqrt(RAYON * RAYON - (RAYON / 2) * (RAYON / 2));
  const CROISEMENTS = [
    { x: (A.x + B.x) / 2, y: A.y - ECART },
    { x: (A.x + B.x) / 2, y: A.y + ECART }
  ];
  // À moins de cette distance d'un point, le doigt le « touche ».
  const PRES = 28;

  // ---- Où en est le joueur -------------------------------------------------------------------
  let cercleA = $state(false);          // le cercle de centre A est-il tracé ?
  let cercleB = $state(false);          // et celui de centre B ?
  let sommet = $state(null);            // le croisement choisi comme troisième sommet, ou null
  let remarque = $state("");            // une phrase d'aide après un toucher à côté

  let deuxCercles = $derived(cercleA && cercleB);
  let fini = $derived(sommet !== null);

  let dessin = $state(null);            // la balise <svg>, pour savoir où est le doigt

  // Le doigt est-il près de ce point ?
  function pres(doigt, point) {
    return Math.hypot(doigt.x - point.x, doigt.y - point.y) <= PRES;
  }

  function poser(evenement) {
    if (fini) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    remarque = "";
    if (!deuxCercles) {
      // Premier temps : piquer le compas en A, puis en B (ou l'inverse).
      if (pres(doigt, A)) { cercleA = true; }
      else if (pres(doigt, B)) { cercleB = true; }
      else { remarque = "Le compas se pique sur un bout du segment : touche A ou B."; }
    } else {
      // Second temps : choisir un des deux croisements.
      // find rend le premier croisement proche du doigt, ou undefined s'il n'y en a pas.
      const choisi = CROISEMENTS.find((croisement) => pres(doigt, croisement));
      if (choisi !== undefined) { sommet = choisi; }
      else { remarque = "Cherche l'endroit où les deux cercles se croisent : il y en a deux."; }
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !deuxCercles}
      Deux outils seulement : une règle sans graduation, et un compas. Voici un segment AB.
      <strong>Touche A, puis B</strong> : le compas, ouvert de A à B, tracera un cercle
      autour de chacun.
    {:else if !fini}
      Les deux cercles ont le même rayon : la longueur AB.
      <strong>Touche un des deux points où ils se croisent.</strong>
    {:else}
      La règle relie ce point à A et à B.
      <strong>Les trois côtés du triangle sont égaux, et tu n'as rien mesuré.</strong>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUT}" class="feuille" role="img"
       aria-label="Une feuille blanche avec un segment AB. {cercleA ? 'Un cercle de centre A. ' : ''}{cercleB ? 'Un cercle de centre B. ' : ''}{fini ? 'Un triangle ABC.' : ''}"
       onpointerdown={poser}>
    <rect x="1" y="1" width={LARGEUR - 2} height={HAUT - 2} rx="8" class="papier" />

    <!-- Les cercles tracés au compas. La classe « trace » les fait apparaître en se dessinant. -->
    {#if cercleA}<circle cx={A.x} cy={A.y} r={RAYON} class="cercle trace" />{/if}
    {#if cercleB}<circle cx={B.x} cy={B.y} r={RAYON} class="cercle trace" />{/if}

    <!-- Le segment AB, puis les deux côtés tracés à la règle. -->
    <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} class="segment" />
    {#if fini}
      <line x1={A.x} y1={A.y} x2={sommet.x} y2={sommet.y} class="segment nouveau" />
      <line x1={B.x} y1={B.y} x2={sommet.x} y2={sommet.y} class="segment nouveau" />
      <circle cx={sommet.x} cy={sommet.y} r="5" class="point" />
      <!-- La lettre C est écrite du côté opposé au segment AB. -->
      <text x={sommet.x} y={sommet.y < A.y ? sommet.y - 10 : sommet.y + 20} class="lettre">C</text>
    {:else if deuxCercles}
      <!-- Les deux croisements, signalés par un anneau qui clignote. -->
      {#each CROISEMENTS as croisement, numero (numero)}
        <circle cx={croisement.x} cy={croisement.y} r="12" class="cible" />
      {/each}
    {/if}

    <!-- Les deux bouts du segment. Un anneau clignote autour de celui qui reste à toucher. -->
    {#if !cercleA}<circle cx={A.x} cy={A.y} r="12" class="cible" />{/if}
    {#if !cercleB}<circle cx={B.x} cy={B.y} r="12" class="cible" />{/if}
    <circle cx={A.x} cy={A.y} r="5" class="point" />
    <circle cx={B.x} cy={B.y} r="5" class="point" />
    <text x={A.x - 12} y={A.y + 20} class="lettre">A</text>
    <text x={B.x + 12} y={B.y + 20} class="lettre">B</text>
  </svg>

  <div class="ecran-panneau">
    {#if remarque !== ""}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note" aria-live="polite">{remarque}</p>
    {/if}
    {#if fini}
      <p class="ecran-encadre" aria-live="polite">
        AC est un rayon du cercle de centre A, comme AB. BC est un rayon du cercle de
        centre B, comme AB. Les trois côtés sont donc égaux : on le sait sans règle
        graduée, et pour n'importe quel segment AB.
      </p>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>S'échauffer</button>
    {/if}
  </div>
</div>

<style>
  .feuille { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  .papier { fill: #ffffff; stroke: #cfc9b8; stroke-width: 1.5; }

  .segment { stroke: var(--encre); stroke-width: 2.5; stroke-linecap: round; }
  .segment.nouveau { stroke: var(--action); }
  .point { fill: var(--encre); }
  .lettre { font-size: 15px; font-weight: 700; fill: var(--encre); text-anchor: middle; }

  .cercle { fill: none; stroke: #8a8a8a; stroke-width: 1.5; }
  /* Le cercle se dessine comme le ferait le compas : le trait part de rien et fait le tour.
     pathLength="…" serait plus exact ; ici on donne au tiret la longueur du tour (2 × π × 100 ≈ 629). */
  .cercle.trace { stroke-dasharray: 629; stroke-dashoffset: 629; animation: tracer 0.9s ease-out forwards; }
  @keyframes tracer {
    to { stroke-dashoffset: 0; }
  }

  /* Un anneau qui clignote autour d'un point à toucher. */
  .cible { fill: rgba(27, 94, 191, 0.12); stroke: var(--action); stroke-width: 2.5; stroke-dasharray: 5 4; animation: clignoter 1.2s ease-in-out infinite; }
  @keyframes clignoter {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
</style>
