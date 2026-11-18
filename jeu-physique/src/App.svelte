<!--
  COMPOSANT PRINCIPAL
  ===================
  C'est la racine de l'application : tout ce qui s'affiche est à l'intérieur.
  Il fait quatre choses :
    1. afficher l'en-tête de l'épisode ;
    2. montrer l'étape en cours, et passer à la suivante quand elle est finie ;
    3. garder le CARNET de l'épisode : ce que chaque scène a établi et dont les
       suivantes ont besoin (les mesures de la scène 1, la valeur de k de la scène 3…) ;
    4. lancer le chargement de Giac en arrière-plan, après le premier affichage.

  La fiche d'origine (FicheOrigine) est posée ici une seule fois : elle passe
  par-dessus n'importe quelle étape quand le joueur touche une valeur.
-->
<script>
  // onMount : une fonction de Svelte qui lance du code une fois le composant affiché.
  import { onMount } from "svelte";
  import Accroche from "./episodes/ep1/Accroche.svelte";
  import Dispositif from "./episodes/ep1/Dispositif.svelte";
  import Echauffement from "./episodes/ep1/Echauffement.svelte";
  import Scene1Suspendre from "./episodes/ep1/Scene1Suspendre.svelte";
  import Scene2Fleches from "./episodes/ep1/Scene2Fleches.svelte";
  import Scene3Formule from "./episodes/ep1/Scene3Formule.svelte";
  import Scene4Defi from "./episodes/ep1/Scene4Defi.svelte";
  import Trouvaille from "./episodes/ep1/Trouvaille.svelte";
  import CarteSouvenir from "./episodes/ep1/CarteSouvenir.svelte";
  import Porte from "./episodes/ep1/Porte.svelte";
  import FicheOrigine from "./composants/FicheOrigine.svelte";
  import { chargerGiac, etatDeGiac } from "./lib/giac.js";
  import { carnetSimule, pointsDuCarnet } from "./episodes/ep1/donnees.js";

  // ---- Les étapes de l'épisode, dans l'ordre ----------------------------------
  // C'est l'ordre de la « matrice d'un épisode » du cadrage : accroche, dispositif,
  // échauffement, puis les quatre scènes, la trouvaille, la carte souvenir et la porte.
  const ETAPES = [
    "accroche", "dispositif", "echauffement",
    "scene1", "scene2", "scene3", "scene4",
    "trouvaille", "carte", "porte"
  ];

  // L'étape affichée : un des noms de la liste ci-dessus.
  let etape = $state(ETAPES[0]);

  // ---- Le carnet de l'épisode -------------------------------------------------
  // $state.raw : une boîte surveillée dont on remplace tout le contenu d'un coup.
  //   lectureAVide, mesures : établis par la scène 1 ;
  //   g, forces, k          : établis par la scène 3.
  let carnet = $state.raw({ lectureAVide: null, mesures: [], g: null, forces: [], k: null });

  // Une scène est finie. Elle peut transmettre des « pages » à ajouter au carnet
  // (ou rien du tout), puis on passe à l'étape suivante.
  // { ...carnet, ...pages } fabrique un nouveau carnet : l'ancien, complété par les pages.
  function etapeFinie(pages = {}) {
    carnet = { ...carnet, ...pages };
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) {
      etape = ETAPES[numero + 1];
    }
    // Le bouton « Continuer » est souvent en bas de l'écran : on remonte tout en haut,
    // sinon l'étape suivante s'ouvrirait sur sa partie basse.
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, ajouter « # » et le nom d'une étape à la
  // fin de l'adresse (par exemple http://localhost:5173/#scene3) ouvre directement cette
  // étape, avec un carnet rempli comme si les scènes précédentes avaient été jouées.
  // Cela évite de tout rejouer à chaque essai. Dans l'application installée sur le
  // téléphone, l'adresse ne porte jamais ce « # » : le raccourci n'y a aucun effet.
  const etapeDemandee = window.location.hash.slice(1);   // slice(1) retire le « # »
  if (ETAPES.includes(etapeDemandee)) {
    carnet = carnetSimule();
    etape = etapeDemandee;
  }

  // Le joueur veut rejouer l'épisode : on vide le carnet et on revient à la première étape.
  function recommencerLEpisode() {
    carnet = { lectureAVide: null, mesures: [], g: null, forces: [], k: null };
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  // Le titre affiché en haut de l'écran. « Découverte avant le nom » : le nom du savant
  // n'apparaît dans le titre qu'à partir de la trouvaille, quand le joueur l'a appris.
  let nomConnu = $derived(ETAPES.indexOf(etape) >= ETAPES.indexOf("trouvaille"));

  // ---- L'ascenseur ------------------------------------------------------------
  // Sur un téléphone, la barre de défilement du système est presque invisible. On dessine
  // donc la nôtre, sur le bord droit, seulement quand la page est plus haute que l'écran.
  let ascenseurUtile = $state(false);   // la page dépasse-t-elle de l'écran ?
  let curseurHaut = $state(0);          // position du curseur dans sa glissière, en %
  let curseurTaille = $state(100);      // hauteur du curseur, en % de la glissière

  // Compare la hauteur de la page à celle de l'écran, et place le curseur.
  function mesurerLaPage() {
    const hauteurPage = document.documentElement.scrollHeight;
    const hauteurEcran = window.innerHeight;
    // + 2 : une marge, pour ne pas afficher l'ascenseur à cause d'un simple arrondi.
    ascenseurUtile = hauteurPage > hauteurEcran + 2;
    // Le curseur occupe dans la glissière la même part que l'écran dans la page.
    curseurTaille = (hauteurEcran / hauteurPage) * 100;
    curseurHaut = (window.scrollY / hauteurPage) * 100;
  }

  onMount(() => {
    mesurerLaPage();
    // On refait la mesure à chaque défilement et à chaque changement de taille de la fenêtre.
    // passive : on promet au navigateur de ne pas bloquer le défilement, qui reste fluide.
    window.addEventListener("scroll", mesurerLaPage, { passive: true });
    window.addEventListener("resize", mesurerLaPage);
    // ResizeObserver prévient quand la page elle-même change de hauteur : par exemple
    // quand une scène affiche un bouton de plus.
    const observateur = new ResizeObserver(mesurerLaPage);
    observateur.observe(document.body);
    observateur.observe(document.getElementById("app"));
    // La fonction rendue ici est appelée si le composant disparaît : elle fait le ménage.
    return () => {
      window.removeEventListener("scroll", mesurerLaPage);
      window.removeEventListener("resize", mesurerLaPage);
      observateur.disconnect();
    };
  });

  // Le petit message d'état de Giac, en bas de l'écran. Utile pendant le développement.
  let messageGiac = $state("Giac : en attente…");

  onMount(() => {
    // On attend deux dessins de l'écran avant de charger Giac (19 Mo) :
    // le joueur voit ainsi la page tout de suite, sans écran blanc.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        messageGiac = "Giac : chargement…";
        try {
          await chargerGiac();
          messageGiac = "Giac prêt en " + etatDeGiac.dureeEnMs + " ms";
        } catch (erreur) {
          messageGiac = "Giac : ÉCHEC — " + erreur.message;
        }
      });
    });
  });
