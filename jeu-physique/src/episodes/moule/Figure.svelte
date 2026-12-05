<!--
  LE MOULE — COMPOSANT « FIGURE »
  ===============================
  Dessine la figure d'une fiche. Une figure est une DONNÉE, pas un programme : la fiche dit
  quoi montrer, ce composant sait comment. Six sortes de figures (voir MOULE.md) :

    "dessin"  : un dessin libre, écrit en SVG dans la fiche ;
    "droite"  : une droite graduée, avec des points et des sauts (couchée ou debout) ;
    "grille"  : un quadrillage, avec des zones, des formes, des traits et des points ;
    "tableau" : un tableau de quelques lignes ;
    "barres"  : un diagramme en barres ;
    "film"    : une suite de dessins libres, qu'on fait défiler (6 décembre 2026, pour le
                collège) : un bouton lit le film, un curseur le fait avancer image par
                image. Il ne démarre jamais seul : la première image est une figure comme
                les autres, et le joueur décide ;
    "atelier" : une scène qu'on manipule du doigt, dans un moteur physique (src/ateliers,
                6 décembre 2026 au soir). Dessinée par Atelier.svelte, pas ici.

  LES COULEURS ne sont jamais écrites dans la fiche. Elle donne des CLASSES ("p" : plein,
  de la couleur de l'île ; "t" : un trait ; "rouge"…), et c'est ici qu'elles prennent leur
  couleur. La couleur de l'île arrive par « accent ».

  {@html …} écrit du texte tel quel dans la page. On ne s'en sert que pour le dessin libre,
  dont le texte vient du programme lui-même (jamais du réseau ni du joueur), et que
  contenus.test.js relit balise par balise.

  Utilisation :
    <Figure figure={etape.figure} accent="#e08a1a" />
-->
<script>
  import { ecrireLeNombre } from "./moule.js";
  import Atelier from "../../ateliers/Atelier.svelte";

  let {
    figure,                      // la figure de la fiche, ou null : rien n'est dessiné
    accent = "var(--action)",    // la couleur de l'île
    auObjectif = null            // pour un atelier : appelée quand son objectif est atteint
  } = $props();

  // Un nombre calculé peut traîner des miettes (0,30000000004) : on les balaie.
  const propre = (nombre) => Number(nombre.toFixed(6));

  // ---- La droite graduée ----------------------------------------------------------------
  let droite = $derived.by(() => {
    if (figure?.type !== "droite") return null;
    const { de, a, pas } = figure;
    const debout = figure.verticale === true;
    const nombre = Math.round((a - de) / pas) + 1;            // le nombre de graduations
    const tousLes = figure.etiquettes ?? Math.ceil(nombre / 13);
    const sauts = figure.sauts ?? [];
    const marques = figure.marques ?? [];
    if (debout) {
      // Debout : le plus grand nombre est en haut, comme sur un thermomètre.
      const longueur = Math.min(250, Math.max(150, (nombre - 1) * 22));
      const place = (v) => 16 + ((a - v) / (a - de)) * longueur;
      return {
        debout, largeur: 320, hauteur: longueur + 32, axe: 150, place,
        graduations: Array.from({ length: nombre }, (_, i) => {
          const v = propre(de + i * pas);
          return { v, ou: place(v), texte: i % tousLes === 0 ? ecrireLeNombre(v) : null };
        }),
        marques: marques.map((m) => ({ ...m, ou: place(m.x) })),
        sauts: sauts.map((s) => {
          const y1 = place(s.de), y2 = place(s.a);
          const sens = y2 > y1 ? 1 : -1;
          return {
            trace: `M96 ${y1}Q52 ${(y1 + y2) / 2} 96 ${y2}`,
            pointe: `M96 ${y2}l-9 ${-sens * 2}M96 ${y2}l-2 ${-sens * 9}`,
            texte: s.texte, tx: 66, ty: (y1 + y2) / 2 + 4,
          };
        }),
      };
    }
    const y0 = sauts.length > 0 ? 56 : 16;
    const place = (v) => 22 + ((v - de) / (a - de)) * 276;
    const avecTexte = marques.some((m) => m.texte);
    return {
      debout, largeur: 320, hauteur: y0 + (avecTexte ? 46 : 28), axe: y0, place,
      graduations: Array.from({ length: nombre }, (_, i) => {
        const v = propre(de + i * pas);
        return { v, ou: place(v), texte: i % tousLes === 0 ? ecrireLeNombre(v) : null };
      }),
      marques: marques.map((m) => ({ ...m, ou: place(m.x) })),
      sauts: sauts.map((s) => {
        const x1 = place(s.de), x2 = place(s.a);
        const sens = x2 > x1 ? 1 : -1;
        return {
          trace: `M${x1} ${y0 - 8}Q${(x1 + x2) / 2} ${y0 - 54} ${x2} ${y0 - 8}`,
          pointe: `M${x2} ${y0 - 8}l${-sens * 2} -9M${x2} ${y0 - 8}l${-sens * 9} -3`,
          texte: s.texte, tx: (x1 + x2) / 2, ty: y0 - 36,
        };
      }),
    };
  });

  // ---- Le quadrillage -------------------------------------------------------------------
  let grille = $derived.by(() => {
    if (figure?.type !== "grille") return null;
    const { colonnes, lignes } = figure;
    const [x0, y0] = figure.de ?? [0, 0];
    const chiffres = figure.graduations === true;
    const c = Math.min(30, Math.floor(288 / colonnes));       // le côté d'un carreau
    const gauche = chiffres ? 24 : 8;
    const haut = 18;      // de la place au-dessus, pour le nom d'un point posé tout en haut
    const X = (x) => gauche + (x - x0) * c;
    const Y = (y) => haut + (y0 + lignes - y) * c;
    // Une petite pointe de flèche au bout d'un segment.
    const pointe = ([xa, ya], [xb, yb]) => {
      const angle = Math.atan2(Y(yb) - Y(ya), X(xb) - X(xa));
      const aile = (ecart) => `${X(xb) - 9 * Math.cos(angle + ecart)} ${Y(yb) - 9 * Math.sin(angle + ecart)}`;
      return `M${aile(0.45)}L${X(xb)} ${Y(yb)}L${aile(-0.45)}`;
    };
    return {
      c, largeur: gauche + colonnes * c + 8, hauteur: haut + lignes * c + (chiffres ? 22 : 8),
      trame: figure.quadrillage !== false,
      verticales: Array.from({ length: colonnes + 1 }, (_, i) => ({ v: x0 + i, x: X(x0 + i) })),
      horizontales: Array.from({ length: lignes + 1 }, (_, i) => ({ v: y0 + i, y: Y(y0 + i) })),
      haut, bas: Y(y0), gauche, droite: X(x0 + colonnes), chiffres,
      // Les axes : tracés seulement si le zéro est à l'intérieur (quatre quadrants).
      axeX: x0 < 0 && x0 + colonnes > 0 ? X(0) : null,
      axeY: y0 < 0 && y0 + lignes > 0 ? Y(0) : null,
      zones: (figure.zones ?? []).map((z) => ({
        x: X(z.x), y: Y(z.y + z.hauteur), largeur: z.largeur * c, hauteur: z.hauteur * c,
        classe: z.classe ?? "q", texte: z.texte,
      })),
      polygones: (figure.polygones ?? []).map((p) => ({
        points: p.points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" "), classe: p.classe ?? "q",
      })),
      segments: (figure.segments ?? []).map((s) => ({
        x1: X(s.de[0]), y1: Y(s.de[1]), x2: X(s.a[0]), y2: Y(s.a[1]),
        // Un trait de couleur ("t-rouge") reste un trait : on lui garde la classe "t".
        classe: s.classe === undefined || s.classe === "t" ? "t" : s.classe === "d" ? "d" : "t " + s.classe,
        pointe: s.fleche ? pointe(s.de, s.a) : null,
      })),
      // Le nom d'un point s'écrit en haut à droite de lui ; à gauche s'il touche le bord droit.
      points: (figure.points ?? []).map((p) => ({
        x: X(p.x), y: Y(p.y), classe: p.classe ?? "e", texte: p.texte, aGauche: p.x > x0 + colonnes - 1,
      })),
    };
  });

  // ---- Les barres -----------------------------------------------------------------------
  let barres = $derived.by(() => {
    if (figure?.type !== "barres") return null;
    const liste = figure.barres;
    const max = Math.max(...liste.map((b) => b.valeur));
    const pas = 300 / liste.length;
    const largeur = Math.min(46, pas - 10);
    return liste.map((b, i) => {
      const hauteur = (b.valeur / max) * 110;
      return {
        x: 10 + i * pas + (pas - largeur) / 2, y: 136 - hauteur, largeur, hauteur,
        milieu: 10 + i * pas + pas / 2, nom: b.nom, classe: b.classe ?? "p",
        valeur: ecrireLeNombre(b.valeur) + (figure.unite ? " " + figure.unite : ""),
      };
    });
  });

  // Les cases du tableau à surligner : "ligne,colonne".
  let surlignees = $derived(new Set((figure?.surligner ?? []).map(([l, c]) => l + "," + c)));

  // ---- Le film --------------------------------------------------------------------------
  let image = $state(0);              // l'image affichée
  let enLecture = $state(false);      // le film défile-t-il ?
  let minuteur = null;                // ce qui fait avancer le film (setInterval)
  let derniere = $derived(figure?.type === "film" ? figure.images.length - 1 : 0);
  let legende = $derived(figure?.type === "film" ? (figure.legendes?.[image] ?? (image + 1) + " / " + figure.images.length) : "");

  function arreter() {
    if (minuteur !== null) clearInterval(minuteur);
    minuteur = null;
    enLecture = false;
  }
  // Lit le film : une image à la fois, sur « duree » millisecondes en tout (3 s par défaut).
  // Arrivé à la fin, il s'arrête (ou repart au début si la fiche dit « boucle »).
  function lireOuPauser() {
    if (enLecture) { arreter(); return; }
    if (image >= derniere) image = 0;
    enLecture = true;
    const pas = (figure.duree ?? 3000) / derniere;
    minuteur = setInterval(() => {
      if (image < derniere) image += 1;
      else if (figure.boucle) image = 0;
      else arreter();
    }, pas);
  }
  // Quand le composant disparaît, le minuteur aussi.
  $effect(() => () => arreter());
