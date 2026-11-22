<!--
  ÉPISODE V5 — LE DESSIN DES BATTEMENTS
  =====================================
  Ce que fait la force du son pendant UNE seconde, quand deux notes voisines jouent ensemble.

      ▁▃▆█▆▃▁ ▁▃▆█▆▃▁ ▁▃▆█▆▃▁ ▁▃▆█▆▃▁      quatre renflements : quatre battements
      0 s                            1 s

  On ne dessine pas les 440 allers-retours de l'air (ils seraient bien trop serrés) : on
  dessine seulement leur ENVELOPPE, c'est-à-dire jusqu'où ils montent et descendent à chaque
  instant. Elle est donnée par forceDesBattements (src/lib/interferences.js).
-->
<script>
  import { forceDesBattements } from "../../lib/interferences.js";

  let {
    premiere,               // la fréquence de la première note, en hertz
    seconde,                // la fréquence de la seconde note, en hertz
    description = "La force du son pendant une seconde, quand deux notes voisines jouent ensemble."
  } = $props();

  // ---- Les mesures du dessin, en points --------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 110;
  const X_DEBUT = 20;               // l'instant 0
  const X_FIN = 320;                // l'instant « une seconde »
  const Y_MILIEU = 48;              // la ligne du silence
  const DEMI_HAUTEUR = 34;          // la hauteur du son le plus fort (force 2)
  const NOMBRE_DE_POINTS = 240;

  // Le contour de l'enveloppe : le bord du haut, de gauche à droite, puis le bord du bas,
  // de droite à gauche. Mis bout à bout, ils ferment une forme que l'on peut colorier.
  let contour = $derived.by(() => {
    const haut = [];
    const bas = [];
    for (let numero = 0; numero <= NOMBRE_DE_POINTS; numero += 1) {
      const temps = numero / NOMBRE_DE_POINTS;                               // de 0 à 1 seconde
      const x = X_DEBUT + temps * (X_FIN - X_DEBUT);
      const demi = forceDesBattements(temps, premiere, seconde) / 2 * DEMI_HAUTEUR;
      haut.push(x + "," + (Y_MILIEU - demi));
      bas.push(x + "," + (Y_MILIEU + demi));
    }
    // "reverse" retourne la liste du bas : on revient ainsi de droite à gauche.
    return [...haut, ...bas.reverse()].join(" ");
  });
</script>

<svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img" aria-label={description}>
  <!-- La ligne du silence. -->
  <line x1={X_DEBUT} y1={Y_MILIEU} x2={X_FIN} y2={Y_MILIEU} class="silence" />
  <!-- L'enveloppe du son. -->
  <polygon points={contour} class="enveloppe" />
  <!-- L'axe du temps : une seconde. -->
  <line x1={X_DEBUT} y1={HAUTEUR - 18} x2={X_FIN} y2={HAUTEUR - 18} class="axe" />
  <line x1={X_DEBUT} y1={HAUTEUR - 22} x2={X_DEBUT} y2={HAUTEUR - 14} class="axe" />
  <line x1={X_FIN} y1={HAUTEUR - 22} x2={X_FIN} y2={HAUTEUR - 14} class="axe" />
  <text x={X_DEBUT} y={HAUTEUR - 4} class="etiquette">0 s</text>
  <text x={(X_DEBUT + X_FIN) / 2} y={HAUTEUR - 4} class="etiquette">une seconde</text>
  <text x={X_FIN} y={HAUTEUR - 4} class="etiquette">1 s</text>
</svg>

<style>
  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; }
  .silence { stroke: #d8d3c7; stroke-width: 1; stroke-dasharray: 4 4; }
  .enveloppe { fill: var(--action); opacity: 0.75; stroke: var(--action); stroke-width: 1; stroke-linejoin: round; }
  .axe { stroke: var(--encre-douce); stroke-width: 1; }
  .etiquette { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); font-weight: 700; }
</style>
