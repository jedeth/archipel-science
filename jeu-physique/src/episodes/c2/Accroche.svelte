<!--
  ÉPISODE C2 — ÉTAPE « ACCROCHE »
  ===============================
  Paris, juin 1783 : Lavoisier et Laplace refont l'eau, après le récit de Blagden (faits
  vérifiés dans histoire.js ; la présence de Blagden à l'expérience n'est pas dite).
-->
<script>
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Paris, juin 1783</p>
  <p>
    Un savant anglais de passage, Charles Blagden, raconte à Antoine Lavoisier une expérience
    faite à Londres : on a brûlé « l'air inflammable », un gaz très léger, et il s'est formé de
    l'eau, sans qu'on comprenne bien pourquoi.
  </p>
  <p>
    Avec le mathématicien Pierre-Simon Laplace, Lavoisier refait l'expérience : il brûle ce gaz
    dans « l'air vital », celui qui entretient les flammes. De l'eau se dépose. Depuis l'Antiquité,
    l'eau était un élément, impossible à fabriquer.
  </p>
  <p class="question">Peut-on fabriquer de l'eau ? Et si on la refait, que récupère-t-on ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le montage</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
