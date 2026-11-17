<!--
  ÉPISODE 1 — SCÈNE 2 « LES FLÈCHES »
  ===================================
  Matrice d'un épisode, étape 6 : « les vecteurs expliquent ce que le graphique a montré ».

  CE QUE LA SCÈNE MONTRE. Deux forces agissent sur les masses suspendues : leur POIDS, qui
  les tire vers le bas, et la force du RESSORT, qui les tire vers le haut. La scène dessine
  trois flèches : le poids, la force du ressort, et leur SOMME.

    - À la position de repos, les deux forces se compensent : la somme est nulle.
    - Masses tirées vers le bas : le ressort tire plus fort, la somme pointe vers le haut.
    - Masses soulevées : le ressort tire moins fort MAIS TOUJOURS VERS LE HAUT. C'est la
      somme qui se retourne : elle pointe vers le bas.
  Dans les deux cas, la somme ramène les masses vers la position de repos.

  ATTENTION, POINT DE PHYSIQUE. La première rédaction du cadrage disait que « la flèche du
  ressort se retourne » quand on pousse de l'autre côté. Sur un ressort vertical chargé,
  c'est inexact : tant que le ressort est étiré, il tire vers le haut. D'où les trois
  flèches (décision de Jérôme, 17 novembre 2026).

  LA SCÈNE N'AFFICHE AUCUN NOMBRE. Donner une force en newtons demande la valeur de g,
  qui n'arrive qu'à la scène 3. Ici, les forces se comparent par la longueur des flèches.

  LE DÉROULEMENT est une suite de PHASES, comme dans la scène 1 :

    "comparer"   les masses sont au repos ; le joueur choisit la longueur de la flèche du ressort ;
    "tirer"      il tire les masses vers le bas, les retient, puis les lâche ;
    "prevoir"    avant de les soulever, il dit ce que deviendra la flèche du ressort ;
    "soulever"   il soulève les masses, les retient, puis les lâche ;
    "fin"        il explore librement ; la scène résume ce que les flèches ont montré.

  LE JOUEUR AVANCE À SON RYTHME. Aucune phase ne se termine toute seule : après avoir lâché
  les masses, il prend le temps de lire, recommence le geste s'il le veut, puis touche
  « Continuer ».

  OÙ S'AFFICHE LE TEXTE. Pendant que le joueur tient les masses, sa main cache le bas de
  l'écran. Tout ce qu'il doit lire à ce moment-là est donc écrit EN HAUT, dans la consigne.
  Le bas de l'écran ne sert qu'aux moments où il ne tient rien : les questions et le résumé.
