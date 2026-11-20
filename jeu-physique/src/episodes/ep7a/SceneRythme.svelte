<!--
  ÉPISODE 7a — SCÈNE 2, « POUSSER AU BON RYTHME »
  ===============================================
  EPISODES-6-7.md, 7.1, étape 5 :
    1. « pousser » : « Tu es la lumière. » Une molette règle la longueur d'onde, donc le rythme
                     des poussées. La molécule vibre à peine, sauf à un rythme : alors
                     l'étirement grandit de poussée en poussée ;
    2. « lecture » : relâcher sur le maximum : un point se pose au fond du creux, 3,465 µm, lu
                     sur l'échelle ; Giac calcule f = c / λ ;
    3. « duree »   : T = 1 / f (le « produit » est montré par sa conséquence) ;
    4. « relu »    : le pari relu.
  Ralenti de cent mille milliards de fois (10¹⁴) : à 3,465 µm, la molécule fait 0,87
  aller-retour par seconde à l'écran.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Molecule from "./Molecule.svelte";
  import Spectre from "./Spectre.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { amplitudeRelative, LAMBDA_HCL, VITESSE_DE_LA_LUMIERE } from "../../lib/liaison.js";
  import {
    MOLETTE_MIN, MOLETTE_MAX, MOLETTE_PAS, MOLETTE_DEPART, TOLERANCE, DUREES, RELECTURE_DU_PARI,
    ADMIS_DU_RYTHME, creerLongueurDOnde, creerFrequence, creerPeriode
  } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  let phase = $state("pousser");
  let lambda = $state(MOLETTE_DEPART);
  let amplitude = $state(0);            // de 0 à 1 : elle suit la cible, de poussée en poussée
  let phaseDuDessin = $state(0);       // l'angle de l'oscillation, accumulé image après image
  let tropLoin = $state(false);
  let lue = $state.raw(null);
  let frequence = $state.raw(null);
  let periode = $state.raw(null);
  let duree = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  const CREUX = [{ lambda0: LAMBDA_HCL, profondeur: 0.9 }];
  // Le rythme des poussées à l'écran : 0,87 par seconde à 3,465 µm (ralenti de 10¹⁴).
  let rythme = $derived((VITESSE_DE_LA_LUMIERE / (lambda * 1e-6)) / 1e14);
  let cible = $derived(amplitudeRelative(lambda));
  // L'étirement dessiné : jusqu'à 20 points au plus fort ; à peine 1 point loin du creux.
  let etirement = $derived(phase === "pousser" || phase === "lecture" ? 20 * amplitude * Math.sin(phaseDuDessin) : 0);

  // ---- Le temps qui avance : l'amplitude rejoint sa cible peu à peu (poussée après poussée).
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) {
      const dt = Math.min(0.1, (maintenant - precedent) / 1000);
      // La phase s'accumule : tourner la molette change la vitesse du dessin, sans le faire sauter.
      phaseDuDessin = phaseDuDessin + 2 * Math.PI * rythme * dt;
      amplitude = amplitude + (cible - amplitude) * Math.min(1, dt * 0.9);
    }
    precedent = maintenant;
    // Plus rien ne bouge après la lecture : la boucle s'arrête.
    demande = phase === "pousser" || phase === "lecture" ? requestAnimationFrame(image) : null;
  }
  demande = requestAnimationFrame(image);
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  let force = $derived(cible > 0.95 ? "très forte" : cible > 0.6 ? "forte" : cible > 0.15 ? "moyenne" : "faible");

  async function noter() {
    if (Math.abs(lambda - LAMBDA_HCL) > TOLERANCE) { tropLoin = true; return; }
    tropLoin = false;
    lambda = LAMBDA_HCL;
    lue = creerLongueurDOnde();
    phase = "lecture";
  }

  async function calculerFrequence() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("2.998e8_(m/s)/(" + lue.nombre + "e-6_m)", "Hz");
      frequence = creerFrequence(r.nombre, lue);
      phase = "duree";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  async function choisirDuree(d) {
    duree = d;
    if (!d.bonne) { return; }
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("1/(" + frequence.nombre.toExponential(5) + "_Hz)", "s");
      periode = creerPeriode(r.nombre, frequence);
      phase = "relu";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; duree = null; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pousser"}
      Tu es la lumière. Pousse la molécule en rythme : tourne la molette. Chaque longueur
      d'onde pousse à son rythme. Cherche celui où la molécule vibre le plus.
    {:else if phase === "lecture"}
      La lumière est absorbée quand elle pousse au rythme de la liaison. Combien de poussées
      par seconde ?
    {:else if phase === "duree"}
      Combien dure un aller-retour de la liaison ?
    {:else}
      Et ton pari ?
    {/if}
  </div>

  <Molecule {etirement} lumiere={phase === "pousser" || phase === "lecture" ? { phase: phaseDuDessin / 2 } : null} />
  <Spectre creux={CREUX} marque={phase === "pousser" ? lambda : null} point={lue !== null ? lue.nombre : null} />

  <div class="ecran-panneau">
    {#if phase === "pousser"}
      <label class="molette">
        <span>rythme</span>
        <input type="range" min={MOLETTE_MIN} max={MOLETTE_MAX} step={MOLETTE_PAS} value={lambda}
               aria-label="Longueur d'onde de la lumière, en micromètres"
               oninput={(e) => { lambda = Number(e.currentTarget.value); tropLoin = false; }} />
        <span class="valeur">{formaterNombre(lambda, 2)} µm</span>
      </label>
      <p class="ecran-note">Vibration de la molécule : {force}.</p>
      <button class="bouton-principal" onclick={noter}>Noter ce rythme</button>
      {#if tropLoin}
        <p class="ecran-encadre detour">À ce rythme, la molécule vibre peu, et la lumière passe. Cherche le rythme où elle vibre le plus : la vibration grandit poussée après poussée, laisse-lui le temps.</p>
      {/if}
    {:else if phase === "lecture"}
      <p class="mesure">Au fond du creux : <ValeurAffichee valeur={lue} avecSymbole={false} /></p>
      <button class="bouton-principal" disabled={occupe} onclick={calculerFrequence}>Calculer f = c / λ</button>
    {:else if phase === "duree"}
      <p class="mesure">Poussées par seconde : <ValeurAffichee valeur={frequence} avecSymbole={false} /></p>
      <p class="ecran-note">Quatre-vingt-six mille milliards de poussées, en une seule seconde.</p>
      <div class="formules">
        {#each DUREES as d (d.id)}
          <button class="bouton-secondaire" disabled={occupe || periode !== null} onclick={() => choisirDuree(d)}>{d.texte}</button>
        {/each}
      </div>
      {#if duree !== null && !duree.bonne}<p class="ecran-encadre detour">{duree.commentaire}</p>{/if}
    {:else}
      <p class="mesure">
        Un aller-retour : <ValeurAffichee valeur={periode} avecSymbole={false} /><br />
        soit environ 11,6 femtosecondes.
      </p>
      {#if carnet.pari}
        <p class="ecran-encadre">{RELECTURE_DU_PARI[carnet.pari.id]}</p>
      {/if}
      <Admis phrases={ADMIS_DU_RYTHME} />
      <button class="bouton-principal" onclick={() => auContinuer({ frequence, periode })}>Qui bouge ?</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .molette { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; width: 100%; font-size: 13px; }
  .molette input { width: 100%; min-height: 40px; }
  .valeur { min-width: 58px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
  .formules { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
