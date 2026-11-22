<!--
  ÉPISODE 7a — « LA LIAISON-RESSORT »
  ===================================
  Le chef d'orchestre de l'épisode 7a. Question de départ, posée à la porte du 6b : « Entre
  deux atomes accrochés l'un à l'autre, y a-t-il aussi un ressort ? »
  Titres en deux temps : « La lumière invisible », puis « La liaison-ressort ».
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneRythme from "./SceneRythme.svelte";
  import SceneMur from "./SceneMur.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";
  import { carnetSimule } from "./carnet.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "pari", "rythme", "mur", "formule", "defi", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep7a");
  });

  const CARNET_VIDE = { pari: null, frequence: null, periode: null, raideur: null, masseReduite: false };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep7a-formule » ouvre directement la scène de la formule,
  // avec un carnet rempli comme si les scènes précédentes avaient été jouées.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { ...carnetSimule(), pari: REPONSES_DU_PARI[2] };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 7a" titre={nomConnu ? "La liaison-ressort" : "La lumière invisible"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <ScenePari auContinuer={etapeFinie} />
  {:else if etape === "rythme"}
    <SceneRythme {carnet} auContinuer={etapeFinie} />
  {:else if etape === "mur"}
    <SceneMur auContinuer={etapeFinie} />
  {:else if etape === "formule"}
    <SceneFormule {carnet} auContinuer={etapeFinie} />
  {:else if etape === "defi"}
    <Defi {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
