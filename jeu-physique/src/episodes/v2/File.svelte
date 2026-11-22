<!--
  ÉPISODE V2 — LE DESSIN DE LA FILE
  =================================
  Une file de masses reliées par des ressorts, vue de dessus. La première masse, à gauche,
  est celle qu'on déplace (le doigt, ou le poussoir).

      ● ─ ● ─ ● ─ ● ─ ● ─ ● ─ ● ─ …        la file au repos
          ▲               ▲
       repère 1        repère 2

  Ce composant ne calcule rien : il dessine les masses là où on lui dit. Il sait montrer :
    - le mouvement EN TRAVERS de la file (les masses montent et descendent) ou LE LONG de
      la file (elles avancent et reculent) ;
    - deux repères, qui changent de couleur quand le sommet de la bosse y est passé ;
    - la flèche d'une masse choisie, avec ses deux voisines et leur milieu ;
    - les flèches de toutes les masses ;
    - un mur au bout de la file (épisode V3), à la place des points de suspension.

  L'ÉCHELLE. D'une masse à la suivante, il y a 2 cm. En travers, les écarts sont dessinés
  GROSSIS (un centimètre d'écart est plus grand à l'écran qu'un centimètre de file), pour
  que la bosse se voie : c'est dit au joueur dans « ce qu'on admet ».

  PRÉCAUTIONS : « touch-action: none » (le doigt qui secoue la masse ne fait pas défiler la
  page) et « user-select: none » (une souris n'y sélectionne pas de texte).
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";

  let {
    positions,              // les écarts des masses visibles, en centimètres
    sens = "travers",       // "travers" : les masses montent et descendent ; "long" : elles avancent et reculent
    reperes = [],           // les numéros des masses qui portent un repère : [] ou [5, 15]
    sommets = {},           // pour chaque repère, l'instant où le sommet y est passé (sinon rien)
    aLaMain = false,        // le doigt peut-il déplacer la première masse ?
    auTenir = null,         // appelée pendant le geste : auTenir(écart en centimètres)
    auLacher = null,        // appelée quand le doigt se lève
    choisissable = false,   // peut-on toucher une masse pour la choisir ?
    choisie = null,         // le numéro de la masse choisie, ou null
    auChoisir = null,       // appelée quand le joueur touche une masse : auChoisir(numéro)
    forces = null,          // null, ou la force sur chaque masse (une liste ; null pour « pas de flèche »)
    pointsParUnite = 0,     // la longueur d'une flèche, en points de dessin par unité de force
    cerclesNuls = true,     // dessiner un petit cercle pour une force nulle ? (false quand on montre toutes les flèches : il y en aurait trop)
    ecartMax = 2.5,         // l'écart le plus grand que le doigt peut donner, en centimètres
    mur = false,            // true : la dernière masse visible est fixée à un mur (épisode V3) ; false : la file continue
    description = "Une file de masses reliées par des ressorts."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 150;
  const X0 = 14;                    // l'abscisse de la première masse
  const Y0 = 76;                    // la hauteur de la file au repos
  const PAR_CM_EN_TRAVERS = 20;     // un centimètre d'écart en travers vaut 20 points (grossi)
  const RAYON = 3.4;                // le rayon d'une masse

  // La distance entre deux masses à l'écran : la file visible occupe toute la largeur.
  let pasX = $derived((LARGEUR - X0 - 12) / (positions.length - 1));
  // Le long de la file, on dessine à l'échelle vraie : 2 cm de file = un intervalle.
  let parCmEnLong = $derived(pasX / 2);

  // Où dessiner la masse numéro i.
  function x(i) {
    return X0 + i * pasX + (sens === "long" ? positions[i] * parCmEnLong : 0);
  }
  function y(i) {
    // En SVG, l'axe y pointe vers le bas : un écart positif (vers le haut) fait diminuer y.
    return Y0 - (sens === "travers" ? positions[i] * PAR_CM_EN_TRAVERS : 0);
  }

  // Les ressorts : un trait qui passe par toutes les masses. "map" change chaque masse en
  // texte "x,y" ; "join" les met bout à bout.
  let trait = $derived(positions.map((_, i) => x(i) + "," + y(i)).join(" "));

  // ---- La masse choisie : ses voisines et leur milieu --------------------------------------
  // (Seulement en travers, et jamais pour la première masse ni la dernière visible.)
  let voisinage = $derived.by(() => {
    if (choisie === null || choisie < 1 || choisie > positions.length - 2) { return null; }
    return {
      gauche: { x: x(choisie - 1), y: y(choisie - 1) },
      droite: { x: x(choisie + 1), y: y(choisie + 1) },
      // Le milieu des deux voisines : la moyenne de leurs places.
      milieu: { x: x(choisie), y: (y(choisie - 1) + y(choisie + 1)) / 2 }
    };
  });

  // ---- Les flèches ---------------------------------------------------------------------------
  // Une flèche verticale part d'une masse. Une force positive tire vers le haut.
  // Rend { nulle, x, y1, y2, pointe } ou null s'il n'y a pas de flèche pour cette masse.
  function fleche(i) {
    if (forces === null || forces[i] === null || forces[i] === undefined) { return null; }
    const longueur = forces[i] * pointsParUnite;         // en points ; positif : vers le haut
    if (Math.abs(longueur) < 1.2) { return cerclesNuls ? { nulle: true, x: x(i), y: y(i) } : null; }
    const sensDeLaFleche = longueur > 0 ? -1 : 1;        // −1 : vers le haut de l'écran
    const bout = y(i) + sensDeLaFleche * Math.abs(longueur);
    const POINTE = Math.min(6, Math.abs(longueur));      // une flèche courte porte une pointe courte
    return {
      nulle: false, x: x(i), y1: y(i), y2: bout - sensDeLaFleche * POINTE,
      pointe: x(i) + "," + bout + " " + (x(i) - 3.5) + "," + (bout - sensDeLaFleche * POINTE) + " " + (x(i) + 3.5) + "," + (bout - sensDeLaFleche * POINTE)
    };
  }
  // La liste des flèches à dessiner : on essaie chaque masse, et on garde celles qui en ont une.
  let fleches = $derived(positions.map((_, i) => ({ numero: i, ...fleche(i) })).filter((f) => f.x !== undefined));

  // ---- Le doigt ---------------------------------------------------------------------------------
  let dessin = $state(null);          // la balise <svg>, remplie par bind:this
  let tenue = $state(false);          // le doigt tient-il la première masse ?

  function poser(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    if (aLaMain) {
      // Le doigt prend la première masse, où qu'il se pose dans le tiers gauche du dessin.
      if (doigt.x > LARGEUR / 3) { return; }
      tenue = true;
      dessin.setPointerCapture(evenement.pointerId);     // le dessin garde le doigt même s'il en sort
      bouger(evenement);
      return;
    }
    if (choisissable && auChoisir !== null) {
      // La masse la plus proche du doigt, en regardant seulement de gauche à droite.
      const numero = Math.round((doigt.x - X0) / pasX);
      if (numero >= 1 && numero <= positions.length - 2) { auChoisir(numero); }
    }
  }

  // Le doigt bouge : il déplace la première masse, sans dépasser l'écart permis.
  function bouger(evenement) {
    if (!tenue || auTenir === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    const ecart = sens === "long" ? (doigt.x - X0) / parCmEnLong : (Y0 - doigt.y) / PAR_CM_EN_TRAVERS;
    auTenir(Math.min(ecartMax, Math.max(-ecartMax, ecart)));
  }

  function lever() {
    if (!tenue) { return; }
    tenue = false;
    if (auLacher !== null) { auLacher(); }
  }
</script>

<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:touchable={aLaMain || choisissable}
     role="img" aria-label={description}
     onpointerdown={poser} onpointermove={bouger} onpointerup={lever} onpointercancel={lever}>
  <!-- La ligne de repos, en pointillés. -->
  <line x1={X0} y1={Y0} x2={LARGEUR - 6} y2={Y0} class="repos" />

  <!-- Les repères : un petit drapeau sous la file. Il devient vert quand le sommet est passé. -->
  {#each reperes as repere, rang (repere)}
    <g class="repere" class:passe={sommets[repere] !== undefined}>
      <line x1={X0 + repere * pasX} y1={Y0 + 30} x2={X0 + repere * pasX} y2={HAUTEUR - 22} />
      <polygon points="{X0 + repere * pasX},{Y0 + 30} {X0 + repere * pasX - 5},{Y0 + 40} {X0 + repere * pasX + 5},{Y0 + 40}" />
      <text x={X0 + repere * pasX} y={HAUTEUR - 10}>repère {rang + 1}</text>
    </g>
  {/each}

  <!-- Les ressorts (un trait) puis les masses (des points). -->
  <polyline points={trait} class="ressorts" />
  {#each positions as _, i (i)}
    <circle cx={x(i)} cy={y(i)} r={i === 0 ? RAYON + 1.2 : RAYON} class="masse" class:premiere={i === 0} class:choisie={i === choisie} />
  {/each}

  <!-- La main : un halo autour de la première masse, quand le doigt peut la prendre. -->
  {#if aLaMain}<circle cx={x(0)} cy={y(0)} r="13" class="halo" />{/if}

  <!-- La masse choisie : ses deux voisines entourées, le trait qui les joint, et son milieu. -->
  {#if voisinage !== null}
    <line x1={voisinage.gauche.x} y1={voisinage.gauche.y} x2={voisinage.droite.x} y2={voisinage.droite.y} class="corde-des-voisines" />
    <circle cx={voisinage.gauche.x} cy={voisinage.gauche.y} r="6" class="voisine" />
    <circle cx={voisinage.droite.x} cy={voisinage.droite.y} r="6" class="voisine" />
    <!-- Le milieu : une petite croix. -->
    <path d="M {voisinage.milieu.x - 4} {voisinage.milieu.y} h 8 M {voisinage.milieu.x} {voisinage.milieu.y - 4} v 8" class="milieu" />
  {/if}

  <!-- Les flèches. -->
  {#each fleches as f (f.numero)}
    {#if f.nulle}
      <circle cx={f.x} cy={f.y} r="5.5" class="fleche-nulle" />
    {:else}
      <line x1={f.x} y1={f.y1} x2={f.x} y2={f.y2} class="tige" />
      <polygon points={f.pointe} class="pointe" />
    {/if}
  {/each}

  {#if mur}
    <!-- Le bout de la file : un mur, auquel la dernière masse est fixée. -->
    <rect x={X0 + (positions.length - 1) * pasX} y={Y0 - 34} width="7" height="68" class="mur" />
    <text x={LARGEUR - 6} y={Y0 + 48} class="suite t-mur">mur</text>
  {:else}
    <!-- La file continue au-delà du dessin. -->
    <text x={LARGEUR - 4} y={Y0 - 8} class="suite">…</text>
  {/if}
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; user-select: none; -webkit-user-select: none; }
  /* Seul un dessin que l'on touche retient le doigt ; les autres laissent défiler la page. */
  .dessin.touchable { touch-action: none; }
  .repos { stroke: #d8d3c7; stroke-width: 1; stroke-dasharray: 4 4; }
  .ressorts { fill: none; stroke: var(--fleche-ressort); stroke-width: 1.4; stroke-linejoin: round; }
  .masse { fill: var(--encre); }
  .masse.premiere { fill: var(--repere); }
  .masse.choisie { fill: var(--fleche-somme); }
  .halo { fill: rgba(198, 40, 40, 0.14); stroke: var(--repere); stroke-width: 1; stroke-dasharray: 3 3; pointer-events: none; }

  .repere line { stroke: var(--encre-douce); stroke-width: 1; }
  .repere polygon { fill: var(--encre-douce); }
  .repere text { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
  .repere.passe line { stroke: var(--lue); }
  .repere.passe polygon, .repere.passe text { fill: var(--lue); }

  .corde-des-voisines { stroke: var(--fleche-ecart); stroke-width: 1; stroke-dasharray: 3 2; }
  .voisine { fill: none; stroke: var(--fleche-ecart); stroke-width: 1.5; }
  .milieu { stroke: var(--fleche-ecart); stroke-width: 2; fill: none; }

  .tige { stroke: var(--fleche-somme); stroke-width: 2; pointer-events: none; }
  .pointe { fill: var(--fleche-somme); pointer-events: none; }
  .fleche-nulle { fill: none; stroke: var(--fleche-somme); stroke-width: 1.5; pointer-events: none; }
  .suite { font-size: 14px; text-anchor: end; fill: var(--encre-douce); }
  .mur { fill: var(--encre-douce); }
  .t-mur { font-size: 10px; font-weight: 700; }
</style>
