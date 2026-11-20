<!--
  ÉPISODE 3b — ÉTAPE « CARTE SOUVENIR »
  =====================================
  Matrice d'un épisode, étape 10 : « l'anecdote, son image sourcée, parfois un « vrai ou
  légende ? » ». CADRAGE.md : « la chaise oscillante de Skylab. Bonus : sur la Lune, le
  ressort garde sa période, le pendule ralentit. »

  RÈGLE : « une anecdote porte toujours un calcul ou une idée ». Le « vrai ou légende ? »
  porte un calcul : la pesanteur à 435 km d'altitude, calculée par l'application.

  L'IMAGE est une photo de la NASA (domaine public) : Alan Bean, commandant de Skylab 3, sur
  la chaise, en 1973. Son crédit est tenu dans CREDITS-IMAGES.md.

  Les faits et leurs sources sont rangés dans histoire.js.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    ANNEE, STATION, VRAI_OU_LEGENDE, CHAISE_DE_SKYLAB, EXPERIENCE_DU_LYCEEN,
    BALANCE_D_INERTIE, BONUS_DE_LA_LUNE, SOURCES, pesanteurALaStation
  } from "./histoire.js";

  let { auContinuer } = $props();

  let avis = $state(null);
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];

  // La pesanteur à l'altitude de la station, et sa part de celle du sol.
  const g = pesanteurALaStation();
  const part = Math.round((100 * g) / STATION.gAuSol);
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">Skylab, {ANNEE}</p>
    <figure class="photo">
      <img src="images/skylab-1973-bean-chaise.jpg" width="379" height="213"
           alt="Photo en couleurs : un astronaute assis, les genoux repliés, sanglé dans une chaise métallique au milieu d'un cadre, à l'intérieur de la station Skylab." />
      <figcaption>
        Alan Bean, commandant de Skylab 3, se pèse sur la chaise, en 1973.
        <span class="credit">Photo NASA, domaine public, par Wikimedia Commons.</span>
      </figcaption>
    </figure>
    <p>{CHAISE_DE_SKYLAB.texte}</p>
    <p>{CHAISE_DE_SKYLAB.calcul}</p>
    <p>{CHAISE_DE_SKYLAB.resultat}</p>
  </div>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null}
           auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <p class="verdict">
        <!-- La réponse est d'abord reprise : le joueur voit où son avis l'a mené. -->
        <strong>{avis.id === VRAI_OU_LEGENDE.reponse
          ? "Légende, en effet."
          : "Légende : la balance qui flotte trompe tout le monde."}</strong>
        {VRAI_OU_LEGENDE.explication}
      </p>
      <p class="calcul">
        Le calcul : la pesanteur faiblit comme l'inverse du carré de la distance au centre de
        la Terre. À {STATION.altitudeEnKm} km de haut, on est à
        {STATION.rayonDeLaTerreEnKm + STATION.altitudeEnKm} km du centre, au lieu de
        {STATION.rayonDeLaTerreEnKm}. La pesanteur vaut donc
        {formaterNombre(STATION.gAuSol, 2)} × ({STATION.rayonDeLaTerreEnKm} / {STATION.rayonDeLaTerreEnKm + STATION.altitudeEnKm})²
        ≈ {formaterNombre(g, 1)} N/kg : {part} % de celle du sol.
      </p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">1972 : un lycéen dans l'espace</p>
      <p>{EXPERIENCE_DU_LYCEEN.texte}</p>
    </div>

    <div class="carte">
      <p class="date">À fabriquer chez toi</p>
      <p>{BALANCE_D_INERTIE.texte}</p>
    </div>

    <div class="carte">
      <p class="date">Et sur la Lune ?</p>
      <p>{BONUS_DE_LA_LUNE.texte}</p>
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

  .photo {
    margin: 0 0 10px 0;
    text-align: center;
  }

  .photo img {
    width: 100%;
    max-width: 379px;
    height: auto;
    border-radius: 6px;
  }

  .photo figcaption {
    margin-top: 6px;
    font-size: 13px;
    color: var(--encre-douce);
  }

  .photo .credit {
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
