<!--
  ÉPISODE 7a — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  EPISODES-6-7.md, 7.1, étape 3 : (1) masse doublée, période × √2 (rappel du 3a) ; (2) un
  camion et une bille reliés par un ressort : qui bouge le plus ? (sème le mur de chlore) ;
  (3) un aller-retour d'un dix-millième de seconde : combien par seconde ? (prépare f = 1/T).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Une masse oscille au bout d'un ressort : T = 2π √(m / k). On la remplace par une masse deux fois plus lourde, sur le même ressort.",
      demande: "La période est multipliée par…",
      bonne: "racine",
      reponses: [
        { id: "deux", texte: "2", commentaire: "Rappelle-toi l'épisode 3a : une masse quatre fois plus lourde, une période deux fois plus longue. La masse est sous la racine." },
        { id: "racine", texte: "√2, environ 1,41", commentaire: "Oui : la masse est sous la racine. Deux fois plus lourde, √2 fois plus lente." },
        { id: "un", texte: "1 : elle ne change pas", commentaire: "C'était vrai pour le pendule (épisode 6a). Le ressort, lui, ne tire pas plus fort sur une masse plus lourde : elle est plus lente." }
      ]
    },
    {
      situation: "Un ressort relie un camion et une bille. On l'étire, puis on lâche les deux.",
      demande: "Qui bouge le plus ?",
      bonne: "bille",
      reponses: [
        { id: "camion", texte: "Le camion", commentaire: "Le ressort tire les deux aussi fort. Mais le camion, très lourd, change à peine de vitesse (épisode 3a) : la bille fait presque tout le chemin." },
        { id: "bille", texte: "La bille", commentaire: "Oui : le ressort tire les deux aussi fort, et la bille, plus légère, change de vitesse bien plus vite. Le camion reste presque immobile, comme un mur." },
        { id: "autant", texte: "Autant l'un que l'autre", commentaire: "Même force des deux côtés, oui ; mais pas même masse. La bille, légère, part bien plus vite." }
      ]
    },
    {
      situation: "Un aller-retour dure un dix-millième de seconde.",
      demande: "Combien d'allers-retours en une seconde ?",
      bonne: "dixmille",
      reponses: [
        { id: "dixmille", texte: "10 000", commentaire: "Oui : on divise 1 seconde par la durée d'un aller-retour. Le nombre d'allers-retours par seconde s'appelle la fréquence, f = 1 / T." },
        { id: "dixmillieme", texte: "0,0001", commentaire: "C'est la durée d'un seul aller-retour. En une seconde entière, il y en a bien plus." },
        { id: "mille", texte: "1 000", commentaire: "Mille allers-retours d'un dix-millième de seconde ne font qu'un dixième de seconde." }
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
