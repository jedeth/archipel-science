<!--
  ÉPISODE 3a — « MASSE ET RAIDEUR »
  =================================
  Ce composant est le chef d'orchestre de l'épisode 3a. Comme ceux des épisodes 1 et 2, il :
    1. affiche l'en-tête de l'épisode ;
    2. montre l'étape en cours, et passe à la suivante quand elle est finie ;
    3. garde le CARNET de l'épisode : ce que chaque scène a établi et dont les
       suivantes ont besoin (le pari, les huit mesures).

  CADRAGE.md, épisode 3a. Question de départ, posée à la porte de l'épisode 2 :
  « L'amplitude ne change rien. Alors qu'est-ce qui change la période ? »

  Décisions de Jérôme (19 novembre 2026) : ni accroche historique, ni carte souvenir.
  L'épisode s'ouvre donc sur le dispositif, et se ferme sur la trouvaille et la porte.

  ÉTAT DU CODE : les tranches 1 et 2 contiennent le dispositif, l'échauffement et les
  scènes 1 et 2. Les étapes suivantes affichent pour l'instant un écran d'attente.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Pari from "./Scene1Pari.svelte";
  import Scene2Explorer from "./Scene2Explorer.svelte";
  import { carnetSimule } from "./donnees.js";

  // Ce que le composant parent (App) nous donne :
  //   etapeDeDepart : (développement) le nom d'une étape à ouvrir directement, ou null ;
  //   auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // ---- Les étapes de l'épisode, dans l'ordre ----------------------------------
  const ETAPES = ["dispositif", "echauffement", "scene1", "scene2", "scene3", "trouvaille", "porte"];

  // L'étape affichée : un des noms de la liste ci-dessus.
  let etape = $state(ETAPES[0]);

  // ---- Le carnet de l'épisode -------------------------------------------------
  // $state.raw : une boîte surveillée dont on remplace tout le contenu d'un coup.
  //   pari    : établi par la scène 1 ;
  //   mesures : les mesures de la scène 2, { raideur, masse, duree, periode }.
  const CARNET_VIDE = { pari: null, mesures: [] };
  let carnet = $state.raw(CARNET_VIDE);

  // Une scène est finie. Elle peut transmettre des « pages » à ajouter au carnet
  // (ou rien du tout), puis on passe à l'étape suivante.
  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) {
      etape = ETAPES[numero + 1];
    }
    // Le bouton « Continuer » est souvent en bas de l'écran : on remonte tout en haut.
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, une adresse qui finit par « #ep3a-scene2 »
  // ouvre directement la scène 2, avec un carnet rempli comme si les scènes précédentes
  // avaient été jouées. Dans l'application installée sur le téléphone, il n'a aucun effet.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = carnetSimule();
    etape = etapeDeDepart;
  }

  // Le titre affiché en haut de l'écran. « Découverte avant le nom » : les mots « masse et
  // raideur » n'apparaissent dans le titre qu'à partir de la trouvaille.
  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 3a" titre={nomConnu ? "Masse et raideur" : "Le jeu de masses"} {auQuitter} />

<main>
  <!-- () => etapeFinie() : une petite fonction qui appelle etapeFinie sans rien lui transmettre.
       Écrire seulement « etapeFinie » lui transmettrait l'événement du clic à la place des pages. -->
  {#if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Pari auContinuer={etapeFinie} />
  {:else if etape === "scene2"}
    <Scene2Explorer pari={carnet.pari} auContinuer={etapeFinie} />
  {:else}
    <!-- ÉCRAN D'ATTENTE : les étapes suivantes ne sont pas encore écrites. -->
    <div class="ecran attente">
      <h2>La suite arrive</h2>
      <p>
        Tu as fait {carnet.mesures.length} mesures. La scène des flèches n'est pas encore
        écrite : elle arrive avec la prochaine version de l'application.
      </p>
      {#if auQuitter !== null}
        <button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>
      {/if}
    </div>
  {/if}
</main>

<style>
  .attente {
    padding: 4px 16px 24px 16px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }
</style>
