<!--
  ÉPISODE 5a — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  CADRAGE.md, épisode 5 : « (1) aire d'un triangle de base 4 et de hauteur 6 ; (2) un
  triangle rectangle a des côtés de 3 et 4 : combien mesure l'hypoténuse ? ; (3) à quel
  endroit la masse s'arrête-t-elle un bref instant ? »
  La question 1 SÈME l'idée de la scène 3 (l'aire du triangle sous la droite). La question
  2 prépare le niveau « prouver » de l'épisode 5b (Pythagore sur le cercle).
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Un triangle a une base de 4 cm et une hauteur de 6 cm.",
      demande: "Quelle est son aire ?",
      bonne: "12",
      reponses: [
        { id: "12", texte: "12 cm²",
          commentaire: "Oui : le triangle est la moitié du rectangle de 4 sur 6, qui fait 24 cm². Garde cette moitié en tête : elle va resservir." },
        { id: "24", texte: "24 cm²",
          commentaire: "24 cm², c'est le rectangle de 4 sur 6. Trace sa diagonale : elle le coupe en deux triangles pareils." },
        { id: "10", texte: "10 cm²",
          commentaire: "10, c'est 4 + 6 : on a additionné deux longueurs. Une aire se calcule avec une multiplication, et le triangle est la moitié d'un rectangle." }
      ]
    },
    {
      situation: "Un triangle rectangle a deux côtés de l'angle droit de 3 cm et 4 cm.",
      demande: "Combien mesure le troisième côté, le plus long ?",
      bonne: "5",
      reponses: [
        { id: "5", texte: "5 cm",
          commentaire: "Oui : 3² + 4² = 9 + 16 = 25, et 5² = 25. C'est le théorème de Pythagore." },
        { id: "7", texte: "7 cm",
          commentaire: "7, c'est 3 + 4 : les deux côtés mis bout à bout. Mais le chemin direct est plus court que le détour : le plus long côté fait moins de 7 cm. Ce sont les carrés de 3 et de 4 qui s'additionnent : 9 + 16 = 25." },
        { id: "12", texte: "12 cm",
          commentaire: "12, c'est 3 × 4. Ce sont les CARRÉS des côtés qui s'additionnent : 9 + 16 = 25." }
      ]
    },
    {
      situation:
        "La masse oscille au bout du ressort, de part et d'autre de sa position de repos.",
      demande: "À quel endroit s'arrête-t-elle un bref instant ?",
      bonne: "extremites",
      reponses: [
        { id: "repos", texte: "En passant par la position de repos",
          commentaire: "C'est là qu'elle va le plus vite : l'épisode 4 l'a montré. Elle s'arrête là où elle fait demi-tour." },
        { id: "extremites", texte: "Aux extrémités, quand elle fait demi-tour",
          commentaire: "Oui : pour changer de sens, sa vitesse passe par zéro, un bref instant." }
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
      <button class="bouton-principal" onclick={suivante}>{derniere ? "Commencer" : "Question suivante"}</button>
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
