<!--
  ÉPISODE 1 — ÉTAPE « ÉCHAUFFEMENT »
  ==================================
  Matrice d'un épisode, étape 3 : « trois questions de prérequis, dont une qui sème l'idée
  clé. Une erreur ouvre un détour court, puis on revient. »
  CADRAGE.md, épisode 1 : « (1) compléter 2 → 6, 5 → 15, 8 → ? ; (2) reconnaître le graphique
  d'une proportionnalité ; (3) une masse pend immobile au bout d'un fil : choisir la flèche
  qui représente son poids. »

  RÈGLES SUIVIES ICI :
    - toute question énonce d'abord sa situation, puis demande quelque chose ;
    - aucune note : une erreur n'est pas comptée, elle ouvre une explication courte
      (le « détour »), puis le joueur réessaie ;
    - les questions 2 et 3 se posent sur des dessins que le joueur touche.

  Les trois questions sont décrites dans la liste QUESTIONS. Chaque réponse porte un
  commentaire : pour la bonne réponse, une confirmation ; pour les autres, le détour.

  Dans les textes, « \u00a0 » est une espace insécable : placée avant un point
  d'interrogation, elle l'empêche de se retrouver seul au début de la ligne suivante.
-->
<script>
  // auContinuer : la fonction à appeler quand les trois questions sont passées.
  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Une règle transforme des nombres : avec elle, 2 donne 6, et 5 donne 15.",
      demande: "Avec la même règle, que donne 8\u00a0?",
      sorte: "texte",
      bonne: "24",
      reponses: [
        { id: "18", texte: "18",
          commentaire: "Vérifie sur les deux exemples : par combien faut-il multiplier 2 pour obtenir 6, et 5 pour obtenir 15 ? Ajouter un nombre fixe ne marche pas : il faudrait ajouter 4 la première fois, et 10 la seconde." },
        { id: "21", texte: "21",
          commentaire: "Vérifie sur les deux exemples : par combien faut-il multiplier 2 pour obtenir 6, et 5 pour obtenir 15 ? La règle multiplie toujours par le même nombre." },
        { id: "24", texte: "24",
          commentaire: "Oui : la règle est « multiplier par 3 », et 8 × 3 = 24. Deux grandeurs liées par une règle de ce genre sont dites proportionnelles." }
      ]
    },
    {
      situation: "On a mesuré deux grandeurs, puis placé les points sur un graphique. Voici trois résultats possibles.",
      demande: "Lequel montre deux grandeurs proportionnelles\u00a0?",
      sorte: "graphique",
      bonne: "origine",
      reponses: [
        { id: "decalee", texte: "A",
          commentaire: "Ces points sont alignés, mais leur droite ne passe pas par l'origine : quand l'une des grandeurs vaut zéro, l'autre ne vaut pas zéro. Si l'une double, l'autre ne double pas." },
        { id: "origine", texte: "B",
          commentaire: "Oui. Des points alignés sur une droite qui passe par l'origine : c'est la signature de la proportionnalité. Quand l'une des grandeurs double, l'autre double aussi." },
        { id: "courbe", texte: "C",
          commentaire: "Ces points ne sont pas alignés : quand l'une des grandeurs double, l'autre fait bien plus que doubler." }
      ]
    },
    {
      situation: "Une masse pend au bout d'un fil accroché au plafond. Elle est immobile.",
      demande: "Laquelle de ces flèches représente son poids\u00a0?",
      sorte: "fleche",
      bonne: "bas",
      reponses: [
        { id: "haut", texte: "A",
          commentaire: "Cette flèche pointe vers le haut, le long du fil : c'est le fil qui tire ainsi sur la masse, pas la Terre." },
        { id: "cote", texte: "B",
          commentaire: "Rien ne tire la masse sur le côté : elle pend à la verticale." },
        { id: "bas", texte: "C",
          commentaire: "Oui. Le poids est la force par laquelle la Terre attire la masse : il est toujours dirigé vers le bas, à la verticale. On représente une force par une flèche." }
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
    // Une fois la bonne réponse trouvée, on ne change plus.
    if (juste) { return; }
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

  <div class="reponses">
    {#each question.reponses as reponse (reponse.id)}
      <button class="vignette" class:choisie={choisie !== null && choisie.id === reponse.id}
              aria-pressed={choisie !== null && choisie.id === reponse.id}
              aria-label={"réponse " + reponse.texte}
              onclick={() => choisir(reponse)}>

        {#if question.sorte === "graphique"}
          <!-- Un petit graphique : deux axes, quelques points, et la ligne qui les relie. -->
          <svg viewBox="0 0 60 60" class="dessin">
            <line x1="8" y1="52" x2="56" y2="52" class="axe" />
            <line x1="8" y1="52" x2="8" y2="6" class="axe" />
            {#if reponse.id === "origine"}
              <line x1="8" y1="52" x2="52" y2="12" class="trace" />
              <circle cx="19" cy="42" r="2.6" class="point" /><circle cx="30" cy="32" r="2.6" class="point" />
              <circle cx="41" cy="22" r="2.6" class="point" /><circle cx="52" cy="12" r="2.6" class="point" />
            {:else if reponse.id === "decalee"}
              <line x1="8" y1="34" x2="52" y2="12" class="trace" />
              <circle cx="19" cy="28.5" r="2.6" class="point" /><circle cx="30" cy="23" r="2.6" class="point" />
              <circle cx="41" cy="17.5" r="2.6" class="point" /><circle cx="52" cy="12" r="2.6" class="point" />
            {:else}
              <!-- path dessine une ligne courbe : M = point de départ, Q = courbe vers un point. -->
              <path d="M 8 52 Q 40 50 52 10" class="trace" />
              <circle cx="19" cy="50.5" r="2.6" class="point" /><circle cx="30" cy="46" r="2.6" class="point" />
              <circle cx="41" cy="35.5" r="2.6" class="point" /><circle cx="52" cy="10" r="2.6" class="point" />
            {/if}
          </svg>
        {:else if question.sorte === "fleche"}
          <!-- Un petit dessin : le plafond, le fil, la masse, et une flèche partant de la masse. -->
          <svg viewBox="0 0 60 84" class="dessin haut">
            <line x1="14" y1="6" x2="46" y2="6" class="plafond" />
            <line x1="30" y1="6" x2="30" y2="36" class="fil" />
            <rect x="20" y="36" width="20" height="16" rx="2" class="masse" />
            {#if reponse.id === "bas"}
              <line x1="30" y1="44" x2="30" y2="70" class="fleche" />
              <polygon points="30,80 24,69 36,69" class="pointe" />
            {:else if reponse.id === "haut"}
              <line x1="34" y1="44" x2="34" y2="22" class="fleche" />
              <polygon points="34,12 28,23 40,23" class="pointe" />
            {:else}
              <line x1="30" y1="44" x2="48" y2="44" class="fleche" />
              <polygon points="58,44 47,38 47,50" class="pointe" />
            {/if}
          </svg>
        {/if}

        <span class="lettre">{reponse.texte}</span>
      </button>
    {/each}
  </div>

  <div class="ecran-panneau">
    {#if choisie !== null}
      <!-- Le commentaire de la réponse choisie : une confirmation, ou le détour. -->
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
    {#if juste}
      <button class="bouton-principal" onclick={suivante}>
        {derniere ? "Commencer les mesures" : "Question suivante"}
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

  /* Les trois réponses côte à côte, à parts égales. */
  .reponses {
    display: flex;
    gap: 8px;
    margin-top: 12px;
  }

  .vignette {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-height: 56px;
    padding: 8px 4px;
    border: 2px solid var(--action);
    border-radius: 12px;
    background: var(--carte);
    color: var(--action);
    font-weight: 700;
    font-size: 18px;
  }

  .vignette.choisie {
    background: #e6eefb;
    border-width: 3px;
  }

  .dessin {
    width: 100%;
    max-width: 96px;
    height: auto;
  }

  .axe     { stroke: var(--encre); stroke-width: 1.4; }
  .trace   { stroke: var(--calculee); stroke-width: 1.4; fill: none; }
  .point   { fill: var(--calculee); }
  .plafond { stroke: #6b5b4b; stroke-width: 3; }
  .fil     { stroke: #55606e; stroke-width: 1.4; }
  .masse   { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .fleche  { stroke: var(--fleche-poids); stroke-width: 3; }
  .pointe  { fill: var(--fleche-poids); }

  /* Le détour : le même encadré, avec un liseré qui le distingue d'une confirmation. */
  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
