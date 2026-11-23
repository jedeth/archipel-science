<!--
  ÉPISODE C4 — ÉTAPE « TROUVAILLE »
  =================================
  Formule chimique, indice, hypothèse d'Avogadro ; masse relative d'un atome.
-->
<script>
  import { PASTILLES } from "./histoire.js";
  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">L'hypothèse d'Avogadro</p>
    <p>Un même volume de gaz, à la même température et à la même pression, contient le même nombre de molécules. Elle a permis de compter des molécules avec des éprouvettes.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La formule chimique</p>
    <p>H₂O, NH₃ : les lettres disent quels atomes, les indices combien. Une formule ne se devine pas : il a fallu cinquante ans d'enquête pour trouver celle de l'eau.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La masse relative d'un atome</p>
    <p>On ne pèse pas un atome seul ; on compare : l'atome d'oxygène pèse environ 16 fois l'atome d'hydrogène. Ce nombre et la formule se décident ensemble.</p>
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
