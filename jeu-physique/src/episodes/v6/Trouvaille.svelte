<!--
  ÉPISODE V6 — ÉTAPE 8 : « TROUVAILLE »
  =====================================
  LIGNE-ONDES.md, 6, V6 : « la lumière se comporte comme une onde ; la couleur est une
  longueur d'onde. »

  Règle 9 du cadrage : les noms viennent à la fin. Jusqu'ici, l'épisode a dit « le pas des
  franges », « la lumière s'étale », « milliardième de mètre ».
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La lumière se comporte comme une onde</p>
    <p>De la lumière ajoutée à de la lumière peut faire du noir : c'est une <strong>interférence</strong>, comme pour deux sons ou deux vagues. Des grains ne feraient pas cela. La lumière se comporte donc comme une onde.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'interfrange</p>
    <Formule latex={"i = \\dfrac{\\lambda \\times D}{a}"} bloc />
    <p>Le pas des franges, d'une bande brillante à la suivante, s'appelle l'<strong>interfrange</strong>. Il grandit avec la longueur d'onde et avec la distance de l'écran ; il diminue quand on écarte les fentes.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La couleur est une longueur d'onde</p>
    <p>Rouge : 650 milliardièmes de mètre. Vert : 530. Bleu : 450. Le milliardième de mètre s'appelle le <strong>nanomètre</strong>, et s'écrit « nm ». Toutes les couleurs que l'œil voit tiennent entre 400 et 700 nm environ.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La diffraction</p>
    <p>En passant par une ouverture très fine, ou en frôlant le bord d'un objet, la lumière s'étale au lieu de filer droit : c'est la <strong>diffraction</strong>. C'est elle qui éclaire toute la bande de l'écran derrière une seule fente, et qui met un point brillant au centre de l'ombre d'un disque.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Ce que l'enquête a montré</p>
    <p>Presque tous les savants suivaient Newton. Deux expériences ont pesé lourd pour les faire changer d'avis : des franges sur un écran, et un point de lumière au milieu d'une ombre.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologie relevée dans le dictionnaire Larousse.</p>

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
