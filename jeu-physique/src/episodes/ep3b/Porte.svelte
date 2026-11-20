<!--
  ÉPISODE 3b — ÉTAPE « PORTE »
  ============================
  Matrice d'un épisode, étape 11 : « une question qui ouvre l'épisode suivant ».
  CADRAGE.md : « Pourquoi le nombre du cercle se cache-t-il dans un ressort ? »

  Le joueur parie, et la scène ne lui répond pas : la réponse est le sujet de l'épisode 4,
  « Les lunes de Jupiter » (titre retenu par Jérôme le 19 novembre 2026), pas encore écrit.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>

  <p>
    Dans ta formule, il y a 2π : le tour d'un cercle de rayon 1. Pourtant, rien ne tourne
    dans ce ressort. La masse monte et descend, toujours sur la même ligne droite.
  </p>

  <p class="question">
    Pourquoi le nombre du cercle se cache-t-il dans un ressort ?
  </p>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». Un indice pour la suite : en 1610, un savant
        a vu de petits points lumineux aller et venir en ligne droite, de part et d'autre
        d'une planète. Ce sera l'épisode 4, « Les lunes de Jupiter ».
      </p>
      <p class="fin">Fin de l'épisode 3b.</p>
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
