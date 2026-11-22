<!--
  ÉPISODE M2 — LE PAYSAGE : LA PYRAMIDE, LE SOLEIL ET LES OMBRES
  ==============================================================
  Le dessin que partagent presque toutes les scènes de l'épisode. On y voit, de côté :
    - la pyramide, posée sur un sol plat ;
    - le Soleil, sur un arc, que le doigt peut déplacer ;
    - l'ombre de la pyramide, quand elle dépasse de sa base ;
    - dans un cadre à part, le bâton de 2 m et son ombre, dessinés EN GRAND. À l'échelle
      de la pyramide, le bâton ne serait qu'un point : ce cadre joue le rôle d'une loupe.

  Ce composant ne décide rien : il dessine ce que ses propriétés lui disent, et prévient
  son parent quand le doigt déplace le Soleil ou touche le sol.

  LE RÉGLAGE DU SOLEIL. La position du Soleil est donnée par la longueur de l'ombre du
  bâton (« ombre », en mètres) : plus l'ombre est longue, plus le Soleil est bas. C'est
  cette longueur que le joueur lira ; on évite ainsi de lui parler d'angles.

  Le dessin a ses propres unités (viewBox de 340 sur 204) ; le navigateur l'agrandit ou le
  réduit pour qu'il occupe la largeur de l'écran.
