<!--
  ÉPISODE C3 — LE DÉFI, « LA FLAMME QUI MANQUE D'AIR »
  ====================================================
  LIGNE-CHIMIE-EAU.md, C3 : « avec 3 dioxygènes pour 2 méthanes, le comptage donne
  2 CH₄ + 3 O₂ → 2 CO + 4 H₂O : du monoxyde de carbone. C'est la raison pour laquelle on aère
  une pièce où brûle un gaz. » La sécurité reste une INFORMATION, jamais une expérience.
  Le monoxyde de carbone reste dans l'équation, pas sur la paillasse (donnees.js).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { ADMIS_DU_DEFI } from "./donnees.js";

  let { auContinuer } = $props();

  let nCO = $state(1);
  let nH2O = $state(1);
  let reactifs = $derived([{ coef: 2, formule: "CH4" }, { coef: 3, formule: "O2" }]);
  let produits = $derived([{ coef: nCO, formule: "CO" }, { coef: nH2O, formule: "H2O" }]);
  let gauche = $derived(compterCote(reactifs));
  let droite = $derived(compterCote(produits));
  let juste = $derived(gauche.C === droite.C && gauche.H === droite.H && gauche.O === droite.O);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Une flamme qui manque d'air : pour 2 méthanes, l'air n'apporte que 3 dioxygènes au lieu de 4.
    Il n'y a plus assez d'oxygène pour faire du dioxyde de carbone : le carbone ne prend qu'un
    oxygène, et donne du <strong>monoxyde de carbone</strong>, CO. Combien de CO, combien d'eau ?
  </div>

  <Formule latex={equationEnLatex(reactifs, produits)} bloc />
  <div class="reglages">
    <span>CO :</span><Compteur nom="monoxydes de carbone" valeur={nCO} min={1} max={8} bloque={juste} auChanger={(v) => { nCO = v; }} />
    <span>H₂O :</span><Compteur nom="molécules d'eau" valeur={nH2O} min={1} max={8} bloque={juste} auChanger={(v) => { nH2O = v; }} />
  </div>
  <table class="ecran-carnet compte">
    <thead><tr><th>atomes</th><th>à gauche</th><th>à droite</th></tr></thead>
    <tbody>
      <tr class:egal={gauche.C === droite.C}><td>carbone</td><td>{gauche.C}</td><td>{droite.C}</td></tr>
      <tr class:egal={gauche.H === droite.H}><td>hydrogène</td><td>{gauche.H}</td><td>{droite.H}</td></tr>
      <tr class:egal={gauche.O === droite.O}><td>oxygène</td><td>{gauche.O}</td><td>{droite.O}</td></tr>
    </tbody>
  </table>

  <div class="ecran-panneau">
    {#if juste}
      <p class="ecran-encadre">
        2 CH₄ + 3 O₂ → 2 CO + 4 H₂O. Toujours autant d'eau, mais du monoxyde de carbone à la place
        du dioxyde. Ce gaz est invisible, n'a pas d'odeur, et il est toxique : il empêche le sang
        de transporter le dioxygène. En France, il intoxique 3 000 à 4 000 personnes par an, et
        en tue une centaine. C'est pour cela qu'on ne bouche jamais les aérations d'une pièce où
        brûle un gaz, et qu'on fait vérifier les chaudières chaque année.
      </p>
      <Admis phrases={ADMIS_DU_DEFI} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {:else if nCO > 1 || nH2O > 1}
      <p class="ecran-note">Astuce : le carbone d'abord (deux méthanes), puis l'hydrogène ; l'oxygène doit tomber juste tout seul.</p>
    {/if}
  </div>
</div>

<style>
  .reglages { display: grid; grid-template-columns: auto auto; gap: 8px 10px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 700; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
</style>
