<!--
  COMPOSANT « NUAGE DE POINTS »
  =============================
  POURQUOI UN SECOND GRAPHIQUE ? Le jeu a déjà un composant Graphique.svelte, celui de
  l'épisode 1 : il part toujours de zéro et ne connaît que des valeurs positives. Ici, la
  position de la masse passe sous zéro, il faut superposer deux séries (le film et la
  règle) et suivre une animation. Plutôt que de compliquer un composant dont se servent
  une dizaine de scènes, celui-ci est à part.

  Un cadre, deux axes gradués, et des points. Chaque SÉRIE de points a son nom, sa couleur
  et sa forme (un rond plein ou un anneau), pour qu'on les distingue sans compter sur la
  couleur seule. Une légende, sous le dessin, les nomme en toutes lettres.

  On peut aussi lui demander :
    - de RELIER les points d'une série par des segments (c'est un choix : entre deux
      points, le calcul par petits pas ne dit rien) ;
    - de mettre en avant UN SEGMENT, avec le chemin horizontal et le chemin vertical qui
      vont d'un point à l'autre : c'est l'image d'une vitesse, « de combien ça monte quand
      le temps avance » ;
    - de tracer un CURSEUR vertical, pour montrer où en est une animation.

  Un point qui tombe hors du cadre n'est pas dessiné ; la légende dit combien il y en a.

  Utilisation :
    <NuageDePoints titreX="temps (s)" titreY="position (cm)"
                   bornes={{ xMin: 0, xMax: 1, yMin: -6, yMax: 6 }}
                   series={[{ nom: "le film", couleur: "lue", points: [{ x: 0, y: 5 }, …] }]}
                   segment={{ de: { x: 0, y: 5 }, a: { x: 0.05, y: 4.75 }, etiquette: "pente : −5,00 cm/s" }} />

  Les calculs (bornes, graduations, échelles) sont dans src/lib/graphique.js.
-->
<script>
  import { formaterNombre } from "../lib/valeurs.js";
  import {
    bornesDesPoints, graduations, pasRond, decimalesDuPas, fabriquerLEchelle, dansLeCadre
  } from "../lib/graphique.js";

  let {
    series,                 // les séries de points, dans l'ordre où on les dessine :
                            //   [{ nom,        le nom écrit dans la légende
                            //      points,     [{ x, y }, …]
                            //      couleur,    "lue", "calculee" ou "action" (les couleurs du jeu)
                            //      creux,      true : des anneaux ; sinon des ronds pleins
                            //      relier,     true : les points sont reliés par des segments
                            //      ligne,      true : on ne dessine QUE la ligne, sans les points
                            //                  (pour la courbe d'une formule, faite de points très serrés)
                            //      rayon }]    la taille des points (facultatif)
    titreX = "",            // le titre de l'axe horizontal, avec son unité
    titreY = "",            // le titre de l'axe vertical, avec son unité
    bornes = null,          // { xMin, xMax, yMin, yMax } pour fixer le cadre ; null : il s'ajuste aux points
    segment = null,         // { de: { x, y }, a: { x, y }, etiquette } : le segment mis en avant, ou null
    curseurX = null,        // l'abscisse d'un trait vertical, ou null
    hauteur = 200,          // la hauteur du dessin, dans ses propres unités (sa largeur vaut 360)
    description = "Un graphique."     // ce que lit un lecteur d'écran à la place du dessin
  } = $props();

  // ---- Les mesures du dessin, en points du dessin -------------------------------------
  const LARGEUR = 360;
  const GAUCHE = 40;        // le bord gauche du cadre (la place des nombres de l'axe vertical)
  const DROITE = 350;       // le bord droit du cadre
  const HAUT = 16;          // le bord haut du cadre (au-dessus : le titre de l'axe vertical)
  // Le bord bas du cadre dépend de la hauteur demandée : en dessous, il faut 34 unités
  // pour les nombres de l'axe et son titre.
  // svelte-ignore state_referenced_locally
  const BAS = hauteur - 34;

  // La taille des points d'une série : celle qu'elle demande, sinon 4,2 pour un anneau
  // et 2,6 pour un rond plein.
  function rayonDe(serie) {
    if (serie.rayon !== undefined) return serie.rayon;
    return serie.creux ? 4.2 : 2.6;
  }

  // Un nom unique pour la découpe du cadre : deux graphiques sur la même page ne doivent
  // pas se la partager. Math.random() donne un nombre au hasard, écrit ici en lettres.
  const decoupe = "cadre-" + Math.random().toString(36).slice(2);

  // Le cadre : celui qu'on nous donne, sinon celui qui contient tous les points.
  let cadre = $derived.by(() => {
    if (bornes !== null) return bornes;
    const trouve = bornesDesPoints(series.flatMap((serie) => serie.points));
    if (trouve === null) return { xMin: 0, xMax: 1, yMin: 0, yMax: 1 };
    // Si tous les points ont la même abscisse (ou la même ordonnée), on élargit un peu.
    return {
      xMin: trouve.xMin, xMax: trouve.xMax > trouve.xMin ? trouve.xMax : trouve.xMin + 1,
      yMin: trouve.yMin, yMax: trouve.yMax > trouve.yMin ? trouve.yMax : trouve.yMin + 1,
    };
  });

  // Les deux échelles : d'une valeur à une position sur le dessin.
  let enX = $derived(fabriquerLEchelle(cadre.xMin, cadre.xMax, GAUCHE, DROITE));
  let enY = $derived(fabriquerLEchelle(cadre.yMin, cadre.yMax, BAS, HAUT));     // le bas d'abord : y monte

  // Les graduations des deux axes, et le nombre de décimales pour les écrire.
  let gradX = $derived(graduations(cadre.xMin, cadre.xMax));
  let gradY = $derived(graduations(cadre.yMin, cadre.yMax));
  let decimalesX = $derived(decimalesDuPas(pasRond(cadre.xMax - cadre.xMin)));
  let decimalesY = $derived(decimalesDuPas(pasRond(cadre.yMax - cadre.yMin)));

  // Écrit un nombre à la française, avec le vrai signe moins.
  function ecrire(nombre, decimales) {
    return formaterNombre(nombre, decimales).replace("-", "−");
  }

  // Combien de points tombent hors du cadre, toutes séries confondues ?
  let horsCadre = $derived(
    series.reduce((total, serie) => total + serie.points.filter((p) => !dansLeCadre(p, cadre)).length, 0)
  );

  // Le tracé qui relie les points d'une série : « x,y x,y x,y ». Un point parti à des
  // distances énormes (une règle qui s'emballe peut donner des milliards) est ramené à
  // 100 000 unités du dessin : au-delà, certains navigateurs dessinent mal. La découpe du
  // cadre cache de toute façon ce qui dépasse.
  function trace(points) {
    const borne = (v) => Math.max(-100000, Math.min(100000, v));
    return points
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p) => borne(enX(p.x)) + "," + borne(enY(p.y)))
      .join(" ");
  }
