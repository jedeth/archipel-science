<!--
  ÉPISODE 7a — ÉTAPE « TROUVAILLE »
  =================================
  Noms : la liaison chimique (covalente), la vibration d'une liaison, le spectre d'absorption,
  l'infrarouge. Raideur : « environ 500 N/m » (décision D17 recommandée). Le nom de la zone,
  « oscillateur harmonique », est gardé pour la fin du 7b.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES } from "./histoire.js";
  let { carnet, auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La liaison chimique</p>
    <p>
      Ce qui tient deux atomes ensemble. Celle de H–Cl est faite d'électrons mis en commun :
      une liaison covalente (programme de seconde). Vue de près, elle se comporte comme un
      ressort très raide : environ 500 N/m.
      {#if carnet.raideur}Ton calcul : <ValeurAffichee valeur={carnet.raideur} avecSymbole={false} />.{/if}
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La vibration d'une liaison</p>
    <Formule latex={"f = \\dfrac{c}{\\lambda} \\qquad T = \\dfrac{1}{f}"} bloc />
    <Formule latex={"k = \\dfrac{4\\pi^{2}\\,m}{T^{2}}"} bloc />
    <p>Près de cent mille milliards d'allers-retours par seconde.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le spectre d'absorption, l'infrarouge</p>
    <p>
      La lumière qu'un gaz arrête, longueur d'onde par longueur d'onde. Le creux dit à quel
      rythme vibrent ses liaisons : au lycée, on reconnaît ainsi les groupes d'atomes d'une
      molécule (spectroscopie infrarouge, programme de première).
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">À essayer</p>
    <p>Pousse quelqu'un sur une balançoire, au bon rythme puis à contretemps. La lumière fait pareil avec la molécule.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as p (p.terme)}<div class="pastille"><dt>{p.terme}</dt><dd>{p.origine}</dd></div>{/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .trouvaille { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 16px 0 6px 0; font-size: 16px; }
  .nom { margin-bottom: 10px; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
