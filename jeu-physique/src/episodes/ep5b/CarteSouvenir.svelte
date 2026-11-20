<!--
  ÉPISODE 5b — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Coriolis et le ½ (1829). Le « vrai ou légende ? » : le ½ ne vient pas d'une mesure.
  Pas d'image : aucune image libre de droits n'a encore été vérifiée pour cette carte.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { CORIOLIS, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";

  let { auContinuer } = $props();

  let avis = $state(null);
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null} auChoisir={(r) => { avis = r; }} />
    {#if avis !== null}
      <p class="verdict">
        <strong>{avis.id === VRAI_OU_LEGENDE.reponse ? "Légende, en effet." : "Légende : aucune balance ni aucun chronomètre ne l'a donné."}</strong>
        {VRAI_OU_LEGENDE.explication}
      </p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">Paris, 1829 : la moitié de Coriolis</p>
      <p>{CORIOLIS.texte}</p>
      <p>{CORIOLIS.bonus}</p>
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
  {/if}
</div>

<style>
  .carte-souvenir { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .carte { margin-bottom: 12px; padding: 12px; border: 2px solid var(--admise); border-radius: 14px; background: var(--carte); font-size: 15px; }
  .carte p { margin: 0 0 8px 0; }
  .date, .titre-vol { font-size: 13px; font-weight: 700; color: var(--admise); }
  .affirmation { font-style: italic; }
  .verdict { margin-top: 10px !important; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
