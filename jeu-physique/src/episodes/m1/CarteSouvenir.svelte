<!--
  ÉPISODE M1 — ÉTAPE 10 : « CARTE SOUVENIR »
  ==========================================
  LIGNE-MESURE.md, 3.4, étape 10 :
    - carte principale : la tablette Plimpton 322 (« on ne sait pas à quoi elle servait ») ;
    - carte bonus : la tablette d'écolier YBC 7289 et son nombre « 1 ; 24, 51, 10 » ;
    - « vrai ou légende ? » : la corde à 12 nœuds des Égyptiens ; la preuve d'un président.

  PAS D'IMAGE : la photographie de la tablette attend que sa licence soit vérifiée. Les
  textes et leurs sources sont dans histoire.js.

  Chaque carte « vrai ou légende ? » se joue : le joueur donne son avis, puis lit le verdict.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { TABLETTE, BONUS, VRAI_OU_LEGENDE, SOURCES, SOURCES_DE_LA_CARTE } from "./histoire.js";

  let { auContinuer } = $props();

  // Les deux avis possibles sur une carte « vrai ou légende ? ».
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];

  // L'avis du joueur sur chaque carte : un objet dont les clés sont les noms des cartes.
  //   { corde: (un des AVIS), garfield: (un des AVIS) }
  let avis = $state({});
  // Toutes les cartes ont-elles reçu un avis ?
  let toutVu = $derived(VRAI_OU_LEGENDE.every((carte) => avis[carte.id] !== undefined));

  // Toutes les sources de l'épisode : celles de la première partie, puis celles de la carte.
  const TOUTES_LES_SOURCES = [...SOURCES, ...SOURCES_DE_LA_CARTE];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">{TABLETTE.titre}</p>
    <p>{TABLETTE.texte}</p>
    <p>{TABLETTE.suite}</p>
    <p class="doute">{TABLETTE.doute}</p>
  </div>

  <div class="carte">
    <p class="date">{BONUS.titre}</p>
    <p>{BONUS.texte}</p>
    <p class="calcul">{BONUS.calcul}</p>
  </div>

  {#each VRAI_OU_LEGENDE as carte (carte.id)}
    <div class="carte">
      <p class="date">Vrai ou légende ?</p>
      <p class="affirmation">« {carte.affirmation} »</p>
      <Choix reponses={AVIS} choisie={avis[carte.id] ?? null} bloque={avis[carte.id] !== undefined} auChoisir={(reponse) => { avis[carte.id] = reponse; }} />
      {#if avis[carte.id] !== undefined}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="verdict" aria-live="polite">
          <strong>{carte.reponse === "vrai" ? "C'est vrai." : "C'est une légende."}</strong>
          {carte.explication}
        </p>
      {/if}
    </div>
  {/each}

  {#if toutVu}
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
    <p class="ecran-note">Donne ton avis sur chaque carte « vrai ou légende ? ».</p>
  {/if}
</div>

<style>
  .carte-souvenir { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .carte { margin-bottom: 12px; padding: 12px; border: 2px solid var(--admise); border-radius: 14px; background: var(--carte); font-size: 15px; }
  .carte p { margin: 0 0 8px 0; }
  .date { font-size: 13px; font-weight: 700; color: var(--admise); }
  .doute { font-weight: 600; }
  .affirmation { font-style: italic; }
  .calcul { font-size: 14px; padding-left: 8px; border-left: 3px solid var(--calculee); }
  .verdict { margin-top: 10px !important; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
