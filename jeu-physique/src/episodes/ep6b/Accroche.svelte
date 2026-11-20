<!--
  ÉPISODE 6b — ÉTAPE « ACCROCHE »
  ===============================
  EPISODE-6-PENDULE.md : « Galilée, 1638. Un clou planté sous le point d'attache raccourcit
  le fil en plein mouvement. La bille remonte-t-elle moins haut ? »
  Faits vérifiés (histoire.js) : aveugle en 1638, assigné à résidence près de Florence ; le
  livre paraît à Leyde. Le nom de Galilée peut être dit : la loi n'est nommée qu'à la fin.
-->
<script>
  import { ANNEE } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Près de Florence, {ANNEE}</p>
  <p>
    Galilée a 74 ans. Il est devenu aveugle, et il n'a pas le droit de quitter sa maison,
    sur une colline près de Florence. Son dernier livre ne peut pas paraître en Italie : il
    est imprimé en Hollande, à Leyde.
  </p>
  <p>
    On y lit une expérience, faite bien avant, avec presque rien : un mur, un clou, un fil, une balle de
    plomb. On écarte la balle et on la lâche. En passant tout en bas, le fil se prend dans un
    second clou, planté plus bas sur la verticale : de l'autre côté, la balle tourne sur un
    fil plus court.
  </p>
  <p class="question">Remonte-t-elle moins haut ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le mur</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
