<!--
  ÉPISODE V2 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 9 : « onde, célérité, milieu, onde transversale,
  onde longitudinale ; un transport d'énergie sans transport de matière. Deux sens : on peut
  déplacer la première masse en travers de la file, ou le long ; la secousse voyage dans les
  deux cas. »

  Règle 9 du cadrage : les noms viennent à la fin, quand le joueur sait déjà ce qu'ils
  désignent. Un seul encadré demande encore un geste : celui des « deux sens ». Le joueur y
  choisit le sens de la poussée et regarde la secousse voyager.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../../composants/Formule.svelte";
  import File from "./File.svelte";
  import { creerSimulation } from "./simulation.svelte.js";
  import { PASTILLES } from "./histoire.js";
  import { RAIDEUR, MASSE, NOMBRE_DE_MASSES, MASSES_VISIBLES, DUREE_DU_GESTE, HAUTEUR_FORTE } from "./donnees.js";

  let { auContinuer } = $props();

  // La petite file de l'encadré des « deux sens ».
  const simulation = creerSimulation(NOMBRE_DE_MASSES, MASSES_VISIBLES);
  onDestroy(() => simulation.arreter());

  let sens = $state("travers");         // "travers" ou "long" : le sens de la poussée
  // Les sens déjà essayés : il faut avoir vu les deux pour continuer.
  let essayes = $state.raw([]);
  let lesDeuxVus = $derived(essayes.includes("travers") && essayes.includes("long"));

  // Le poussoir pousse dans le sens choisi. Le calcul est le même dans les deux cas : la
  // règle des voisins ne dépend pas du sens. Seul le dessin change.
  function pousser() {
    if (!essayes.includes(sens)) { essayes = [...essayes, sens]; }
    simulation.pousser({
      raideur: RAIDEUR, masse: MASSE, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_FORTE,
      // La bosse met environ 6,4 s à sortir du dessin : on arrête un peu après.
      jusqua: 7
    });
  }

  function changerDeSens(nouveau) {
    simulation.remettreAZero();
    sens = nouveau;
  }
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Une onde</p>
    <p>La bosse qui voyage le long de la file est une <strong>onde</strong>. Elle transporte de l'<strong>énergie</strong> d'un bout à l'autre, et aucune masse ne voyage avec elle : chacune bouge sur place, puis revient.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La célérité</p>
    <Formule latex={"v = a\\,\\sqrt{\\dfrac{k}{m}}"} bloc />
    <p>La vitesse d'une onde s'appelle sa <strong>célérité</strong>. Elle ne dépend pas de la force de la secousse : c'est la file qui la fixe, par ses ressorts et ses masses.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le milieu</p>
    <p>Ce qui porte une onde s'appelle son <strong>milieu</strong>. Ici, c'est la file de masses et de ressorts. Changer le milieu change la célérité.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Transversale, longitudinale</p>
    <p>Jusqu'ici, la première masse était poussée en travers de la file. On peut aussi la pousser le long de la file. <strong>Essaie les deux sens.</strong></p>
    <div class="sens">
      <button class:actif={sens === "travers"} onclick={() => changerDeSens("travers")} disabled={simulation.vue.enMarche}>en travers</button>
      <button class:actif={sens === "long"} onclick={() => changerDeSens("long")} disabled={simulation.vue.enMarche}>le long</button>
    </div>
    <File positions={simulation.vue.positions} {sens}
          description="Une file de masses, poussée en travers ou le long de la file." />
    <button class="bouton-secondaire pousser" onclick={pousser} disabled={simulation.vue.enMarche}>Pousser</button>
    {#if lesDeuxVus}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p aria-live="polite">La secousse voyage dans les deux cas ; dans cette file, à la même célérité. En travers de la file, l'onde est <strong>transversale</strong>. Le long de la file, les masses se serrent puis s'écartent : l'onde est <strong>longitudinale</strong>.</p>
    {/if}
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologies relevées dans le dictionnaire de l'Académie française, Etymonline et le Wiktionnaire.</p>

  <div class="ecran-panneau">
    {#if lesDeuxVus}
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {:else}
      <p class="ecran-note">Pousse la file dans les deux sens pour continuer.</p>
    {/if}
  </div>
</div>

<style>
  .trouvaille { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 16px 0 6px 0; font-size: 16px; }
  .nom { margin-bottom: 10px; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .sens { display: flex; gap: 8px; margin-bottom: 6px; }
  /* flex: 1 : les deux boutons se partagent la largeur. */
  .sens button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 15px; font-weight: 600;
  }
  .sens button.actif { background: var(--action); color: #ffffff; }
  .sens button:disabled { opacity: 0.55; }
  .pousser { display: block; margin: 8px auto; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
