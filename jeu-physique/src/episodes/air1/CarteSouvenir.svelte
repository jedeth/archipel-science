<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — « CARTE SOUVENIR »
  ===========================================================
  1954 : l'atmosphère normale, un nombre fixé par convention. « Vrai ou légende ? » : dix
  tonnes d'air au-dessus d'un mètre carré (vrai). Pas d'image : aucune n'a été vérifiée.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { ATMOSPHERE_NORMALE, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";
  let { auContinuer } = $props();

  let avis = $state(null);
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "presque", texte: "Presque" },
    { id: "legende", texte: "Légende" }
  ];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">1954 : un nombre fixé</p>
    <p>{ATMOSPHERE_NORMALE.texte}</p>
  </div>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null} auChoisir={(r) => { avis = r; }} />
    {#if avis !== null}
      <p class="verdict"><strong>{VRAI_OU_LEGENDE.commentaires[avis.id]}</strong> {VRAI_OU_LEGENDE.explication}</p>
    {/if}
  </div>

  {#if avis !== null}
    <details class="sources">
      <summary>Les sources de cette carte</summary>
      <ul>{#each SOURCES as s (s.affirmation)}<li>{s.affirmation} <em>{s.source}, consulté le {s.consulteLe}.</em></li>{/each}</ul>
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
