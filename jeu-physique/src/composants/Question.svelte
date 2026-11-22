<!--
  COMPOSANT « QUESTION » (ligne de la vague)
  ==========================================
  Une question à l'intérieur d'une scène : quelques réponses, dont une seule est la bonne.
  Chaque réponse a son commentaire. Une mauvaise réponse n'est pas punie : son commentaire
  dit ce qu'elle entraînerait, et invite à en toucher une autre (cadrage : « la mauvaise
  réponse est montrée par sa conséquence » ; « aucune note »).

  Le composant Echauffement enchaîne trois questions de ce format ; celui-ci en pose une
  seule, au milieu d'une scène, et prévient son parent quand la bonne réponse est trouvée.

  Une question : { demande, bonne, reponses: [{ id, texte, commentaire }] }.
  (Elle peut aussi porter une « situation » ; c'est la scène qui l'affiche, à sa façon.)

  Utilisation :
    <Question question={QUESTION_DU_PASSAGE} auJuste={() => { trouve = true; }} />
-->
<script>
  import Choix from "./Choix.svelte";

  let {
    question,               // la question (voir le format ci-dessus)
    enColonne = false,      // true : les réponses sont empilées (pour des réponses longues)
    auJuste = () => {}      // appelée une fois, quand le joueur touche la bonne réponse
  } = $props();

  let choisie = $state(null);         // la réponse touchée (un des objets de la liste), ou null
  let juste = $derived(choisie !== null && choisie.id === question.bonne);

  function choisir(reponse) {
    choisie = reponse;
    if (reponse.id === question.bonne) { auJuste(); }
  }
</script>

<div class="question">
  <p class="demande">{question.demande}</p>
  <!-- bloque : une fois la bonne réponse trouvée, on ne peut plus en changer. -->
  <Choix reponses={question.reponses} choisie={choisie} bloque={juste} {enColonne} auChoisir={choisir} />
  {#if choisie !== null}
    <!-- aria-live : un lecteur d'écran annonce le commentaire quand il apparaît. -->
    <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {#if !juste}<p class="ecran-note">Touche une autre réponse.</p>{/if}
  {/if}
</div>

<style>
  /* align-self: stretch : la question prend toute la largeur du panneau qui la contient. */
  .question { align-self: stretch; display: flex; flex-direction: column; gap: 8px; }
  .demande { margin: 0; font-weight: 700; }
  /* Le commentaire d'une mauvaise réponse : un liseré orange, ni rouge ni croix. */
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
