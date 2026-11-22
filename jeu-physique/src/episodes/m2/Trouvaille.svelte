<!--
  ÉPISODE M2 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 4.1, étape 9 : « proportion, rapport, quatrième proportionnelle,
  triangles semblables. Pastille : proportion. »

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
    <p class="mot">Un rapport</p>
    <p>« L'ombre de la pyramide vaut 73,3 fois celle du bâton » : ce nombre de fois s'appelle un <strong>rapport</strong>. C'est une division : une longueur par une autre.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Une proportion</p>
    <Formule latex={"\\dfrac{H}{b} = \\dfrac{S}{s}"} bloc />
    <p>Deux rapports égaux forment une <strong>proportion</strong>. Sur le graphique, elle se voit : les points sont alignés avec zéro.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La quatrième proportionnelle</p>
    <p>Dans une proportion, trois nombres connus donnent le quatrième : c'est la <strong>quatrième proportionnelle</strong>. Le bâton et les deux ombres ont donné la hauteur.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Des triangles semblables</p>
    <p>Deux triangles qui ont la même forme, l'un étant l'agrandissement de l'autre, sont des <strong>triangles semblables</strong>. Ils ont les mêmes angles, et leurs côtés gardent le même rapport.</p>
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
