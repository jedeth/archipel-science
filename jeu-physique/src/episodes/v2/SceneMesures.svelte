<!--
  ÉPISODE V2 — ÉTAPE 5 : « MESURES »
  ==================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 5 : « 1,58 s, que la poussée soit douce ou forte :
  20 cm en 1,58 s, soit 12,7 cm/s. Avec des ressorts de 16 N/m, 0,80 s ; avec des masses de
  25 g, 0,80 s ; avec les deux, 0,40 s. Quatre fois plus raide, deux fois plus vite : encore
  un carré caché. »

  Le joueur règle trois choses (la poussée, les ressorts, les masses), touche « Pousser », et
  le chronomètre remplit une ligne du tableau. Il y a cinq lignes ; la première vient du
  dispositif (elle est dans le carnet). Dès que la ligne « poussée forte » est remplie, le
  pari est rappelé.

  PRÉCAUTION : les réglages sont grisés pendant qu'une bosse voyage.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import File from "./File.svelte";
  import { creerSimulation } from "./simulation.svelte.js";
  import {
    RAIDEUR, RAIDEUR_FORTE, MASSE, MASSE_LEGERE, NOMBRE_DE_MASSES, MASSES_VISIBLES, DUREE_DU_GESTE,
    HAUTEUR_DOUCE, HAUTEUR_FORTE, REPERES, APRES_LE_SECOND_REPERE,
    MESURES_A_FAIRE, QUESTION_DU_CARRE, RAPPEL_DU_PARI, ADMIS_DES_MESURES,
    mesureCorrespondante, tempsDuChronometre, creerDistance, creerDuree, creerVitesse
  } from "./donnees.js";

  // carnet : ce que le joueur a noté (son pari, et la durée lue au dispositif).
  let { carnet, auContinuer } = $props();

  const simulation = creerSimulation(NOMBRE_DE_MASSES, MASSES_VISIBLES);
  onDestroy(() => simulation.arreter());

  // ---- Les trois réglages ------------------------------------------------------------------
  let hauteur = $state(HAUTEUR_DOUCE);      // la poussée : douce (1 cm) ou forte (2 cm)
  let raideur = $state(RAIDEUR);            // les ressorts : 4 ou 16 N/m
  let masse = $state(MASSE);                // les masses : 100 g ou 25 g

  // ---- Le tableau ------------------------------------------------------------------------------
  const distance = creerDistance();
  // Les durées lues : un objet dont les clés sont les noms des lignes ("douce", "forte"…).
  // La première ligne est déjà remplie : c'est la mesure faite au dispositif.
  // svelte-ignore state_referenced_locally
  let durees = $state.raw({ douce: creerDuree(carnet.dureeDouce) });
  // Toutes les lignes sont-elles remplies ? "every" : la condition est-elle vraie pour toutes ?
  let tableauComplet = $derived(MESURES_A_FAIRE.every((mesure) => durees[mesure.id] !== undefined));
  let compris = $state(false);              // la question du carré caché est-elle résolue ?

  // Le chronomètre, à chaque image.
  let temps = $derived(tempsDuChronometre(simulation.vue, REPERES));
  let chronoEnMarche = $derived(simulation.vue.sommets[REPERES[0]] !== undefined && simulation.vue.sommets[REPERES[1]] === undefined);

  function pousser() {
    // On retient les réglages au moment du départ : c'est eux qui désignent la ligne à remplir.
    const ligne = mesureCorrespondante(raideur, masse, hauteur);
    simulation.pousser({
      raideur: raideur, masse: masse, dureeDuGeste: DUREE_DU_GESTE, hauteur: hauteur,
      reperes: REPERES, apresLeSecond: APRES_LE_SECOND_REPERE,
      auBout: () => {
        if (ligne !== null) {
          // « ...durees » recopie les lignes déjà remplies ; [ligne.id] ajoute la nouvelle.
          durees = { ...durees, [ligne.id]: creerDuree(tempsDuChronometre(simulation.vue, REPERES)) };
        }
      }
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Tu peux régler la poussée, les ressorts et les masses. Chaque essai remplit une
    ligne du tableau.
    <strong>Remplis les cinq lignes : règle, puis touche « Pousser ».</strong>
  </div>

  <Chronometre temps={temps} allersRetours={null} enMarche={chronoEnMarche} />
  <File positions={simulation.vue.positions} reperes={REPERES} sommets={simulation.vue.sommets}
        description="La file de masses, avec ses deux repères." />

  <div class="ecran-panneau">
    <!-- Les trois réglages : deux boutons chacun. « class:actif » marque le bouton choisi. -->
    <div class="reglages">
      <div class="reglage">
        <span class="nom">Poussée</span>
        <button class:actif={hauteur === HAUTEUR_DOUCE} onclick={() => { hauteur = HAUTEUR_DOUCE; }} disabled={simulation.vue.enMarche}>douce</button>
        <button class:actif={hauteur === HAUTEUR_FORTE} onclick={() => { hauteur = HAUTEUR_FORTE; }} disabled={simulation.vue.enMarche}>forte</button>
      </div>
      <div class="reglage">
        <span class="nom">Ressorts</span>
        <button class:actif={raideur === RAIDEUR} onclick={() => { raideur = RAIDEUR; }} disabled={simulation.vue.enMarche}>4 N/m</button>
        <button class:actif={raideur === RAIDEUR_FORTE} onclick={() => { raideur = RAIDEUR_FORTE; }} disabled={simulation.vue.enMarche}>16 N/m</button>
      </div>
      <div class="reglage">
        <span class="nom">Masses</span>
        <button class:actif={masse === MASSE} onclick={() => { masse = MASSE; }} disabled={simulation.vue.enMarche}>100 g</button>
        <button class:actif={masse === MASSE_LEGERE} onclick={() => { masse = MASSE_LEGERE; }} disabled={simulation.vue.enMarche}>25 g</button>
      </div>
    </div>
    <button class="bouton-principal" onclick={pousser} disabled={simulation.vue.enMarche}>Pousser</button>

    <!-- Le tableau : une ligne par mesure à faire. -->
    <table class="tableau">
      <thead>
        <tr><th>La file</th><th>Durée</th><th>Vitesse</th></tr>
      </thead>
      <tbody>
        {#each MESURES_A_FAIRE as mesure (mesure.id)}
          <tr>
            <td class="file">{mesure.nom}</td>
            {#if durees[mesure.id] !== undefined}
              <td><ValeurAffichee valeur={durees[mesure.id]} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={creerVitesse(distance, durees[mesure.id])} avecSymbole={false} /></td>
            {:else}
              <td class="vide" colspan="2">à mesurer</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="ecran-note">La vitesse est la distance entre les repères, 20 cm, divisée par la durée.</p>

    <!-- Le rappel du pari : dès que la poussée forte a été chronométrée. -->
    {#if durees.forte !== undefined}
      <p class="ecran-encadre" aria-live="polite">
        {RAPPEL_DU_PARI[carnet.pari.id]} La force de la secousse ne change pas sa vitesse :
        c'est la file qui la fixe.
      </p>
    {/if}

    {#if tableauComplet}
      <Question question={QUESTION_DU_CARRE} auJuste={() => { compris = true; }} />
      {#if compris}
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
  /* flex: 1 : les deux boutons d'un réglage se partagent la largeur qui reste. */
  .reglage button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 15px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
  .reglage button:disabled { opacity: 0.55; }

  .tableau { align-self: stretch; border-collapse: collapse; font-size: 13px; }
  .tableau th { padding: 4px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  .tableau .file { font-weight: 600; }
  .tableau .vide { color: var(--encre-douce); font-style: italic; }
</style>
