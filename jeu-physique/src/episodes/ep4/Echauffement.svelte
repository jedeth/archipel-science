<!--
  ÉPISODE 4 — ÉTAPE « ÉCHAUFFEMENT »
  ==================================
  Matrice d'un épisode, étape 3 : « trois questions de prérequis, dont une qui sème l'idée
  clé. Une erreur ouvre un détour court, puis on revient. »
  CADRAGE.md, épisode 4 : (1) périmètre d'un cercle de rayon 3 ; (2) la vitesse d'un point
  qui fait le tour d'un cercle de rayon A en un temps T ; (3) où la masse va-t-elle le plus
  vite : en passant par la position de repos, ou aux extrémités ?
  La question 2 SÈME l'idée : elle reviendra telle quelle au niveau « prouver », sur un
  autre cercle.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";

  let { auContinuer } = $props();

  // Les réponses portent du LaTeX : on les affiche avec Formule, à côté du texte.
  const QUESTIONS = [
    {
      situation: "Un cercle est tracé au compas, avec un rayon de 3 cm.",
      demande: "Combien mesure son tour complet, son périmètre ?",
      bonne: "6pi",
      reponses: [
        { id: "6pi", texte: "6π ≈ 18,8 cm",
          commentaire: "Oui : le tour vaut 2π fois le rayon, ici 2π × 3 = 6π cm, un peu moins de 19 cm." },
        { id: "9pi", texte: "9π ≈ 28,3 cm",
          commentaire: "Tu as calculé π × 3², l'aire du disque : des centimètres carrés. Le tour se mesure en centimètres : c'est 2π fois le rayon." },
        { id: "3pi", texte: "3π ≈ 9,4 cm",
          commentaire: "C'est le demi-tour. Le tour complet vaut 2π fois le rayon." }
      ]
    },
    {
      situation:
        "Un point fait le tour d'un cercle de rayon A, toujours à la même vitesse. Il met " +
        "un temps T pour faire un tour complet.",
      demande: "Quelle est sa vitesse ?",
      bonne: "2piA",
      latex: true,
      reponses: [
        { id: "2piA", texte: "2πA / T",
          commentaire: "Oui : une vitesse, c'est une distance divisée par une durée. En un temps T, le point parcourt un tour, 2πA. Garde cette formule : elle reviendra." },
        { id: "A", texte: "A / T",
          commentaire: "En un temps T, le point ne parcourt pas le rayon A : il parcourt tout le tour, 2πA." },
        { id: "piA2", texte: "πA² / T",
          commentaire: "πA², c'est l'aire du disque : des centimètres carrés par seconde ne sont pas une vitesse. En un temps T, le point parcourt le tour, 2πA." }
      ]
    },
    {
      situation:
        "La masse oscille au bout du ressort, de 4 cm sous sa position de repos à 4 cm " +
        "au-dessus, et retour.",
      demande: "À quel endroit va-t-elle le plus vite ?",
      bonne: "repos",
      reponses: [
        { id: "repos", texte: "En passant par la position de repos",
          commentaire: "Oui. Aux extrémités, elle fait demi-tour : pour changer de sens, sa vitesse passe par zéro. C'est en passant par la position de repos qu'elle va le plus vite." },
        { id: "extremites", texte: "Aux extrémités",
          commentaire: "Aux extrémités, la masse fait demi-tour. Pour changer de sens, sa vitesse passe par zéro : c'est là qu'elle va le moins vite." }
      ]
    }
  ];

  let numero = $state(0);
  let choisie = $state(null);

  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  function suivante() {
    if (derniere) {
      auContinuer();
    } else {
      numero = numero + 1;
      choisie = null;
    }
  }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur {QUESTIONS.length}</p>

  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>

  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} enColonne={numero === 2}
           auChoisir={(r) => { choisie = r; }} />
    {#if choisie !== null}
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
    {#if juste}
      {#if numero === 1}
        <Formule latex={"v = \\dfrac{2\\pi A}{T}"} bloc />
      {/if}
      <button class="bouton-principal" onclick={suivante}>
        {derniere ? "Commencer" : "Question suivante"}
      </button>
    {:else if choisie !== null}
      <p class="ecran-note">Touche une autre réponse.</p>
    {/if}
  </div>
</div>

<style>
  .progression {
    margin: 4px 2px 8px 2px;
    font-size: 13px;
    font-weight: 700;
    color: var(--encre-douce);
  }

  .situation {
    margin: 0 0 6px 0;
  }

  .demande {
    margin: 0;
    font-weight: 700;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
