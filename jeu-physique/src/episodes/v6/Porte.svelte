<!--
  ÉPISODE V6 — ÉTAPE 10 : « PORTE »
  =================================
  LIGNE-ONDES.md, 6, V6 : « Sur l'eau, c'est l'eau qui bouge. Dans un son, c'est l'air. La
  lumière traverse le vide : qu'est-ce qui bouge ? »

  C'est la dernière porte de la ligne de la vague. Elle reste ouverte : le joueur fait un
  pari, qui n'est pas jugé. La question a occupé tout le XIXe siècle ; une autre ligne du
  jeu la reprendra (voir LIGNE-ONDES.md, section 7.2, « L'éther, en esquisse »).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  // auRecommencer : rejoue l'épisode ; auQuitter : ramène à l'accueil.
  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Sur l'eau, c'est l'eau qui bouge. Dans un son, c'est l'air : l'épisode V4 l'a montré,
    sous la cloche de la pompe. Mais la lumière du Soleil nous arrive à travers le vide.
  </p>
  <p class="question">Si la lumière est une onde, qu'est-ce qui bouge ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». C'est la question que les franges ont
        laissée ouverte. Elle a occupé les savants pendant tout le siècle suivant : c'est
        une autre enquête.
      </p>
      <p class="fin">Fin de l'épisode V6, et de la ligne de la vague.</p>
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
