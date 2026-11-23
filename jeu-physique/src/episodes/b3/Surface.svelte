<!--
  STATION B3 — LA SURFACE DE LA RÉSONANCE
  =======================================
  Toutes les courbes « amplitude en fonction de la cadence », rangées l'une derrière
  l'autre selon le facteur de qualité. Vu de trois quarts, cela fait une surface :
    - en largeur, la cadence du support divisée par la cadence propre (de 0 à 2) ;
    - en profondeur, le facteur de qualité (de 0,4 à 10, gradué en rapports) ;
    - en hauteur, l'amplitude, en nombre de fois le secouage (de 0 à 10).

  Trois choses sont mises en avant :
    - LA TRANCHE choisie (trait épais, voile coloré dessous) : la courbe du facteur de
      qualité qu'on lui donne. C'est celle que le joueur vient de régler à plat ;
    - LE SOMMET DES BOSSES (tirets) : la ligne qui suit le haut de chaque courbe. Elle
      s'arrête là où la bosse disparaît (facteur de qualité 0,71) ;
    - L'AMPLITUDE DU SUPPORT (pointillés) : la hauteur 1, sur la tranche choisie.

  On TOURNE l'objet en glissant le doigt de gauche à droite sur le dessin, ou avec les
  deux boutons placés dessous.

  COMMENT C'EST DESSINÉ. Pas de moteur en volume ici : chaque point (cadence, facteur de
  qualité, amplitude) est PROJETÉ sur l'écran par un petit calcul (la fonction « projeter »),
  et les courbes sont de simples lignes brisées. C'est le dessin que Jérôme a vu et retenu
  le 23 novembre 2026.

  Utilisation :
    <Surface qualite={2} />
