<!--
  ÉPISODE 3b — LE DÉFI, « LA CHAISE DE SKYLAB »
  =============================================
  Matrice d'un épisode, étape 8 : « la connaissance neuve sert à résoudre un problème concret ».
  CADRAGE.md : « la chaise de l'astronaute est sur un ressort de raideur connue. Le joueur
  isole m et calcule. » (m est déjà isolé : c'était la scène 3.)

  LES PHASES, le joueur avance à son rythme :
    1. « mesure »     : l'astronaute lâche la chaise ; le chronomètre de l'appareil compte
                        trois allers-retours, comme sur Skylab (valeur LUE) ;
    2. « periode »    : le joueur divise par trois (Giac calcule) ;
    3. « formule »    : il applique sa formule m = (T/2π)² k (Giac calcule) ;
    4. « chaise »     : ce nombre est-il la masse de l'astronaute ? Non : la chaise oscille
                        avec lui. On retire sa masse (Giac calcule) ;
    5. « jour28 »     : vingt-huit jours plus tard, une seconde pesée, faite pour le joueur
                        et annoncée comme telle. Il a perdu deux kilos : c'est ce que la
                        NASA voulait suivre.

  Le mouvement de la chaise est dessiné au vrai rythme du monde : trois allers-retours
  durent vraiment un peu moins de six secondes. Les NOMBRES de la chaise sont inventés
  (donnees.js), les FAITS sont ceux de la NASA (histoire.js).
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    RAIDEUR_DE_LA_CHAISE, MASSE_DE_L_ASTRONAUTE, MASSE_AU_JOUR_28, ALLERS_RETOURS_DE_SKYLAB,
    dureeDeLaChaise, creerRaideurDeLaChaise, creerMasseDeLaChaise, creerDureeDeLaChaise,
    creerPeriodeDeLaChaise, creerMasseTotale, creerMasseDeLAstronaute,
    REPONSES_DE_LA_CHAISE, BONNE_REPONSE_DE_LA_CHAISE, COMMENTAIRES_DE_LA_CHAISE, creerPerte
  } from "./donnees.js";

  let { auContinuer } = $props();

  const k = creerRaideurDeLaChaise();
  const chaise = creerMasseDeLaChaise();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("mesure");
  let occupe = $state(false);
  let erreur = $state("");
  let enMouvement = $state(false);        // la chaise oscille-t-elle à l'écran ?
  let chrono = $state(0);                 // ce qu'affiche le chronomètre, en secondes
  let decalage = $state(0);               // la position de la chaise à l'écran, en points
  let jour1 = $state.raw({});             // les valeurs du premier jour : duree, periode, totale, astronaute
  let jour28 = $state.raw({});            // celles du vingt-huitième jour
  let reponse = $state(null);

  let juste = $derived(reponse !== null && reponse.id === BONNE_REPONSE_DE_LA_CHAISE);

  // ---- Le mouvement de la chaise, au vrai rythme --------------------------------
  // On fait avancer le temps image après image (requestAnimationFrame) : la position est
  // celle d'une oscillation, x = A cos(2π t / T), et le chronomètre affiche t.
  let image = null;
  function osciller(duree, quandFini) {
    const periode = duree / ALLERS_RETOURS_DE_SKYLAB;
    const debut = performance.now();
    enMouvement = true;
    function avancer(maintenant) {
      const t = (maintenant - debut) / 1000;
      if (t >= duree) {
        chrono = duree;
        decalage = 18;                     // trois allers-retours : la chaise est revenue au départ
        enMouvement = false;
        quandFini();
        return;
      }
      chrono = t;
      decalage = 18 * Math.cos((2 * Math.PI * t) / periode);
      image = requestAnimationFrame(avancer);
    }
    decalage = 18;
    image = requestAnimationFrame(avancer);
  }
  // Si le joueur quitte l'écran pendant le mouvement, on arrête la boucle.
  onDestroy(() => { if (image !== null) { cancelAnimationFrame(image); } });

  // ---- Les actions ------------------------------------------------------------
  function lancerLaMesure() {
    const nombre = dureeDeLaChaise(MASSE_DE_L_ASTRONAUTE);
    osciller(nombre, () => {
      jour1 = { duree: creerDureeDeLaChaise(1, nombre) };
      phase = "periode";
    });
  }

  // Fait faire un calcul à Giac et attrape une éventuelle panne.
  async function avecGiac(travail) {
    occupe = true;
    erreur = "";
    try {
      await travail();
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // Les trois calculs d'une pesée. Chacun rend la nouvelle valeur.
  async function periodeDe(jour, duree) {
    const r = await calculerEnUnite(duree.nombre.toFixed(2) + "_s/3", "s");
    return creerPeriodeDeLaChaise(jour, duree, r.nombre);
  }
  async function totaleDe(jour, laPeriode) {
    const r = await calculerEnUnite("((" + laPeriode.nombre + "_s)/(2*pi))^2*" + RAIDEUR_DE_LA_CHAISE + "_(N/m)", "kg");
    return creerMasseTotale(jour, laPeriode, k, r.nombre);
  }
  async function astronauteDe(jour, totale) {
    const r = await calculerEnUnite(totale.nombre + "_kg-" + chaise.nombre + "_kg", "kg");
    return creerMasseDeLAstronaute(jour, totale, chaise, r.nombre);
  }

  function diviserParTrois() {
    avecGiac(async () => {
      jour1 = { ...jour1, periode: await periodeDe(1, jour1.duree) };
      phase = "formule";
    });
  }

  function appliquerLaFormule() {
    avecGiac(async () => {
      jour1 = { ...jour1, totale: await totaleDe(1, jour1.periode) };
      phase = "chaise";
    });
  }

  function retirerLaChaise() {
    avecGiac(async () => {
      jour1 = { ...jour1, astronaute: await astronauteDe(1, jour1.totale) };
      phase = "astronaute";
    });
  }

  // Vingt-huit jours plus tard : tout est fait pour le joueur, et la scène le dit.
  function peserAuJour28() {
    const nombre = dureeDeLaChaise(MASSE_AU_JOUR_28);
    osciller(nombre, () => {
      avecGiac(async () => {
        const duree = creerDureeDeLaChaise(28, nombre);
        const laPeriode = await periodeDe(28, duree);
        const totale = await totaleDe(28, laPeriode);
        const astronaute = await astronauteDe(28, totale);
        const r = await calculerEnUnite(jour1.astronaute.nombre + "_kg-" + astronaute.nombre + "_kg", "kg");
        jour28 = { duree: duree, periode: laPeriode, totale: totale, astronaute: astronaute,
          perte: creerPerte(jour1.astronaute, astronaute, r.nombre) };
        phase = "jour28";
      });
    });
  }

</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mesure"}
      À bord. L'astronaute s'attache sur la chaise, se tient raide, retient son souffle, et
      la lâche. Les ressorts de la chaise ont une raideur de
      <ValeurAffichee valeur={k} avecSymbole={false} /> ; la chaise seule a une masse de
      <ValeurAffichee valeur={chaise} avecSymbole={false} />. Le chronomètre compte trois
      allers-retours, comme celui de Skylab.
    {:else if phase === "periode"}
      Le chronomètre affiche la durée de trois allers-retours. Pour la période, il faut
      celle d'un seul.
    {:else if phase === "formule"}
      Tu connais la période et la raideur. Applique la formule que tu viens d'isoler.
    {:else if phase === "chaise"}
      Giac trouve une masse. Avant de l'annoncer à Houston, réfléchis : qu'est-ce qui a
      oscillé au bout des ressorts ?
    {:else if phase === "astronaute"}
      Voilà la masse de l'astronaute, au premier jour. Les médecins veulent surtout savoir
      comment elle change.
    {:else}
      Vingt-huit jours plus tard, même chaise, même astronaute. Cette pesée est faite pour
      toi : même chronomètre, même formule, mêmes calculs par Giac.
    {/if}
  </div>

  <!-- La chaise, vue de côté, et le chronomètre. -->
  <div class="appareil">
    <svg viewBox="0 0 240 90" class="chaise" role="img" aria-label="La chaise de Skylab entre ses deux ressorts, qui va et vient pendant la mesure">
      <rect x="4" y="10" width="8" height="70" class="cadre" />
      <rect x="228" y="10" width="8" height="70" class="cadre" />
      <line x1="4" y1="82" x2="236" y2="82" class="rail" />
      <!-- Les ressorts suivent la chaise : leurs bouts intérieurs bougent avec elle. -->
      <line x1="12" y1="55" x2={88 + decalage} y2="55" class="ressort" />
      <line x1={152 + decalage} y1="55" x2="228" y2="55" class="ressort" />
      <g transform={"translate(" + decalage + " 0)"}>
        <rect x="88" y="48" width="64" height="12" rx="3" class="siege" />
        <rect x="140" y="16" width="12" height="34" rx="3" class="siege" />
        <circle cx="132" cy="14" r="7" class="astronaute" />
        <path d="M 127 22 L 136 46 L 104 46 L 100 32" class="corps" />
        <rect x="92" y="60" width="6" height="20" class="pied" />
        <rect x="142" y="60" width="6" height="20" class="pied" />
      </g>
    </svg>
    <p class="chrono" aria-live="off">{formaterNombre(chrono, 2)} s</p>
  </div>

  <div class="ecran-panneau">
    {#if phase === "mesure"}
      <button class="bouton-principal" disabled={enMouvement} onclick={lancerLaMesure}>
        {enMouvement ? "La chaise oscille…" : "Lâcher la chaise"}
      </button>
    {:else}
      <!-- Ce qui est établi, pesée après pesée. -->
      <div class="releve">
        <p>Trois allers-retours : <ValeurAffichee valeur={jour1.duree} /></p>
        {#if jour1.periode}<p>Un aller-retour : <ValeurAffichee valeur={jour1.periode} /></p>{/if}
        {#if jour1.totale}<p>Masse qui oscille : <ValeurAffichee valeur={jour1.totale} /></p>{/if}
        {#if jour1.astronaute}<p class="fort">Masse de l'astronaute : <ValeurAffichee valeur={jour1.astronaute} /></p>{/if}
      </div>

      {#if phase === "periode"}
        <button class="bouton-principal" disabled={occupe} onclick={diviserParTrois}>Diviser par trois</button>
      {:else if phase === "formule"}
        <Formule latex={"m = \\left(\\dfrac{T}{2\\pi}\\right)^{2} k"} bloc />
        <button class="bouton-principal" disabled={occupe} onclick={appliquerLaFormule}>Appliquer la formule</button>
      {:else if phase === "chaise"}
        <Choix reponses={REPONSES_DE_LA_CHAISE} choisie={reponse} bloque={juste} enColonne
               auChoisir={(r) => { reponse = r; }} />
        {#if reponse !== null}
          <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{COMMENTAIRES_DE_LA_CHAISE[reponse.id]}</p>
        {/if}
        {#if juste}
          <button class="bouton-principal" disabled={occupe} onclick={retirerLaChaise}>Retirer la chaise</button>
        {/if}
      {:else if phase === "astronaute"}
        <button class="bouton-principal" disabled={occupe || enMouvement} onclick={peserAuJour28}>
          {enMouvement ? "La chaise oscille…" : "Vingt-huit jours plus tard"}
        </button>
      {:else}
        <div class="releve">
          <p>Jour 28, trois allers-retours : <ValeurAffichee valeur={jour28.duree} /></p>
          <p class="fort">Masse de l'astronaute : <ValeurAffichee valeur={jour28.astronaute} /></p>
        </div>
        <p class="ecran-encadre">
          Quelques centièmes de seconde de moins sur le chronomètre, et
          <ValeurAffichee valeur={jour28.perte} avecSymbole={false} /> de moins sur l'astronaute. C'est pour voir cela,
          jour après jour, que la NASA a embarqué la chaise. Tu viens de faire le travail
          des calculateurs de Houston.
        </p>
        <button class="bouton-principal" onclick={() => auContinuer({ masseDeLAstronaute: jour1.astronaute })}>Continuer</button>
      {/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .appareil {
    margin: 6px 0;
    padding: 8px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  .chaise {
    display: block;
    width: 100%;
  }

  .chrono {
    margin: 4px 0 0 0;
    font-size: 26px;
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;   /* des chiffres de même largeur : l'affichage ne tremble pas */
  }

  .cadre      { fill: #9aa3b0; }
  .rail       { stroke: #6b5b4b; stroke-width: 3; }
  .ressort    { stroke: #55606e; stroke-width: 2.4; stroke-dasharray: 3 2; }
  .siege      { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .pied       { fill: #9aa3b0; }
  .astronaute { fill: #e6e9ee; stroke: #55606e; stroke-width: 1.4; }
  .corps      { fill: none; stroke: #55606e; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }

  .releve {
    align-self: stretch;
    font-size: 15px;
  }

  .releve p {
    margin: 0 0 4px 0;
  }

  .fort {
    font-weight: 700;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
