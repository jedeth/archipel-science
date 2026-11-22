<!--
  ÉPISODE M5 — LE DESSIN DU CERCLE ET DE SA CORDE
  ===============================================
  Un cercle, deux rayons, et la corde qui joint leurs bouts. Le rayon [OA] ne bouge pas : il
  pointe vers la droite. Le rayon [OB] s'ouvre vers le haut, jusqu'à un demi-tour.

  Ce composant ne décide de rien : on lui donne l'angle, et il dessine. Si on lui donne une
  fonction « auTourner », le doigt peut ouvrir l'angle : le composant prévient alors, avec
  le nouvel angle, déjà arrondi au pas demandé.

  Avec « demi » à true, il montre en plus le rayon qui passe par le milieu de la corde, et
  le triangle à angle droit qu'il découpe : son grand côté est un rayon, le côté en face de
  l'angle est la demi-corde.

  Les calculs sont dans src/lib/cordes.js.
-->
<script>
  import { pointDuCercle, angleDuDoigt, auPas } from "../../lib/cordes.js";
  import { pointDuDoigt } from "../m1/dessin.js";

  let {
    angle,                    // l'angle au centre, en degrés, de 0 à 180
    pas = 7.5,                // l'angle s'arrondit à ce pas quand le doigt le règle
    min = 0,                  // les bornes de l'angle quand le doigt le règle
    max = 180,
    demi = false,             // true : montrer le triangle de la demi-corde
    auTourner = null,         // appelée avec le nouvel angle quand le doigt ouvre l'angle
    description               // ce que dit un lecteur d'écran à la place du dessin
  } = $props();

  // La taille du dessin, son centre et le rayon du cercle, dans les unités du dessin.
  const LARGEUR = 340;
  const HAUTEUR = 290;
  const CENTRE = { x: 170, y: 152 };
  const RAYON = 122;

  // Les points de la figure. $derived : recalculés tout seuls quand l'angle change.
  const A = pointDuCercle(0, CENTRE, RAYON);
  let b = $derived(pointDuCercle(angle, CENTRE, RAYON));
  // Le milieu de la corde, et le bout du rayon qui passe par lui.
  let milieu = $derived({ x: (A.x + b.x) / 2, y: (A.y + b.y) / 2 });
  let bout = $derived(pointDuCercle(angle / 2, CENTRE, RAYON));

  // Le petit arc qui montre l'angle, près du centre. « A rayon rayon 0 0 0 x y » trace un arc
  // de cercle ; l'avant-dernier 0 dit de tourner dans le sens inverse des aiguilles d'une montre.
  let arc = $derived.by(() => {
    const debut = pointDuCercle(0, CENTRE, 30);
    const fin = pointDuCercle(angle, CENTRE, 30);
    return "M " + debut.x + " " + debut.y + " A 30 30 0 0 0 " + fin.x.toFixed(1) + " " + fin.y.toFixed(1);
  });

  // La petite marque de l'angle droit, au milieu de la corde : un carré posé dans le coin.
  let marque = $derived.by(() => {
    const taille = 10;
    // Une flèche de longueur « taille » du milieu vers A, et une autre du milieu vers le centre.
    const versA = Math.hypot(A.x - milieu.x, A.y - milieu.y);
    const versO = Math.hypot(CENTRE.x - milieu.x, CENTRE.y - milieu.y);
    if (versA < 1 || versO < 1) { return ""; }           // figure trop plate : pas de marque
    const u = { x: ((A.x - milieu.x) / versA) * taille, y: ((A.y - milieu.y) / versA) * taille };
    const v = { x: ((CENTRE.x - milieu.x) / versO) * taille, y: ((CENTRE.y - milieu.y) / versO) * taille };
    return (milieu.x + u.x) + "," + (milieu.y + u.y) + " " + (milieu.x + u.x + v.x) + "," + (milieu.y + u.y + v.y) + " " + (milieu.x + v.x) + "," + (milieu.y + v.y);
  });

  // ---- Le doigt ------------------------------------------------------------------------------
  let dessin = $state(null);            // la balise <svg>, remplie par bind:this
  let tenu = $state(false);             // le doigt tient-il le point B ?

  function poser(evenement) {
    if (auTourner === null) { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);       // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }
  function bouger(evenement) {
    if (!tenu) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    const nouveau = auPas(angleDuDoigt(doigt, CENTRE), pas);
    auTourner(Math.min(max, Math.max(min, nouveau)));
  }
  function lacher() { tenu = false; }
</script>

<!-- touch-action: none (dans le style) : le doigt qui ouvre l'angle ne fait pas défiler la page. -->
<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:actif={auTourner !== null}
     role="img" aria-label={description}
     onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
  <circle cx={CENTRE.x} cy={CENTRE.y} r={RAYON} class="cercle" />

  {#if demi}
    <!-- Le triangle à angle droit : centre, milieu de la corde, point A. -->
    <polygon points="{CENTRE.x},{CENTRE.y} {milieu.x},{milieu.y} {A.x},{A.y}" class="triangle" />
    <!-- Le rayon qui passe par le milieu de la corde, en pointillés au-delà du milieu. -->
    <line x1={milieu.x} y1={milieu.y} x2={bout.x} y2={bout.y} class="prolonge" />
    <polyline points={marque} class="angle-droit" />
  {/if}

  <!-- Les deux rayons, l'arc de l'angle, la corde. -->
  <line x1={CENTRE.x} y1={CENTRE.y} x2={A.x} y2={A.y} class="rayon" />
  <line x1={CENTRE.x} y1={CENTRE.y} x2={b.x} y2={b.y} class="rayon" />
  <path d={arc} class="arc" />
  <line x1={A.x} y1={A.y} x2={b.x} y2={b.y} class="corde" />

  {#if demi}
    <!-- Les deux petits côtés du triangle, de deux couleurs : à côté (bleu), en face (orange). -->
    <line x1={CENTRE.x} y1={CENTRE.y} x2={milieu.x} y2={milieu.y} class="a-cote" />
    <line x1={milieu.x} y1={milieu.y} x2={A.x} y2={A.y} class="en-face" />
  {/if}

  <!-- Le centre, le point fixe A, et le point B que le doigt déplace. -->
  <circle cx={CENTRE.x} cy={CENTRE.y} r="4" class="centre" />
  <circle cx={A.x} cy={A.y} r="5" class="fixe" />
  {#if auTourner !== null}<circle cx={b.x} cy={b.y} r="20" class="halo" />{/if}
  <circle cx={b.x} cy={b.y} r={auTourner !== null ? 10 : 5} class="mobile" class:fixe={auTourner === null} />
</svg>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  .dessin.actif { touch-action: none; user-select: none; -webkit-user-select: none; }
  .cercle { fill: #fbfaf5; stroke: var(--encre-douce); stroke-width: 2; }
  .rayon { stroke: var(--encre); stroke-width: 2; }
  .arc { fill: none; stroke: var(--lue); stroke-width: 3; }
  .corde { stroke: var(--calculee); stroke-width: 4; stroke-linecap: round; }
  .centre { fill: var(--encre); }
  .fixe { fill: var(--encre); }
  .halo { fill: rgba(198, 40, 40, 0.18); }
  .mobile { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .mobile.fixe { fill: var(--encre); stroke: none; }

  .triangle { fill: rgba(230, 81, 0, 0.10); }
  .prolonge { stroke: var(--encre-douce); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .angle-droit { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .a-cote { stroke: #1565a8; stroke-width: 4; stroke-linecap: round; }
  .en-face { stroke: #e65100; stroke-width: 5; stroke-linecap: round; }
</style>
