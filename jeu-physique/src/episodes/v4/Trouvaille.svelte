<!--
  ÉPISODE V4 — ÉTAPE 8 : « TROUVAILLE »
  =====================================
  LIGNE-ONDES.md, 6, V4 : « son, célérité du son, écho. Le son va à 68 % de la vitesse des
  molécules qui le portent (485 m/s dans la ligne de la chaleur). »

  Règle 9 du cadrage : les noms viennent à la fin. Ici ils sont peu nombreux : le joueur
  connaît déjà « onde », « célérité » et « milieu » (épisode V2). La trouvaille dit surtout
  ce que l'enquête a établi, et lance un pont vers la ligne du feu.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Le son</p>
    <p>Ce qui va de la montre à l'oreille est une <strong>onde</strong> : l'air se serre puis se détend, de proche en proche, le long du trajet. C'est l'onde longitudinale de l'épisode V2. Il lui faut un milieu : sans air, pas de <strong>son</strong>.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La célérité du son</p>
    <Formule latex={"v = \\sqrt{\\dfrac{1{,}4 \\times P}{\\rho}}"} bloc />
    <p>Dans l'air de tous les jours : environ 340 m/s, un kilomètre en trois secondes. Elle augmente quand l'air est plus chaud. Elle ne dépend pas de la force du son.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'écho</p>
    <p>Un son qui rencontre un mur revient, comme la bosse au bout de la file dans l'épisode V3. Ce retour s'appelle un <strong>écho</strong>. Son retard donne la distance du mur, à condition de compter l'aller et le retour.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Ce que l'enquête a montré</p>
    <p>Un calcul juste dans sa forme peut manquer d'un nombre. Les unités ne le voient pas ; seule une mesure le révèle. Ici, le nombre manquant cachait une idée : la chaleur.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Pour plus tard</p>
    <p>L'air est fait de grains bien trop petits pour être vus, qui filent en tous sens à 485 m/s environ, à 0 °C. Le son ne peut pas aller plus vite que ceux qui le portent : il va à 68 % de leur vitesse. La ligne du feu racontera cette histoire.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologie relevée dans le dictionnaire de l'Académie française (9e édition) et dans Etymonline.</p>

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
