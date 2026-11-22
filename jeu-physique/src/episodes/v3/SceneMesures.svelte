<!--
  ÉPISODE V3 — ÉTAPE 5 : « MESURES »
  ==================================
  LIGNE-ONDES.md, 6, V3 : les lois de Mersenne. La cadence d'une corde suit la racine du
  poids qui la tend, et l'inverse de sa longueur.

      10 N, 1 m    →  50 Hz
      20 N, 1 m    →  70,7 Hz      doubler le poids ne double pas la cadence
      40 N, 1 m    →  100 Hz       il faut le quadrupler
      10 N, 0,5 m  →  100 Hz       ou bien raccourcir la corde de moitié

  Le joueur règle deux choses (le poids, le chevalet), touche « Pincer », et le compteur
  remplit une ligne du tableau. La première ligne vient du dispositif. Dès que la ligne des
  40 N est remplie, le pari est rappelé.

  PRÉCAUTION : les réglages sont grisés pendant que la corde vibre.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import CordePincee from "./CordePincee.svelte";
  import {
    TENSION, TENSIONS, LONGUEUR, LONGUEUR_COURTE, PINCEMENT_FORT,
    MESURES_A_FAIRE, QUESTION_DU_CARRE, RAPPEL_DU_PARI, ADMIS_DES_MESURES,
    mesureCorrespondante, frequenceDeLaCorde, creerFrequence
  } from "./donnees.js";

  // carnet : ce que le joueur a noté (son pari).
  let { carnet, auContinuer } = $props();

  let corde = $state(null);                 // le composant CordePincee, rempli par bind:this
  let vibre = $state(false);                // la corde est-elle en train de vibrer ?

  // ---- Les deux réglages ---------------------------------------------------------------------
  let tension = $state(TENSION);            // le poids : 10, 20 ou 40 N
  let longueur = $state(LONGUEUR);          // la longueur qui vibre : 1 m, ou 0,5 m avec le chevalet

  // ---- Le tableau ------------------------------------------------------------------------------
  // Les cadences lues : un objet dont les clés sont les noms des lignes ("base", "double"…).
  // La première ligne est déjà remplie : c'est la mesure faite au dispositif.
  let cadences = $state.raw({ base: creerFrequence(frequenceDeLaCorde(TENSION, LONGUEUR)) });
  // La dernière cadence lue au compteur (une valeur), ou null. Elle est affichée même si
  // les réglages ne correspondent à aucune ligne du tableau.
  let derniere = $state.raw(null);
  // Toutes les lignes sont-elles remplies ? "every" : la condition est-elle vraie pour toutes ?
  let tableauComplet = $derived(MESURES_A_FAIRE.every((mesure) => cadences[mesure.id] !== undefined));
  let compris = $state(false);              // la question du carré caché est-elle résolue ?

  function pincer() {
    vibre = true;
    derniere = null;
    corde.pincer(PINCEMENT_FORT);
  }

  // La corde a fini de vibrer : le compteur donne sa cadence.
  function finDuPincement() {
    vibre = false;
    derniere = creerFrequence(frequenceDeLaCorde(tension, longueur));
    const ligne = mesureCorrespondante(tension, longueur);
    if (ligne !== null) {
      // « ...cadences » recopie les lignes déjà remplies ; [ligne.id] ajoute la nouvelle.
      cadences = { ...cadences, [ligne.id]: derniere };
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Tu peux changer le poids, et poser un chevalet au milieu de la corde. Chaque
    pincement remplit une ligne du tableau.
    <strong>Remplis les quatre lignes : règle, puis touche « Pincer ».</strong>
  </div>

  <CordePincee bind:this={corde} {tension} {longueur} auBout={finDuPincement} />

  <div class="ecran-panneau">
    <!-- Les deux réglages. « class:actif » marque le bouton choisi. -->
    <div class="reglages">
      <div class="reglage">
        <span class="nom">Poids</span>
        {#each TENSIONS as newtons (newtons)}
          <button class:actif={tension === newtons} onclick={() => { tension = newtons; }} disabled={vibre}>{newtons} N</button>
        {/each}
      </div>
      <div class="reglage">
        <span class="nom">Chevalet</span>
        <button class:actif={longueur === LONGUEUR} onclick={() => { longueur = LONGUEUR; }} disabled={vibre}>sans : 1 m</button>
        <button class:actif={longueur === LONGUEUR_COURTE} onclick={() => { longueur = LONGUEUR_COURTE; }} disabled={vibre}>au milieu : 0,5 m</button>
      </div>
    </div>
    <button class="bouton-principal" onclick={pincer} disabled={vibre}>Pincer</button>
    <!-- min-height : cette ligne change ; on lui réserve sa place. -->
    <p class="compteur" aria-live="polite">
      {#if vibre}
        Le compteur mesure…
      {:else if derniere !== null}
        Le compteur : <ValeurAffichee valeur={derniere} avecSymbole={false} />
      {:else}
        Le compteur attend.
      {/if}
    </p>

    <!-- Le tableau : une ligne par mesure à faire. -->
    <table class="tableau">
      <thead>
        <tr><th>La corde</th><th>Cadence</th></tr>
      </thead>
      <tbody>
        {#each MESURES_A_FAIRE as mesure (mesure.id)}
          <tr>
            <td class="corde">{mesure.nom}</td>
            {#if cadences[mesure.id] !== undefined}
              <td><ValeurAffichee valeur={cadences[mesure.id]} avecSymbole={false} /></td>
            {:else}
              <td class="vide">à mesurer</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>

    <!-- Le rappel du pari : dès que la corde a été pincée sous 40 N. -->
    {#if cadences.quadruple !== undefined}
      <p class="ecran-encadre" aria-live="polite">{RAPPEL_DU_PARI[carnet.pari.id]}</p>
    {/if}

    {#if tableauComplet}
      <Question question={QUESTION_DU_CARRE} auJuste={() => { compris = true; }} />
      {#if compris}
        <p class="ecran-encadre">
          La dernière ligne dit autre chose : la moitié de la corde, sous le même poids,
          bat deux fois plus vite. Pour la longueur, pas de racine : deux fois plus
          court, deux fois plus vite.
        </p>
        <Admis phrases={ADMIS_DES_MESURES} />
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .reglages { align-self: stretch; display: flex; flex-direction: column; gap: 6px; }
  .reglage { display: flex; align-items: center; gap: 6px; }
  .reglage .nom { width: 72px; font-size: 14px; font-weight: 700; }
  /* flex: 1 : les boutons d'un réglage se partagent la largeur qui reste. */
  .reglage button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 14px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
  .reglage button:disabled { opacity: 0.55; }
  .compteur { margin: 0; min-height: 34px; text-align: center; }

  .tableau { align-self: stretch; border-collapse: collapse; font-size: 14px; }
  .tableau th { padding: 4px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  .tableau .corde { font-weight: 600; }
  .tableau .vide { color: var(--encre-douce); font-style: italic; }
</style>
