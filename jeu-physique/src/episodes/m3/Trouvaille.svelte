<!--
  ÉPISODE M3 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 5.1, étape 9 : « axiome, postulat, définition, proposition,
  démonstration, théorème, réciproque. Pastilles : axiome, démonstration, théorème. »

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
    <p class="mot">Une conjecture</p>
    <p>« Chaque point de plus double le nombre de régions » : une règle devinée sur des essais s'appelle une <strong>conjecture</strong>. Celle-ci était fausse : 31, pas 32.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Une démonstration</p>
    <p>Une suite de pas dont chacun a sa raison, comme tes trois gestes et leurs tuiles : c'est une <strong>démonstration</strong>. Elle vaut pour tous les cas à la fois, sans en essayer aucun.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Un théorème</p>
    <Formule latex={"a^{2} + b^{2} = c^{2}"} bloc />
    <p>Un résultat démontré s'appelle un <strong>théorème</strong>. Celui-ci, que tu avais vu sur la tablette, porte le nom de Pythagore. Dans le livre d'Euclide, c'est la proposition 47 du premier livre.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Des axiomes</p>
    <p>Une démonstration part toujours de quelque chose. Ce qu'on accepte au départ, sans le prouver, ce sont des <strong>axiomes</strong> : les cinq demandes d'Euclide en sont. Lui les appelait des <strong>postulats</strong>.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Une réciproque</p>
    <p>« Si l'angle est droit, alors a² + b² = c². » Retournée, la phrase devient : « si a² + b² = c², alors l'angle est droit. » C'est la <strong>réciproque</strong>. Euclide la démontre aussi : c'est sa proposition 48. Les baguettes de l'épisode M1 s'en servaient.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologie relevée dans le Trésor de la langue française et le dictionnaire de l'Académie.</p>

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
