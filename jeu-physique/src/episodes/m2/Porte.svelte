<!--
  ÉPISODE M2 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 4.1, étape 11 : « Deux récits, deux méthodes. Pour la seconde, on a admis
  que les deux triangles ont des côtés proportionnels. Est-ce toujours vrai ? Comment en
  être sûr sans essayer tous les triangles ? »

  La porte ouvre sur l'épisode M3, « La figure qui prouve ». Le joueur fait un pari, qui
  n'est pas jugé : c'est M3 qui répondra.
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
    Deux récits, deux méthodes. Pour la seconde, tu as admis une chose sans la prouver :
    deux triangles de même forme ont des côtés qui gardent le même rapport. Tu l'as vu
    sur trois mesures.
  </p>
  <p class="question">Est-ce vrai pour tous les triangles ? Comment en être sûr ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode M3, « La figure qui prouve ».</p>
      <p class="fin">Fin de l'épisode M2.</p>
      <!-- Chaque bouton n'apparaît que si le parent a donné la fonction correspondante. -->
      {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
      {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>{/if}
    {/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
