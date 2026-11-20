<!--
  ÉPISODE 3b — ÉTAPE « ACCROCHE »
  ===============================
  Matrice d'un épisode, étape 1 : « une scène historique datée, qui pose une question ».
  CADRAGE.md : « station Skylab, 1973. En apesanteur, une balance n'indique rien. Comment
  peser un astronaute ? »

  Les faits sont sourcés dans histoire.js (chapitre de Thornton et Ord, NASA, 1977).
-->
<script>
  import { ANNEE, STATION } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">En orbite, {ANNEE}</p>

  <p>
    La station {STATION.nom} tourne autour de la Terre, à {STATION.altitudeEnKm} km au-dessus
    du sol. Trois astronautes y vivent pendant des semaines. Les médecins, au sol, veulent
    savoir chaque matin s'ils maigrissent.
  </p>

  <!-- Un petit dessin : un pèse-personne qui flotte, son aiguille sur zéro. -->
  <svg viewBox="0 0 200 110" class="balance" role="img" aria-label="Un pèse-personne qui flotte en l'air, son aiguille sur zéro, et un astronaute qui flotte au-dessus">
    <!-- L'astronaute, très simple : une tête et un corps. -->
    <circle cx="100" cy="18" r="9" class="astronaute" />
    <rect x="90" y="28" width="20" height="30" rx="8" class="astronaute" />
    <!-- Le pèse-personne, penché : il flotte, lui aussi. -->
    <g transform="rotate(-8 100 85)">
      <rect x="62" y="72" width="76" height="26" rx="6" class="pese" />
      <circle cx="100" cy="85" r="9" class="cadran" />
      <line x1="100" y1="85" x2="100" y2="77" class="aiguille" />
      <text x="100" y="82.5" class="zero">0</text>
    </g>
  </svg>

  <p>
    Sur Terre, on monte sur un pèse-personne. Dans la station, l'astronaute pose les pieds
    dessus… et l'aiguille reste sur zéro. La balance flotte, l'astronaute aussi : rien ne
    presse sur rien.
  </p>

  <p class="question">
    Comment peser quelqu'un quand la balance ne marche plus ? Tu as déjà, sans le savoir,
    tout ce qu'il faut : un ressort et un chronomètre.
  </p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir l'appareil</button>
  </div>
</div>

<style>
  .accroche {
    padding: 4px 16px 24px 16px;
    font-size: 16px;
  }

  .date {
    margin: 8px 0;
    font-size: 19px;
    font-weight: 700;
  }

  .balance {
    display: block;
    width: 62%;
    margin: 6px auto;
  }

  .astronaute { fill: #e6e9ee; stroke: #55606e; stroke-width: 1.6; }
  .pese       { fill: #f2f2f2; stroke: #55606e; stroke-width: 1.6; }
  .cadran     { fill: #ffffff; stroke: #55606e; stroke-width: 1.2; }
  .aiguille   { stroke: var(--repere); stroke-width: 1.6; }
  .zero       { font-size: 5px; text-anchor: middle; fill: var(--encre); }

  .question {
    font-weight: 600;
  }
</style>
