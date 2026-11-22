<!--
  ÉPISODE C2 — « REFAIRE L'EAU »
  ==============================
  Le chef d'orchestre du deuxième épisode de la ligne de l'eau. Question de départ, posée à
  la porte de C1 : « Si on refait l'eau, que récupère-t-on ? » Titres en deux temps : « Deux
  gaz qui font de l'eau », puis « Refaire l'eau ».
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import SceneRefaire from "./SceneRefaire.svelte";
  import SceneCuillere from "./SceneCuillere.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_DE_L_ECHAUFFEMENT } from "./donnees.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "refaire", "cuillere", "formule", "defi", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("c2");
  });

  function etapeFinie() {
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #c2-refaire » ouvre directement la paillasse.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) { etape = etapeDeDepart; }

  function recommencerLEpisode() {
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode C2" titre={nomConnu ? "Refaire l'eau" : "Deux gaz qui font de l'eau"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={etapeFinie} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={etapeFinie} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_DE_L_ECHAUFFEMENT} auContinuer={etapeFinie} />
  {:else if etape === "refaire"}
    <SceneRefaire auContinuer={etapeFinie} />
  {:else if etape === "cuillere"}
    <SceneCuillere auContinuer={etapeFinie} />
  {:else if etape === "formule"}
    <SceneFormule auContinuer={etapeFinie} />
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
