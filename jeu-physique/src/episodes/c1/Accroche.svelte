<!--
  ÉPISODE C1 — ÉTAPE « ACCROCHE »
  ===============================
  Londres, 1800 : Carlisle et Nicholson, la pile de Volta, la goutte d'eau et les bulles
  (faits vérifiés dans histoire.js ; ni le jour exact ni le nombre de disques, non lus dans
  une source primaire).
-->
<script>
  import { ANNEE } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Londres, {ANNEE}</p>
  <p>
    Une lettre est arrivée d'Italie. Le savant Alessandro Volta y décrit une colonne de disques
    de métal qui donne de l'électricité sans s'arrêter : une pile. La lettre n'est pas encore
    lue en public, mais un chirurgien, Anthony Carlisle, l'a vue. Avec son ami William
    Nicholson, il monte une pile pour essayer.
  </p>
  <p>
    Pour améliorer un contact, ils posent une goutte d'eau sur le disque du haut, et y
    plongent un fil. Dans la goutte, des bulles apparaissent.
  </p>
  <p class="question">Des bulles de quoi ? Peut-on défaire l'eau ?</p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le montage</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
</style>
