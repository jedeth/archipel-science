<!--
  ÉPISODE 7b — « L'HYDROGÈNE LOURD »
  ==================================
  Le chef d'orchestre de l'épisode 7b. Question de départ, posée à la porte du 7a : « Dans le
  spectre de D–Cl, où sera la raie ? »
  Titres en deux temps : « L'hydrogène lourd », puis « L'oscillateur harmonique » : le nom de
  toute la zone n'arrive qu'à la trouvaille (décision D15 recommandée).
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Rappel from "./Rappel.svelte";
  import Defi from "./Defi.svelte";
  import SceneCasse from "./SceneCasse.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["rappel", "defi", "casse", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep7b");
  });

  const CARNET_VIDE = { pari: null, prevision: null };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep7b-casse » ouvre directement la liaison qui casse.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) { etape = etapeDeDepart; }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 7b" titre={nomConnu ? "L'oscillateur harmonique" : "L'hydrogène lourd"} {auQuitter} />

<main>
  {#if etape === "rappel"}
    <Rappel auContinuer={() => etapeFinie()} />
  {:else if etape === "defi"}
    <Defi auContinuer={etapeFinie} />
  {:else if etape === "casse"}
    <SceneCasse auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
