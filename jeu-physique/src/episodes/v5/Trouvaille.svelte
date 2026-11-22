<!--
  ÉPISODE V5 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-ONDES.md, 6, V5 : « superposition, interférence, phase. »

  Règle 9 du cadrage : les noms viennent à la fin, quand le joueur sait déjà ce qu'ils
  désignent. Jusqu'ici, l'épisode a dit « les deux sons s'ajoutent », « un endroit calme »,
  « un endroit fort », « la différence des trajets », « les flèches alignées ou opposées ».
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La superposition</p>
    <p>Quand deux ondes arrivent au même endroit, leurs effets s'ajoutent, bosses et creux comptés avec leur signe : c'est la <strong>superposition</strong>. Chaque onde continue ensuite son chemin, comme si l'autre n'existait pas.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'interférence</p>
    <p>Deux ondes de même fréquence qui se superposent dessinent des endroits forts et des endroits calmes, qui restent en place : c'est une <strong>interférence</strong>. Aux endroits forts, elle est dite constructive ; aux endroits calmes, destructive.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La différence de marche</p>
    <Formule latex={"\\delta = n \\times \\lambda \\quad\\text{ou}\\quad \\delta = \\left(n + \\tfrac{1}{2}\\right) \\times \\lambda"} bloc />
    <p>La différence des deux trajets s'appelle la <strong>différence de marche</strong>. Un nombre entier de longueurs d'onde : interférence constructive. Un entier et demi : destructive.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">En phase, en opposition de phase</p>
    <p>L'angle de la flèche d'une onde s'appelle sa <strong>phase</strong>. Deux flèches alignées : les ondes sont en phase. Deux flèches opposées : elles sont en opposition de phase. Tu avais déjà ces mots pour les deux masses de l'épisode V1.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Les battements</p>
    <Formule latex={"b = f_2 - f_1"} bloc />
    <p>Deux notes de fréquences voisines donnent un son qui enfle et s'éteint : des <strong>battements</strong>. Leur nombre par seconde est la différence des deux fréquences.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologies relevées dans le dictionnaire de l'Académie française (9e édition) et dans Etymonline.</p>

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
