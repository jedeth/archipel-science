<!--
  ÉPISODE M5 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 7.1, étape 9 : « corde, sinus, cosinus, tangente, trigonométrie. »

  Règle 9 du cadrage : les noms viennent à la fin, quand le joueur sait déjà ce qu'ils
  désignent. Chaque encadré relie un nom à une scène que le joueur vient de jouer.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Le sinus</p>
    <p>Dans un triangle à angle droit, le rapport « en face ÷ grand côté » d'un angle s'appelle son <strong>sinus</strong>. C'est la demi-corde, divisée par le rayon. Sa touche : sin.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le cosinus</p>
    <p>Le rapport « à côté ÷ grand côté » s'appelle le <strong>cosinus</strong> de l'angle. Sa touche : cos.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La tangente</p>
    <Formule latex={"\\tan(\\alpha) = \\dfrac{h}{d}"} bloc />
    <p>Le rapport « en face ÷ à côté » s'appelle la <strong>tangente</strong> de l'angle. C'est elle qui a donné la hauteur de l'arbre. Sa touche : tan.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La trigonométrie</p>
    <p>Passer des angles aux longueurs, et des longueurs aux angles, avec ces trois rapports : c'est la <strong>trigonométrie</strong>. La table des cordes d'Hipparque en est le premier outil connu.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologies relevées dans le Trésor de la langue française et dans l'archive MacTutor.</p>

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
