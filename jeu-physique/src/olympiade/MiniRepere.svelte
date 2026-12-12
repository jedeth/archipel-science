<!--
  LE PETIT REPÈRE D'UN EXERCICE
  =============================
  La figure d'un item de l'Olympiade : des points nommés, des vecteurs ou des segments, dans un
  repère carré qui s'ajuste à la figure. Rien ne se touche : c'est une image. Les calculs du cadre
  sont ceux du repère (src/repere/repere.js).

      <MiniRepere figure={{ points: [{ nom: "A", x: 2, y: 1 }], vecteurs: [{ de, vers, nom, segment }],
                            courbes: [{ f: (x) => x * x, nom: "f", couleur }], droites: [{ y: 2 }] }} />
  Les courbes sont des fonctions JavaScript : le repère les échantillonne lui-même (120 points) et
  lève le crayon là où la fonction n'est pas définie ou sort du cadre.
-->
<script>
  import { LARGEUR, versEcran, graduations } from "../repere/repere.js";

  let { figure, description = "La figure de l'exercice." } = $props();
  let vecteurs = $derived(figure.vecteurs ?? []);
  let courbes = $derived(figure.courbes ?? []);
  let droites = $derived(figure.droites ?? []);

  // Le cadre : carré, centré sur l'origine, assez grand pour tous les points, et au moins −7..7.
  let cadre = $derived.by(() => {
    const xs = [...figure.points.map((p) => p.x), ...vecteurs.flatMap((v) => [v.de.x, v.vers.x])];
    const ys = [...figure.points.map((p) => p.y), ...vecteurs.flatMap((v) => [v.de.y, v.vers.y]), ...droites.map((d) => d.y)];
    const r = Math.max(courbes.length > 0 ? 6 : 7, ...xs.map(Math.abs), ...ys.map(Math.abs)) + 1;
    return { xMin: -r, xMax: r, yMin: -r, yMax: r };
  });
  let pas = $derived(cadre.xMax > 12 ? 5 : cadre.xMax > 8 ? 2 : 1);
  const e = (x, y) => versEcran(cadre, x, y);
  const n = (v) => Math.round(v * 10) / 10;

  // Le chemin d'une courbe : 120 points, le crayon levé hors du cadre ou là où f n'existe pas.
  function chemin(courbe) {
    let d = "", leve = true;
    const marge = (cadre.yMax - cadre.yMin) * 0.6;
    for (let i = 0; i <= 120; i++) {
      const x = cadre.xMin + ((cadre.xMax - cadre.xMin) * i) / 120;
      let y;
      try { y = courbe.f(x); } catch { y = NaN; }
      if (!Number.isFinite(y) || y > cadre.yMax + marge || y < cadre.yMin - marge) { leve = true; continue; }
      const q = e(x, y);
      d += (leve ? "M" : "L") + n(q.x) + " " + n(q.y);
      leve = false;
    }
    return d;
  }

  function fleche(de, vers) {
    const a = e(de.x, de.y), b = e(vers.x, vers.y);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const px = b.x - 9 * Math.cos(angle), py = b.y - 9 * Math.sin(angle);
    const qx = -Math.sin(angle) * 4.5, qy = Math.cos(angle) * 4.5;
    return { ligne: `M${n(a.x)} ${n(a.y)}L${n(px)} ${n(py)}`, pointe: `M${n(b.x)} ${n(b.y)}L${n(px + qx)} ${n(py + qy)}L${n(px - qx)} ${n(py - qy)}Z` };
  }
</script>

<svg viewBox="0 0 {LARGEUR} {LARGEUR}" role="img" aria-label={description}>
  <rect width={LARGEUR} height={LARGEUR} fill="#fffdf6" />
  {#each graduations(cadre.xMin, cadre.xMax, pas) as x (x)}
    <line x1={n(e(x, 0).x)} y1="0" x2={n(e(x, 0).x)} y2={LARGEUR} stroke={x === 0 ? "#1f2430" : "#e3e0d6"} stroke-width={x === 0 ? 1.6 : 1} />
    {#if x !== 0}<text x={n(e(x, 0).x)} y={n(e(0, 0).y + 13)} class="grad">{x}</text>{/if}
  {/each}
  {#each graduations(cadre.yMin, cadre.yMax, pas) as y (y)}
    <line x1="0" y1={n(e(0, y).y)} x2={LARGEUR} y2={n(e(0, y).y)} stroke={y === 0 ? "#1f2430" : "#e3e0d6"} stroke-width={y === 0 ? 1.6 : 1} />
    {#if y !== 0}<text x={n(e(0, 0).x - 4)} y={n(e(0, y).y + 4)} class="grad droite">{y}</text>{/if}
  {/each}
  {#each droites as d, i (i)}
    <line x1="0" y1={n(e(0, d.y).y)} x2={LARGEUR} y2={n(e(0, d.y).y)} stroke="#c8471f" stroke-width="2" stroke-dasharray="6 5" />
    <text x={LARGEUR - 6} y={n(e(0, d.y).y - 5)} class="grad droite">y = {d.y}</text>
  {/each}
  {#each courbes as c, i (i)}
    <path d={chemin(c)} fill="none" stroke={c.couleur ?? "#1d5fbf"} stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />
  {/each}
  {#each vecteurs as v, i (i)}
    {#if v.segment}
      <line x1={n(e(v.de.x, v.de.y).x)} y1={n(e(v.de.x, v.de.y).y)} x2={n(e(v.vers.x, v.vers.y).x)} y2={n(e(v.vers.x, v.vers.y).y)} stroke="#1d5fbf" stroke-width="2.4" />
    {:else}
      {@const fl = fleche(v.de, v.vers)}
      <path d={fl.ligne} stroke="#1d5fbf" stroke-width="3" fill="none" stroke-linecap="round" />
      <path d={fl.pointe} fill="#1d5fbf" />
      {#if v.nom}<text x={n((e(v.de.x, v.de.y).x + e(v.vers.x, v.vers.y).x) / 2 + 8)} y={n((e(v.de.x, v.de.y).y + e(v.vers.x, v.vers.y).y) / 2 - 6)} class="nom" fill="#1d5fbf">{v.nom}</text>{/if}
    {/if}
  {/each}
  {#each figure.points as p, i (p.nom + i)}
    <circle cx={n(e(p.x, p.y).x)} cy={n(e(p.x, p.y).y)} r={p.nom ? 6 : 5} fill={p.nom ? "#e5484d" : "#f2b705"} stroke={p.nom ? "#fff" : "#1f2430"} stroke-width={p.nom ? 2 : 1.5} />
    {#if p.nom}<text x={n(e(p.x, p.y).x + 8)} y={n(e(p.x, p.y).y - 8)} class="nom">{p.nom}</text>{/if}
  {/each}
</svg>

<style>
  svg { width: 100%; max-width: 320px; height: auto; display: block; border: 1px solid var(--trait); border-radius: 8px; background: #fffdf6; }
  .grad { font-size: 11px; fill: #5c6370; text-anchor: middle; }
  .grad.droite { text-anchor: end; }
  .nom { font-size: 14px; font-weight: 700; fill: #1f2430; }
</style>
