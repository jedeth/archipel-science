<!--
  ÉPISODE V5 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNE-ONDES.md, 6, V5 : « deux haut-parleurs et un micro que l'on déplace. »

  Le joueur découvre la salle. Le micro reste au MILIEU du rail : il ne se déplace pas
  encore (le pari porte justement sur ce qui arrivera quand on le déplacera). Le joueur
  allume le haut-parleur 1 seul, puis le 2 seul, puis les deux, et lit l'aiguille : 1, 1, 2.
  Au milieu, les deux sons font le même trajet, et s'ajoutent.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Salle from "./Salle.svelte";
  import Aiguille from "./Aiguille.svelte";
  import { ADMIS_DU_DISPOSITIF, niveauDuMicro, creerNiveau, creerCelerite, creerNote } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // Les trois réglages possibles : quels haut-parleurs jouent.
  const REGLAGES = [
    { id: "premier", texte: "Le 1 seul", actifs: [true, false] },
    { id: "second", texte: "Le 2 seul", actifs: [false, true] },
    { id: "deux", texte: "Les deux", actifs: [true, true] }
  ];
  let reglage = $state.raw(REGLAGES[0]);       // le réglage choisi
  // Les réglages déjà essayés (leurs noms). $state.raw : on remplace la liste entière.
  let essayes = $state.raw(["premier"]);
  let toutEssaye = $derived(REGLAGES.every((r) => essayes.includes(r.id)));

  // Le niveau lu au micro, qui reste au milieu du rail (place 0).
  let niveau = $derived(niveauDuMicro(0, reglage.actifs));

  function choisir(nouveau) {
    reglage = nouveau;
    if (!essayes.includes(nouveau.id)) { essayes = [...essayes, nouveau.id]; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Une salle, vue de dessus. Deux haut-parleurs, à 2 m l'un de l'autre, peuvent jouer la
    même note. À 4 m devant eux, un micro est posé au milieu d'un rail. Son aiguille donne
    le niveau du son.
    <strong>Allume le haut-parleur 1 seul, puis le 2 seul, puis les deux, et lis l'aiguille.</strong>
  </div>

  <Salle micro={0} actifs={reglage.actifs} />

  <div class="ecran-panneau">
    <div class="reglage">
      {#each REGLAGES as r (r.id)}
        <button class:actif={reglage.id === r.id} onclick={() => choisir(r)}>{r.texte}</button>
      {/each}
    </div>
    <Aiguille {niveau} />
    <!-- aria-live : un lecteur d'écran annonce la valeur quand elle change. -->
    <div class="valeurs" aria-live="polite"><ValeurAffichee valeur={creerNiveau(niveau)} /></div>

    {#if toutEssaye}
      <p class="ecran-encadre">
        Un haut-parleur seul : 1. Les deux : 2. Au milieu du rail, les deux sons font le
        même trajet : ils arrivent ensemble, et s'ajoutent.
      </p>
      <div class="valeurs">
        <ValeurAffichee valeur={creerNote()} />
        <ValeurAffichee valeur={creerCelerite()} />
      </div>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {:else}
      <p class="ecran-note">Essaie les trois réglages.</p>
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .reglage { align-self: stretch; display: flex; gap: 6px; }
  /* flex: 1 : les trois boutons se partagent la largeur. */
  .reglage button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 14px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
</style>
