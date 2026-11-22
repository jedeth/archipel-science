<!--
  ÉPISODE M2 — « L'OMBRE DE LA PYRAMIDE »
  =======================================
  Le chef d'orchestre de l'épisode M2, le deuxième de la ligne de la mesure (les
  mathématiques). Question de départ : « Comment mesurer une hauteur qu'on ne peut pas
  atteindre ? » Scénario : LIGNE-MESURE.md, section 4.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'épisode a été écrit le 22 novembre 2026, en deux fois : de l'accroche à la seconde
  méthode, puis des rayons à la porte. Douze écrans. Les noms des notions n'apparaissent
  qu'à la trouvaille (étape 9).
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Accroche from "./Accroche.svelte";
  import Dispositif from "./Dispositif.svelte";
  import Echauffement from "./Echauffement.svelte";
  import ScenePari from "./ScenePari.svelte";
  import SceneBonMoment from "./SceneBonMoment.svelte";
  import SceneHeures from "./SceneHeures.svelte";
  import SceneRayons from "./SceneRayons.svelte";
  import SceneFormule from "./SceneFormule.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import {
    BATON, REPONSES_DU_PARI,
    creerBaton, creerOmbreDuBaton, creerOmbreAuPied, creerCote, creerDemiBase, creerOmbreEntiere, creerHauteur, creerRapport
  } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  //   "moment" : la première méthode (attendre le bon moment) ;
  //   "heures" : la seconde méthode (à n'importe quelle heure).
  //   "rayons"  : pourquoi les deux ombres gardent le même rapport (étape 6) ;
  //   "formule", "defi", "trouvaille", "carte", "porte" : les étapes 7 à 11.
  const ETAPES = [
    "accroche", "dispositif", "echauffement", "pari", "moment", "heures",
    "rayons", "formule", "defi", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("m2");
  });

  // Le carnet : ce que le joueur a noté en chemin. Vide au départ.
  //   pari    : sa réponse au pari (un des objets de REPONSES_DU_PARI) ;
  //   hauteur : la hauteur de la pyramide trouvée par la première méthode, avec son origine ;
  //   mesures : les mesures de la seconde méthode (une liste ; chacune réunit quatre valeurs) ;
  //   hauteurParProportion : la hauteur calculée par la formule.
  const CARNET_VIDE = { pari: null, hauteur: null, mesures: null, hauteurParProportion: null };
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

  // Fabrique la hauteur comme si la première méthode avait été jouée : sert au raccourci
  // de développement, plus bas.
  function hauteurDejaTrouvee() {
    const entiere = creerOmbreEntiere(creerOmbreAuPied(BATON), creerDemiBase(creerCote()));
    return creerHauteur(entiere, creerBaton(), creerOmbreDuBaton(BATON));
  }

  // Fabrique une mesure de la seconde méthode, comme si le joueur l'avait faite.
  function mesureDejaFaite(longueur) {
    const ombreDuBaton = creerOmbreDuBaton(longueur);
    const auPied = creerOmbreAuPied(longueur);
    const entiere = creerOmbreEntiere(auPied, creerDemiBase(creerCote()));
    return { ombreDuBaton, auPied, entiere, rapport: creerRapport(entiere, ombreDuBaton) };
  }

  // La mesure dont se servent les rayons et la formule : la première qui n'a pas été faite
  // « au bon moment » (quand l'ombre du bâton vaut le bâton, la formule n'apprend rien).
  // $derived : recalculé tout seul quand le carnet change.
  let mesureDeReference = $derived(
    carnet.mesures === null
      ? null
      : (carnet.mesures.find((mesure) => mesure.ombreDuBaton.nombre !== BATON) ?? carnet.mesures[0])
  );

  // RACCOURCI DE DÉVELOPPEMENT : « #m2-heures » ouvre directement la seconde méthode, avec
  // un carnet rempli comme si les étapes précédentes avaient été jouées.
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = {
      pari: REPONSES_DU_PARI[1],
      hauteur: hauteurDejaTrouvee(),
      mesures: [mesureDejaFaite(2), mesureDejaFaite(2.4), mesureDejaFaite(2.6)],
      hauteurParProportion: null
    };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode M2" titre="L'ombre de la pyramide" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "pari"}
    <ScenePari auContinuer={etapeFinie} />
  {:else if etape === "moment"}
    <SceneBonMoment {carnet} auContinuer={etapeFinie} />
  {:else if etape === "heures"}
    <SceneHeures {carnet} auContinuer={etapeFinie} />
  {:else if etape === "rayons"}
    <SceneRayons mesure={mesureDeReference} auContinuer={() => etapeFinie()} />
  {:else if etape === "formule"}
    <SceneFormule {carnet} mesure={mesureDeReference} auContinuer={etapeFinie} />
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
