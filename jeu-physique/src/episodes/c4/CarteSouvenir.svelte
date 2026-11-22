<!--
  ÉPISODE C4 — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Avogadro, sa phrase en français de 1811 ; Berzelius et son « 2H + O » ; « vrai ou légende ? » :
  Dalton écrivait déjà l'eau H₂O (légende). Pas d'image : aucune n'a été vérifiée.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { AVOGADRO, BERZELIUS, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";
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
    <p class="date">Turin, 1811 : une demi-molécule</p>
    <p>Avogadro écrit en français, dans le Journal de physique. Sur l'eau, il dit :</p>
    <p class="citation">{AVOGADRO.citation}</p>
    <p>« Oxigène » : c'est l'orthographe de l'époque. Et sa « demi-molécule d'oxigène », c'est l'atome : il fallait d'abord admettre que le dioxygène est une paire.</p>
  </div>

  <div class="carte">
    <p class="date">1813 : des lettres pour les atomes</p>
    <p>{BERZELIUS.texte}</p>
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
  .citation, .affirmation { font-style: italic; }
  .verdict { margin-top: 10px !important; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
