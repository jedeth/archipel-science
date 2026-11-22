<!--
  ÉPISODE V5 — LE DESSIN DE LA SALLE
  ==================================
  Une salle vue de dessus. En haut, deux haut-parleurs écartés de 2 m. En bas, à 4 m, un
  rail de 6 m sur lequel glisse un micro.

        [1]────2 m────[2]
          \           /
           \         /         les deux trajets du son
            \       /
      ───────(micro)──────────  le rail

  Ce composant ne calcule rien : il dessine le micro là où on lui dit, et prévient quand le
  doigt le déplace. Les deux trajets sont tracés, chacun de sa couleur.

  PRÉCAUTIONS : « touch-action: none » (le doigt qui tire le micro ne fait pas défiler la
  page) et « user-select: none » (une souris n'y sélectionne pas de texte).
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { ECART_DES_HAUT_PARLEURS, DISTANCE_DU_RAIL, DEMI_RAIL, placeSurLeRail } from "./donnees.js";

  let {
    micro = 0,              // la place du micro sur le rail, en centimètres depuis le milieu
    deplacable = false,     // le doigt peut-il déplacer le micro ?
    auDeplacer = null,      // appelée pendant le geste : auDeplacer(place en centimètres)
    actifs = [true, true],  // quels haut-parleurs jouent : [le 1, le 2]
    marques = [],           // les endroits déjà notés : [{ place, sorte }], sorte valant "fort" ou "calme"
    description = "Une salle vue de dessus : deux haut-parleurs, et un micro sur un rail."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 216;
  const PAR_METRE = 40;             // un mètre de salle vaut 40 points de dessin
  const X_MILIEU = 170;
  const Y_SOURCES = 28;             // la ligne des haut-parleurs
  const Y_RAIL = Y_SOURCES + DISTANCE_DU_RAIL * PAR_METRE;      // la ligne du rail
  // Les abscisses des deux haut-parleurs : de part et d'autre du milieu.
  const X_SOURCES = [X_MILIEU - ECART_DES_HAUT_PARLEURS / 2 * PAR_METRE, X_MILIEU + ECART_DES_HAUT_PARLEURS / 2 * PAR_METRE];
  // Les graduations du rail : une tous les mètres, de −3 m à +3 m.
  const GRADUATIONS = [-3, -2, -1, 0, 1, 2, 3];

  // D'une place en centimètres à une abscisse du dessin.
  function versX(centimetres) { return X_MILIEU + centimetres / 100 * PAR_METRE; }
  let xDuMicro = $derived(versX(micro));

  // ---- Le doigt ---------------------------------------------------------------------------------
  let dessin = $state(null);          // la balise <svg>, remplie par bind:this
  let tenu = $state(false);           // le doigt tient-il le micro ?

  function poser(evenement) {
    if (!deplacable) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    // Le doigt prend le micro s'il se pose dans la moitié basse du dessin, près du rail.
    if (doigt.y < Y_RAIL - 50) { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);     // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }

  // Le doigt bouge : le micro le suit le long du rail, de 2 cm en 2 cm.
  function bouger(evenement) {
    if (!tenu || auDeplacer === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    auDeplacer(placeSurLeRail((doigt.x - X_MILIEU) / PAR_METRE * 100));
  }

  function lever() { tenu = false; }
</script>

<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:touchable={deplacable}
     role="img" aria-label={description}
     onpointerdown={poser} onpointermove={bouger} onpointerup={lever} onpointercancel={lever}>
  <!-- Les deux trajets du son, chacun de sa couleur, pour les haut-parleurs qui jouent. -->
  {#if actifs[0]}<line x1={X_SOURCES[0]} y1={Y_SOURCES} x2={xDuMicro} y2={Y_RAIL} class="trajet premier" />{/if}
  {#if actifs[1]}<line x1={X_SOURCES[1]} y1={Y_SOURCES} x2={xDuMicro} y2={Y_RAIL} class="trajet second" />{/if}

  <!-- Les deux haut-parleurs : un rectangle, son numéro, et des arcs s'il joue. -->
  {#each X_SOURCES as x, rang (rang)}
    <rect x={x - 11} y={Y_SOURCES - 14} width="22" height="14" rx="3" class="haut-parleur" class:eteint={!actifs[rang]} />
    <text x={x} y={Y_SOURCES - 3.5} class="numero">{rang + 1}</text>
    {#if actifs[rang]}
      <path d="M {x - 9} {Y_SOURCES + 5} Q {x} {Y_SOURCES + 11} {x + 9} {Y_SOURCES + 5}" class="onde" />
      <path d="M {x - 15} {Y_SOURCES + 9} Q {x} {Y_SOURCES + 19} {x + 15} {Y_SOURCES + 9}" class="onde" />
    {/if}
  {/each}
  <!-- L'écart des haut-parleurs. -->
  <text x={X_MILIEU} y={Y_SOURCES - 4} class="etiquette">2 m</text>

  <!-- Le rail, ses graduations, et la distance aux haut-parleurs. -->
  <line x1={versX(-DEMI_RAIL)} y1={Y_RAIL} x2={versX(DEMI_RAIL)} y2={Y_RAIL} class="rail" />
  {#each GRADUATIONS as metres (metres)}
    <line x1={versX(metres * 100)} y1={Y_RAIL - 4} x2={versX(metres * 100)} y2={Y_RAIL + 4} class="graduation" />
    <!-- Math.abs : on écrit la distance au milieu, sans signe, des deux côtés. -->
    <text x={versX(metres * 100)} y={Y_RAIL + 24} class="etiquette">{Math.abs(metres)} m</text>
  {/each}
  <line x1="24" y1={Y_SOURCES} x2="24" y2={Y_RAIL} class="cote" />
  <text x="20" y={(Y_SOURCES + Y_RAIL) / 2} class="etiquette" transform="rotate(-90 20 {(Y_SOURCES + Y_RAIL) / 2})">4 m</text>

  <!-- Les endroits déjà notés : un triangle plein pour « fort », vide pour « calme ». -->
  {#each marques as marque (marque.place)}
    <polygon points="{versX(marque.place)},{Y_RAIL + 6} {versX(marque.place) - 5},{Y_RAIL + 14} {versX(marque.place) + 5},{Y_RAIL + 14}"
             class="marque" class:calme={marque.sorte === "calme"} />
  {/each}

  <!-- Le micro : un rond, avec un halo quand le doigt peut le prendre. -->
  {#if deplacable}<circle cx={xDuMicro} cy={Y_RAIL} r="16" class="halo" />{/if}
  <circle cx={xDuMicro} cy={Y_RAIL} r="8" class="micro" />
  <text x={xDuMicro} y={Y_RAIL - 20} class="etiquette nom-du-micro">micro</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; user-select: none; -webkit-user-select: none; }
  /* Seul un dessin que l'on touche retient le doigt ; les autres laissent défiler la page. */
  .dessin.touchable { touch-action: none; }
  .trajet { stroke-width: 1.6; stroke-dasharray: 5 3; }
  .trajet.premier { stroke: var(--fleche-poids); }
  .trajet.second { stroke: var(--fleche-ressort); }
  .haut-parleur { fill: var(--encre); }
  .haut-parleur.eteint { fill: #b8b2a4; }
  .numero { font-size: 10px; font-weight: 700; text-anchor: middle; fill: #ffffff; }
  .onde { fill: none; stroke: var(--action); stroke-width: 1.5; stroke-linecap: round; }
  .rail { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .graduation { stroke: var(--encre); stroke-width: 1; }
  .cote { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
  .nom-du-micro { fill: var(--repere); }
  .marque { fill: var(--lue); stroke: var(--lue); stroke-width: 1.5; }
  .marque.calme { fill: #ffffff; }
  .halo { fill: rgba(198, 40, 40, 0.14); stroke: var(--repere); stroke-width: 1; stroke-dasharray: 3 3; pointer-events: none; }
  .micro { fill: var(--repere); }
</style>
