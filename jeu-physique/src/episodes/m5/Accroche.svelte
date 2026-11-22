<!--
  ÉPISODE M5 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNE-MESURE.md, 7.1, étape 1 : « Rhodes, vers 140 avant notre ère. Hipparque estime la
  distance de la Lune […]. Il a besoin d'une table : pour chaque angle, la longueur de la
  corde. Question : "Comment fabriquer une table qui remplace toutes les mesures ?" »

  Le dessin met la Terre et la Lune à l'échelle de leur distance : un rayon de la Terre
  vaut un peu plus de 4 unités du dessin. La bande claire montre où Hipparque place la
  Lune ; le trait, la valeur d'aujourd'hui.

  LES NOMBRES ne sont pas ceux du scénario (« entre 59 et 67 ») : voir histoire.js.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { LUNE_SELON_HIPPARQUE, LUNE_AUJOURD_HUI, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Le dessin -----------------------------------------------------------------------------
  const TERRE = { x: 16, y: 44 };       // le centre de la Terre dans le dessin
  const RAYON_TERRESTRE = 4.2;          // un rayon de la Terre vaut 4,2 unités du dessin
  // D'une distance comptée en rayons de la Terre à une position dans le dessin.
  function place(rayons) { return TERRE.x + rayons * RAYON_TERRESTRE; }
  // Les graduations : un trait tous les 10 rayons de la Terre.
  const GRADUATIONS = [10, 20, 30, 40, 50, 60, 70];
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Hipparque observe le ciel. Il veut prévoir les éclipses, et savoir à quelle distance est
    la Lune. Il la trouve entre {LUNE_SELON_HIPPARQUE.min} et {LUNE_SELON_HIPPARQUE.max} fois
    le rayon de la Terre. La valeur d'aujourd'hui : environ {LUNE_AUJOURD_HUI}.
  </p>

  <svg viewBox="0 0 340 92" class="dessin" role="img"
       aria-label="La Terre et la Lune, à l'échelle de leur distance. Une bande montre où Hipparque place la Lune : entre 62 et 73 rayons de la Terre. Un trait marque la valeur d'aujourd'hui : 60.">
    <rect x="0" y="0" width="340" height="92" class="ciel" />
    <!-- La règle graduée en rayons de la Terre. -->
    <line x1={place(0)} y1="66" x2={place(75)} y2="66" class="regle" />
    {#each GRADUATIONS as rayons (rayons)}
      <line x1={place(rayons)} y1="62" x2={place(rayons)} y2="70" class="regle" />
      <text x={place(rayons)} y="82" class="chiffre">{rayons}</text>
    {/each}
    <!-- Où Hipparque place la Lune : une bande. -->
    <rect x={place(LUNE_SELON_HIPPARQUE.min)} y="26" width={place(LUNE_SELON_HIPPARQUE.max) - place(LUNE_SELON_HIPPARQUE.min)} height="36" rx="4" class="bande" />
    <text x={(place(LUNE_SELON_HIPPARQUE.min) + place(LUNE_SELON_HIPPARQUE.max)) / 2} y="20" class="legende">Hipparque</text>
    <!-- La valeur d'aujourd'hui : un trait, et la Lune. -->
    <line x1={place(LUNE_AUJOURD_HUI)} y1="30" x2={place(LUNE_AUJOURD_HUI)} y2="62" class="aujourd-hui" />
    <circle cx={place(LUNE_AUJOURD_HUI)} cy={TERRE.y} r="2.6" class="lune" />
    <!-- La Terre. -->
    <circle cx={TERRE.x} cy={TERRE.y} r={RAYON_TERRESTRE} class="terre" />
    <text x={TERRE.x + 2} y="20" class="legende">Terre</text>
  </svg>
  <p class="echelle">Les graduations comptent en rayons de la Terre.</p>

  <p>
    Aucune corde ne va jusqu'à la Lune. Mais Hipparque sait mesurer des angles dans le
    ciel. Il lui manque de quoi passer des angles aux longueurs : pour chaque angle, la
    longueur d'une corde tendue dans un cercle. Il lui faut une table.
  </p>
  <p class="question">Comment fabriquer une table qui remplace toutes les mesures ?</p>

  <Admis phrases={ADMIS_DE_L_ACCROCHE} />
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Tendre une corde dans un cercle</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .echelle { margin: 2px 0 10px 0; font-size: 12px; color: var(--encre-douce); text-align: center; }

  .dessin { display: block; width: 100%; height: auto; border-radius: 10px; }
  .ciel { fill: #20242f; }
  .regle { stroke: #aeb6c8; stroke-width: 1.2; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .chiffre { font-size: 9px; fill: #aeb6c8; text-anchor: middle; }
  .legende { font-size: 10px; fill: #d5dbe7; text-anchor: middle; }
  .bande { fill: rgba(255, 233, 138, 0.28); stroke: #ffe98a; stroke-width: 1; }
  .aujourd-hui { stroke: #7be0a2; stroke-width: 1.5; }
  .lune { fill: #e8e8e8; }
  .terre { fill: #4b8fe0; }
</style>
