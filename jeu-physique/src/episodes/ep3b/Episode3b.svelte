<!--
  ÉPISODE 3b — « PESER UN ASTRONAUTE »
  ====================================
  Ce composant est le chef d'orchestre de l'épisode 3b. Comme ceux des épisodes précédents, il :
    1. affiche l'en-tête de l'épisode ;
    2. montre l'étape en cours, et passe à la suivante quand elle est finie ;
    3. garde le CARNET de l'épisode : ce que chaque scène a établi et dont les
       suivantes ont besoin (les quotients de la scène 2, la masse du défi).

  CADRAGE.md, épisode 3b. Question de départ, posée à la porte de l'épisode 3a :
  « Peut-on prévoir la période sans la mesurer ? »

  Titre retenu par Jérôme (19 novembre 2026) : « Peser un astronaute ». « Découverte avant
  le nom » : le titre ne devient « La formule de la période » qu'à la trouvaille.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Unites from "./Scene1Unites.svelte";
  import Scene2Nombre from "./Scene2Nombre.svelte";
  import Scene3Isoler from "./Scene3Isoler.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { carnetSimule } from "./donnees.js";

  // Ce que le composant parent (App) nous donne :
  //   etapeDeDepart : (développement) le nom d'une étape à ouvrir directement, ou null ;
  //   auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // ---- Les étapes de l'épisode, dans l'ordre ----------------------------------
  const ETAPES = [
    "accroche", "dispositif", "echauffement", "scene1", "scene2", "scene3", "defi",
    "trouvaille", "carte", "porte"
  ];

  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep3b");
  });

  // ---- Le carnet de l'épisode -------------------------------------------------
  //   mesures             : les huit mesures de la scène 2, chacune avec son quotient ;
  //   masseDeLAstronaute  : la masse trouvée au défi (une valeur calculée), ou null.
  const CARNET_VIDE = { mesures: [], masseDeLAstronaute: null };
  let carnet = $state.raw(CARNET_VIDE);

  // Une scène est finie : elle transmet ses « pages » au carnet, on passe à la suivante.
  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) {
      etape = ETAPES[numero + 1];
    }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep3b-scene3 » ouvre directement la scène 3, avec un
  // carnet rempli comme si les scènes précédentes avaient été jouées.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = carnetSimule();
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 3b" titre={nomConnu ? "La formule de la période" : "Peser un astronaute"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Unites auContinuer={() => etapeFinie()} />
  {:else if etape === "scene2"}
    <Scene2Nombre auContinuer={etapeFinie} />
  {:else if etape === "scene3"}
    <Scene3Isoler auContinuer={() => etapeFinie()} />
  {:else if etape === "defi"}
    <Defi auContinuer={etapeFinie} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
