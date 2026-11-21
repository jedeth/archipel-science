<!--
  ÉPISODE M1 — LA GRILLE DU GÉOPLAN
  =================================
  Dessine un quadrillage : le fond du géoplan. Ce composant ne trace que des morceaux de
  dessin (des traits) : il doit être posé À L'INTÉRIEUR d'une balise <svg>.

  Utilisation, dans un <svg> :
    <Grille colonnes={7} lignes={7} pas={30} x={20} y={10} />
-->
<!-- Cette ligne prévient Svelte que tout ce composant est fait de balises de dessin (SVG). -->
<svelte:options namespace="svg" />

<script>
  let {
    colonnes,     // le nombre de carreaux en largeur
    lignes,       // le nombre de carreaux en hauteur
    pas,          // la taille d'un carreau dans le dessin
    x = 0,        // la position du coin en haut à gauche
    y = 0
  } = $props();

  // Les numéros des traits à tracer : 0, 1, 2… jusqu'au nombre de carreaux compris.
  // Array.from({ length: n }, (_, i) => i) fabrique la liste [0, 1, …, n − 1].
  let verticaux = $derived(Array.from({ length: colonnes + 1 }, (_, i) => i));
  let horizontaux = $derived(Array.from({ length: lignes + 1 }, (_, i) => i));
</script>

<!-- Le fond clair de la planche. -->
<rect {x} {y} width={colonnes * pas} height={lignes * pas} class="planche" />
<!-- Les traits verticaux, puis les traits horizontaux. -->
{#each verticaux as i (i)}
  <line x1={x + i * pas} y1={y} x2={x + i * pas} y2={y + lignes * pas} class="trait" />
{/each}
{#each horizontaux as i (i)}
  <line x1={x} y1={y + i * pas} x2={x + colonnes * pas} y2={y + i * pas} class="trait" />
{/each}

<style>
  .planche { fill: #ffffff; }
  .trait { stroke: var(--trait); stroke-width: 1; }
</style>
