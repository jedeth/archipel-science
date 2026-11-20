<!--
  ÉPISODE C1 — SCÈNE « LA FORMULE » : L'ÉQUATION DE RÉACTION
  ==========================================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C1 : « le joueur part de H₂O → H₂ + O, voit l'orphelin,
  multiplie le réactif par 2 (règle « on n'ajoute que des molécules entières ») ».

  LES PHASES :
    1. « orphelin »   : H₂O → H₂ + O : le O seul n'est pas une molécule ; trois gestes, dont
                        deux montrés par leur conséquence (O₂ sans rien d'autre ; H₄O₂) ;
    2. « coefficients » : 2 H₂O → ? H₂ + ? O₂ ; deux compteurs, le tableau des atomes se
                        met à jour ;
    3. « fini »       : 2 H₂O → 2 H₂ + O₂.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { GESTES_DE_LA_FORMULE, ADMIS_DE_LA_FORMULE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("orphelin");
  let geste = $state(null);
  let nH2 = $state(1);
  let nO2 = $state(1);

  let reactifs = $derived([{ coef: 2, formule: "H2O" }]);
  let produits = $derived([{ coef: nH2, formule: "H2" }, { coef: nO2, formule: "O2" }]);
  let gauche = $derived(compterCote(reactifs));
  let droite = $derived(compterCote(produits));
  let juste = $derived(gauche.H === droite.H && gauche.O === droite.O);

  function choisir(g) {
    geste = g;
    if (g.bon) { phase = "coefficients"; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "orphelin"}
      Avec une seule molécule d'eau, on obtient un dihydrogène et un oxygène seul. Écrit avec
      les formules :
    {:else if phase === "coefficients"}
      Deux molécules d'eau. Combien de dihydrogènes, combien de dioxygènes ? Règle les deux
      nombres jusqu'à ce que le compte tombe juste.
    {/if}
  </div>

  {#if phase === "orphelin"}
    <Formule latex={"\\mathrm{H_{2}O} \\longrightarrow \\mathrm{H_{2}} + \\mathrm{O}"} bloc />
    <p class="ecran-encadre">Ce O seul n'est pas une molécule : il lui reste deux trous libres. Quel geste ?</p>
    <div class="gestes">
      {#each GESTES_DE_LA_FORMULE as g (g.id)}
        <button class="bouton-secondaire geste" onclick={() => choisir(g)}>{g.texte}</button>
      {/each}
    </div>
    {#if geste !== null && !geste.bon}<p class="ecran-encadre detour">{geste.consequence}</p>{/if}
  {:else}
    <Formule latex={equationEnLatex(reactifs, produits)} bloc />
    <div class="reglages">
      <span>H₂ :</span><Compteur nom="dihydrogènes" valeur={nH2} min={1} max={6} bloque={juste} auChanger={(v) => { nH2 = v; }} />
      <span>O₂ :</span><Compteur nom="dioxygènes" valeur={nO2} min={1} max={6} bloque={juste} auChanger={(v) => { nO2 = v; }} />
    </div>
    <table class="ecran-carnet compte">
      <thead><tr><th>atomes</th><th>à gauche</th><th>à droite</th></tr></thead>
      <tbody>
        <tr class:egal={gauche.H === droite.H}><td>hydrogène</td><td>{gauche.H}</td><td>{droite.H}</td></tr>
        <tr class:egal={gauche.O === droite.O}><td>oxygène</td><td>{gauche.O}</td><td>{droite.O}</td></tr>
      </tbody>
    </table>
    <div class="ecran-panneau">
      {#if juste}
        <p class="ecran-encadre">
          Le compte tombe juste : c'est l'<strong>équation de la réaction</strong>. Les nombres
          devant les formules disent combien de molécules ; une formule, elle, ne change jamais.
          Deux dihydrogènes pour un dioxygène : les deux tubes.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
      {:else}
        <p class="ecran-note">Les lignes du tableau deviennent vertes quand le compte est juste.</p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .gestes { display: grid; gap: 8px; }
  .geste { min-height: 48px; text-align: left; }
  .reglages { display: grid; grid-template-columns: auto auto; gap: 8px 10px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 700; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
