<!--
  ÉPISODE 6b — ÉTAPE « TROUVAILLE »
  =================================
  EPISODE-6-PENDULE.md : énergie potentielle de pesanteur, m g h ; le travail du poids ne
  dépend que de la hauteur ; conservation (rappel de l'épisode 5).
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
    <p class="mot">L'énergie potentielle de pesanteur</p>
    <Formule latex={"E_p = m\\,g\\,h"} bloc />
    <p>L'énergie que la hauteur garde : un rectangle, parce que le poids ne change pas en montant. {#if carnet.energie}Ton effort : <ValeurAffichee valeur={carnet.energie} avecSymbole={false} />.{/if}</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le chemin ne compte pas</p>
    <p>Seule compte la hauteur : la bille remonte à la ligne CD quel que soit le clou, et arrive en bas à la vitesse √(2 g h) quel que soit le chemin.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La conservation de l'énergie, encore</p>
    <p>Comme le ressort des épisodes 5a et 5b : deux jauges qui s'échangent, un total qui ne bouge pas. Le pendule est bien le même oscillateur, déguisé.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">À essayer</p>
    <p>Sur un toboggan droit ou tournant, si rien ne frotte, on arrive en bas à la même vitesse : seule compte la hauteur.</p>
  </div>

  <h3>D'où vient ce mot ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as p (p.terme)}<div class="pastille"><dt>{p.terme}</dt><dd>{p.origine}</dd></div>{/each}
  </dl>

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
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); border-left: 4px solid var(--admise); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
</style>
