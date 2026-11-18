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
  // L'écran d'essai de la 3D (branche « essai-3d »). Il ne fait pas partie de l'épisode.
  import Essai3D from "./essai3d/Essai3D.svelte";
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

  // L'écran d'essai de la 3D est-il ouvert ? On l'ouvre par le lien « Essai 3D » en bas de
  // l'écran, ou, sur l'ordinateur, en ajoutant « #essai3d » à la fin de l'adresse.
  let essai3dOuvert = $state(window.location.hash === "#essai3d");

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
  {#if essai3dOuvert}
    <Essai3D auRetour={() => { essai3dOuvert = false; window.scrollTo(0, 0); }} />
  {:else if etape === "accroche"}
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

<footer>
  {messageGiac}
  {#if !essai3dOuvert}
    <button class="lien-essai" onclick={() => { essai3dOuvert = true; window.scrollTo(0, 0); }}>Essai 3D</button>
  {/if}
</footer>

<FicheOrigine />

<style>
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

  /* Le lien vers l'écran d'essai de la 3D : discret, mais assez grand pour un doigt. */
  .lien-essai {
    display: block;
    margin: 0 auto;
    min-height: 44px;
    padding: 0 16px;
    border: none;
    background: transparent;
    color: var(--action);
    font-size: 13px;
    text-decoration: underline;
  }
</style>
