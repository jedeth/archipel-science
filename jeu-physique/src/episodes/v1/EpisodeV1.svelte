<!--
  ÉPISODE V1 — « DEUX HORLOGES QUI S'ACCORDENT »
  ==============================================
  Le chef d'orchestre de l'épisode V1, le premier de la ligne de la vague (les ondes
  mécaniques). Question de départ : « Deux oscillateurs reliés se parlent-ils ? »
  Scénario : LIGNES-VAGUE-FEU-SCENARIOS.md, section 3 (et LIGNE-ONDES.md, section 6).

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'ÉPISODE EST ENTIER (22 novembre 2026) : douze écrans, de l'accroche à la porte.
  Les noms des notions (couplage, battements, en phase, en opposition) n'apparaissent qu'à
  la trouvaille ; avant, on dit « le petit ressort », « du même côté », « en sens opposés ».
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneEchange from "./SceneEchange.svelte";
  import SceneEnsemble from "./SceneEnsemble.svelte";
  import SceneFleches from "./SceneFleches.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  //   "echange"  : la manipulation, première partie (le mouvement passe d'une masse à l'autre) ;
  //   "ensemble" : seconde partie (les deux lâchers où rien ne s'échange).
  const ETAPES = [
    "accroche", "dispositif", "echauffement", "pari", "echange", "ensemble",
    "fleches", "formule", "defi", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("v1");
  });

  // Le carnet : ce que le joueur a noté en chemin. Vide au départ.
  //   pari : sa réponse au pari (un des objets de REPONSES_DU_PARI).
  const CARNET_VIDE = { pari: null };
  // $state.raw : on remplace le carnet entier à chaque page ajoutée.
  let carnet = $state.raw(CARNET_VIDE);

  // Une étape est finie : on range ses pages dans le carnet, et on passe à la suivante.
  // « pages = {} » : si l'étape n'a rien à noter, on reçoit un objet vide.
  function etapeFinie(pages = {}) {
    // Les trois points recopient l'ancien carnet, puis les pages nouvelles par-dessus.
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) { etape = ETAPES[numero + 1]; }
    window.scrollTo(0, 0);       // la nouvelle étape s'affiche depuis le haut de la page
  }

  // RACCOURCI DE DÉVELOPPEMENT : « #v1-echange » ouvre directement cette étape, avec un
  // carnet rempli comme si le pari avait été fait (ici : « elle tremble un peu »).
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { pari: REPONSES_DU_PARI[1] };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode V1" titre="Deux horloges qui s'accordent" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_D_ECHAUFFEMENT} auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <ScenePari auContinuer={etapeFinie} />
  {:else if etape === "echange"}
    <SceneEchange {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "ensemble"}
    <SceneEnsemble auContinuer={() => etapeFinie()} />
  {:else if etape === "fleches"}
    <SceneFleches auContinuer={() => etapeFinie()} />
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
