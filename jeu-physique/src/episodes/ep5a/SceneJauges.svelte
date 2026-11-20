<!--
  ÉPISODE 5a — SCÈNES 1 ET 2, « PARIER » PUIS « LES DEUX JAUGES »
  ===============================================================
  CADRAGE.md : « Scène 1, parier : aux extrémités, la masse s'arrête. Son mouvement est-il
  perdu, rangé dans le ressort ou resté dans la masse ? Scène 2, les deux jauges :
  "mouvement" et "ressort". L'une se vide quand l'autre se remplit, leur somme ne bouge
  pas. Pari : amplitude double, le total double-t-il ? Il quadruple. »

  LES PHASES, le joueur avance à son rythme :
    1. « pari »     : le pari de la scène 1 ;
    2. « tirer4 »   : il tire la masse de 4 cm avec le doigt, puis lâche ;
    3. « oscille4 » : la masse oscille, les jauges s'échangent ; il fige l'image trois fois
                      et lit les jauges (valeurs LUES). Un bouton « ralenti » divise la
                      vitesse par quatre : un aller-retour dure moins d'une seconde ;
    4. « retour »   : la conséquence de son pari ;
    5. « pari8 »    : le second pari (amplitude double) ;
    6. « tirer8 », « oscille8 » : la même chose à 8 cm ; le total monte à 64 carreaux.

  LE TEMPS : cette scène fait avancer son propre temps (requestAnimationFrame), parce
  qu'elle doit pouvoir le ralentir. Le temps simulé avance de « écoulé × facteur ».
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import BancHorizontal from "./BancHorizontal.svelte";
  import Jauges from "./Jauges.svelte";
  import { ecartALInstant, jaugesALInstant, calerAuDemiCentimetre, energieDuRessort, MILLIJOULES_PAR_CARREAU } from "../../lib/energie.js";
  import {
    REPONSES_DU_PARI, RETOURS_DU_PARI, REPONSES_DU_SECOND_PARI, BONNE_REPONSE_DU_SECOND_PARI,
    PREMIERE_AMPLITUDE, SECONDE_AMPLITUDE, ECART_MAX, NOMBRE_DE_FIGEMENTS, RALENTI,
    POSITION_DE_REPOS_SUR_LA_REGLE, creerAmplitude, creerLectureDeJauge, ADMIS_DES_JAUGES
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("pari");
  let pari = $state(null);
  let second = $state(null);
  let tire = $state(0);                 // l'écart tenu par le doigt, en cm
  let amplitude = $state.raw(null);     // l'amplitude du lâcher (une valeur calculée)
  let t = $state(0);                    // le temps simulé, en secondes
  let fige = $state(false);
  let ralenti = $state(false);
  let lectures = $state.raw([]);        // les lectures faites à l'arrêt sur image
  let message = $state("");

  // ---- Le temps qui avance -----------------------------------------------------
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) {
      // On plafonne l'écart à 0,1 s : si l'onglet a été mis de côté, on ne saute pas.
      const ecoule = Math.min(0.1, (maintenant - precedent) / 1000);
      t = t + ecoule * (ralenti ? RALENTI : 1);
    }
    precedent = maintenant;
    demande = requestAnimationFrame(image);
  }
  function demarrer() {
    arreter();
    precedent = null;
    demande = requestAnimationFrame(image);
  }
  function arreter() {
    if (demande !== null) { cancelAnimationFrame(demande); demande = null; }
  }
  onDestroy(arreter);

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let enOscillation = $derived(phase === "oscille4" || phase === "oscille8" || phase === "retour" || phase === "pari8");
  let A = $derived(amplitude === null ? 0 : amplitude.nombre);
  let ecart = $derived(enOscillation ? ecartALInstant(A, t) : tire);
  // Pendant que le doigt tient la masse écartée, le ressort est déjà étiré : sa jauge se
  // remplit déjà (relecture du 20/11). La masse est immobile : la jauge « mouvement » est vide.
  let jauges = $derived(enOscillation ? jaugesALInstant(A, t)
    : { mouvement: 0, ressort: energieDuRessort(tire) / MILLIJOULES_PAR_CARREAU, total: energieDuRessort(tire) / MILLIJOULES_PAR_CARREAU });
  let attendu = $derived(phase === "tirer8" || phase === "oscille8" ? SECONDE_AMPLITUDE : PREMIERE_AMPLITUDE);
  // Les totaux lus aux deux amplitudes (la somme des deux jauges, sur une image arrêtée).
  let totalA4 = $state(null);
  let totalA8 = $derived(phase === "oscille8" && lectures.length > 0
    ? lectures[lectures.length - 1].mouvement.nombre + lectures[lectures.length - 1].ressort.nombre : null);
  let derniereLecture = $derived(lectures.length > 0 ? lectures[lectures.length - 1] : null);
  let justeSecond = $derived(second !== null && second.id === BONNE_REPONSE_DU_SECOND_PARI);

  // ---- Les gestes ---------------------------------------------------------------
  function deplacer(voulu) {
    tire = calerAuDemiCentimetre(voulu, 0, ECART_MAX);
    message = "";
  }

  function lacher() {
    if (tire !== attendu) {
      // La masse revient au repos : la main la ramène. La scène dit ce qui s'est passé.
      message = "Tu l'as lâchée à " + String(tire).replace(".", ",") + " cm de sa position de repos. Tire-la jusqu'à " + attendu + " cm, puis lâche.";
      tire = 0;
      return;
    }
    amplitude = creerAmplitude(POSITION_DE_REPOS_SUR_LA_REGLE + tire);
    t = 0;
    fige = false;
    lectures = [];
    phase = attendu === PREMIERE_AMPLITUDE ? "oscille4" : "oscille8";
    demarrer();
  }

  function figer() {
    if (fige) {
      fige = false;
      demarrer();
      return;
    }
    arreter();
    fige = true;
    const lecture = {
      mouvement: creerLectureDeJauge("jauge « mouvement »", "J_m", Math.round(jauges.mouvement * 10) / 10),
      ressort: creerLectureDeJauge("jauge « ressort »", "J_r", Math.round(jauges.ressort * 10) / 10)
    };
    lectures = [...lectures, lecture];
    if (phase === "oscille4") { totalA4 = lecture.mouvement.nombre + lecture.ressort.nombre; }
  }

  function versLeRetour() {
    phase = "retour";
    if (fige) { fige = false; demarrer(); }
  }

  function versLeSecondPari() {
    phase = "pari8";
  }

  function versLeSecondLacher() {
    arreter();
    tire = 0;
    amplitude = null;
    phase = "tirer8";
  }

