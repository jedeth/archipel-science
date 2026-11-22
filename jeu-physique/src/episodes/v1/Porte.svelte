<!--
  ÉPISODE V1 — ÉTAPE 12 : « PORTE »
  =================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 11 : « Deux masses se passent le mouvement. Et
  s'il y en avait cent, à la file ? »

  La porte ouvre sur l'épisode V2 (« La file de ressorts »). Le joueur fait un pari, qui
  n'est pas jugé : V2 y répondra.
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
    Deux masses reliées par un petit ressort se passent le mouvement. Imagine maintenant
    cent masses à la file, chacune reliée à la suivante par un ressort. Tu secoues la
    première.
  </p>
  <p class="question">Que devient le mouvement ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». L'épisode suivant, « La file de ressorts »,
        te laissera secouer la première masse.
      </p>
      <p class="fin">Fin de l'épisode V1.</p>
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
