<!--
  ÉPISODE 3b — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  Matrice d'un épisode, étape 3 : « trois questions de prérequis, dont une qui sème l'idée
  clé. Une erreur ouvre un détour court, puis on revient. »
  CADRAGE.md, épisode 3b : « rappel du résultat du 3a ».

  PROPOSITION DE CLAUDE pour les trois questions :
    1. le rappel du 3a : masse quadruplée, période doublée ;
    2. une accélération en m/s² : les unités qui vont servir à la scène 1 ;
    3. le tour d'une roue de rayon 1 m : 2π, soit 6,28 m. C'est la question qui SÈME
       l'idée : la scène 2 fera apparaître ce nombre sans prévenir.

  Mêmes règles que dans les épisodes précédents : la situation d'abord, aucune note,
  une erreur ouvre un détour.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation:
        "Dans l'épisode 3a, tu as suspendu des masses à un ressort, et chronométré leurs " +
        "allers-retours. Avec une masse quatre fois plus grande, sur le même ressort…",
      demande: "… la durée d'un aller-retour a été multipliée par :",
      bonne: "2",
      reponses: [
        { id: "1", texte: "1",
          commentaire: "La masse change bien la période : c'est l'écart au lâcher qui ne la changeait pas (épisode 2). Une masse plus lourde est plus longue à mettre en mouvement." },
        { id: "2", texte: "2",
          commentaire: "Oui. Le carré de la période suit la masse : masse × 4, T² × 4, donc T × 2. La période grandit comme une racine carrée de la masse." },
        { id: "4", texte: "4",
          commentaire: "C'est le carré de la période qui est multiplié par 4. La période elle-même ne fait que doubler : 2 × 2 = 4." }
      ]
    },
    {
      situation:
        "Une voiture démarre. Au bout de 2 secondes, elle roule à 10 mètres par seconde. Sa " +
        "vitesse a augmenté régulièrement.",
      demande: "De combien sa vitesse augmente-t-elle à chaque seconde ?",
      bonne: "5",
      reponses: [
        { id: "5", texte: "5 m/s",
          commentaire: "Oui : 10 m/s gagnés en 2 s, soit 5 m/s de plus chaque seconde. On l'écrit 5 m/s² : des mètres par seconde, par seconde. C'est une accélération." },
        { id: "20", texte: "20 m/s",
          commentaire: "En 2 secondes, elle n'a gagné que 10 m/s en tout. Chaque seconde, elle en gagne donc moins que ça." },
        { id: "10", texte: "10 m/s",
          commentaire: "10 m/s, c'est ce qu'elle a gagné en 2 secondes. En une seule seconde, elle en gagne la moitié." }
      ]
    },
    {
      situation:
        "Une roue a un rayon de 1 mètre. Tu fais une marque sur son bord, et tu la fais " +
        "rouler d'un tour complet sur le sol.",
      demande: "Quelle distance la marque a-t-elle parcourue ?",
      bonne: "2pi",
      reponses: [
        { id: "pi", texte: "π ≈ 3,14 m",
          commentaire: "π, c'est le tour d'une roue de 1 m de DIAMÈTRE. Ici le rayon fait 1 m : le diamètre en fait 2." },
        { id: "2pi", texte: "2π ≈ 6,28 m",
          commentaire: "Oui : le périmètre d'un cercle vaut 2 × π × rayon, ici 2π ≈ 6,28 m. Garde ce nombre en tête." },
        { id: "2", texte: "2 m",
          commentaire: "2 m, c'est le diamètre : la roue d'un bord à l'autre, en passant par son milieu. Le tour en est plus long, un peu plus de trois fois plus." }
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
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste}
           auChoisir={(reponse) => { choisie = reponse; }} />

    {#if choisie !== null}
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
    {#if juste}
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
