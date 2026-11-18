<!--
  COMPOSANT « COURBES EN FONCTION DU TEMPS »
  ==========================================
  Trace l'écart d'une masse à sa position de repos au fil du temps : une courbe par
  mesure. Plusieurs courbes sont superposées pour être comparées.

  LES AXES
    - horizontal : le temps, en secondes, de 0 à tMax ;
    - vertical   : l'écart, en centimètres. Il est dessiné DANS LE MÊME SENS QUE LE
      MONTAGE : vers le bas quand la masse est plus bas que sa position de repos.
      Le trait horizontal du milieu est la position de repos (écart nul).

  Chaque courbe a une couleur ET un style de trait différents : on ne dépend jamais de
  la couleur seule pour les distinguer.

  Comme les autres dessins, celui-ci a ses propres unités (viewBox de 300 sur 170).
-->
<script>
  import { formaterNombre } from "../lib/valeurs.js";

  let {
    courbes = [],       // [{ points: [{ t, x }, …], sorte: "a" | "b" | "c", nom: "2,0 cm" }, …]
    tMax = 2,           // la durée montrée, en secondes
    xMax = 6,           // le plus grand écart montré, en centimètres (de chaque côté du repos)
    instants = [],      // des instants à marquer par un trait vertical pointillé, en secondes
    pasT = 0.5          // l'écart entre deux graduations de l'axe du temps, en secondes
  } = $props();

  // Le cadre du tracé à l'intérieur du dessin.
  const GAUCHE = 34;
  const DROITE = 292;
  const HAUT = 10;
  const BAS = 138;
  const MILIEU = (HAUT + BAS) / 2;    // la hauteur de la position de repos

  // Transforme un temps, puis un écart, en position dans le dessin.
  function px(t) { return GAUCHE + (t / tMax) * (DROITE - GAUCHE); }
  // Écart positif = plus bas : on AJOUTE, puisque l'axe y du dessin pointe vers le bas.
  function py(x) { return MILIEU + (x / xMax) * ((BAS - HAUT) / 2); }

  // Les graduations de l'axe du temps.
  let gradT = $derived(Array.from({ length: Math.floor(tMax / pasT + 1e-9) + 1 }, (_, i) => i * pasT));

  // La liste des points d'une courbe, sous la forme "x1,y1 x2,y2 …" attendue par <polyline>.
  function trace(points) {
    return points.map((p) => px(p.t).toFixed(1) + "," + py(p.x).toFixed(1)).join(" ");
  }
</script>

<svg viewBox="0 0 300 170" class="courbes" role="img"
     aria-label="Courbes de l'écart à la position de repos en fonction du temps">

  <!-- Les graduations du temps et leurs nombres. -->
  {#each gradT as t (t)}
    <line x1={px(t)} y1={HAUT} x2={px(t)} y2={BAS} class="quadrillage" />
    <text x={px(t)} y={BAS + 12} class="nombre-t">{formaterNombre(t, 1)}</text>
  {/each}

  <!-- Les deux limites de l'écart, et la position de repos au milieu. -->
  <line x1={GAUCHE} y1={py(-xMax)} x2={DROITE} y2={py(-xMax)} class="quadrillage" />
  <line x1={GAUCHE} y1={py(xMax)} x2={DROITE} y2={py(xMax)} class="quadrillage" />
  <line x1={GAUCHE} y1={MILIEU} x2={DROITE} y2={MILIEU} class="repos" />
  <text x={GAUCHE - 4} y={MILIEU + 3} class="nombre-x">repos</text>
  <text x={GAUCHE - 4} y={py(-xMax) + 6} class="nombre-x">haut</text>
  <text x={GAUCHE - 4} y={py(xMax)} class="nombre-x">bas</text>

  <!-- Le cadre et la légende de l'axe du temps. -->
  <line x1={GAUCHE} y1={HAUT} x2={GAUCHE} y2={BAS} class="axe" />
  <text x={(GAUCHE + DROITE) / 2} y="164" class="titre">temps écoulé depuis le lâcher (s)</text>

  <!-- Les instants marqués : là où les courbes sont comparées. -->
  {#each instants as t (t)}
    <line x1={px(t)} y1={HAUT} x2={px(t)} y2={BAS} class="instant" />
  {/each}

  <!-- Les courbes. -->
  {#each courbes as courbe (courbe.sorte)}
    <polyline points={trace(courbe.points)} class="courbe {courbe.sorte}" />
  {/each}
</svg>

<!-- La légende : un petit trait du même style que la courbe, puis son nom. -->
{#if courbes.length > 0}
  <ul class="legende">
    {#each courbes as courbe (courbe.sorte)}
      <li>
        <svg viewBox="0 0 26 8" class="echantillon"><line x1="1" y1="4" x2="25" y2="4" class="courbe {courbe.sorte}" /></svg>
        {courbe.nom}
      </li>
    {/each}
  </ul>
{/if}

<style>
  .courbes {
    display: block;
    width: 100%;
    height: auto;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 8px;
  }

  .quadrillage { stroke: #e3dfd4; stroke-width: 0.6; }
  .axe         { stroke: var(--encre); stroke-width: 1.4; }
  .repos       { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .instant     { stroke: var(--action); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .nombre-t    { font-size: 8.5px; text-anchor: middle; fill: var(--encre-douce); }
  .nombre-x    { font-size: 8px; text-anchor: end; fill: var(--encre-douce); font-style: italic; }
  .titre       { font-size: 9.5px; text-anchor: middle; fill: var(--encre); }

  /* Trois courbes au plus : chacune a sa couleur et son style de trait. */
  .courbe   { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .courbe.a { stroke: #1d5fbf; }
  .courbe.b { stroke: #d97706; stroke-dasharray: 6 3; }
  .courbe.c { stroke: #6a3fa0; stroke-dasharray: 2 3; }

  .legende {
    display: flex;
    flex-wrap: wrap;            /* les noms passent à la ligne s'ils manquent de place */
    gap: 4px 14px;
    margin: 6px 0 0 0;
    padding: 0;
    list-style: none;           /* pas de puce devant chaque nom */
    font-size: 12px;
  }

  .legende li {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .echantillon {
    width: 26px;
    height: 8px;
  }
</style>
