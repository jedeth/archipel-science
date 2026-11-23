<!--
  ÉPISODE C3 — SCÈNE « LA FORMULE » : AJUSTER TROIS NOMBRES
  =========================================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C3 : « ajuster trois coefficients en comptant élément par
  élément ; au niveau « prouver », Giac résout le petit système et garde la plus petite
  solution entière. »

  LES PHASES :
    1. « regler »  : CH₄ + ? O₂ → CO₂ + ? H₂O ; deux compteurs et le tableau des trois éléments ;
    2. (prouver)   : une lettre par nombre inconnu, une égalité par élément ; Giac résout.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { AIDE_DE_LA_FORMULE } from "./donnees.js";

  let { auContinuer } = $props();

  let nO2 = $state(1);
  let nH2O = $state(1);
  let aide = $state(false);
  let prouver = $state(false);
  let solution = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  let reactifs = $derived([{ coef: 1, formule: "CH4" }, { coef: nO2, formule: "O2" }]);
  let produits = $derived([{ coef: 1, formule: "CO2" }, { coef: nH2O, formule: "H2O" }]);
  let gauche = $derived(compterCote(reactifs));
  let droite = $derived(compterCote(produits));
  let juste = $derived(gauche.C === droite.C && gauche.H === droite.H && gauche.O === droite.O);
  let essais = $state(0);

  async function resoudre() {
    occupe = true;
    erreur = "";
    try {
      // Les inconnues : b (dioxygènes), c (dioxydes de carbone), d (eaux), pour 1 méthane.
      // Giac : linsolve([c = 1, 4 = 2d, 2b = 2c + d], [b, c, d]) rend [2, 1, 2].
      const r = await demanderAGiac("linsolve([xc=1,4=2*xd,2*xb=2*xc+xd],[xb,xc,xd])");
      const nombres = r.replace(/[[\]\s]/g, "").split(",").map(Number);
      if (nombres.length !== 3 || nombres.some(Number.isNaN)) { throw new Error("réponse illisible"); }
      if (nombres.join(",") !== "2,1,2") { throw new Error("réponse inattendue : " + r); }
      solution = nombres;
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Écris ce que fait la flamme. Un méthane : combien de dioxygènes, combien de molécules
    d'eau ? Règle les deux nombres jusqu'à ce que le compte tombe juste pour les trois sortes
    d'atomes.
  </div>

  <Formule latex={equationEnLatex(reactifs, produits)} bloc />
  <div class="reglages">
    <span>O₂ :</span><Compteur nom="dioxygènes" valeur={nO2} min={1} max={6} bloque={juste} auChanger={(v) => { nO2 = v; essais = essais + 1; }} />
    <span>H₂O :</span><Compteur nom="molécules d'eau" valeur={nH2O} min={1} max={6} bloque={juste} auChanger={(v) => { nH2O = v; essais = essais + 1; }} />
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
    {#if !juste}
      {#if essais >= 4 && !aide}<button class="bouton-secondaire" onclick={() => { aide = true; }}>Un conseil ?</button>{/if}
      {#if aide}<p class="ecran-note">{AIDE_DE_LA_FORMULE}</p>{/if}
    {:else}
      <p class="ecran-encadre">
        Le compte tombe juste : CH₄ + 2 O₂ → CO₂ + 2 H₂O. Trois sortes d'atomes, trois comptes
        à mettre d'accord : on règle d'abord celui qui ne dépend que d'une molécule (le carbone),
        puis l'hydrogène, et l'oxygène en dernier.
      </p>
      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : faire résoudre par Giac</button>
      {:else}
        <div class="ecran-encadre">
          <p>Écrivons b, c et d les nombres inconnus, pour un méthane :</p>
          <Formule latex={"\\mathrm{CH_{4}} + b\\,\\mathrm{O_{2}} \\longrightarrow c\\,\\mathrm{CO_{2}} + d\\,\\mathrm{H_{2}O}"} bloc />
          <p>Une égalité par sorte d'atome, à gauche et à droite :</p>
          <Formule latex={"\\begin{cases} \\text{carbone :} & 1 = c \\\\ \\text{hydrogène :} & 4 = 2\\,d \\\\ \\text{oxygène :} & 2\\,b = 2\\,c + d \\end{cases}"} bloc />
          {#if solution === null}
            <button class="bouton-principal" disabled={occupe} onclick={resoudre}>Résoudre avec Giac</button>
          {:else}
            <p>Giac trouve : b = {solution[0]}, c = {solution[1]}, d = {solution[2]}. Ce sont tes nombres. Trois inconnues, trois égalités : un <strong>système d'équations</strong>, comme ceux de seconde, ici à trois inconnues.</p>
          {/if}
        </div>
      {/if}
      <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .reglages { display: grid; grid-template-columns: auto auto; gap: 8px 10px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 700; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
</style>
