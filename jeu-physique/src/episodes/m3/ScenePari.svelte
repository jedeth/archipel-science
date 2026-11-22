<!--
  ÉPISODE M3 — ÉTAPE « PARI »
  ===========================
  LIGNE-MESURE.md, 5.1, étape 4 : « on place des points sur un cercle et on les relie tous ;
  on compte les régions. 1 point : 1 région ; 2 : 2 ; 3 : 4 ; 4 : 8 ; 5 : 16. Avec 6 points,
  combien ? »

  Le joueur place lui-même les points, de 2 à 5, en touchant l'anneau bleu. À chaque point,
  l'application colorie les régions et les compte POUR LUI (c'est dit). Le tableau se
  remplit : 1, 2, 4, 8, 16. Puis le pari : avec un sixième point ?

  Aucune réponse n'est jugée ici : c'est le comptage de la scène suivante qui répondra.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cercle from "./Cercle.svelte";
  import { toutesLesRegions } from "../../lib/regions.js";
  import { DISQUE, NOMBRE_DE_POINTS, cordesPour, REPONSES_DU_PARI, creerRegions } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  // Combien de points sont placés avant le pari : tous sauf le dernier.
  const POINTS_AVANT_LE_PARI = NOMBRE_DE_POINTS - 1;

  // ---- Où en est le joueur -------------------------------------------------------------------
  let nombre = $state(1);           // combien de points sont placés ; un seul au départ
  let pari = $state(null);

  // Les régions du disque pour les points placés : toutes coloriées par l'application.
  let regions = $derived(toutesLesRegions(cordesPour(nombre), DISQUE));
  let complet = $derived(nombre >= POINTS_AVANT_LE_PARI);

  // Le relevé : pour chaque nombre de points déjà essayé, le nombre de régions, avec son origine.
  // $state.raw : on remplace la liste entière à chaque ajout.
  let releve = $state.raw([creerRegions(1, 1, false)]);

  // Le joueur place un point de plus : l'application compte les régions et les note.
  function placer() {
    nombre = nombre + 1;
    const compte = toutesLesRegions(cordesPour(nombre), DISQUE).length;
    releve = [...releve, creerRegions(nombre, compte, false)];
  }
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    {#if !complet}
      Un point sur un cercle : le disque fait une seule région.
      <strong>Touche l'anneau bleu pour placer un point de plus.</strong> Il sera relié à
      tous les autres, et l'application comptera les régions pour toi.
    {:else}
      1, 2, 4, 8, 16.
      <strong>Avec un sixième point, relié à tous les autres, combien de régions ?</strong>
    {/if}
  </div>

  <Cercle {nombre} aPlacer={!complet} auPlacer={placer} coloriees={regions} />

  <div class="ecran-panneau">
    <!-- Le tableau : une colonne par nombre de points, de 1 à 6. -->
    <div class="tableau" aria-live="polite">
      <span class="tete">points</span>
      {#each { length: NOMBRE_DE_POINTS } as _, colonne (colonne)}
        <span class="case" class:en-cours={colonne + 1 === nombre}>{colonne + 1}</span>
      {/each}
      <span class="tete">régions</span>
      {#each { length: NOMBRE_DE_POINTS } as _, colonne (colonne)}
        <!-- Une case reçoit sa valeur une fois le point placé ; la dernière porte le pari. -->
        {#if colonne < releve.length}
          <ValeurAffichee valeur={releve[colonne]} avecSymbole={false} />
        {:else if colonne === NOMBRE_DE_POINTS - 1}
          <span class="case pari">{pari === null ? "?" : pari.texte + " ?"}</span>
        {:else}
          <span class="case vide">·</span>
        {/if}
      {/each}
    </div>

    {#if !complet}
      <!-- Une issue de secours, si le toucher de l'anneau ne passe pas. -->
      <button class="bouton-secondaire" onclick={placer}>Placer un point de plus</button>
    {:else}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse; }} />
      {#if pari !== null}
        <p class="ecran-encadre" aria-live="polite">Ton pari est noté : {pari.texte} régions. Cette fois, c'est toi qui comptes.</p>
        <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Placer le sixième point</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  /* Le tableau : une grille de sept colonnes. La première porte les titres des deux rangées. */
  .tableau { display: grid; grid-template-columns: auto repeat(6, 1fr); gap: 6px 4px; align-items: center; justify-items: center; align-self: stretch; }
  .tete { justify-self: start; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .case { font-size: 16px; font-weight: 700; }
  .case.en-cours { color: var(--action); }
  .case.vide { color: #b9b3a3; }
  .case.pari { color: var(--action); white-space: nowrap; }
</style>
