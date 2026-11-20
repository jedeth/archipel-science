<!--
  ÉPISODE 7b — ÉTAPE « TROUVAILLE »
  =================================
  Le nom de toute la zone arrive ici (décision D15 recommandée) : l'oscillateur harmonique.
  Puis l'effet isotopique, l'énergie de liaison ; au niveau « prouver », la masse réduite.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">L'oscillateur harmonique</p>
    <Formule latex={"T = 2\\pi\\,\\sqrt{\\dfrac{m}{k}}"} bloc />
    <p>
      Une masse, une force qui la ramène, proportionnelle à l'écart : c'est un
      <strong>oscillateur harmonique</strong>, le nom de toute cette partie du jeu. Tu en as vu
      cinq : le ressort, le pendule, l'ombre du cercle, la balançoire, et la liaison entre deux
      atomes.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'effet isotopique</p>
    <p>Même liaison, atome plus lourd : la raie recule. Deux fois plus lourd, presque √2 fois plus loin.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'énergie de liaison</p>
    <p>Ce qu'il faut fournir pour casser une liaison : environ 431 kJ par mole pour H–Cl. Près du repos, la liaison est un ressort ; de loin, elle mollit, puis lâche.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">À essayer</p>
    <p>Pousse une balançoire au bon rythme : elle monte. Raccourcis les chaînes : son rythme change, il faut pousser plus souvent. Assieds-y quelqu'un de plus lourd : son rythme ne change pas (c'est un pendule, épisode 6a). Chaque oscillateur a son rythme, et seul ce rythme le fait monter.</p>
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
