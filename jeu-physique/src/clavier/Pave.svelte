<!--
  LE CLAVIER MATHÉMATIQUE : LE PAVÉ DE TOUCHES
  ============================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md, § 2).

  Le pavé, toujours visible sous les cases de la réponse. Il ne sait pas ce que fait une touche :
  il dessine les touches d'un jeu (touches.js) et, quand on en touche une, rend son action à
  l'écran (onaction). C'est SaisieMath.svelte qui écrit dans la bonne case.

  TOUCHER SANS PERDRE LE CURSEUR. Un bouton prend d'habitude le « focus » quand on appuie dessus :
  le curseur quitterait la case, et la touche suivante n'écrirait plus nulle part. Empêcher
  l'effet par défaut de « pointerdown » (le doigt, le stylet, la souris) et de « mousedown »
  l'évite ; le « click » arrive quand même.
-->
<script>
  /*
    Ce que donne l'écran :
      touches     le jeu de touches, rangée après rangée (PAVE_NOMBRES_EXACTS, dans touches.js) ;
      peutValider vrai quand toutes les cases sont remplies (sinon Valider est grisé) ;
      occupe      vrai pendant que Giac corrige (Valider dit alors « Giac vérifie… ») ;
      onaction    appelé avec l'action de la touche touchée.
  */
  let { touches, peutValider = false, occupe = false, onaction } = $props();

  // Les chiffres et la virgule ont l'allure d'une touche simple ; les autres (signes, formes,
  // flèches) celle d'une touche de fonction ; Valider, celle du bouton principal.
  const estUnChiffre = (touche) => /^[0-9]$/.test(touche.id) || touche.id === "virgule";
  const estValider = (touche) => touche.action.sorte === "valider";

  // Pas d'effet par défaut : le bouton ne prend pas le focus, le curseur reste dans la case.
  const garderLeCurseur = (evenement) => evenement.preventDefault();
</script>

<div class="pave" role="group" aria-label="Le clavier">
  {#each touches.flat() as touche (touche.id)}
    <button
      type="button"
      class="touche"
      class:chiffre={estUnChiffre(touche)}
      class:valider={estValider(touche)}
      style:grid-column={touche.largeur > 1 ? `span ${touche.largeur}` : null}
      aria-label={estValider(touche) ? null : touche.nom}
      disabled={estValider(touche) && (!peutValider || occupe)}
      onpointerdown={garderLeCurseur}
      onmousedown={garderLeCurseur}
      onclick={() => onaction?.(touche.action)}
    >{estValider(touche) && occupe ? "Giac vérifie…" : touche.etiquette}</button>
  {/each}
</div>

<style>
  /* Cinq colonnes égales : à 390 px de large (moins les marges), environ 66 px par touche. */
  .pave { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .touche {
    min-height: 48px;
    min-width: 0;
    padding: 0 4px;
    border: 1px solid var(--trait);
    border-radius: 10px;
    background: #eef3fb;
    color: var(--action);
    font: inherit;
    font-size: 20px;
    font-weight: 600;
    /* Pas de zoom au double toucher, pas de texte sélectionné par un appui long. */
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
  }
  .touche.chiffre { background: var(--carte); color: var(--encre); font-weight: 500; }
  .touche:active { background: var(--action); color: #fff; }
  .touche.valider { border-color: var(--action); background: var(--action); color: #fff; font-size: 17px; font-weight: 700; }
  .touche.valider:disabled { border-color: var(--trait); background: var(--trait); color: var(--encre-douce); }
</style>
