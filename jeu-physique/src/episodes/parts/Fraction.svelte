<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « FRACTION »
  ====================================================
  Écrit une fraction comme sur un cahier : le nombre du haut, une barre, le nombre du bas.

  Utilisation :
    <Fraction f={fraction(3, 4)} />
    <Fraction f={fraction(1, 6)} grande />

  Un lecteur d'écran lit « 3 sur 4 », et pas « 3, 4 ».
-->
<script>
  let {
    f,                 // la fraction : { haut, bas }
    grande = false     // true : en gros, pour une fraction qu'on montre seule
  } = $props();
</script>

<span class="fraction" class:grande role="img" aria-label={f.haut + " sur " + f.bas}>
  <span class="haut" aria-hidden="true">{f.haut}</span>
  <span class="bas" aria-hidden="true">{f.bas}</span>
</span>

<style>
  .fraction {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    vertical-align: middle;
    font-weight: 700;
    font-size: 18px;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  .haut { padding: 0 5px 1px 5px; border-bottom: 2px solid currentColor; }
  .bas { padding: 1px 5px 0 5px; }
  .grande { font-size: 30px; }
  .grande .haut { border-bottom-width: 3px; }
</style>
