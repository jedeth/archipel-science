<!--
  ÉPISODE M2 — ÉTAPE 10 : « CARTE SOUVENIR »
  ==========================================
  LIGNE-MESURE.md, 4.1, étape 10, et 4.4 : les deux récits, côte à côte.
    - le récit d'Hiéronyme (rapporté par Diogène Laërce) : la première méthode du joueur ;
    - le récit de Plutarque : la seconde ;
    - « vrai ou légende ? » : Thalès a-t-il mesuré la pyramide ? On ne sait pas ;
    - un bonus : un nom, deux théorèmes ; l'éclipse.

  PAS D'IMAGE : aucune n'a été cherchée ni vérifiée. Les textes et leurs sources sont dans
  histoire.js.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { RECITS, VRAI_OU_LEGENDE, BONUS, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

  let { auContinuer } = $props();

  // Les trois avis possibles sur la carte « vrai ou légende ? ».
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" },
    { id: "inconnu", texte: "On ne sait pas" }
  ];
  let avis = $state(null);

  // Toutes les sources de l'épisode : celles de la première partie, puis celles de la carte.
  const TOUTES_LES_SOURCES = [...SOURCES, ...SOURCES_DE_LA_CARTE];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  {#each RECITS as recit (recit.titre)}
    <div class="carte">
      <p class="date">{recit.titre}</p>
      <p class="quand">{recit.date}</p>
      <p>{recit.texte}</p>
      <p class="methode">{recit.methode}</p>
    </div>
  {/each}

  <div class="carte">
    <p class="date">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="verdict" aria-live="polite"><strong>On ne sait pas.</strong> {VRAI_OU_LEGENDE.explication}</p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">{BONUS.titre}</p>
      <p>{BONUS.texte}</p>
      <p>{BONUS.suite}</p>
    </div>
    <details class="sources">
      <summary>Les sources de cette carte</summary>
      <ul>
        {#each TOUTES_LES_SOURCES as source (source.affirmation)}
          <li>{source.affirmation} <em>{source.source}, consulté le {source.consulteLe}.</em></li>
        {/each}
      </ul>
    </details>
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    </div>
  {:else}
    <p class="ecran-note">Donne ton avis sur la carte « vrai ou légende ? ».</p>
  {/if}
</div>

<style>
  .carte-souvenir { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .carte { margin-bottom: 12px; padding: 12px; border: 2px solid var(--admise); border-radius: 14px; background: var(--carte); font-size: 15px; }
  .carte p { margin: 0 0 8px 0; }
  .date { font-size: 13px; font-weight: 700; color: var(--admise); }
  .quand { font-size: 13px; color: var(--encre-douce); }
  .methode { font-weight: 600; }
  .affirmation { font-style: italic; }
  .verdict { margin-top: 10px !important; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
