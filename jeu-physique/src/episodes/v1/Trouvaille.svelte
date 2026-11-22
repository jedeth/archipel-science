<!--
  ÉPISODE V1 — ÉTAPE 10 : « TROUVAILLE »
  ======================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 9 : « couplage, battements, les deux façons
  d'osciller ensemble (en phase, en opposition). De l'énergie voyage sans que rien ne
  change de place. »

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
    <p class="mot">Des oscillateurs couplés</p>
    <p>Deux oscillateurs qu'un lien relie, même un lien très faible, sont <strong>couplés</strong>. Ton petit ressort était le <strong>couplage</strong>. Chez Huygens, c'était la barre.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">En phase, en opposition</p>
    <Formule latex={"T = 2\\pi\\sqrt{\\dfrac{m}{k + 2k'}}"} bloc />
    <p>Tes deux lâchers où rien ne s'échange ont un nom. Du même côté, les masses oscillent <strong>en phase</strong>. En sens opposés, elles oscillent <strong>en opposition de phase</strong> : c'est la formule ci-dessus. Tout autre mouvement est un mélange des deux.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Les battements</p>
    <Formule latex={"f_2 - f_1"} bloc />
    <p>Le va-et-vient du mouvement, d'une masse à l'autre, s'appelle des <strong>battements</strong>. Leur rythme est la différence des deux rythmes : c'est ce que tu as calculé dans le défi.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">De l'énergie qui voyage</p>
    <p>La barre de couleur est passée d'un bout à l'autre : de l'<strong>énergie</strong> a voyagé de la masse de gauche à la masse de droite. Pourtant aucune masse n'a quitté sa place. Retiens cette idée : elle va servir.</p>
  </div>

  <h3>D'où vient ce mot ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologie relevée dans le dictionnaire de l'Académie française.</p>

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
