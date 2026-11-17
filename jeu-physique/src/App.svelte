<!--
  COMPOSANT PRINCIPAL
  ===================
  C'est la racine de l'application : tout ce qui s'affiche est à l'intérieur.
  Il fait trois choses :
    1. afficher l'en-tête de l'épisode ;
    2. montrer l'étape en cours (pour l'instant : le dispositif, la scène 1, puis la scène 2) ;
    3. lancer le chargement de Giac en arrière-plan, après le premier affichage.

  La fiche d'origine (FicheOrigine) est posée ici une seule fois : elle passe
  par-dessus n'importe quelle étape quand le joueur touche une valeur.
-->
<script>
  // onMount : une fonction de Svelte qui lance du code une fois le composant affiché.
  import { onMount } from "svelte";
  import Dispositif from "./episodes/ep1/Dispositif.svelte";
  import Scene1Suspendre from "./episodes/ep1/Scene1Suspendre.svelte";
  import Scene2Fleches from "./episodes/ep1/Scene2Fleches.svelte";
  import { pointsSimulesDeLaScene1 } from "./episodes/ep1/donnees.js";
  import FicheOrigine from "./composants/FicheOrigine.svelte";
  import { chargerGiac, etatDeGiac } from "./lib/giac.js";

  // L'étape affichée : "dispositif", "scene1" ou "scene2".
  let etape = $state("dispositif");

  // Les points mesurés par le joueur dans la scène 1. La scène 2 les réaffiche
  // sur son graphique : c'est pourquoi ils sont gardés ici, au-dessus des deux scènes.
  let pointsDeLaScene1 = $state([]);

  // La scène 1 est finie : on garde ses points et on passe à la scène 2.
  function passerALaScene2(points) {
    pointsDeLaScene1 = points;
    etape = "scene2";
    // Le bouton « Continuer » est en bas de la scène 1 : on remonte tout en haut de
    // l'écran, sinon la scène 2 s'ouvrirait sur sa partie basse.
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, ajouter « #scene2 » à la fin de l'adresse
  // (par exemple http://localhost:5173/#scene2) ouvre directement la scène 2, avec les
  // points qu'aurait donnés la scène 1. Cela évite de rejouer la scène 1 à chaque essai.
  // Dans l'application installée sur le téléphone, l'adresse ne porte jamais ce « # » :
  // le raccourci n'y a aucun effet.
  if (window.location.hash === "#scene2") {
    passerALaScene2(pointsSimulesDeLaScene1());
  }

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
  <h1>Le ressort de Hooke</h1>
</header>

<main>
  {#if etape === "dispositif"}
    <Dispositif auCommencer={() => { etape = "scene1"; }} />
  {:else if etape === "scene1"}
    <Scene1Suspendre auContinuer={passerALaScene2} />
  {:else}
    <Scene2Fleches points={pointsDeLaScene1} />
  {/if}
</main>

<footer>{messageGiac}</footer>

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
</style>
