<!--
  ÉPISODE V6 — LE DESSIN DE L'OMBRE D'UN DISQUE
  =============================================
  Un écran éclairé, sur lequel un petit disque opaque porte son ombre : un rond noir.
  Quand on « fait l'expérience », un point brillant apparaît au centre de l'ombre : c'est la
  tache que Poisson jugeait absurde, et qu'Arago a vue.

  C'EST UN SCHÉMA : en vrai, la tache est minuscule, et le bord de l'ombre est bordé de
  franges très fines. Le dessin grossit la tache pour qu'on la voie.
-->
<script>
  let {
    tache = false,          // le point brillant est-il montré ?
    description = "L'ombre ronde d'un petit disque, sur un écran éclairé."
  } = $props();

  const LARGEUR = 340;
  const HAUTEUR = 180;
  const CENTRE = { x: 170, y: 84 };
  const RAYON_DE_LA_LUMIERE = 74;   // la tache de lumière sur l'écran
  const RAYON_DE_L_OMBRE = 40;      // l'ombre du disque
  // Les franges fines qui bordent l'ombre : quelques anneaux, de plus en plus pâles.
  const ANNEAUX = [44, 49, 53.5, 57.5];
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- « defs » : des dégradés que l'on définit ici, et que l'on utilise plus bas par leur nom. -->
  <defs>
    <!-- La lueur de la tache : brillante au centre, transparente au bord. -->
    <radialGradient id="lueur-de-la-tache">
      <stop offset="0%" stop-color="#ffe9d6" stop-opacity="1" />
      <stop offset="40%" stop-color="#ff8a6a" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#ff5a3c" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect x="0" y="0" width={LARGEUR} height={HAUTEUR} rx="12" class="fond" />
  <!-- La lumière sur l'écran. -->
  <circle cx={CENTRE.x} cy={CENTRE.y} r={RAYON_DE_LA_LUMIERE} class="lumiere" />
  <!-- Les franges du bord de l'ombre. -->
  {#each ANNEAUX as rayon, rang (rayon)}
    <circle cx={CENTRE.x} cy={CENTRE.y} r={rayon} class="anneau" style="opacity: {0.5 - 0.11 * rang}" />
  {/each}
  <!-- L'ombre du disque. -->
  <circle cx={CENTRE.x} cy={CENTRE.y} r={RAYON_DE_L_OMBRE} class="ombre" />

  <!-- La tache : une lueur, et un point brillant en son centre. -->
  {#if tache}
    <circle cx={CENTRE.x} cy={CENTRE.y} r="11" fill="url(#lueur-de-la-tache)" />
    <circle cx={CENTRE.x} cy={CENTRE.y} r="2.6" class="point" />
  {/if}

  <text x={CENTRE.x} y={HAUTEUR - 6} class="etiquette">l'ombre du disque, sur l'écran</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; border-radius: 12px; }
  .fond { fill: #10151f; }
  .lumiere { fill: #d8452e; }
  .anneau { fill: none; stroke: #5a1408; stroke-width: 2; }
  .ombre { fill: #140806; }
  .point { fill: #fff6ee; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: #c9d2e3; font-weight: 700; }
</style>
