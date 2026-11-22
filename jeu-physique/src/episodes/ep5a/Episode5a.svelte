<!--
  ÉPISODE 5a — « LES DEUX JAUGES »
  ================================
  Le chef d'orchestre de l'épisode 5a, première moitié de l'épisode 5 du cadrage (décision
  de Jérôme du 20 novembre 2026 : l'épisode 5 est coupé en deux, 5a et 5b).

  Question de départ, posée à la porte de l'épisode 4 : « Aux extrémités, la masse s'arrête
  un bref instant avant de faire demi-tour. Où est passé son mouvement ? »

  Titres en deux temps : « Les deux jauges », puis « L'énergie qui s'échange » à partir de
  la trouvaille.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import SceneJauges from "./SceneJauges.svelte";
  import SceneEffort from "./SceneEffort.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { REPONSES_DE_L_ARGILE, REPONSES_DU_PARI, REPONSES_DU_SECOND_PARI, creerTravail, creerCompression } from "./donnees.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["accroche", "dispositif", "echauffement", "jauges", "effort", "trouvaille", "carte", "porte"];

  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep5a");
  });

  // Le carnet : les trois paris, et le travail calculé à la scène de l'effort.
  const CARNET_VIDE = { pariDeLArgile: null, pariDesJauges: null, secondPari: null, travail: null };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep5a-effort » ouvre directement la scène de l'effort.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = {
      pariDeLArgile: REPONSES_DE_L_ARGILE[0], pariDesJauges: REPONSES_DU_PARI[1],
      secondPari: REPONSES_DU_SECOND_PARI[1], travail: creerTravail(creerCompression(4), 3.2)
    };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));
</script>

<EnTete numero="Épisode 5a" titre={nomConnu ? "L'énergie qui s'échange" : "Les deux jauges"} {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={etapeFinie} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "jauges"}
    <SceneJauges auContinuer={etapeFinie} />
  {:else if etape === "effort"}
    <SceneEffort {carnet} auContinuer={etapeFinie} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
