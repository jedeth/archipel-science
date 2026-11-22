<!--
  ÉPISODE V5 — LE DESSIN DES DEUX FLÈCHES
  =======================================
  Chaque onde est représentée par une flèche qui tourne (voir src/lib/interferences.js).
  Le dessin les montre ARRÊTÉES : seul compte l'angle entre elles.

    - la flèche 1 part du point O ;
    - la flèche 2 est mise AU BOUT de la flèche 1, tournée en arrière de son retard ;
    - la SOMME va de O au bout de la flèche 2.

          flèche 2
         ↗
        /        somme : de O au bout de la flèche 2
       ↗ flèche 1
      O

  Une copie pâle de la flèche 2 part aussi de O : on y voit l'angle entre les deux flèches.
-->
<script>
  let {
    retard = 0,             // le retard de la flèche 2 sur la flèche 1, en tours
    description = "Deux flèches mises bout à bout, et leur somme."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 170;
  const O = { x: 150, y: 98 };      // le point de départ
  const LONGUEUR = 56;              // la longueur d'une flèche (elle vaut « 1 »)
  const ANGLE_DE_LA_PREMIERE = Math.PI / 6;    // la flèche 1 pointe à 30° au-dessus de l'horizontale

  // Le bout d'une flèche qui part de « depart », de longueur « longueur », dans la direction « angle ».
  // (En SVG, l'axe y pointe vers le bas : pour monter, on SOUSTRAIT le sinus.)
  function bout(depart, angle, longueur) {
    return { x: depart.x + longueur * Math.cos(angle), y: depart.y - longueur * Math.sin(angle) };
  }

  // L'angle de la flèche 2 : celui de la flèche 1, moins son retard (un tour = 2π).
  let angleDeLaSeconde = $derived(ANGLE_DE_LA_PREMIERE - 2 * Math.PI * retard);
  let boutDeLaPremiere = $derived(bout(O, ANGLE_DE_LA_PREMIERE, LONGUEUR));
  let boutDeLaSeconde = $derived(bout(boutDeLaPremiere, angleDeLaSeconde, LONGUEUR));
  let boutDeLaCopie = $derived(bout(O, angleDeLaSeconde, LONGUEUR));
  // La longueur de la somme, en points : la distance de O au bout de la flèche 2.
  let longueurDeLaSomme = $derived(Math.hypot(boutDeLaSeconde.x - O.x, boutDeLaSeconde.y - O.y));

  // La pointe d'une flèche : un petit triangle au bout, tourné dans le sens de la flèche.
  // Rend la liste "x,y x,y x,y" attendue par <polygon>.
  function pointe(depart, arrivee) {
    const angle = Math.atan2(depart.y - arrivee.y, arrivee.x - depart.x);     // la direction de la flèche
    const TAILLE = 8;
    // Les deux coins arrière du triangle : en arrière du bout, écartés de part et d'autre.
    const gauche = { x: arrivee.x - TAILLE * Math.cos(angle - 0.45), y: arrivee.y + TAILLE * Math.sin(angle - 0.45) };
    const droite = { x: arrivee.x - TAILLE * Math.cos(angle + 0.45), y: arrivee.y + TAILLE * Math.sin(angle + 0.45) };
    return arrivee.x + "," + arrivee.y + " " + gauche.x + "," + gauche.y + " " + droite.x + "," + droite.y;
  }
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- La copie pâle de la flèche 2, partant de O. -->
  <line x1={O.x} y1={O.y} x2={boutDeLaCopie.x} y2={boutDeLaCopie.y} class="tige copie" />

  <!-- La flèche 1. -->
  <line x1={O.x} y1={O.y} x2={boutDeLaPremiere.x} y2={boutDeLaPremiere.y} class="tige premiere" />
  <polygon points={pointe(O, boutDeLaPremiere)} class="tete premiere" />

  <!-- La flèche 2, au bout de la flèche 1. -->
  <line x1={boutDeLaPremiere.x} y1={boutDeLaPremiere.y} x2={boutDeLaSeconde.x} y2={boutDeLaSeconde.y} class="tige seconde" />
  <polygon points={pointe(boutDeLaPremiere, boutDeLaSeconde)} class="tete seconde" />

  <!-- La somme : de O au bout de la flèche 2. Si elle est presque nulle, un simple anneau. -->
  {#if longueurDeLaSomme > 6}
    <line x1={O.x} y1={O.y} x2={boutDeLaSeconde.x} y2={boutDeLaSeconde.y} class="tige somme" />
    <polygon points={pointe(O, boutDeLaSeconde)} class="tete somme" />
  {:else}
    <circle cx={O.x} cy={O.y} r="9" class="nulle" />
  {/if}

  <!-- Le point de départ, et la légende. -->
  <circle cx={O.x} cy={O.y} r="3" class="origine" />
  <text x={O.x - 8} y={O.y + 14} class="etiquette">O</text>
  <g class="legende">
    <line x1="14" y1="16" x2="34" y2="16" class="tige premiere" /><text x="40" y="19">onde 1</text>
    <line x1="14" y1="30" x2="34" y2="30" class="tige seconde" /><text x="40" y="33">onde 2</text>
    <line x1="14" y1="44" x2="34" y2="44" class="tige somme" /><text x="40" y="47">somme</text>
  </g>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .tige { stroke-width: 3; stroke-linecap: round; }
  .premiere { stroke: var(--fleche-poids); fill: var(--fleche-poids); }
  .seconde { stroke: var(--fleche-ressort); fill: var(--fleche-ressort); }
  .somme { stroke: var(--fleche-somme); fill: var(--fleche-somme); }
  /* La flèche 1 est plus épaisse que la flèche 2 : quand elles sont opposées, la seconde
     revient SUR la première, et on les voit encore toutes les deux. */
  .tige.premiere { stroke-width: 5.5; }
  .tige.seconde { stroke-width: 2.5; }
  .tige.somme { stroke-width: 4.5; }
  .copie { stroke: var(--fleche-ressort); stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.6; }
  .tete { stroke: none; }
  .nulle { fill: none; stroke: var(--fleche-somme); stroke-width: 2.5; }
  .origine { fill: var(--encre); }
  .etiquette { font-size: 11px; font-weight: 700; fill: var(--encre-douce); text-anchor: middle; }
  .legende text { font-size: 10px; font-weight: 700; fill: var(--encre-douce); stroke: none; }
</style>
