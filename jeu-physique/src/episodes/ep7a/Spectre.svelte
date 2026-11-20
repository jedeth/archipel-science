<!--
  ÉPISODES 7a ET 7b — LE SPECTRE
  ==============================
  « Lumière qui traverse » en fonction de la longueur d'onde, de 2 à 6 µm. Les creux sont
  donnés par le monde (lib/liaison.js). Le spectromètre contient un prisme ou un réseau : la
  longueur d'onde se LIT sur son échelle (« lecture repliée », comme le chronomètre).
-->
<script>
  import { transmission } from "../../lib/liaison.js";
  import { formaterNombre } from "../../lib/valeurs.js";

  let {
    creux = [],             // [{ lambda0, profondeur }] ; vide : un graphique sans gaz
    marque = null,          // une longueur d'onde à marquer (le rythme de la molette), en µm
    point = null,           // un point posé sur la courbe (la lecture du joueur), en µm
    reperes = [],           // [{ lambda, texte, couleur }] : des traits verticaux nommés (7b)
    min = 2,
    max = 6
  } = $props();

  const G = 30, D = 290, H = 14, B = 104;
  function px(l) { return G + ((l - min) / (max - min)) * (D - G); }
  function py(t) { return B - t * (B - H); }

  let courbe = $derived.by(() => {
    let s = "";
    for (let i = 0; i <= 260; i++) {
      const l = min + ((max - min) * i) / 260;
      const t = creux.length === 0 ? 1 : transmission(l, creux);
      s += (i === 0 ? "" : " ") + px(l).toFixed(1) + "," + py(t).toFixed(1);
    }
    return s;
  });
  let graduations = $derived(Array.from({ length: Math.round(max - min) + 1 }, (_, i) => min + i));
</script>

<svg viewBox="0 0 300 126" class="spectre" role="img" aria-label="Spectre : la part de lumière qui traverse le gaz, en fonction de la longueur d'onde">
  <line x1={G} y1={B} x2={D} y2={B} class="axe" />
  <line x1={G} y1={B} x2={G} y2={H - 4} class="axe" />
  <text x={G + 3} y={H - 6} class="t-axe">lumière qui traverse</text>
  <text x={D} y={B + 20} class="t-axe fin">longueur d'onde (µm)</text>
  {#each graduations as l (l)}
    <line x1={px(l)} y1={B} x2={px(l)} y2={B + 3} class="axe" />
    <text x={px(l)} y={B + 11} class="t-grad">{l}</text>
  {/each}
  <polyline points={courbe} class="courbe" />
  {#each reperes as r (r.texte)}
    <line x1={px(r.lambda)} y1={H} x2={px(r.lambda)} y2={B} class="repere" style={"stroke: " + r.couleur} />
    <text x={px(r.lambda) + 2} y={H + 8} class="t-repere" style={"fill: " + r.couleur}>{r.texte}</text>
  {/each}
  {#if marque !== null}
    <line x1={px(marque)} y1={H} x2={px(marque)} y2={B} class="marque" />
  {/if}
  {#if point !== null}
    <circle cx={px(point)} cy={py(creux.length === 0 ? 1 : transmission(point, creux))} r="3.5" class="point" />
    <text x={px(point) + 5} y={B - 4} class="t-point">{formaterNombre(point, 3)} µm</text>
  {/if}
</svg>

<style>
  .spectre { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .t-axe { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin { text-anchor: end; }
  .t-grad { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }
  .courbe { fill: none; stroke: var(--action); stroke-width: 1.6; }
  .marque { stroke: #c0392b; stroke-width: 1; stroke-dasharray: 3 2; }
  .repere { stroke-width: 1; stroke-dasharray: 2 2; }
  .t-repere { font-size: 7px; font-weight: 700; }
  .point { fill: #c0392b; }
  .t-point { font-size: 7px; font-weight: 700; fill: #c0392b; }
</style>
