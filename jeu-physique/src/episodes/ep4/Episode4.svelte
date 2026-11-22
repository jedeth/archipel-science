<!--
  ÉPISODE 4 — « LES LUNES DE JUPITER »
  ====================================
  Le chef d'orchestre de l'épisode 4. Comme ceux des épisodes précédents, il affiche
  l'en-tête, montre l'étape en cours, passe à la suivante, et garde le CARNET de l'épisode.

  CADRAGE.md, épisode 4. Question de départ, posée à la porte de l'épisode 3b :
  « Pourquoi le nombre du cercle se cache-t-il dans un ressort ? »

  LE NIVEAU « PROUVER » EST FACULTATIF (décision de Jérôme, 20 novembre 2026) : à la fin de
  la scène 2, le joueur choisit « Passer au défi » ou « Prouver ». Les scènes 3 et 4 ne
  sont jouées que dans le second cas.

  Titres en deux temps : « Les lunes de Jupiter », puis « L'ombre du cercle » à partir de
  la trouvaille (« découverte avant le nom »).
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Superposer from "./Scene1Superposer.svelte";
  import Scene2Fleches from "./Scene2Fleches.svelte";
  import Scene3Vitesses from "./Scene3Vitesses.svelte";
  import Scene4Preuve from "./Scene4Preuve.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { carnetSimule } from "./donnees.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = [
    "accroche", "dispositif", "echauffement", "scene1", "scene2", "scene3", "scene4",
    "defi", "trouvaille", "carte", "porte"
  ];

  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep4");
  });

  // Le carnet de l'épisode :
  //   pariDeLAccroche, pariDeLaScene1 : les paris ;
  //   mesuresDeLaScene1 : les deux durées chronométrées (cinq tours, cinq allers-retours) ;
  //   prouver : le joueur a-t-il choisi le niveau « prouver » ? preuveFaite : l'a-t-il fini ?
  //   ecartDuDefi : l'écart lu au sixième de la période.
  const CARNET_VIDE = { pariDeLAccroche: null, pariDeLaScene1: null, mesuresDeLaScene1: null, prouver: false, preuveFaite: false, ecartDuDefi: null };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    let numero = ETAPES.indexOf(etape) + 1;
    // Sans « prouver », on saute les scènes 3 et 4.
    if (ETAPES[numero] === "scene3" && !carnet.prouver) {
      numero = ETAPES.indexOf("defi");
    }
    if (numero < ETAPES.length) {
      etape = ETAPES[numero];
    }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep4-scene3 » ouvre directement la scène 3, avec un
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

<EnTete numero="Épisode 4" titre={nomConnu ? "L'ombre du cercle" : "Les lunes de Jupiter"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={etapeFinie} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Superposer auContinuer={etapeFinie} />
  {:else if etape === "scene2"}
    <Scene2Fleches auContinuer={etapeFinie} />
  {:else if etape === "scene3"}
    <Scene3Vitesses {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "scene4"}
    <Scene4Preuve auContinuer={etapeFinie} />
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
