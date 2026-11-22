<!--
  ÉPISODE V5 — LE DESSIN DE LA CUVE À ONDES
  =========================================
  Une cuve d'eau vue de dessus. Une pointe, ou deux, battent la surface au même rythme ;
  des ronds s'en vont. Clair : une bosse ; sombre : un creux.

  COMMENT C'EST DESSINÉ. Les autres dessins du jeu sont faits de traits (du SVG). Ici, il
  faut colorier des milliers de petits carrés, trente fois par seconde : on utilise une
  « toile » (la balise <canvas>), sur laquelle on écrit directement la couleur de chaque
  point. La toile ne mesure que 170 points sur 110 : le navigateur l'étire à la largeur de
  l'écran, en adoucissant les bords.

  LE CALCUL. Pour chaque point de la cuve, on connaît sa distance à chaque pointe. La
  hauteur de l'eau due à une pointe est donnée par hauteurDeLEau (src/lib/interferences.js).
  Avec deux pointes, les deux hauteurs S'AJOUTENT : c'est tout le sujet de l'épisode.

  IMPORTANT : quand la cuve disparaît de l'écran, on arrête la boucle des images (onDestroy).
-->
<script>
  import { onMount, onDestroy } from "svelte";
  import { hauteurDeLEau } from "../../lib/interferences.js";

  let {
    pointes = 1,            // le nombre de pointes qui battent l'eau : 1 ou 2
    description = "Une cuve d'eau vue de dessus, où des pointes font des vagues rondes."
  } = $props();

  // ---- Les mesures de la cuve, en points de toile ------------------------------------------
  const COLONNES = 170;
  const LIGNES = 110;
  const LONGUEUR_D_ONDE = 12;       // d'une bosse à la suivante : 12 points
  const PORTEE = 70;                // à cette distance, la vague a perdu la moitié de sa hauteur
  const TOURS_PAR_SECONDE = 1.1;    // le rythme des pointes à l'écran (ralenti pour être lisible)
  // Les deux pointes, écartées de trois longueurs d'onde, dans le haut de la cuve.
  const POINTES = [{ x: 67, y: 30 }, { x: 103, y: 30 }];

  // Les distances de chaque point de la cuve à chaque pointe, calculées une fois pour
  // toutes. Float32Array : une liste de nombres à virgule, rangée serrée en mémoire.
  const DISTANCES = POINTES.map((pointe) => {
    const liste = new Float32Array(COLONNES * LIGNES);
    for (let ligne = 0; ligne < LIGNES; ligne += 1) {
      for (let colonne = 0; colonne < COLONNES; colonne += 1) {
        // Math.hypot(a, b) : racine(a² + b²), la distance entre deux points.
        liste[ligne * COLONNES + colonne] = Math.hypot(colonne - pointe.x, ligne - pointe.y);
      }
    }
    return liste;
  });

  // Les trois couleurs de l'eau : [rouge, vert, bleu], chacun de 0 à 255.
  const CREUX = [14, 52, 104];
  const PLAT = [70, 132, 196];
  const BOSSE = [226, 242, 255];

  let toile = $state(null);         // la balise <canvas>, remplie par bind:this
  let demande = null;               // le numéro de la prochaine image demandée au navigateur
  let depart = null;                // l'heure de la première image, en millisecondes

  // Dessine la cuve à un instant donné. Appelée par le navigateur avant chaque affichage.
  function image(maintenant) {
    if (toile === null) { return; }
    if (depart === null) { depart = maintenant; }
    const phase = (maintenant - depart) / 1000 * TOURS_PAR_SECONDE;      // en tours
    const pinceau = toile.getContext("2d");
    // « ImageData » : la liste des couleurs de tous les points, quatre nombres par point
    // (rouge, vert, bleu, opacité).
    const dessin = pinceau.createImageData(COLONNES, LIGNES);
    const nombreDePointes = pointes;

    for (let numero = 0; numero < COLONNES * LIGNES; numero += 1) {
      // La hauteur de l'eau en ce point : la somme des hauteurs dues à chaque pointe.
      let hauteur = hauteurDeLEau(DISTANCES[0][numero], phase, LONGUEUR_D_ONDE, PORTEE);
      if (nombreDePointes === 2) {
        hauteur += hauteurDeLEau(DISTANCES[1][numero], phase, LONGUEUR_D_ONDE, PORTEE);
      }
      // La couleur : du plat vers la bosse si l'eau est haute, vers le creux si elle est basse.
      // « part » va de 0 (plat) à 1 (la plus haute bosse, ou le plus profond creux).
      const part = Math.min(1, Math.abs(hauteur) / 1.2);
      const vers = hauteur >= 0 ? BOSSE : CREUX;
      const place = numero * 4;
      dessin.data[place] = PLAT[0] + part * (vers[0] - PLAT[0]);
      dessin.data[place + 1] = PLAT[1] + part * (vers[1] - PLAT[1]);
      dessin.data[place + 2] = PLAT[2] + part * (vers[2] - PLAT[2]);
      dessin.data[place + 3] = 255;                 // tout à fait opaque
    }
    pinceau.putImageData(dessin, 0, 0);

    // Les pointes : un petit rond rouge sur chacune de celles qui battent.
    pinceau.fillStyle = "#c62828";
    for (let rang = 0; rang < nombreDePointes; rang += 1) {
      pinceau.beginPath();
      pinceau.arc(POINTES[rang].x, POINTES[rang].y, 2.4, 0, 2 * Math.PI);
      pinceau.fill();
    }
    demande = requestAnimationFrame(image);
  }

  // onMount : fait une fois, quand la cuve apparaît à l'écran. On lance la boucle des images.
  onMount(() => { demande = requestAnimationFrame(image); });
  // onDestroy : fait une fois, quand elle disparaît. On arrête la boucle.
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });
</script>

<canvas bind:this={toile} width={COLONNES} height={LIGNES} class="cuve" role="img" aria-label={description}></canvas>

<style>
  /* La toile est étirée à la largeur de l'écran ; sa hauteur suit, dans la même proportion. */
  .cuve { display: block; width: 100%; height: auto; border-radius: 12px; }
</style>
