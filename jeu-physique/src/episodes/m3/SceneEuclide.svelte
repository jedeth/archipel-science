<!--
  ÉPISODE M3 — MANIPULATION, SECONDE MOITIÉ : « LES TROIS GESTES D'EUCLIDE »
  ==========================================================================
  LIGNE-MESURE.md, 5.1, étape 5 : « Puis la preuve d'Euclide en trois gestes : glisser le
  carré d'un petit côté en parallélogramme (même base, même hauteur), le tourner d'un quart
  de tour (deux côtés et l'angle entre eux), le glisser dans le rectangle sous l'hypoténuse. »

  La scène a trois temps :
    1. "joueur" : le joueur fait les trois gestes sur le carré de gauche, en tirant un point
       rouge. À chaque instant, l'aire de la pièce est affichée : elle ne change pas ;
    2. "autre"  : l'application rejoue les trois mêmes gestes pour le carré de droite ;
    3. "bilan"  : les deux rectangles remplissent le grand carré. Le joueur change alors de
       triangle : les trois gestes marchent encore, sans qu'on ait rien mesuré.

  Les raisons de chaque geste ne sont PAS données ici : c'est l'étape suivante, « les pas de
  la preuve » (ScenePas.svelte). Les mots « démonstration » et « théorème » attendent la
  trouvaille.

  UNE PRÉCAUTION (apprise dans l'épisode M1) : pendant que le doigt tire, rien ne doit
  changer de hauteur au-dessus du dessin, sinon le dessin saute sous le doigt. La consigne
  reste donc la même pendant tout un geste, et ce qui apparaît à la fin du geste apparaît
  SOUS le dessin.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import FigureEuclide from "./FigureEuclide.svelte";
  import { figure, piece, poignee, avancementPour, aire } from "../../lib/euclide.js";
  import {
    TRIANGLE_DE_LA_PREUVE, AUTRES_TRIANGLES, GESTES_D_EUCLIDE, GESTE_PRESQUE_FINI, ADMIS_DES_GESTES,
    creerPetitCote, creerAireDuCarre, creerAireDeLaPiece, creerSommeDesCarres
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // Combien de temps dure un geste quand c'est l'application qui le fait, en millisecondes.
  const DUREE_D_UN_GESTE = 850;
  // La pause entre deux gestes joués par l'application.
  const PAUSE = 280;

  // ---- Où en est la scène --------------------------------------------------------------------
  let phase = $state("joueur");              // "joueur", "autre" ou "bilan"
  // Le triangle dessiné. $state.raw : on remplace l'objet entier quand on change de triangle.
  let triangle = $state.raw(TRIANGLE_DE_LA_PREUVE);
  let cote = $state("gauche");               // le carré qui bouge : "gauche" ou "droite"
  let geste = $state(1);                     // le geste en cours : 1, 2 ou 3
  let avancement = $state(0);                // où en est ce geste : de 0 (début) à 1 (fin)
  let fait = $state(false);                  // le geste en cours est-il fini ?
  // Les carrés arrivés dans leur rectangle : [], ["gauche"] ou ["gauche", "droite"].
  let poses = $state.raw([]);
  let enAnimation = $state(false);           // l'application est-elle en train de jouer un geste ?
  let prochainTriangle = $state(0);          // le numéro du prochain triangle à essayer
  let trianglesEssayes = $state(0);          // combien d'autres triangles le joueur a vus

  // ---- Ce qui se calcule tout seul -----------------------------------------------------------
  // $derived : recalculé à chaque fois qu'une des valeurs dont il dépend change.
  let f = $derived(figure(triangle.gauche, triangle.droite));
  let description = $derived(GESTES_D_EUCLIDE[geste - 1]);
  // La pièce qui bouge, et l'endroit où elle était au début du geste.
  let pieceCourante = $derived(piece(f, cote, geste, avancement));
  let depart = $derived(piece(f, cote, geste, 0));
  // La pièce est montrée tant que son carré n'est pas arrivé dans son rectangle.
  let pieceVisible = $derived(!poses.includes(cote));

  // Les valeurs affichées, avec leur origine.
  let coteGauche = $derived(creerPetitCote("gauche", triangle.gauche));
  let coteDroit = $derived(creerPetitCote("droite", triangle.droite));
  let aireGauche = $derived(creerAireDuCarre(coteGauche));
  let aireDroite = $derived(creerAireDuCarre(coteDroit));
  let aireDeLaPiece = $derived(creerAireDeLaPiece(aire(pieceCourante), [coteGauche, coteDroit]));
  let somme = $derived(creerSommeDesCarres(aireGauche, aireDroite));

  // La poignée (le point rouge) n'existe que pendant un geste du joueur, pas encore fini.
  let poigneeVisible = $derived(phase === "joueur" && !fait && !enAnimation);
  // Le chemin de la poignée : une ligne pour les gestes 1 et 3, un arc de cercle pour le geste 2.
  let guide = $derived.by(() => {
    if (!poigneeVisible) { return null; }
    const de = poignee(f, cote, geste, 0);
    const a = poignee(f, cote, geste, 1);
    if (geste === 2) {
      // Le carré de gauche tourne autour de A, dans le sens des aiguilles d'une montre ;
      // celui de droite, autour de B, dans l'autre sens.
      return { type: "arc", centre: cote === "gauche" ? f.A : f.B, de: de, a: a, horaire: cote === "gauche" };
    }
    return { type: "ligne", de: de, a: a };
  });

  // ---- Le joueur tire la poignée -------------------------------------------------------------
  function tirer(doigt) {
    if (fait || enAnimation) { return; }
    const nouveau = avancementPour(f, cote, geste, doigt);
    if (nouveau >= GESTE_PRESQUE_FINI) {
      // Le geste est fini : la pièce se pose exactement au bout, et la poignée disparaît
      // (le dessin lâche alors le doigt : voir FigureEuclide.svelte).
      avancement = 1;
      fait = true;
    } else {
      avancement = nouveau;
    }
  }

  // Le joueur passe au geste suivant. Après le troisième, on passe à l'autre carré.
  function gesteSuivant() {
    if (geste < 3) {
      geste = geste + 1;
      avancement = 0;
      fait = false;
      return;
    }
    // Le carré de gauche est arrivé dans son rectangle.
    poses = ["gauche"];
    cote = "droite";
    geste = 1;
    avancement = 0;
    fait = false;
    phase = "autre";
  }

  // ---- L'application joue un geste -----------------------------------------------------------
  // La scène existe-t-elle encore ? Si le joueur quitte l'épisode pendant une animation, on
  // arrête de toucher à l'écran. $effect rend ici une fonction de « nettoyage », que Svelte
  // appelle quand le composant disparaît.
  let vivante = true;
  $effect(() => () => { vivante = false; });

  // Attend un certain temps. « Promise » : une promesse de réponse ; « await » l'attend.
  function attendre(millisecondes) {
    return new Promise((resoudre) => setTimeout(resoudre, millisecondes));
  }

  // Fait avancer un geste de « depuis » jusqu'à 1, image après image.
  function animerUnGeste(numero, depuis = 0) {
    return new Promise((resoudre) => {
      geste = numero;
      avancement = depuis;
      const debut = performance.now();           // l'heure du début, en millisecondes
      // requestAnimationFrame appelle cette fonction juste avant que l'écran se redessine.
      function image(maintenant) {
        if (!vivante) { resoudre(); return; }
        const part = Math.min(1, (maintenant - debut) / DUREE_D_UN_GESTE);
        avancement = depuis + (1 - depuis) * part;
        if (part < 1) { requestAnimationFrame(image); } else { resoudre(); }
      }
      requestAnimationFrame(image);
    });
  }

  // Joue les trois gestes pour un carré, puis le pose dans son rectangle.
  async function jouerLesTroisGestes(lequel) {
    cote = lequel;
    for (const numero of [1, 2, 3]) {
      await animerUnGeste(numero);
      await attendre(PAUSE);
    }
    if (!vivante) { return; }
    poses = [...poses, lequel];                   // les trois points recopient l'ancienne liste
  }

  // Le joueur demande à l'application de finir le geste à sa place.
  async function faireLeGeste() {
    enAnimation = true;
    await animerUnGeste(geste, avancement);
    fait = true;
    enAnimation = false;
  }

  // Phase "autre" : l'application rejoue les trois gestes pour le carré de droite.
  async function jouerLAutreCarre() {
    enAnimation = true;
    await jouerLesTroisGestes("droite");
    enAnimation = false;
    phase = "bilan";
  }

  // Phase "bilan" : le joueur change de triangle, et l'application refait les six gestes.
  async function changerDeTriangle() {
    enAnimation = true;
    // Le signe % donne le reste d'une division : après le dernier triangle, on revient au premier.
    triangle = AUTRES_TRIANGLES[prochainTriangle % AUTRES_TRIANGLES.length];
    prochainTriangle = prochainTriangle + 1;
    poses = [];
    await jouerLesTroisGestes("gauche");
    await jouerLesTroisGestes("droite");
    enAnimation = false;
    trianglesEssayes = trianglesEssayes + 1;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "joueur"}
      Un triangle à angle droit, et un carré sur chacun de ses côtés : c'est la figure
      d'Euclide. Le carré bleu va entrer dans le grand carré, en trois gestes.
      <strong>Geste {geste} sur 3 : {description.titre.toLowerCase()}. {description.consigne}</strong>
    {:else if phase === "autre"}
      Le carré bleu remplit le rectangle de gauche.
      <strong>Reste le carré orange : les trois mêmes gestes. Touche le bouton, et regarde.</strong>
    {:else}
      Les deux petits carrés remplissent le grand, sans trou et sans se recouvrir.
      <strong>Est-ce vrai seulement pour ce triangle ? Change de triangle.</strong>
    {/if}
  </div>

  <FigureEuclide
    {f}
    pieces={pieceVisible ? [{ cote: cote, points: pieceCourante }] : []}
    rectangles={poses}
    fantomes={pieceVisible && avancement > 0 ? [depart] : []}
    poignee={poigneeVisible ? poignee(f, cote, geste, avancement) : null}
    {guide}
    auTirer={tirer}
    description="La figure d'Euclide : un triangle à angle droit, un carré sur chacun de ses trois côtés, et la hauteur prolongée qui coupe le grand carré en deux rectangles."
  />

  <div class="ecran-panneau">
    {#if phase === "joueur"}
      <div class="valeurs">
        <ValeurAffichee valeur={aireGauche} />
        <ValeurAffichee valeur={aireDeLaPiece} />
      </div>
      {#if fait}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">{description.constat}</p>
        <button class="bouton-principal" onclick={gesteSuivant}>{geste < 3 ? "Geste suivant" : "Et l'autre carré ?"}</button>
      {:else}
        <button class="bouton-secondaire" disabled={enAnimation} onclick={faireLeGeste}>Faire ce geste pour moi</button>
      {/if}

    {:else if phase === "autre"}
      <div class="valeurs">
        <ValeurAffichee valeur={aireDroite} />
        <ValeurAffichee valeur={aireDeLaPiece} />
      </div>
      <button class="bouton-principal" disabled={enAnimation} onclick={jouerLAutreCarre}>Voir les trois gestes</button>

    {:else}
      <div class="valeurs">
        <ValeurAffichee valeur={aireGauche} />
        <ValeurAffichee valeur={aireDroite} />
        <ValeurAffichee valeur={somme} />
      </div>
      {#if !enAnimation}
        <p class="ecran-encadre" aria-live="polite">
          {#if trianglesEssayes === 0}
            Le rectangle bleu a l'aire du carré bleu, le rectangle orange celle du carré orange.
            À eux deux, ils font le carré du grand côté.
          {:else}
            Un autre triangle, les mêmes trois gestes, le même résultat. Aucun geste ne s'est
            servi des longueurs des côtés : ce qui est vrai ici l'est pour tous les triangles
            à angle droit, même ceux qu'on ne dessinera jamais.
          {/if}
        </p>
      {/if}
      <button class={trianglesEssayes === 0 ? "bouton-principal" : "bouton-secondaire"} disabled={enAnimation} onclick={changerDeTriangle}>
        {trianglesEssayes === 0 ? "Changer de triangle" : "Encore un autre triangle"}
      </button>
      {#if trianglesEssayes > 0 && !enAnimation}
        <Admis phrases={ADMIS_DES_GESTES} />
        <button class="bouton-principal" onclick={auContinuer}>Mais pourquoi l'aire ne change-t-elle pas ?</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
</style>
