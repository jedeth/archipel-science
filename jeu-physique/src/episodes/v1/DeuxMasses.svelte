<!--
  ÉPISODE V1 — LE DESSIN DES DEUX MASSES
  ======================================
  Le montage de l'épisode, vu de dessus : deux murs, deux grands ressorts, deux masses, et
  entre elles le petit ressort.

      mur |~~~~~[ gauche ]~ ~ ~[ droite ]~~~~~| mur

  Ce composant ne calcule rien : il dessine les masses là où on lui dit, et il prévient son
  parent quand le doigt tire une masse. Toutes les scènes de l'épisode s'en servent.

  PRÉCAUTIONS (leçons des épisodes M) :
    - « touch-action: none » : le doigt qui tire une masse ne fait pas défiler la page ;
    - « user-select: none »  : une souris qui glisse sur le dessin n'y sélectionne pas de
      texte (sinon le navigateur interrompt le geste suivant).
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { POINTS_PAR_NEWTON } from "./donnees.js";

  let {
    gauche = 0,             // l'écart de la masse de gauche, en centimètres (positif vers la droite)
    droite = 0,             // l'écart de la masse de droite, en centimètres
    avecLien = true,        // le petit ressort est-il accroché ?
    tirables = [],          // les masses que le doigt peut tirer : [], ["gauche"] ou ["gauche", "droite"]
    auTirer = null,         // appelée pendant le geste : auTirer("gauche", écart en centimètres)
    auLacher = null,        // appelée quand le doigt se lève : auLacher("gauche")
    forces = null,          // null, ou les forces à dessiner, en newtons (voir forces() dans couplage.js)
    flechesDuLien = true,   // dessiner les flèches du petit ressort ? (false : le joueur doit d'abord les deviner)
    avecSomme = false,      // dessiner aussi la somme des deux forces sur chaque masse ?
    description = "Deux masses sur une table, reliées par des ressorts."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 128;
  const PAR_CM = 12;               // un centimètre de la table vaut 12 points du dessin
  const MUR_GAUCHE = 12;           // la face du mur de gauche
  const MUR_DROIT = 328;           // la face du mur de droite
  const REPOS_GAUCHE = 115;        // le centre de la masse de gauche, au repos
  const REPOS_DROITE = 225;        // le centre de la masse de droite, au repos
  const COTE = 30;                 // le côté d'une masse (un carré)
  const Y_TABLE = 104;             // la hauteur de la table
  const Y_CENTRE = Y_TABLE - COTE / 2;      // la hauteur du centre des masses, et des ressorts

  // Le centre de chaque masse, là où elle est maintenant.
  let xGauche = $derived(REPOS_GAUCHE + gauche * PAR_CM);
  let xDroite = $derived(REPOS_DROITE + droite * PAR_CM);

  // Dessine un ressort : une ligne brisée entre deux abscisses.
  //   spires     : le nombre de zigzags ;
  //   demiHauteur: de combien la ligne s'écarte de l'axe, en points.
  // Rend la liste des points, au format attendu par <polyline> : "x,y x,y …".
  function ressort(x1, x2, spires, demiHauteur) {
    const BOUT = 5;                                   // un petit bout droit à chaque extrémité
    const points = [x1 + "," + Y_CENTRE, (x1 + BOUT) + "," + Y_CENTRE];
    const pas = (x2 - x1 - 2 * BOUT) / (2 * spires);  // la largeur d'un demi-zigzag
    for (let numero = 0; numero < 2 * spires; numero += 1) {
      const x = x1 + BOUT + (numero + 0.5) * pas;
      // Un point en haut, un point en bas, et ainsi de suite.
      const y = Y_CENTRE + (numero % 2 === 0 ? -demiHauteur : demiHauteur);
      points.push(x + "," + y);
    }
    points.push((x2 - BOUT) + "," + Y_CENTRE, x2 + "," + Y_CENTRE);
    return points.join(" ");
  }

  // Les trois ressorts, recalculés dès qu'une masse bouge.
  let ressortGauche = $derived(ressort(MUR_GAUCHE, xGauche - COTE / 2, 7, 7));
  let ressortDuMilieu = $derived(ressort(xGauche + COTE / 2, xDroite - COTE / 2, 5, 4));
  let ressortDroit = $derived(ressort(xDroite + COTE / 2, MUR_DROIT, 7, 7));

  // ---- Les flèches des forces ------------------------------------------------------------
  // Une flèche horizontale : elle part du centre d'une masse, à une hauteur donnée.
  //   newtons : la force, positive vers la droite.
  // Rend { nulle, x1, x2, pointe } : les deux bouts du trait, et les trois coins de la pointe.
  function fleche(xDepart, y, newtons) {
    const longueur = newtons * POINTS_PAR_NEWTON;
    // Une force nulle n'a ni sens ni longueur : on la dessinera par un petit cercle vide.
    if (Math.abs(longueur) < 1.5) { return { nulle: true, x: xDepart, y: y }; }
    const sens = longueur > 0 ? 1 : -1;
    const bout = xDepart + longueur;
    const POINTE = 7;                                  // la longueur du triangle au bout
    return {
      nulle: false, y: y,
      x1: xDepart, x2: bout - sens * POINTE,           // le trait s'arrête où commence la pointe
      pointe: bout + "," + y + " " + (bout - sens * POINTE) + "," + (y - 4) + " " + (bout - sens * POINTE) + "," + (y + 4)
    };
  }

  // Les flèches à dessiner, avec leur sorte (qui choisit la couleur). Vide si « forces » est null.
  let fleches = $derived.by(() => {
    if (forces === null) { return []; }
    const liste = [
      { cle: "rg", sorte: "ressort", ...fleche(xGauche, Y_CENTRE - 26, forces.ressortGauche) },
      { cle: "rd", sorte: "ressort", ...fleche(xDroite, Y_CENTRE - 26, forces.ressortDroite) }
    ];
    if (avecLien && flechesDuLien) {
      liste.push({ cle: "lg", sorte: "lien", ...fleche(xGauche, Y_CENTRE - 38, forces.lienGauche) });
      liste.push({ cle: "ld", sorte: "lien", ...fleche(xDroite, Y_CENTRE - 38, forces.lienDroite) });
    }
    if (avecSomme) {
      liste.push({ cle: "sg", sorte: "somme", ...fleche(xGauche, Y_CENTRE - 52, forces.ressortGauche + forces.lienGauche) });
      liste.push({ cle: "sd", sorte: "somme", ...fleche(xDroite, Y_CENTRE - 52, forces.ressortDroite + forces.lienDroite) });
    }
    return liste;
  });

  // ---- Le doigt ---------------------------------------------------------------------------
  let dessin = $state(null);          // la balise <svg>, remplie par bind:this
  let tenue = $state(null);           // la masse que le doigt tient : "gauche", "droite" ou null

  // Le doigt se pose : quelle masse tirable est la plus proche ?
  function poser(evenement) {
    if (tirables.length === 0) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    const distanceGauche = Math.abs(doigt.x - xGauche);
    const distanceDroite = Math.abs(doigt.x - xDroite);
    let cote = distanceGauche <= distanceDroite ? "gauche" : "droite";
    // Si la plus proche n'est pas tirable, on prend l'autre.
    if (!tirables.includes(cote)) { cote = cote === "gauche" ? "droite" : "gauche"; }
    if (!tirables.includes(cote)) { return; }
    tenue = cote;
    dessin.setPointerCapture(evenement.pointerId);     // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }

  // Le doigt bouge : on dit au parent où il voudrait mettre la masse. C'est le parent qui
  // décide (il pose la masse par demi-centimètres, et l'arrête aux bornes).
  function bouger(evenement) {
    if (tenue === null || auTirer === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    const repos = tenue === "gauche" ? REPOS_GAUCHE : REPOS_DROITE;
    auTirer(tenue, (doigt.x - repos) / PAR_CM);
  }

  function lacher() {
    if (tenue === null) { return; }
    const cote = tenue;
    tenue = null;
    if (auLacher !== null) { auLacher(cote); }
  }

  // Les graduations sous chaque masse : un trait par centimètre, de −2 à +2.
  const GRADUATIONS = [-2, -1, 0, 1, 2];
</script>

<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:tirable={tirables.length > 0}
     role="img" aria-label={description}
     onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
  <!-- La table et les deux murs. -->
  <line x1="0" y1={Y_TABLE} x2={LARGEUR} y2={Y_TABLE} class="table" />
  <rect x="0" y={Y_TABLE - 48} width={MUR_GAUCHE} height="48" class="mur" />
  <rect x={MUR_DROIT} y={Y_TABLE - 48} width={LARGEUR - MUR_DROIT} height="48" class="mur" />

  <!-- Les graduations : la place de repos de chaque masse, et un trait par centimètre. -->
  {#each [REPOS_GAUCHE, REPOS_DROITE] as repos (repos)}
    {#each GRADUATIONS as cm (cm)}
      <line x1={repos + cm * PAR_CM} y1={Y_TABLE + 2} x2={repos + cm * PAR_CM} y2={Y_TABLE + (cm === 0 ? 10 : 6)} class="graduation" />
    {/each}
    <text x={repos} y={Y_TABLE + 20} class="t-graduation">repos</text>
    <text x={repos + 2 * PAR_CM} y={Y_TABLE + 16} class="t-graduation">2 cm</text>
  {/each}

  <!-- Les ressorts. Le petit ressort n'est dessiné que s'il est accroché. -->
  <polyline points={ressortGauche} class="ressort" />
  <polyline points={ressortDroit} class="ressort" />
  {#if avecLien}<polyline points={ressortDuMilieu} class="lien" />{/if}

  <!-- Les deux masses. Un halo rouge entoure celles que le doigt peut tirer. -->
  {#if tirables.includes("gauche")}<rect x={xGauche - COTE / 2 - 5} y={Y_TABLE - COTE - 5} width={COTE + 10} height={COTE + 5} rx="6" class="halo" />{/if}
  {#if tirables.includes("droite")}<rect x={xDroite - COTE / 2 - 5} y={Y_TABLE - COTE - 5} width={COTE + 10} height={COTE + 5} rx="6" class="halo" />{/if}
  <rect x={xGauche - COTE / 2} y={Y_TABLE - COTE} width={COTE} height={COTE} rx="3" class="masse" />
  <rect x={xDroite - COTE / 2} y={Y_TABLE - COTE} width={COTE} height={COTE} rx="3" class="masse" />

  <!-- Les flèches des forces, s'il y en a. -->
  {#each fleches as f (f.cle)}
    {#if f.nulle}
      <circle cx={f.x} cy={f.y} r="3.5" class="nulle {f.sorte}" />
    {:else}
      <line x1={f.x1} y1={f.y} x2={f.x2} y2={f.y} class="trait-fleche {f.sorte}" />
      <polygon points={f.pointe} class="pointe {f.sorte}" />
    {/if}
  {/each}
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; user-select: none; -webkit-user-select: none; }
  /* Seul un dessin dont on peut tirer une masse retient le doigt ; les autres laissent défiler la page. */
  .dessin.tirable { touch-action: none; }
  .table { stroke: var(--encre); stroke-width: 2; }
  .mur { fill: #b8b2a4; }
  .graduation { stroke: var(--encre-douce); stroke-width: 1; }
  .t-graduation { font-size: 8px; text-anchor: middle; fill: var(--encre-douce); }
  .ressort { fill: none; stroke: var(--fleche-ressort); stroke-width: 2; stroke-linejoin: round; }
  .lien { fill: none; stroke: var(--fleche-ecart); stroke-width: 1.5; stroke-linejoin: round; }
  .masse { fill: var(--encre); }
  .halo { fill: rgba(198, 40, 40, 0.14); stroke: var(--repere); stroke-width: 1; stroke-dasharray: 3 3; }

  .trait-fleche { stroke-width: 2.5; }
  .trait-fleche.ressort { stroke: var(--fleche-ressort); }
  .trait-fleche.lien { stroke: var(--fleche-ecart); }
  .trait-fleche.somme { stroke: var(--fleche-somme); }
  .pointe.ressort { fill: var(--fleche-ressort); }
  .pointe.lien { fill: var(--fleche-ecart); }
  .pointe.somme { fill: var(--fleche-somme); }
  .nulle { fill: #ffffff; stroke-width: 1.5; }
  .nulle.ressort { stroke: var(--fleche-ressort); }
  .nulle.lien { stroke: var(--fleche-ecart); }
  .nulle.somme { stroke: var(--fleche-somme); }
</style>
