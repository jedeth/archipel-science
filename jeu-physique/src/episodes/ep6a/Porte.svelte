<!--
  ÉPISODE 6a — ÉTAPE « PORTE »
  ============================
  EPISODE-6-PENDULE.md : « Pour lancer le pendule, tu as soulevé la bille. Où est allé cet
  effort ? » La réponse est l'épisode 6b, « Le clou de Galilée ».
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
    Pour lancer le pendule, tu as écarté la bille de la verticale. En l'écartant, tu l'as
    aussi un peu soulevée : au bout du fil, elle monte en s'écartant.
  </p>
  <p class="question">Où est allé cet effort ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». En 1638, un livre de Galilée, devenu aveugle,
        décrit un clou planté dans un mur pour répondre. Ce sera l'épisode 6b, « Le clou de Galilée ».
      </p>
      <p class="fin">Fin de l'épisode 6a.</p>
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
