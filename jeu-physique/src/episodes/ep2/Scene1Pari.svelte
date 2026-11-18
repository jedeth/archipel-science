<!--
  ÉPISODE 2 — SCÈNE 1 « PARIER »
  ==============================
  Matrice d'un épisode, étape 4 : « le joueur s'engage avant de voir ».
  CADRAGE.md : « amplitude double, durée plus longue, identique ou plus courte ? »

  C'est la question posée à la porte de l'épisode 1. L'application ne garde rien en
  mémoire d'un épisode à l'autre : elle est donc reposée ici.

  Le mot « amplitude » n'est pas encore employé : il arrive à la trouvaille. On dit
  « écarter deux fois plus loin de la position de repos ».

  Le pari est transmis au carnet de l'épisode : la scène 2 le rappellera au joueur
  devant ses mesures.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  // auContinuer : la fonction à appeler pour passer à la scène 2, avec { pari }.
  let { auContinuer } = $props();

  const REPONSES = [
    { id: "plus", texte: "Plus longtemps" },
    { id: "autant", texte: "Aussi longtemps" },
    { id: "moins", texte: "Moins longtemps" }
  ];
  let pari = $state(null);
</script>

<div class="ecran pari">
  <h2>Ton pari</h2>

  <p>
    La masse pend au ressort, immobile, à sa position de repos. Tu la tires vers le bas de
    quelques centimètres, puis tu la lâches : elle remonte, redescend, et recommence.
    Chaque aller-retour dure un certain temps.
  </p>

  <p class="question">
    Tu recommences en tirant la masse deux fois plus loin de sa position de repos avant de
    la lâcher. Un aller-retour dure-t-il plus longtemps ?
  </p>

  <div class="ecran-panneau">
    <!-- Une fois le pari fait, il est bloqué : on ne parie qu'une fois. -->
    <Choix reponses={REPONSES} choisie={pari} bloque={pari !== null}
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