</script>

{#if figure}
  <div class="figure" style:--accent={accent}>
    {#if figure.type === "dessin"}
      <svg viewBox={`0 0 ${figure.vue[0]} ${figure.vue[1]}`} style:max-width={Math.round(figure.vue[0] * 1.2) + "px"}
           role="img" aria-label={figure.alt}>{@html figure.svg}</svg>

    {:else if droite !== null && !droite.debout}
      <svg viewBox={`0 0 ${droite.largeur} ${droite.hauteur}`} role="img" aria-label={figure.alt}>
        <line class="t" x1="10" y1={droite.axe} x2="310" y2={droite.axe} />
        {#each droite.graduations as g (g.v)}
          <line class="t fin" x1={g.ou} y1={droite.axe - 5} x2={g.ou} y2={droite.axe + 5} />
          {#if g.texte !== null}<text x={g.ou} y={droite.axe + 20} text-anchor="middle">{g.texte}</text>{/if}
        {/each}
        {#each droite.sauts as saut, i (i)}
          <path class="t t-accent" d={saut.trace} />
          <path class="t t-accent" d={saut.pointe} />
          {#if saut.texte}<text class="gras" x={saut.tx} y={saut.ty} text-anchor="middle">{saut.texte}</text>{/if}
        {/each}
        {#each droite.marques as m, i (i)}
          <circle class={m.classe ?? "p"} cx={m.ou} cy={droite.axe} r="6" />
          {#if m.texte}<text class="gras" x={m.ou} y={droite.axe + 38} text-anchor="middle">{m.texte}</text>{/if}
        {/each}
      </svg>

    {:else if droite !== null}
      <svg viewBox={`0 0 ${droite.largeur} ${droite.hauteur}`} style:max-width="340px" role="img" aria-label={figure.alt}>
        <line class="t" x1={droite.axe} y1="6" x2={droite.axe} y2={droite.hauteur - 6} />
        {#each droite.graduations as g (g.v)}
          <line class="t fin" x1={droite.axe - 5} y1={g.ou} x2={droite.axe + 5} y2={g.ou} />
          {#if g.texte !== null}<text x={droite.axe - 12} y={g.ou + 4.5} text-anchor="end">{g.texte}</text>{/if}
        {/each}
        {#each droite.sauts as saut, i (i)}
          <path class="t t-accent" d={saut.trace} />
          <path class="t t-accent" d={saut.pointe} />
          {#if saut.texte}<text class="gras" x={saut.tx} y={saut.ty} text-anchor="end">{saut.texte}</text>{/if}
        {/each}
        {#each droite.marques as m, i (i)}
          <circle class={m.classe ?? "p"} cx={droite.axe} cy={m.ou} r="6" />
          {#if m.texte}<text class="gras" x={droite.axe + 14} y={m.ou + 4.5}>{m.texte}</text>{/if}
        {/each}
      </svg>

    {:else if grille !== null}
      <svg viewBox={`0 0 ${grille.largeur} ${grille.hauteur}`} style:max-width={Math.round(grille.largeur * 1.15) + "px"}
           role="img" aria-label={figure.alt}>
        {#each grille.zones as z, i (i)}
          <rect class={z.classe} x={z.x} y={z.y} width={z.largeur} height={z.hauteur} />
        {/each}
        {#each grille.polygones as p, i (i)}
          <polygon class={p.classe} points={p.points} />
        {/each}
        {#if grille.trame}
          {#each grille.verticales as v (v.v)}
            <line class="trame" x1={v.x} y1={grille.haut} x2={v.x} y2={grille.bas} />
          {/each}
          {#each grille.horizontales as h (h.v)}
            <line class="trame" x1={grille.gauche} y1={h.y} x2={grille.droite} y2={h.y} />
          {/each}
        {/if}
        {#if grille.axeX !== null}<line class="t" x1={grille.axeX} y1={grille.haut} x2={grille.axeX} y2={grille.bas} />{/if}
        {#if grille.axeY !== null}<line class="t" x1={grille.gauche} y1={grille.axeY} x2={grille.droite} y2={grille.axeY} />{/if}
        {#if grille.chiffres}
          {#each grille.verticales as v (v.v)}
            <text class="petit" x={v.x} y={grille.bas + 15} text-anchor="middle">{ecrireLeNombre(v.v)}</text>
          {/each}
          {#each grille.horizontales as h (h.v)}
            <text class="petit" x={grille.gauche - 6} y={h.y + 4} text-anchor="end">{ecrireLeNombre(h.v)}</text>
          {/each}
        {/if}
        {#each grille.zones as z, i (i)}
          {#if z.texte}<text class="gras" x={z.x + z.largeur / 2} y={z.y + z.hauteur / 2 + 5} text-anchor="middle">{z.texte}</text>{/if}
        {/each}
        {#each grille.segments as s, i (i)}
          <line class={s.classe} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
          {#if s.pointe !== null}<path class={s.classe} d={s.pointe} />{/if}
        {/each}
        {#each grille.points as p, i (i)}
          <circle class={p.classe} cx={p.x} cy={p.y} r="5" />
          {#if p.texte}<text class="gras" x={p.x + (p.aGauche ? -8 : 8)} y={p.y - 7} text-anchor={p.aGauche ? "end" : "start"}>{p.texte}</text>{/if}
        {/each}
      </svg>

    {:else if figure.type === "tableau"}
      <!-- Un vrai tableau : un lecteur d'écran le lit case par case. -->
      <table aria-label={figure.alt}>
        {#if figure.entetes}
          <thead><tr>{#each figure.entetes as entete, i (i)}<th>{entete}</th>{/each}</tr></thead>
        {/if}
        <tbody>
          {#each figure.lignes as ligne, l (l)}
            <tr>
              {#each ligne as texte, c (c)}
                <td class:surlignee={surlignees.has(l + "," + c)}>{texte}</td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>

    {:else if figure.type === "atelier"}
      <Atelier {figure} accent={accent.startsWith("var(") ? "#1d5fbf" : accent} {auObjectif} />

    {:else if figure.type === "film"}
      <div class="film">
        <svg viewBox={`0 0 ${figure.vue[0]} ${figure.vue[1]}`} style:max-width={Math.round(figure.vue[0] * 1.2) + "px"}
             role="img" aria-label={figure.alt}>{@html figure.images[image]}</svg>
        <div class="commandes">
          <button type="button" class="lecture" onclick={lireOuPauser} aria-label={enLecture ? "Mettre le film en pause" : "Lire le film"}>{enLecture ? "❚❚" : "▶"}</button>
          <input type="range" min="0" max={derniere} step="1" bind:value={image} oninput={arreter} aria-label="Image du film" />
          <span class="legende">{legende}</span>
        </div>
      </div>

    {:else if barres !== null}
      <svg viewBox="0 0 320 162" role="img" aria-label={figure.alt}>
        <line class="t" x1="6" y1="136" x2="314" y2="136" />
        {#each barres as b, i (i)}
          <rect class={b.classe} x={b.x} y={b.y} width={b.largeur} height={b.hauteur} />
          <text class="gras petit" x={b.milieu} y={b.y - 5} text-anchor="middle">{b.valeur}</text>
          <text class="petit" x={b.milieu} y="152" text-anchor="middle">{b.nom}</text>
        {/each}
      </svg>
    {/if}
  </div>
{/if}

<style>
  .figure {
    display: flex;
    justify-content: center;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 12px;
    padding: 8px;
  }

  svg {
    display: block;
    width: 100%;
    max-width: 420px;
    height: auto;
  }

  /* Les classes des figures. :global(…) : ces règles valent aussi pour le dessin libre,
     qui est écrit dans la fiche et pas dans ce fichier. */
  .figure :global(.t) { fill: none; stroke: var(--encre); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .figure :global(.d) { fill: none; stroke: var(--encre-douce); stroke-width: 1.5; stroke-dasharray: 5 4; stroke-linecap: round; }
  .figure :global(.p) { fill: var(--accent); stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.q) { fill: color-mix(in srgb, var(--accent) 28%, #ffffff); stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.e) { fill: var(--encre); stroke: none; }
  .figure :global(.c) { fill: #ffffff; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .figure :global(.rouge) { fill: #d1495b; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.bleu) { fill: #4a90d9; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.vert) { fill: #3fae7c; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.jaune) { fill: #f2c14e; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.gris) { fill: #d9d5cb; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.eau) { fill: #a9d8ea; stroke: var(--encre); stroke-width: 1.5; stroke-linejoin: round; }
  .figure :global(.t-rouge) { stroke: #c62828; }
  .figure :global(.t-bleu) { stroke: #1d5fbf; }
  .figure :global(.t-vert) { stroke: #1b7f55; }
  .figure :global(.t-accent) { stroke: var(--accent); }
  .figure :global(.epais) { stroke-width: 4; }
  .figure :global(.fin) { stroke-width: 1; }

  /* Le texte : toujours plein, jamais cerné. */
  .figure :global(text) { fill: var(--encre); stroke: none; font-size: 13px; font-family: inherit; }
  .figure :global(text.gras), .figure :global(tspan.gras) { font-weight: 700; }
  .figure :global(text.petit), .figure :global(tspan.petit) { font-size: 10.5px; }
  .figure :global(text.doux), .figure :global(tspan.doux) { fill: var(--encre-douce); }
  .figure :global(text.rouge), .figure :global(tspan.rouge) { fill: #c62828; stroke: none; }
  .figure :global(text.bleu), .figure :global(tspan.bleu) { fill: #1d5fbf; stroke: none; }
  .figure :global(text.vert), .figure :global(tspan.vert) { fill: #1b7f55; stroke: none; }
  .figure :global(text.blanc), .figure :global(tspan.blanc) { fill: #ffffff; stroke: none; }

  .trame { stroke: var(--trait); stroke-width: 1; }

  /* Le film : le dessin, puis une ligne de commandes. */
  .film { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .commandes { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 420px; }
  .lecture { flex: none; width: 44px; height: 40px; border-radius: 10px; border: 2px solid var(--action); background: var(--carte); color: var(--action); font-size: 16px; font-weight: 700; cursor: pointer; }
  .lecture:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
  .commandes input { flex: 1; min-width: 0; accent-color: var(--action); }
  .legende { flex: none; min-width: 72px; text-align: right; font-size: 13px; font-variant-numeric: tabular-nums; color: var(--encre-douce); }

  table { border-collapse: collapse; font-size: 15px; }
  th, td { border: 1px solid var(--trait); padding: 6px 10px; text-align: center; }
  th { background: color-mix(in srgb, var(--accent) 22%, #ffffff); font-weight: 700; }
  td.surlignee { background: color-mix(in srgb, var(--accent) 34%, #ffffff); font-weight: 700; }
</style>
