<!--
  ÉPISODE C2 — ÉTAPE « PORTE »
  ============================
  « Le gaz de la cuisinière brûle aussi. Pourquoi une casserole froide se couvre-t-elle de buée
  au-dessus de la flamme ? » Vers C3, « La flamme qui fabrique de l'eau » (scénario écrit, pas
  encore codé).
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
    Le gaz de la cuisinière brûle, lui aussi. Pose une casserole d'eau bien froide au-dessus de
    la flamme : son fond se couvre de buée, des gouttelettes.
  </p>
  <p class="question">D'où vient cette buée ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode C3, « La flamme qui fabrique de l'eau », encore à venir.</p>
      <p class="fin">Fin de l'épisode C2.</p>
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
