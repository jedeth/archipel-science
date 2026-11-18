<!--
  COMPOSANT PRINCIPAL
  ===================
  C'est la racine de l'application : tout ce qui s'affiche est à l'intérieur.
  Il fait trois choses :
    1. afficher l'en-tête de l'épisode ;
    2. montrer l'étape en cours (pour l'instant : le dispositif, la scène 1, puis la scène 2) ;
    3. lancer le chargement de Giac en arrière-plan, après le premier affichage.

  La fiche d'origine (FicheOrigine) est posée ici une seule fois : elle passe
  par-dessus n'importe quelle étape quand le joueur touche une valeur.
-->
<script>
  // onMount : une fonction de Svelte qui lance du code une fois le composant affiché.
  import { onMount } from "svelte";
  import Dispositif from "./episodes/ep1/Dispositif.svelte";
  import Scene1Suspendre from "./episodes/ep1/Scene1Suspendre.svelte";
  import Scene2Fleches from "./episodes/ep1/Scene2Fleches.svelte";
  import { pointsSimulesDeLaScene1 } from "./episodes/ep1/donnees.js";
  import FicheOrigine from "./composants/FicheOrigine.svelte";
  import { chargerGiac, etatDeGiac } from "./lib/giac.js";

  // L'étape affichée : "dispositif", "scene1" ou "scene2".
  let etape = $state("dispositif");

  // Les points mesurés par le joueur dans la scène 1. La scène 2 les réaffiche
  // sur son graphique : c'est pourquoi ils sont gardés ici, au-dessus des deux scènes.
  let pointsDeLaScene1 = $state([]);

  // La scène 1 est finie : on garde ses points et on passe à la scène 2.
  function passerALaScene2(points) {
    pointsDeLaScene1 = points;
    etape = "scene2";
    // Le bouton « Continuer » est en bas de la scène 1 : on remonte tout en haut de
    // l'écran, sinon la scène 2 s'ouvrirait sur sa partie basse.
    window.scrollTo(0, 0);
  }

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, ajouter « #scene2 » à la fin de l'adresse
  // (par exemple http://localhost:5173/#scene2) ouvre directement la scène 2, avec les
  // points qu'aurait donnés la scène 1. Cela évite de rejouer la scène 1 à chaque essai.
  // Dans l'application installée sur le téléphone, l'adresse ne porte jamais ce « # » :
  // le raccourci n'y a aucun effet.
  if (window.location.hash === "#scene2") {
    passerALaScene2(pointsSimulesDeLaScene1());
  }

  // ---- L'ascenseur ------------------------------------------------------------
  // Sur un téléphone, la barre de défilement du système est presque invisible. On dessine
  // donc la nôtre, sur le bord droit, seulement quand la page est plus haute que l'écran.
  let ascenseurUtile = $state(false);   // la page dépasse-t-elle de l'écran ?
  let curseurHaut = $state(0);          // position du curseur dans sa glissière, en %
  let curseurTaille = $state(100);      // hauteur du curseur, en % de la glissière

  // Compare la hauteur de la page à celle de l'écran, et place le curseur.
  function mesurerLaPage() {
    const hauteurPage = document.documentElement.scrollHeight;
    const hauteurEcran = window.innerHeight;
    // + 2 : une marge, pour ne pas afficher l'ascenseur à cause d'un simple arrondi.
    ascenseurUtile = hauteurPage > hauteurEcran + 2;
    // Le curseur occupe dans la glissière la même part que l'écran dans la page.
    curseurTaille = (hauteurEcran / hauteurPage) * 100;
    curseurHaut = (window.scrollY / hauteurPage) * 100;
  }

  onMount(() => {
    mesurerLaPage();
    // On refait la mesure à chaque défilement et à chaque changement de taille de la fenêtre.
    // passive : on promet au navigateur de ne pas bloquer le défilement, qui reste fluide.
    window.addEventListener("scroll", mesurerLaPage, { passive: true });
    window.addEventListener("resize", mesurerLaPage);
    // ResizeObserver prévient quand la page elle-même change de hauteur : par exemple
    // quand une scène affiche un bouton de plus.
    const observateur = new ResizeObserver(mesurerLaPage);
    observateur.observe(document.body);
    observateur.observe(document.getElementById("app"));
    // La fonction rendue ici est appelée si le composant disparaît : elle fait le ménage.
    return () => {
      window.removeEventListener("scroll", mesurerLaPage);
      window.removeEventListener("resize", mesurerLaPage);
      observateur.disconnect();
    };
  });

  // Le petit message d'état de Giac, en bas de l'écran. Utile pendant le développement.
  let messageGiac = $state("Giac : en attente…");

  onMount(() => {
    // On attend deux dessins de l'écran avant de charger Giac (19 Mo) :
    // le joueur voit ainsi la page tout de suite, sans écran blanc.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        messageGiac = "Giac : chargement…";
        try {
          await chargerGiac();
          messageGiac = "Giac prêt en " + etatDeGiac.dureeEnMs + " ms";
        } catch (erreur) {
          messageGiac = "Giac : ÉCHEC — " + erreur.message;
        }
      });
    });
  });
