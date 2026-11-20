<!--
  ÉPISODES 5a ET 5b — LES DEUX JAUGES
  ===================================
  Deux barres côte à côte : « mouvement » et « ressort ». Elles se remplissent et se vident
  pendant l'oscillation. Un trait horizontal marque leur TOTAL, qui ne bouge pas.
  PARCOURS-OSCILLATEUR.md, règle 2 : elles sont placées EN HAUT de l'écran, parce que le
  doigt qui tient la masse cache le bas.

  Les valeurs arrivent en carreaux (sans unité) ; « parMilliJoule » permet d'afficher
  des millijoules quand l'unité a été trouvée (épisode 5a, scène 3).
-->
<script>
  let {
    mouvement = 0,          // la jauge « mouvement », en carreaux
    ressort = 0,            // la jauge « ressort », en carreaux
    maximum = 64,           // le nombre de carreaux d'une barre pleine
    total = null,           // (facultatif) le total, en carreaux : un trait en travers des deux barres
    afficherNombres = false,// écrire la valeur de chaque jauge (à l'arrêt sur image)
    unite = "carreaux",     // « carreaux » ou « mJ »
    parCarreau = 1,         // combien vaut un carreau dans l'unité affichée (0,2 pour des mJ)
    nomDroite = "ressort"   // le nom de la seconde jauge : « ressort » (5a, 5b) ou « hauteur » (6b)
  } = $props();

  const HAUTEUR = 96;       // la hauteur d'une barre pleine, en points de dessin

  function hauteur(valeur) {
    return Math.max(0, Math.min(HAUTEUR, (valeur / maximum) * HAUTEUR));
  }

  function ecrire(valeur) {
    return (valeur * parCarreau).toFixed(1).replace(".", ",");
  }
</script>

<div class="jauges" aria-live="off">
  <svg viewBox="0 0 160 124" role="img" aria-label={"Deux jauges : mouvement et " + nomDroite}>
    <!-- Les deux barres vides, avec un trait tous les quatre carreaux. -->
    {#each [20, 90] as x (x)}
      <rect x={x} y="8" width="50" height={HAUTEUR} class="vide" />
      {#each Array.from({ length: maximum / 4 - 1 }, (_, i) => i + 1) as i (i)}
        <line x1={x} y1={8 + HAUTEUR - (i * 4 / maximum) * HAUTEUR} x2={x + 50} y2={8 + HAUTEUR - (i * 4 / maximum) * HAUTEUR} class="trait" />
      {/each}
    {/each}
    <!-- Ce qu'elles contiennent. -->
    <rect x="20" y={8 + HAUTEUR - hauteur(mouvement)} width="50" height={hauteur(mouvement)} class="plein-mouvement" />
    <rect x="90" y={8 + HAUTEUR - hauteur(ressort)} width="50" height={hauteur(ressort)} class="plein-ressort" />
    <!-- Le total : un trait en travers des deux barres. -->
    {#if total !== null}
      <line x1="12" y1={8 + HAUTEUR - hauteur(total)} x2="148" y2={8 + HAUTEUR - hauteur(total)} class="total" />
      <text x="150" y={8 + HAUTEUR - hauteur(total) + 3} class="t-total">total</text>
    {/if}
    <text x="45" y="118" class="nom">mouvement</text>
    <text x="115" y="118" class="nom">{nomDroite}</text>
  </svg>
  {#if afficherNombres}
    <p class="nombres">
      mouvement {ecrire(mouvement)} + {nomDroite} {ecrire(ressort)} = <strong>{ecrire(mouvement + ressort)} {unite}</strong>
    </p>
  {/if}
</div>

<style>
  .jauges {
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  svg {
    display: block;
    width: 100%;
    max-width: 260px;
    margin: 0 auto;
  }

  .vide            { fill: #f2f0ea; stroke: var(--trait); stroke-width: 1; }
  .trait           { stroke: #e2ddd2; stroke-width: 0.6; }
  .plein-mouvement { fill: var(--fleche-vitesse); opacity: 0.85; }
  .plein-ressort   { fill: var(--fleche-ressort); opacity: 0.85; }
  .total           { stroke: var(--fleche-somme); stroke-width: 2; stroke-dasharray: 5 3; }
  .t-total         { font-size: 7px; fill: var(--fleche-somme); font-weight: 700; text-anchor: end; }
  .nom             { font-size: 9px; text-anchor: middle; fill: var(--encre); font-weight: 700; }

  .nombres {
    margin: 2px 0 0 0;
    font-size: 14px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
</style>
