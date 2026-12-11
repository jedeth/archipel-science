<!--
  « MA SÉANCE » : LA CHASSE À L'ERREUR
  ====================================
  La tranche E3 (11 décembre 2026, conception § 4). Quand une compétence approche la maîtrise,
  l'élève ne calcule pas le résultat : il juge des MÉTHODES. Quatre calculs écrits avec les
  nombres de l'énoncé, sans leur résultat ; un seul est juste (modes.js, preparerChasse).

      <Chasse propositions={…} bind:choisie apres={…} {peutValider} onvalider={…} />

  Deux gestes, comme dans l'appli : toucher un calcul le choisit (il s'entoure), puis
  « Valider » confirme. Un tapotement raté sur un téléphone ne compte donc pas comme une réponse.
  Après la correction (apres), chaque calcul est nommé sur place : le bon dit sa règle, chaque
  faux dit son erreur (« x et y échangés. »), et le choix de l'élève est marqué.
-->
<script>
  import Formule from "../composants/Formule.svelte";

  /*
    Ce que donne l'écran :
      propositions les quatre démarches, { latex, juste, note, … } (preparerChasse) ;
      choisie      le rang du calcul choisi, ou null ; « $bindable » : l'écran le lit pour corriger ;
      apres        vrai après la correction : les calculs sont nommés, on ne choisit plus ;
      peutValider  vrai quand un calcul est choisi ;
      onvalider    appelé quand l'élève touche Valider.
  */
  let { propositions, choisie = $bindable(null), apres = false, peutValider = false, onvalider } = $props();

  // Ce qu'on écrit sous un calcul, après la correction.
  function noteDe(p, rang) {
    if (p.juste) return (rang === choisie ? "Ton choix, le bon calcul : " : "Le bon calcul : ") + p.note;
    return (rang === choisie ? "Ton choix : " : "Celui-ci : ") + p.note;
  }
</script>

<div class="chasse">
  <div class="propositions" role="group" aria-label="Les calculs">
    {#each propositions as p, rang (rang)}
      <div class="proposition" class:juste={apres && p.juste} class:faux={apres && !p.juste} class:choisie={rang === choisie}>
        <button type="button" class="calcul" aria-pressed={rang === choisie} disabled={apres} onclick={() => (choisie = rang)}>
          <Formule latex={p.latex} />
        </button>
        {#if apres}<p class="note">{noteDe(p, rang)}</p>{/if}
      </div>
    {/each}
  </div>
  {#if !apres}
    <button type="button" class="bouton-principal" disabled={!peutValider} onclick={() => onvalider?.()}>Valider</button>
  {/if}
</div>

<style>
  .chasse { display: grid; gap: 10px; }
  .propositions { display: grid; gap: 8px; }
  .proposition { display: grid; gap: 4px; }
  .calcul {
    width: 100%; min-height: 56px; padding: 8px 12px; box-sizing: border-box;
    border: 2px solid var(--trait); border-radius: 10px; background: var(--carte); color: var(--encre);
    font: inherit; font-size: 19px; text-align: left;
    /* Un calcul trop long défile dans son bouton, jamais la page entière. */
    overflow-x: auto;
    touch-action: manipulation;
  }
  .calcul:disabled { color: var(--encre); opacity: 1; }
  /* Le calcul choisi : la bordure de la couleur des boutons, plus épaisse. */
  .proposition.choisie .calcul { border-color: var(--action); box-shadow: 0 0 0 2px var(--action); }
  .proposition.juste .calcul { border-color: #0b6e4f; background: #e1f3ea; }
  .proposition.faux .calcul { border-color: #c62828; }
  .proposition.faux.choisie .calcul { background: #fbe7ea; box-shadow: 0 0 0 2px #c62828; }
  .note { margin: 0 0 4px; font-size: 15px; line-height: 1.4; color: var(--encre); }
  .proposition.faux .note { color: #8e1d1d; }
  .proposition.juste .note { color: #0b6e4f; font-weight: 600; }
</style>
