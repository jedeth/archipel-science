<!--
  ÉPISODE C4 — « POURQUOI H₂O ET PAS HO ? »
  =========================================
  Le chef d'orchestre du dernier épisode de la ligne de l'eau : un épisode d'ENQUÊTE, en
  quatre étapes datées (Dalton 1808, Gay-Lussac 1808-1810, Avogadro 1811 et l'ammoniac,
  Karlsruhe 1860). Question
  de départ, posée à la porte de C3 : « Qui a tranché, H₂O ou HO ? »
  Titres en deux temps : « L'enquête de l'eau », puis « Pourquoi H₂O et pas HO ? ».
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import EtapeDalton from "./EtapeDalton.svelte";
  import EtapeGayLussac from "./EtapeGayLussac.svelte";
  import EtapeAvogadro from "./EtapeAvogadro.svelte";
  import EtapeKarlsruhe from "./EtapeKarlsruhe.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_DE_L_ECHAUFFEMENT } from "./donnees.js";
  import { progression } from "../../lib/progression.svelte.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Relecture du 22/11 : l'ammoniac (le défi) passe avant Karlsruhe, il verrouille le comptage.
  const ETAPES = ["accroche", "dispositif", "echauffement", "dalton", "gaylussac", "avogadro", "defi", "karlsruhe", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS : arrivé à la porte, l'épisode est « traversé » (voir C1).
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("c4");
  });

  function etapeFinie() {
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #c4-avogadro » ouvre directement l'étape d'Avogadro.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) { etape = etapeDeDepart; }

  function recommencerLEpisode() {
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode C4" titre={nomConnu ? "Pourquoi H₂O et pas HO ?" : "L'enquête de l'eau"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={etapeFinie} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={etapeFinie} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_DE_L_ECHAUFFEMENT} auContinuer={etapeFinie} />
  {:else if etape === "dalton"}
    <EtapeDalton auContinuer={etapeFinie} />
  {:else if etape === "gaylussac"}
    <EtapeGayLussac auContinuer={etapeFinie} />
  {:else if etape === "avogadro"}
    <EtapeAvogadro auContinuer={etapeFinie} />
  {:else if etape === "karlsruhe"}
    <EtapeKarlsruhe auContinuer={etapeFinie} />
  {:else if etape === "defi"}
    <Defi auContinuer={etapeFinie} />
  {:else if etape === "trouvaille"}
    <Trouvaille auContinuer={etapeFinie} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={etapeFinie} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
