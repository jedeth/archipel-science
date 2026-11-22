<!--
  ÉPISODE V3 — ÉTAPE 12 : « PORTE »
  =================================
  LIGNE-ONDES.md, 6, V3 : « Comment la note arrive-t-elle à l'oreille ? »

  La porte ouvre sur l'épisode V4 (« Le son a besoin d'air »). Le joueur fait un pari, qui
  n'est pas jugé : V4 y répondra.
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
    La corde vibre cinquante fois par seconde, et tu entends une note. Pourtant la corde
    ne touche pas ton oreille : entre elle et toi, il n'y a que de l'air.
  </p>
  <p class="question">Comment la note arrive-t-elle à l'oreille ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». L'épisode suivant, « Le son a besoin
        d'air », mène l'enquête : une cloche sous une pompe à air, puis un canon que l'on
        écoute de très loin.
      </p>
      <p class="fin">Fin de l'épisode V3.</p>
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
