<!--
  ÉPISODE M1 — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  LIGNE-MESURE.md, 3.4, étape 3. Trois questions :
    1. un carré de 3 de côté : combien de carreaux pour le remplir ? (9) Une mauvaise
       réponse est MONTRÉE : l'application pose les carreaux, il en manque ou il en déborde ;
    2. un carré rempli par 25 carreaux : combien mesure son côté ? (5) ;
    3. compter, avec le doigt, les carreaux des deux petits carrés du triangle (9 et 16).
       Cette question sème l'idée clé : le troisième carré n'est pas encore compté.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Grille from "./Grille.svelte";
  import { enPoints, pointDuDoigt } from "./dessin.js";
  import { aireDuCarre } from "../../lib/geoplan.js";
  import { COTE_A, COTE_B, QUESTION_DU_CARRE, QUESTION_DU_COTE, CONSIGNE_DE_COMPTAGE } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------
  let numero = $state(0);           // 0, 1 ou 2 : la question en cours
  let choisie = $state(null);       // la réponse touchée (questions 1 et 2), ou null

  // Les deux questions à choix, dans l'ordre.
  const QUESTIONS = [QUESTION_DU_CARRE, QUESTION_DU_COTE];
  let question = $derived(numero < 2 ? QUESTIONS[numero] : null);
  let juste = $derived(question !== null && choisie !== null && choisie.id === question.bonne);

  function suivante() {
    numero = numero + 1;
    choisie = null;
  }

  // ---- Question 1 : les carreaux posés dans le carré de 3 ----------------------------------
  const PAS_1 = 40;                 // la taille d'un carreau dans ce dessin
  const X0_1 = 70;
  const Y0_1 = 6;

  // Les carreaux que l'application pose pour montrer la réponse choisie. Elle remplit le
  // carré rangée par rangée ; au-delà de 9, les carreaux tombent sur une quatrième rangée,
  // hors du carré.
  let poses = $derived.by(() => {
    if (numero !== 0 || choisie === null) { return []; }
    const liste = [];
    for (let i = 0; i < choisie.pose; i++) {
      // i % 3 : la colonne (0, 1, 2) ; Math.floor(i / 3) : la rangée (0, 1, 2, 3).
      liste.push({ colonne: 1 + (i % 3), rangee: Math.floor(i / 3), dehors: i >= aireDuCarre(COTE_A) });
    }
    return liste;
  });

  // ---- Question 3 : compter avec le doigt ---------------------------------------------------
  const LARGEUR_3 = 340;
  const HAUTEUR_3 = 316;
  const PAS_3 = 44;
  const X0_3 = 16;
  const Y0_3 = 4;

  // Le triangle, en carreaux. L'angle droit est en O ; le côté de 3 part vers la droite, le
  // côté de 4 monte. Le carré de 3 est sous le côté couché, le carré de 4 à gauche du côté debout.
  const O = { x: 4, y: 4 };
  const P = { x: 4 + COTE_A, y: 4 };
  const Q = { x: 4, y: 4 - COTE_B };

  // Dans quel carré se trouve une case du géoplan ? Rend "a", "b", ou null.
  function carreDeLaCase(colonne, rangee) {
    if (colonne >= 4 && colonne < 4 + COTE_A && rangee >= 4 && rangee < 4 + COTE_A) { return "a"; }
    if (colonne >= 0 && colonne < COTE_B && rangee >= 0 && rangee < COTE_B) { return "b"; }
    return null;
  }

  // Les cases déjà comptées : une liste de textes "colonne-rangée".
  // $state.raw : on remplace la liste entière à chaque ajout, sans la modifier sur place.
  let comptees = $state.raw([]);
  let dessin = $state(null);
  let compte = $state(false);       // le doigt est-il posé sur le dessin ?

  // Combien de cases comptées dans chaque carré.
  let nombreA = $derived(comptees.filter((cle) => cle.startsWith("a")).length);
  let nombreB = $derived(comptees.filter((cle) => cle.startsWith("b")).length);
  let toutCompte = $derived(nombreA === aireDuCarre(COTE_A) && nombreB === aireDuCarre(COTE_B));

  // Compte la case qui est sous le doigt, si elle est dans un carré et pas déjà comptée.
  function compterSousLeDoigt(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR_3, HAUTEUR_3);
    const colonne = Math.floor((doigt.x - X0_3) / PAS_3);
    const rangee = Math.floor((doigt.y - Y0_3) / PAS_3);
    const carre = carreDeLaCase(colonne, rangee);
    if (carre === null) { return; }
    const cle = carre + "-" + colonne + "-" + rangee;
    if (!comptees.includes(cle)) { comptees = [...comptees, cle]; }
  }

  function poser(evenement) {
    compte = true;
    dessin.setPointerCapture(evenement.pointerId);
    compterSousLeDoigt(evenement);
  }

  // On peut compter en glissant : chaque case traversée par le doigt est comptée.
  function glisser(evenement) {
    if (compte) { compterSousLeDoigt(evenement); }
  }

  function lever() {
    compte = false;
  }

  // Les 49 cases du géoplan de la question 3, pour dessiner celles qui sont comptées.
  const CASES = [];
  for (let rangee = 0; rangee < 7; rangee++) {
    for (let colonne = 0; colonne < 7; colonne++) {
      const carre = carreDeLaCase(colonne, rangee);
      if (carre !== null) { CASES.push({ colonne, rangee, carre, cle: carre + "-" + colonne + "-" + rangee }); }
    }
  }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur 3</p>

  {#if question !== null}
    <!-- Les questions 1 et 2 : une situation, une demande, des réponses à toucher. -->
    <div class="ecran-consigne">
      <p class="situation">{question.situation}</p>
      <p class="demande">{question.demande}</p>
    </div>

    {#if numero === 0}
      <svg viewBox="0 0 340 172" class="dessin" role="img" aria-label="Un carré de 3 carreaux de côté sur un quadrillage.">
        <Grille colonnes={5} lignes={4} pas={PAS_1} x={X0_1} y={Y0_1} />
        <!-- Les carreaux posés par l'application : orange s'ils débordent du carré. -->
        {#each poses as carreau, i (i)}
          <rect x={X0_1 + carreau.colonne * PAS_1 + 3} y={Y0_1 + carreau.rangee * PAS_1 + 3}
                width={PAS_1 - 6} height={PAS_1 - 6} rx="4" class="carreau" class:dehors={carreau.dehors} />
        {/each}
        <!-- Le contour du carré de 3, par-dessus. -->
        <rect x={X0_1 + PAS_1} y={Y0_1} width={3 * PAS_1} height={3 * PAS_1} class="contour" />
      </svg>
    {/if}

    <div class="ecran-panneau">
      <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={(reponse) => { choisie = reponse; }} />
      {#if choisie !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
      {/if}
      {#if juste}
        <button class="bouton-principal" onclick={suivante}>Question suivante</button>
      {:else if choisie !== null}
        <p class="ecran-note">Touche une autre réponse.</p>
      {/if}
    </div>
  {:else}
    <!-- La question 3 : compter avec le doigt. -->
    <div class="ecran-consigne">
      <p class="situation">{CONSIGNE_DE_COMPTAGE}</p>
      <p class="demande">Compte les carreaux des deux carrés : touche-les, ou glisse le doigt dessus.</p>
    </div>

    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <svg bind:this={dessin} viewBox="0 0 {LARGEUR_3} {HAUTEUR_3}" class="dessin a-compter" role="img"
         aria-label="Un triangle à angle droit, de petits côtés 3 et 4, avec un carré sur chacun de ces deux côtés."
         onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>
      <Grille colonnes={7} lignes={7} pas={PAS_3} x={X0_3} y={Y0_3} />
      <!-- Les cases des deux carrés : pleines quand elles sont comptées. -->
      {#each CASES as c (c.cle)}
        <rect x={X0_3 + c.colonne * PAS_3 + 2} y={Y0_3 + c.rangee * PAS_3 + 2} width={PAS_3 - 4} height={PAS_3 - 4} rx="4"
              class="case" class:carre-a={c.carre === "a"} class:carre-b={c.carre === "b"} class:comptee={comptees.includes(c.cle)} />
      {/each}
      <!-- Le triangle, et l'équerre de son angle droit. -->
      <polygon points={enPoints([O, P, Q], PAS_3, X0_3, Y0_3)} class="triangle" />
      <rect x={X0_3 + O.x * PAS_3} y={Y0_3 + O.y * PAS_3 - 11} width="11" height="11" class="equerre" />
    </svg>

    <div class="ecran-panneau">
      <p class="compteurs" aria-live="polite">
        Carré du côté de 3 : <strong>{nombreA}</strong> · Carré du côté de 4 : <strong>{nombreB}</strong>
      </p>
      {#if toutCompte}
        <p class="ecran-encadre">
          9 et 16. Reste le troisième côté du triangle, le plus long : le carré qu'on
          construirait dessus n'est pas encore compté.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Commencer</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .progression { margin: 4px 2px 8px 2px; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .situation { margin: 0 0 6px 0; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }

  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  /* Le dessin où l'on compte en glissant : le doigt ne doit pas faire défiler la page. */
  .a-compter { touch-action: none; }

  .carreau { fill: rgba(11, 110, 79, 0.45); }
  .carreau.dehors { fill: rgba(217, 119, 6, 0.75); }
  .contour { fill: none; stroke: var(--encre); stroke-width: 3; }

  .case { fill: transparent; stroke-width: 1.5; }
  .case.carre-a { stroke: #0b6e4f; }
  .case.carre-b { stroke: #1565a8; }
  .case.carre-a.comptee { fill: rgba(11, 110, 79, 0.45); }
  .case.carre-b.comptee { fill: rgba(21, 101, 168, 0.45); }
  .triangle { fill: #ffffff; stroke: var(--encre); stroke-width: 3; stroke-linejoin: round; }
  .equerre { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .compteurs { margin: 0; font-size: 15px; text-align: center; }
</style>
