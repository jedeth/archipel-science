<!--
  ÉPISODE V3 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNE-ONDES.md, 6, V3 : « une corde d'un mètre, qui pèse un gramme, tendue par un poids.
  On la pince. »

  Le joueur découvre la corde et son compteur : le nombre d'allers-retours par seconde,
  mesuré pour lui. Il pince doucement, puis fort : la corde bat plus haut, mais au même
  rythme. C'est l'isochronisme de l'épisode 2, retrouvé sur une corde.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import CordePincee from "./CordePincee.svelte";
  import {
    TENSION, LONGUEUR, PINCEMENT_DOUX, PINCEMENT_FORT, ADMIS_DU_DISPOSITIF,
    frequenceDeLaCorde, creerLongueur, creerMasseParMetre, creerTension, creerFrequence
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let corde = $state(null);              // le composant CordePincee, rempli par bind:this
  let vibre = $state(false);             // la corde est-elle en train de vibrer ?
  // Les façons de pincer déjà essayées : "doux", "fort". $state.raw : on remplace la liste entière.
  let essayees = $state.raw([]);
  let derniere = $state(null);           // la dernière façon de pincer, ou null
  let lesDeux = $derived(essayees.includes("doux") && essayees.includes("fort"));

  // Les valeurs du montage (admises), et la cadence mesurée (lue).
  const longueur = creerLongueur();
  const masseParMetre = creerMasseParMetre();
  const tension = creerTension();
  const frequence = creerFrequence(frequenceDeLaCorde(TENSION, LONGUEUR));

  function pincer(facon) {
    vibre = true;
    derniere = facon;
    corde.pincer(facon === "doux" ? PINCEMENT_DOUX : PINCEMENT_FORT);
  }

  function finDuPincement() {
    vibre = false;
    if (!essayees.includes(derniere)) { essayees = [...essayees, derniere]; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Une corde d'un mètre, fixée à gauche. À droite, elle passe sur une poulie et porte un
    poids de 10 N. Un compteur mesure pour toi combien d'allers-retours elle fait par seconde.
    <strong>Pince-la doucement, puis fort, et compare les deux rythmes.</strong>
  </div>

  <CordePincee bind:this={corde} tension={TENSION} auBout={finDuPincement} />

  <div class="ecran-panneau">
    <div class="boutons">
      <button class="bouton-principal" onclick={() => pincer("doux")} disabled={vibre}>Pincer doucement</button>
      <button class="bouton-principal" onclick={() => pincer("fort")} disabled={vibre}>Pincer fort</button>
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if derniere === null}
        Le compteur attend que la corde vibre.
      {:else}
        Pincée {derniere === "doux" ? "doucement" : "fort"}, la corde fait :
      {/if}
    </p>
    {#if derniere !== null}
      <div class="valeurs"><ValeurAffichee valeur={frequence} grande /></div>
    {/if}
    {#if lesDeux}
      <p class="ecran-encadre">
        Pincée fort, la corde s'écarte davantage, mais elle garde le même rythme : 50
        allers-retours par seconde. C'est la surprise de l'épisode 2, retrouvée ici : le
        rythme ne dépend pas de l'ampleur. La note non plus.
      </p>
      <div class="valeurs">
        <ValeurAffichee valeur={longueur} />
        <ValeurAffichee valeur={masseParMetre} />
        <ValeurAffichee valeur={tension} />
      </div>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .constat { min-height: 1.5em; }
</style>
