<!--
  ÉPISODE M3 — « LA FIGURE QUI PROUVE »
  =====================================
  Le chef d'orchestre de l'épisode M3, le troisième de la ligne de la mesure (les
  mathématiques). Question de départ : « Un million d'essais font-ils une preuve ? »
  Scénario : LIGNE-MESURE.md, section 5.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'ÉPISODE EST ENTIER (22 novembre 2026) : douze écrans, de l'accroche à la porte. La
  manipulation du scénario (étape 5) occupe deux écrans : "regions" (le cercle aux 31
  régions) et "euclide" (la preuve en trois gestes).
  Les noms des notions (démonstration, théorème, axiome) n'apparaissent qu'à la trouvaille.
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneRegions from "./SceneRegions.svelte";
  import SceneEuclide from "./SceneEuclide.svelte";
  import ScenePas from "./ScenePas.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  //   "regions" : la première moitié de la manipulation (compter les régions du sixième point) ;
  //   "euclide" : la seconde moitié (la preuve en trois gestes) ;
  //   "pas"     : les pas de la preuve, chacun avec sa raison (l'étape « flèches » du scénario).
  const ETAPES = [
    "accroche", "dispositif", "echauffement", "pari", "regions", "euclide",
    "pas", "formule", "defi", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("m3");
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

  // RACCOURCI DE DÉVELOPPEMENT : « #m3-regions » ouvre directement le comptage, avec un
  // carnet rempli comme si le pari avait été fait (ici : 32 régions).
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { pari: REPONSES_DU_PARI[2] };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode M3" titre="La figure qui prouve" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <ScenePari auContinuer={etapeFinie} />
  {:else if etape === "regions"}
    <SceneRegions {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "euclide"}
    <SceneEuclide auContinuer={() => etapeFinie()} />
  {:else if etape === "pas"}
    <ScenePas auContinuer={() => etapeFinie()} />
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
