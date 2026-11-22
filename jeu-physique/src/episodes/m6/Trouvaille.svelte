<!--
  ÉPISODE M6 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 8.2, étape 9 : « fonction, variable, image, antécédent, courbe
  représentative. Pastilles : fonction, algèbre. »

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
    <p class="mot">Une fonction</p>
    <Formule latex={"f(L) = \\dfrac{v}{2L}"} bloc />
    <p>Ta machine, qui prend une longueur et rend une fréquence, s'appelle une <strong>fonction</strong>. À chaque nombre qu'on y entre, elle en fait correspondre un seul.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La variable</p>
    <p>Le nombre qu'on entre dans la machine, et qu'on peut changer à volonté, est la <strong>variable</strong>. Ici, c'est la longueur L.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Image et antécédent</p>
    <p>Ce que la machine rend est l'<strong>image</strong> : 220 Hz est l'image de 32,5 cm. Dans l'autre sens, 32,5 cm est un <strong>antécédent</strong> de 220 Hz. Dans le défi, tu cherchais un antécédent.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La courbe représentative</p>
    <p>Tes points sur le graphique, et tous ceux que la machine pourrait y ajouter, dessinent la <strong>courbe représentative</strong> de la fonction : on y lit, d'un coup d'œil, comment la fréquence change avec la longueur.</p>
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
