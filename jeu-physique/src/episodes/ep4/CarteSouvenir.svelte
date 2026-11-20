<!--
  ÉPISODE 4 — ÉTAPE « CARTE SOUVENIR »
  ====================================
  Matrice d'un épisode, étape 10. CADRAGE.md : « les croquis de Galilée dans le Sidereus
  Nuncius (1610). Bonus : Rømer, 1676, et la vitesse finie de la lumière. »
  Décision de Jérôme (20 novembre 2026) : la carte « vrai ou légende ? » porte sur le faux
  manuscrit de l'université du Michigan.

  L'IMAGE est la page des 13 et 15 janvier 1610 du livre lui-même, dans l'exemplaire numérisé
  de la Smithsonian (CC0). Son crédit est tenu dans CREDITS-IMAGES.md.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { ANNEE, CROQUIS, VRAI_OU_LEGENDE, ROMER, SOURCES } from "./histoire.js";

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
    <p class="date">Padoue, {ANNEE}</p>
    <figure class="planche">
      <img src="images/galilee-1610-sidereus-13-15-janvier.jpg" width="855" height="572"
           alt="Page imprimée en latin. Deux croquis y sont gravés : un petit cercle, Jupiter, et des étoiles alignées de part et d'autre, entre les mots « Ori. » à gauche et « Occ. » à droite." />
      <figcaption>
        Une page du Sidereus Nuncius, 1610. En haut : « Le treizième jour, pour la première
        fois, j'ai vu quatre petites étoiles », trois à l'ouest, une à l'est. En bas, le 15
        janvier : quatre, toutes à l'ouest. « Ori. » : l'orient, l'est ; « Occ. » : l'occident.
        <span class="credit">Galilée, 1610. Exemplaire des Smithsonian Libraries, domaine public (CC0).</span>
      </figcaption>
    </figure>
    <p>{CROQUIS.texte}</p>
    <p>{CROQUIS.publication}</p>
    <p class="calcul">{CROQUIS.calcul}</p>
  </div>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null}
           auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <p class="verdict">
        <strong>{avis.id === VRAI_OU_LEGENDE.reponse ? "Légende, en effet." : "Légende : l'université elle-même y a cru pendant près d'un siècle."}</strong>
        {VRAI_OU_LEGENDE.explication}
      </p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">1676 : la lumière prend son temps</p>
      <p>{ROMER.texte}</p>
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
  .carte-souvenir {
    padding: 4px 12px 24px 12px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .carte {
    margin-bottom: 12px;
    padding: 12px;
    border: 2px solid var(--admise);
    border-radius: 14px;
    background: var(--carte);
    font-size: 15px;
  }

  .carte p {
    margin: 0 0 8px 0;
  }

  .date, .titre-vol {
    font-size: 13px;
    font-weight: 700;
    color: var(--admise);
  }

  .affirmation {
    font-style: italic;
  }

  .verdict {
    margin-top: 10px !important;
  }

  .calcul {
    font-size: 14px;
    padding-left: 8px;
    border-left: 3px solid var(--calculee);
  }

  .planche {
    margin: 0 0 10px 0;
    text-align: center;
  }

  .planche img {
    width: 100%;
    height: auto;
    border: 1px solid var(--trait);
    border-radius: 6px;
  }

  .planche figcaption {
    margin-top: 6px;
    font-size: 13px;
    color: var(--encre-douce);
  }

  .planche .credit {
    display: block;
    margin-top: 3px;
    font-size: 11px;
  }

  .sources {
    margin-bottom: 12px;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--carte);
    font-size: 12px;
  }

  .sources summary {
    padding: 7px 0;
    font-weight: 700;
    color: var(--encre-douce);
    cursor: pointer;
  }

  .sources ul {
    margin: 4px 0;
    padding-left: 16px;
  }

  .sources li {
    margin-bottom: 6px;
  }
</style>
