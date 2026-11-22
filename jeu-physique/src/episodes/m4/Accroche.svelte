<!--
  ÉPISODE M4 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNE-MESURE.md, 6.1, étape 1 : « Perge et Alexandrie, vers 200 avant notre ère.
  Apollonius, "le grand géomètre", donne à trois courbes des noms qui ressemblent à des
  figures de style : parabole, ellipse, hyperbole. Question : "Pourquoi une courbe
  porte-t-elle le nom des récits de l'Évangile ?" »

  L'accroche cite les trois noms : la question de l'épisode porte sur eux. Mais elle ne dit
  pas ce qu'ils désignent : c'est la trouvaille qui le fera.

  On ne dit pas ici « Apollonius donne ces noms » : qui les a donnés est discuté (voir
  histoire.js). On dit seulement qu'ils sont dans son livre.

  Le joueur donne un premier avis, qui n'est pas jugé. La réponse est sur la carte souvenir.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { REPONSES_DE_L_ACCROCHE, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // Les trois mots du livre, et le sens qu'ils ont aussi dans la langue de tous les jours.
  const MOTS = [
    { mot: "parabole", sens: "un récit qui en dit plus qu'il n'en a l'air" },
    { mot: "ellipse", sens: "un mot qu'on laisse de côté dans une phrase" },
    { mot: "hyperbole", sens: "une exagération : « je meurs de faim »" }
  ];

  let avis = $state(null);            // le premier avis du joueur, ou null
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Apollonius, que ses contemporains appellent « le grand géomètre », écrit huit livres
    sur trois courbes. Dans son livre, elles portent des noms que tu connais peut-être
    d'ailleurs :
  </p>

  <!-- Les trois mots, chacun avec son sens de tous les jours. -->
  <dl class="mots">
    {#each MOTS as ligne (ligne.mot)}
      <div class="mot"><dt>{ligne.mot}</dt><dd>{ligne.sens}</dd></div>
    {/each}
  </dl>

  <p class="question">Pourquoi une courbe porte-t-elle le même nom qu'un récit ?</p>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton avis est noté. La réponse est à la fin de l'épisode. D'abord, il faut voir ces
        courbes : il suffit d'une lampe de poche et d'un mur.
      </p>
      <Admis phrases={ADMIS_DE_L_ACCROCHE} />
      <button class="bouton-principal" onclick={auContinuer}>Allumer la lampe</button>
    {/if}
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .mots { margin: 0 0 12px 0; }
  .mot { margin-bottom: 8px; padding: 8px 12px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .mot dt { font-weight: 700; font-size: 17px; }
  .mot dd { margin: 2px 0 0 0; font-size: 14px; color: var(--encre-douce); }
</style>
