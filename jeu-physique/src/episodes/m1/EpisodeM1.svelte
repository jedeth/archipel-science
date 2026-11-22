<!--
  ÉPISODE M1 — « LE CARRÉ DE LA DIAGONALE »
  =========================================
  Le chef d'orchestre de l'épisode M1, le premier de la ligne de la mesure (les
  mathématiques). Question de départ : « Le scribe n'a pas écrit la longueur. Pouvait-il
  la connaître sans la mesurer ? » Scénario : LIGNE-MESURE.md, section 3.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'épisode a été écrit en deux fois : de l'accroche à « ouvrir l'angle » le 21 novembre
  2026, puis des baguettes à la porte le 22. Il reste hors de l'épisode : le niveau
  « prouver » (la diagonale du carré de côté 1), que le scénario propose de jouer à part.
  Le nom du théorème n'apparaît qu'à la trouvaille (étape 9).
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneCompter from "./SceneCompter.svelte";
  import SceneJauge from "./SceneJauge.svelte";
  import SceneBaguettes from "./SceneBaguettes.svelte";
  import SceneDecoupage from "./SceneDecoupage.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import SceneIsoler from "./SceneIsoler.svelte";
  import SceneLogique from "./SceneLogique.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { REPONSES_DU_PARI, creerCadre, creerCoin, creerGrandCarre } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre. Les six premières forment la première partie
  // (21 novembre 2026) ; les suivantes, la seconde (22 novembre 2026) :
  //   "baguettes" : l'expérience inverse (phase 5.4) ;   "decoupage" : pourquoi ça tient (étape 6) ;
  //   "formule", "isoler", "logique" : la formule, ses gestes, les phrases « si…, alors… » (étape 7) ;
  //   "defi", "trouvaille", "carte", "porte" : les étapes 8 à 11.
  const ETAPES = [
    "accroche", "dispositif", "echauffement", "pari", "compter", "jauge",
    "baguettes", "decoupage", "formule", "isoler", "logique", "defi", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("m1");
  });

  // Le carnet : ce que le joueur a noté en chemin. Vide au départ.
  //   pari       : sa réponse au pari (un des objets de REPONSES_DU_PARI) ;
  //   grandCarre : le nombre de carreaux du grand carré, avec son origine.
  const CARNET_VIDE = { pari: null, grandCarre: null };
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

  // RACCOURCI DE DÉVELOPPEMENT : « #m1-jauge » ouvre directement la scène de la jauge, avec
  // un carnet rempli comme si les étapes précédentes avaient été jouées.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { pari: REPONSES_DU_PARI[1], grandCarre: creerGrandCarre(creerCadre(), creerCoin()) };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode M1" titre="Le carré de la diagonale" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <ScenePari auContinuer={etapeFinie} />
  {:else if etape === "compter"}
    <SceneCompter auContinuer={etapeFinie} />
  {:else if etape === "jauge"}
    <SceneJauge {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "baguettes"}
    <SceneBaguettes auContinuer={() => etapeFinie()} />
  {:else if etape === "decoupage"}
    <SceneDecoupage auContinuer={() => etapeFinie()} />
  {:else if etape === "formule"}
    <SceneFormule auContinuer={() => etapeFinie()} />
  {:else if etape === "isoler"}
    <SceneIsoler auContinuer={() => etapeFinie()} />
  {:else if etape === "logique"}
    <SceneLogique auContinuer={() => etapeFinie()} />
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
