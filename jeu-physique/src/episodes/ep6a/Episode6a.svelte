<!--
  ÉPISODE 6a — « L'HORLOGE QUI RETARDE »
  ======================================
  Le chef d'orchestre de l'épisode 6a. Question de départ, posée à la porte du 5b : « Un
  pendule échange de la hauteur contre de la vitesse. Est-ce le même oscillateur, déguisé ? »
  Le 6a répond pour la PÉRIODE ; le 6b répondra pour l'énergie.

  Le niveau « prouver » (la proportion des triangles, écrite) est FACULTATIF : il se joue à
  l'intérieur de la scène 3 (décision de Jérôme du 20 novembre 2026).
  Titres en deux temps : « L'horloge qui retarde », puis « Le pendule » à la trouvaille.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import Scene1Pari from "./Scene1Pari.svelte";
  import Scene2Explorer from "./Scene2Explorer.svelte";
  import Scene3Fleches from "./Scene3Fleches.svelte";
  import Scene4Formule from "./Scene4Formule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { carnetSimule } from "./carnet.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "pari", "explorer", "fleches", "formule", "defi", "trouvaille", "carte", "porte"];

  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep6a");
  });

  // Le carnet : le pari ; le tableau des mesures (longueur, durée, période) ; la pente ;
  // la raideur équivalente ; g mesurée ; le résultat du défi.
  const CARNET_VIDE = { pari: null, mesures: [], pente: null, raideur: null, pesanteur: null, preuveFaite: false };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep6a-formule » ouvre directement la scène de la formule.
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

<EnTete numero="Épisode 6a" titre={nomConnu ? "Le pendule" : "L'horloge qui retarde"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <Scene1Pari auContinuer={etapeFinie} />
  {:else if etape === "explorer"}
    <Scene2Explorer {carnet} auContinuer={etapeFinie} />
  {:else if etape === "fleches"}
    <Scene3Fleches auContinuer={etapeFinie} />
  {:else if etape === "formule"}
    <Scene4Formule {carnet} auContinuer={etapeFinie} />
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
