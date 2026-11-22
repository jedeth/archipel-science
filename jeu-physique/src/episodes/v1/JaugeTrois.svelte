<!--
  ÉPISODE V1 — LA JAUGE À TROIS PARTS
  ===================================
  Une seule barre, de longueur fixe : c'est l'énergie totale du montage, qui ne change pas.
  Elle est partagée en trois couleurs :
    - à gauche, l'énergie de la masse de gauche (son mouvement et son grand ressort) ;
    - au milieu, celle du petit ressort ;
    - à droite, celle de la masse de droite.
  Quand le mouvement passe d'une masse à l'autre, la frontière glisse d'un bout à l'autre.

  POURQUOI TROIS PARTS, et non les deux jauges de l'épisode 5 : le petit ressort garde lui
  aussi un peu d'énergie quand il est étiré. Avec deux parts seulement, la somme ne serait
  pas constante, et la barre changerait de longueur.

  Elle est placée EN HAUT de l'écran (PARCOURS-OSCILLATEUR.md, règle 2) : le doigt qui tient
  une masse cache le bas.
-->
<script>
  import { formaterNombre } from "../../lib/valeurs.js";

  let {
    gauche = 0,             // l'énergie de la masse de gauche, en millijoules
    lien = 0,               // celle du petit ressort
    droite = 0,             // celle de la masse de droite
    avecNombres = false     // écrire les trois valeurs et leur somme sous la barre ?
  } = $props();

  const LARGEUR = 300;      // la largeur du dessin, en points
  const BARRE = 280;        // la longueur de la barre : elle représente le total
  const X0 = 10;            // où commence la barre

  let total = $derived(gauche + lien + droite);
  // La longueur de chaque part. Si le montage est au repos (total nul), la barre est vide.
  let longueurGauche = $derived(total > 0 ? (gauche / total) * BARRE : 0);
  let longueurLien = $derived(total > 0 ? (lien / total) * BARRE : 0);
  let longueurDroite = $derived(total > 0 ? (droite / total) * BARRE : 0);
</script>

<!-- aria-live="off" : la jauge change à chaque image ; un lecteur d'écran ne doit pas la lire sans cesse. -->
<div class="jauge" aria-live="off">
  <svg viewBox="0 0 {LARGEUR} 40" role="img" aria-label="Une jauge d'énergie à trois parts : masse de gauche, petit ressort, masse de droite.">
    <rect x={X0} y="6" width={BARRE} height="16" class="vide" />
    <rect x={X0} y="6" width={longueurGauche} height="16" class="part-gauche" />
    <rect x={X0 + longueurGauche} y="6" width={longueurLien} height="16" class="part-lien" />
    <rect x={X0 + longueurGauche + longueurLien} y="6" width={longueurDroite} height="16" class="part-droite" />
    <rect x={X0} y="6" width={BARRE} height="16" class="cadre" />
    <text x={X0} y="35" class="nom debut">masse de gauche</text>
    <text x={LARGEUR / 2} y="35" class="nom milieu">petit ressort</text>
    <text x={X0 + BARRE} y="35" class="nom fin">masse de droite</text>
  </svg>
  {#if avecNombres}
    <p class="nombres">
      {formaterNombre(gauche, 2)} + {formaterNombre(lien, 2)} + {formaterNombre(droite, 2)} = <strong>{formaterNombre(total, 2)} mJ</strong>
    </p>
  {/if}
</div>

<style>
  .jauge { padding: 4px 8px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  svg { display: block; width: 100%; height: auto; }
  .vide { fill: #f2f0ea; }
  .cadre { fill: none; stroke: var(--encre); stroke-width: 1; }
  .part-gauche { fill: var(--fleche-vitesse); opacity: 0.85; }
  .part-lien { fill: var(--fleche-ecart); opacity: 0.85; }
  .part-droite { fill: var(--fleche-somme); opacity: 0.85; }
  .nom { font-size: 9px; font-weight: 700; }
  .nom.debut { text-anchor: start; fill: var(--fleche-vitesse); }
  .nom.milieu { text-anchor: middle; fill: var(--fleche-ecart); }
  .nom.fin { text-anchor: end; fill: var(--fleche-somme); }
  .nombres { margin: 2px 0 0 0; font-size: 14px; text-align: center; font-variant-numeric: tabular-nums; }
</style>
