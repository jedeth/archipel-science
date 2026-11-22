<!--
  ÉPISODE C4 — LE DÉFI, « L'AMMONIAC »
  ====================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C4 : « 1 volume de diazote et 3 de dihydrogène donnent 2
  volumes d'ammoniac : quelle formule ? » (N₂ + 3 H₂ → 2 NH₃). Les volumes : 100 d'azote pour
  300 d'hydrogène chez Gay-Lussac ; les 2 volumes d'ammoniac, rapportés par Avogadro.
  Le joueur raisonne comme en 1811 : un volume, une molécule ; les gaz par paires.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Volumes from "./Volumes.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { FORMULES_DE_L_AMMONIAC } from "./donnees.js";

  let { auContinuer } = $props();
  let choisie = $state(null);

  const REACTIFS = [{ coef: 1, formule: "N2" }, { coef: 3, formule: "H2" }];
  let produits = $derived(choisie ? [{ coef: 2, formule: choisie.id }] : []);
  let gauche = $derived(compterCote(REACTIFS));
  let droite = $derived(choisie ? compterCote(produits) : null);
  let juste = $derived(droite !== null && gauche.N === droite.N && gauche.H === droite.H);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    L'ammoniac, un gaz à l'odeur piquante, se fait avec de l'azote et de l'hydrogène : 1 volume
    de diazote et 3 volumes de dihydrogène donnent 2 volumes d'ammoniac. Avec l'hypothèse
    d'Avogadro, quelle est la formule de l'ammoniac ?
  </div>

  <Volumes colonnes={[{ titre: "diazote", n: 1, formule: "N2" }, { titre: "dihydrogène", n: 3, formule: "H2" }, { titre: "ammoniac", n: 2, formule: choisie ? choisie.id : null }]} />

  <div class="ecran-panneau">
    <Choix reponses={FORMULES_DE_L_AMMONIAC} choisie={choisie} bloque={juste} auChoisir={(r) => { choisie = r; }} />
    {#if choisie}
      <Formule latex={equationEnLatex(REACTIFS, produits)} bloc />
      <table class="ecran-carnet compte">
        <thead><tr><th>atomes</th><th>à gauche</th><th>à droite</th></tr></thead>
        <tbody>
          <tr class:egal={gauche.N === droite.N}><td>azote</td><td>{gauche.N}</td><td>{droite.N}</td></tr>
          <tr class:egal={gauche.H === droite.H}><td>hydrogène</td><td>{gauche.H}</td><td>{droite.H}</td></tr>
        </tbody>
      </table>
      {#if juste}
        <p class="ecran-encadre">
          NH₃ : un azote et trois hydrogènes. Les deux volumes d'ammoniac se partagent les deux
          azotes et les six hydrogènes. Des volumes de gaz, mesurés aux éprouvettes, ont donné une formule.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {:else}
        <p class="ecran-encadre detour">Le compte ne tombe pas juste avec deux molécules de {choisie.texte} : essaie une autre formule.</p>
      {/if}
    {/if}
  </div>
</div>

<style>
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
