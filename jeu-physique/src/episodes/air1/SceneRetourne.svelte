<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — SCÈNE 1, « LE PARI » ET « LE VERRE RETOURNÉ »
  ======================================================================================
  LIGNE-AIR.md, étape 1 : le joueur parie, retourne le verre, enlève la main. La carte tient.
  Puis il penche le verre avec une réglette : elle tient sur le côté, de travers, dans tous
  les sens. C'est l'observation qui compte pour la suite : ce qui retient la carte pousse
  vers le haut, de côté, de biais.

  LES PHASES, dans l'ordre :
    "pari"     : le verre est debout, la carte posée dessus ; trois réponses ;
    "retourne" : le verre tourne, la main tient la carte ;
    "tenu"     : le verre est tête en bas, la main est encore là ;
    "lache"    : la main est partie ; la réglette penche le verre.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Verre from "./Verre.svelte";
  import { REPONSES_DU_PARI, RELECTURE_DU_PARI, ADMIS_DU_VERRE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let angle = $state(0);              // 0 : debout ; 180 : tête en bas
  let vuSurLeCote = $state(false);    // le joueur a-t-il couché le verre au moins une fois ?

  // Le verre met une seconde et demie à se retourner.
  const DUREE_DU_RETOURNEMENT = 1.5;
  let demande = null;
  let depart = null;
  function image(maintenant) {
    if (depart === null) { depart = maintenant; }
    const part = Math.min(1, (maintenant - depart) / 1000 / DUREE_DU_RETOURNEMENT);
    // Un départ et une arrivée en douceur : la courbe « en S » va de 0 à 1.
    angle = 180 * (part * part * (3 - 2 * part));
    if (part < 1) {
      demande = requestAnimationFrame(image);
    } else {
      demande = null;
      phase = "tenu";
    }
  }
  function retourner() {
    phase = "retourne";
    depart = null;
    demande = requestAnimationFrame(image);
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  /**
   * Le joueur bouge la réglette.
   * Reçoit : le nouvel angle, en degrés (180 : tête en bas ; 90 ou 270 : couché).
   */
  function pencher(nouvelAngle) {
    angle = nouvelAngle;
    // « Sur le côté » : à moins de 10 degrés de l'horizontale, d'un côté ou de l'autre.
    if (Math.abs(nouvelAngle - 180) >= 80) { vuSurLeCote = true; }
  }

  // Ce que dirait quelqu'un qui regarde le dessin.
  let description = $derived(
    phase === "pari" ? "Un verre plein d'eau, debout, une carte postale posée dessus"
      : phase === "lache" ? "Le verre plein d'eau est retourné ; la carte reste collée à son ouverture, sans main pour la tenir"
        : "Une main tient la carte contre le verre plein d'eau, qui se retourne"
  );
</script>

<div class="ecran">
  <!-- La consigne garde la même hauteur : le dessin ne saute pas quand le texte raccourcit. -->
  <div class="ecran-consigne haute">
    {#if phase === "pari"}
      Le verre est plein à ras bord, la carte posée dessus. On va le retourner, puis enlever la
      main. Ton pari ?
    {:else if phase !== "lache"}
      La main tient la carte pendant que le verre tourne.
    {:else if !vuSurLeCote}
      Pas une goutte. Penche maintenant le verre avec la réglette : couche-le sur le côté.
    {:else}
      Tête en bas, couché, de travers : la carte tient dans tous les sens.
    {/if}
  </div>

  <Verre {description} {angle} main={phase === "retourne" || phase === "tenu"} />

  {#if phase === "lache"}
    <label class="curseur">
      <span>pencher</span>
      <input type="range" min="60" max="300" step="1" value={angle} aria-label="Pencher le verre"
             oninput={(e) => pencher(Number(e.currentTarget.value))} />
    </label>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}<button class="bouton-principal" onclick={retourner}>Retourner le verre</button>{/if}
    {:else if phase === "tenu"}
      <button class="bouton-principal" onclick={() => { phase = "lache"; }}>Enlever la main</button>
    {:else if phase === "lache"}
      <p class="ecran-encadre">{RELECTURE_DU_PARI[pari.id]}</p>
      {#if vuSurLeCote}
        <p class="ecran-note">Ce qui retient la carte pousse donc vers le haut, mais aussi de côté et de biais.</p>
        <Admis phrases={ADMIS_DU_VERRE} />
        <button class="bouton-principal" onclick={() => auContinuer({ pari })}>Qui pousse la carte ?</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  /* Trois lignes de texte sur un téléphone : la place de la consigne la plus longue. */
  .haute { min-height: calc(4.2em + 22px); }
  .curseur { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 8px; margin: 0 4px; font-size: 13px; }
  .curseur input { width: 100%; min-height: 40px; }
</style>
