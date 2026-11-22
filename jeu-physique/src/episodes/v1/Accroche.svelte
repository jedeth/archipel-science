<!--
  ÉPISODE V1 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 1 : « La Haye, février 1665. Christiaan Huygens,
  légèrement souffrant, garde la chambre. Deux de ses horloges pendent côte à côte. Il
  dérange leurs balanciers ; une demi-heure plus tard, ils battent de nouveau ensemble.
  Geste d'accroche : le joueur écarte une masse, et voit l'autre se mettre en mouvement. »

  Le joueur écarte la masse de gauche et la lâche. La masse de droite, qu'il n'a pas
  touchée, se met à bouger. L'animation s'arrête vite (1,6 s) : la suite est l'objet du pari.
  Puis il donne un premier avis sur la question de Huygens, qui n'est pas jugé : la réponse
  est sur la carte souvenir.

  PRÉCAUTION : pendant que le doigt tire la masse, rien ne change de hauteur au-dessus du dessin.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { LIEU, DATE } from "./histoire.js";
  import { MONTAGE, DUREE_DE_L_ACCROCHE, REPONSES_DE_L_ACCROCHE, ADMIS_DE_L_ACCROCHE, calerLEcart, situationALInstant } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // L'horloge fait avancer le temps de l'animation. onDestroy : on l'arrête quand l'écran disparaît.
  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // Les étapes de l'écran : "main" (le doigt écarte la masse), "marche" (l'animation
  // tourne), "vu" (elle est finie).
  let phase = $state("main");
  let ecart = $state(0);                 // l'écart donné à la masse de gauche, en centimètres
  let avis = $state(null);               // le premier avis du joueur sur la question, ou null

  // Où dessiner les masses : pendant que le doigt tient la masse, là où il l'a mise ;
  // ensuite, là où le calcul les place à l'instant de l'horloge.
  let situation = $derived(
    phase === "main"
      ? { gauche: ecart, droite: 0 }
      : situationALInstant(horloge.etat.temps, { gauche: ecart, droite: 0 }, MONTAGE)
  );

  // Le doigt tire la masse de gauche.
  function tirer(cote, centimetres) {
    if (phase !== "main") { return; }
    ecart = calerLEcart(centimetres);
  }

  // Le doigt se lève. Si la masse est assez écartée (1 cm au moins), l'animation part ;
  // sinon, la masse revient au repos et le joueur recommence.
  function lacher() {
    if (phase !== "main") { return; }
    if (Math.abs(ecart) < 1) { ecart = 0; return; }
    phase = "marche";
    horloge.demarrer({ jusqua: DUREE_DE_L_ACCROCHE, auBout: () => { phase = "vu"; } });
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Christiaan Huygens, souffrant, garde la chambre. Il regarde deux horloges à pendule,
    suspendues côte à côte. Il dérange leurs balanciers. Une demi-heure plus tard, ils
    battent de nouveau ensemble : quand l'un va à gauche, l'autre va à droite. Aucune
    horloge ne touche l'autre.
  </p>
  <p>
    Voici deux masses que tu connais, chacune au bout de son ressort. Un petit ressort,
    très souple, les relie.
  </p>

  <!-- tirables : seulement pendant que le doigt a la main. -->
  <DeuxMasses gauche={situation.gauche} droite={situation.droite}
              tirables={phase === "main" ? ["gauche"] : []} auTirer={tirer} auLacher={lacher}
              description="Deux masses sur une table. Chacune tient à un mur par un ressort ; un petit ressort les relie. La masse de gauche peut être écartée." />
  <!-- min-height : la phrase change ; on lui réserve sa place pour que rien ne saute. -->
  <p class="ecran-note constat" aria-live="polite">
    {#if phase === "main"}
      Écarte la masse de gauche, puis lâche-la.
    {:else if phase === "marche"}
      Regarde la masse de droite…
    {:else}
      Arrêt sur image. Tu n'as pas touché la masse de droite, et elle bouge.
    {/if}
  </p>

  {#if phase === "vu"}
    <p>
      Huygens appelle cela une « sympathie » entre ses horloges, et il en cherche la cause.
    </p>
    <p class="question">Qu'est-ce qui porte le mouvement d'une horloge à l'autre ?</p>
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
      {#if avis !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          Ton avis est noté. Huygens a donné deux réponses, à quelques jours d'écart : elles
          sont sur la carte, à la fin de l'épisode. D'abord, il faut comprendre ce que font
          tes deux masses.
        </p>
        <Admis phrases={ADMIS_DE_L_ACCROCHE} />
        <button class="bouton-principal" onclick={auContinuer}>Regarder le montage</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .constat { min-height: 1.5em; }
</style>
