<!--
  ÉPISODE M3 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNE-MESURE.md, 5.1, étape 7 : « la preuve algébrique du xian tu. Le grand cadre vaut
  (a+b)² et contient quatre triangles et le carré de c. Geste : développer. Giac :
  expand((a+b)^2-4*(a*b/2)) rend a^2+b^2. »

  Le cadre est celui que le joueur a manipulé dans l'épisode M1 (le découpage). Ici, on ne
  déplace plus rien : on compte son aire de deux façons, et on calcule sur les lettres.

  La scène a trois temps :
    1. "cadre"  : regarder le cadre, et dire l'aire d'un de ses quatre triangles ;
    2. "gestes" : deux gestes algébriques, choisis parmi trois, vérifiés par Giac
                  (composant GestesGuides, repris de l'épisode 5) ;
    3. "bilan"  : Giac refait le calcul d'une traite.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import {
    CADRE, QUESTION_DU_TRIANGLE_DU_CADRE, DEPART_DU_CADRE, GESTES_DU_CADRE, CALCUL_DE_GIAC, ADMIS_DE_LA_FORMULE
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  let phase = $state("cadre");               // "cadre", "gestes" ou "bilan"

  // ---- "cadre" -------------------------------------------------------------------------------
  let reponse = $state(null);                // la réponse choisie à la question du triangle
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DU_TRIANGLE_DU_CADRE.bonne);

  // Le dessin du cadre. Un carreau mesure PAS unités de dessin ; le cadre commence en (X0, Y0).
  const PAS = 36;
  const X0 = 44;
  const Y0 = 30;
  const COTE = CADRE.a + CADRE.b;            // le côté du cadre, en carreaux : 7
  // Place un point du quadrillage (compté en carreaux, y vers le bas) dans le dessin.
  function x(carreaux) { return X0 + carreaux * PAS; }
  function y(carreaux) { return Y0 + carreaux * PAS; }
  // Les quatre coins du carré penché, sur les bords du cadre.
  const COINS = [
    { x: CADRE.a, y: 0 },
    { x: COTE, y: CADRE.a },
    { x: CADRE.b, y: COTE },
    { x: 0, y: CADRE.b }
  ];
  // "map" transforme chaque coin en texte "x,y" ; "join" colle ces textes avec une espace.
  const CARRE_PENCHE = COINS.map((coin) => x(coin.x) + "," + y(coin.y)).join(" ");

  // ---- "gestes" ------------------------------------------------------------------------------
  let gestesFinis = $state(false);           // le dernier geste est-il fait ?

  // ---- "bilan" -------------------------------------------------------------------------------
  let reponseDeGiac = $state("");            // ce que Giac a répondu, tel quel
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // « async » : cette fonction attend une réponse (celle de Giac) sans bloquer l'écran.
  async function demander() {
    occupe = true;
    erreur = "";
    try {
      reponseDeGiac = (await demanderAGiac(CALCUL_DE_GIAC)).trim();     // trim enlève les espaces autour
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "cadre"}
      Tu connais ce cadre : c'est celui de la tablette. Son côté mesure a + b. Il contient
      quatre triangles égaux, et un carré penché de côté c.
      <strong>{QUESTION_DU_TRIANGLE_DU_CADRE.demande}</strong>
    {:else if phase === "gestes"}
      L'aire du cadre, comptée d'un bloc à gauche, morceau par morceau à droite.
      <strong>Choisis les gestes qui mènent au résultat.</strong>
    {:else}
      Deux gestes ont suffi. <strong>Demande à Giac de refaire le calcul d'une traite.</strong>
    {/if}
  </div>

  {#if phase === "cadre"}
    <svg viewBox="0 0 340 312" class="dessin" role="img"
         aria-label="Un cadre carré de côté a plus b. Dans chaque coin, un triangle à angle droit de côtés a et b. Au milieu, un carré penché de côté c.">
      <!-- Le cadre, puis le carré penché : ce qui reste dans les coins, ce sont les quatre triangles. -->
      <rect x={x(0)} y={y(0)} width={COTE * PAS} height={COTE * PAS} class="cadre" />
      <polygon points={CARRE_PENCHE} class="penche" />
      <!-- Les lettres : a et b sur deux bords, c sur un côté du carré penché. -->
      <text x={x(CADRE.a / 2)} y={y(0) - 8} class="lettre">a</text>
      <text x={x(CADRE.a + CADRE.b / 2)} y={y(0) - 8} class="lettre">b</text>
      <text x={x(0) - 14} y={y(CADRE.b / 2) + 5} class="lettre">b</text>
      <text x={x(0) - 14} y={y(CADRE.b + CADRE.a / 2) + 5} class="lettre">a</text>
      <text x={x(1.95)} y={y(2.05)} class="lettre">c</text>
      <text x={x(COTE / 2)} y={y(COTE / 2) + 6} class="lettre grande">c²</text>
    </svg>
    <div class="ecran-panneau">
      <Choix reponses={QUESTION_DU_TRIANGLE_DU_CADRE.reponses} choisie={reponse} bloque={juste} auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <button class="bouton-principal" onclick={() => { phase = "gestes"; }}>Écrire l'aire du cadre de deux façons</button>
      {/if}
    </div>

  {:else if phase === "gestes"}
    <GestesGuides depart={DEPART_DU_CADRE} etapes={GESTES_DU_CADRE} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={() => { phase = "bilan"; }}>Continuer</button>
      </div>
    {/if}

  {:else}
    <Formule latex={"a^{2} + b^{2} = c^{2}"} bloc />
    <div class="ecran-panneau">
      {#if reponseDeGiac === ""}
        <p class="calcul">L'aire du cadre, moins les quatre triangles :</p>
        <Formule latex={"(a+b)^{2} - 4 \\times \\dfrac{ab}{2}"} bloc />
        <button class="bouton-principal" disabled={occupe} onclick={demander}>Calculer avec Giac</button>
      {:else}
        <p class="ecran-encadre" aria-live="polite">
          Giac répond : <code>{reponseDeGiac}</code>. L'aire du cadre, moins les quatre
          triangles, c'est le carré penché. Les lettres valent pour tous les nombres à la
          fois : c'est une autre façon d'être sûr pour tous les triangles.
        </p>
        <p class="calcul">
          Deux chemins, donc. Celui d'Euclide ne calcule rien : il déplace des aires. Celui-ci
          ne déplace rien : il calcule sur des lettres.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
      {/if}
      {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 400px; margin: 0 auto; }
  .cadre { fill: #e9e6dc; stroke: var(--encre); stroke-width: 2; }
  .penche { fill: rgba(106, 63, 160, 0.22); stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .lettre { font-size: 17px; font-style: italic; font-weight: 600; text-anchor: middle; fill: var(--encre); }
  .lettre.grande { font-size: 22px; }
  .calcul { margin: 0; font-size: 15px; }
  code { padding: 1px 6px; border-radius: 6px; background: #eef0f4; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
