<!--
  ÉPISODE 3a — ÉTAPE « PORTE »
  ============================
  Matrice d'un épisode, étape 11 : « une question qui ouvre l'épisode suivant ».
  CADRAGE.md : « Peut-on prévoir la période sans la mesurer ? »

  Le joueur parie, et la scène ne lui répond pas : la réponse est le sujet de l'épisode
  suivant (« la formule de la période »), qui n'est pas encore écrit.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  // auRecommencer : la fonction à appeler pour rejouer l'épisode depuis le début ;
  // auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>

  <p>
    Tu sais maintenant ce qui change la période : la masse suspendue et la raideur du
    ressort, chacune cachée sous un carré. Mais pour connaître la période, il t'a fallu
    chaque fois sortir le chronomètre.
  </p>

  <p class="question">
    On te donne un ressort dont on connaît la raideur, et une masse que tu n'as jamais
    suspendue. Peut-on prévoir la période sans la mesurer ?
  </p>

  <div class="ecran-panneau">
    <!-- Une fois le pari fait, il est bloqué : on ne parie qu'une fois. -->
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». La réponse se construit : ce sera
        l'épisode suivant.
      </p>
      <p class="fin">Fin de l'épisode 3a.</p>
      {#if auQuitter !== null}
        <button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>
      {/if}
      {#if auRecommencer !== null}
        <button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .porte {
    padding: 4px 16px 24px 16px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .question {
    font-weight: 600;
  }

  .fin {
    margin: 0;
    font-size: 14px;
    color: var(--encre-douce);
  }
</style>
