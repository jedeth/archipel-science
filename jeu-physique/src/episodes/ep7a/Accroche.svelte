<!--
  ÉPISODE 7a — ÉTAPE « ACCROCHE »
  ===============================
  EPISODES-6-7.md, 7.1, étape 1 : Herschel, 1800 (décision D10 recommandée). Faits vérifiés le
  20 novembre 2026 dans ses articles (histoire.js) : l'essai au-delà du rouge est délibéré.
-->
<script>
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Slough, près de Windsor, 1800</p>
  <p>
    William Herschel, l'astronome qui a découvert la planète Uranus, fait passer la lumière du
    Soleil dans un prisme. Il pose des thermomètres aux bulbes noircis dans chaque couleur. Le
    rouge chauffe plus que le violet : trois fois et demie plus.
  </p>
  <p>
    Herschel se demande si la chaleur s'arrête avec le rouge. Il pose un thermomètre juste
    après le rouge, là où l'on ne voit plus rien. Le thermomètre monte encore.
  </p>
  <p class="question">Une lumière qu'on ne voit pas. Qu'est-ce qu'elle secoue, quand elle chauffe ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le montage</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
