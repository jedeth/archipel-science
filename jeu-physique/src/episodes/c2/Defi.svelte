<!--
  ÉPISODE C2 — LE DÉFI, « APOLLO »
  ================================
  LIGNE-CHIMIE-EAU.md, C2 : « les piles à combustible des vaisseaux Apollo fournissaient
  l'électricité et l'eau que buvaient les astronautes (la plus grande partie de leur eau :
  Smithsonian). Pour obtenir 6 molécules d'eau, combien de molécules de chaque gaz ? » (6 et 3.)
  Puis, une seule fois dans l'épisode, l'énergie en nombre : « et en vrai ? » (Giac : 29 km).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";
  import { ENTHALPIE_EAU } from "./donnees.js";

  let { auContinuer } = $props();

  let nH2 = $state(1);
  let nO2 = $state(1);
  const N_EAU = 6;
  let reactifs = $derived([{ coef: nH2, formule: "H2" }, { coef: nO2, formule: "O2" }]);
  let produits = $derived([{ coef: N_EAU, formule: "H2O" }]);
  let gauche = $derived(compterCote(reactifs));
  let droite = $derived(compterCote(produits));
  let juste = $derived(gauche.H === droite.H && gauche.O === droite.O);
  let hauteur = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function enVrai() {
    occupe = true;
    erreur = "";
    try {
      hauteur = (await calculerEnUnite(ENTHALPIE_EAU + "_kJ/(1_kg*9.81_(N/kg))", "km")).nombre;
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    1969 : les vaisseaux Apollo vont vers la Lune avec des piles à combustible. Elles donnent
    l'électricité du vaisseau, et la plus grande partie de l'eau que boivent les astronautes.
    Pour obtenir 6 molécules d'eau, combien de molécules de chaque gaz faut-il ?
  </div>

  <Formule latex={equationEnLatex(reactifs, produits)} bloc />
  <div class="reglages">
    <span>H₂ :</span><Compteur nom="dihydrogènes" valeur={nH2} min={1} max={20} bloque={juste} auChanger={(v) => { nH2 = v; }} />
    <span>O₂ :</span><Compteur nom="dioxygènes" valeur={nO2} min={1} max={20} bloque={juste} auChanger={(v) => { nO2 = v; }} />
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
      <p class="ecran-encadre">6 dihydrogènes et 3 dioxygènes : l'équation de la paillasse, multipliée par 3.</p>
      {#if hauteur === null}
        <button class="bouton-secondaire" disabled={occupe} onclick={enVrai}>Et en vrai, combien d'énergie ?</button>
      {:else}
        <p class="ecran-encadre">
          Former 18 grammes d'eau, une grosse cuillère, rend 286 kilojoules, dont une partie en
          chaleur. De quoi soulever un sac de 1 kg à <strong>{formaterNombre(hauteur, 0)} km</strong> de
          haut (Giac), si tout servait. C'est la hauteur de l'épisode 6b, en bien plus grand.
        </p>
      {/if}
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .reglages { display: grid; grid-template-columns: auto auto; gap: 8px 10px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 700; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
</style>
