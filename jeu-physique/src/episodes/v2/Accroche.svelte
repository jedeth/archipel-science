<!--
  ÉPISODE V2 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 1 : « Bâle, octobre 1727. Jean Bernoulli écrit à
  son fils Daniel : il a étudié une corde sans masse, chargée de masses égales placées à
  distances égales. Geste d'accroche : le joueur secoue du doigt la première masse d'une
  file, et la bosse s'en va. »

  Le doigt du joueur tient la première masse (le point rouge). Il la secoue comme il veut ;
  la file répond en temps réel. Ici rien n'est mesuré : on regarde.

  PRÉCAUTION : pendant que le doigt secoue, rien ne change de hauteur au-dessus du dessin.
-->
<script>
  import { onMount, onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import File from "./File.svelte";
  import { creerSimulation } from "./simulation.svelte.js";
  import { LIEU, DATE } from "./histoire.js";
  import { RAIDEUR, MASSE, NOMBRE_DE_MASSES_A_LA_MAIN, MASSES_VISIBLES, DUREE_DE_LA_SECOUSSE, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // La simulation : une file longue, dont on ne voit que le début.
  const simulation = creerSimulation(NOMBRE_DE_MASSES_A_LA_MAIN, MASSES_VISIBLES);
  // onMount : quand l'écran apparaît, on donne la première masse au doigt.
  onMount(() => simulation.ouvrirLaMain(RAIDEUR, MASSE));
  // onDestroy : quand l'écran disparaît, on arrête la boucle des images.
  onDestroy(() => simulation.arreter());

  // L'instant où le joueur a, pour la première fois, écarté la masse d'un centimètre ; null avant.
  let debutDeLaSecousse = $state(null);
  // A-t-il secoué, puis regardé assez longtemps pour voir la bosse partir ?
  let aVu = $derived(debutDeLaSecousse !== null && simulation.vue.temps - debutDeLaSecousse >= DUREE_DE_LA_SECOUSSE);

  // Le doigt tient la première masse à cet écart (en centimètres).
  function tenir(ecart) {
    simulation.tenir(ecart);
    if (debutDeLaSecousse === null && Math.abs(ecart) >= 1) { debutDeLaSecousse = simulation.vue.temps; }
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Jean Bernoulli écrit à son fils Daniel. Il lui annonce qu'il a étudié une corde
    sans masse, chargée de masses égales, placées à distances égales. On ne sait pas
    encore calculer une corde ; on sait calculer une masse tirée par ses deux voisines.
  </p>
  <p>
    Voici sa corde : une file de masses reliées par des ressorts. Tu tiens la première,
    le point rouge.
  </p>

  <File positions={simulation.vue.positions} aLaMain auTenir={tenir} auLacher={simulation.lacher}
        description="Une file de masses reliées par des ressorts. La première masse, à gauche, peut être secouée du doigt." />
  <!-- min-height : la phrase change ; on lui réserve sa place pour que rien ne saute. -->
  <p class="ecran-note constat" aria-live="polite">
    {#if debutDeLaSecousse === null}
      Secoue le point rouge, vers le haut ou vers le bas.
    {:else if !aVu}
      Regarde ce qui arrive aux autres masses…
    {:else}
      La bosse s'en va le long de la file. Recommence autant que tu veux.
    {/if}
  </p>

  {#if aVu}
    <div class="ecran-panneau">
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Tu n'as touché qu'une masse, et toutes les autres ont bougé, l'une après l'autre.
        À quelle vitesse la bosse voyage-t-elle, et de quoi cette vitesse dépend-elle ?
        C'est la question de l'épisode.
      </p>
      <Admis phrases={ADMIS_DE_L_ACCROCHE} />
      <button class="bouton-principal" onclick={auContinuer}>Regarder le montage</button>
    </div>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .constat { min-height: 1.5em; }
</style>
