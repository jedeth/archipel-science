<!--
  ÉPISODE C1 — ÉTAPE « DISPOSITIF »
  =================================
  Deux mondes montrés ensemble (LIGNE-CHIMIE-EAU.md, section 2) : ce qu'on voit (la pile, le
  bac, les tubes) et ce qu'on compte (les boules de la paillasse). Pas d'expérience à la
  maison : aucun protocole sûr n'a été trouvé (histoire.js).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import Montage from "./Montage.svelte";
  import { paillasseVide, ajouterMolecule } from "../../lib/paillasse.js";
  import { ADMIS_DU_DISPOSITIF } from "./donnees.js";
  let { auContinuer } = $props();

  let phase = $state(0);
  const eau = ajouterMolecule(paillasseVide(), "H2O");
</script>

<div class="ecran dispositif">
  <h2>Ce qu'on voit</h2>
  <Montage />
  <p>
    Une pile, deux fils, un bac d'eau. Le bout de chaque fil est sous un tube rempli d'eau et
    retourné : si un gaz se forme sur le fil, il monte dans le tube et chasse l'eau. Les
    graduations disent son volume, en millilitres.
  </p>
  {#if phase >= 1}
    <h2>Ce qu'on compte</h2>
    <p>
      À côté, une paillasse de modèles moléculaires, en trois dimensions : des boules et des
      liaisons. Voici une molécule d'eau : un atome d'oxygène (rouge) et deux atomes
      d'hydrogène (blancs). Glisse le doigt sur le fond pour la tourner.
    </p>
    <Paillasse3D etat={eau} hauteur={200} />
    <p class="mot">
      Dans ce jeu, l'<strong>hydrogène</strong> est l'atome, la boule blanche ; le
      <strong>dihydrogène</strong>, H₂, est le gaz : deux atomes d'hydrogène accrochés. De même,
      l'oxygène et le dioxygène, O₂.
    </p>
    <Admis phrases={ADMIS_DU_DISPOSITIF} />
  {/if}
  <div class="ecran-panneau">
    {#if phase === 0}
      <button class="bouton-principal" onclick={() => { phase = 1; }}>Et ce qu'on compte ?</button>
    {:else}
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 18px; }
  .mot { padding: 8px 10px; border-radius: 8px; background: var(--carte); border: 1px solid var(--trait); }
</style>
