<!--
  ÉPISODE V3 — ÉTAPE 10 : « TROUVAILLE »
  ======================================
  LIGNE-ONDES.md, 6, V3 : « fréquence et hertz ; longueur d'onde ; v = λ × f ; nœuds et
  ventres ; harmoniques ; résonance ; onde stationnaire. »

  Règle 9 du cadrage : les noms viennent à la fin, quand le joueur sait déjà ce qu'ils
  désignent. Jusqu'ici, l'épisode a dit « allers-retours par seconde », « cadence »,
  « vague », « fuseau », « la corde s'emballe ».

  Un dessin accompagne les noms : la corde à trois fuseaux, avec ses nœuds (des anneaux) et
  ses ventres (des traits).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import CordeSecouee from "./CordeSecouee.svelte";
  import { PASTILLES } from "./histoire.js";
  import { CADENCE_DE_LA_TROUVAILLE, NOEUDS_A_MONTRER, VENTRES_A_MONTRER } from "./donnees.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">La fréquence, en hertz</p>
    <p>Le nombre d'allers-retours par seconde s'appelle la <strong>fréquence</strong>. Son unité, que tu lis « Hz » depuis le début, est le <strong>hertz</strong>. Une corde à 50 Hz fait 50 allers-retours par seconde.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La longueur d'onde</p>
    <Formule latex={"v = \\lambda \\times f"} bloc />
    <p>La longueur d'une vague entière, une bosse et un creux, s'appelle la <strong>longueur d'onde</strong>. On l'écrit λ, la lettre grecque « lambda ». Multipliée par la fréquence, elle donne la célérité de l'onde.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Nœuds et ventres</p>
    <CordeSecouee cadence={CADENCE_DE_LA_TROUVAILLE} noeuds={NOEUDS_A_MONTRER} ventres={VENTRES_A_MONTRER}
                  description="La corde à trois fuseaux : des anneaux marquent ses points immobiles, des traits ses points les plus hauts." />
    <p>Les points qui restent immobiles sont les <strong>nœuds</strong> (les anneaux). Les points qui battent le plus sont les <strong>ventres</strong> (les traits). D'un nœud au suivant : un fuseau, la moitié d'une longueur d'onde.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Une onde stationnaire</p>
    <p>Sur la file de V2, la bosse voyageait. Ici, les fuseaux restent sur place : c'est une <strong>onde stationnaire</strong>. Elle est faite de secousses qui vont et reviennent d'un bout à l'autre, et qui se superposent.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Les harmoniques</p>
    <Formule latex={"f_n = n \\times f_1 = \\dfrac{n}{2L}\\sqrt{\\dfrac{F}{\\mu}}"} bloc />
    <p>50, 100, 150, 200 Hz : les fréquences auxquelles la corde vibre d'elle-même sont ses <strong>harmoniques</strong>. Elles sont toutes des multiples de la première, celle de la corde pincée.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La résonance</p>
    <p>Secouée à l'une de ces fréquences, la corde s'emballe : un geste d'un millimètre donne un ventre de 25. C'est la <strong>résonance</strong>. À toute autre fréquence, la corde suit la main sans s'emballer.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Faits relevés dans le Dictionary of Scientific Biography et dans Wikipédia ; le détail est dans les sources de la carte souvenir.</p>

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
