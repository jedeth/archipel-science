<!--
  ÉPISODE 6b — « LE CLOU DE GALILÉE »
  ===================================
  Le chef d'orchestre de l'épisode 6b. Question de départ, posée à la porte du 6a : « Pour
  lancer le pendule, tu as soulevé la bille. Où est allé cet effort ? »
  Titres en deux temps : « Le clou de Galilée », puis « Hauteur contre vitesse ».
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import SceneClou from "./SceneClou.svelte";
  import SceneEffort from "./SceneEffort.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "clou", "effort", "formule", "defi", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  const CARNET_VIDE = { pari: null, energie: null, vitesse: null };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep6b-formule » ouvre directement la scène de la formule.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { pari: REPONSES_DU_PARI[0], energie: null, vitesse: null };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 6b" titre={nomConnu ? "Hauteur contre vitesse" : "Le clou de Galilée"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "clou"}
    <SceneClou auContinuer={etapeFinie} />
  {:else if etape === "effort"}
    <SceneEffort auContinuer={etapeFinie} />
  {:else if etape === "formule"}
    <SceneFormule auContinuer={() => etapeFinie()} />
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
