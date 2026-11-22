<!--
  ÉPISODE V3 — LE DESSIN DE LA CORDE
  ==================================
  Une corde tendue entre deux points, vue de côté. À droite, elle passe sur une poulie et
  porte le poids qui la tend.

      main ou clou ●~~~~~~~~~~~~~~~~~~~~~~~~~~~● poulie
                                               |
                                              [F]  le poids

  Ce composant ne calcule rien. Il reçoit une FONCTION, « hauteur », qui donne la hauteur de
  la corde à chaque endroit, et il trace la courbe. Il sait aussi montrer :
    - un chevalet, qui raccourcit la corde ;
    - l'enveloppe du mouvement (les deux courbes en pointillés entre lesquelles la corde bat) ;
    - la main qui secoue le bout gauche ;
    - des marques : un anneau sur les points immobiles, un trait sur ceux qui battent le plus.

  LES HAUTEURS SONT GROSSIES : la corde ne s'écarte que de quelques millimètres, sur un mètre
  de long. « pointsParMillimetre » fixe ce grossissement.
-->
<script>
  let {
    hauteur,                    // une fonction : hauteur(x) rend la hauteur de la corde, en millimètres, pour x de 0 à 1
    enveloppe = null,           // null, ou une fonction : enveloppe(x) rend l'ampleur du mouvement en x, en millimètres
    debut = 0,                  // où commence la partie qui vibre (0 : au bout gauche)
    fin = 1,                    // où elle finit (0,5 : un chevalet au milieu)
    poids = 10,                 // le poids accroché, en newtons (écrit sur le dessin)
    avecMain = false,           // dessiner la main qui secoue le bout gauche ?
    pointsParMillimetre = 2.4,  // le grossissement des hauteurs
    noeuds = [],                // les endroits (de 0 à 1) où marquer un point immobile
    ventres = [],               // les endroits (de 0 à 1) où marquer un point qui bat le plus (il faut une enveloppe)
    description = "Une corde tendue par un poids."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 168;
  const X_GAUCHE = 22;            // le bout gauche de la corde
  const X_DROIT = 300;            // le bout droit (la poulie)
  const Y0 = 78;                  // la hauteur de la corde au repos
  const NOMBRE_DE_POINTS = 120;   // le nombre de points de la courbe

  // De l'endroit x (de 0 à 1 le long de la corde) à l'abscisse du dessin.
  function versX(x) { return X_GAUCHE + x * (X_DROIT - X_GAUCHE); }
  // D'une hauteur en millimètres à l'ordonnée du dessin (l'axe y du SVG pointe vers le bas).
  function versY(millimetres) { return Y0 - millimetres * pointsParMillimetre; }

  // La courbe d'une fonction, entre « debut » et « fin » : la liste "x,y x,y …" d'un <polyline>.
  //   fonction : ce qui donne la hauteur ; signe : +1, ou −1 pour tracer la courbe retournée.
  function courbe(fonction, signe = 1) {
    const points = [];
    for (let numero = 0; numero <= NOMBRE_DE_POINTS; numero += 1) {
      // part : de 0 à 1 le long de la partie qui vibre ; x : l'endroit sur la corde entière.
      const part = numero / NOMBRE_DE_POINTS;
      const x = debut + part * (fin - debut);
      points.push(versX(x) + "," + versY(signe * fonction(part)));
    }
    return points.join(" ");
  }

  // La corde elle-même, recalculée à chaque image (la fonction « hauteur » change avec le temps).
  let trait = $derived(courbe(hauteur));
  // Les deux courbes de l'enveloppe, s'il y en a une.
  let dessus = $derived(enveloppe !== null ? courbe(enveloppe, 1) : "");
  let dessous = $derived(enveloppe !== null ? courbe(enveloppe, -1) : "");
  // La hauteur de la main : celle du bout gauche de la corde.
  let yDeLaMain = $derived(versY(hauteur(0)));
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- La ligne de repos, en pointillés. -->
  <line x1={X_GAUCHE} y1={Y0} x2={X_DROIT} y2={Y0} class="repos" />

  <!-- La partie de la corde qui ne vibre pas (au-delà du chevalet) : un trait droit, pâle. -->
  {#if fin < 1}
    <line x1={versX(fin)} y1={Y0} x2={X_DROIT} y2={Y0} class="corde morte" />
    <!-- Le chevalet : un petit triangle sous la corde. -->
    <polygon points="{versX(fin)},{Y0} {versX(fin) - 7},{Y0 + 16} {versX(fin) + 7},{Y0 + 16}" class="chevalet" />
    <text x={versX(fin)} y={Y0 + 28} class="etiquette">chevalet</text>
  {/if}

  <!-- L'enveloppe : entre ces deux courbes, la corde bat. -->
  {#if enveloppe !== null}
    <polyline points={dessus} class="enveloppe" />
    <polyline points={dessous} class="enveloppe" />
  {/if}

  <!-- Les ventres : un trait vertical, du plus bas au plus haut de la corde à cet endroit. -->
  {#if enveloppe !== null}
    {#each ventres as endroit (endroit)}
      <line x1={versX(endroit)} y1={versY(enveloppe(endroit))} x2={versX(endroit)} y2={versY(-enveloppe(endroit))} class="ventre" />
    {/each}
  {/if}

  <!-- La corde. -->
  <polyline points={trait} class="corde" />

  <!-- Les nœuds : un petit anneau sur la ligne de repos. -->
  {#each noeuds as endroit (endroit)}
    <circle cx={versX(endroit)} cy={Y0} r="5" class="noeud" />
  {/each}

  <!-- Le bout gauche : la main qui secoue, ou un clou fixe. -->
  {#if avecMain}
    <circle cx={X_GAUCHE} cy={yDeLaMain} r="7" class="main" />
    <text x={X_GAUCHE} y={HAUTEUR - 34} class="etiquette">la main</text>
  {:else}
    <circle cx={X_GAUCHE} cy={Y0} r="4" class="clou" />
  {/if}

  <!-- La poulie, le fil qui descend, et le poids. -->
  <circle cx={X_DROIT + 6} cy={Y0 + 6} r="6" class="poulie" />
  <line x1={X_DROIT + 12} y1={Y0 + 6} x2={X_DROIT + 12} y2={Y0 + 40} class="fil" />
  <rect x={X_DROIT - 4} y={Y0 + 40} width="32" height="26" rx="3" class="poids" />
  <text x={X_DROIT + 12} y={Y0 + 57} class="t-poids">{poids} N</text>

  <!-- La règle : un mètre, sous la corde. -->
  <line x1={X_GAUCHE} y1={HAUTEUR - 18} x2={X_DROIT} y2={HAUTEUR - 18} class="regle" />
  <line x1={X_GAUCHE} y1={HAUTEUR - 22} x2={X_GAUCHE} y2={HAUTEUR - 14} class="regle" />
  <line x1={X_DROIT} y1={HAUTEUR - 22} x2={X_DROIT} y2={HAUTEUR - 14} class="regle" />
  <text x={(X_GAUCHE + X_DROIT) / 2} y={HAUTEUR - 5} class="etiquette">1 m</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .repos { stroke: #d8d3c7; stroke-width: 1; stroke-dasharray: 4 4; }
  .corde { fill: none; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .corde.morte { stroke: #b8b2a4; }
  .enveloppe { fill: none; stroke: var(--fleche-ressort); stroke-width: 1; stroke-dasharray: 3 3; }
  .ventre { stroke: var(--fleche-somme); stroke-width: 2; }
  .noeud { fill: none; stroke: var(--repere); stroke-width: 2; }
  .chevalet { fill: var(--admise); }
  .clou { fill: var(--encre); }
  .main { fill: var(--repere); }
  .poulie { fill: none; stroke: var(--encre); stroke-width: 2; }
  .fil { stroke: var(--encre); stroke-width: 1.5; }
  .poids { fill: var(--encre); }
  .t-poids { font-size: 10px; font-weight: 700; text-anchor: middle; fill: #ffffff; }
  .regle { stroke: var(--encre-douce); stroke-width: 1; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); }
</style>
