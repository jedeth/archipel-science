<!--
  ÉPISODE 4 — LE DÉFI, « AU SIXIÈME DE LA PÉRIODE »
  =================================================
  CADRAGE.md : « position au sixième de la période. Le triangle est équilatéral, x = A/2.
  L'ombre déroulée dans le temps trace la sinusoïde. »

  TROIS PHASES :
    1. « prevoir »   : où sera la masse au bout du sixième d'un aller-retour ? Le joueur
                       place sa prévision sur la règle (un curseur, au millimètre) ;
    2. « verifier »  : il lâche ; l'application arrête l'image à T/6 ; on lit l'écart sur la
                       règle (valeur LUE) et on le compare à la prévision. Le triangle
                       équilatéral explique le résultat ;
    3. « deroule »   : le mur défile comme un papier sous un crayon : l'ombre trace une vague.

  La réponse la plus probable après l'épisode 1, « proportionnelle au temps » (un sixième
  de période, donc un tiers du trajet de 8 cm : 1,3 cm sous le repos), est montrée par sa
  conséquence : la masse a fait moins de chemin qu'on ne pensait, car elle part lentement.
-->
<script>
  import { onDestroy } from "svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Formule from "../../composants/Formule.svelte";
  import BancOmbre from "./BancOmbre.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    BONNE_VITESSE, PERIODE, AMPLITUDE, INSTANT_DU_DEFI, TOLERANCE_DU_DEFI, ecartDeLaMasse, creerEcartLu
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("prevoir");
  let prevision = $state(0);         // l'écart prévu, en cm sous la position de repos
  let ecartLu = $state.raw(null);    // l'écart lu sur la règle à T/6 (une valeur lue)

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  let juste = $derived(ecartLu !== null && Math.abs(prevision - ecartLu.nombre) <= TOLERANCE_DU_DEFI);
  // La prévision « proportionnelle au temps » : un tiers du trajet de 8 cm.
  let proportionnelle = $derived(Math.abs(prevision - (AMPLITUDE - (2 * AMPLITUDE) / 3)) <= 0.2);

  function lacher() {
    phase = "verifier";
    horloge.demarrer({
      jusqua: INSTANT_DU_DEFI,
      auBout: () => {
        // On lit l'écart sur la règle, au millimètre.
        ecartLu = creerEcartLu(Math.round(ecartDeLaMasse(INSTANT_DU_DEFI) * 10) / 10);
      }
    });
  }

  // La vague : la hauteur de l'ombre en fonction du temps, sur deux allers-retours.
  // Repère : 280 × 80 points ; le temps vers la droite, la hauteur vers le BAS comme sur la
  // règle (positif = sous la position de repos).
  const VAGUE = Array.from({ length: 121 }, (_, i) => {
    const t = (i / 120) * 2 * PERIODE;
    return (10 + (i / 120) * 270) + "," + (40 + ecartDeLaMasse(t) * 8);
  }).join(" ");
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "prevoir"}
      La masse va être lâchée à 4 cm sous sa position de repos. Un aller-retour dure un peu
      moins d'une seconde. Où sera-t-elle au bout du sixième de ce temps ? Place ta
      prévision sur la règle.
    {:else if phase === "verifier"}
      L'image s'arrête au sixième de l'aller-retour.
    {:else}
      On fait défiler le mur derrière l'ombre, comme un papier qui avance sous un crayon.
    {/if}
  </div>

  {#if phase !== "deroule"}
    <BancOmbre t={horloge.etat.temps} vitesse={BONNE_VITESSE} prevision={prevision} />
  {/if}

  <div class="ecran-panneau">
    {#if phase === "prevoir"}
      <label class="curseur">
        <span>ta prévision</span>
        <input type="range" min="-4" max="4" step="0.1" value={prevision}
               oninput={(e) => { prevision = Number(e.currentTarget.value); }} />
        <span class="valeur">{formaterNombre(Math.abs(prevision), 1)} cm {prevision > 0 ? "sous" : prevision < 0 ? "au-dessus de" : "à"} la position de repos</span>
      </label>
      <p class="ecran-note">Une aide : pendant ce temps, le plot fait un sixième de tour.</p>
      <button class="bouton-principal" onclick={lacher}>Lâcher</button>
    {:else if phase === "verifier"}
      {#if ecartLu !== null}
        <p class="mesure">
          Lu sur la règle : <ValeurAffichee valeur={ecartLu} avecSymbole={false} /> sous la position de repos.
          Ta prévision : {formaterNombre(Math.abs(prevision), 1)} cm {prevision > 0 ? "sous" : prevision < 0 ? "au-dessus de" : "à"} la position de repos.
        </p>
        <div class="ecran-encadre" class:detour={!juste}>
          {#if juste}
            <p>Bien prévu.</p>
          {:else if proportionnelle}
            <p>
              Tu as compté un tiers du trajet pour un sixième du temps. Mais la masse a fait
              moins de chemin : au départ, elle va lentement, puis de plus en plus vite.
            </p>
          {:else}
            <p>La masse n'est pas là où tu l'attendais. Regarde le disque.</p>
          {/if}
          <p>
            Le plot a fait un sixième de tour. L'axe, son point de départ (tout en bas) et le
            plot forment un triangle dont les trois côtés valent 4 cm : il est équilatéral.
            Sa hauteur tombe au milieu du côté vertical : l'ombre, et la masse, sont à la
            moitié de 4 cm, soit 2 cm.
          </p>
        </div>
        <button class="bouton-principal" onclick={() => { phase = "deroule"; }}>Dérouler l'ombre</button>
      {/if}
    {:else}
      <svg viewBox="0 0 290 82" class="vague" role="img" aria-label="Une vague régulière : la hauteur de l'ombre en fonction du temps, sur deux allers-retours">
        <line x1="10" y1="40" x2="284" y2="40" class="axe-v" />
        <polyline points={VAGUE} class="trace" />
        <circle cx={10 + 270 / 12} cy={40 + 2 * 8} r="3" class="marque" />
        <text x="284" y="36" class="t-axe">temps</text>
      </svg>
      <p class="ecran-encadre">
        L'ombre trace une vague régulière. C'est la courbe de l'écart de la masse dans le
        temps, celle de l'épisode 2 : la même vague, parce que c'est le même mouvement. Le
        point marque ton défi : au sixième de l'aller-retour, la moitié de 4 cm.
      </p>
      <p class="bonus">
        <strong>Pour aller plus loin :</strong> au douzième de l'aller-retour, le plot a fait
        un douzième de tour ; Pythagore, dans le demi-triangle équilatéral, donne un écart de
        <Formule latex={"A\\,\\dfrac{\\sqrt{3}}{2} \\approx 3{,}46\\,\\mathrm{cm}"} />.
      </p>
      <button class="bouton-principal" onclick={() => auContinuer({ ecartDuDefi: ecartLu })}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .curseur {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 4px 8px;
    width: 100%;
    font-size: 13px;
  }

  .curseur input {
    width: 100%;
    min-height: 40px;
  }

  .valeur {
    grid-column: 1 / 3;
    text-align: center;
    font-weight: 700;
  }

  .mesure {
    margin: 0;
    text-align: center;
    line-height: 2;
  }

  .ecran-encadre p {
    margin: 0 0 6px 0;
  }

  .vague {
    display: block;
    width: 100%;
  }

  .axe-v  { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .trace  { fill: none; stroke: #2b3440; stroke-width: 2; }
  .marque { fill: var(--repere); }
  .t-axe  { font-size: 7px; text-anchor: end; fill: var(--encre-douce); }

  .bonus {
    margin: 0;
    font-size: 14px;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
