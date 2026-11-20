<!--
  ÉPISODE 7a — ÉTAPE « DISPOSITIF »
  =================================
  EPISODES-6-7.md, 7.1, étape 2 : deux mondes, ce qu'on voit (le spectromètre) et ce qu'on
  modélise (la molécule, puis son ressort). L'échelle ; le geste vécu de la balançoire.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Molecule from "./Molecule.svelte";
  import Spectre from "./Spectre.svelte";
  import { ADMIS_DU_DISPOSITIF } from "./donnees.js";
  let { auContinuer } = $props();

  let phase = $state(0);
  const PHASES = 4;
</script>

<div class="ecran dispositif">
  <h2>Le spectromètre</h2>
  <p>
    Un tube de verre rempli de chlorure d'hydrogène, un gaz. D'un côté, une lampe qui donne de
    la lumière infrarouge. De l'autre, un détecteur qui mesure ce qui traverse, couleur par
    couleur (ici, longueur d'onde par longueur d'onde). Les longueurs d'onde se comptent en
    micromètres (µm) : des millièmes de millimètre.
  </p>
  <Spectre />

  {#if phase >= 1}
    <h3>La molécule</h3>
    <p>
      Dans le gaz, des molécules faites de deux atomes : un chlore (gros, vert) et un hydrogène
      (petit, blanc). Les couleurs sont une convention des chimistes.
    </p>
    <Molecule modele={phase >= 2 ? "ressort" : "tige"} />
  {/if}
  {#if phase >= 2}
    <p>On remplace la liaison entre les deux atomes par un petit ressort.</p>
  {/if}
  {#if phase >= 3}
    <p class="echelle">
      <strong>L'échelle :</strong> tout ce que tu vas voir est agrandi cent millions de fois, et
      ralenti cent mille milliards de fois.
    </p>
    <p class="geste">
      <strong>Un geste que tu connais :</strong> pousse une balançoire. Si tu pousses au bon
      rythme, elle monte haut ; à contretemps, elle ne monte pas.
    </p>
    <p class="geste">
      <strong>À refaire chez toi, un jour de soleil, à deux :</strong> l'expérience d'Herschel,
      racontée sur la carte souvenir. <strong>Ne regarde jamais le Soleil</strong>, ni à travers
      le prisme.
    </p>
    <Admis phrases={ADMIS_DU_DISPOSITIF} />
  {/if}

  <div class="ecran-panneau">
    {#if phase < PHASES - 1}
      <button class="bouton-principal" onclick={() => { phase = phase + 1; }}>
        {phase === 0 ? "Regarder dans le tube" : phase === 1 ? "Remplacer la liaison" : "Continuer"}
      </button>
    {:else}
      <button class="bouton-principal" onclick={auContinuer}>Allumer la lampe</button>
    {/if}
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 12px 0 4px 0; font-size: 16px; }
  .geste, .echelle { padding: 8px 10px; border-radius: 8px; background: var(--carte); border: 1px solid var(--trait); }
</style>
