<!--
  ÉPISODE M5 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNE-MESURE.md, 7.1, étape 8 : « la hauteur d'un arbre à 20 m, vu sous 35° : 14,0 m. Chez
  soi : un rapporteur, une paille scotchée, un fil à plomb. Une erreur d'un degré sur l'angle
  change la hauteur de 0,53 m. » Et 7.4 : « L'œil n'est pas au sol : il faut ajouter sa
  propre hauteur d'yeux, ce que le joueur oublie souvent (conséquence montrée : l'arbre
  dessiné flotte au-dessus du sol). »

  La scène a trois temps :
    1. "viser"    : un arbre à 20 m. Le joueur lève sa ligne de visée, degré par degré,
       jusqu'à ce qu'elle passe par la cime : 35° ;
    2. "calcul"   : Giac calcule la hauteur. L'application dessine alors, en pointillés, un
       arbre de cette hauteur posé sur le sol : il est trop court. C'EST LA CONSÉQUENCE
       MONTRÉE : la visée part des yeux, pas du sol. On ajoute la hauteur des yeux ;
    3. "chez soi" : le joueur tape ses propres mesures, ou prend un exemple.

  Le téléphone tenu comme un viseur (décision 12 du scénario) n'est pas fait : il faudrait
  lire les capteurs de l'appareil.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { tangente } from "../../lib/cordes.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    ARBRE, VISEE_MIN, VISEE_MAX, VISEE_DE_DEPART, VISEE_JUSTE, QUESTION_DES_YEUX, ADMIS_DU_DEFI, EXEMPLE_CHEZ_SOI, ECART_POUR_UN_DEGRE,
    creerDistanceDeLArbre, creerAngleDeVisee, creerHauteurDesYeux, creerHauteurVisee, creerHauteurEntiere
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  let phase = $state("viser");               // "viser", "calcul" ou "chez soi"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- Le dessin : un mètre vaut 12 unités ; le sol est à la hauteur 218 --------------------
  const METRE = 12;
  const SOL = 218;
  const PIED = 40;                                           // où se tient le joueur
  const ARBRE_X = PIED + ARBRE.distance * METRE;             // où est l'arbre : 280
  const OEIL = { x: PIED, y: SOL - ARBRE.yeux * METRE };     // les yeux du joueur
  const CIME = SOL - (ARBRE.yeux + ARBRE.cime) * METRE;      // la hauteur de la cime dans le dessin

  // ---- "viser" -------------------------------------------------------------------------------
  let visee = $state(VISEE_DE_DEPART);       // l'angle de visée, en degrés
  let vise = $derived(visee === VISEE_JUSTE);
  // Le bout de la ligne de visée : on la prolonge de 300 unités, le dessin la coupe à son cadre.
  let boutDeLaVisee = $derived({
    x: OEIL.x + 300 * Math.cos((visee * Math.PI) / 180),
    y: OEIL.y - 300 * Math.sin((visee * Math.PI) / 180)
  });
  // La hauteur où la ligne de visée croise l'arbre, dans le dessin.
  let croisement = $derived(OEIL.y - ARBRE.distance * METRE * tangente(visee));

  function regler(degres) {
    visee = Math.min(VISEE_MAX, Math.max(VISEE_MIN, Math.round(degres)));
  }

  // ---- "calcul" ------------------------------------------------------------------------------
  const distance = creerDistanceDeLArbre(ARBRE.distance);
  const yeux = creerHauteurDesYeux(ARBRE.yeux);
  let angleVise = $derived(creerAngleDeVisee(visee));
  let hauteur = $state.raw(null);            // la hauteur au-dessus des yeux, calculée par Giac
  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DES_YEUX.bonne);
  let entiere = $derived(hauteur !== null && juste ? creerHauteurEntiere(hauteur, yeux) : null);

  // Demande à Giac distance × tan(angle). Giac compte les angles en radians : on convertit.
  // « async » : la fonction attend la réponse de Giac sans bloquer l'écran.
  async function demander(metres, degres) {
    const nombre = Number(await demanderAGiac("evalf(" + metres + "*tan(" + degres + "*pi/180))"));
    if (Number.isNaN(nombre)) { throw new Error("réponse illisible"); }
    return nombre;
  }

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      hauteur = creerHauteurVisee(await demander(ARBRE.distance, visee), distance, angleVise);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // ---- "chez soi" ----------------------------------------------------------------------------
  // Ce que le joueur a tapé dans les trois cases, tel quel.
  let saisies = $state({ distance: "", angle: "", yeux: "" });
  let chezSoi = $state.raw(null);            // les valeurs de sa mesure : { distance, angle, yeux, visee, entiere }

  // Lit un nombre tapé par le joueur : « 1,6 » ou « 1.6 ». Rend un nombre, ou null si illisible.
  function lire(saisie, max) {
    const nombre = Number(String(saisie).trim().replace(",", "."));
    return Number.isFinite(nombre) && nombre > 0 && nombre < max ? nombre : null;
  }

  // Fait le calcul pour des mesures données. « tapees » : true si elles viennent du joueur.
  async function mesurer(metres, degres, hauteurDesYeux, tapees) {
    occupe = true;
    erreur = "";
    try {
      const d = creerDistanceDeLArbre(metres, tapees);
      const a = creerAngleDeVisee(degres, tapees);
      const y = creerHauteurDesYeux(hauteurDesYeux, tapees);
      const h = creerHauteurVisee(await demander(metres, degres), d, a);
      chezSoi = { distance: d, angle: a, yeux: y, visee: h, entiere: creerHauteurEntiere(h, y) };
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  function calculerMesMesures() {
    const metres = lire(saisies.distance, 1000);
    const degres = lire(saisies.angle, 85);
    const hauteurDesYeux = lire(saisies.yeux, 3);
    if (metres === null || degres === null || hauteurDesYeux === null) {
      erreur = "Écris une distance en mètres, un angle en degrés (moins de 85) et la hauteur de tes yeux en mètres : par exemple 30 ; 40 et 1,6.";
      return;
    }
    mesurer(metres, degres, hauteurDesYeux, true);
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "viser"}
      Un arbre, à 20 m de toi. Ta ligne de visée part de tes yeux.
      <strong>Lève-la, degré par degré, jusqu'à ce qu'elle passe par la cime de l'arbre.</strong>
    {:else if phase === "calcul"}
      Tu connais la distance, 20 m, et l'angle, {visee}°.
      <strong>Fais calculer la hauteur, puis compare-la à l'arbre.</strong>
    {:else}
      Chez toi : un rapporteur, une paille scotchée le long de son bord droit, et un fil lesté
      d'une gomme, noué à son centre.
      <strong>Vise le haut d'un arbre ou d'un immeuble à travers la paille, et lis l'angle.</strong>
    {/if}
  </div>

  {#if phase !== "chez soi"}
    <svg viewBox="0 0 340 240" class="dessin" role="img"
         aria-label="Un arbre à 20 mètres. Une ligne de visée part des yeux du joueur et monte de {visee} degrés.">
      <rect x="0" y={SOL} width="340" height={240 - SOL} class="herbe" />
      <line x1="0" y1={SOL} x2="340" y2={SOL} class="sol" />
      <!-- L'arbre : un tronc, un feuillage, une petite croix sur sa cime. -->
      <line x1={ARBRE_X} y1={SOL} x2={ARBRE_X} y2={CIME + 56} class="tronc" />
      <ellipse cx={ARBRE_X} cy={CIME + 52} rx="34" ry="52" class="feuillage" />
      <line x1={ARBRE_X - 6} y1={CIME} x2={ARBRE_X + 6} y2={CIME} class="cime" />
      <!-- La distance, sous le sol. -->
      <line x1={PIED} y1={SOL + 10} x2={ARBRE_X} y2={SOL + 10} class="cote" />
      <text x={(PIED + ARBRE_X) / 2} y={SOL + 20} class="texte-de-cote">20 m</text>

      <!-- Le joueur : un trait et une tête. -->
      <line x1={PIED} y1={SOL} x2={PIED} y2={OEIL.y + 3} class="personne" />
      <circle cx={PIED} cy={OEIL.y} r="4" class="tete" />
      <!-- L'horizontale des yeux, en pointillés, puis la ligne de visée. -->
      <line x1={OEIL.x} y1={OEIL.y} x2={ARBRE_X} y2={OEIL.y} class="horizontale" />
      <line x1={OEIL.x} y1={OEIL.y} x2={boutDeLaVisee.x} y2={boutDeLaVisee.y} class="visee" class:juste={vise} />

      {#if phase === "calcul" && hauteur !== null}
        <!-- L'arbre calculé, en pointillés : posé sur le sol si on a oublié les yeux,
             posé à la hauteur des yeux une fois l'oubli réparé. -->
        {@const depart = juste ? OEIL.y : SOL}
        <line x1={ARBRE_X + 44} y1={depart} x2={ARBRE_X + 44} y2={depart - hauteur.nombre * METRE} class="calcule" />
        <line x1={ARBRE_X + 38} y1={depart - hauteur.nombre * METRE} x2={ARBRE_X + 50} y2={depart - hauteur.nombre * METRE} class="calcule" />
        <line x1={ARBRE_X + 38} y1={depart} x2={ARBRE_X + 50} y2={depart} class="calcule" />
        <!-- Un trait fin relie la cime au haut de l'arbre calculé, pour comparer. -->
        <line x1={ARBRE_X} y1={CIME} x2={ARBRE_X + 52} y2={CIME} class="repere" />
      {/if}
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "viser"}
      <!-- Le curseur du navigateur, puis deux boutons pour un réglage au degré. -->
      <label class="curseur">
        <span>Angle de visée</span>
        <input type="range" min={VISEE_MIN} max={VISEE_MAX} step="1" value={visee} oninput={(evenement) => regler(Number(evenement.target.value))} />
      </label>
      <div class="boutons">
        <button class="bouton-secondaire" disabled={visee <= VISEE_MIN} onclick={() => regler(visee - 1)}>Baisser de 1°</button>
        <button class="bouton-secondaire" disabled={visee >= VISEE_MAX} onclick={() => regler(visee + 1)}>Lever de 1°</button>
      </div>
      <div class="valeurs"><ValeurAffichee valeur={distance} /><ValeurAffichee valeur={angleVise} /></div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if vise}Ta ligne de visée passe par la cime.
        {:else if croisement > CIME}Ta ligne de visée passe sous la cime : lève-la.
        {:else}Ta ligne de visée passe au-dessus de la cime : baisse-la.{/if}
      </p>
      {#if vise}
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-principal" onclick={() => { phase = "calcul"; }}>Calculer la hauteur</button>
      {/if}

    {:else if phase === "calcul"}
      <Formule latex={"h = d \\times \\tan(\\alpha)"} bloc />
      <div class="valeurs"><ValeurAffichee valeur={distance} /><ValeurAffichee valeur={angleVise} /></div>
      {#if hauteur === null}
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec Giac</button>
      {:else}
        <div class="valeurs"><ValeurAffichee valeur={hauteur} grande /></div>
        <p class="demande">{QUESTION_DES_YEUX.demande}</p>
        <Choix reponses={QUESTION_DES_YEUX.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
        {#if reponse !== null}
          <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
        {/if}
        {#if entiere !== null}
          <div class="valeurs"><ValeurAffichee valeur={yeux} /><ValeurAffichee valeur={entiere} grande /></div>
          <p class="ecran-encadre">
            L'arbre mesure {formaterNombre(entiere.nombre, 2)} m. Et si tu avais lu {VISEE_JUSTE + 1}° au lieu de
            {VISEE_JUSTE}° ? Tu aurais trouvé {formaterNombre(ECART_POUR_UN_DEGRE, 2)} m de plus. Un degré
            d'erreur, un demi-mètre : l'angle doit être lu avec soin.
          </p>
          <button class="bouton-principal" onclick={() => { phase = "chez soi"; erreur = ""; }}>Et chez toi ?</button>
        {/if}
      {/if}

    {:else}
      <ol class="etapes">
        <li>Mesure au sol ta distance jusqu'au pied de ce que tu vises.</li>
        <li>Vise le haut à travers la paille. Le fil pend tout droit : lis l'angle entre le fil et la marque 90° du rapporteur.</li>
        <li>Mesure la hauteur de tes yeux.</li>
      </ol>
      {#if chezSoi === null}
        <div class="mesures">
          <label>Distance (m)<input type="text" inputmode="decimal" bind:value={saisies.distance} /></label>
          <label>Angle (°)<input type="text" inputmode="decimal" bind:value={saisies.angle} /></label>
          <label>Yeux (m)<input type="text" inputmode="decimal" bind:value={saisies.yeux} /></label>
        </div>
        <button class="bouton-principal" disabled={occupe} onclick={calculerMesMesures}>Calculer la hauteur avec Giac</button>
        <button class="bouton-secondaire" disabled={occupe} onclick={() => mesurer(EXEMPLE_CHEZ_SOI.distance, EXEMPLE_CHEZ_SOI.angle, EXEMPLE_CHEZ_SOI.yeux, false)}>Rien à viser aujourd'hui : prendre un exemple</button>
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={chezSoi.distance} /><ValeurAffichee valeur={chezSoi.angle} /><ValeurAffichee valeur={chezSoi.yeux} />
        </div>
        <div class="valeurs resultat"><ValeurAffichee valeur={chezSoi.visee} /><ValeurAffichee valeur={chezSoi.entiere} grande /></div>
        <p class="ecran-encadre" aria-live="polite">
          {formaterNombre(chezSoi.entiere.nombre, 2)} m : la hauteur au-dessus de tes yeux, plus la hauteur de tes
          yeux. Avec un rapporteur d'écolier, l'angle se lit à un ou deux degrés près : garde
          un seul chiffre après la virgule, pas plus.
        </p>
        <button class="bouton-secondaire" onclick={() => { chezSoi = null; }}>Refaire avec d'autres mesures</button>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    {/if}

    {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #eef5fb; border-radius: 12px; }
  .herbe { fill: #dfe9c9; }
  .sol { stroke: #6b7f3a; stroke-width: 2; }
  .tronc { stroke: #7a5230; stroke-width: 6; stroke-linecap: round; }
  .feuillage { fill: #5d9b4a; fill-opacity: 0.85; }
  .cime { stroke: var(--repere); stroke-width: 2.5; }
  .cote { stroke: var(--encre-douce); stroke-width: 1.2; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .texte-de-cote { font-size: 10px; fill: var(--encre-douce); text-anchor: middle; }
  .personne { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .tete { fill: var(--encre); }
  .horizontale { stroke: var(--encre-douce); stroke-width: 1.2; stroke-dasharray: 4 4; }
  .visee { stroke: #e65100; stroke-width: 2.5; }
  .visee.juste { stroke: var(--lue); stroke-width: 3; }
  .calcule { stroke: var(--calculee); stroke-width: 2.5; stroke-dasharray: 5 4; }
  .repere { stroke: var(--repere); stroke-width: 1.2; }

  .curseur { display: flex; flex-direction: column; gap: 6px; align-self: stretch; font-size: 14px; font-weight: 700; }
  .curseur input { width: 100%; height: 34px; }
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve sa place. */
  .constat { min-height: 1.5em; }
  .demande { margin: 0; font-weight: 700; }
  .etapes { margin: 0; padding-left: 22px; font-size: 15px; }
  .etapes li { margin-bottom: 6px; }
  /* Les trois cases de saisie, côte à côte. */
  .mesures { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; align-self: stretch; }
  .mesures label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 700; }
  .mesures input { width: 100%; min-height: 44px; padding: 6px 8px; border: 2px solid var(--trait); border-radius: 10px; font-size: 17px; box-sizing: border-box; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
