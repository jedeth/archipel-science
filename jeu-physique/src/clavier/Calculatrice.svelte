<!--
  LA CALCULATRICE ADOSSÉE À GIAC (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif B)
  ================================================================================================
  Une case (MathLive), le pavé de la calculatrice (π, cos, sin, tan en plus des nombres exacts), et
  le résultat : EXACT par défaut (1/3 + 1/6 = 1/2, cos(π/6) = √3/2), décimal à la demande, par un
  bouton. C'est Giac qui calcule ; il marche hors ligne. Le calcul est dans calculatrice.js.

      <Calculatrice />

  Elle ne juge rien : c'est un outil, pas une réponse. Le défi garde sa propre case.
  Depuis le 22 décembre 2026 (la calculatrice partout), elle n'est montée qu'à un endroit : le tiroir
  de l'outil commun (OutilCalculatrice.svelte), posé par App.svelte sur tous les écrans de jeu. Le
  bouton « Calculatrice » d'un défi qui la propose (calculatriceProposee) ouvre ce même tiroir.
-->
<script>
  import SaisieMath from "./SaisieMath.svelte";
  import { PAVE_CALCULATRICE } from "./touches.js";
  import { latexVersCalcul, calculer, pourLEcran } from "./calculatrice.js";

  let n = $state("");              // le LaTeX de la case
  let resultat = $state(null);     // null, { exacte, decimale } ou { erreur }
  let decimal = $state(false);     // montre-t-on la valeur décimale ?
  let occupe = $state(false);      // Giac calcule

  async function calculerMaintenant() {
    const traduit = latexVersCalcul(n);
    if (traduit.manque) { resultat = { erreur: "Écris un calcul." }; return; }
    occupe = true;
    try {
      const { demanderAGiac } = await import("../lib/giac.js");
      resultat = await calculer(traduit.ecriture, demanderAGiac);
    } catch {
      resultat = { erreur: "Giac ne répond pas : réessaie dans un moment." };
    } finally {
      occupe = false;
    }
  }
</script>

<div class="calculatrice" data-calculatrice>
  <SaisieMath sorte="nombre" bind:n touches={PAVE_CALCULATRICE} peutValider={n.trim() !== ""} {occupe} onvalider={calculerMaintenant} />
  <div class="resultat" role="status" aria-live="polite">
    {#if resultat?.erreur}
      <p class="erreur">{resultat.erreur}</p>
    {:else if resultat}
      <p class="valeur" data-valeur>= {pourLEcran(decimal ? resultat.decimale : resultat.exacte)}</p>
      <button type="button" class="bouton-secondaire" onclick={() => (decimal = !decimal)}>
        {decimal ? "Valeur exacte" : "Valeur décimale"}
      </button>
    {/if}
  </div>
</div>

<style>
  .calculatrice { display: grid; gap: 8px; }
  .resultat { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; }
  .valeur { margin: 0; font-size: 1.25rem; font-weight: 700; }
  .erreur { margin: 0; color: var(--erreur, #b3261e); }
</style>
