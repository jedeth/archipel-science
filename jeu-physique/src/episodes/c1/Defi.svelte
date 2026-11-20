<!--
  ÉPISODE C1 — LE DÉFI, « LE SOUS-MARIN »
  =======================================
  LIGNE-CHIMIE-EAU.md, C1 : « sous la mer, l'équipage respire du dioxygène fabriqué à bord par
  électrolyse d'une eau purifiée ; le dihydrogène est rejeté à la mer. Pour 10 molécules de
  dioxygène, combien de molécules d'eau faut-il défaire, et combien de dihydrogène part à la
  mer ? (20 et 20.) » Fait vérifié (histoire.js : A. Cook, sous-marins nucléaires).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import { equationEnLatex, compterCote } from "../../lib/paillasse.js";

  let { auContinuer } = $props();

  let nEau = $state(1);
  let nH2 = $state(1);
  const N_O2 = 10;
  let reactifs = $derived([{ coef: nEau, formule: "H2O" }]);
  let produits = $derived([{ coef: nH2, formule: "H2" }, { coef: N_O2, formule: "O2" }]);
  let gauche = $derived(compterCote(reactifs));
  let droite = $derived(compterCote(produits));
  let juste = $derived(gauche.H === droite.H && gauche.O === droite.O);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un sous-marin reste des semaines sous la mer. L'équipage respire du dioxygène fabriqué à
    bord, en défaisant de l'eau purifiée avec du courant ; le dihydrogène est rejeté à la mer.
    Pour 10 molécules de dioxygène, combien de molécules d'eau faut-il défaire, et combien de
    dihydrogènes partent à la mer ?
  </div>

  <Formule latex={equationEnLatex(reactifs, produits)} bloc />
  <div class="reglages">
    <span>eau :</span><Compteur nom="molécules d'eau" valeur={nEau} min={1} max={40} grandPas={5} bloque={juste} auChanger={(v) => { nEau = v; }} />
    <span>H₂ :</span><Compteur nom="dihydrogènes" valeur={nH2} min={1} max={40} grandPas={5} bloque={juste} auChanger={(v) => { nH2 = v; }} />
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
        20 molécules d'eau défaites, 20 dihydrogènes à la mer, 10 dioxygènes pour l'équipage :
        l'équation de la paillasse, multipliée par 10. Tout a été multiplié par le même nombre,
        comme une recette pour dix.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {:else if nEau > 1 || nH2 > 1}
      <p class="ecran-note">Astuce : l'équation de la paillasse, 2 H₂O → 2 H₂ + O₂, donne un dioxygène. Il en faut dix.</p>
    {/if}
  </div>
</div>

<style>
  .reglages { display: grid; grid-template-columns: auto auto; gap: 8px 10px; justify-content: center; align-items: center; margin: 6px 0; font-weight: 700; }
  .compte { margin: 6px auto; }
  .compte tr.egal td { background: #e3f4ea; }
</style>
