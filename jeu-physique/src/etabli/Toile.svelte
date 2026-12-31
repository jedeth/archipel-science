<!--
  L'ÉTABLI DES MODÈLES : LA TOILE
  ===============================
  Un canevas où une scène se dessine à plat. La toile s'occupe de ce qui ne dépend pas de la
  scène : la netteté sur un écran dense, la largeur qui change, les couleurs du jeu, la police.

      <Toile nom="La Terre, la montagne…" hauteur={300} peindre={(g, L, H, C, police) => …} />

  « peindre » reçoit le contexte du canevas, la largeur et la hauteur en pixels d'écran, les
  couleurs du jeu et la police. Elle est rappelée toute seule chaque fois que ce qu'elle lit
  change (Svelte suit ce qu'elle lit), et quand la toile change de largeur.
-->
<script>
  import { onMount } from "svelte";

  let {
    nom,            // ce que le dessin montre, pour un lecteur d'écran
    hauteur,        // la hauteur de la toile, en pixels d'écran
    peindre,        // (g, L, H, C, police) => rien
  } = $props();

  let toile = $state();
  let largeur = $state(0);

  /** Les couleurs du jeu, lues là où la toile est posée. */
  function couleurs() {
    const s = getComputedStyle(toile), c = (n) => s.getPropertyValue(n).trim();
    return { encre: c("--encre"), douce: c("--encre-douce"), trait: c("--trait"), action: c("--action"), fantome: c("--fantome"), mesure: c("--mesure"), terre: c("--terre") };
  }

  // Ce bloc se relance quand la largeur change, ou quand « peindre » lit une valeur qui a changé.
  $effect(() => {
    if (!toile || largeur === 0) return;
    const g = toile.getContext("2d"), dpr = window.devicePixelRatio || 1, L = toile.clientWidth, H = toile.clientHeight;
    if (toile.width !== Math.round(L * dpr) || toile.height !== Math.round(H * dpr)) { toile.width = Math.round(L * dpr); toile.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, L, H);
    peindre(g, L, H, couleurs(), "12px " + getComputedStyle(document.body).fontFamily);
  });

  onMount(() => {
    const guetteur = new ResizeObserver(() => { largeur = toile.clientWidth; });
    guetteur.observe(toile);
    largeur = toile.clientWidth;
    return () => guetteur.disconnect();
  });
</script>

<canvas bind:this={toile} role="img" aria-label={nom} style:height={hauteur + "px"}></canvas>

<style>
  /* touch-action : le doigt qui glisse sur le dessin fait défiler la page, il ne la bloque pas. */
  canvas { display: block; width: 100%; border-radius: 10px; background: var(--ciel); border: 1px solid var(--trait); touch-action: pan-y; }
</style>
