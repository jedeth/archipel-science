<!--
  ÉPISODE 6b — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  EPISODES-6-7.md, 6b, étape 3 : (1) rectangle et triangle de côtés 3 et 4 ; (2) un sac de
  1 kg monté de 2 m puis de 4 m : l'effort (sème l'idée) ; (3) le rappel des jauges du 5a.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Un rectangle a pour côtés 3 cm et 4 cm. Un triangle rectangle a les mêmes côtés autour de l'angle droit.",
      demande: "Leurs aires ?",
      bonne: "12-6",
      reponses: [
        { id: "12-6", texte: "12 et 6 cm²", commentaire: "Oui : le triangle est la moitié du rectangle, comme le triangle du ressort de l'épisode 5a." },
        { id: "12-12", texte: "12 et 12 cm²", commentaire: "Le triangle est la moitié du rectangle : sa diagonale le coupe en deux." },
        { id: "7-35", texte: "7 et 3,5 cm²", commentaire: "7, c'est 3 + 4 : une aire se calcule en multipliant." }
      ]
    },
    {
      situation: "Tu montes un sac de 1 kg de 2 m, d'un étage, puis de 4 m, de deux étages.",
      demande: "L'effort dépensé est-il…",
      bonne: "double",
      reponses: [
        { id: "meme", texte: "le même", commentaire: "Monter deux étages fatigue plus qu'un : le sac pèse autant à chaque marche." },
        { id: "double", texte: "double", commentaire: "Oui : le sac pèse autant à chaque marche. Deux fois plus de marches, deux fois plus d'effort." },
        { id: "quadruple", texte: "quadruple", commentaire: "C'était vrai pour le ressort, qui résiste de plus en plus. Le sac, lui, pèse toujours autant : deux fois plus haut, deux fois plus d'effort." }
      ]
    },
    {
      situation: "Dans l'épisode 5a, la masse au bout du ressort s'arrêtait aux extrémités.",
      demande: "Où était passé son mouvement ?",
      bonne: "ressort",
      reponses: [
        { id: "perdu", texte: "Perdu", commentaire: "Rappelle-toi les deux jauges : le total ne bougeait pas." },
        { id: "ressort", texte: "Rangé dans le ressort", commentaire: "Oui : les deux jauges s'échangeaient, le total restait fixe. Et dans un pendule, où se range-t-il ?" }
      ]
    }
  ];

  let numero = $state(0);
  let choisie = $state(null);
  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);
  function suivante() { if (derniere) { auContinuer(); } else { numero = numero + 1; choisie = null; } }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur {QUESTIONS.length}</p>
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
