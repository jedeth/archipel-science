<!--
  ÉPISODE 5b — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  PROPOSITION DE CLAUDE pour les trois questions (le cadrage n'en donne pas pour le 5b) :
    1. une racine : v² = 49, v = ? (la racine positive) ;
    2. ½ m v² avec 2 kg et 3 m/s (la formule, appliquée une fois) ;
    3. vitesse double : ½ m v² multiplié par ? (sème le « quatre fois » du 5a dans la formule).
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Une vitesse v, positive, vérifie v² = 49 (en m²/s²).",
      demande: "Combien vaut v ?",
      bonne: "7",
      reponses: [
        { id: "7", texte: "7 m/s", commentaire: "Oui : 7 × 7 = 49. La racine carrée défait le carré." },
        { id: "24", texte: "24,5 m/s", commentaire: "24,5, c'est 49 divisé par 2. Mais un carré n'est pas un « fois 2 » : v² = v × v." },
        { id: "-7", texte: "−7 m/s", commentaire: "(−7)² fait bien 49 aussi ! Mais ici, la vitesse est positive : c'est 7." }
      ]
    },
    {
      situation: "Une masse de 2 kg va à 3 m/s. L'énergie de son mouvement s'écrit ½ m v².",
      demande: "Combien vaut-elle ?",
      bonne: "9",
      reponses: [
        { id: "9", texte: "9 J", commentaire: "Oui : ½ × 2 × 3² = ½ × 2 × 9 = 9 joules." },
        { id: "3", texte: "3 J", commentaire: "Tu as pris la vitesse sans son carré : ½ × 2 × 3. C'est v² qu'il faut : 3² = 9." },
        { id: "18", texte: "18 J", commentaire: "18, c'est m v², sans la moitié : c'était l'énergie de Thomas Young, en 1807. Avec le ½, c'est 9." }
      ]
    },
    {
      situation: "La même masse va maintenant deux fois plus vite.",
      demande: "L'énergie de son mouvement est multipliée par…",
      bonne: "4",
      reponses: [
        { id: "2", texte: "2", commentaire: "La vitesse est au carré : deux fois plus vite, c'est 2 × 2 = 4 fois plus d'énergie." },
        { id: "4", texte: "4", commentaire: "Oui : 2² = 4. Comme dans le 5a : deux fois plus loin, quatre fois plus plein." },
        { id: "1", texte: "1", commentaire: "La masse est la même, mais la vitesse a changé, et elle compte au carré." }
      ]
    }
  ];

  let numero = $state(0);
  let choisie = $state(null);

  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  function suivante() {
    if (derniere) { auContinuer(); } else { numero = numero + 1; choisie = null; }
  }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur {QUESTIONS.length}</p>
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>
  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={(r) => { choisie = r; }} />
    {#if choisie !== null}
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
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
