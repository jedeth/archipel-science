<!--
  ÉPISODE M3 — « LA FIGURE QUI PROUVE »
  =====================================
  Le chef d'orchestre de l'épisode M3, le troisième de la ligne de la mesure (les
  mathématiques). Question de départ : « Un million d'essais font-ils une preuve ? »
  Scénario : LIGNE-MESURE.md, section 5.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  TRANCHE 1 (22 novembre 2026) : six écrans, de l'accroche aux régions du cercle. Le
  dernier, « suite », dit au joueur que la fin de l'épisode n'est pas encore écrite.
  Les noms des notions (démonstration, théorème, axiome) n'apparaissent nulle part : ils
  attendent la trouvaille.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneRegions from "./SceneRegions.svelte";
  import Suite from "./Suite.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  //   "regions" : la première moitié de la manipulation (compter les régions du sixième point).
  const ETAPES = ["accroche", "dispositif", "echauffement", "pari", "regions", "suite"];
  let etape = $state(ETAPES[0]);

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
  {:else}
    <Suite auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
