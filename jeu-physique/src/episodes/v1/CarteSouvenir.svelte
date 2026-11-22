<!--
  ÉPISODE V1 — ÉTAPE 11 : « CARTE SOUVENIR »
  ==========================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 10 :
    - Huygens, la lettre du 26 février 1665, la barre posée sur deux dossiers de chaises ;
    - une carte « vrai ou légende ? » : Huygens a-t-il compris tout de suite que la barre
      portait la sympathie ? (C'est la réponse à la question de l'accroche.)
    - un bonus : l'expérience refaite à Georgia Tech, et ce qui sépare nos deux masses de
      deux vraies horloges (« ce qu'on admet »).

  PAS D'IMAGE : aucune n'a été cherchée ni vérifiée. Les textes et leurs sources sont dans
  histoire.js.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { HUYGENS, VRAI_OU_LEGENDE, BONUS, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

  let { auContinuer } = $props();

  // Les deux avis possibles sur une carte « vrai ou légende ? ».
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];

  // L'avis du joueur sur chaque carte : un objet dont les clés sont les noms des cartes.
  let avis = $state({});
  // Toutes les cartes ont-elles reçu un avis ? "every" : la condition est-elle vraie pour toutes ?
  let toutVu = $derived(VRAI_OU_LEGENDE.every((carte) => avis[carte.id] !== undefined));

  // Toutes les sources de l'épisode : celles de la première partie, puis celles de la carte.
  const TOUTES_LES_SOURCES = [...SOURCES, ...SOURCES_DE_LA_CARTE];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">{HUYGENS.titre}</p>
    <p>{HUYGENS.texte}</p>
    <p class="suite">{HUYGENS.suite}</p>
  </div>

  {#each VRAI_OU_LEGENDE as carte (carte.id)}
    <div class="carte">
      <p class="date">Vrai ou légende ?</p>
      <p class="affirmation">{carte.affirmation}</p>
      <!-- « ?? null » : si le joueur n'a pas encore donné son avis, on passe null. -->
      <Choix reponses={AVIS} choisie={avis[carte.id] ?? null} bloque={avis[carte.id] !== undefined} auChoisir={(reponse) => { avis[carte.id] = reponse; }} />
      {#if avis[carte.id] !== undefined}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="verdict" aria-live="polite"><strong>{carte.verdict}</strong> {carte.explication}</p>
      {/if}
    </div>
  {/each}

  {#if toutVu}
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
  .suite { font-weight: 600; }
  .affirmation { font-style: italic; }
  .verdict { margin-top: 10px !important; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
