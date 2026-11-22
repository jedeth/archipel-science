<!--
  ÉPISODE V6 — « LA LUMIÈRE FAIT DES FRANGES »
  ============================================
  Le chef d'orchestre de l'épisode V6, le sixième et dernier de la ligne de la vague. C'est
  un ÉPISODE D'ENQUÊTE : la lumière est-elle faite de grains, ou est-ce une onde ? Scénario
  de base : LIGNE-ONDES.md, section 6 ; les choix de détail sont listés dans LISEZ-MOI.md.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'ÉPISODE EST ENTIER (22 novembre 2026) : dix écrans, de l'accroche à la porte.

      accroche      grains ou onde ? les deux prévisions, puis le pari
      echauffement  trois questions
      young         Londres, 1803 : une fente, puis deux ; des franges
      mesure        le pas des franges, à la règle : 6,5 mm
      triangles     deux triangles de même forme : λ = a × i ÷ D = 650 nm (Giac)
      defi          la lampe verte (prévoir, mesurer), puis la lumière blanche
      fresnel       Paris, 1819 : le point brillant au centre de l'ombre
      trouvaille, carte, porte
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import SceneYoung from "./SceneYoung.svelte";
  import SceneMesure from "./SceneMesure.svelte";
  import SceneTriangles from "./SceneTriangles.svelte";
  import Defi from "./Defi.svelte";
  import SceneFresnel from "./SceneFresnel.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, LUMIERES, creerPasDuLivre } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  const ETAPES = ["accroche", "echauffement", "young", "mesure", "triangles", "defi", "fresnel", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("v6");
  });

  // Le carnet : ce que le joueur a noté en chemin. Vide au départ.
  //   pari : sa réponse au pari de l'accroche (un des objets de REPONSES_DU_PARI) ;
  //   pas  : le pas des franges rouges qu'il a mesuré (une valeur, avec son origine).
  const CARNET_VIDE = { pari: null, pas: null };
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

  // RACCOURCI DE DÉVELOPPEMENT : « #v6-triangles » ouvre directement cette étape, avec un
  // carnet rempli comme si le début avait été joué : pari « deux bandes », et le pas des
  // franges rouges mesuré entre les franges −4 et +4 (6,5 mm).
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { pari: REPONSES_DU_PARI[0], pas: creerPasDuLivre(LUMIERES.rouge) };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode V6" titre="La lumière fait des franges" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={etapeFinie} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_D_ECHAUFFEMENT} auContinuer={() => etapeFinie()} />
  {:else if etape === "young"}
    <SceneYoung {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "mesure"}
    <SceneMesure auContinuer={etapeFinie} />
  {:else if etape === "triangles"}
    <SceneTriangles {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "defi"}
    <Defi auContinuer={() => etapeFinie()} />
  {:else if etape === "fresnel"}
    <SceneFresnel auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} {auQuitter} />
  {/if}
</main>