</script>

<figure class="nuage">
  <svg class="dessin" viewBox="0 0 {LARGEUR} {hauteur}" role="img" aria-label={description}>
    <!-- La découpe : rien de ce qui est dessiné « dans le cadre » ne peut en sortir. -->
    <defs>
      <clipPath id={decoupe}>
        <rect x={GAUCHE} y={HAUT} width={DROITE - GAUCHE} height={BAS - HAUT} />
      </clipPath>
    </defs>

    <!-- Le quadrillage et les nombres de l'axe horizontal. -->
    {#each gradX as valeur (valeur)}
      <line x1={enX(valeur)} y1={HAUT} x2={enX(valeur)} y2={BAS} class="quadrillage" />
      <text x={enX(valeur)} y={BAS + 12} class="nombre" text-anchor="middle">{ecrire(valeur, decimalesX)}</text>
    {/each}
    <!-- Le quadrillage et les nombres de l'axe vertical. La ligne du zéro est plus marquée. -->
    {#each gradY as valeur (valeur)}
      <line x1={GAUCHE} y1={enY(valeur)} x2={DROITE} y2={enY(valeur)} class={valeur === 0 ? "zero" : "quadrillage"} />
      <text x={GAUCHE - 4} y={enY(valeur) + 3} class="nombre" text-anchor="end">{ecrire(valeur, decimalesY)}</text>
    {/each}
    <rect x={GAUCHE} y={HAUT} width={DROITE - GAUCHE} height={BAS - HAUT} class="cadre" />

    <!-- Les titres des axes. -->
    <text x={DROITE} y={hauteur - 6} class="titre" text-anchor="end">{titreX}</text>
    <text x="4" y="10" class="titre" text-anchor="start">{titreY}</text>

    <!-- Les TRAITS sont découpés par le cadre : un trait qui part très loin s'arrête au bord. -->
    <g clip-path="url(#{decoupe})">
      {#if curseurX !== null}
        <line x1={enX(curseurX)} y1={HAUT} x2={enX(curseurX)} y2={BAS} class="curseur" />
      {/if}
      {#each series as serie (serie.nom)}
        {#if serie.relier || serie.ligne}
          <polyline points={trace(serie.points)} class="lien s-{serie.couleur}" class:courbe={serie.ligne} />
        {/if}
      {/each}
    </g>

    <!-- Les POINTS ne sont pas découpés : un point posé juste sur le bord du cadre (à
         l'instant 0, par exemple) doit rester un rond entier. Ceux qui sont hors du cadre
         ne sont simplement pas dessinés. -->
    {#each series as serie (serie.nom)}
      {#each serie.ligne ? [] : serie.points as point, i (i)}
        {#if dansLeCadre(point, cadre)}
          <!-- Un anneau (creux) ou un rond plein : la forme distingue les séries. -->
          <circle cx={enX(point.x)} cy={enY(point.y)} r={rayonDe(serie)}
                  class="point s-{serie.couleur}" class:creux={serie.creux} />
        {/if}
      {/each}
    {/each}

    <!-- Le segment mis en avant : le chemin horizontal, le chemin vertical, puis le segment. -->
    {#if segment !== null}
      <g clip-path="url(#{decoupe})">
        <line x1={enX(segment.de.x)} y1={enY(segment.de.y)} x2={enX(segment.a.x)} y2={enY(segment.de.y)} class="marche" />
        <line x1={enX(segment.a.x)} y1={enY(segment.de.y)} x2={enX(segment.a.x)} y2={enY(segment.a.y)} class="marche" />
        <line x1={enX(segment.de.x)} y1={enY(segment.de.y)} x2={enX(segment.a.x)} y2={enY(segment.a.y)} class="segment" />
      </g>
    {/if}
  </svg>

  <!-- La légende, en toutes lettres. -->
  <figcaption>
    {#each series as serie (serie.nom)}
      <span class="entree">
        <svg viewBox="0 0 12 12" class="pastille" aria-hidden="true">
          {#if serie.ligne}
            <line x1="0" y1="6" x2="12" y2="6" class="lien courbe s-{serie.couleur}" />
          {:else}
            <circle cx="6" cy="6" r={serie.creux ? 4.2 : 3} class="point s-{serie.couleur}" class:creux={serie.creux} />
          {/if}
        </svg>
        {serie.nom}
      </span>
    {/each}
    {#if segment !== null && segment.etiquette}
      <span class="entree"><span class="trait" aria-hidden="true"></span>{segment.etiquette}</span>
    {/if}
    {#if horsCadre > 0}
      <span class="entree hors">{horsCadre} {horsCadre === 1 ? "point est" : "points sont"} hors du cadre</span>
    {/if}
  </figcaption>
</figure>

<style>
  .nuage {
    margin: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .dessin {
    width: 100%;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
  }
  .quadrillage { stroke: var(--trait); stroke-width: 0.6; }
  .zero { stroke: var(--encre-douce); stroke-width: 0.9; }
  .cadre { fill: none; stroke: var(--encre-douce); stroke-width: 0.8; }
  .nombre { font-size: 9px; fill: var(--encre-douce); }
  .titre { font-size: 9px; fill: var(--encre); }
  .curseur { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .lien { fill: none; stroke-width: 1.2; }
  .lien.courbe { stroke-width: 2; }          /* la courbe d'une formule : un trait plus franc */
  .point { stroke-width: 1.6; }
  /* Les couleurs des séries reprennent celles de l'origine des valeurs dans le jeu. */
  .s-lue { fill: var(--lue); stroke: var(--lue); }
  .s-calculee { fill: var(--calculee); stroke: var(--calculee); }
  .s-action { fill: var(--action); stroke: var(--action); }
  .lien.s-lue, .lien.s-calculee, .lien.s-action { fill: none; }
  .point.creux { fill: none; }
  .marche { stroke: var(--repere); stroke-width: 1; stroke-dasharray: 3 2; }
  .segment { stroke: var(--repere); stroke-width: 2.4; stroke-linecap: round; }
  figcaption {
    display: flex;
    flex-wrap: wrap;                 /* les entrées passent à la ligne si elles ne tiennent pas */
    gap: 4px 12px;
    font-size: 12px;
    color: var(--encre-douce);
  }
  .entree { display: inline-flex; align-items: center; gap: 4px; }
  .pastille { width: 12px; height: 12px; }
  .trait { display: inline-block; width: 14px; height: 0; border-top: 2.4px solid var(--repere); }
  .hors { color: var(--calculee); }
</style>
