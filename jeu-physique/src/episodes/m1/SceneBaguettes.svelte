<!--
  ÉPISODE M1 — MANIPULATION, PHASE 5.4 : « L'EXPÉRIENCE INVERSE »
  ===============================================================
  LIGNE-MESURE.md, 3.4, phase 5.4 : « On donne trois longueurs, le joueur construit le
  triangle. Trois baguettes mesurent 5, 12 et 13 : un angle droit apparaît, signalé par
  l'équerre qui s'y pose d'elle-même. Puis 4, 5 et 6 : l'équerre ne se pose pas. »

  Jusqu'ici, le joueur partait d'un angle droit et trouvait une égalité entre trois carrés.
  Ici, il part de trois longueurs et regarde si l'angle droit apparaît : c'est le chemin
  inverse (le mot « réciproque » attend la trouvaille).

  LE GESTE. La plus longue baguette est couchée. Les deux autres sont articulées à ses deux
  bouts. Le joueur fait tourner chacune en tirant son bout libre ; deux arcs en pointillés
  montrent le chemin de chaque bout. Là où les arcs se croisent, les deux bouts se
  rejoignent : le triangle est fermé. Un bouton fait l'assemblage à la place du joueur.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { pointDuDoigt } from "./dessin.js";
  import { rencontreDesBaguettes, angleEntre } from "../../lib/geoplan.js";
  import { JEUX_DE_BAGUETTES, ADMIS_DES_BAGUETTES } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Le dessin (viewBox de 340 sur 250) ----------------------------------------------------
  const LARGEUR = 340;
  const HAUT = 250;
  const GAUCHE = { x: 40, y: 232 };          // le bout gauche de la baguette couchée
  const DROITE = { x: 300, y: 232 };         // son bout droit
  const PRES = 36;                           // à moins de cette distance d'un bout libre, le doigt le saisit
  const COLLE = 16;                          // à moins de cette distance du croisement, le bout s'y colle
  const ANGLE_DE_DEPART = { gauche: 95, droite: 60 };     // l'inclinaison des deux baguettes au départ, en degrés

  // ---- Où en est le joueur -------------------------------------------------------------------
  let numero = $state(0);                    // le jeu de baguettes en cours : 0, puis 1
  // L'inclinaison de chaque baguette, en degrés au-dessus de la baguette couchée.
  let angleGauche = $state(ANGLE_DE_DEPART.gauche);
  let angleDroite = $state(ANGLE_DE_DEPART.droite);
  let tenue = $state(null);                  // la baguette que le doigt fait tourner : "gauche", "droite" ou null
  let dessin = $state(null);                 // la balise <svg>

  let jeu = $derived(JEUX_DE_BAGUETTES[numero]);
  // Une unité de longueur des baguettes, en unités du dessin : la base occupe toute la largeur utile.
  let unite = $derived((DROITE.x - GAUCHE.x) / jeu.base);
  let longueurGauche = $derived(jeu.gauche * unite);
  let longueurDroite = $derived(jeu.droite * unite);

  // Le croisement des deux arcs : le seul endroit où les deux bouts libres se rejoignent.
  let rencontre = $derived(rencontreDesBaguettes(jeu.gauche, jeu.droite, jeu.base));
  let croisement = $derived({ x: GAUCHE.x + rencontre.x * unite, y: GAUCHE.y - rencontre.y * unite });
  // Les inclinaisons qui amènent chaque bout au croisement. Math.atan2 rend un angle à
  // partir d'une hauteur et d'une largeur ; on le change de radians en degrés.
  let cibleGauche = $derived((Math.atan2(rencontre.y, rencontre.x) * 180) / Math.PI);
  let cibleDroite = $derived((Math.atan2(rencontre.y, jeu.base - rencontre.x) * 180) / Math.PI);

  // Où est le bout libre d'une baguette, pour une inclinaison donnée ?
  function bout(cote, angle) {
    const radians = (angle * Math.PI) / 180;
    if (cote === "gauche") {
      return { x: GAUCHE.x + longueurGauche * Math.cos(radians), y: GAUCHE.y - longueurGauche * Math.sin(radians) };
    }
    return { x: DROITE.x - longueurDroite * Math.cos(radians), y: DROITE.y - longueurDroite * Math.sin(radians) };
  }
  let boutGauche = $derived(bout("gauche", angleGauche));
  let boutDroit = $derived(bout("droite", angleDroite));

  // Le triangle est fermé quand les deux baguettes sont à leur inclinaison cible.
  let ferme = $derived(angleGauche === cibleGauche && angleDroite === cibleDroite);

  // L'angle que font les deux baguettes là où elles se rejoignent, et le verdict de l'équerre.
  let angleAuSommet = $derived(angleEntre(jeu.gauche, jeu.droite, jeu.base));
  let droit = $derived(Math.abs(angleAuSommet - 90) < 0.01);
  let dernier = $derived(numero === JEUX_DE_BAGUETTES.length - 1);

  // ---- L'équerre, dessinée au sommet ---------------------------------------------------------
  // « vers » rend le petit déplacement d'une unité qui mène d'un point vers un autre.
  function vers(depart, arrivee) {
    const distance = Math.hypot(arrivee.x - depart.x, arrivee.y - depart.y);
    return { x: (arrivee.x - depart.x) / distance, y: (arrivee.y - depart.y) / distance };
  }
  // L'équerre est un triangle à angle droit posé contre la baguette de gauche. Son second
  // bord part à angle droit ; si la baguette de droite ne le suit pas, on voit un jour.
  let equerre = $derived.by(() => {
    const longDeLaGauche = vers(croisement, GAUCHE);
    const longDeLaDroite = vers(croisement, DROITE);
    // Un quart de tour : (x, y) devient (−y, x) ou (y, −x). On garde celui qui part du côté de la baguette de droite.
    let quart = { x: -longDeLaGauche.y, y: longDeLaGauche.x };
    if (quart.x * longDeLaDroite.x + quart.y * longDeLaDroite.y < 0) { quart = { x: -quart.x, y: -quart.y }; }
    const TAILLE = 44;
    return [
      croisement,
      { x: croisement.x + TAILLE * longDeLaGauche.x, y: croisement.y + TAILLE * longDeLaGauche.y },
      { x: croisement.x + TAILLE * quart.x, y: croisement.y + TAILLE * quart.y }
    ];
  });

  // ---- Les gestes ----------------------------------------------------------------------------
  function poser(evenement) {
    if (ferme) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    const versGauche = Math.hypot(doigt.x - boutGauche.x, doigt.y - boutGauche.y);
    const versDroite = Math.hypot(doigt.x - boutDroit.x, doigt.y - boutDroit.y);
    // Le doigt saisit le bout libre le plus proche, s'il est assez près.
    if (Math.min(versGauche, versDroite) > PRES) { return; }
    tenue = versGauche <= versDroite ? "gauche" : "droite";
    dessin.setPointerCapture(evenement.pointerId);
  }

  function glisser(evenement) {
    if (tenue === null) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    // L'inclinaison que montre le doigt, vue depuis l'articulation de la baguette tenue.
    const hauteur = GAUCHE.y - doigt.y;
    const largeur = tenue === "gauche" ? doigt.x - GAUCHE.x : DROITE.x - doigt.x;
    let angle = (Math.atan2(hauteur, largeur) * 180) / Math.PI;
    angle = Math.min(175, Math.max(5, angle));          // la baguette reste au-dessus de la base
    // Si son bout arrive assez près du croisement, il s'y colle.
    const ici = bout(tenue, angle);
    const colle = Math.hypot(ici.x - croisement.x, ici.y - croisement.y) <= COLLE;
    if (tenue === "gauche") { angleGauche = colle ? cibleGauche : angle; }
    else { angleDroite = colle ? cibleDroite : angle; }
    // Le triangle vient de se fermer : la baguette est lâchée tout de suite. Sans cela, le
    // doigt, qui continue un instant sa course, la décollerait aussitôt.
    if (angleGauche === cibleGauche && angleDroite === cibleDroite) { tenue = null; }
  }

  function lever() { tenue = null; }

  // L'issue de secours : l'application ferme le triangle.
  function assembler() {
    angleGauche = cibleGauche;
    angleDroite = cibleDroite;
  }

  function jeuSuivant() {
    numero = numero + 1;
    angleGauche = ANGLE_DE_DEPART.gauche;
    angleDroite = ANGLE_DE_DEPART.droite;
  }

  // Trace un demi-cercle en pointillés : le chemin du bout libre d'une baguette.
  function arc(centre, rayon) {
    return "M " + (centre.x - rayon) + " " + centre.y + " A " + rayon + " " + rayon + " 0 0 1 " + (centre.x + rayon) + " " + centre.y;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !ferme}
      Trois baguettes mesurent {jeu.gauche}, {jeu.droite} et {jeu.base}. La plus longue est couchée.
      <strong>Fais tourner les deux autres pour que leurs bouts se rejoignent.</strong>
    {:else if droit}
      Le triangle est fermé. <strong>L'équerre se pose dans l'angle : il est droit.</strong>
    {:else}
      Le triangle est fermé. <strong>L'équerre ne se pose pas : l'angle n'est pas droit.</strong>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUT}" class="dessin" role="img"
       aria-label="Trois baguettes de longueurs {jeu.gauche}, {jeu.droite} et {jeu.base}. {ferme ? 'Elles forment un triangle.' : 'Le triangle n\'est pas encore fermé.'}"
       onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>
    <!-- Les chemins des deux bouts libres, tant que le triangle n'est pas fermé. -->
    {#if !ferme}
      <path d={arc(GAUCHE, longueurGauche)} class="chemin" />
      <path d={arc(DROITE, longueurDroite)} class="chemin" />
      <circle cx={croisement.x} cy={croisement.y} r="9" class="croisement" />
    {/if}

    <!-- L'équerre, une fois le triangle fermé : verte si elle se pose, orange sinon. -->
    {#if ferme}
      <polygon points={equerre.map((p) => p.x + "," + p.y).join(" ")} class="equerre" class:refusee={!droit} />
    {/if}

    <!-- Les trois baguettes, et leurs longueurs. -->
    <line x1={GAUCHE.x} y1={GAUCHE.y} x2={DROITE.x} y2={DROITE.y} class="baguette base" />
    <line x1={GAUCHE.x} y1={GAUCHE.y} x2={boutGauche.x} y2={boutGauche.y} class="baguette" />
    <line x1={DROITE.x} y1={DROITE.y} x2={boutDroit.x} y2={boutDroit.y} class="baguette" />
    <text x={(GAUCHE.x + DROITE.x) / 2} y={GAUCHE.y + 16} class="longueur">{jeu.base}</text>
    <text x={(GAUCHE.x + boutGauche.x) / 2 - 12} y={(GAUCHE.y + boutGauche.y) / 2} class="longueur">{jeu.gauche}</text>
    <text x={(DROITE.x + boutDroit.x) / 2 + 12} y={(DROITE.y + boutDroit.y) / 2} class="longueur">{jeu.droite}</text>

    <!-- Les deux articulations, puis les deux bouts libres, avec leur anneau à saisir. -->
    <circle cx={GAUCHE.x} cy={GAUCHE.y} r="5" class="clou" />
    <circle cx={DROITE.x} cy={DROITE.y} r="5" class="clou" />
    {#if !ferme}
      <circle cx={boutGauche.x} cy={boutGauche.y} r="15" class="poignee" />
      <circle cx={boutDroit.x} cy={boutDroit.y} r="15" class="poignee" />
    {/if}
    <circle cx={boutGauche.x} cy={boutGauche.y} r="6" class="bout" class:tenu={tenue === "gauche"} />
    <circle cx={boutDroit.x} cy={boutDroit.y} r="6" class="bout" class:tenu={tenue === "droite"} />
  </svg>

  <div class="ecran-panneau">
    {#if !ferme}
      <p class="ecran-note">Chaque bout suit son arc en pointillés. Les deux arcs se croisent en un seul endroit.</p>
      <!-- Une issue de secours, si le geste ne passe pas. -->
      <button class="bouton-secondaire" onclick={assembler}>Assembler pour moi</button>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-encadre" class:detour={!droit} aria-live="polite">
        {jeu.gauche} × {jeu.gauche} + {jeu.droite} × {jeu.droite} = {jeu.gauche * jeu.gauche + jeu.droite * jeu.droite},
        et {jeu.base} × {jeu.base} = {jeu.base * jeu.base}.
        {#if droit}
          Les deux petits carrés font le grand, et l'angle est droit.
        {:else}
          Les deux petits carrés ne font pas le grand, et l'angle n'est pas droit.
        {/if}
      </p>
      {#if !dernier}
        <button class="bouton-principal" onclick={jeuSuivant}>Essayer d'autres baguettes</button>
      {:else}
        <p class="ecran-encadre">
          Tu savais : « si l'angle est droit, les deux petits carrés font le grand ». Les
          baguettes montrent le chemin inverse : si les deux petits carrés font le grand,
          l'angle est droit.
        </p>
        <Admis phrases={ADMIS_DES_BAGUETTES} />
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; touch-action: none; user-select: none; -webkit-user-select: none; }

  .chemin { fill: none; stroke: #a8a294; stroke-width: 1.5; stroke-dasharray: 3 5; }
  .croisement { fill: none; stroke: var(--action); stroke-width: 2; stroke-dasharray: 4 3; }

  .baguette { stroke: #8a5a2b; stroke-width: 7; stroke-linecap: round; }
  .baguette.base { stroke: #6b3f12; }
  .longueur { font-size: 14px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .clou { fill: var(--encre); }
  .bout { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .bout.tenu { stroke: var(--encre); }
  .poignee { fill: rgba(200, 30, 30, 0.1); stroke: var(--repere); stroke-width: 1.5; stroke-dasharray: 4 4; }

  .equerre { fill: rgba(11, 110, 79, 0.3); stroke: #0b6e4f; stroke-width: 2; stroke-linejoin: round; }
  .equerre.refusee { fill: rgba(217, 119, 6, 0.3); stroke: #d97706; }

  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
