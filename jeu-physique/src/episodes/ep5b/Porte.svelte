<!--
  ÉPISODE 5b — ÉTAPE « PORTE »
  ============================
  CADRAGE.md, épisode 5 : « Un pendule échange de la hauteur contre de la vitesse. Est-ce le
  même oscillateur, déguisé ? » La réponse est l'épisode 6a, « L'horloge qui retarde »
  (titre retenu par Jérôme le 19 novembre 2026).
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
    Le ressort échange l'énergie du ressort contre celle du mouvement. Un pendule, lui, n'a
    pas de ressort : en se balançant, la bille monte et descend. Elle échange de la hauteur
    contre de la vitesse.
  </p>

  <p class="question">Est-ce le même oscillateur, déguisé ?</p>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». En 1672, à Cayenne, une horloge à pendule se
        met à retarder. Ce sera l'épisode 6a, « L'horloge qui retarde ».
      </p>
      <p class="fin">Fin de l'épisode 5b.</p>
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
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
