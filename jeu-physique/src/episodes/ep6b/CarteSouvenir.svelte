<!--
  ÉPISODE 6b — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Le clou de Galilée, la figure du livre de 1638 (domaine public), et le « vrai ou légende ? »
  du scénario : « la balle remonte exactement jusqu'à la ligne » (presque).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { ANNEE, CLOU, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";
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
    <p class="date">Leyde, {ANNEE} : le clou de Galilée</p>
    <figure class="planche">
      <img src="images/galilee-1638-pendule-au-clou.jpg" width="800" height="478"
           alt="Gravure : un point d'attache A, la verticale jusqu'à la bille en B, une ligne horizontale de D à C, des clous en E et en F, et des arcs qui partent de B et finissent tous sur la ligne DC." />
      <figcaption>
        La figure du livre : lâchée de C, la balle remonte jusqu'en D sans clou, en G avec le clou
        en E, en I avec le clou en F. Toujours sur la ligne DC.
        <span class="credit">Galilée, Discorsi, Leyde, 1638. Domaine public, par Wikimedia Commons.</span>
      </figcaption>
    </figure>
    <p class="citation">{CLOU.citation}</p>
    <p class="note">Citation traduite pour le jeu, d'après la traduction anglaise de Crew et de Salvio.</p>
    <p>{CLOU.idee}</p>
  </div>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null} auChoisir={(r) => { avis = r; }} />
    {#if avis !== null}
      <p class="verdict"><strong>{avis.id === VRAI_OU_LEGENDE.reponse ? "Presque, en effet." : "Presque."}</strong> {VRAI_OU_LEGENDE.explication}</p>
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
  .note { font-size: 12px; color: var(--encre-douce); }
  .verdict { margin-top: 10px !important; }
  .planche { margin: 0 0 10px 0; text-align: center; }
  .planche img { width: 100%; height: auto; border: 1px solid var(--trait); border-radius: 6px; background: #ffffff; }
  .planche figcaption { margin-top: 6px; font-size: 13px; color: var(--encre-douce); }
  .planche .credit { display: block; margin-top: 3px; font-size: 11px; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
