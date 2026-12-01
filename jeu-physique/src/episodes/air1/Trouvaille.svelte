<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — « TROUVAILLE »
  =======================================================
  LIGNE-AIR.md, étape 1 : la pression de l'air, l'atmosphère. Les deux mots n'arrivent qu'ici,
  après les trois scènes : la découverte avant le nom.
-->
<script>
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La pression de l'air</p>
    <p>L'air appuie sur tout ce qu'il touche, dans tous les sens : vers le bas, vers le haut, sur les côtés. Cette poussée, comptée pour chaque centimètre carré, s'appelle la <strong>pression</strong>. Au bord de la mer, elle vaut le poids d'un objet d'un kilo, à peu près, sur chaque centimètre carré.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'atmosphère</p>
    <p>C'est la couche d'air qui entoure la Terre. Nous vivons tout au fond, comme les poissons au fond de la mer. L'air a un poids : c'est tout l'air empilé au-dessus de nous qui appuie.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Pourquoi on ne sent rien</p>
    <p>L'air pousse de tous les côtés à la fois, avec la même force : les poussées s'annulent. On ne la remarque que si on l'empêche d'appuyer d'un côté. C'est ce que fait le verre plein d'eau.</p>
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
