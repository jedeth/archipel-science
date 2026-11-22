<!--
  ÉPISODE 1 — « LE RESSORT DE HOOKE »
  ===================================
  Ce composant est le chef d'orchestre de l'épisode 1. Il fait trois choses :
    1. afficher l'en-tête de l'épisode ;
    2. montrer l'étape en cours, et passer à la suivante quand elle est finie ;
    3. garder le CARNET de l'épisode : ce que chaque scène a établi et dont les
       suivantes ont besoin (les mesures de la scène 1, la valeur de k de la scène 3…).

  Chaque étape est un composant à part, rangé dans ce même dossier.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Suspendre from "./Scene1Suspendre.svelte";
  import Scene2Fleches from "./Scene2Fleches.svelte";
  import Scene3Formule from "./Scene3Formule.svelte";
  import Scene4Defi from "./Scene4Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { carnetSimule, pointsDuCarnet } from "./donnees.js";

  // Ce que le composant parent (App) nous donne :
  //   etapeDeDepart : (développement) le nom d'une étape à ouvrir directement, ou null ;
  //   auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // ---- Les étapes de l'épisode, dans l'ordre ----------------------------------
  // C'est l'ordre de la « matrice d'un épisode » du cadrage : accroche, dispositif,
  // échauffement, puis les quatre scènes, la trouvaille, la carte souvenir et la porte.
  const ETAPES = [
    "accroche", "dispositif", "echauffement",
    "scene1", "scene2", "scene3", "scene4",
    "trouvaille", "carte", "porte"
  ];

  // L'étape affichée : un des noms de la liste ci-dessus.
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep1");
  });

  // ---- Le carnet de l'épisode -------------------------------------------------
  // $state.raw : une boîte surveillée dont on remplace tout le contenu d'un coup.
  //   lectureAVide, mesures : établis par la scène 1 ;
  //   g, forces, k          : établis par la scène 3.
  let carnet = $state.raw({ lectureAVide: null, mesures: [], g: null, forces: [], k: null });

  // Une scène est finie. Elle peut transmettre des « pages » à ajouter au carnet
  // (ou rien du tout), puis on passe à l'étape suivante.
  // { ...carnet, ...pages } fabrique un nouveau carnet : l'ancien, complété par les pages.
  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) {
      etape = ETAPES[numero + 1];
    }
    // Le bouton « Continuer » est souvent en bas de l'écran : on remonte tout en haut,
    // sinon l'étape suivante s'ouvrirait sur sa partie basse.
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, une adresse qui finit par « #ep1-scene3 »
  // ouvre directement la scène 3, avec un carnet rempli comme si les scènes précédentes
  // avaient été jouées (c'est App qui lit l'adresse et nous transmet « scene3 »).
  // Dans l'application installée sur le téléphone, ce raccourci n'a aucun effet.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = carnetSimule();
    etape = etapeDeDepart;
  }

  // Le joueur veut rejouer l'épisode : on vide le carnet et on revient à la première étape.
  function recommencerLEpisode() {
    carnet = { lectureAVide: null, mesures: [], g: null, forces: [], k: null };
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  // Le titre affiché en haut de l'écran. « Découverte avant le nom » : le nom du savant
  // n'apparaît dans le titre qu'à partir de la trouvaille, quand le joueur l'a appris.
  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 1" titre={nomConnu ? "Le ressort de Hooke" : "Le message codé"} {auQuitter} />

<main>
  <!-- () => etapeFinie() : une petite fonction qui appelle etapeFinie sans rien lui transmettre.
       Écrire seulement « etapeFinie » lui transmettrait l'événement du clic à la place des pages. -->
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auCommencer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Suspendre auContinuer={etapeFinie} />
  {:else if etape === "scene2"}
    <Scene2Fleches points={pointsDuCarnet(carnet.mesures)} auContinuer={() => etapeFinie()} />
  {:else if etape === "scene3"}
    <Scene3Formule {carnet} auContinuer={etapeFinie} />
  {:else if etape === "scene4"}
    <Scene4Defi {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
