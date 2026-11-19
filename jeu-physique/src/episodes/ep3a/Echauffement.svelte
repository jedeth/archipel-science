<!--
  ÉPISODE 3a — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  Matrice d'un épisode, étape 3 : « trois questions de prérequis, dont une qui sème l'idée
  clé. Une erreur ouvre un détour court, puis on revient. »
  CADRAGE.md, épisode 3a : « (1) si T² est multiplié par 4, T est multiplié par ? ;
  (2) la raideur k relie la force du ressort à son allongement : dans quelle unité
  s'exprime-t-elle ? ; (3) on lâche la masse de plus loin : la période de l'oscillation
  change-t-elle ? »

  La première question sème l'idée clé de l'épisode : un carré caché. Elle est posée sur
  un carré que l'on dessine, pour ne pas supposer que le joueur connaît déjà T.

  RÈGLES SUIVIES ICI, les mêmes que dans les épisodes 1 et 2 :
    - toute question énonce d'abord sa situation, puis demande quelque chose ;
    - aucune note : une erreur n'est pas comptée, elle ouvre une explication courte
      (le « détour »), puis le joueur réessaie.

  Chaque réponse porte un commentaire : pour la bonne réponse, une confirmation ; pour
  les autres, le détour.

  Dans les textes, «   » est une espace insécable : placée avant un point
  d'interrogation, elle l'empêche de se retrouver seul au début de la ligne suivante.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  // auContinuer : la fonction à appeler quand les trois questions sont passées.
  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation:
        "Un carré a un côté de longueur T. Son aire vaut T × T, que l'on écrit T². " +
        "On agrandit ce carré jusqu'à ce que son aire soit quatre fois plus grande.",
      demande: "Son côté T a été multiplié par…",
      bonne: "2",
      reponses: [
        { id: "2", texte: "2",
          commentaire: "Oui. Un côté deux fois plus long donne une aire 2 × 2 = 4 fois plus grande. Quand T² est multiplié par 4, T n'est multiplié que par 2. Garde cette idée, elle va resservir." },
        { id: "4", texte: "4",
          commentaire: "Avec un côté quatre fois plus long, l'aire serait 4 × 4 = 16 fois plus grande. C'est trop : on ne veut que quatre fois plus." },
        { id: "16", texte: "16",
          commentaire: "C'est dans l'autre sens : si le côté était multiplié par 4, c'est l'aire qui serait multipliée par 16. Ici, c'est l'aire qui est multipliée par 4." }
      ]
    },
    {
      situation:
        "Dans l'épisode 1, tu as trouvé le nombre k d'un ressort, sa raideur : la force " +
        "du ressort, en newtons, divisée par son allongement, en mètres.",
      demande: "Dans quelle unité s'exprime la raideur k ?",
      bonne: "N/m",
      reponses: [
        { id: "N", texte: "N",
          commentaire: "Le newton est l'unité de la force seule. La raideur est une force divisée par une longueur : la longueur doit apparaître dans l'unité." },
        { id: "N/m", texte: "N/m",
          commentaire: "Oui. Des newtons divisés par des mètres : des newtons par mètre. Un ressort de 4 N/m tire avec 4 newtons quand on l'allonge d'un mètre." },
        { id: "m/N", texte: "m/N",
          commentaire: "C'est l'inverse : des mètres par newton diraient de combien le ressort s'allonge pour un newton. La raideur est la force divisée par l'allongement." }
      ]
    },
    {
      situation:
        "Une masse pend à un ressort. Tu l'écartes de sa position de repos de 2 cm, tu la " +
        "lâches : elle fait des allers-retours. Tu recommences en l'écartant de 4 cm.",
      demande: "La durée d'un aller-retour change-t-elle ?",
      bonne: "non",
      reponses: [
        { id: "plus", texte: "Oui, plus longue",
          commentaire: "La masse a deux fois plus de chemin à faire, c'est vrai. Mais la force qui la ramène est deux fois plus grande, et elle va deux fois plus vite : c'est ce que l'épisode 2 a mesuré." },
        { id: "non", texte: "Non",
          commentaire: "Oui. Deux fois plus de chemin, deux fois plus vite : la durée est la même. L'écart au lâcher ne change rien. Il reste à trouver ce qui change cette durée." },
        { id: "moins", texte: "Oui, plus courte",
          commentaire: "La masse va plus vite, c'est vrai. Mais elle a aussi deux fois plus de chemin à faire : les deux se compensent exactement, comme l'épisode 2 l'a mesuré." }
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
