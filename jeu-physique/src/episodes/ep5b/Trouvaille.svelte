<!--
  ÉPISODE 5b — ÉTAPE « TROUVAILLE »
  =================================
  Les noms : l'énergie cinétique a sa formule ; la vitesse au passage ; la conservation,
  outil de calcul ; au niveau « prouver », le portrait de phase.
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
    <p class="mot">L'énergie cinétique</p>
    <Formule latex={"E_c = \\dfrac{1}{2}\\,m\\,v^{2}"} bloc />
    <p>La jauge « mouvement », maintenant calculée.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La conservation de l'énergie, outil de calcul</p>
    <Formule latex={"\\dfrac{1}{2}\\,m\\,v^{2} + \\dfrac{1}{2}\\,k\\,x^{2} = \\dfrac{1}{2}\\,k\\,A^{2}"} bloc />
    <p>
      Le total ne change pas : il suffit de le connaître à un instant pour trouver la vitesse
      à un autre, sans chronomètre.
      {#if carnet.vitesseCalculee}Au passage : <ValeurAffichee valeur={carnet.vitesseCalculee} avecSymbole={false} />.{/if}
    </p>
  </div>

  {#if carnet.preuveFaite}
    <div class="ecran-encadre nom">
      <p class="mot">Le portrait de phase</p>
      <p>
        La position et la vitesse, tracées l'une contre l'autre : un cercle, à la bonne
        échelle, sur lequel Pythagore donne la loi des jauges.
      </p>
    </div>
  {/if}

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille">
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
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
  .nom { margin-bottom: 10px; overflow-x: auto; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
