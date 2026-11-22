<!--
  ÉPISODE C3 — ÉTAPE « PORTE »
  ============================
  LIGNE-CHIMIE-EAU.md, C3 : « Pendant cinquante ans, des chimistes ont écrit l'eau HO. Qui a
  tranché ? » Vers C4, « Pourquoi H₂O et pas HO ? » (scénario écrit, pas encore codé).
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
    Depuis l'épisode C1, la boîte dit : l'hydrogène a un trou, l'oxygène deux ; et, depuis
    celui-ci, le carbone quatre. Et l'eau s'écrit H₂O. Mais au début du XIXe siècle, de grands chimistes la croyaient
    faite d'un hydrogène et d'un oxygène, HO. Pendant cinquante ans, on ne s'est pas mis d'accord.
  </p>
  <p class="question">Qui a tranché ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">Ton pari est noté : « {pari.texte} ». Ce sera l'épisode C4, « Pourquoi H₂O et pas HO ? », encore à venir. Indice : les deux tubes de C1.</p>
      <p class="fin">Fin de l'épisode C3.</p>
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
