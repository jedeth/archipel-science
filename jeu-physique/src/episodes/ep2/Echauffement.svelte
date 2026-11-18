<!--
  ÉPISODE 2 — ÉTAPE « ÉCHAUFFEMENT »
  ==================================
  Matrice d'un épisode, étape 3 : « trois questions de prérequis, dont une qui sème l'idée
  clé. Une erreur ouvre un détour court, puis on revient. »
  CADRAGE.md, épisode 2 : « (1) on tire la masse deux fois plus loin de sa position de
  repos : la force de rappel est multipliée par ? ; (2) un coureur fait 100 m, un autre
  200 m en allant deux fois plus vite : qui arrive le premier ? (question qui sème
  l'idée) ; (3) pour mesurer la durée d'un aller-retour de la masse, vaut-il mieux
  chronométrer 1 aller-retour ou 10 ? »

  RÈGLES SUIVIES ICI, les mêmes que dans l'épisode 1 :
    - toute question énonce d'abord sa situation, puis demande quelque chose ;
    - aucune note : une erreur n'est pas comptée, elle ouvre une explication courte
      (le « détour »), puis le joueur réessaie.

  Chaque réponse porte un commentaire : pour la bonne réponse, une confirmation ; pour
  les autres, le détour.

  Dans les textes, «   » est une espace insécable : placée avant un point
  d'interrogation, elle l'empêche de se retrouver seul au début de la ligne suivante.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  // auContinuer : la fonction à appeler quand les trois questions sont passées.
  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation:
        "Dans l'épisode 1, tu as écarté des masses de leur position de repos. La force qui " +
        "les y ramenait était proportionnelle à leur écart à cette position.",
      demande: "On écarte une masse deux fois plus loin de sa position de repos. La force qui la ramène est multipliée par…",
      bonne: "2",
      reponses: [
        { id: "1", texte: "1",
          commentaire: "Multipliée par 1, elle ne changerait pas. Or plus on écarte la masse, plus elle est ramenée fort : souviens-toi de l'élastique, qui résiste de plus en plus." },
        { id: "2", texte: "2",
          commentaire: "Oui. « Proportionnelle » veut dire exactement cela : écart double, force double. C'est la loi du ressort." },
        { id: "4", texte: "4",
          commentaire: "Elle grandit, mais pas autant. « Proportionnelle » veut dire que les deux grandeurs sont multipliées par le même nombre." }
      ]
    },
    {
      situation:
        "Deux coureurs partent au même instant. Le premier doit parcourir 100 m. Le second doit " +
        "en parcourir 200, mais il court exactement deux fois plus vite.",
      demande: "Qui arrive le premier ?",
      bonne: "ensemble",
      reponses: [
        { id: "premier", texte: "Le premier",
          commentaire: "Il a moins de chemin à faire, c'est vrai. Mais pendant qu'il fait 100 m, combien de mètres fait l'autre, qui va deux fois plus vite ?" },
        { id: "second", texte: "Le second",
          commentaire: "Il va plus vite, c'est vrai. Mais il a aussi deux fois plus de chemin à faire : compare ce que chacun parcourt dans le même temps." },
        { id: "ensemble", texte: "Ensemble",
          commentaire: "Oui. Deux fois plus de chemin, deux fois plus vite : la durée est la même. Garde cette idée, elle va resservir." }
      ]
    },
    {
      situation:
        "Tu veux connaître la durée d'un aller-retour de la masse. Il dure à peu près une " +
        "seconde, et ton chronomètre affiche les centièmes de seconde.",
      demande: "Pour une mesure plus précise, vaut-il mieux chronométrer…",
      bonne: "dix",
      reponses: [
        { id: "un", texte: "1 aller-retour",
          commentaire: "Sur une seule seconde, un centième de trop ou de moins pèse lourd : un pour cent de la mesure. Y a-t-il moyen de rendre cette erreur plus petite ?" },
        { id: "dix", texte: "10, puis diviser",
          commentaire: "Oui. L'erreur de lecture est la même, un centième de seconde, mais elle porte sur dix secondes. En divisant par dix, elle est divisée par dix elle aussi." },
        { id: "egal", texte: "Peu importe",
          commentaire: "Le chronomètre se trompe d'autant dans les deux cas, mais cette erreur ne pèse pas pareil sur une seconde et sur dix." }
      ]
    }
  ];

  // ---- L'état -----------------------------------------------------------------
  let numero = $state(0);       // le numéro de la question en cours : 0, 1 ou 2
  let choisie = $state(null);   // la réponse touchée, ou null

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  // ---- Les actions ------------------------------------------------------------
  function choisir(reponse) {
    choisie = reponse;
  }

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

  <!-- La situation d'abord, la question ensuite. -->
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>

  <div class="ecran-panneau">
    <!-- Une fois la bonne réponse trouvée, les boutons sont bloqués. -->
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={choisir} />

    {#if choisie !== null}
      <!-- Le commentaire de la réponse choisie : une confirmation, ou le détour. -->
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

  /* Le détour : le même encadré, avec un liseré qui le distingue d'une confirmation. */
  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
