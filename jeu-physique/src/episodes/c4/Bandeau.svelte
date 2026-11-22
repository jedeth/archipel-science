<!--
  ÉPISODE C4 — LE BANDEAU D'UNE ÉTAPE DATÉE
  =========================================
  Épisode d'enquête : chaque étape porte un lieu, une date et un personnage, et le rappel que
  le joueur n'a que les connaissances de cette époque.
-->
<script>
  let { lieu, annee, qui, numero, total = 4 } = $props();
</script>

<div class="bandeau">
  <p class="etape">Étape {numero} sur {total}</p>
  <p class="quand">{lieu}, {annee}</p>
  <p class="qui">{qui}</p>
</div>

<style>
  .bandeau { margin: 4px 0 8px 0; padding: 8px 12px; border-radius: 12px; background: #2b3440; color: #ffffff; }
  .bandeau p { margin: 0; }
  .etape { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.8; }
  .quand { font-size: 18px; font-weight: 700; }
  .qui { font-size: 13px; opacity: 0.9; }
</style>
