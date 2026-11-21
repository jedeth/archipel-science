<!--
  ÉPISODE M1 — ÉTAPE « DISPOSITIF »
  =================================
  LIGNE-MESURE.md, 3.4, étape 2 : « Voici un champ rectangulaire vu d'en haut. Un arpenteur
  peut tendre une corde le long d'un bord, ou en travers, d'un coin à l'autre. »
  Geste : glisser le doigt d'un coin à l'autre ; la corde se tend. On voit alors le
  rectangle, sa diagonale, et le triangle à angle droit qu'elle découpe.

  Ce qu'on néglige est annoncé (bloc « ce qu'on admet ») : champ plat, corde sans épaisseur.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Grille from "./Grille.svelte";
  import { enPoints, pointDuDoigt } from "./dessin.js";
  import { CHAMP, ADMIS_DU_DISPOSITIF } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Le dessin -----------------------------------------------------------------------
  const LARGEUR = 340;     // les coordonnées du dessin vont de 0 à 340…
  const HAUTEUR = 250;     // …et de 0 à 250
  const PAS = 50;          // la taille d'un carreau
  const X0 = 20;           // où commence le géoplan dans le dessin
  const Y0 = 0;

  // Les quatre coins du champ, en carreaux. Le champ est posé à un carreau du bord.
  const COINS = {
    depart: { x: 1, y: 1 + CHAMP.hauteur },                    // en bas à gauche
    droit: { x: 1 + CHAMP.largeur, y: 1 + CHAMP.hauteur },     // en bas à droite : l'angle droit du triangle
    arrivee: { x: 1 + CHAMP.largeur, y: 1 },                   // en haut à droite
    dernier: { x: 1, y: 1 }                                    // en haut à gauche
  };

  // Change un point du géoplan (en carreaux) en point du dessin.
  function enDessin(point) {
    return { x: X0 + point.x * PAS, y: Y0 + point.y * PAS };
  }
  const DEPART = enDessin(COINS.depart);
  const ARRIVEE = enDessin(COINS.arrivee);

  // À moins de cette distance d'un coin, le doigt est considéré comme posé dessus.
  const PRES = 32;

  // ---- L'état de la corde ----------------------------------------------------------------
  let dessin = $state(null);            // la balise <svg>, pour suivre le doigt
  let tenue = $state(false);            // le doigt tient-il le bout de la corde ?
  let bout = $state.raw(DEPART);        // où est le bout libre de la corde, dans le dessin
  let tendue = $state(false);           // la corde est-elle tendue d'un coin à l'autre ?
  let rates = $state(0);                // le nombre d'essais lâchés ailleurs qu'au coin opposé

  // La distance entre deux points du dessin.
  function distance(p, q) {
    return Math.hypot(q.x - p.x, q.y - p.y);
  }

  // Le doigt se pose : s'il est près du coin de départ, il prend la corde.
  function saisir(evenement) {
    if (tendue) { return; }
    const point = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    if (distance(point, DEPART) <= PRES) {
      tenue = true;
      // Le dessin « capture » le doigt : il reçoit ses mouvements même s'il sort du dessin.
      dessin.setPointerCapture(evenement.pointerId);
      bout = point;
    }
  }

  // Le doigt bouge : le bout de la corde le suit.
  function tirer(evenement) {
    if (tenue) { bout = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR); }
  }

  // Le doigt se lève : la corde reste tendue s'il est au coin opposé, sinon elle revient.
  function lacher() {
    if (!tenue) { return; }
    tenue = false;
    if (distance(bout, ARRIVEE) <= PRES) {
      tendre();
    } else {
      bout = DEPART;
      rates = rates + 1;
    }
  }

  // Tend la corde d'un coin à l'autre.
  function tendre() {
    bout = ARRIVEE;
    tendue = true;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !tendue}
      Voici un champ rectangulaire vu d'en haut : 4 carreaux sur 3. Un arpenteur peut tendre
      une corde le long d'un bord, ou en travers, d'un coin à l'autre.
      <strong>Glisse le doigt du coin rouge au coin opposé.</strong>
    {:else}
      La corde coupe le champ en deux triangles pareils. Chacun a un angle droit : un coin
      du champ. Deux de ses côtés suivent les bords, 4 et 3 carreaux. Le troisième, c'est la corde.
    {/if}
  </div>

  <!-- bind:this range la balise <svg> dans la variable « dessin ».
       Les trois « onpointer… » préviennent quand le doigt se pose, bouge et se lève. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="champ" role="img"
       aria-label="Un champ rectangulaire de 4 carreaux sur 3, sur un quadrillage."
       onpointerdown={saisir} onpointermove={tirer} onpointerup={lacher} onpointercancel={lacher}>
    <Grille colonnes={6} lignes={5} pas={PAS} x={X0} y={Y0} />

    <!-- Le champ : un rectangle vert pâle. -->
    <polygon points={enPoints([COINS.depart, COINS.droit, COINS.arrivee, COINS.dernier], PAS, X0, Y0)} class="terrain" />

    {#if tendue}
      <!-- Le triangle que la corde découpe, et la petite équerre de son angle droit. -->
      <polygon points={enPoints([COINS.depart, COINS.droit, COINS.arrivee], PAS, X0, Y0)} class="triangle" />
      <rect x={enDessin(COINS.droit).x - 12} y={enDessin(COINS.droit).y - 12} width="12" height="12" class="equerre" />
      <text x={(DEPART.x + enDessin(COINS.droit).x) / 2} y={DEPART.y + 18} class="mesure">4</text>
      <text x={ARRIVEE.x + 12} y={(ARRIVEE.y + DEPART.y) / 2 + 5} class="mesure">3</text>
      <text x={(DEPART.x + ARRIVEE.x) / 2 - 14} y={(DEPART.y + ARRIVEE.y) / 2 - 8} class="mesure inconnue">?</text>
    {/if}

    <!-- La corde, du coin de départ jusqu'à son bout libre. -->
    <line x1={DEPART.x} y1={DEPART.y} x2={bout.x} y2={bout.y} class="corde" />

    {#if !tendue}
      <!-- Le coin à viser : un anneau en pointillés. -->
      <circle cx={ARRIVEE.x} cy={ARRIVEE.y} r="13" class="cible" />
      <!-- La poignée rouge, au bout de la corde : elle suit le doigt. -->
      <circle cx={bout.x} cy={bout.y} r="11" class="poignee" class:tenue />
    {/if}
  </svg>

  <div class="ecran-panneau">
    {#if !tendue}
      {#if rates > 0}
        <p class="ecran-note">La corde revient : lâche-la sur le coin opposé, dans l'anneau.</p>
        <!-- Une issue de secours, si le geste ne passe pas sur ce téléphone. -->
        <button class="bouton-secondaire" onclick={tendre}>Tendre la corde pour moi</button>
      {/if}
    {:else}
      <p class="ecran-encadre">
        Les bords se mesurent en comptant les carreaux. La corde, elle, traverse les
        carreaux de biais : on ne peut pas la compter. Combien mesure-t-elle ?
      </p>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>S'échauffer</button>
    {/if}
  </div>
</div>

<style>
  .champ {
    display: block;
    width: 100%;
    height: auto;
    touch-action: none;            /* le doigt qui tire la corde ne fait pas défiler la page */
    user-select: none;
    -webkit-user-select: none;
  }

  .terrain { fill: #dcefd6; stroke: #4c7a3f; stroke-width: 2; }
  .triangle { fill: rgba(29, 95, 191, 0.14); stroke: var(--action); stroke-width: 2; }
  .equerre { fill: none; stroke: var(--action); stroke-width: 2; }
  .corde { stroke: #8a5a1c; stroke-width: 4; stroke-linecap: round; }
  .cible { fill: none; stroke: var(--repere); stroke-width: 2; stroke-dasharray: 4 4; }
  .poignee { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .poignee.tenue { fill: #8e1b1b; }
  .mesure { font-size: 17px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .mesure.inconnue { fill: #8a5a1c; }
</style>
