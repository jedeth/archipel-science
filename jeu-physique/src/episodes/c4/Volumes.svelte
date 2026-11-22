<!--
  ÉPISODE C4 — LES VOLUMES DESSINÉS
  =================================
  Sous l'hypothèse d'Avogadro, un volume de gaz est une « chaise » qui porte une molécule (la
  question des chaises de l'échauffement). Chaque colonne : un gaz, ses volumes (des boîtes),
  une molécule dessinée dans chaque boîte. Dessin plat, volontairement : on compte, on ne
  tourne pas.
-->
<script>
  import { ELEMENTS, formuleEnTexte, deNom } from "../../lib/paillasse.js";

  let {
    colonnes,                  // [{ titre, n, formule }] ; formule null : volumes vides
    observes = null            // [2, 1, 2] : les volumes mesurés, dessinés en pointillés à côté
  } = $props();

  // Les atomes d'une formule : « H2O » donne O, H, H.
  function atomesDe(formule) {
    const liste = [];
    const re = /([CHNO])(\d*)/g;
    let m;
    while ((m = re.exec(formule)) !== null) {
      for (let i = 0; i < (m[2] === "" ? 1 : Number(m[2])); i++) { liste.push(m[1]); }
    }
    // Les atomes sont posés sur un petit cercle, les autres éléments d'abord, l'hydrogène ensuite.
    return [...liste.filter((e) => e !== "H"), ...liste.filter((e) => e === "H")];
  }
  const COTE = 34, ECART = 6, LARGEUR = 92;
  // Le centre de la boîte de la colonne i (titre, boîtes et formule sont centrés dessus).
  function centre(i) { return 10 + i * LARGEUR + LARGEUR / 2 - 8; }
  let hauteur = $derived(30 + Math.max(...colonnes.map((c) => c.n), ...(observes ?? [0])) * (COTE + ECART) + 10);
</script>

<svg viewBox={"0 0 " + (colonnes.length * LARGEUR + 10) + " " + hauteur} class="volumes" role="img"
     aria-label={colonnes.map((c) => c.n + " volume" + (c.n > 1 ? "s" : "") + " " + deNom(c.titre)).join(", ")}>
  {#each colonnes as c, i (c.titre)}
    <text x={centre(i)} y="16" class="titre">{c.titre}</text>
    {#each Array.from({ length: c.n }, (_, k) => k) as k (k)}
      {@const x = centre(i) - COTE / 2}
      {@const y = 26 + k * (COTE + ECART)}
      <rect {x} {y} width={COTE} height={COTE} rx="4" class="boite" />
      {#if c.formule}
        {@const atomes = atomesDe(c.formule)}
        {#each atomes as el, j (j)}
          {@const r = atomes.length > 3 ? 4.2 : 5.5}
          {@const angle = atomes.length === 1 ? 0 : (2 * Math.PI * j) / atomes.length}
          {@const rayon = atomes.length === 1 ? 0 : atomes.length === 2 ? 5 : 8}
          <circle cx={x + COTE / 2 + rayon * Math.cos(angle)} cy={y + COTE / 2 + rayon * Math.sin(angle)} r={r}
                  fill={ELEMENTS[el].couleur} class="atome" />
        {/each}
      {/if}
    {/each}
    {#if observes}
      {#each Array.from({ length: observes[i] }, (_, k) => k) as k (k)}
        <rect x={centre(i) + COTE / 2 + 4} y={26 + k * (COTE + ECART)} width="12" height={COTE} rx="3" class="mesure" />
      {/each}
    {/if}
    {#if c.formule}<text x={centre(i)} y={hauteur - 2} class="formule">{formuleEnTexte(c.formule)}</text>{/if}
  {/each}
</svg>
{#if observes}<p class="legende">Les colonnes en pointillés : les volumes mesurés.</p>{/if}

<style>
  .volumes { display: block; width: 100%; max-width: 380px; margin: 4px auto; }
  .titre { font-size: 11px; font-weight: 700; text-anchor: middle; fill: var(--encre); }
  .boite { fill: #f4f1ea; stroke: #8a8170; stroke-width: 1; }
  .atome { stroke: #2b3440; stroke-width: 0.6; }
  .mesure { fill: none; stroke: #1565a8; stroke-width: 1.2; stroke-dasharray: 3 2; }
  .formule { font-size: 11px; text-anchor: middle; fill: var(--encre-douce); }
  .legende { margin: 0; font-size: 12px; text-align: center; color: var(--encre-douce); }
</style>
