<!--
  ÉPISODE M2 — MANIPULATION, PREMIÈRE MÉTHODE : « ATTENDRE LE BON MOMENT »
  ========================================================================
  LIGNE-MESURE.md, 4.1, étape 5, première phase (le récit d'Hiéronyme) :
    « Le joueur règle le Soleil jusqu'à ombre du bâton = 2 m. Il mesure l'ombre de la
    pyramide au-delà de son pied. Il croit avoir fini. Mauvaise réponse et sa conséquence :
    l'application dessine une pyramide de cette hauteur à côté de la vraie, quatre fois
    plus petite. L'ombre commence sous la pyramide : il faut ajouter la demi-base. »

  La scène avance en cinq temps, rangés dans la variable « phase » :
    "regler"  : le joueur monte le Soleil jusqu'à ce que l'ombre du bâton mesure 2 m ;
    "mesuree" : le décamètre est déroulé le long de l'ombre ; « quelle est la hauteur ? » ;
    "depart"  : le joueur touche l'endroit du sol d'où part l'ombre ;
    "cachee"  : la part d'ombre cachée sous la pierre apparaît ;
    "base"    : le côté de la base est mesuré ; on en tire l'ombre entière, puis la hauteur.

  Les noms d'Hiéronyme et de Plutarque ne sont pas dits ici : ils attendent la carte souvenir.
  Le scénario écrit 31,5 m pour l'ombre mesurée ; le jeu affiche 31,45 m, au centimètre,
  pour que l'addition tombe juste : 31,45 + 115,15 = 146,60.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Paysage from "./Paysage.svelte";
  import BoutonsDuSoleil from "./BoutonsDuSoleil.svelte";
  import { enTexte, nombreEnTexte } from "../../lib/valeurs.js";
  import {
    BATON, DEMI_BASE, RAPPEL_DU_PARI, ADMIS_DU_BON_MOMENT, reponsesDeLaHauteur,
    creerBaton, creerOmbreDuBaton, creerOmbreAuPied, creerCote, creerDemiBase, creerOmbreEntiere, creerHauteur
  } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari).
  // auContinuer : appelée à la fin, avec une page de carnet : { hauteur: la valeur trouvée }.
  let { carnet, auContinuer } = $props();

  // L'ombre du bâton au début de la scène, en mètres : le Soleil est encore bas.
  const DEPART = 2.6;
  // À moins de cette distance (en mètres) de l'endroit visé, un toucher du sol est accepté.
  const TOLERANCE = 30;

  // ---- Où en est le joueur -------------------------------------------------------------------
  let phase = $state("regler");
  let ombre = $state(DEPART);          // l'ombre du bâton : elle dit où est le Soleil
  let reponse = $state(null);          // sa réponse à « quelle est la hauteur ? »
  let rates = $state(0);               // combien de fois il a touché le sol au mauvais endroit
  let remarque = $state("");           // la phrase qui répond à un toucher manqué

  // C'est le bon moment quand l'ombre du bâton est aussi longue que le bâton.
  let bonMoment = $derived(ombre === BATON);

  // ---- Les valeurs de la scène ---------------------------------------------------------------
  // Le bâton est connu d'avance. Les autres valeurs sont créées au fil de la scène, au
  // moment où elles sont mesurées ou calculées ; null veut dire « pas encore ».
  // $state.raw : la valeur est remplacée d'un coup, jamais modifiée sur place.
  const baton = creerBaton();
  let ombreDuBaton = $state.raw(null);
  let auPied = $state.raw(null);
  let cote = $state.raw(null);
  let demiBase = $state.raw(null);
  let entiere = $state.raw(null);
  let hauteur = $state.raw(null);

  // Les trois réponses à « quelle est la hauteur ? », écrites avec la longueur mesurée.
  let reponses = $derived(auPied === null ? [] : reponsesDeLaHauteur(enTexte(auPied)));

  // ---- Les gestes ----------------------------------------------------------------------------
  // Le décamètre est déroulé du pied de la pyramide au bout de son ombre.
  function mesurerLOmbre() {
    ombreDuBaton = creerOmbreDuBaton(ombre);
    auPied = creerOmbreAuPied(ombre);
    phase = "mesuree";
  }

  // Le joueur touche le sol pour dire d'où part l'ombre.
  //   distance : l'endroit touché, en mètres depuis le milieu de la base (négatif à gauche) ;
  //              null si le doigt a touché le dessin ailleurs que sur le sol.
  function toucherLeSol(distance) {
    if (distance === null) {
      rates = rates + 1;
      remarque = "C'est au sol qu'il faut chercher : touche le bas du dessin, sur la ligne du sol.";
      return;
    }
    // Math.abs rend la distance sans son signe : 12 pour 12 comme pour −12.
    if (Math.abs(distance) <= TOLERANCE) {
      trouverLeDepart();
    } else if (distance > DEMI_BASE - TOLERANCE) {
      rates = rates + 1;
      remarque = "Ici, l'ombre sort de la pierre. Mais regarde la pointe de la pyramide : elle n'est pas au-dessus de cet endroit.";
    } else {
      rates = rates + 1;
      remarque = "Le bout de l'ombre correspond à la pointe. Cherche l'endroit du sol qui est juste sous la pointe.";
    }
  }

  function trouverLeDepart() {
    remarque = "";
    phase = "cachee";
  }

  // Le décamètre est déroulé le long de la base ; tout le reste se calcule.
  function mesurerLaBase() {
    cote = creerCote();
    demiBase = creerDemiBase(cote);
    entiere = creerOmbreEntiere(auPied, demiBase);
    hauteur = creerHauteur(entiere, baton, ombreDuBaton);
    phase = "base";
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "regler"}
      <strong>Fais monter le Soleil jusqu'à ce que l'ombre du bâton mesure 2 m</strong>,
      autant que le bâton.
    {:else if phase === "mesuree"}
      Le décamètre est déroulé du pied de la pyramide au bout de son ombre. L'ombre du bâton
      est aussi longue que le bâton.
      <strong>Alors, quelle est la hauteur de la pyramide ?</strong>
    {:else if phase === "depart"}
      L'ombre du bâton part de son pied, juste sous sa pointe.
      <strong>Touche, au sol, l'endroit d'où part l'ombre de la pyramide.</strong>
    {:else if phase === "cachee"}
      L'ombre part de sous la pointe, au milieu de la base.
      <strong>Un morceau de l'ombre est caché sous la pierre.</strong>
    {:else}
      Du milieu de la base à son pied, il y a la moitié du côté.
      <strong>L'ombre entière, c'est le morceau caché plus le morceau qu'on voit.</strong>
    {/if}
  </div>

  <!-- Le paysage reçoit ce qu'il doit montrer à chaque temps de la scène :
         - le décamètre le long de l'ombre, dès qu'elle est mesurée ;
         - la pyramide orange, une fois la question répondue et jusqu'au temps suivant ;
         - le trait d'aplomb, après un toucher manqué, puis pour de bon ;
         - le morceau caché et le décamètre le long de la base, à la fin. -->
  <Paysage
    {ombre}
    saisissable={phase === "regler"}
    auRegler={(nouvelle) => { ombre = nouvelle; }}
    rubanOmbre={auPied === null ? null : enTexte(auPied)}
    rubanBase={cote === null ? null : enTexte(cote)}
    fantome={phase === "mesuree" && reponse !== null ? auPied.nombre : null}
    aplomb={(phase === "depart" && rates > 0) || phase === "cachee" || phase === "base"}
    cachee={phase === "cachee" || phase === "base"}
    auToucherLeSol={phase === "depart" ? toucherLeSol : null} />

  <div class="ecran-panneau">
    {#if phase === "regler"}
      <BoutonsDuSoleil {ombre} auRegler={(nouvelle) => { ombre = nouvelle; }} />
      {#if bonMoment}
        <p class="ecran-encadre" aria-live="polite">L'ombre du bâton mesure 2 m, comme le bâton : c'est le moment.</p>
        <button class="bouton-principal" onclick={mesurerLOmbre}>Mesurer l'ombre de la pyramide</button>
      {:else if ombre > BATON}
        <p class="ecran-note" aria-live="polite">L'ombre du bâton est plus longue que lui : monte encore le Soleil.</p>
      {:else}
        <p class="ecran-note" aria-live="polite">L'ombre du bâton est plus courte que lui : redescends le Soleil.</p>
      {/if}

    {:else if phase === "mesuree"}
      <!-- Les deux longueurs lues. Toucher une étiquette ouvre sa fiche d'origine. -->
      <div class="valeurs">
        <ValeurAffichee valeur={baton} />
        <ValeurAffichee valeur={ombreDuBaton} />
        <ValeurAffichee valeur={auPied} />
      </div>
      <!-- Les trois réponses mènent à la suite : dès qu'une est touchée, on ne change plus. -->
      <Choix {reponses} choisie={reponse} bloque={reponse !== null} enColonne auChoisir={(touchee) => { reponse = touchee; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={reponse.id !== "plus"} aria-live="polite">{reponse.commentaire}</p>
        <button class="bouton-principal" onclick={() => { phase = "depart"; }}>Chercher ce qui manque</button>
      {/if}

    {:else if phase === "depart"}
      {#if remarque !== ""}
        <p class="ecran-encadre detour" aria-live="polite">{remarque}</p>
        <!-- Une issue de secours, si le joueur ne trouve pas ou si le toucher ne passe pas. -->
        <button class="bouton-secondaire" onclick={trouverLeDepart}>Montre-moi l'endroit</button>
      {:else}
        <p class="ecran-note">Touche le sol du dessin, là où l'ombre commence.</p>
      {/if}

    {:else if phase === "cachee"}
      <p class="ecran-encadre">
        Le décamètre ne peut pas passer sous la pierre. Mais le côté de la base, lui, se
        mesure. Et la pointe est juste au-dessus de son milieu.
      </p>
      <button class="bouton-principal" onclick={mesurerLaBase}>Mesurer le côté de la base</button>

    {:else}
      <div class="valeurs">
        <ValeurAffichee valeur={cote} />
        <ValeurAffichee valeur={demiBase} />
        <ValeurAffichee valeur={auPied} />
        <ValeurAffichee valeur={entiere} />
      </div>
      <p class="ecran-encadre" aria-live="polite">
        {nombreEnTexte(demiBase)} + {nombreEnTexte(auPied)} = {enTexte(entiere)} d'ombre en tout. À cet instant, l'ombre du bâton est aussi
        longue que le bâton : la pyramide est aussi haute que son ombre entière.
      </p>
      <div class="resultat"><ValeurAffichee valeur={hauteur} grande /></div>
      <p class="ecran-encadre">
        {RAPPEL_DU_PARI[carnet.pari.id]}
        L'ombre qu'on voit est plus courte que la hauteur ; l'ombre entière est aussi longue.
      </p>
      <Admis phrases={ADMIS_DU_BON_MOMENT} />
      <button class="bouton-principal" onclick={() => auContinuer({ hauteur: hauteur })}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  /* Les étiquettes des valeurs, côte à côte ; elles passent à la ligne si la place manque. */
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .resultat { display: flex; justify-content: center; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