-->
<script>
  // Tween anime une valeur ; elasticOut la fait osciller un peu avant de s'arrêter.
  import { Tween } from "svelte/motion";
  import { elasticOut } from "svelte/easing";
  import Montage from "../../composants/Montage.svelte";
  import Graphique from "../../composants/Graphique.svelte";
  import {
    creerRessort, positionDuBout, poids, forceDuRessort, masseEquivalente
  } from "../../lib/ressort.js";
  import {
    MASSE_MARQUEE, NOMBRE_DE_MASSES,
    MASSES_SCENE_2, ECHELLE_FLECHES, ECART_QUI_COMPTE, ADMIS_SCENE_2
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   points      : les points mesurés dans la scène 1, [{ x: masse en g, y: allongement en cm }, …] ;
  //   auContinuer : la fonction à appeler quand le joueur veut passer à la scène 3.
  //                 Si le parent n'en donne pas (null), le bouton n'est pas affiché.
  let { points = [], auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  const ressort = creerRessort();

  // La masse totale suspendue pendant toute la scène, en grammes, et son poids en newtons.
  const MASSE = MASSES_SCENE_2 * MASSE_MARQUEE;
  const POIDS = poids(MASSE);

  // Trois positions remarquables du bout du ressort, en centimètres sur la règle.
  // (La règle se lit de haut en bas : un nombre plus grand est une position plus BASSE.)
  const A_VIDE = ressort.positionAVide;               // le ressort ne porte rien
  const REPOS = positionDuBout(ressort, MASSE);       // les masses pendent, immobiles
  // La position la plus basse permise : celle que la scène 1 a mesurée avec toutes les masses.
  // Plus bas, nous n'avons aucune mesure : on n'y va pas.
  const AU_PLUS_BAS = positionDuBout(ressort, NOMBRE_DE_MASSES * MASSE_MARQUEE);

  // Au plus bas, le ressort est étiré comme s'il portait toutes les masses de la scène 1 :
  // sa flèche est alors (nombre total de masses) / (nombre de masses suspendues) fois plus
  // longue que celle du poids. Avec 4 et 2 : deux fois. On écrit la phrase à partir de ce
  // calcul, pour qu'elle reste juste si ces réglages changent un jour.
  const RAPPORT_AU_PLUS_BAS = NOMBRE_DE_MASSES / MASSES_SCENE_2;
  const COMPARAISON_AU_PLUS_BAS = RAPPORT_AU_PLUS_BAS === 2
    ? "deux fois plus longue que celle du poids"
    : "bien plus longue que celle du poids";

  // Les deux positions fixes que le montage marque d'un trait pointillé.
  const REPERES = [
    { cm: A_VIDE, nom: "à vide" },
    { cm: REPOS, nom: "repos" }
  ];

  // La durée du retour des masses vers leur position de repos, en millisecondes.
  const DUREE_DU_RETOUR = 1600;

  // ---- Les réponses proposées au joueur ---------------------------------------
  // Phase "comparer". "rapport" : la longueur proposée pour la flèche du ressort,
  // comparée à celle du poids (0.5 = moitié, 1 = égale, 1.5 = une fois et demie).
  // "remarque" : ce que cette longueur voudrait dire physiquement. On ne dit pas « faux » :
  // on montre la conséquence, comme pour la soustraction à l'envers de la scène 1.
  const LONGUEURS = [
    {
      id: "courte", texte: "Plus courte", rapport: 0.5,
      remarque:
        "Avec une flèche plus courte, le ressort tirerait moins fort que le poids. La somme des " +
        "deux forces pointerait vers le bas, et les masses descendraient. Or elles sont " +
        "immobiles. Essaie une autre longueur."
    },
    {
      id: "egale", texte: "Aussi longue", rapport: 1,
      remarque:
        "Les masses sont immobiles : le ressort tire vers le haut exactement autant que le " +
        "poids tire vers le bas. Les deux flèches ont la même longueur. Leur somme est nulle : " +
        "on la dessine comme un petit cercle."
    },
    {
      id: "longue", texte: "Plus longue", rapport: 1.5,
      remarque:
        "Avec une flèche plus longue, le ressort tirerait plus fort que le poids. La somme des " +
        "deux forces pointerait vers le haut, et les masses monteraient. Or elles sont " +
        "immobiles. Essaie une autre longueur."
    }
  ];

  // Phase "prevoir". Aucune réponse n'est commentée sur le moment : c'est en soulevant
  // les masses que le joueur verra ce qu'il en est.
  const PREVISIONS = [
    { id: "retourne", texte: "Elle se retourne vers le bas" },
    { id: "raccourcit", texte: "Elle raccourcit, mais reste vers le haut" },
    { id: "inchangee", texte: "Elle ne change pas" }
  ];

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("comparer");
  let longueurChoisie = $state(null);   // la réponse choisie dans la phase "comparer"
  let prevision = $state(null);         // la réponse choisie dans la phase "prevoir"
  let tenue = $state(false);            // le doigt tient-il les masses en ce moment ?
  // Dans la phase en cours ("tirer" ou "soulever") :
  let ecartAtteint = $state(false);     // les masses ont-elles été assez écartées de leur position de repos ?
  let gesteTermine = $state(false);     // … puis lâchées ? Le bouton « Continuer » apparaît alors.
  // Juste après un lâcher, on retient de quel côté étaient les masses ("bas" ou "haut"),
  // pour décrire leur retour. null le reste du temps.
  let vientDeLacher = $state(null);

  // La position du bout du ressort, en cm. C'est la scène qui l'anime :
  //   - tant que le doigt tient les masses, elle suit le doigt, sans délai ;
  //   - quand il les lâche, elle revient vers la position de repos en oscillant.
  // "position.current" est sa valeur à cet instant.
  const position = new Tween(REPOS);

  // ---- Ce qui se déduit de l'état ---------------------------------------------

  // L'écart à la position de repos, en cm : positif si les masses sont plus BAS, négatif plus HAUT.
  let ecart = $derived(position.current - REPOS);

  // De quel côté de la position de repos sont les masses ? "bas", "haut", ou "repos"
  // tant que l'écart est trop petit pour compter.
  let cote = $derived.by(() => {
    if (ecart >= ECART_QUI_COMPTE) { return "bas"; }
    if (ecart <= -ECART_QUI_COMPTE) { return "haut"; }
    return "repos";
  });

  // Les masses sont-elles à l'une des deux limites ? (0.01 : une marge pour les arrondis.)
  let toutEnBas = $derived(position.current >= AU_PLUS_BAS - 0.01);
  let toutEnHaut = $derived(position.current <= A_VIDE + 0.01);

  // Les deux forces à cet instant, en newtons (positif = vers le bas, voir ressort.js).
  let forceRessort = $derived(forceDuRessort(ressort, position.current));
  let somme = $derived(POIDS + forceRessort);

  // Le joueur peut-il saisir les masses ? Oui dans les trois phases où il les déplace.
  let peutTirer = $derived(phase === "tirer" || phase === "soulever" || phase === "fin");

  // Les flèches à dessiner. Le montage attend des longueurs en centimètres de règle :
  // on multiplie chaque force (en newtons) par l'échelle (en centimètres par newton).
  let fleches = $derived.by(() => {
    if (phase === "comparer") {
      // Avant toute réponse : seul le poids est dessiné.
      if (longueurChoisie === null) {
        return { poids: POIDS * ECHELLE_FLECHES, ressort: null, somme: null, proposition: false };
      }
      // Après une réponse : on dessine la flèche du ressort telle que le joueur la propose,
      // et la somme qui en résulterait. Le signe moins : le ressort tire vers le haut.
      const ressortPropose = -longueurChoisie.rapport * POIDS;
      return {
        poids: POIDS * ECHELLE_FLECHES,
        ressort: ressortPropose * ECHELLE_FLECHES,
        somme: (POIDS + ressortPropose) * ECHELLE_FLECHES,
        // En pointillés tant que ce n'est qu'une hypothèse, c'est-à-dire sauf pour « aussi longue ».
        proposition: longueurChoisie.id !== "egale"
      };
    }
    // Dans les autres phases : les vraies forces, à l'endroit où sont les masses.
    return {
      poids: POIDS * ECHELLE_FLECHES,
      ressort: forceRessort * ECHELLE_FLECHES,
      somme: somme * ECHELLE_FLECHES,
      proposition: false
    };
  });

  // Le curseur du graphique : où en est le ressort en ce moment, parmi les points de la scène 1.
  //   - en ordonnée, son allongement, compté depuis la position à vide ;
  //   - en abscisse, la masse qui, suspendue immobile, l'étirerait autant.
  // Il n'apparaît qu'à partir du moment où le joueur déplace les masses.
  let curseur = $derived(
    phase === "comparer"
      ? null
      : { x: masseEquivalente(ressort, position.current), y: position.current - A_VIDE }
  );

  // La consigne, en haut de l'écran. Règle du cadrage : elle énonce d'abord la situation
  // physique. Pendant que le joueur tient les masses, elle décrit ce que montrent les flèches.
  let consigne = $derived.by(() => {
    if (phase === "comparer") {
      if (longueurChoisie !== null) { return longueurChoisie.remarque; }
      return "On a décroché deux masses. Les deux autres pendent, immobiles : c'est leur position " +
        "de repos. La flèche noire est leur poids, qui les tire vers le bas. Le ressort les tire " +
        "vers le haut : quelle longueur donner à sa flèche ?";
    }

    if (phase === "tirer") {
      if (tenue && toutEnBas) {
        return "Tu retiens les masses au plus bas : au-delà, la scène 1 n'a rien mesuré. La flèche " +
          "du ressort est " + COMPARAISON_AU_PLUS_BAS + ". Leur somme pointe vers le " +
          "haut. Lâche l'anneau pour voir.";
      }
      if (tenue && cote === "bas") {
        return "Tu retiens les masses plus bas que leur position de repos. Le ressort, plus étiré, " +
          "tire plus fort : sa flèche a grandi. Celle du poids n'a pas changé. Leur somme pointe " +
          "vers le haut. Lâche l'anneau pour voir.";
      }
      if (vientDeLacher === "bas") {
        return "Tu as lâché : les masses sont reparties vers le haut, là où pointait la somme des " +
          "deux forces. Elles oscillent un instant, puis retrouvent leur position de repos. " +
          "Recommence si tu veux, puis continue.";
      }
      return "Les deux masses pendent, immobiles, à leur position de repos. Pose ton doigt sur " +
        "l'anneau bleu, sous les masses. Tire-le vers le bas et retiens-le.";
    }

    if (phase === "prevoir") {
      return "Les masses sont revenues à leur position de repos. Tu vas maintenant les soulever " +
        "avec ton doigt, au-dessus de cette position. Avant de le faire : que va devenir la " +
        "flèche du ressort ?";
    }

    if (phase === "soulever") {
      if (tenue && toutEnHaut) {
        return "Tu as soulevé les masses jusqu'à la position à vide. Le ressort n'est plus étiré : " +
          "il ne tire plus du tout, sa flèche est réduite à un petit cercle. Il ne reste que le " +
          "poids. On ne monte pas plus haut.";
      }
      if (tenue && cote === "haut") {
        return "Tu retiens les masses plus haut que leur position de repos. Le ressort, moins " +
          "étiré, tire moins fort : sa flèche a raccourci, mais elle pointe toujours vers le haut. " +
          "C'est la somme qui s'est retournée. Lâche l'anneau.";
      }
      if (vientDeLacher === "haut") {
        return "Tu as lâché : les masses sont reparties vers le bas, là où pointait la somme des " +
          "deux forces. Elles oscillent un instant, puis retrouvent leur position de repos. " +
          "Recommence si tu veux, puis continue.";
      }
      return "Les deux masses pendent, immobiles, à leur position de repos. Pose ton doigt sur " +
        "l'anneau bleu et soulève les masses au-dessus de cette position. Retiens-les.";
    }

    // Phase "fin" : exploration libre.
    if (tenue && cote === "bas") {
      return "Masses plus bas que la position de repos : le ressort tire plus fort que le poids. " +
        "La somme pointe vers le haut, vers la position de repos.";
    }
    if (tenue && cote === "haut") {
      return "Masses plus haut que la position de repos : le ressort tire moins fort que le poids. " +
        "La somme pointe vers le bas, vers la position de repos.";
    }
    if (tenue) {
      return "Masses tout près de la position de repos : les deux forces se compensent presque. " +
        "Leur somme est presque nulle.";
    }
    return "Les masses pendent à leur position de repos. Tu peux encore les déplacer avec " +
      "l'anneau bleu, vers le bas ou vers le haut, et regarder les trois flèches.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Phase "comparer" : le joueur choisit une longueur pour la flèche du ressort.
  function choisirLongueur(reponse) {
    longueurChoisie = reponse;
  }

  // Phase "comparer" : la bonne longueur est trouvée, on passe à la suite.
  function commencerATirer() {
    phase = "tirer";
  }

  // Phase "prevoir" : le joueur s'engage, puis il va voir.
  function choisirPrevision(reponse) {
    prevision = reponse;
    phase = "soulever";
  }

  // Phases "tirer" et "soulever" : le geste est fait, le joueur passe à la phase suivante.
  function continuerApresLeGeste() {
    phase = phase === "tirer" ? "prevoir" : "fin";
    // La phase suivante repart de zéro.
    ecartAtteint = false;
    gesteTermine = false;
    vientDeLacher = null;
  }

  // Le doigt tient les masses et demande à les amener à "positionDemandee" (en cm).
  // Le montage appelle cette fonction à chaque mouvement du doigt.
  function tirer(positionDemandee) {
    if (!peutTirer) { return; }

    // Jusqu'où a-t-on le droit d'aller ? Jamais plus haut que la position à vide,
    // jamais plus bas que la dernière mesure de la scène 1.
    let limiteHaute = A_VIDE;
    let limiteBasse = AU_PLUS_BAS;
    // Dans la phase "tirer", on ne monte pas au-dessus de la position de repos : soulever
    // les masses viendra après, une fois la prévision faite. Et l'inverse dans la phase "soulever".
    if (phase === "tirer") { limiteHaute = REPOS; }
    if (phase === "soulever") { limiteBasse = REPOS; }

    // Math.max garde le plus grand des deux nombres, Math.min le plus petit :
    // ensemble, ils ramènent la position demandée entre les deux limites.
    const nouvelle = Math.min(limiteBasse, Math.max(limiteHaute, positionDemandee));

    tenue = true;
    vientDeLacher = null;

    // duration: 0 : la position change tout de suite, sans animation. Les masses suivent le doigt.
    position.set(nouvelle, { duration: 0 });

    // Le joueur a-t-il assez écarté les masses, dans le sens demandé par la phase ?
    if (phase === "tirer" && nouvelle - REPOS >= ECART_QUI_COMPTE) { ecartAtteint = true; }
    if (phase === "soulever" && REPOS - nouvelle >= ECART_QUI_COMPTE) { ecartAtteint = true; }
  }

  // Le doigt lâche les masses : elles reviennent vers leur position de repos.
  function lacher() {
    tenue = false;

    // De quel côté étaient-elles ? On le retient pour décrire leur retour.
    vientDeLacher = cote === "repos" ? null : cote;

    // Le retour, animé : les masses dépassent un peu leur position de repos, reviennent,
    // et s'immobilisent. (Un vrai ressort oscillerait bien plus longtemps : ce sera
    // le sujet de l'épisode 2.)
    position.set(REPOS, { duration: DUREE_DU_RETOUR, easing: elasticOut });

    // Si les masses avaient été assez écartées, le geste demandé est fait :
    // le bouton « Continuer » apparaît. Le joueur reste libre de recommencer avant.
    if (ecartAtteint) { gesteTermine = true; }
  }

  // Remet la scène dans son état de départ.
  function recommencer() {
    phase = "comparer";
    longueurChoisie = null;
    prevision = null;
    tenue = false;
    ecartAtteint = false;
    gesteTermine = false;
    vientDeLacher = null;
    position.set(REPOS, { duration: 0 });
    // Le bouton « Recommencer » est en bas de l'écran : on remonte tout en haut,
    // là où se trouve la consigne.
    window.scrollTo(0, 0);
  }
</script>

<div class="scene">
  <!-- La consigne. aria-live : un lecteur d'écran l'annonce quand elle change. -->
  <p class="consigne" aria-live="polite">{consigne}</p>

  <div class="colonnes">
    <!-- Colonne de gauche : le montage, avec ses flèches. -->
    <div class="colonne-montage">
      <Montage positionCible={position.current}
               immediat
               nbSuspendues={MASSES_SCENE_2}
               masseEnGrammes={MASSE_MARQUEE}
               peutTirer={peutTirer}
               auTirer={tirer}
               auLacher={lacher}
               reperes={REPERES}
               fleches={fleches} />
    </div>

    <!-- Colonne de droite : le graphique de la scène 1, avec son curseur. -->
    <div class="colonne-droite">
      <Graphique points={points}
                 titreX="masse suspendue (g)" titreY="allongement (cm)"
                 curseur={curseur} />

      {#if curseur !== null}
        <p class="legende">
          Le curseur vert suit le ressort : à gauche, son allongement ; en bas, la masse
          qui l'étirerait autant.
        </p>
      {/if}

      <!-- <details> est un bloc repliable fourni par le navigateur : on touche la ligne
           <summary> pour l'ouvrir ou le refermer. Aucun code n'est nécessaire. -->
      <details class="admis">
        <summary>Ce qu'on admet ici</summary>
        <ul>
          {#each ADMIS_SCENE_2 as phrase (phrase)}
            <li>{phrase}</li>
          {/each}
        </ul>
      </details>

      <!-- Le rappel de la prévision, pour que le joueur la compare à ce qu'il voit. -->
      {#if prevision !== null}
        <p class="rappel-prevision">Ta prévision pour la flèche du ressort : « {prevision.texte} ».</p>
      {/if}
    </div>
  </div>

  <!-- Le panneau du bas : les questions et le résumé, quand le joueur ne tient rien. -->
  <div class="panneau">
    {#if phase === "comparer"}
      <!-- &nbsp; est une espace insécable : le deux-points ne part pas seul à la ligne. -->
      <p class="question">Par rapport à celle du poids&nbsp;:</p>
      <div class="reponses">
        {#each LONGUEURS as reponse (reponse.id)}
          <!-- aria-pressed dit à un lecteur d'écran quel bouton est enfoncé. -->
          <button class="bouton-secondaire reponse"
                  class:choisie={longueurChoisie !== null && longueurChoisie.id === reponse.id}
                  aria-pressed={longueurChoisie !== null && longueurChoisie.id === reponse.id}
                  onclick={() => choisirLongueur(reponse)}>
            {reponse.texte}
          </button>
        {/each}
      </div>
      {#if longueurChoisie !== null && longueurChoisie.id === "egale"}
        <button class="bouton-principal" onclick={commencerATirer}>Continuer</button>
      {/if}
    {/if}

    <!-- Phases "tirer" et "soulever" : une fois le geste fait et les masses lâchées. -->
    {#if (phase === "tirer" || phase === "soulever") && gesteTermine}
      <button class="bouton-principal" onclick={continuerApresLeGeste}>Continuer</button>
    {/if}

    {#if phase === "prevoir"}
      <div class="reponses en-colonne">
        {#each PREVISIONS as reponse (reponse.id)}
          <button class="bouton-secondaire reponse" onclick={() => choisirPrevision(reponse)}>
            {reponse.texte}
          </button>
        {/each}
      </div>
    {/if}

    {#if phase === "fin"}
      <div class="resume">
        <p class="titre-resume">Ce que les flèches ont montré</p>
        <ul>
          <li>
            Au-dessous comme au-dessus de la position de repos, la somme des deux forces
            pointe vers elle : elle y ramène les masses.
          </li>
          <li>Plus les masses s'en écartent, plus cette somme est grande.</li>
          <li>
            Deux points de départ à ne pas confondre : la flèche du ressort grandit avec
            l'allongement, compté depuis la position à vide ; la somme grandit avec l'écart,
            compté depuis la position de repos.
          </li>
        </ul>
      </div>
      {#if auContinuer !== null}
        <button class="bouton-principal" onclick={auContinuer}>Continuer : la formule</button>
      {:else}
        <p class="suite">Fin de la scène 2.</p>
      {/if}
      <button class="bouton-secondaire" onclick={recommencer}>Recommencer la scène</button>
    {/if}
  </div>
</div>

<style>
  .scene {
    padding: 0 10px 20px 10px;
  }

  .consigne {
    /* Une hauteur FIXE, calculée pour la plus longue des consignes. C'est indispensable ici :
       la consigne change pendant que le joueur tient les masses, et si sa hauteur changeait,
       tout le montage se décalerait sous son doigt. */
    min-height: 136px;
    margin: 0 0 6px 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    font-size: 15px;
  }

  .colonnes {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 48%;            /* un peu plus large que dans la scène 1 : les flèches ont besoin de place */
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
  }

  .legende {
    margin: 6px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
  }

  .admis {
    margin-top: 8px;
    padding: 6px 8px;
    border-left: 4px solid var(--admise);
    border-radius: 6px;
    background: var(--carte);
    font-size: 12px;
  }

  .admis summary {
    /* De la marge au-dessus et au-dessous : la ligne est assez haute pour être touchée
       sans viser. Le navigateur dessine devant elle un petit triangle, qui montre
       que le bloc s'ouvre. */
    padding: 7px 0;
    font-weight: 700;
    color: var(--admise);
    cursor: pointer;
  }

  .admis ul {
    margin: 4px 0 0 0;
    padding-left: 16px;
  }

  .admis li {
    margin-bottom: 4px;
  }

  .rappel-prevision {
    margin: 8px 0 0 0;
    font-size: 12px;
    font-style: italic;
    color: var(--encre-douce);
  }

  .panneau {
    display: flex;
    flex-direction: column;   /* les éléments s'empilent */
    align-items: center;
    gap: 10px;
    margin-top: 10px;
  }

  .question {
    margin: 0;
    text-align: center;
  }

  /* Les boutons de réponse, côte à côte sur UNE ligne : le bouton « Continuer », qui
     apparaît dessous, reste ainsi visible sans faire défiler l'écran. */
  .reponses {
    display: flex;
    gap: 8px;
    align-self: stretch;      /* le bloc prend toute la largeur du panneau */
  }

  .reponse {
    flex: 1;                  /* les boutons se partagent la largeur à parts égales */
    padding: 0 6px;
    font-size: 14px;
  }

  /* Variante : les réponses longues sont empilées, chacune sur toute la largeur. */
  .reponses.en-colonne {
    flex-direction: column;
  }

  .reponses.en-colonne .reponse {
    flex: none;               /* empilés, les boutons gardent leur hauteur normale */
    font-size: 15px;
  }

  /* La réponse choisie est remplie de la couleur d'action. */
  .reponse.choisie {
    background: var(--action);
    color: #ffffff;
  }

  .resume {
    align-self: stretch;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    font-size: 14px;
  }

  .titre-resume {
    margin: 0 0 4px 0;
    font-weight: 700;
  }

  .resume ul {
    margin: 0;
    padding-left: 18px;
  }

  .resume li {
    margin-bottom: 4px;
  }

  .suite {
    margin: 0;
    font-size: 14px;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