</script>

<div class="ecran">
  <!-- Les jauges EN HAUT : le doigt qui tient la masse cache le bas de l'écran. -->
  {#if phase !== "pari"}
    <Jauges mouvement={jauges.mouvement} ressort={jauges.ressort} total={enOscillation ? jauges.total : null} />
  {/if}

  <div class="ecran-consigne">
    {#if phase === "pari"}
      La masse a été écartée, puis lâchée. Elle va et vient. Aux extrémités, elle s'arrête un
      bref instant avant de faire demi-tour. Où est passé son mouvement ?
    {:else if phase === "tirer4" || phase === "tirer8"}
      Saisis l'anneau et tire la masse de {attendu} cm vers la droite, puis lâche.
      Au-dessus, deux jauges : « mouvement » et « ressort ».
    {:else if phase === "oscille4"}
      Fige l'image où tu veux, et compare les deux jauges. Fais-le {NOMBRE_DE_FIGEMENTS} fois.
    {:else if phase === "retour"}
      L'une se vide quand l'autre se remplit. Et la somme ne bouge pas : le trait du total reste en place.
    {:else if phase === "pari8"}
      Tu vas lâcher la masse deux fois plus loin, à 8 cm. Le total des deux jauges sera-t-il…
    {:else}
      Fige l'image une fois, et lis le total.
    {/if}
  </div>

  {#if phase !== "pari"}
    <BancHorizontal {ecart} saisissable={phase === "tirer4" || phase === "tirer8"} auDeplacer={deplacer} auLacher={lacher} />
  {/if}

  <div class="ecran-panneau">
    {#if message !== ""}<p class="ecran-encadre detour" aria-live="polite">{message}</p>{/if}

    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne
             auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <button class="bouton-principal" onclick={() => { phase = "tirer4"; }}>Essayer</button>
      {/if}
    {:else if phase === "oscille4" || phase === "oscille8"}
      {#if amplitude !== null}
        <p class="ecran-note">Lâchée à <ValeurAffichee valeur={amplitude} avecSymbole={false} /> de sa position de repos.</p>
      {/if}
      <div class="boutons">
        <button class="bouton-secondaire" onclick={figer}>{fige ? "Reprendre" : "Arrêt sur image"}</button>
        <button class="bouton-secondaire" aria-pressed={ralenti} onclick={() => { ralenti = !ralenti; }}>{ralenti ? "Vitesse normale" : "Ralenti"}</button>
      </div>
      {#if fige && derniereLecture !== null}
        <p class="lecture">
          mouvement <ValeurAffichee valeur={derniereLecture.mouvement} avecSymbole={false} />
          + ressort <ValeurAffichee valeur={derniereLecture.ressort} avecSymbole={false} />
          = <strong>{((derniereLecture.mouvement.nombre + derniereLecture.ressort.nombre)).toFixed(1).replace(".", ",")} carreaux</strong>
        </p>
      {/if}
      {#if phase === "oscille4"}
        <p class="ecran-note">Arrêts sur image : {lectures.length} sur {NOMBRE_DE_FIGEMENTS}</p>
        {#if lectures.length >= NOMBRE_DE_FIGEMENTS}
          <button class="bouton-principal" onclick={versLeRetour}>Et ton pari ?</button>
        {/if}
      {:else if phase === "oscille8" && lectures.length >= 1}
        <div class="ecran-encadre" class:detour={!justeSecond}>
          <p>
            Le total monte à {String(Math.round(totalA8)).replace(".", ",")} carreaux, contre
            {String(Math.round(totalA4 ?? 16)).replace(".", ",")} à 4 cm : quatre fois plus. Deux fois
            plus loin, quatre fois plus plein.
            {#if !justeSecond}Pourquoi quatre et pas deux ? C'est la question de la scène suivante.{/if}
          </p>
        </div>
        <Admis phrases={ADMIS_DES_JAUGES} />
        <button class="bouton-principal" onclick={() => { arreter(); auContinuer({ pariDesJauges: pari, secondPari: second }); }}>Continuer</button>
      {/if}
    {:else if phase === "retour"}
      <p class="ecran-encadre">{RETOURS_DU_PARI[pari.id]}</p>
      <button class="bouton-principal" onclick={versLeSecondPari}>Lâcher de plus loin</button>
    {:else if phase === "pari8"}
      <Choix reponses={REPONSES_DU_SECOND_PARI} choisie={second} bloque={second !== null} enColonne
             auChoisir={(r) => { second = r; }} />
      {#if second !== null}
        <button class="bouton-principal" onclick={versLeSecondLacher}>Essayer à 8 cm</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .boutons {
    display: flex;
    gap: 8px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .lecture {
    margin: 0;
    font-size: 14px;
    text-align: center;
    line-height: 2.2;
  }

  .ecran-encadre p {
    margin: 0;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
