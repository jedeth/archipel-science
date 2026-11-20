<!--
  COMPOSANT « COMPTEUR » (ligne de l'eau)
  =======================================
  Un nombre entier qu'on règle avec deux boutons, − et + : un coefficient d'équation, un
  nombre de molécules. Les entiers seulement : on ne casse pas une molécule.
-->
<script>
  let { nom, valeur, min = 0, max = 99, auChanger, bloque = false } = $props();
</script>

<div class="compteur" role="group" aria-label={nom}>
  <button class="bouton-secondaire" disabled={bloque || valeur <= min} aria-label={"Moins de " + nom} onclick={() => auChanger(valeur - 1)}>−</button>
  <span class="valeur" aria-live="polite">{valeur}</span>
  <button class="bouton-secondaire" disabled={bloque || valeur >= max} aria-label={"Plus de " + nom} onclick={() => auChanger(valeur + 1)}>+</button>
</div>

<style>
  .compteur { display: inline-flex; align-items: center; gap: 6px; }
  .compteur button { min-width: 44px; min-height: 44px; padding: 0; font-size: 20px; }
  .valeur { min-width: 32px; text-align: center; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
</style>
