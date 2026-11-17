<!--
  COMPOSANT PRINCIPAL
  ===================
  C'est la racine de l'application : tout ce qui s'affiche est à l'intérieur.
  Il fait trois choses :
    1. afficher l'en-tête de l'épisode ;
    2. montrer l'étape en cours (pour l'instant : le dispositif, puis la scène 1) ;
    3. lancer le chargement de Giac en arrière-plan, après le premier affichage.

  La fiche d'origine (FicheOrigine) est posée ici une seule fois : elle passe
  par-dessus n'importe quelle étape quand le joueur touche une valeur.
-->
<script>
  // onMount : une fonction de Svelte qui lance du code une fois le composant affiché.
  import { onMount } from "svelte";
  import Dispositif from "./episodes/ep1/Dispositif.svelte";
  import Scene1Suspendre from "./episodes/ep1/Scene1Suspendre.svelte";
  import FicheOrigine from "./composants/FicheOrigine.svelte";
  import { chargerGiac, etatDeGiac } from "./lib/giac.js";

  // L'étape affichée : "dispositif" ou "scene1".
  let etape = $state("dispositif");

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
  {:else}
    <Scene1Suspendre />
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
