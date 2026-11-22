<!--
  ÉPISODE M2 — ÉTAPE 6 : « LES RAYONS » (l'étape « flèches » des autres lignes)
  =============================================================================
  LIGNE-MESURE.md, 4.1, étape 6 : « les rayons parallèles sont dessinés ; deux triangles
  apparaissent, l'un petit (bâton), l'autre grand (pyramide), de même forme. »

  La manipulation a montré que les deux ombres gardent le même rapport. Cette scène
  explique pourquoi : le bâton, son ombre et le rayon qui frôle sa pointe dessinent un
  triangle ; la pyramide, son ombre entière et son rayon en dessinent un autre. Les deux
  ont les mêmes angles, parce que les rayons sont parallèles.

  LE GESTE. Le joueur agrandit le triangle du bâton avec un curseur. Son grand côté reste
  sur le rayon, quel que soit l'agrandissement : c'est cela, « la même forme ». Agrandi
  73,3 fois, il recouvre exactement le triangle de la pyramide.

  Les nombres affichés pendant l'agrandissement sont calculés par l'application, et c'est
  dit. Le mot « semblables » attend la trouvaille.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { BATON, HAUTEUR, DEMI_BASE, AGRANDISSEMENT_MIN, AGRANDISSEMENT_MAX, AIMANT_DE_L_AGRANDISSEMENT, ADMIS_DES_RAYONS } from "./donnees.js";

  // mesure : une des mesures de la seconde méthode ({ ombreDuBaton, entiere, … }), prise dans le carnet.
  let { mesure, auContinuer } = $props();

  // Les deux ombres de cette mesure, en mètres, et leur rapport (73,3). La mesure ne change
  // pas pendant la scène : on la lit une fois pour toutes (d'où la ligne « svelte-ignore »).
  // svelte-ignore state_referenced_locally
  const ombreDuBaton = mesure.ombreDuBaton.nombre;
  // svelte-ignore state_referenced_locally
  const ombreEntiere = mesure.entiere.nombre;
  const RAPPORT = ombreEntiere / ombreDuBaton;

  // ---- Le dessin (viewBox de 340 sur 226) ----------------------------------------------------
  const SOL = 196;              // la hauteur du sol dans le dessin
  const MILIEU = 60;            // où est, de gauche à droite, le milieu de la base de la pyramide
  const ECHELLE = 1.2;          // un mètre vaut 1,2 unité du dessin
  const POINTE = { x: MILIEU, y: SOL - HAUTEUR * ECHELLE };
  const BOUT = { x: MILIEU + ombreEntiere * ECHELLE, y: SOL };        // le bout de l'ombre

  // ---- Où en est le joueur -------------------------------------------------------------------
  let agrandissement = $state(AGRANDISSEMENT_MIN);     // combien de fois le triangle du bâton est agrandi
  let recouvre = $derived(agrandissement === RAPPORT);

  // Le triangle du bâton, agrandi : il garde son coin au bout de l'ombre.
  let largeur = $derived(agrandissement * ombreDuBaton * ECHELLE);
  let hauteur = $derived(agrandissement * BATON * ECHELLE);
  let petit = $derived([
    BOUT,
    { x: BOUT.x - largeur, y: SOL },
    { x: BOUT.x - largeur, y: SOL - hauteur }
  ]);

  // Le curseur bouge. Près du bon agrandissement, il s'y arrête de lui-même.
  function regler(evenement) {
    const voulu = Number(evenement.target.value);
    agrandissement = Math.abs(voulu - RAPPORT) <= AIMANT_DE_L_AGRANDISSEMENT ? RAPPORT : voulu;
  }

  // Un rayon parallèle à celui de la pointe, qui arrive au sol à l'endroit donné.
  // Tous les rayons ont la même pente que le rayon pointe → bout de l'ombre.
  function rayonVers(x) {
    const longueur = 90;         // la longueur dessinée, mesurée le long du sol
    const pente = (SOL - POINTE.y) / (BOUT.x - POINTE.x);
    return { x1: x - longueur, y1: SOL - longueur * pente, x2: x, y2: SOL };
  }
  const AUTRES_RAYONS = [rayonVers(BOUT.x + 40), rayonVers(BOUT.x + 80)];
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !recouvre}
      Le rayon qui frôle la pointe ferme un triangle avec la hauteur et l'ombre entière. Le
      bâton, son ombre et son rayon en ferment un autre, tout petit.
      <strong>Agrandis le triangle du bâton jusqu'à ce qu'il recouvre celui de la pyramide.</strong>
    {:else}
      <strong>Agrandi {formaterNombre(RAPPORT, 1)} fois, le triangle du bâton recouvre
      exactement celui de la pyramide.</strong>
    {/if}
  </div>

  <svg viewBox="0 0 340 226" class="dessin" role="img"
       aria-label="Le triangle de la pyramide, et le triangle du bâton agrandi {formaterNombre(agrandissement, 1)} fois.">
    <rect x="0" y={SOL} width="340" height="30" class="sable" />
    <!-- La pyramide, pâle : seule sa moitié droite tient dans le dessin. -->
    <polygon points="{MILIEU - DEMI_BASE * ECHELLE},{SOL} {POINTE.x},{POINTE.y} {MILIEU + DEMI_BASE * ECHELLE},{SOL}" class="pyramide" />

    <!-- Les rayons parallèles. Celui de la pointe est prolongé vers le haut. -->
    {#each AUTRES_RAYONS as rayon, numero (numero)}
      <line x1={rayon.x1} y1={rayon.y1} x2={rayon.x2} y2={rayon.y2} class="rayon pale" />
    {/each}
    <line x1={POINTE.x - 30} y1={POINTE.y - 30 * (SOL - POINTE.y) / (BOUT.x - POINTE.x)} x2={BOUT.x} y2={BOUT.y} class="rayon" />

    <!-- Le grand triangle : la hauteur, l'ombre entière, le rayon. -->
    <polygon points="{POINTE.x},{POINTE.y} {MILIEU},{SOL} {BOUT.x},{BOUT.y}" class="grand" />
    <text x={MILIEU - 6} y={(SOL + POINTE.y) / 2} class="cote fin">H</text>
    <text x={(MILIEU + BOUT.x) / 2} y={SOL + 16} class="cote">ombre entière</text>

    <!-- Le triangle du bâton, agrandi. -->
    <polygon points={petit.map((p) => p.x + "," + p.y).join(" ")} class="petit" class:recouvre />
    <line x1="0" y1={SOL} x2="340" y2={SOL} class="sol" />
  </svg>

  <div class="ecran-panneau">
    <!-- Le curseur d'agrandissement. « range » est le curseur que fournit le navigateur. -->
    <label class="curseur">
      <span>Agrandir le triangle du bâton</span>
      <input type="range" min={AGRANDISSEMENT_MIN} max={AGRANDISSEMENT_MAX} step="0.1" value={agrandissement} oninput={regler} disabled={recouvre} />
    </label>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="lecture" aria-live="polite">
      Agrandi <strong>{formaterNombre(agrandissement, 1)} fois</strong> : hauteur {formaterNombre(BATON * agrandissement, 1)} m,
      ombre {formaterNombre(ombreDuBaton * agrandissement, 1)} m.
    </p>
    {#if !recouvre}
      <p class="ecran-note">Ces deux longueurs sont calculées par l'application. Regarde le grand côté du petit triangle : il reste sur le rayon.</p>
      <!-- Une issue de secours, si le curseur est difficile à régler. -->
      <button class="bouton-secondaire" onclick={() => { agrandissement = RAPPORT; }}>Agrandir jusqu'au bout</button>
    {:else}
      <p class="ecran-encadre">
        Les deux triangles ont la même forme : l'un est l'agrandissement de l'autre. Tous
        leurs côtés sont agrandis du même nombre de fois, {formaterNombre(RAPPORT, 1)} : l'ombre du bâton devient
        l'ombre entière de la pyramide, et le bâton devient sa hauteur.
      </p>
      <Admis phrases={ADMIS_DES_RAYONS} />
      <button class="bouton-principal" onclick={auContinuer}>L'écrire en formule</button>
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; }
  .sable { fill: #f3ead2; }
  .sol { stroke: #8a6a2a; stroke-width: 2; }
  .pyramide { fill: #ead9aa; stroke: #b99a55; stroke-width: 1.5; }
  .rayon { stroke: #e0900a; stroke-width: 1.5; stroke-dasharray: 6 4; }
  .rayon.pale { opacity: 0.55; }
  .grand { fill: rgba(27, 94, 191, 0.1); stroke: var(--action); stroke-width: 2; stroke-linejoin: round; }
  .petit { fill: rgba(200, 30, 30, 0.25); stroke: var(--repere); stroke-width: 2; stroke-linejoin: round; }
  .petit.recouvre { fill: rgba(11, 110, 79, 0.25); stroke: #0b6e4f; }
  .cote { font-size: 12px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.fin { text-anchor: end; }

  .curseur { display: flex; flex-direction: column; gap: 6px; align-self: stretch; font-size: 14px; font-weight: 700; }
  .curseur input { width: 100%; height: 34px; }
  .lecture { margin: 0; font-size: 15px; text-align: center; }
</style>
