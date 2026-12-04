<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « DISQUE »
  ==================================================
  Le dessin d'une fraction, tout seul : un petit plat coupé en parts égales, dont quelques
  parts sont colorées. « 3/8 » : huit parts, trois colorées.

  Utilisation :
    <Disque f={fraction(3, 8)} genre="pizza" taille={96} />
-->
<script>
  import Plat from "./Plat.svelte";
  import { partsEgales } from "../../lib/parts.js";

  let {
    f,                    // la fraction à dessiner : { haut, bas }
    genre = "pizza",      // le plat (voir Plat.svelte)
    taille = 96           // la largeur du dessin, en pixels
  } = $props();

  let parts = $derived(partsEgales(f.bas));
  let etats = $derived(parts.map((part, rang) => (rang < f.haut ? "pleine" : "claire")));
</script>

<svg viewBox="0 0 100 100" width={taille} height={taille} role="img"
     aria-label={f.haut + (f.haut > 1 ? " parts colorées sur " : " part colorée sur ") + f.bas}>
  <Plat cx={50} cy={50} r={41} {parts} {etats} {genre} />
</svg>

<style>
  svg { display: block; }
</style>
