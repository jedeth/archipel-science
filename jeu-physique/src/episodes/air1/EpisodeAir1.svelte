<!--
  ÎLE « LE POIDS DE L'AIR », ÉTAPE 1 — « L'AIR QUI APPUIE »
  =========================================================
  Le chef d'orchestre de la première étape de l'île. Question de départ : un verre plein
  d'eau, une carte posée dessus, on retourne et on lâche la carte. Pourquoi l'eau ne tombe
  pas ? Titres en deux temps : « Le verre retourné », puis « L'air qui appuie ».
  Scénario : LIGNE-AIR.md, à la racine du dépôt.

  TROIS SCÈNES, TROIS PARIS :
    - "retourne" : l'eau reste, même quand on penche le verre ;
    - "trou"     : un trou d'épingle dans le fond, et tout tombe : c'est l'air qui retenait ;
    - "pesee"    : Giac compte la poussée de l'air, cent fois plus forte qu'il ne faut.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import SceneRetourne from "./SceneRetourne.svelte";
  import SceneTrou from "./SceneTrou.svelte";
  import ScenePesee from "./ScenePesee.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { progression } from "../../lib/progression.svelte.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "retourne", "trou", "pesee", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS : arrivé à la porte, l'étape est « traversée » (voir C1).
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("air1");
  });
  let carnet = $state.raw({ pari: null });

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #air1-pesee » ouvre directement la pesée.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) { etape = etapeDeDepart; }

  function recommencerLEpisode() {
    carnet = { pari: null };
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Étape 1" titre={nomConnu ? "L'air qui appuie" : "Le verre retourné"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "retourne"}
    <SceneRetourne auContinuer={etapeFinie} />
  {:else if etape === "trou"}
    <SceneTrou auContinuer={() => etapeFinie()} />
  {:else if etape === "pesee"}
    <ScenePesee auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
