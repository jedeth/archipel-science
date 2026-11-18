<!--
  COMPOSANT « FLÈCHE »
  ====================
  Dessine UNE flèche verticale, qui représente une force. Elle se place à l'intérieur
  d'un dessin SVG existant (le montage) : ce composant ne crée pas de balise <svg>.

  Une flèche dit trois choses sur une force :
    - son point de départ : l'endroit où la force s'exerce ;
    - son sens : vers le haut ou vers le bas ;
    - sa longueur : plus la force est grande, plus la flèche est longue.

  CONVENTION : la longueur est un nombre AVEC UN SIGNE, comme dans src/lib/ressort.js.
    longueur positive  →  la flèche pointe vers le bas ;
    longueur négative  →  la flèche pointe vers le haut.
  (En SVG, l'axe y pointe vers le bas : une longueur positive fait donc descendre la pointe,
  sans calcul supplémentaire.)

  UNE FORCE NULLE n'a ni sens ni longueur : on ne peut pas dessiner sa flèche.
  On la montre par un petit cercle vide, à l'endroit où la flèche partirait.

  Utilisation, dans un <svg> :
    <Fleche x={136} y={200} longueur={-59} sorte="ressort" />
-->

<!-- Cette ligne prévient Svelte que les balises de ce fichier (line, polygon, circle)
     sont des balises de DESSIN SVG et non des balises de page HTML. Sans elle, un composant
     qui ne contient pas lui-même de <svg> fabriquerait des balises que l'écran ne dessine pas. -->
<svelte:options namespace="svg" />

<script>
  let {
    x,                    // position horizontale de la flèche, en unités du dessin
    y,                    // hauteur de son point de départ, en unités du dessin
    longueur,             // longueur avec signe, en unités du dessin (voir CONVENTION ci-dessus)
    sorte = "poids",      // "poids", "ressort", "somme", "ecart" ou "vitesse" : choisit la couleur
                          // ("ecart" n'est pas une force : c'est un déplacement, scène 3 ;
                          //  "vitesse" non plus : c'est la vitesse de la masse, épisode 2)
    proposition = false   // true : flèche en pointillés, pour une hypothèse et non un fait
  } = $props();

  // En dessous de cette longueur, on considère la force comme nulle : on dessine le cercle.
  const SEUIL_NULLE = 1.5;

  // Les dimensions de la pointe (le triangle au bout de la flèche).
  const LONGUEUR_POINTE = 10;
  const DEMI_LARGEUR_POINTE = 5.5;

  // La force est-elle nulle ? Math.abs retire le signe : Math.abs(-3) vaut 3.
  let nulle = $derived(Math.abs(longueur) < SEUIL_NULLE);

  // Le sens : +1 si la flèche pointe vers le bas, -1 si elle pointe vers le haut.
  let sens = $derived(longueur >= 0 ? 1 : -1);

  // La hauteur du bout de la flèche (l'extrémité de la pointe).
  let yBout = $derived(y + longueur);

  // Une flèche très courte ne peut pas porter une pointe de 10 : on la raccourcit alors.
  // Math.min rend le plus petit des deux nombres.
  let pointe = $derived(Math.min(LONGUEUR_POINTE, Math.abs(longueur)));

  // La hauteur où la tige s'arrête et où la pointe commence.
  let yBasePointe = $derived(yBout - sens * pointe);

  // Les trois sommets du triangle de la pointe, sous la forme "x1,y1 x2,y2 x3,y3"
  // attendue par la balise <polygon> : le bout, puis les deux coins de la base.
  let sommets = $derived(
    x + "," + yBout + " " +
    (x - DEMI_LARGEUR_POINTE) + "," + yBasePointe + " " +
    (x + DEMI_LARGEUR_POINTE) + "," + yBasePointe
  );
</script>

{#if nulle}
  <!-- Force nulle : un petit cercle vide au point de départ. -->
  <circle cx={x} cy={y} r="3.4" class="cercle {sorte}" />
{:else}
  <!-- La tige, du point de départ jusqu'à la base de la pointe.
       class:proposition ajoute la classe "proposition" quand la variable vaut true. -->
  <line x1={x} y1={y} x2={x} y2={yBasePointe} class="tige {sorte}" class:proposition />
  <!-- La pointe. -->
  <polygon points={sommets} class="pointe {sorte}" class:proposition />
{/if}

<style>
  /* Une flèche ne doit jamais intercepter le doigt : pointer-events: none laisse
     le toucher traverser jusqu'à ce qui se trouve dessous (les masses à déplacer). */
  .tige, .pointe, .cercle {
    pointer-events: none;
  }

  .tige {
    stroke-width: 3.4;
    stroke-linecap: butt;       /* une extrémité coupée net, pour un départ précis */
  }

  .cercle {
    fill: var(--fond);
    stroke-width: 2;
  }

  /* Une couleur par force. Elles sont déclarées dans src/app.css.
     La couleur n'est jamais la seule indication : chaque flèche a aussi son nom écrit à côté. */
  .tige.poids,   .cercle.poids   { stroke: var(--fleche-poids); }
  .tige.ressort, .cercle.ressort { stroke: var(--fleche-ressort); }
  .tige.somme,   .cercle.somme   { stroke: var(--fleche-somme); }
  .tige.ecart,   .cercle.ecart   { stroke: var(--fleche-ecart); }
  .tige.vitesse, .cercle.vitesse { stroke: var(--fleche-vitesse); }

  .pointe.vitesse { fill: var(--fleche-vitesse); }
  .pointe.poids   { fill: var(--fleche-poids); }
  .pointe.ressort { fill: var(--fleche-ressort); }
  .pointe.somme   { fill: var(--fleche-somme); }
  .pointe.ecart   { fill: var(--fleche-ecart); }

  /* Une hypothèse : la tige est en pointillés (5 de trait, 3 de vide) et la pointe plus pâle. */
  .tige.proposition   { stroke-dasharray: 5 3; }
  .pointe.proposition { opacity: 0.55; }
</style>
