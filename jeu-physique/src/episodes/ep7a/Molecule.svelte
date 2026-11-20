<!--
  ÉPISODES 7a ET 7b — LA MOLÉCULE H–Cl DESSINÉE
  =============================================
  Deux boules de modèle moléculaire : le chlore, gros et vert, l'hydrogène, petit et blanc
  (les couleurs sont une convention des chimistes). La liaison est une tige, ou un ressort.
  Avec « mur », le chlore devient le mur de l'épisode 5 : la molécule se lit comme le ressort
  couché, un mur, un ressort, une petite masse.

  Échelle annoncée au joueur (dispositif) : agrandi cent millions de fois. La liaison mesure
  0,127 nm : dessinée sur 76 points, soit 6 dixièmes de point par picomètre.
-->
<script>
  let {
    etirement = 0,          // déplacement de l'hydrogène, en points de dessin (positif : il s'éloigne)
    deplacementCl = 0,      // déplacement du chlore, en points (négatif : il s'éloigne)
    modele = "ressort",     // "tige" ou "ressort"
    mur = false,            // le chlore dessiné comme un mur
    fleches = null,         // { h, cl } : longueurs des flèches de force, en points (vers l'autre atome)
    casse = false,          // la liaison a lâché (7b)
    hydrogene = "H",        // l'étiquette du petit atome (« D » pour le deutérium)
    lumiere = null          // { phase } : la main de lumière qui pousse l'hydrogène en rythme
  } = $props();

  const XCL = 100;
  const XH0 = 176;
  const Y = 56;
  let xCl = $derived(XCL + deplacementCl);
  let xH = $derived(XH0 + etirement);

  // Le ressort : un zigzag de 10 spires entre le bord du chlore et le bord de l'hydrogène.
  let zigzag = $derived.by(() => {
    const debut = mur ? XCL + 4 : xCl + 26;
    const fin = xH - 11;
    const n = 10;
    let points = debut + "," + Y;
    for (let i = 1; i < n * 2; i++) {
      points += " " + (debut + ((fin - debut) * i) / (n * 2)) + "," + (Y + (i % 2 === 0 ? -7 : 7));
    }
    return points + " " + fin + "," + Y;
  });
</script>

<svg viewBox="0 0 300 112" class="molecule" role="img" aria-label={"Une molécule " + hydrogene + "–Cl : un gros atome de chlore, un petit atome d'" + (hydrogene === "D" ? "hydrogène lourd" : "hydrogène") + (modele === "ressort" ? ", reliés par un ressort" : ", reliés par une tige")}>
  {#if !casse}
    {#if modele === "tige"}
      <line x1={xCl} y1={Y} x2={xH} y2={Y} class="tige" />
    {:else}
      <polyline points={zigzag} class="ressort" />
    {/if}
  {/if}

  {#if mur}
    <rect x={XCL - 20} y="10" width="24" height="92" class="mur" />
    {#each [0, 1, 2, 3, 4, 5, 6] as i (i)}<line x1={XCL - 20} y1={18 + i * 12} x2={XCL - 8} y2={10 + i * 12} class="hachure" />{/each}
    <text x={XCL - 8} y="108" class="etiquette">mur (le chlore)</text>
  {:else}
    <circle cx={xCl} cy={Y} r="26" class="chlore" />
    <text x={xCl} y={Y + 5} class="symbole">Cl</text>
  {/if}
  <circle cx={xH} cy={Y} r="11" class="hydrogene" />
  <text x={xH} y={Y + 4} class="symbole petit">{hydrogene}</text>

  {#if fleches !== null}
    <!-- Les deux forces du ressort étiré : chacune tire vers l'autre atome. -->
    <line x1={xH - 12} y1={Y + 22} x2={xH - 12 - fleches.h} y2={Y + 22} class="f-ressort" />
    <polygon points={(xH - 16 - fleches.h) + "," + (Y + 22) + " " + (xH - 10 - fleches.h) + "," + (Y + 18) + " " + (xH - 10 - fleches.h) + "," + (Y + 26)} class="p-ressort" />
    <line x1={xCl + 14} y1={Y + 34} x2={xCl + 14 + fleches.cl} y2={Y + 34} class="f-ressort" />
    <polygon points={(xCl + 18 + fleches.cl) + "," + (Y + 34) + " " + (xCl + 12 + fleches.cl) + "," + (Y + 30) + " " + (xCl + 12 + fleches.cl) + "," + (Y + 38)} class="p-ressort" />
  {/if}

  {#if lumiere !== null}
    <!-- La lumière, comme une main qui pousse l'hydrogène en rythme : une onde qui bat. -->
    <path d={"M 236 " + Y + " q 6 -8 12 0 t 12 0 t 12 0 t 12 0"} class="onde" style={"opacity: " + (0.35 + 0.65 * Math.abs(Math.sin(lumiere.phase)))} />
    <text x="262" y={Y - 14} class="etiquette">lumière</text>
  {/if}
</svg>

<style>
  .molecule { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .tige { stroke: #9aa3ad; stroke-width: 6; stroke-linecap: round; }
  .ressort { fill: none; stroke: #6b7682; stroke-width: 2; stroke-linejoin: round; }
  .chlore { fill: #3fae49; stroke: #1f6b27; stroke-width: 1.5; }
  .hydrogene { fill: #ffffff; stroke: #4a5560; stroke-width: 1.5; }
  .symbole { font-size: 14px; font-weight: 700; text-anchor: middle; fill: #10301a; }
  .symbole.petit { font-size: 10px; fill: #2b3440; }
  .mur { fill: #d8d2c4; stroke: #8a8170; stroke-width: 1; }
  .hachure { stroke: #8a8170; stroke-width: 1; }
  .etiquette { font-size: 8px; fill: var(--encre-douce); text-anchor: middle; }
  .f-ressort { stroke: var(--fleche-ressort); stroke-width: 2.6; }
  .p-ressort { fill: var(--fleche-ressort); }
  .onde { fill: none; stroke: #c0392b; stroke-width: 2; }
</style>
