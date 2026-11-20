<!--
  ÉPISODE 6a — ÉTAPE « ACCROCHE »
  ===============================
  CADRAGE.md (EPISODE-6-PENDULE.md) : « Cayenne, 1672. L'astronome Jean Richer a réglé son
  horloge à pendule à Paris. Près de l'équateur, elle retarde d'environ deux minutes et
  demie par jour. L'horloge n'est pas cassée. Que s'est-il passé ? »
  Ce qui est admis est dit dès l'accroche : le chiffre vient de Newton (histoire.js).
-->
<script>
  import { ANNEE } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Paris, puis Cayenne, {ANNEE}</p>

  <!-- Une carte très simple de l'Atlantique : Paris en haut à droite, Cayenne en bas à gauche,
       l'équateur en pointillé. Ce n'est pas une carte à l'échelle. -->
  <svg viewBox="0 0 220 130" class="carte-atlantique" role="img" aria-label="Un schéma de l'Atlantique : Paris au nord-est, Cayenne près de l'équateur, au sud-ouest">
    <rect x="0" y="0" width="220" height="130" rx="8" class="mer" />
    <path d="M 150 6 Q 170 30 160 60 L 220 60 L 220 0 L 150 0 Z" class="terre" />
    <path d="M 0 80 Q 40 70 60 95 Q 50 120 30 130 L 0 130 Z" class="terre" />
    <line x1="0" y1="104" x2="220" y2="104" class="equateur" />
    <text x="216" y="100" class="t-eq">équateur</text>
    <circle cx="170" cy="30" r="3.5" class="ville" /><text x="176" y="27" class="t-ville">Paris</text>
    <circle cx="42" cy="96" r="3.5" class="ville" /><text x="48" y="93" class="t-ville">Cayenne</text>
    <path d="M 165 34 Q 110 60 47 92" class="trajet" />
  </svg>

  <p>
    Un astronome français, Jean Richer, part pour Cayenne, près de l'équateur. Il emporte une
    horloge à pendule, réglée avec soin à Paris : chaque aller-retour du balancier y dure
    exactement ce qu'il faut.
  </p>
  <p>
    Là-bas, l'horloge retarde. Environ deux minutes et demie par jour. Elle n'est pas cassée,
    et personne n'a touché au pendule. Ce chiffre, nous le tenons de Newton, qui l'a publié
    quinze ans plus tard.
  </p>
  <p class="question">Que s'est-il passé ?</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le pendule</button>
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .carte-atlantique { display: block; width: 80%; margin: 6px auto; }
  .mer { fill: #dbe7f3; }
  .terre { fill: #d8cfb8; }
  .equateur { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 4 3; }
  .t-eq { font-size: 7px; text-anchor: end; fill: var(--encre-douce); }
  .ville { fill: var(--repere); }
  .t-ville { font-size: 8px; font-weight: 700; fill: var(--encre); }
  .trajet { fill: none; stroke: var(--action); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .question { font-weight: 600; }
</style>