</script>

<header>
  <p class="numero">Épisode 1</p>
  <h1>{nomConnu ? "Le ressort de Hooke" : "Le message codé"}</h1>
</header>

<main>
  <!-- () => etapeFinie() : une petite fonction qui appelle etapeFinie sans rien lui transmettre.
       Écrire seulement « etapeFinie » lui transmettrait l'événement du clic à la place des pages. -->
  {#if etape === "accroche"}
    <Accroche auContinuer={() => etapeFinie()} />
  {:else if etape === "dispositif"}
    <Dispositif auCommencer={() => etapeFinie()} />
  {:else if etape === "echauffement"}
    <Echauffement auContinuer={() => etapeFinie()} />
  {:else if etape === "scene1"}
    <Scene1Suspendre auContinuer={etapeFinie} />
  {:else if etape === "scene2"}
    <Scene2Fleches points={pointsDuCarnet(carnet.mesures)} auContinuer={() => etapeFinie()} />
  {:else if etape === "scene3"}
    <Scene3Formule {carnet} auContinuer={etapeFinie} />
  {:else if etape === "scene4"}
    <Scene4Defi {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "trouvaille"}
    <Trouvaille {carnet} auContinuer={() => etapeFinie()} />
  {:else if etape === "carte"}
    <CarteSouvenir auContinuer={() => etapeFinie()} />
  {:else}
    <Porte auRecommencer={recommencerLEpisode} />
  {/if}
</main>

<footer>{messageGiac}</footer>

<FicheOrigine />

<!-- Deux bandes opaques, là où Android dessine ses propres barres par-dessus l'application :
     la barre d'état en haut (heure, batterie) et la barre de navigation en bas (les trois boutons).
     Ces barres sont transparentes : sans les bandes, un bouton de la page arrivé dessous
     reste visible, mais le doigt qui le vise touche en réalité un bouton d'Android.
     aria-hidden : un lecteur d'écran n'a rien à en dire. -->
<div class="bande-systeme haut" aria-hidden="true"></div>
<div class="bande-systeme bas" aria-hidden="true"></div>

<!-- L'ascenseur : une glissière sur le bord droit et, dedans, un curseur qui montre quelle
     partie de la page est à l'écran. Il n'existe que si la page dépasse de l'écran.
     Il se contente de montrer : on fait défiler la page avec le doigt, comme d'habitude. -->
{#if ascenseurUtile}
  <div class="ascenseur" aria-hidden="true">
    <div class="curseur" style="top: {curseurHaut}%; height: {curseurTaille}%;"></div>
  </div>
{/if}

<style>
  .ascenseur {
    position: fixed;
    /* Entre les deux barres d'Android, collé au bord droit. */
    top: calc(env(safe-area-inset-top) + 4px);
    bottom: calc(env(safe-area-inset-bottom) + 4px);
    right: 2px;
    width: 5px;
    border-radius: 3px;
    background: rgba(29, 95, 191, 0.12);   /* la glissière : la couleur d'action, très pâle */
    z-index: 6;
    pointer-events: none;     /* le doigt passe au travers : l'ascenseur ne gêne aucun geste */
  }

  .ascenseur .curseur {
    position: absolute;
    left: 0;
    right: 0;
    border-radius: 3px;
    background: var(--action);
    opacity: 0.55;
    /* À son apparition, le curseur clignote doucement trois fois, puis reste calme. */
    animation: signaler 1.4s ease-in-out 3;
  }

  /* Le clignotement : le curseur devient plus net, puis revient à son état normal. */
  @keyframes signaler {
    0%   { opacity: 0.55; }
    50%  { opacity: 1; }
    100% { opacity: 0.55; }
  }

  /* Certaines personnes demandent à leur téléphone de réduire les animations :
     on respecte ce réglage, l'ascenseur reste alors fixe. */
  @media (prefers-reduced-motion: reduce) {
    .ascenseur .curseur { animation: none; }
  }

  .bande-systeme {
    position: fixed;          /* reste en place même si la page défile */
    left: 0;
    right: 0;
    background: var(--fond);
    z-index: 5;               /* au-dessus de la page, en dessous de la fiche d'origine (10) */
  }

  /* env(safe-area-inset-…) : la hauteur exacte de chaque barre d'Android. Sur un écran
     sans barre (l'ordinateur), elle vaut 0 et les bandes sont invisibles. */
  .bande-systeme.haut {
    top: 0;
    height: env(safe-area-inset-top);
  }

  .bande-systeme.bas {
    bottom: 0;
    height: env(safe-area-inset-bottom);
  }

  header {
    /* env(safe-area-inset-top) : la hauteur de l'encoche ou de la barre d'état du téléphone,
       pour que le titre ne se glisse pas dessous. */
    padding: calc(8px + env(safe-area-inset-top)) 16px 6px 16px;
  }

  .numero {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  h1 {
    margin: 0;
    font-size: 21px;
  }

  footer {
    padding: 4px 16px calc(8px + env(safe-area-inset-bottom)) 16px;
    font-size: 11px;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
