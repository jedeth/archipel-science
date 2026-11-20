<!--
  ÉPISODE C1 — ÉTAPE « PORTE »
  ============================
  « On a défait l'eau en dépensant de l'électricité. Si on la refait, que récupère-t-on ? »
  Vers C2, « Refaire l'eau ».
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
    Pour défaire l'eau, il a fallu dépenser de l'électricité : la pile s'use. Sur la paillasse,
    chaque liaison résistait sous ton doigt.
  </p>
  <p class="question">Et si l'on refait de l'eau avec ces deux gaz, que récupère-t-on ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode C2, « Refaire l'eau ».</p>
      <p class="fin">Fin de l'épisode C1.</p>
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
