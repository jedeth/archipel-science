<!--
  COMPOSANT « COMPTEUR » (ligne de l'eau)
  =======================================
  Un nombre entier qu'on règle avec deux boutons, − et + : un coefficient d'équation, un
  nombre de molécules. Les entiers seulement : on ne casse pas une molécule.
-->
<script>
  let { nom, valeur, min = 0, max = 99, auChanger, bloque = false, grandPas = 0 } = $props();
</script>

<div class="compteur" role="group" aria-label={nom}>
  {#if grandPas > 0}<button class="bouton-secondaire" disabled={bloque || valeur - grandPas < min} aria-label={grandPas + " " + nom + " de moins"} onclick={() => auChanger(valeur - grandPas)}>−{grandPas}</button>{/if}
  <button class="bouton-secondaire" disabled={bloque || valeur <= min} aria-label={"Moins de " + nom} onclick={() => auChanger(valeur - 1)}>−</button>
  <span class="valeur" aria-live="polite">{valeur}</span>
  <button class="bouton-secondaire" disabled={bloque || valeur >= max} aria-label={"Plus de " + nom} onclick={() => auChanger(valeur + 1)}>+</button>
  {#if grandPas > 0}<button class="bouton-secondaire" disabled={bloque || valeur + grandPas > max} aria-label={grandPas + " " + nom + " de plus"} onclick={() => auChanger(valeur + grandPas)}>+{grandPas}</button>{/if}
</div>

<style>
  .compteur { display: inline-flex; align-items: center; gap: 6px; }
  .compteur { flex-wrap: wrap; justify-content: center; }
  .compteur button { min-width: 44px; min-height: 44px; padding: 0 6px; font-size: 18px; }
  .valeur { min-width: 32px; text-align: center; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
</style>
