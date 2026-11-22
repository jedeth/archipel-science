<!--
  ÉPISODE V6 — ÉTAPE 5 : « TRIANGLES »
  ====================================
  LIGNE-ONDES.md, 6, V6 : « deux fentes écartées de 0,2 mm, un écran à 2 m, des franges
  rouges tous les 6,5 mm. Par les triangles semblables, λ = i × a ÷ D : 650 milliardièmes de
  mètre. Le joueur vient de mesurer moins d'un millième de millimètre avec une règle. »

  Le geste de calcul de l'épisode : DEUX TRIANGLES DE MÊME FORME ONT LEURS CÔTÉS DANS LES
  MÊMES RAPPORTS (c'est le bâton et l'arbre de l'échauffement).

    1. Sur la première frange brillante, la différence de marche δ vaut une longueur d'onde
       (la règle de l'épisode V5).
    2. Le petit triangle (côtés a et δ) et le grand (côtés D et i) ont la même forme :
       δ ÷ a = i ÷ D.
    3. Donc λ = a × i ÷ D. Giac calcule, chaque grandeur avec son unité : 650 nm.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Triangles from "./Triangles.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { QUESTION_DES_TRIANGLES, ADMIS_DES_TRIANGLES, expressionDeLambda, creerEcartDesFentes, creerDistanceDeLEcran, creerLongueurDOnde } from "./donnees.js";

  // carnet : ce que le joueur a noté (le pas des franges, une valeur).
  let { carnet, auContinuer } = $props();

  // svelte-ignore state_referenced_locally
  const pas = carnet.pas;
  const ecart = creerEcartDesFentes();
  const distance = creerDistanceDeLEcran();

  let compris = $state(false);          // la question des triangles est-elle résolue ?
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let lambda = $state.raw(null);        // la longueur d'onde (une valeur), ou null

  // Giac calcule a × i ÷ D, chaque grandeur avec son unité, et convertit en milliardièmes de mètre.
  async function calculer() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(expressionDeLambda(pas.nombre), "nm");
      lambda = creerLongueurDOnde(Number(reponse.nombre), pas);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Pourquoi une frange brillante ici, et du noir juste à côté ? C'est la règle de l'épisode
    V5. Sur la première frange brillante, les deux trajets de la lumière diffèrent
    exactement d'une longueur d'onde. Il reste à trouver cette différence, δ.
    <strong>Regarde les deux triangles de la figure, et compare-les.</strong>
  </div>

  <Triangles />

  <div class="ecran-panneau">
    <p class="ecran-note">
      Le petit triangle, orange, a pour côtés a et δ. Le grand, bleu, a pour côtés D et i.
    </p>
    <Question question={QUESTION_DES_TRIANGLES} auJuste={() => { compris = true; }} />

    {#if compris}
      <Formule latex={"\\dfrac{\\delta}{a} = \\dfrac{i}{D} \\quad\\text{et}\\quad \\delta = \\lambda \\quad\\text{donc}\\quad \\lambda = \\dfrac{a \\times i}{D}"} bloc />
      <div class="valeurs">
        <ValeurAffichee valeur={ecart} />
        <ValeurAffichee valeur={pas} />
        <ValeurAffichee valeur={distance} />
      </div>
      {#if lambda === null}
        <button class="bouton-principal" onclick={calculer} disabled={enCours}>Calculer a × i ÷ D avec Giac</button>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
        <p class="ligne" aria-live="polite">La longueur d'onde : <ValeurAffichee valeur={lambda} /></p>
        <p class="ecran-encadre">
          650 milliardièmes de mètre : moins d'un millième de millimètre. Tu viens de
          mesurer cela avec une règle graduée en millimètres. Le montage a servi de loupe :
          l'écran est dix mille fois plus loin que les fentes ne sont écartées, et le pas
          des franges est dix mille fois la longueur d'onde.
        </p>
        <Admis phrases={ADMIS_DES_TRIANGLES} />
        <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
      {/if}
      {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
</style>
