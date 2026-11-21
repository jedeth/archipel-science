<!--
  ÉPISODE M1 — « LE CARRÉ DE LA DIAGONALE »
  =========================================
  Le chef d'orchestre de l'épisode M1, le premier de la ligne de la mesure (les
  mathématiques). Question de départ : « Le scribe n'a pas écrit la longueur. Pouvait-il
  la connaître sans la mesurer ? » Scénario : LIGNE-MESURE.md, section 3.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  TRANCHE 1 (21 novembre 2026) : sept écrans, de l'accroche à « ouvrir l'angle ». Le
  dernier écran, « suite », dit au joueur que la fin de l'épisode n'est pas encore écrite.
  Le nom du théorème n'apparaît nulle part : il attend la trouvaille.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneCompter from "./SceneCompter.svelte";
  import SceneJauge from "./SceneJauge.svelte";
  import Suite from "./Suite.svelte";
  import { REPONSES_DU_PARI, creerCadre, creerCoin, creerGrandCarre } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  const ETAPES = ["accroche", "dispositif", "echauffement", "pari", "compter", "jauge", "suite"];
  let etape = $state(ETAPES[0]);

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
  {:else}
    <Suite auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
