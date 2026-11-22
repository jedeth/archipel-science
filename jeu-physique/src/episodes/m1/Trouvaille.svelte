<!--
  ÉPISODE M1 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 3.4, étape 9 : « Les noms arrivent : hypoténuse, théorème, réciproque,
  contraposée, triplet pythagoricien. Pastilles : géométrie, hypoténuse, théorème, et le
  gou-gu chinois. »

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
    <p class="mot">L'hypoténuse</p>
    <p>Le plus long côté d'un triangle à angle droit, celui qui fait face à l'angle droit, s'appelle l'<strong>hypoténuse</strong>. Un triangle qui a un angle droit s'appelle un <strong>triangle rectangle</strong>.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le théorème de Pythagore</p>
    <Formule latex={"a^{2} + b^{2} = c^{2}"} bloc />
    <p>« Si un triangle est rectangle, alors le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés. » Une phrase vraie pour tous les cas, c'est un <strong>théorème</strong>. Celui-ci porte le nom de Pythagore, qui a vécu plus de mille ans après la tablette.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La réciproque et la contraposée</p>
    <p>La phrase retournée, celle des baguettes, est la <strong>réciproque</strong> : « si a² + b² = c², alors le triangle est rectangle ».</p>
    <p>La phrase qui a démasqué le scribe est la <strong>contraposée</strong> : « si a² + b² ≠ c², alors le triangle n'est pas rectangle ». Elle dit la même chose que le théorème, à l'envers.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Un triplet pythagoricien</p>
    <p>Trois nombres entiers qui font un triangle rectangle : 3, 4, 5 ; 5, 12, 13 ; 119, 120, 169. La tablette en porte quinze.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologies relevées dans le Trésor de la langue française et le dictionnaire de l'Académie.</p>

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
