<!--
  ÉPISODE C3 — ÉTAPE « DISPOSITIF »
  =================================
  Ce qu'on voit (le brûleur, la casserole d'eau froide) et ce qu'on compte (sur la paillasse,
  le carbone et ses quatre trous ; le méthane en tétraèdre, donné).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import { paillasseVide, ajouterMolecule } from "../../lib/paillasse.js";
  import { ADMIS_DU_DISPOSITIF } from "./donnees.js";
  let { auContinuer } = $props();
  const METHANE = ajouterMolecule(paillasseVide(), "CH4");
</script>

<div class="ecran dispositif">
  <h2>Ce qu'on voit</h2>
  <p>
    Le brûleur d'une gazinière, et une casserole pleine d'eau bien froide, au fond bien sec.
    Le gaz qui arrive au brûleur brûle dans l'air de la cuisine : une flamme bleue.
  </p>
  <h2>Ce qu'on compte</h2>
  <p>
    Sur la paillasse, une nouvelle boule : le <strong>carbone</strong>, noir, avec quatre trous.
    Voici le gaz de la cuisinière, le méthane : un carbone et quatre hydrogènes. Tourne-le : ce
    n'est pas une croix plate, c'est une pyramide à quatre faces.
  </p>
  <Paillasse3D etat={METHANE} hauteur={200} />
  <Admis phrases={ADMIS_DU_DISPOSITIF} />
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 18px; }
</style>
