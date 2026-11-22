<!--
  ÉPISODE V6 — ÉTAPE 6 : « DÉFI »
  ===============================
  LIGNE-ONDES.md, 6, V6 : « la couleur est une longueur d'onde. »

  Deux temps :
    1. PRÉVOIR, PUIS MESURER. On remplace la lampe rouge par une lampe verte de 530 nm. La
       formule, retournée, donne le pas des franges : i = λ × D ÷ a. Giac calcule : 5,3 mm.
       Le joueur allume la lampe verte, et mesure : 5,3 mm.
    2. LA LUMIÈRE BLANCHE. Chaque couleur a son propre pas. Au centre, toutes sont
       brillantes ensemble : du blanc. Plus loin, elles se décalent : des franges colorées.
       C'est ce que Young a vu en 1803, avec son rayon de soleil.
  Puis une expérience à faire chez soi.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Franges from "./Franges.svelte";
  import Mesureur from "./Mesureur.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    EXPRESSION_DU_PAS_VERT, QUESTION_DU_BLANC, TEXTE_CHEZ_SOI,
    creerLongueurDOndeDuVert, creerEcartDesFentes, creerDistanceDeLEcran, creerPasPrevu
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const lambdaDuVert = creerLongueurDOndeDuVert();

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let prevu = $state.raw(null);         // le pas prévu par le calcul (une valeur), ou null
  let allumee = $state(false);          // la lampe verte est-elle allumée ?
  let mesure = $state.raw(null);        // le pas mesuré (une valeur), ou null
  let blanche = $state(false);          // la lampe blanche est-elle allumée ?
  let compris = $state(false);          // la question du centre blanc est-elle résolue ?

  // Giac calcule λ × D ÷ a, chaque grandeur avec son unité, et convertit en millimètres.
  async function prevoir() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DU_PAS_VERT, "mm");
      prevu = creerPasPrevu(Number(reponse.nombre));
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran defi">
  <h2>Défi : changer de couleur</h2>

  <!-- ================= Premier temps : prévoir, puis mesurer ================= -->
  <div class="ecran-consigne">
    On remplace la lampe rouge par une lampe verte. Sa longueur d'onde est connue : 530 nm.
    Rien d'autre ne change dans le montage.
    <strong>Prévois le pas des franges vertes, puis allume la lampe et mesure-le.</strong>
  </div>

  <div class="ecran-panneau">
    <Formule latex={"\\lambda = \\dfrac{a \\times i}{D} \\quad\\text{donc}\\quad i = \\dfrac{\\lambda \\times D}{a}"} bloc />
    <div class="valeurs">
      <ValeurAffichee valeur={lambdaDuVert} />
      <ValeurAffichee valeur={creerDistanceDeLEcran()} />
      <ValeurAffichee valeur={creerEcartDesFentes()} />
    </div>
    {#if prevu === null}
      <button class="bouton-principal" onclick={prevoir} disabled={enCours}>Calculer λ × D ÷ a avec Giac</button>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
      <p class="ligne" aria-live="polite">Ta prévision : <ValeurAffichee valeur={prevu} /></p>
      {#if !allumee}
        <button class="bouton-principal" onclick={() => { allumee = true; }}>Allumer la lampe verte</button>
      {/if}
    {/if}
    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>

  {#if allumee}
    <Mesureur lumiere="vert" auMesurer={(pas) => { mesure = pas; }} />
  {/if}

  {#if mesure !== null}
    <div class="ecran-panneau">
      <p class="ecran-encadre" aria-live="polite">
        Prévu : 5,3 mm. Mesuré : 5,3 mm. Les franges vertes sont plus serrées que les
        rouges : la lumière verte a une longueur d'onde plus courte. Changer de couleur,
        c'est changer de longueur d'onde.
      </p>
      {#if !blanche}
        <button class="bouton-principal" onclick={() => { blanche = true; }}>Allumer une lampe blanche</button>
      {/if}
    </div>
  {/if}

  <!-- ================= Second temps : la lumière blanche ================= -->
  {#if blanche}
    <Franges lumiere="blanc" ouvertes={2} description="L'écran en lumière blanche : une frange blanche au centre, des franges bordées de couleurs autour." />
    <div class="ecran-panneau">
      <p class="ecran-note">La lumière blanche est un mélange de couleurs. Chacune fait ses propres franges, avec son propre pas.</p>
      <Question question={QUESTION_DU_BLANC} enColonne auJuste={() => { compris = true; }} />
      {#if compris}
        <p class="ecran-note">{TEXTE_CHEZ_SOI}</p>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .defi h2 { margin: 8px 2px; font-size: 19px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
</style>