</script>

<header>
  <p class="numero">Épisode 1</p>
  <h1>Le ressort de Hooke</h1>
</header>

<main>
  {#if etape === "dispositif"}
    <Dispositif auCommencer={() => { etape = "scene1"; }} />
  {:else if etape === "scene1"}
    <Scene1Suspendre auContinuer={passerALaScene2} />
  {:else}
    <Scene2Fleches points={pointsDeLaScene1} />
  {/if}
</main>

<footer>{messageGiac}</footer>

<FicheOrigine />

<!-- Deux bandes opaques, là où Android dessine ses propres barres par-dessus l'application :
     la barre d'état en haut (heure, batterie) et la barre de navigation en bas (les trois boutons).
     Ces barres sont transparentes : sans les bandes, un bouton de la page arrivé dessous
     reste visible, mais le doigt qui le vise touche en réalité un bouton d'Android.
     aria-hidden : un lecteur d'écran n'a rien à en dire. -->
<div class="bande-systeme haut" aria-hidden="true"></div>
<div class="bande-systeme bas" aria-hidden="true"></div>

<!-- L'ascenseur : une glissière sur le bord droit et, dedans, un curseur qui montre quelle
     partie de la page est à l'écran. Il n'existe que si la page dépasse de l'écran.
     Il se contente de montrer : on fait défiler la page avec le doigt, comme d'habitude. -->
{#if ascenseurUtile}
  <div class="ascenseur" aria-hidden="true">
    <div class="curseur" style="top: {curseurHaut}%; height: {curseurTaille}%;"></div>
  </div>
{/if}

<style>
  .ascenseur {
    position: fixed;
    /* Entre les deux barres d'Android, collé au bord droit. */
    top: calc(env(safe-area-inset-top) + 4px);
    bottom: calc(env(safe-area-inset-bottom) + 4px);
    right: 2px;
    width: 5px;
    border-radius: 3px;
    background: rgba(29, 95, 191, 0.12);   /* la glissière : la couleur d'action, très pâle */
    z-index: 6;
    pointer-events: none;     /* le doigt passe au travers : l'ascenseur ne gêne aucun geste */
  }

  .ascenseur .curseur {
    position: absolute;
    left: 0;
    right: 0;
    border-radius: 3px;
    background: var(--action);
    opacity: 0.55;
    /* À son apparition, le curseur clignote doucement trois fois, puis reste calme. */
    animation: signaler 1.4s ease-in-out 3;
  }

  /* Le clignotement : le curseur devient plus net, puis revient à son état normal. */
  @keyframes signaler {
    0%   { opacity: 0.55; }
    50%  { opacity: 1; }
    100% { opacity: 0.55; }
  }

  /* Certaines personnes demandent à leur téléphone de réduire les animations :
     on respecte ce réglage, l'ascenseur reste alors fixe. */
  @media (prefers-reduced-motion: reduce) {
    .ascenseur .curseur { animation: none; }
  }

  .bande-systeme {
    position: fixed;          /* reste en place même si la page défile */
    left: 0;
    right: 0;
    background: var(--fond);
    z-index: 5;               /* au-dessus de la page, en dessous de la fiche d'origine (10) */
  }

  /* env(safe-area-inset-…) : la hauteur exacte de chaque barre d'Android. Sur un écran
     sans barre (l'ordinateur), elle vaut 0 et les bandes sont invisibles. */
  .bande-systeme.haut {
    top: 0;
    height: env(safe-area-inset-top);
  }

  .bande-systeme.bas {
    bottom: 0;
    height: env(safe-area-inset-bottom);
  }

  header {
    /* env(safe-area-inset-top) : la hauteur de l'encoche ou de la barre d'état du téléphone,
       pour que le titre ne se glisse pas dessous. */
    padding: calc(8px + env(safe-area-inset-top)) 16px 6px 16px;
  }

  .numero {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  h1 {
    margin: 0;
    font-size: 21px;
  }

  footer {
    padding: 4px 16px calc(8px + env(safe-area-inset-bottom)) 16px;
    font-size: 11px;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