-->
<script>
  import { pointDuDoigt } from "../m1/dessin.js";
  import { angleDuSoleil, enRadians } from "../../lib/ombres.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { BATON, HAUTEUR, DEMI_BASE, OMBRE_MIN, OMBRE_MAX, reglerLOmbre, ombreDeLaPyramide } from "./donnees.js";

  let {
    ombre,                   // la longueur de l'ombre du bâton, en mètres : elle place le Soleil
    saisissable = false,     // true : le doigt peut déplacer le Soleil
    auRegler = () => {},     // appelée avec la nouvelle longueur d'ombre quand le Soleil bouge
    rubanOmbre = null,       // un texte (« 31,45 m ») : le décamètre est déroulé le long de l'ombre
    rubanBase = null,        // un texte (« 230,30 m ») : le décamètre est déroulé le long de la base
    fantome = null,          // une hauteur en mètres : une pyramide orange de cette hauteur est dessinée
    cachee = false,          // true : on montre la part d'ombre cachée sous la pierre
    aplomb = false,          // true : un trait descend tout droit de la pointe jusqu'au sol
    auToucherLeSol = null    // une fonction : appelée quand le doigt touche le dessin. Elle reçoit
                             // la distance au milieu de la base, en mètres (négative à gauche),
                             // ou null si le doigt a touché ailleurs que sur le sol
  } = $props();

  // ---- Les mesures du dessin -----------------------------------------------------------------
  const LARGEUR = 340;        // les coordonnées vont de 0 à 340…
  const HAUT = 204;           // …et de 0 à 204
  const SOL = 160;            // la hauteur du sol dans le dessin (y grandit vers le bas)
  const MILIEU = 150;         // où se trouve, de gauche à droite, le milieu de la base
  const ECHELLE = 0.8;        // un mètre du monde vaut 0,8 unité du dessin
  const RAYON = 140;          // le rayon de l'arc sur lequel le Soleil se déplace
  const PRES = 34;            // à moins de cette distance du Soleil, le doigt le saisit
  const BANDE = 34;           // la hauteur de la bande, au-dessus du sol, où un toucher compte comme « le sol »

  // La pyramide : sa pointe et ses deux pieds.
  const POINTE = { x: MILIEU, y: SOL - HAUTEUR * ECHELLE };
  const PIED_GAUCHE = MILIEU - DEMI_BASE * ECHELLE;
  const PIED_DROIT = MILIEU + DEMI_BASE * ECHELLE;

  // Où est le Soleil sur son arc, quand l'ombre du bâton a une longueur donnée ?
  // L'arc est un morceau de cercle centré sur le milieu de la base. Le cosinus et le sinus
  // de l'angle donnent le décalage vers la gauche et vers le haut.
  function placeDuSoleil(longueur) {
    const radians = enRadians(angleDuSoleil(BATON, longueur));
    return { x: MILIEU - RAYON * Math.cos(radians), y: SOL - RAYON * Math.sin(radians) };
  }
  // Les deux bouts de l'arc : le Soleil au plus bas et au plus haut.
  const BAS_DE_L_ARC = placeDuSoleil(OMBRE_MAX);
  const HAUT_DE_L_ARC = placeDuSoleil(OMBRE_MIN);

  // ---- Ce qui dépend du Soleil ---------------------------------------------------------------
  // $derived : ces valeurs sont recalculées toutes seules quand « ombre » change.
  let soleil = $derived(placeDuSoleil(ombre));
  // La longueur d'ombre qui dépasse du pied de la pyramide, en mètres (0 si rien ne dépasse).
  let depasse = $derived(ombreDeLaPyramide(ombre));
  let sortie = $derived(depasse > 0);
  // Où est le bout de l'ombre dans le dessin.
  let bout = $derived(PIED_DROIT + depasse * ECHELLE);

  // Le rayon qui frôle la pointe. Il arrive d'en haut à gauche ; « direction » est le
  // petit déplacement (vers la droite, vers le bas) qu'il fait à chaque pas.
  let direction = $derived({ x: Math.cos(enRadians(angleDuSoleil(BATON, ombre))), y: Math.sin(enRadians(angleDuSoleil(BATON, ombre))) });
  // Il part de 70 unités avant la pointe…
  let departDuRayon = $derived({ x: POINTE.x - 70 * direction.x, y: POINTE.y - 70 * direction.y });
  // …et finit au bout de l'ombre. Si l'ombre ne sort pas, il s'arrête à la pointe : plus
  // loin, il est dans la pierre.
  let finDuRayon = $derived(sortie ? { x: bout, y: SOL } : POINTE);

  // DEUX AUTRES RAYONS, pour montrer que tous les rayons sont parallèles.
  // Celui qui part du dessin du Soleil vise le milieu de la base (l'arc est centré là) :
  // il s'arrête en route sur la face éclairée. « t » est la distance, le long du rayon,
  // entre l'endroit où il touche la face et le milieu de la base ; on la trouve en
  // écrivant que ce point est à la fois sur le rayon et sur la face.
  const RAIDEUR = HAUTEUR / DEMI_BASE;      // de combien la face monte quand on avance d'un mètre
  let surLaFace = $derived.by(() => {
    const t = (HAUTEUR * ECHELLE) / (direction.y + RAIDEUR * direction.x);
    return { x: MILIEU - t * direction.x, y: SOL - t * direction.y };
  });
  // Le troisième tombe sur le sol, à gauche de la pyramide.
  const SOL_ECLAIRE = 28;
  let departDuTroisieme = $derived({ x: SOL_ECLAIRE - 90 * direction.x, y: SOL - 90 * direction.y });

  // Le bâton, sur le sol du grand dessin : planté juste après le bout de l'ombre (ou juste
  // après le pied, si l'ombre ne sort pas), pour rester au soleil.
  let piedDuBaton = $derived(bout + 5);

  // ---- La loupe : le bâton en grand ----------------------------------------------------------
  const LOUPE = { x: 224, y: 6, largeur: 112, hauteur: 88 };
  const SOL_LOUPE = 80;       // la hauteur du sol dans le cadre
  const PIED_LOUPE = 252;     // où le bâton est planté dans le cadre
  const ECHELLE_LOUPE = 20;   // dans le cadre, un mètre vaut 20 unités : 25 fois plus qu'à côté
  const HAUT_DU_BATON = SOL_LOUPE - BATON * ECHELLE_LOUPE;
  let boutLoupe = $derived(PIED_LOUPE + ombre * ECHELLE_LOUPE);

  // ---- Le doigt ------------------------------------------------------------------------------
  let dessin = $state(null);      // la balise <svg>, pour savoir où est le doigt
  let tenu = $state(false);       // le doigt tient-il le Soleil ?

  // Le doigt se pose. Près du Soleil : il le saisit. Près du sol : il le touche.
  function poser(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    if (saisissable && Math.hypot(doigt.x - soleil.x, doigt.y - soleil.y) <= PRES) {
      tenu = true;
      // Le dessin « capture » le doigt : il reçoit ses mouvements même s'il sort du dessin.
      dessin.setPointerCapture(evenement.pointerId);
      return;
    }
    if (auToucherLeSol !== null) {
      // Le doigt est-il dans la bande du sol ? Si oui, on change l'endroit touché en mètres,
      // comptés depuis le milieu de la base. Sinon, on prévient avec « null » : le parent
      // pourra dire au joueur de chercher plus bas.
      const auSol = doigt.y >= SOL - BANDE;
      auToucherLeSol(auSol ? (doigt.x - MILIEU) / ECHELLE : null);
    }
  }

  // Le doigt bouge en tenant le Soleil : on cherche la longueur d'ombre qui correspond.
  // Vu du milieu de la base, le doigt est « aGauche » unités à gauche et « auDessus » unités
  // au-dessus du sol. Un bâton planté là aurait une ombre de BATON × aGauche ÷ auDessus :
  // c'est la même règle de trois que celle de l'épisode.
  function glisser(evenement) {
    if (!tenu) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUT);
    const aGauche = MILIEU - doigt.x;
    const auDessus = SOL - doigt.y;
    let voulue;
    if (auDessus <= 0) {
      voulue = OMBRE_MAX;            // le doigt est sous le sol : le Soleil reste au plus bas
    } else if (aGauche <= 0) {
      voulue = OMBRE_MIN;            // le doigt a dépassé la pointe : le Soleil reste au plus haut
    } else {
      voulue = (BATON * aGauche) / auDessus;
    }
    // reglerLOmbre ramène la longueur sur un des sauts permis.
    auRegler(reglerLOmbre(voulue));
  }

  function lever() {
    tenu = false;
  }