-->
<script>
  import { reponse } from "../../lib/resonance.js";
  import { ecrire } from "../analytique/outils.js";

  let {
    qualite,                // le facteur de qualité de la tranche choisie
    description = "Les courbes d'amplitude rangées selon le facteur de qualité : la bosse grandit avec lui, et disparaît en dessous de 0,71."
  } = $props();

  // ---- Les bornes des trois axes ----------------------------------------------------
  const Q_MIN = 0.4;
  const Q_MAX = 10;
  const HAUTEUR_MAX = 10;
  const SEUIL_DE_LA_BOSSE = Math.SQRT1_2;      // 1 ÷ √2 = 0,707 : en dessous, plus de bosse

  // ---- Les mesures du dessin -----------------------------------------------------------
  const LARGEUR = 360;
  const HAUTEUR = 300;
  const TAILLE = 195;          // la largeur du socle sur le dessin, quand on le voit de face
  const PENCHE = 0.5;          // de combien on regarde l'objet par-dessus (en radians)

  // L'angle dont on a tourné l'objet autour de son axe vertical, en radians.
  let tour = $state(-0.62);

  // Où placer un facteur de qualité sur l'axe de la profondeur, entre −0,5 et 0,5.
  // On prend son logarithme : 0,5 ; 1 ; 2 ; 4 ; 8 sont alors régulièrement espacés, et les
  // petites valeurs ne sont pas écrasées contre le bord.
  function profondeur(q) {
    return Math.log(q / Q_MIN) / Math.log(Q_MAX / Q_MIN) - 0.5;
  }

  // PROJETER un point sur l'écran.
  //   rapport : la cadence divisée par la cadence propre (de 0 à 2) ;
  //   q       : le facteur de qualité ;
  //   hauteur : l'amplitude, en nombre de fois le secouage.
  // Rend le texte « x,y » attendu par les balises du dessin.
  function projeter(rapport, q, hauteur) {
    const x = rapport / 2 - 0.5;                               // de −0,5 à 0,5
    const z = profondeur(q);                                   // de −0,5 à 0,5
    const y = Math.min(hauteur, HAUTEUR_MAX) / HAUTEUR_MAX;    // de 0 à 1
    // On tourne le socle autour de l'axe vertical…
    const cote = x * Math.cos(tour) - z * Math.sin(tour);
    const fond = x * Math.sin(tour) + z * Math.cos(tour);
    // …puis on le regarde un peu par-dessus : ce qui est au fond monte sur l'écran.
    const ecranX = LARGEUR / 2 + cote * TAILLE;
    const ecranY = HAUTEUR * 0.72 - fond * TAILLE * Math.sin(PENCHE) - y * HAUTEUR * 0.47;
    return ecranX.toFixed(1) + "," + ecranY.toFixed(1);
  }

  // La courbe d'un facteur de qualité : 51 points, de la cadence 0 à deux fois la cadence propre.
  // Si « hauteur » est donnée, la courbe est plate, à cette hauteur (la ligne du support).
  function courbe(q, hauteur = null) {
    const points = [];
    for (let i = 0; i <= 50; i = i + 1) {
      const rapport = i * 0.04;
      points.push(projeter(rapport, q, hauteur ?? reponse(rapport, q)));
    }
    return points.join(" ");
  }

  // Les facteurs de qualité des 17 courbes de fond, régulièrement espacés « en rapports ».
  const QUALITES = Array.from({ length: 17 }, (rien, i) => Q_MIN * Math.pow(Q_MAX / Q_MIN, i / 16));

  // Les courbes de fond, de la plus lointaine à la plus proche (celles du fond d'abord).
  let courbes = $derived(
    [...QUALITES]
      .sort((a, b) => profondeur(b) * Math.cos(tour) - profondeur(a) * Math.cos(tour))
      .map((q) => ({ q, points: courbe(q) }))
  );

  // La ligne du sommet des bosses : pour chaque facteur de qualité au-dessus du seuil, le
  // point le plus haut de sa courbe (voir « bosse » dans resonance.js).
  let sommets = $derived.by(() => {
    const points = [];
    for (let q = SEUIL_DE_LA_BOSSE + 0.0001; q <= Q_MAX; q = q * 1.03) {
      points.push(projeter(Math.sqrt(1 - 1 / (2 * q * q)), q, q / Math.sqrt(1 - 1 / (4 * q * q))));
    }
    return points.join(" ");
  });

  // La tranche choisie, retenue entre les bornes de l'axe.
  let q = $derived(Math.max(Q_MIN, Math.min(Q_MAX, qualite)));
  let tranche = $derived(courbe(q));
  // Le voile sous la tranche : la courbe, puis retour par le socle.
  let voile = $derived(tranche + " " + projeter(2, q, 0) + " " + projeter(0, q, 0));
  let ligneDuSupport = $derived(courbe(q, 1));
  let socle = $derived(
    [projeter(0, Q_MIN, 0), projeter(2, Q_MIN, 0), projeter(2, Q_MAX, 0), projeter(0, Q_MAX, 0)].join(" ")
  );

  // Les coordonnées d'un point projeté, sous forme de deux nombres (pour placer un texte).
  function ou(rapport, facteur, hauteur) {
    const [x, y] = projeter(rapport, facteur, hauteur).split(",").map(Number);
    return { x, y };
  }

  // ---- Tourner l'objet ---------------------------------------------------------------------
  // On retient l'abscisse du doigt au moment où il se pose ; quand il glisse, l'objet
  // tourne d'autant. null : aucun doigt n'est posé.
  let dernierX = null;
  function poser(evenement) {
    dernierX = evenement.clientX;
    // setPointerCapture : le dessin continue de recevoir les mouvements même si le doigt en sort.
    evenement.currentTarget.setPointerCapture(evenement.pointerId);
  }
  function glisser(evenement) {
    if (dernierX === null) return;
    tourner((evenement.clientX - dernierX) * 0.01);
    dernierX = evenement.clientX;
  }
  function lever() {
    dernierX = null;
  }
  // Tourne l'objet de « angle » radians, sans dépasser un peu moins d'un quart de tour de chaque côté.
  function tourner(angle) {
    tour = Math.max(-1.45, Math.min(1.45, tour + angle));
  }
</script>

