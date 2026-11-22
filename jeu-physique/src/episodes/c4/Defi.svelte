<!--
  ÉPISODE C4 — LE DÉFI, « L'AMMONIAC » (1811, LE MÊME RAISONNEMENT)
  =================================================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C4 : « 1 volume de diazote et 3 de dihydrogène donnent 2
  volumes d'ammoniac : quelle formule ? » (N₂ + 3 H₂ → 2 NH₃). Les volumes : 100 d'azote pour
  300 d'hydrogène chez Gay-Lussac ; les 2 volumes d'ammoniac, rapportés par Avogadro.
  Relecture du 22/11 : le défi passe AVANT Karlsruhe, et sert de verrou. Il ruine l'hypothèse
  « mixte » (l'hydrogène en atomes seuls) : 3 volumes d'hydrogène pour 2 volumes d'ammoniac,
  ce serait un hydrogène et demi par molécule. L'hydrogène se coupe : il va au moins par paires.
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Volumes from "./Volumes.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { FORMULES_DE_L_AMMONIAC, ADMIS_DE_L_AMMONIAC } from "./donnees.js";

  let { auContinuer } = $props();
  let choisie = $state(null);
  let verrou = $state(false);

  const REACTIFS = [{ coef: 1, formule: "N2" }, { coef: 3, formule: "H2" }];
  let produits = $derived(choisie ? [{ coef: 2, formule: choisie.id }] : []);
  let gauche = $derived(compterCote(REACTIFS));
  let droite = $derived(choisie ? compterCote(produits) : null);
  let juste = $derived(droite !== null && gauche.N === droite.N && gauche.H === droite.H);
</script>

<div class="ecran">
  <Bandeau numero={3} lieu="Verceil" annee="1811" qui="Le même raisonnement, sur un autre gaz" />
  <div class="ecran-consigne">
    L'ammoniac, un gaz à l'odeur piquante, se fait avec de l'azote et de l'hydrogène. 1 volume
    d'azote et 3 volumes d'hydrogène donnent 2 volumes d'ammoniac. Un volume, une molécule :
    quelle est la formule de l'ammoniac ?
  </div>

  <Volumes colonnes={[{ titre: "azote", n: 1, formule: "N2" }, { titre: "hydrogène", n: 3, formule: "H2" }, { titre: "ammoniac", n: 2, formule: choisie ? choisie.id : null }]} />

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
        <Admis phrases={ADMIS_DE_L_AMMONIAC} />
        {#if !verrou}
          <button class="bouton-secondaire" onclick={() => { verrou = true; }}>Et si l'hydrogène allait en atomes seuls ?</button>
        {:else}
          <p class="ecran-encadre">
            Alors 3 volumes d'hydrogène, ce seraient 3 atomes, à partager entre 2 molécules
            d'ammoniac : un hydrogène et demi chacune. Impossible : un atome ne se coupe pas.
            L'hydrogène va donc au moins par paires, et l'eau HO avec un hydrogène seul ne tient
            plus. Avec les deux gaz, l'hypothèse d'Avogadro raconte la même histoire.
          </p>
          <button class="bouton-principal" onclick={auContinuer}>Karlsruhe, cinquante ans plus tard</button>
        {/if}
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
