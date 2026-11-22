<!--
  ÉPISODE 5b — « LE LANCEUR DE BILLES »
  =====================================
  Le chef d'orchestre de l'épisode 5b, seconde moitié de l'épisode 5 du cadrage (décision de
  Jérôme du 20 novembre 2026). Question de départ, posée à la porte du 5a : « Peut-on
  déduire la vitesse de la masse des jauges, sans la mesurer ? »

  Le niveau « prouver » (la vitesse ailleurs qu'au repos, le portrait de phase) est
  FACULTATIF, comme dans l'épisode 4 : le joueur le choisit après la barrière lumineuse.
  Titres en deux temps (PROPOSITION DE CLAUDE) : « Le lanceur de billes », puis « L'énergie
  et la vitesse ».
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Rappel from "./Rappel.svelte";
  import Echauffement from "./Echauffement.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import SceneBarriere from "./SceneBarriere.svelte";
  import SceneProuver from "./SceneProuver.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { creerVitesseCalculee, creerVitesseLue, creerCompressionCalculee } from "./donnees.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  const ETAPES = ["rappel", "echauffement", "formule", "barriere", "prouver", "defi", "trouvaille", "carte", "porte"];

  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("ep5b");
  });

  // Le carnet : la vitesse calculée, la vitesse lue, le choix « prouver », la compression du défi.
  const CARNET_VIDE = { vitesseCalculee: null, vitesseLue: null, prouver: false, preuveFaite: false, compression: null };
  let carnet = $state.raw(CARNET_VIDE);

  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    let numero = ETAPES.indexOf(etape) + 1;
    if (ETAPES[numero] === "prouver" && !carnet.prouver) { numero = numero + 1; }
    if (numero < ETAPES.length) { etape = ETAPES[numero]; }
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #ep5b-prouver » ouvre directement le niveau « prouver ».
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = {
      vitesseCalculee: creerVitesseCalculee(25.298), vitesseLue: creerVitesseLue(25.3),
      prouver: true, preuveFaite: true, compression: creerCompressionCalculee(7.906)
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

<EnTete numero="Épisode 5b" titre={nomConnu ? "L'énergie et la vitesse" : "Le lanceur de billes"} {auQuitter} />

<main>
  {#if etape === "rappel"}
    <Rappel auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "formule"}
    <SceneFormule auContinuer={etapeFinie} />
  {:else if etape === "barriere"}
    <SceneBarriere {carnet} auContinuer={etapeFinie} />
  {:else if etape === "prouver"}
    <SceneProuver auContinuer={etapeFinie} />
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