<figure class="surface">
  <!-- touch-action: pan-y (dans le style) : glisser de haut en bas fait défiler la page,
       glisser de gauche à droite tourne l'objet. -->
  <svg class="dessin" viewBox="0 0 {LARGEUR} {HAUTEUR}" role="img" aria-label={description}
       onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>
    <!-- Le socle. -->
    <polygon points={socle} class="socle" />

    <!-- Les 17 courbes de fond. -->
    {#each courbes as c (c.q)}
      <polyline points={c.points} class="fond" />
    {/each}

    <!-- La ligne du sommet des bosses. -->
    <polyline points={sommets} class="sommets" />

    <!-- La tranche choisie : son voile, la ligne du support, puis la courbe. -->
    <polygon points={voile} class="voile" />
    <polyline points={ligneDuSupport} class="support" />
    <polyline points={tranche} class="tranche" />

    <!-- Les graduations de la cadence, le long du bord avant. -->
    {#each [0, 1, 2] as rapport (rapport)}
      <text x={ou(rapport, Q_MIN, 0).x} y={ou(rapport, Q_MIN, 0).y + 14} class="nombre" text-anchor="middle">{rapport}</text>
    {/each}

    <!-- Les graduations du facteur de qualité, le long du bord droit. -->
    {#each [0.5, 1, 2, 5, 10] as valeur (valeur)}
      <text x={ou(2, valeur, 0).x + 7} y={ou(2, valeur, 0).y + 4} class="nombre">{ecrire(valeur, valeur < 1 ? 1 : 0)}</text>
    {/each}

    <!-- L'axe de l'amplitude, au coin du fond. -->
    <line x1={ou(0, Q_MAX, 0).x} y1={ou(0, Q_MAX, 0).y} x2={ou(0, Q_MAX, HAUTEUR_MAX).x} y2={ou(0, Q_MAX, HAUTEUR_MAX).y} class="axe" />
    {#each [5, 10] as hauteur (hauteur)}
      <text x={ou(0, Q_MAX, hauteur).x - 5} y={ou(0, Q_MAX, hauteur).y + 4} class="nombre" text-anchor="end">{hauteur}</text>
    {/each}
  </svg>

  <!-- Ce que portent les trois axes. C'est écrit sous le dessin, et non dessus : un titre
       posé au bout d'un axe sortait du cadre quand on tournait l'objet. -->
  <p class="axes">
    En largeur : la cadence du support divisée par la cadence propre (0, 1, 2).
    En profondeur : le facteur de qualité (de 0,5 à 10). En hauteur : l'amplitude,
    en nombre de fois celle du support (5, 10).
  </p>

  <!-- Deux boutons pour tourner sans glisser (au clavier, ou si le geste est malaisé). -->
  <div class="tourner">
    <button class="petit" onclick={() => tourner(-0.3)}>Tourner à gauche</button>
    <button class="petit" onclick={() => tourner(0.3)}>Tourner à droite</button>
  </div>

  <!-- La légende, en toutes lettres : chaque trait a son dessin, pas seulement sa couleur. -->
  <figcaption>
    <span class="entree"><span class="trait t-tranche" aria-hidden="true"></span>la tranche choisie</span>
    <span class="entree"><span class="trait t-sommets" aria-hidden="true"></span>le sommet des bosses</span>
    <span class="entree"><span class="trait t-support" aria-hidden="true"></span>l'amplitude du support</span>
  </figcaption>
</figure>

<style>
  .surface {
    margin: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .dessin {
    width: 100%;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
    touch-action: pan-y;
    cursor: grab;
  }
  .socle { fill: none; stroke: var(--trait); stroke-width: 1; }
  .fond { fill: none; stroke: var(--encre-douce); stroke-width: 0.8; opacity: 0.6; }
  .sommets { fill: none; stroke: var(--admise); stroke-width: 2; stroke-dasharray: 5 4; }
  .voile { fill: var(--action); opacity: 0.14; }
  .support { fill: none; stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 2 3; }
  .tranche { fill: none; stroke: var(--action); stroke-width: 3; stroke-linejoin: round; }
  .axe { stroke: var(--trait); stroke-width: 1; }
  .nombre { font-size: 10px; fill: var(--encre-douce); }
  .axes {
    margin: 0;
    font-size: 12px;
    color: var(--encre-douce);
  }
  .tourner {
    display: flex;
    gap: 8px;
  }
  .petit {
    flex: 1;
    min-height: 44px;
    border: 1px solid var(--trait);
    border-radius: 22px;
    background: var(--carte);
    color: var(--action);
    font-size: 14px;
  }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    font-size: 12px;
    color: var(--encre-douce);
  }
  .entree { display: inline-flex; align-items: center; gap: 5px; }
  .trait { display: inline-block; width: 16px; height: 0; }
  .t-tranche { border-top: 3px solid var(--action); }
  .t-sommets { border-top: 2px dashed var(--admise); }
  .t-support { border-top: 1px dotted var(--encre-douce); }
</style>
