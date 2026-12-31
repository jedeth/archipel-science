<!--
  L'ÉTABLI DES MODÈLES : « PARS D'UNE QUESTION »
  ==============================================
  La liste des questions d'entrée. Toucher une question règle l'établi et montre sa piste, jamais
  la réponse.

      <Questions questions={QUESTIONS} choisie={2} auChoisir={(i) => …} />
-->
<script>
  let {
    questions,     // [{ texte, piste }]
    choisie,       // le rang de la question choisie, ou −1
    auChoisir,     // la fonction qui reçoit le rang de la question touchée
  } = $props();
</script>

<div class="liste">
  {#each questions as question, i}
    <button type="button" class="choix" aria-pressed={i === choisie} onclick={() => auChoisir(i)}>{question.texte}</button>
  {/each}
</div>
<p class="piste" aria-live="polite" hidden={choisie < 0}>{choisie >= 0 ? questions[choisie].piste : ""}</p>

<style>
  .liste { display: grid; gap: 8px; }
  .liste button { text-align: left; line-height: 1.35; }
</style>
