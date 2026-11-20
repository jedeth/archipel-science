<!--
  ÉPISODE 7b — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Imes (1919), les raies doublées ; Loomis et Kratzer (1920), les chlores 35 et 37 ; en bonus,
  la liaison qui casse sous 2 nanonewtons (1999). Pas d'image (voir histoire.js).
-->
<script>
  import { IMES, BONUS, SOURCES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">1919-1920 : les raies doublées</p>
    <p>{IMES.texte}</p>
    <p>{IMES.loomis}</p>
    <p class="calcul">C'est ton défi, en plus fin : même ressort, masses 35 et 37 au lieu de 1 et 2.</p>
    <p>{IMES.humain}</p>
  </div>

  <div class="carte">
    <p class="date">Bonus : 1999, une liaison au bout d'une pointe</p>
    <p>{BONUS.texte}</p>
  </div>

  <details class="sources">
    <summary>Les sources de cette carte</summary>
    <ul>{#each SOURCES as s (s.affirmation)}<li>{s.affirmation} <em>{s.source}, consulté le {s.consulteLe}.</em></li>{/each}</ul>
  </details>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .carte-souvenir { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .carte { margin-bottom: 12px; padding: 12px; border: 2px solid var(--admise); border-radius: 14px; background: var(--carte); font-size: 15px; }
  .carte p { margin: 0 0 8px 0; }
  .date { font-size: 13px; font-weight: 700; color: var(--admise); }
  .calcul { font-size: 14px; padding-left: 8px; border-left: 3px solid var(--calculee); }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
