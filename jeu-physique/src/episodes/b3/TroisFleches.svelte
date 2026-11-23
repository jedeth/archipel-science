<!--
  STATION B3 — LES TROIS FLÈCHES
  ==============================
  Une fois le mouvement installé, la masse va et vient au rythme du support. Avec la
  flèche qui tourne de la station A2, sa position est l'ombre d'une flèche de longueur X.
  Trois flèches entrent alors dans la loi du mouvement :

    - le RAPPEL du ressort, de longueur ω₀² × X, dans le sens de la position ;
    - le CHANGEMENT DE VITESSE, de longueur Ω² × X, à l'opposé (un demi-tour) ;
    - le FROTTEMENT, de longueur 2λΩ × X, de travers (un quart de tour).

  Les deux premières sont sur la même ligne : il en reste (ω₀² − Ω²) × X. Avec le
  frottement, de travers, cela fait les deux côtés d'un rectangle. La POUSSÉE du support,
  de longueur ω₀² × s₀, en est la diagonale.

  Ce dessin est fixe : il montre le rectangle, ses deux côtés et sa diagonale.
-->
<svg class="dessin fleches" viewBox="0 0 360 170" role="img"
     aria-label="Un rectangle. Son côté horizontal est le rappel du ressort diminué du changement de vitesse ; son côté vertical est le frottement ; sa diagonale est la poussée du support.">
  <!-- Le rectangle, en pointillés. -->
  <rect x="70" y="40" width="200" height="90" class="rectangle" />

  <!-- Le côté horizontal : ce qui reste du rappel. -->
  <line x1="70" y1="130" x2="262" y2="130" class="trait cote" />
  <polygon points="270,130 260,125 260,135" class="plein cote" />
  <text x="170" y="148" class="texte" text-anchor="middle">rappel moins changement de vitesse</text>
  <text x="170" y="161" class="formule" text-anchor="middle">(ω₀² − Ω²) × X</text>

  <!-- Le côté vertical : le frottement, de travers. -->
  <line x1="270" y1="130" x2="270" y2="48" class="trait travers" />
  <polygon points="270,40 265,50 275,50" class="plein travers" />
  <text x="278" y="80" class="texte">frottement</text>
  <text x="278" y="93" class="formule">2λΩ × X</text>

  <!-- La diagonale : la poussée du support. -->
  <line x1="70" y1="130" x2="263" y2="43" class="trait diagonale" />
  <polygon points="270,40 258.8,39.6 262.9,48.7" class="plein diagonale" />
  <text x="150" y="68" class="texte" text-anchor="middle">la poussée du support</text>
  <text x="150" y="81" class="formule" text-anchor="middle">ω₀² × s₀</text>
</svg>

<style>
  .fleches {
    width: 100%;
    max-width: 420px;
    align-self: center;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 10px;
  }
  .rectangle { fill: none; stroke: var(--trait); stroke-width: 1; stroke-dasharray: 3 3; }
  .trait { stroke-width: 2.6; stroke-linecap: round; }
  .cote { stroke: var(--action); }
  .travers { stroke: var(--calculee); }
  .diagonale { stroke: var(--repere); }
  .plein { stroke-width: 0; }
  .plein.cote { fill: var(--action); }
  .plein.travers { fill: var(--calculee); }
  .plein.diagonale { fill: var(--repere); }
  .texte { font-size: 10px; fill: var(--encre-douce); }
  .formule { font-size: 11px; font-weight: 600; fill: var(--encre); }
</style>
