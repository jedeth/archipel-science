<!--
  ÉPISODE V4 — « LE SON A BESOIN D'AIR »
  ======================================
  Le chef d'orchestre de l'épisode V4, le quatrième de la ligne de la vague. C'est un
  ÉPISODE D'ENQUÊTE : le joueur suit les savants, de 1660 à 1822, et refait leurs calculs.
  Scénario de base : LIGNE-ONDES.md, section 6 ; les choix de détail sont dans LISEZ-MOI.md.

  Ce composant ne dessine presque rien. Il sait deux choses : à quelle ÉTAPE on en est,
  et ce que le CARNET a noté. Chaque étape est un composant à part, qui prévient quand
  elle est finie.

  L'ÉPISODE EST ENTIER (22 novembre 2026) : dix écrans, de l'accroche à la porte.

      accroche      Oxford, vers 1660 : la montre sous la pompe à air
      echauffement  trois questions
      newton        Londres, 1687 : le calcul, par les unités (280 m/s)
      canon         Paris, 1738 : la mesure (333 m/s), puis le pari
      laplace       Paris, 1816 : le piston, puis la formule réparée (331,2 m/s)
      mesure        Villejuif et Montlhéry, 1822 : 340,9 m/s mesurés, 340,7 calculés
      defi          l'orage, puis l'écho
      trouvaille, carte, porte
-->
<script>
  import { progression } from "../../lib/progression.svelte.js";
  import EnTete from "../../composants/EnTete.svelte";
  import Echauffement from "../../composants/Echauffement.svelte";
  import Accroche from "./Accroche.svelte";
  import SceneNewton from "./SceneNewton.svelte";
  import SceneCanon from "./SceneCanon.svelte";
  import SceneLaplace from "./SceneLaplace.svelte";
  import SceneMesure from "./SceneMesure.svelte";
  import Defi from "./Defi.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteSouvenir from "./CarteSouvenir.svelte";
  import Porte from "./Porte.svelte";
  import { QUESTIONS_D_ECHAUFFEMENT, REPONSES_DU_PARI, CALCUL_DE_NEWTON } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de l'épisode, dans l'ordre.
  const ETAPES = ["accroche", "echauffement", "newton", "canon", "laplace", "mesure", "defi", "trouvaille", "carte", "porte"];
  let etape = $state(ETAPES[0]);

  // LA MÉMOIRE DU PARCOURS (22 novembre 2026). Arrivé à la dernière étape, la porte,
  // l'épisode est « traversé » : on prévient la mémoire, et la carte de l'accueil s'en
  // souviendra. $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    if (etape === "porte") progression.marquerTraverse("v4");
  });

  // Le carnet : ce que le joueur a noté en chemin. Vide au départ.
  //   newton : la vitesse donnée par le calcul de Newton, en m/s (calculée par Giac) ;
  //   pari   : sa réponse au pari « qui a tort ? » (un des objets de REPONSES_DU_PARI).
  const CARNET_VIDE = { newton: null, pari: null };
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

  // RACCOURCI DE DÉVELOPPEMENT : « #v4-laplace » ouvre directement cette étape, avec un
  // carnet rempli comme si le début avait été joué (279,9 m/s ; pari : « la mesure »).
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    carnet = { newton: Math.round(CALCUL_DE_NEWTON * 10) / 10, pari: REPONSES_DU_PARI[0] };
    etape = etapeDeDepart;
  }

  function recommencerLEpisode() {
    carnet = CARNET_VIDE;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Épisode V4" titre="Le son a besoin d'air" {auQuitter} />

<main>
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement questions={QUESTIONS_D_ECHAUFFEMENT} auContinuer={() => etapeFinie()} />
  {:else if etape === "newton"}
    <SceneNewton auContinuer={etapeFinie} />
  {:else if etape === "canon"}
    <SceneCanon {carnet} auContinuer={etapeFinie} />
  {:else if etape === "laplace"}
    <SceneLaplace {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "mesure"}
    <SceneMesure auContinuer={() => etapeFinie()} />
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
