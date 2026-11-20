<!--
  ÉPISODE 6a — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Richer, Newton, Huygens et la forme de la Terre ; en bonus (décision D4 recommandée), l'écart
  entre les 148 s de 1672 et les 128 s qu'on attendrait aujourd'hui ; le pendule qui bat la
  seconde et le mètre (1790-1791). Décision D5 : pas de « vrai ou légende ? » sur l'origine du
  chiffre de Newton tant que l'étude de 2013 n'a pas été lue : la carte n'en a pas.
  Pas d'image : aucune n'a encore été vérifiée pour sa licence.
-->
<script>
  import { ANNEE, RICHER, ECART_MODERNE, METRE, SOURCES } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">Cayenne, {ANNEE}</p>
    <p>{RICHER.texte}</p>
    <p class="calcul">{RICHER.calcul}</p>
  </div>

  <div class="carte">
    <p class="date">148 secondes, ou 128 ?</p>
    <p>{ECART_MODERNE.texte}</p>
  </div>

  <div class="carte">
    <p class="date">1790 : un mètre en pendule ?</p>
    <p>{METRE.texte}</p>
  </div>

  <details class="sources">
    <summary>Les sources de cette carte</summary>
    <ul>
      {#each SOURCES as source (source.affirmation)}
        <li>{source.affirmation} <em>{source.source}, consulté le {source.consulteLe}.</em></li>
      {/each}
    </ul>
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
