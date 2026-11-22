<!--
  ÉPISODE V1 — ÉTAPE 5 : « LE MOUVEMENT QUI PASSE »
  =================================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 5 : « en 4,2 s, tout le mouvement est passé à
  droite ; en 8,4 s, il est revenu. Une jauge d'énergie à trois parts garde la même
  longueur : 0,90 mJ. »

  Le joueur écarte la masse de gauche de 2 cm et la lâche. Trois vues sont liées :
    - les deux masses, qui bougent ;
    - la jauge à trois parts, en haut : sa frontière glisse d'un bout à l'autre ;
    - le graphique, en bas : l'énergie de chaque masse au cours du temps.
  Quand l'animation est finie, le joueur lit sur le graphique l'instant où tout est passé à
  droite. Son pari lui est alors rappelé.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt tire la masse, et rien
  au-dessus du dessin ne change de hauteur.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import JaugeTrois from "./JaugeTrois.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import {
    MONTAGE, ECART_DU_LACHER, DUREE_DE_L_ECHANGE, DUREE_DU_PASSAGE, DUREE_DU_RETOUR,
    QUESTION_DU_PASSAGE, RAPPEL_DU_PARI, ADMIS_DE_L_ECHANGE,
    calerLEcart, situationALInstant, creerDureeDuPassage, creerEnergieTotale
  } from "./donnees.js";

  // carnet : ce que le joueur a noté jusqu'ici (son pari). auContinuer : étape suivante.
  let { carnet, auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // "main" : le doigt écarte la masse ; "marche" : l'animation tourne ; "fini" : elle est finie.
  let phase = $state("main");
  let ecart = $state(0);                  // l'écart donné à la masse de gauche, en centimètres
  let trouve = $state(false);             // le joueur a-t-il lu le bon instant sur le graphique ?

  // Le lâcher de cette scène : toujours la masse de gauche à 2 cm, celle de droite au repos.
  const DEPART = { gauche: ECART_DU_LACHER, droite: 0 };

  // Le temps de l'expérience : zéro tant que le doigt tient la masse.
  let temps = $derived(phase === "main" ? 0 : horloge.etat.temps);
  // Où en est le montage à cet instant (écarts en centimètres, énergies en millijoules).
  let situation = $derived(
    phase === "main"
      ? situationALInstant(0, { gauche: ecart, droite: 0 }, MONTAGE)
      : situationALInstant(temps, DEPART, MONTAGE)
  );

  // ---- Le graphique : l'énergie de chaque masse au cours du temps ------------------------
  // On calcule une fois pour toutes un point tous les 3 centièmes de seconde ; à chaque
  // image, on ne dessine que les points déjà atteints par l'horloge.
  const PAS_DU_GRAPHIQUE = 0.03;
  const POINTS = [];
  for (let t = 0; t <= DUREE_DE_L_ECHANGE + 1e-9; t += PAS_DU_GRAPHIQUE) {
    const s = situationALInstant(t, DEPART, MONTAGE);
    POINTS.push({ t: t, gauche: s.energies.gauche, droite: s.energies.droite });
  }
  // Les mesures du dessin, en points.
  const LARGEUR = 340;
  const HAUTEUR = 124;
  const X0 = 34;                         // l'abscisse du temps zéro
  const Y0 = 100;                        // l'ordonnée de l'énergie nulle
  const PAR_SECONDE = (LARGEUR - X0 - 10) / DUREE_DE_L_ECHANGE;
  const ENERGIE_MAX = 0.9;               // le haut du graphique, en millijoules : l'énergie totale
  const PAR_MILLIJOULE = (Y0 - 12) / ENERGIE_MAX;
  function x(t) { return X0 + t * PAR_SECONDE; }
  function y(energie) { return Y0 - energie * PAR_MILLIJOULE; }

  // Les deux courbes, jusqu'à l'instant de l'horloge. "filter" garde les points déjà atteints ;
  // "map" change chaque point en texte "x,y" ; "join" les met bout à bout.
  let courbeGauche = $derived(POINTS.filter((p) => p.t <= temps).map((p) => x(p.t) + "," + y(p.gauche)).join(" "));
  let courbeDroite = $derived(POINTS.filter((p) => p.t <= temps).map((p) => x(p.t) + "," + y(p.droite)).join(" "));

  // Les valeurs affichées à la fin, avec leur origine.
  const dureeDuPassage = creerDureeDuPassage(DUREE_DU_PASSAGE);
  const energieTotale = creerEnergieTotale(situationALInstant(0, DEPART, MONTAGE).energies.total);

  // Le doigt tire la masse de gauche.
  function tirer(cote, centimetres) {
    if (phase !== "main") { return; }
    ecart = calerLEcart(centimetres);
  }

  // Le doigt se lève : l'expérience part si la masse est bien au trait de 2 cm.
  function lacher() {
    if (phase !== "main") { return; }
    if (ecart !== ECART_DU_LACHER) { ecart = 0; return; }
    partir();
  }

  function partir() {
    phase = "marche";
    horloge.demarrer({ jusqua: DUREE_DE_L_ECHANGE, auBout: () => { phase = "fini"; } });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    La barre du haut montre où est l'énergie : dans la masse de gauche, dans le petit
    ressort, ou dans la masse de droite.
    <strong>Écarte la masse de gauche jusqu'au trait de 2 cm, vers la droite, et lâche-la.</strong>
  </div>

  <JaugeTrois gauche={situation.energies.gauche} lien={situation.energies.lien} droite={situation.energies.droite}
              avecNombres={phase === "fini"} />
  <Chronometre temps={temps} allersRetours={null} enMarche={phase === "marche"} />

  <DeuxMasses gauche={situation.gauche} droite={situation.droite}
              tirables={phase === "main" ? ["gauche"] : []} auTirer={tirer} auLacher={lacher}
              description="Les deux masses reliées par le petit ressort. La masse de gauche peut être écartée." />

  <!-- Le graphique des énergies. Il se trace pendant l'expérience. -->
  <svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="graphique" role="img"
       aria-label="Graphique : l'énergie de la masse de gauche et celle de la masse de droite, au cours du temps.">
    <!-- Les deux axes. -->
    <line x1={X0} y1={Y0} x2={LARGEUR - 6} y2={Y0} class="axe" />
    <line x1={X0} y1={Y0} x2={X0} y2="8" class="axe" />
    <!-- Les graduations du temps : une toutes les deux secondes. -->
    {#each [0, 2, 4, 6, 8] as seconde (seconde)}
      <line x1={x(seconde)} y1={Y0} x2={x(seconde)} y2={Y0 + 4} class="axe" />
      <text x={x(seconde)} y={Y0 + 14} class="t-axe milieu">{seconde} s</text>
    {/each}
    <!-- Le haut du graphique : l'énergie totale. -->
    <line x1={X0} y1={y(ENERGIE_MAX)} x2={LARGEUR - 6} y2={y(ENERGIE_MAX)} class="total" />
    <text x={X0 - 4} y={y(ENERGIE_MAX) + 3} class="t-axe fin">0,9</text>
    <text x={X0 - 4} y={Y0 + 3} class="t-axe fin">0</text>
    <text x="4" y={Y0 - 46} class="t-axe debut">mJ</text>
    <!-- Les deux courbes. -->
    <polyline points={courbeGauche} class="courbe gauche" />
    <polyline points={courbeDroite} class="courbe droite" />
    <!-- Les deux instants remarquables : ils n'apparaissent qu'une fois dépassés. -->
    {#if temps >= DUREE_DU_PASSAGE}
      <line x1={x(DUREE_DU_PASSAGE)} y1="8" x2={x(DUREE_DU_PASSAGE)} y2={Y0} class="instant" />
      <text x={x(DUREE_DU_PASSAGE)} y={HAUTEUR - 1} class="t-instant">4,2 s</text>
    {/if}
    {#if temps >= DUREE_DU_RETOUR}
      <line x1={x(DUREE_DU_RETOUR)} y1="8" x2={x(DUREE_DU_RETOUR)} y2={Y0} class="instant" />
      <text x={x(DUREE_DU_RETOUR)} y={HAUTEUR - 1} class="t-instant">8,4 s</text>
    {/if}
  </svg>
  <p class="legende"><span class="pastille gauche"></span> énergie de la masse de gauche <span class="pastille droite"></span> énergie de la masse de droite</p>

  <div class="ecran-panneau">
    {#if phase !== "fini"}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if phase === "main"}
          La masse part quand tu la lâches au trait de 2 cm.
        {:else}
          Regarde la barre du haut, et les deux courbes qui se tracent.
        {/if}
      </p>
    {:else}
      <p class="ecran-note">La barre a gardé la même longueur du début à la fin : l'énergie a changé de place, elle n'a pas changé de total.</p>
      <Question question={QUESTION_DU_PASSAGE} auJuste={() => { trouve = true; }} />
      {#if trouve}
        <div class="valeurs">
          <ValeurAffichee valeur={dureeDuPassage} />
          <ValeurAffichee valeur={energieTotale} />
        </div>
        <!-- Le rappel du pari : la phrase dépend de la réponse notée dans le carnet. -->
        <p class="ecran-encadre">{RAPPEL_DU_PARI[carnet.pari.id]}</p>
        <Admis phrases={ADMIS_DE_L_ECHANGE} />
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
      <button class="bouton-secondaire" onclick={partir}>Revoir l'expérience</button>
    {/if}
  </div>
</div>

<style>
  .graphique { display: block; width: 100%; height: auto; margin-top: 6px; background: #ffffff; border-radius: 12px; }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .total { stroke: var(--trait); stroke-width: 1; stroke-dasharray: 4 4; }
  .t-axe { font-size: 9px; fill: var(--encre-douce); }
  .t-axe.milieu { text-anchor: middle; }
  .t-axe.fin { text-anchor: end; }
  .t-axe.debut { text-anchor: start; }
  .courbe { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .courbe.gauche { stroke: var(--fleche-vitesse); }
  .courbe.droite { stroke: var(--fleche-somme); }
  .instant { stroke: var(--repere); stroke-width: 1; stroke-dasharray: 3 3; }
  .t-instant { font-size: 9px; font-weight: 700; text-anchor: middle; fill: var(--repere); }
  .legende { margin: 4px 0 0 0; font-size: 12px; text-align: center; color: var(--encre-douce); }
  .pastille { display: inline-block; width: 10px; height: 10px; border-radius: 50%; vertical-align: -1px; }
  .pastille.gauche { background: var(--fleche-vitesse); }
  .pastille.droite { background: var(--fleche-somme); margin-left: 8px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .constat { min-height: 1.5em; }
</style>
