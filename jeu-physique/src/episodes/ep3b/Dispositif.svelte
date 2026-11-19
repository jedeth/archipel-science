<!--
  ÉPISODE 3b — ÉTAPE « DISPOSITIF »
  =================================
  Matrice d'un épisode, étape 2 : « le montage est montré en image et décrit (comment il est
  tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé. »

  Deux montages : la chaise de Skylab, qui sert au défi, et les ressorts de l'épisode 3a,
  qui servent aux scènes 1 et 2. Le joueur doit voir que c'est la même chose : une masse
  que des ressorts ramènent.

  Le dessin de la chaise est SCHÉMATIQUE : la vraie chaise était tenue par des pivots
  flexibles et des ressorts (légende de la photo NASA S73-20622, histoire.js). Le joueur en
  est prévenu dans « ce qu'on admet ».
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { ADMIS_DU_DEFI } from "./donnees.js";

  let { auContinuer } = $props();

  // Les deux ressorts du dessin : une ligne brisée en zigzag, de gauche à droite.
  //   x1, x2 : où le ressort commence et finit ;  y : sa hauteur ;  spires : ses boucles.
  function zigzag(x1, x2, y, spires) {
    const pas = (x2 - x1) / (spires * 2);
    let points = x1 + "," + y;
    for (let i = 1; i < spires * 2; i++) {
      points += " " + (x1 + i * pas) + "," + (y + (i % 2 === 0 ? -6 : 6));
    }
    return points + " " + x2 + "," + y;
  }
</script>

<div class="ecran dispositif">
  <h2>L'appareil</h2>

  <!-- La chaise vue de côté : un cadre fixé à la station, la chaise au milieu, un ressort
       de chaque côté. La flèche double dit dans quel sens elle bouge. -->
  <svg viewBox="0 0 240 150" class="chaise" role="img" aria-label="Une chaise posée sur un rail, retenue de chaque côté par un ressort attaché au cadre de la station. Une flèche à deux pointes montre qu'elle va et vient d'avant en arrière.">
    <!-- Le cadre, fixé à la station. -->
    <rect x="8" y="30" width="10" height="100" class="cadre" />
    <rect x="222" y="30" width="10" height="100" class="cadre" />
    <line x1="8" y1="132" x2="232" y2="132" class="rail" />
    <!-- Les deux ressorts. -->
    <polyline points={zigzag(18, 78, 95, 6)} class="ressort" />
    <polyline points={zigzag(162, 222, 95, 6)} class="ressort" />
    <!-- La chaise : un siège et un dossier. -->
    <rect x="78" y="88" width="84" height="14" rx="3" class="siege" />
    <rect x="148" y="40" width="14" height="50" rx="3" class="siege" />
    <rect x="86" y="102" width="8" height="28" class="pied" />
    <rect x="146" y="102" width="8" height="28" class="pied" />
    <!-- L'astronaute assis, sanglé, les genoux remontés. -->
    <circle cx="138" cy="36" r="9" class="astronaute" />
    <path d="M 132 46 L 144 86 L 104 86 L 100 64" class="corps" />
    <line x1="96" y1="96" x2="150" y2="96" class="sangle" />
    <!-- La flèche double : le sens du mouvement. -->
    <line x1="80" y1="18" x2="160" y2="18" class="mouvement" />
    <polygon points="76,18 86,13 86,23" class="pointe" />
    <polygon points="164,18 154,13 154,23" class="pointe" />
    <text x="120" y="12" class="legende">va-et-vient</text>
  </svg>

  <p>
    Voici l'appareil de Skylab, dessiné simplement. L'astronaute s'assoit sur une chaise qui
    peut glisser d'avant en arrière, et s'y attache avec des sangles. De chaque côté, des
    ressorts relient la chaise au cadre, fixé à la station.
  </p>
  <p>
    Il écarte la chaise de sa position de repos, la lâche : elle fait des allers-retours.
    Un chronomètre compte la durée de trois allers-retours.
  </p>
  <p class="geste">
    <strong>Un geste que tu connais :</strong> pousse un chariot de supermarché vide, puis
    plein, sur un sol bien lisse. Le chariot plein est plus dur à lancer, et plus dur à
    arrêter, alors que tu ne le soulèves pas. C'est cette résistance au mouvement que la
    chaise va mesurer, sans aucun poids.
  </p>
  <p>
    D'abord, tu vas retrouver les ressorts de l'épisode 3a, et chercher avec eux la formule
    qui fera marcher l'appareil.
  </p>

  <Admis phrases={ADMIS_DU_DEFI} />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif {
    padding: 4px 14px 24px 14px;
    font-size: 15px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .chaise {
    display: block;
    width: 100%;
    max-width: 340px;
    margin: 4px auto 8px auto;
  }

  .cadre      { fill: #9aa3b0; }
  .rail       { stroke: #6b5b4b; stroke-width: 3; }
  .ressort    { fill: none; stroke: #55606e; stroke-width: 2.2; stroke-linejoin: round; }
  .siege      { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  .pied       { fill: #9aa3b0; }
  .astronaute { fill: #e6e9ee; stroke: #55606e; stroke-width: 1.4; }
  .corps      { fill: none; stroke: #55606e; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  .sangle     { stroke: var(--action); stroke-width: 2; }
  .mouvement  { stroke: var(--fleche-vitesse); stroke-width: 2; }
  .pointe     { fill: var(--fleche-vitesse); }
  .legende    { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); }

  .geste {
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }
</style>
