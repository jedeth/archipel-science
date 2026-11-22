<!--
  ÉPISODE M2 — ÉTAPE « PARI »
  ===========================
  LIGNE-MESURE.md, 4.1, étape 4 : « À l'instant où l'ombre du bâton est aussi longue que le
  bâton, l'ombre de la pyramide est-elle aussi longue que sa hauteur ? »

  Le scénario pose la question par oui ou par non ; ici, trois réponses : plus courte,
  aussi longue, plus longue. Le pari est noté dans le carnet. Aucune réponse n'est jugée à
  ce moment : c'est la manipulation qui répondra, et sa réponse aura deux moitiés.

  Le dessin montre un AUTRE instant (le Soleil est encore bas) : le joueur doit prévoir, et
  non lire la réponse sur l'image.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Paysage from "./Paysage.svelte";
  import { REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  // L'ombre du bâton sur le dessin du pari, en mètres : plus longue que le bâton.
  const OMBRE_DU_MATIN = 2.6;

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    Le Soleil monte. Bientôt, l'ombre du bâton mesurera 2 m : autant que le bâton.
    <strong>À cet instant, l'ombre de la pyramide sera-t-elle plus courte que sa hauteur,
    aussi longue, ou plus longue ?</strong>
  </div>

  <Paysage ombre={OMBRE_DU_MATIN} />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté : « {pari.texte} ». Pour le savoir, il faut attendre cet instant, et mesurer.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Attendre le bon moment</button>
    {/if}
  </div>
</div>
