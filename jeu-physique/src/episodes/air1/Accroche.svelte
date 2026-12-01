<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — ÉCRAN « ACCROCHE »
  ===========================================================
  Pas de savant ni de date : l'étape commence dans une cuisine, avec ce qu'on y trouve.
  La question reste ouverte ; le pari se prend à l'écran suivant, devant le verre.
-->
<script>
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Dans la cuisine, au-dessus de l'évier</p>
  <p>Un verre droit, rempli d'eau jusqu'au bord. Une carte postale posée dessus, bien à plat.</p>
  <p>Tu poses la main sur la carte. Tu retournes le verre, tête en bas. Et tu enlèves la main.</p>
  <p class="question">L'eau pèse sur la carte, et plus rien ne tient la carte. Que va-t-il se passer ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le verre</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
