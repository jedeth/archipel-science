<!--
  ÉPISODE C3 — « LA FLAMME QUI FABRIQUE DE L'EAU »
  ================================================
  Le chef d'orchestre du troisième épisode de la ligne de l'eau. Question de départ, posée à
  la porte de C2 : « Pourquoi une casserole froide se couvre-t-elle de buée au-dessus de la
  flamme ? » Titres en deux temps : « La buée sous la casserole », puis « La flamme qui
  fabrique de l'eau ».
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import SceneBuee from "./SceneBuee.svelte";
  import SceneBrule from "./SceneBrule.svelte";
  import Bilan from "./Bilan.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_DE_L_ECHAUFFEMENT } from "./donnees.js";
  import { progression } from "../../lib/progression.svelte.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "buee", "bruler", "bilan", "formule", "defi", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS : arrivé à la porte, l'épisode est « traversé » (voir C1).
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("c3");
  });
  let carnet = $state.raw({ pari: null });

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #c3-bruler » ouvre directement la paillasse.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) { etape = etapeDeDepart; }

  function recommencerLEpisode() {
    carnet = { pari: null };
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode C3" titre={nomConnu ? "La flamme qui fabrique de l'eau" : "La buée sous la casserole"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_DE_L_ECHAUFFEMENT} auContinuer={() => etapeFinie()} />
  {:else if etape === "buee"}
    <SceneBuee auContinuer={etapeFinie} />
  {:else if etape === "bruler"}
    <SceneBrule auContinuer={etapeFinie} />
  {:else if etape === "bilan"}
    <Bilan auContinuer={() => etapeFinie()} />
  {:else if etape === "formule"}
    <SceneFormule auContinuer={() => etapeFinie()} />
  {:else if etape === "defi"}
    <Defi auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
