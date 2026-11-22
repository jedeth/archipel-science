<!--
  ÉPISODE V6 — ÉTAPE 1 : « ACCROCHE » (premier temps de l'enquête)
  ================================================================
  LIGNE-ONDES.md, 6, V6 : « pour Newton, la lumière est faite de grains ; pour Huygens, c'est
  une onde. Le joueur sait désormais ce que ferait une onde. »

  Le joueur regarde les deux PRÉVISIONS, pour un même montage (une lampe, deux fentes, un
  écran) : celle des grains, celle de l'onde. Puis il parie sur ce que montrera la vraie
  expérience. Le pari n'est pas jugé ici : l'étape de Young le rappellera.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Prevision from "./Prevision.svelte";
  import { REPONSES_DU_PARI, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let idee = $state("grains");           // l'idée dont on regarde la prévision : "grains" ou "onde"
  // Les idées déjà regardées. $state.raw : on remplace la liste entière.
  let vues = $state.raw(["grains"]);
  let lesDeuxVues = $derived(vues.includes("grains") && vues.includes("onde"));
  let pari = $state(null);               // le pari du joueur, ou null

  function regarder(nouvelle) {
    idee = nouvelle;
    if (!vues.includes(nouvelle)) { vues = [...vues, nouvelle]; }
  }
</script>

<div class="ecran accroche">
  <p class="date">Grains ou onde ?</p>
  <p>
    Sur l'eau, sur une corde, dans l'air : tu sais maintenant ce que fait une onde. Et la
    lumière, qu'est-elle ?
  </p>
  <p>
    Depuis plus d'un siècle, deux idées s'affrontent. Pour Isaac Newton, la lumière est une
    pluie de grains minuscules, lancés en ligne droite. Pour Christiaan Huygens, c'est une
    onde. Presque tous les savants suivent Newton.
  </p>

  <Prevision {idee} />

  <div class="ecran-panneau">
    <!-- Les deux idées. « class:actif » marque le bouton choisi. -->
    <div class="reglage">
      <button class:actif={idee === "grains"} onclick={() => regarder("grains")}>Si ce sont des grains</button>
      <button class:actif={idee === "onde"} onclick={() => regarder("onde")}>Si c'est une onde</button>
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if idee === "grains"}
        Chaque grain passe par une fente ou par l'autre, puis file tout droit : deux bandes brillantes.
      {:else}
        Une onde sort de chaque fente, comme des deux pointes de la cuve : des bandes brillantes et noires tour à tour.
      {/if}
    </p>

    {#if lesDeuxVues}
      <p class="question">On fait l'expérience pour de bon : une lumière rouge, deux fentes très fines. Que verra-t-on sur l'écran ?</p>
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
      {#if pari !== null}
        <p class="ecran-encadre" aria-live="polite">
          Ton pari est noté. L'expérience départagera Newton et Huygens.
        </p>
        <Admis phrases={ADMIS_DE_L_ACCROCHE} />
        <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Continuer</button>
      {/if}
    {:else}
      <p class="ecran-note">Regarde les deux prévisions.</p>
    {/if}
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { margin: 0; font-weight: 600; }
  .constat { min-height: 3em; text-align: center; }
  .reglage { align-self: stretch; display: flex; gap: 8px; }
  /* flex: 1 : les deux boutons se partagent la largeur. */
  .reglage button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 14px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
</style>
