<!--
  ÉPISODE C4 — ÉTAPE « ACCROCHE »
  ===============================
  L'enquête : pendant cinquante ans, on n'est pas d'accord sur la formule de l'eau.
-->
<script>
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">1808-1860 : une enquête</p>
  <p>
    Depuis l'épisode C1, la boîte dit : l'hydrogène a un trou, l'oxygène deux, et l'eau s'écrit
    H₂O. Mais qui a décidé du nombre de trous ?
  </p>
  <p>
    Personne ne peut voir un atome. Au début du XIXe siècle, les chimistes ne sont pas d'accord :
    l'eau est-elle faite d'un hydrogène et d'un oxygène, ou de deux hydrogènes et d'un oxygène ?
    Il faudra un demi-siècle pour qu'une réponse s'impose.
  </p>
  <p class="question">Tu vas mener l'enquête à leur place, en quatre étapes, avec seulement ce qu'on savait à chaque date.</p>
  <p class="admis">Tu connais H₂O depuis l'épisode C1 : pour l'enquête, fais comme si tu l'ignorais. Jusqu'à la fin, on dira « hydrogène » et « oxygène » pour les gaz, sans dire s'ils vont par deux.</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Ouvrir le dossier</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .admis { padding: 8px 10px; border-left: 4px solid var(--admise); background: var(--carte); font-size: 14px; }
</style>
