<!--
  ÉPISODE C3 — ÉTAPE « ACCROCHE »
  ===============================
  Volta, 1776, et « l'air inflammable natif des marais » (décision 11 recommandée : cette
  accroche relie la ligne de l'eau à la pile de C1, le même Volta). Faits dans histoire.js.
-->
<script>
  import { VOLTA } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Lac Majeur, 1776</p>
  <p>{VOLTA.texte}</p>
  <p>Vingt-quatre ans plus tard, le même Volta inventera la pile de l'épisode C1.</p>
  <p class="question">Ce gaz arrive par un tuyau dans bien des cuisines : le gaz de ville. Et sous une casserole froide, sa flamme laisse de la buée. Pourquoi ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir la cuisine</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
