<!--
  ÉPISODE 3a — SCÈNE 1 « PARIER »
  ===============================
  Matrice d'un épisode, étape 4 : « le joueur s'engage avant de voir ».
  CADRAGE.md : « masse quadruplée, période inchangée, doublée ou quadruplée ? »

  Le mot « période » n'est pas supposé connu ici : l'application ne garde rien en mémoire
  d'un épisode à l'autre. On le redonne donc en une phrase.

  Le pari est transmis au carnet de l'épisode : la scène 2 le rappellera au joueur
  devant ses mesures.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { MASSES, REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à la scène 2, avec { pari }.
  let { auContinuer } = $props();

  // La masse la plus légère et la plus lourde : 25 g et 100 g, quatre fois plus.
  const LEGERE = MASSES[0];
  const LOURDE = MASSES[MASSES.length - 1];

  let pari = $state(null);
</script>

<div class="ecran pari">
  <h2>Ton pari</h2>

  <p>
    La masse de {LEGERE} g pend au ressort souple. Tu la tires vers le bas, puis tu la
    lâches : elle remonte, redescend, et recommence. La durée d'un aller-retour s'appelle
    la <strong>période</strong>.
  </p>

  <p class="question">
    Tu la remplaces par la masse de {LOURDE} g, quatre fois plus lourde, sur le même
    ressort. Que devient la période ?
  </p>

  <div class="ecran-panneau">
    <!-- Une fois le pari fait, il est bloqué : on ne parie qu'une fois. -->
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». La réponse ne se devine pas, elle se mesure.
      </p>
      <!-- $state.snapshot fabrique une copie ordinaire d'une boîte surveillée. -->
      <button class="bouton-principal" onclick={() => auContinuer({ pari: $state.snapshot(pari) })}>
        Prendre le chronomètre
      </button>
    {/if}
  </div>
</div>

<style>
  .pari {
    padding: 4px 16px 24px 16px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .question {
    font-weight: 600;
  }
</style>