</script>

<!-- bind:this range la balise <svg> dans la variable « dessin ».
     Les « onpointer… » préviennent quand le doigt se pose, bouge et se lève. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUT}" class="paysage" class:a-regler={saisissable} role="img"
     aria-label="Une pyramide vue de côté, le Soleil à gauche, l'ombre de la pyramide à droite. Dans un cadre, un bâton de 2 mètres et son ombre de {formaterNombre(ombre, 2)} mètres."
     onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>

  <!-- Le sable, sous la ligne du sol. -->
  <rect x="0" y={SOL} width={LARGEUR} height={HAUT - SOL} class="sable" />

  <!-- L'arc du Soleil, en pointillés. « A » trace un arc de cercle jusqu'au point donné. -->
  <path d="M {BAS_DE_L_ARC.x} {BAS_DE_L_ARC.y} A {RAYON} {RAYON} 0 0 1 {HAUT_DE_L_ARC.x} {HAUT_DE_L_ARC.y}" class="arc" />

  <!-- La zone d'ombre derrière la pyramide : un triangle entre la pointe, le pied et le bout de l'ombre. -->
  {#if sortie}
    <polygon points="{POINTE.x},{POINTE.y} {PIED_DROIT},{SOL} {bout},{SOL}" class="zone-d-ombre" />
  {/if}

  <!-- La pyramide. -->
  <polygon points="{PIED_GAUCHE},{SOL} {POINTE.x},{POINTE.y} {PIED_DROIT},{SOL}" class="pyramide" />

  <!-- La pyramide « fantôme » : celle qu'aurait donnée une hauteur trop petite. -->
  {#if fantome !== null}
    <polygon points="{PIED_GAUCHE},{SOL} {MILIEU},{SOL - fantome * ECHELLE} {PIED_DROIT},{SOL}" class="fantome" />
  {/if}

  <!-- Le trait d'aplomb : de la pointe, tout droit jusqu'au sol. -->
  {#if aplomb}
    <line x1={POINTE.x} y1={POINTE.y} x2={MILIEU} y2={SOL} class="aplomb" />
  {/if}

  <!-- La part d'ombre cachée sous la pierre, du milieu de la base jusqu'au pied. -->
  {#if cachee}
    <line x1={MILIEU} y1={SOL - 3} x2={PIED_DROIT} y2={SOL - 3} class="ombre-cachee" />
    <circle cx={MILIEU} cy={SOL - 3} r="4" class="depart" />
  {/if}

  <!-- Trois rayons parallèles : celui qui frôle la pointe, et deux autres, plus pâles, qui
       tombent sur la face éclairée et sur le sol. -->
  <line x1={soleil.x} y1={soleil.y} x2={surLaFace.x} y2={surLaFace.y} class="rayon pale" />
  <line x1={departDuTroisieme.x} y1={departDuTroisieme.y} x2={SOL_ECLAIRE} y2={SOL} class="rayon pale" />
  <line x1={departDuRayon.x} y1={departDuRayon.y} x2={finDuRayon.x} y2={finDuRayon.y} class="rayon" />

  <!-- Le sol, puis l'ombre au sol par-dessus. -->
  <line x1="0" y1={SOL} x2={LARGEUR} y2={SOL} class="sol" />
  {#if sortie}
    <line x1={PIED_DROIT} y1={SOL} x2={bout} y2={SOL} class="ombre-au-sol" />
  {/if}

  <!-- Le décamètre, déroulé sous la ligne du sol : le long de la base, le long de l'ombre. -->
  {#if rubanBase !== null}
    <rect x={PIED_GAUCHE} y={SOL + 6} width={PIED_DROIT - PIED_GAUCHE} height="6" class="ruban" />
    <text x={MILIEU} y={SOL + 27} class="mesure">{rubanBase}</text>
  {/if}
  {#if rubanOmbre !== null && sortie}
    <rect x={PIED_DROIT} y={SOL + 6} width={bout - PIED_DROIT} height="6" class="ruban" />
    <text x={(PIED_DROIT + bout) / 2} y={SOL + 27} class="mesure">{rubanOmbre}</text>
  {/if}

  <!-- Le bâton, à sa vraie taille : un trait minuscule, relié à la loupe par un fil. -->
  <line x1={piedDuBaton} y1={SOL - 6} x2={piedDuBaton} y2={LOUPE.y + LOUPE.hauteur} class="fil" />
  <line x1={piedDuBaton} y1={SOL} x2={piedDuBaton} y2={SOL - 3} class="petit-baton" />
  <circle cx={piedDuBaton} cy={SOL - 1.5} r="5" class="oeil" />

  <!-- La loupe : le même bâton, 25 fois plus grand. -->
  <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} rx="8" class="loupe" />
  <text x={LOUPE.x + LOUPE.largeur / 2} y={LOUPE.y + 12} class="titre-loupe">le bâton, en grand</text>
  <line x1={LOUPE.x + 6} y1={SOL_LOUPE} x2={LOUPE.x + LOUPE.largeur - 6} y2={SOL_LOUPE} class="sol-loupe" />
  <!-- son ombre, son rayon, puis le bâton lui-même -->
  <line x1={PIED_LOUPE} y1={SOL_LOUPE} x2={boutLoupe} y2={SOL_LOUPE} class="ombre-au-sol" />
  <line x1={PIED_LOUPE} y1={HAUT_DU_BATON} x2={boutLoupe} y2={SOL_LOUPE} class="rayon" />
  <line x1={PIED_LOUPE} y1={SOL_LOUPE} x2={PIED_LOUPE} y2={HAUT_DU_BATON} class="baton" />
  <text x={PIED_LOUPE - 5} y={(SOL_LOUPE + HAUT_DU_BATON) / 2 + 4} class="cote-loupe fin">2 m</text>
  <text x={LOUPE.x + LOUPE.largeur / 2} y={LOUPE.y + LOUPE.hauteur - 3} class="cote-loupe ombre-du-baton">ombre : {formaterNombre(ombre, 2)} m</text>

  <!-- Le Soleil. Quand on peut le déplacer, un anneau en pointillés l'entoure. -->
  {#if saisissable}
    <circle cx={soleil.x} cy={soleil.y} r="18" class="poignee" />
  {/if}
  <circle cx={soleil.x} cy={soleil.y} r="11" class="soleil" class:tenu />
</svg>

<style>
  .paysage {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
    -webkit-user-select: none;
  }
  /* Quand le Soleil se déplace au doigt, le doigt ne doit pas faire défiler la page. */
  .a-regler { touch-action: none; }

  .sable { fill: #f3ead2; }
  .sol { stroke: #8a6a2a; stroke-width: 2; }
  .arc { fill: none; stroke: #c9a227; stroke-width: 1.5; stroke-dasharray: 2 5; }

  .pyramide { fill: #dcc07a; stroke: #8a6a2a; stroke-width: 2; stroke-linejoin: round; }
  .fantome { fill: rgba(230, 81, 0, 0.35); stroke: #e65100; stroke-width: 2; stroke-dasharray: 5 3; stroke-linejoin: round; }
  .aplomb { stroke: var(--repere); stroke-width: 2; stroke-dasharray: 5 4; }

  .zone-d-ombre { fill: rgba(40, 44, 70, 0.16); }
  .ombre-au-sol { stroke: #2b2f3a; stroke-width: 5; stroke-linecap: butt; }
  .ombre-cachee { stroke: #2b2f3a; stroke-width: 4; stroke-dasharray: 6 4; }
  .depart { fill: var(--repere); stroke: #ffffff; stroke-width: 1.5; }
  .rayon { stroke: #e0900a; stroke-width: 1.5; stroke-dasharray: 6 4; }
  .rayon.pale { opacity: 0.55; }

  .ruban { fill: #f2c230; stroke: #8a6a2a; stroke-width: 1; }
  .mesure { font-size: 12px; font-weight: 700; fill: var(--encre); text-anchor: middle; }

  .fil { stroke: #8d8d8d; stroke-width: 1; stroke-dasharray: 2 3; }
  .petit-baton { stroke: #6b3f12; stroke-width: 2; }
  .oeil { fill: none; stroke: #8d8d8d; stroke-width: 1; }

  .loupe { fill: #ffffff; stroke: #8d8d8d; stroke-width: 1.5; }
  .titre-loupe { font-size: 9.5px; fill: var(--encre-douce); text-anchor: middle; }
  .sol-loupe { stroke: #8a6a2a; stroke-width: 1.5; }
  .baton { stroke: #6b3f12; stroke-width: 4; stroke-linecap: round; }
  .cote-loupe { font-size: 10.5px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote-loupe.fin { text-anchor: end; }

  .soleil { fill: #f6b21b; stroke: #c97a00; stroke-width: 2; }
  .soleil.tenu { fill: #ffd257; }
  .poignee { fill: rgba(246, 178, 27, 0.15); stroke: #c97a00; stroke-width: 1.5; stroke-dasharray: 4 4; }
</style>
