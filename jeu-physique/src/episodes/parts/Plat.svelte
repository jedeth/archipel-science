<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « PLAT »
  ================================================
  Dessine un plat rond coupé en parts : un gâteau, une tarte, une pizza. Il se place DANS un
  dessin SVG existant : ce composant ne crée pas de balise <svg>.

  Utilisation, dans un <svg> :
    <Plat cx={160} cy={120} r={80} parts={partsEgales(6)} etats={["prise", "choisie"]}
          genre="gateau" auToucher={(rang) => …} />

  LES PARTS viennent de src/lib/parts.js : une liste de { debut, fin }, en tours.
  L'ÉTAT de chaque part (la liste « etats », dans le même ordre) :
    "pleine"  : la part est là, à sa couleur (c'est l'état d'une part dont on ne dit rien) ;
    "claire"  : la part est là, mais pâle : elle ne compte pas ;
    "choisie" : la part est entourée de bleu ;
    "voile"   : la part est à moitié transparente, entourée de bleu : on voit dessous ;
    "prise"   : la part est partie. Il reste son contour en pointillés dans le plat.

  SI « auToucher » EST DONNÉE, chaque part devient un bouton : on peut la toucher, et un
  lecteur d'écran lit son nom (« nomDeLaPart »).
-->
<svelte:options namespace="svg" />

<script>
  import { cheminDeLaPart } from "../../lib/parts.js";

  let {
    cx, cy, r,                 // le centre et le rayon du plat
    parts,                     // les parts : [{ debut, fin }, …]
    etats = [],                // l'état de chaque part ; rien : "pleine"
    genre = "gateau",          // "gateau", "tarte" ou "pizza"
    assiette = true,           // false : les parts seules, sans l'assiette dessous
    auToucher = null,          // la fonction appelée avec le rang de la part touchée
    nomDeLaPart = (rang) => "part " + (rang + 1)
  } = $props();

  // Trois couleurs par plat : la chair, le bord (les traits de coupe), la version pâle.
  const TEINTES = {
    gateau: { chair: "#7a4a2b", bord: "#41240f", claire: "#d9bfa6" },
    tarte: { chair: "#e9b548", bord: "#9a5b1a", claire: "#f8e9bf" },
    pizza: { chair: "#f0a43c", bord: "#a8501a", claire: "#fbe2b8" }
  };
  let teinte = $derived(TEINTES[genre]);

  // Les parts entourées de bleu sont dessinées en dernier : sinon la part voisine,
  // dessinée après, recouvrirait la moitié de leur contour.
  let ordre = $derived.by(() => {
    const entourees = (rang) => (etats[rang] === "choisie" || etats[rang] === "voile" ? 1 : 0);
    return parts.map((part, rang) => rang).sort((a, b) => entourees(a) - entourees(b));
  });

  // Au clavier, un bouton s'actionne par Entrée ou par la barre d'espace.
  function touche(evenement, rang) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      auToucher(rang);
    }
  }
</script>

<g style="--chair: {teinte.chair}; --bord: {teinte.bord}; --claire: {teinte.claire};">
  {#if assiette}<circle {cx} {cy} r={r + 7} class="assiette" />{/if}
  {#each ordre as rang (rang)}
    {@const etat = etats[rang] ?? "pleine"}
    {@const trace = cheminDeLaPart(cx, cy, r, parts[rang].debut, parts[rang].fin)}
    {#if auToucher !== null && etat !== "prise"}
      <path d={trace} class="part {etat} touchable" role="button" tabindex="0"
            aria-label={nomDeLaPart(rang)} aria-pressed={etat === "choisie"}
            onclick={() => auToucher(rang)} onkeydown={(evenement) => touche(evenement, rang)} />
    {:else}
      <path d={trace} class="part {etat}" />
    {/if}
  {/each}
</g>

<style>
  .assiette { fill: #ffffff; stroke: var(--trait); stroke-width: 2; }
  .part { fill: var(--chair); stroke: var(--bord); stroke-width: 2; stroke-linejoin: round; }
  .part.claire { fill: var(--claire); }
  .part.choisie { stroke: var(--action); stroke-width: 4; }
  .part.voile { fill-opacity: 0.55; stroke: var(--action); stroke-width: 3; }
  .part.prise { fill: none; stroke: var(--trait); stroke-width: 1.5; stroke-dasharray: 4 4; }
  .touchable { cursor: pointer; }
  /* Au doigt, pas de cadre noir du navigateur autour de la forme touchée ; au clavier, le contour bleu ci-dessous. */
  .touchable:focus { outline: none; }
  .touchable:focus-visible { outline: none; stroke: var(--action); stroke-width: 4; }
</style>
