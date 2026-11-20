<!--
  ÉPISODES 6a ET 6b — LE PENDULE, VU DE FACE
  ==========================================
  Une bille au bout d'un fil, accroché à un point fixe. À gauche, une règle verticale qui se
  lit depuis le point d'attache (pour la longueur du fil) ; sous le point d'attache, un petit
  rapporteur (pour l'écart). Le fil peut mesurer de 10 à 100 cm.

  Ce composant ne fait que DESSINER un instant : la scène lui donne l'angle et la longueur.
  ÉCHELLE : 2,4 points de dessin par centimètre (un fil de 1 m fait 240 points).
-->
<script>
  let {
    longueur = 25,          // la longueur du fil, en cm
    angle = 0,              // l'angle du fil avec la verticale, en degrés (positif à droite)
    masse = 100,            // la masse de la bille, en g (elle change sa taille sur le dessin)
    clou = null,            // (6b) la distance du clou sous le point d'attache, en cm, ou null
    ligneCD = null,         // (6b) la hauteur de la ligne CD au-dessus de la position de repos, en cm
    trace = []              // (6b) des points déjà parcourus par la bille, en points de dessin
  } = $props();

  const ECHELLE = 2.4;
  const X0 = 170;
  const Y0 = 18;

  let rayon = $derived(masse >= 100 ? 8 : 6);
  // Le rayon du rapporteur, en points de dessin : les trois quarts du fil, sans dépasser 60.
  let rapporteur = $derived(Math.min(60, longueur * ECHELLE * 0.75));

  // La position de la bille. Avec un clou (6b), quand le fil est passé de l'autre côté, il
  // pivote autour du clou : la scène donne alors un angle « côté clou » (voir 6b).
  let bille = $derived.by(() => {
    const a = (angle * Math.PI) / 180;
    if (clou !== null && angle < 0) {
      // Du côté du clou (à gauche) : le fil part du clou, avec la longueur restante.
      const reste = longueur - clou;
      return { x: X0 + reste * ECHELLE * Math.sin(a), y: Y0 + clou * ECHELLE + reste * ECHELLE * Math.cos(a), pivotY: Y0 + clou * ECHELLE };
    }
    return { x: X0 + longueur * ECHELLE * Math.sin(a), y: Y0 + longueur * ECHELLE * Math.cos(a), pivotY: Y0 };
  });

  // Les graduations de la règle : tous les 10 cm, un nombre tous les 20 cm.
  const GRADUATIONS = Array.from({ length: 11 }, (_, i) => i * 10);
  let hauteurDuDessin = $derived(Math.max(130, Y0 + longueur * ECHELLE + 24));
</script>

<svg viewBox={"0 0 300 " + hauteurDuDessin} class="pendule" role="img"
     aria-label={"Un pendule de " + longueur + " cm, écarté de " + Math.round(Math.abs(angle)) + " degrés"}>
  <!-- Le support et le point d'attache. -->
  <line x1={X0 - 40} y1={Y0 - 6} x2={X0 + 40} y2={Y0 - 6} class="support" />
  <circle cx={X0} cy={Y0} r="2.5" class="attache" />

  <!-- La règle verticale, à gauche, qui part de la hauteur du point d'attache. -->
  <rect x="18" y={Y0} width="16" height={Math.min(100, longueur + 6) * ECHELLE} class="regle" />
  {#each GRADUATIONS.filter((cm) => cm <= longueur + 6) as cm (cm)}
    <line x1="34" y1={Y0 + cm * ECHELLE} x2="27" y2={Y0 + cm * ECHELLE} class="graduation" />
    {#if cm % 20 === 0}<text x="16" y={Y0 + cm * ECHELLE + 3} class="nombre">{cm}</text>{/if}
  {/each}
  <!-- Le repère de longueur : du point d'attache au centre de la bille, au repos. -->
  <line x1="36" y1={Y0 + longueur * ECHELLE} x2={X0 - 12} y2={Y0 + longueur * ECHELLE} class="repere" />

  <!-- La verticale (la position de repos) et le petit rapporteur. -->
  <line x1={X0} y1={Y0} x2={X0} y2={Y0 + longueur * ECHELLE + 10} class="verticale" />
  <!-- Le rapporteur : un arc dont le rayon suit la longueur du fil (moins long que lui). -->
  <path d={"M " + (X0 - rapporteur * 0.5) + " " + (Y0 + rapporteur * 0.866) + " A " + rapporteur + " " + rapporteur + " 0 0 0 " + (X0 + rapporteur * 0.5) + " " + (Y0 + rapporteur * 0.866)} class="rapporteur" />
  <!-- Pas d'angle affiché quand le fil s'enroule autour du clou (6b) : ce n'est plus un écart. -->
  {#if Math.abs(angle) >= 0.5 && Math.abs(angle) <= 90}
    <text x={X0 + (angle > 0 ? 12 : -12)} y={Y0 + rapporteur + 10} class="angle">{Math.round(Math.abs(angle))}°</text>
  {/if}

  <!-- (6b) La ligne CD et le clou. -->
  {#if ligneCD !== null}
    <line x1="40" y1={Y0 + (longueur - ligneCD) * ECHELLE} x2="296" y2={Y0 + (longueur - ligneCD) * ECHELLE} class="ligne-cd" />
    <text x="292" y={Y0 + (longueur - ligneCD) * ECHELLE - 4} class="t-cd">ligne CD</text>
  {/if}
  {#if clou !== null}
    <circle cx={X0} cy={Y0 + clou * ECHELLE} r="3" class="clou" />
  {/if}
  {#each trace as p, i (i)}
    <circle cx={p.x} cy={p.y} r="1.2" class="trace" />
  {/each}

  <!-- Le fil (en deux morceaux s'il s'enroule sur le clou) et la bille. -->
  {#if clou !== null && angle < 0}
    <line x1={X0} y1={Y0} x2={X0} y2={bille.pivotY} class="fil" />
    <line x1={X0} y1={bille.pivotY} x2={bille.x} y2={bille.y} class="fil" />
  {:else}
    <line x1={X0} y1={Y0} x2={bille.x} y2={bille.y} class="fil" />
  {/if}
  <circle cx={bille.x} cy={bille.y} r={rayon} class="bille" />
  <text x={bille.x} y={bille.y + rayon + 9} class="masse">{masse} g</text>
</svg>

<style>
  .pendule { display: block; width: 100%; max-width: 380px; margin: 0 auto; max-height: 52vh; }
  .support { stroke: #6b5b4b; stroke-width: 4; }
  .attache { fill: #2b3440; }
  .regle { fill: #f6e7a8; stroke: #b59b3a; stroke-width: 1; }
  .graduation { stroke: #4a3f18; stroke-width: 0.8; }
  .nombre { font-size: 7px; text-anchor: end; fill: #4a3f18; }
  .repere { stroke: var(--encre-douce); stroke-width: 0.6; stroke-dasharray: 2 3; }
  .verticale { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .rapporteur { fill: none; stroke: #9aa3b0; stroke-width: 1; }
  .angle { font-size: 8px; text-anchor: middle; fill: var(--encre); font-weight: 700; }
  .ligne-cd { stroke: var(--repere); stroke-width: 1.2; stroke-dasharray: 5 3; }
  .t-cd { font-size: 7px; text-anchor: end; fill: var(--repere); font-weight: 700; }
  .clou { fill: #2b3440; stroke: #ffffff; stroke-width: 1; }
  .trace { fill: var(--fleche-vitesse); opacity: 0.5; }
  .fil { stroke: #55606e; stroke-width: 1.2; }
  .bille { fill: #8a929c; stroke: #2b3440; stroke-width: 1.2; }
  .masse { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }
</style>
