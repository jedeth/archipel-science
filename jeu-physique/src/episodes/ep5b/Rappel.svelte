<!--
  ÉPISODE 5b — ÉTAPE « RAPPEL » (à la place de l'accroche et du dispositif)
  =========================================================================
  L'épisode 5b suit directement le 5a : même montage, mêmes jauges. On rappelle ce qui a été
  trouvé, et la question de la porte. Le carnet ne passe pas d'un épisode à l'autre : les
  valeurs sont redites, pas transmises.
-->
<script>
  import BancHorizontal from "../ep5a/BancHorizontal.svelte";
  import Jauges from "../ep5a/Jauges.svelte";
  import Formule from "../../composants/Formule.svelte";

  let { auContinuer } = $props();
</script>

<div class="ecran rappel">
  <h2>Où en étions-nous ?</h2>

  <Jauges mouvement={16} ressort={0} total={16} />
  <BancHorizontal ecart={0} />

  <p>
    Le ressort souple, couché sur la table, et la masse de 100 g. Lâchée à 4 cm, elle passe
    par sa position de repos avec toute son énergie dans la jauge « mouvement » : 16
    carreaux, 3,2 mJ. Ce que contenait le ressort à 4 cm, tu l'as calculé avec le triangle :
  </p>
  <Formule latex={"\\dfrac{1}{2}\\,k\\,x^{2}"} bloc />
  <p class="question">
    Avec les jauges, peut-on calculer la vitesse de la masse quand elle passe par sa
    position de repos, sans la mesurer ?
  </p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .rappel { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
</style>
