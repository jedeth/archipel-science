<!--
  ÉPISODE V6 — ÉTAPE 4 : « MESURE »
  =================================
  LIGNE-ONDES.md, 6, V6 : « des franges rouges tous les 6,5 mm. »

  Le joueur mesure lui-même le pas des franges, avec la règle posée sous l'écran. Il touche
  deux franges brillantes ; le jeu relève leurs places, compte les intervalles, et divise.
  Tout ce travail est fait par le composant Mesureur ; cette scène donne la consigne et
  garde le résultat pour la suite.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Mesureur from "./Mesureur.svelte";
  import { ADMIS_DE_LA_MESURE } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pas: le pas des franges (une valeur) }.
  let { auContinuer } = $props();

  // Le pas mesuré (une valeur), ou null tant que la mesure n'est pas bonne.
  let pas = $state.raw(null);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Les franges sont régulières : d'une bande brillante à la suivante, il y a toujours le
    même pas. Une règle est posée sous l'écran.
    <strong>Touche deux franges brillantes, loin l'une de l'autre : le jeu relève leurs places et calcule le pas.</strong>
  </div>

  <Mesureur lumiere="rouge" auMesurer={(mesure) => { pas = mesure; }} />

  <!-- Ce panneau n'apparaît qu'une fois la mesure faite. -->
  {#if pas !== null}
    <div class="ecran-panneau">
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Une frange brillante tous les 6,5 mm. Ce pas, tu l'as mesuré avec une règle
        ordinaire. Il va te donner une longueur dix mille fois plus petite.
      </p>
      <Admis phrases={ADMIS_DE_LA_MESURE} />
      <button class="bouton-principal" onclick={() => auContinuer({ pas: pas })}>Chercher la longueur d'onde</button>
    </div>
  {/if}
</div>
