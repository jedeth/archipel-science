<!--
  COMPOSANT « ÉCHAUFFEMENT » (ligne de l'eau)
  ===========================================
  Trois questions courtes, l'une après l'autre ; chaque réponse a son commentaire ; une
  mauvaise réponse invite à en toucher une autre. Les épisodes de l'oscillateur ont chacun
  leur échauffement ; la ligne de l'eau partage celui-ci.
  Une question : { situation, demande, bonne, reponses: [{ id, texte, commentaire }] }.
-->
<script>
  import Choix from "./Choix.svelte";
  let { questions, auContinuer } = $props();

  let numero = $state(0);
  let choisie = $state(null);
  let question = $derived(questions[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === questions.length - 1);
  function suivante() { if (derniere) { auContinuer(); } else { numero = numero + 1; choisie = null; } }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur {questions.length}</p>
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>
  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={(r) => { choisie = r; }} />
    {#if choisie !== null}<p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>{/if}
    {#if juste}
      <button class="bouton-principal" onclick={suivante}>{derniere ? "Commencer" : "Question suivante"}</button>
    {:else if choisie !== null}
      <p class="ecran-note">Touche une autre réponse.</p>
    {/if}
  </div>
</div>

<style>
  .progression { margin: 4px 2px 8px 2px; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .situation { margin: 0 0 6px 0; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
