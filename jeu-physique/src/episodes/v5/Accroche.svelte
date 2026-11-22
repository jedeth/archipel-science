<!--
  ÉPISODE V5 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNE-ONDES.md, 6, V5 : « Londres, 1801-1803. Thomas Young fait voir des vagues dans une
  cuve. Une cuve à ondes où deux pointes battent l'eau ensemble. »

  Le joueur regarde d'abord une pointe battre l'eau (des ronds), puis deux : entre les
  ronds, des lignes restent presque plates. Il donne un premier avis, qui n'est pas jugé.
  Sur l'eau, on voit ; on ne mesure pas. La suite se fait avec du son.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Cuve from "./Cuve.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { REPONSES_DE_L_ACCROCHE, ADMIS_DE_LA_CUVE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  let pointes = $state(1);               // le nombre de pointes qui battent l'eau : 1 ou 2
  let deuxVues = $state(false);          // le joueur a-t-il vu les deux pointes battre ensemble ?
  let avis = $state(null);               // son premier avis, ou null

  function choisir(nombre) {
    pointes = nombre;
    if (nombre === 2) { deuxVues = true; }
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    La porte de l'épisode V4 demandait : deux sons peuvent-ils donner du silence ? Avant
    d'écouter, regarde. Sur l'eau, une onde se voit.
  </p>
  <p>
    Thomas Young donne ses leçons à la Royal Institution. Il montre une cuve d'eau, où une
    pointe bat la surface à un rythme régulier. Puis il en met deux.
  </p>

  <Cuve {pointes} />

  <div class="ecran-panneau">
    <!-- Les deux réglages. « class:actif » marque le bouton choisi. -->
    <div class="reglage">
      <button class:actif={pointes === 1} onclick={() => choisir(1)}>Une pointe</button>
      <button class:actif={pointes === 2} onclick={() => choisir(2)}>Deux pointes</button>
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if pointes === 1}
        Une pointe bat l'eau : des ronds s'en vont, tous pareils. Fais battre les deux.
      {:else}
        Les deux pointes battent ensemble. Regarde devant elles : sur certaines lignes, l'eau reste presque plate.
      {/if}
    </p>

    {#if deuxVues}
      <p class="question">Sur une ligne calme, que se passe-t-il, à ton avis ?</p>
      <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
      {#if avis !== null}
        <p class="ecran-encadre" aria-live="polite">
          Ton avis est noté. Pour trancher, il faut mesurer ; et sur l'eau, c'est
          difficile. Tu vas le faire avec du son, dont tu connais la vitesse.
        </p>
        <Admis phrases={ADMIS_DE_LA_CUVE} />
        <button class="bouton-principal" onclick={auContinuer}>Entrer dans la salle</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { margin: 0; font-weight: 600; }
  .constat { min-height: 3em; text-align: center; }
  .reglage { align-self: stretch; display: flex; gap: 8px; }
  /* flex: 1 : les deux boutons se partagent la largeur. */
  .reglage button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 15px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
</style>
