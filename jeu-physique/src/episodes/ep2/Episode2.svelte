<!--
  ÉPISODE 2 — « L'ISOCHRONISME »
  ==============================
  Ce composant est le chef d'orchestre de l'épisode 2. Comme celui de l'épisode 1, il :
    1. affiche l'en-tête de l'épisode ;
    2. montre l'étape en cours, et passe à la suivante quand elle est finie ;
    3. garde le CARNET de l'épisode : ce que chaque scène a établi et dont les
       suivantes ont besoin (le pari, la position de repos, les trois mesures).

  CADRAGE.md, épisode 2. Question de départ, posée à la porte de l'épisode 1 :
  « Tirée deux fois plus loin, la masse met-elle plus longtemps ? »

  L'application ne garde rien en mémoire d'un épisode à l'autre (décision de Jérôme,
  18 novembre 2026) : l'épisode 2 repose donc lui-même la question, dans sa scène 1.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import ScenePesanteur from "./ScenePesanteur.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Pari from "./Scene1Pari.svelte";
  import Scene2Chronometrer from "./Scene2Chronometrer.svelte";
  import Scene3Fleches from "./Scene3Fleches.svelte";
  import Scene3Formule from "./Scene3Formule.svelte";
  import Scene4Pendule from "./Scene4Pendule.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { carnetSimule } from "./donnees.js";

  // Ce que le composant parent (App) nous donne :
  //   etapeDeDepart : (développement) le nom d'une étape à ouvrir directement, ou null ;
  //   auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // ---- Les étapes de l'épisode, dans l'ordre ----------------------------------
  // L'ordre de la « matrice d'un épisode », avec deux particularités :
  //   - "pesanteur" : une scène ajoutée juste après le dispositif (décision de Jérôme) ;
  //   - "formule"   : la seconde moitié de la scène 3, rangée dans son propre fichier.
  const ETAPES = [
    "accroche", "dispositif", "pesanteur", "echauffement",
    "scene1", "scene2", "scene3", "formule", "scene4",
    "trouvaille", "carte", "porte"
  ];

  // L'étape affichée : un des noms de la liste ci-dessus.
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep2");
  });

  // ---- Le carnet de l'épisode -------------------------------------------------
  // $state.raw : une boîte surveillée dont on remplace tout le contenu d'un coup.
  //   pari           : établi par la scène 1 ;
  //   lectureDuRepos : la position de repos lue dans la scène 2 ;
  //   mesures        : les mesures de la scène 2, { amplitude, lectureDuLacher, duree, periode }.
  const CARNET_VIDE = { pari: null, lectureDuRepos: null, mesures: [] };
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

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, une adresse qui finit par « #ep2-scene3 »
  // ouvre directement la scène 3, avec un carnet rempli comme si les scènes précédentes
  // avaient été jouées. Dans l'application installée sur le téléphone, il n'a aucun effet.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = carnetSimule();
    etape = etapeDeDepart;
  }

  // Le joueur veut rejouer l'épisode : on vide le carnet et on revient à la première étape.
  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  // Le titre affiché en haut de l'écran. « Découverte avant le nom » : le mot
  // « isochronisme » n'apparaît dans le titre qu'à partir de la trouvaille.
  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 2" titre={nomConnu ? "L'isochronisme" : "Le lustre de Pise"} {auQuitter} />

<main>
  <!-- () => etapeFinie() : une petite fonction qui appelle etapeFinie sans rien lui transmettre.
       Écrire seulement « etapeFinie » lui transmettrait l'événement du clic à la place des pages. -->
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "pesanteur"}
    <ScenePesanteur auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Pari auContinuer={etapeFinie} />
  {:else if etape === "scene2"}
    <Scene2Chronometrer pari={carnet.pari} auContinuer={etapeFinie} />
  {:else if etape === "scene3"}
    <Scene3Fleches auContinuer={() => etapeFinie()} />
  {:else if etape === "formule"}
    <Scene3Formule auContinuer={() => etapeFinie()} />
  {:else if etape === "scene4"}
    <Scene4Pendule {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
