<!--
  ÉPISODE V2 — ÉTAPE 6 : « FLÈCHES » (LA RÈGLE DES VOISINS)
  =========================================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 6 : « le temps arrêté, le joueur touche une masse
  et voit sa flèche. Elle pointe vers le milieu de ses deux voisines, et elle est d'autant
  plus longue que la masse en est loin. Une masse alignée avec ses voisines, même sur une
  pente, n'a pas de flèche : seul le pli compte. »

  La bosse est figée, trois secondes après le départ du poussoir. Le joueur touche des
  masses : pour chacune, le dessin entoure ses deux voisines, marque leur milieu d'une croix,
  et trace la flèche de la force. Après trois masses, il peut voir toutes les flèches à la
  fois, puis répondre à trois questions.

  C'est ici que le joueur rencontre LA loi de la file. L'équation des ondes reste une porte
  fermée : la règle des voisins en tient lieu.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Question from "../../composants/Question.svelte";
  import File from "./File.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { milieuDesVoisines } from "../../lib/file.js";
  import {
    MASSES_A_TOUCHER, POINTS_PAR_MILLINEWTON, QUESTIONS_DES_FLECHES, ADMIS_DES_FLECHES,
    bosseALArret, forceEnMillinewtons, phraseDeLaMasse
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // La bosse figée : les écarts des masses visibles, en centimètres. Calculée une seule fois.
  const POSITIONS = bosseALArret();

  let choisie = $state(null);            // le numéro de la masse touchée, ou null
  // Les masses déjà touchées. $state.raw : on remplace la liste entière à chaque ajout.
  let touchees = $state.raw([]);
  let toutes = $state(false);            // montre-t-on toutes les flèches à la fois ?
  let numero = $state(0);                // le numéro de la question en cours
  let trouve = $state(false);            // la question en cours est-elle résolue ?

  let assezTouche = $derived(touchees.length >= MASSES_A_TOUCHER);
  let question = $derived(QUESTIONS_DES_FLECHES[numero]);
  let derniere = $derived(numero === QUESTIONS_DES_FLECHES.length - 1);

  // Les forces à dessiner : celle de la masse choisie seulement, ou toutes.
  // "map" fabrique une liste de même longueur que les masses ; null veut dire « pas de flèche ».
  let forces = $derived(POSITIONS.map((_, i) => {
    // La première masse (tenue par le poussoir) et la dernière visible n'ont pas de flèche.
    if (i === 0 || i === POSITIONS.length - 1) { return null; }
    if (toutes || i === choisie) { return forceEnMillinewtons(POSITIONS, i); }
    return null;
  }));

  // Le joueur touche une masse.
  function choisir(i) {
    choisie = i;
    // includes : la liste contient-elle déjà ce numéro ? Sinon on l'ajoute.
    if (!touchees.includes(i)) { touchees = [...touchees, i]; }
  }

  function suivante() {
    if (derniere) { auContinuer(); return; }
    numero = numero + 1;
    trouve = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le temps est arrêté : la bosse est figée au milieu de la file. Chaque masse est
    tirée par ses deux ressorts.
    <strong>Touche une masse pour voir sa flèche. Essaie devant la bosse, au sommet, et derrière.</strong>
  </div>

  <File positions={POSITIONS} choisissable={!toutes} choisie={toutes ? null : choisie} auChoisir={choisir}
        forces={forces} pointsParUnite={POINTS_PAR_MILLINEWTON} cerclesNuls={!toutes}
        description="La file figée, avec une bosse au milieu. Toucher une masse montre la flèche de la force qu'elle subit." />

  <div class="ecran-panneau">
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <div class="ecran-note lecture" aria-live="polite">
      {#if toutes}
        Toutes les flèches à la fois : elles montent au pied de la bosse, elles descendent à son sommet.
      {:else if choisie === null}
        Aucune masse n'est choisie.
      {:else}
        <!-- {@const} : un nombre calculé une fois, pour s'en servir dans les lignes suivantes. -->
        {@const force = forceEnMillinewtons(POSITIONS, choisie)}
        <p>
          Les deux voisines (entourées) sont à {formaterNombre(POSITIONS[choisie - 1], 2)} cm et
          {formaterNombre(POSITIONS[choisie + 1], 2)} cm. Leur milieu (la croix) est à
          {formaterNombre(milieuDesVoisines(POSITIONS, choisie), 2)} cm ; la masse est à
          {formaterNombre(POSITIONS[choisie], 2)} cm.
        </p>
        <p><strong>{phraseDeLaMasse(POSITIONS, choisie)}</strong> Sa force : {formaterNombre(Math.abs(force), 1)} millinewton.</p>
      {/if}
    </div>

    {#if !assezTouche}
      <p class="ecran-note">Masses touchées : {touchees.length} sur {MASSES_A_TOUCHER}.</p>
    {:else if !toutes}
      <p class="ecran-encadre">
        Voilà la règle de la file, la seule : <strong>chaque masse est tirée vers le milieu
        de ses deux voisines</strong>, d'autant plus fort qu'elle en est loin.
      </p>
      <button class="bouton-principal" onclick={() => { toutes = true; }}>Montrer toutes les flèches</button>
    {:else}
      <!-- {#key numero} : à chaque nouvelle question, le composant est refait à neuf. -->
      {#key numero}
        <Question {question} enColonne auJuste={() => { trouve = true; }} />
      {/key}
      {#if trouve}
        {#if derniere}
          <p class="ecran-encadre">
            La bosse se construit devant et s'efface derrière : elle avance. Aucune masse
            n'avance avec elle ; chacune monte, puis redescend à sa place.
          </p>
          <Admis phrases={ADMIS_DES_FLECHES} />
        {/if}
        <button class="bouton-principal" onclick={suivante}>{derniere ? "Chercher la formule" : "Question suivante"}</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  /* min-height : le texte change à chaque masse touchée ; on lui réserve sa place. */
  .lecture { min-height: 7em; text-align: left; }
  .lecture p { margin: 0 0 4px 0; }
</style>
