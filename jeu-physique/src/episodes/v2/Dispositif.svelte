<!--
  ÉPISODE V2 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 2 : « trente masses de 100 g, une tous les 2 cm,
  reliées par des ressorts de 4 N/m. Deux repères (masses 5 et 15, à 20 cm l'une de l'autre)
  et un chronomètre, qui part quand le sommet passe au premier repère et s'arrête au second.
  Un poussoir refait toujours le même geste, en 2 s, doux ou fort. »

  Le joueur découvre les instruments de l'épisode : le poussoir, les deux repères et le
  chronomètre. Il fait une première mesure, avec la poussée douce. La durée lue est rangée
  dans le carnet : elle remplira la première ligne du tableau des mesures.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import File from "./File.svelte";
  import { creerSimulation } from "./simulation.svelte.js";
  import {
    RAIDEUR, MASSE, NOMBRE_DE_MASSES, MASSES_VISIBLES, DUREE_DU_GESTE, HAUTEUR_DOUCE, REPERES, APRES_LE_SECOND_REPERE,
    ADMIS_DU_DISPOSITIF, tempsDuChronometre, creerMasse, creerRaideur, creerEcart, creerDistance, creerDuree, creerVitesse
  } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { dureeDouce: la durée lue, en secondes }.
  let { auContinuer } = $props();

  const simulation = creerSimulation(NOMBRE_DE_MASSES, MASSES_VISIBLES);
  onDestroy(() => simulation.arreter());

  // La durée lue à la fin de la première mesure (une valeur avec son origine), ou null.
  let duree = $state.raw(null);

  // Les valeurs du montage (admises) et la distance entre les repères (comptée).
  const masse = creerMasse();
  const raideur = creerRaideur();
  const ecart = creerEcart();
  const distance = creerDistance();
  // La vitesse de la bosse : distance ÷ durée. Elle n'existe qu'une fois la durée lue.
  let vitesse = $derived(duree !== null ? creerVitesse(distance, duree) : null);

  // Ce que montre le chronomètre, à chaque image.
  let temps = $derived(tempsDuChronometre(simulation.vue, REPERES));
  // Le chronomètre court entre le passage au premier repère et le passage au second.
  let chronoEnMarche = $derived(simulation.vue.sommets[REPERES[0]] !== undefined && simulation.vue.sommets[REPERES[1]] === undefined);

  function pousser() {
    duree = null;
    simulation.pousser({
      raideur: RAIDEUR, masse: MASSE, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_DOUCE,
      reperes: REPERES, apresLeSecond: APRES_LE_SECOND_REPERE,
      // À l'arrêt : on note la durée lue au chronomètre.
      auBout: () => { duree = creerDuree(tempsDuChronometre(simulation.vue, REPERES)); }
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Des masses de 100 g, une tous les 2 cm, reliées par des ressorts de 4 N/m. Un poussoir
    déplace la première : toujours le même geste. Deux repères sont plantés sous la file.
    <strong>Touche « Pousser », et suis le sommet de la bosse d'un repère à l'autre.</strong>
  </div>

  <Chronometre temps={temps} allersRetours={null} enMarche={chronoEnMarche} />
  <File positions={simulation.vue.positions} reperes={REPERES} sommets={simulation.vue.sommets}
        description="La file de masses, avec deux repères plantés sous la cinquième et la quinzième masse." />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={pousser} disabled={simulation.vue.enMarche}>Pousser</button>
    <div class="valeurs">
      <ValeurAffichee valeur={masse} />
      <ValeurAffichee valeur={raideur} />
      <ValeurAffichee valeur={ecart} />
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if duree !== null}
        Le chronomètre est parti quand le sommet est passé au premier repère. Il s'est arrêté au second.
      {:else if simulation.vue.enMarche}
        Le poussoir lève la première masse, puis la ramène à sa place.
      {:else}
        Les repères deviennent verts au passage du sommet.
      {/if}
    </p>
    {#if duree !== null}
      <div class="valeurs">
        <ValeurAffichee valeur={distance} />
        <ValeurAffichee valeur={duree} />
        <ValeurAffichee valeur={vitesse} />
      </div>
      <p class="ecran-encadre">
        Entre les deux repères, il y a dix intervalles de 2 cm : 20 cm. La bosse les a
        franchis en 1,58 s. Sa vitesse : 20 ÷ 1,58, soit 12,7 centimètres par seconde.
        Touche une valeur pour lire d'où elle vient.
      </p>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={() => auContinuer({ dureeDouce: duree.nombre })}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes. */
  .constat { min-height: 2.8em; }
</style>
