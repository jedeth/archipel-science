<!--
  ÉPISODE 4 — SCÈNE 1, « SUPERPOSER »
  ===================================
  CADRAGE.md : « pari, l'ombre et la masse peuvent-elles rester ensemble tout le temps ? Le
  joueur règle la vitesse du disque : elles coïncident à chaque instant. »

  TROIS PHASES, le joueur avance à son rythme :
    1. « pari »    : peut-on régler le disque pour que l'ombre et la masse restent ensemble ?
    2. « regler »  : la masse et le disque partent ensemble ; le joueur tourne la molette
                     (décision de Jérôme : à crans, avec un réglage fin près de 1) et fige
                     l'image quand il veut, pour lire l'écart sur la règle. À chaque nouveau
                     réglage, tout repart du départ, ensemble.
    3. « constat » : quand l'écart reste sous le millimètre pendant cinq tours, l'application
                     chronomètre pour le joueur cinq tours du disque et cinq allers-retours
                     de la masse : la même durée. Un tour = un aller-retour.

  Une mauvaise vitesse est montrée par sa conséquence : l'ombre prend de l'avance, ou du
  retard, et l'arrêt sur image en donne la mesure.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import BancOmbre from "./BancOmbre.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { lireChronometre } from "../../lib/temps.js";
  import { tournerLaMolette, reglerFinement, reglageFinPossible, plusGrandEcart } from "../../lib/disque.js";
  import {
    REPONSES_DU_PARI, VITESSE_DE_DEPART, BONNE_VITESSE, PERIODE, RAYON, ECART_TOLERE, NOMBRE_DE_TOURS,
    ecartDeLaMasse, creerVitesseDuDisque, creerDureeDesTours, creerDureeDesAllersRetours, ADMIS_DU_MONTAGE
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("pari");
  let pari = $state(null);
  let vitesse = $state(VITESSE_DE_DEPART);    // la vitesse du disque, en tours par seconde
  let fige = $state(false);                    // l'image est-elle arrêtée ?
  let lache = $state(false);                   // l'expérience a-t-elle commencé ?
  let mesures = $state.raw(null);              // les deux durées chronométrées, au constat

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let valeurDeLaVitesse = $derived(creerVitesseDuDisque(vitesse));
  // Le réglage est-il bon ? On regarde le plus grand écart entre la masse et l'ombre
  // pendant cinq tours : sous le millimètre, elles restent ensemble.
  let ecartMax = $derived(plusGrandEcart(ecartDeLaMasse, RAYON, vitesse, NOMBRE_DE_TOURS * PERIODE));
  let regle = $derived(ecartMax < ECART_TOLERE);
  let fin = $derived(reglageFinPossible(vitesse));

  // Ce que dit la scène quand l'image est arrêtée.
  let commentaire = $derived.by(() => {
    if (!fige) { return ""; }
    if (regle) {
      return "Au millimètre près, l'ombre et la masse sont à la même hauteur. Relance, arrête " +
        "ailleurs : cherche un instant où elles se séparent.";
    }
    const sens = vitesse > BONNE_VITESSE
      ? "Le disque va trop vite : tour après tour, l'ombre prend de l'avance sur la masse."
      : "Le disque va trop lentement : tour après tour, l'ombre prend du retard sur la masse.";
    return fin ? sens + " Tu es tout près : utilise le réglage fin." : sens;
  });

  // ---- Les actions ------------------------------------------------------------
  // Lâcher : la masse et le disque partent ensemble, du départ. L'expérience dure cinq
  // allers-retours, puis tout repart ensemble du départ, en boucle (relecture du 20/11 :
  // sans cette limite, un réglage presque bon finissait par dériver de plusieurs millimètres,
  // alors que la scène jugeait le réglage sur cinq tours seulement).
  function lacher() {
    fige = false;
    lache = true;
    horloge.demarrer({ jusqua: NOMBRE_DE_TOURS * PERIODE, auBout: lacher });
  }

  // Changer la vitesse : on remet tout au départ, ensemble, et on relance.
  function changer(nouvelle) {
    vitesse = nouvelle;
    if (lache) { lacher(); }
  }

  function figerOuReprendre() {
    if (fige) {
      fige = false;
      horloge.demarrer({ depuis: horloge.etat.temps, jusqua: NOMBRE_DE_TOURS * PERIODE, auBout: lacher });
    } else {
      horloge.arreter();
      fige = true;
    }
  }

  // Le constat : l'application chronomètre cinq tours et cinq allers-retours, pour le joueur.
  function chronometrer() {
    horloge.arreter();
    fige = false;
    mesures = {
      tours: creerDureeDesTours(lireChronometre(NOMBRE_DE_TOURS / vitesse)),
      allersRetours: creerDureeDesAllersRetours(lireChronometre(NOMBRE_DE_TOURS * PERIODE))
    };
    phase = "constat";
    lacher();
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      La masse va osciller au bout du ressort. Le plot va tourner sur le disque, et son ombre
      monter et descendre sur le mur. Peut-on régler la vitesse du disque pour que l'ombre et
      la masse restent à la même hauteur, tout le temps ?
    {:else if phase === "regler"}
      La masse est lâchée à 4 cm sous sa position de repos ; au même instant, le plot part
      tout en bas du disque. Règle la vitesse du disque avec la molette, et arrête l'image
      quand tu veux pour comparer.
    {:else}
      Cinq tours du disque, cinq allers-retours de la masse : l'application les a
      chronométrés pour toi.
    {/if}
  </div>

  <BancOmbre t={horloge.etat.temps} {vitesse} montrerEcart={fige} />

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne
             auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <button class="bouton-principal" onclick={() => { phase = "regler"; lacher(); }}>Essayer</button>
      {/if}
    {:else if phase === "regler"}
      <!-- La molette : deux boutons de part et d'autre de la vitesse lue. -->
      <div class="molette" role="group" aria-label="La molette du moteur">
        <button class="bouton-secondaire cran" aria-label="Moins vite" onclick={() => changer(tournerLaMolette(vitesse, -1))}>−</button>
        <div class="lecture-molette">
          <ValeurAffichee valeur={valeurDeLaVitesse} avecSymbole={false} grande />
        </div>
        <button class="bouton-secondaire cran" aria-label="Plus vite" onclick={() => changer(tournerLaMolette(vitesse, 1))}>+</button>
      </div>
      {#if fin}
        <div class="molette fine" role="group" aria-label="Le réglage fin">
          <button class="bouton-secondaire cran-fin" onclick={() => changer(reglerFinement(vitesse, -1))}>− 0,001</button>
          <span class="note-fin">réglage fin</span>
          <button class="bouton-secondaire cran-fin" onclick={() => changer(reglerFinement(vitesse, 1))}>+ 0,001</button>
        </div>
      {/if}

      <button class="bouton-secondaire" onclick={figerOuReprendre}>
        {fige ? "Reprendre" : "Arrêt sur image"}
      </button>
      {#if commentaire !== ""}
        <p class="ecran-encadre" class:detour={!regle} aria-live="polite">{commentaire}</p>
      {/if}
      {#if regle && fige}
        <button class="bouton-principal" onclick={chronometrer}>Chronométrer cinq tours</button>
      {/if}
    {:else}
      <p class="mesures">
        Cinq tours du disque : <ValeurAffichee valeur={mesures.tours} avecSymbole={false} /><br />
        Cinq allers-retours de la masse : <ValeurAffichee valeur={mesures.allersRetours} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        La même durée, au centième de seconde près. Un tour du disque dure un aller-retour
        de la masse : l'ombre du plot et la masse font le même mouvement.
        {#if pari !== null && pari.id !== "toujours"}
          Tu pensais qu'elles ne resteraient pas ensemble : arrête l'image où tu veux pendant
          ces cinq tours, elles restent au même millimètre.
        {/if}
      </p>
      <button class="bouton-secondaire" onclick={figerOuReprendre}>
        {fige ? "Reprendre" : "Arrêt sur image"}
      </button>
      <Admis phrases={ADMIS_DU_MONTAGE} />
      <button class="bouton-principal" onclick={() => auContinuer({ pariDeLaScene1: pari, vitesseReglee: valeurDeLaVitesse, mesuresDeLaScene1: mesures })}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .molette {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
  }

  .cran {
    width: 56px;
    min-height: 56px;
    border-radius: 28px;
    font-size: 26px;
    padding: 0;
  }

  .lecture-molette {
    min-width: 120px;
    text-align: center;
  }

  .molette.fine {
    gap: 8px;
  }

  .cran-fin {
    min-height: 40px;
    padding: 0 12px;
    font-size: 14px;
  }

  .note-fin {
    font-size: 12px;
    color: var(--encre-douce);
  }

  .mesures {
    margin: 0;
    line-height: 2.2;
    text-align: center;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
