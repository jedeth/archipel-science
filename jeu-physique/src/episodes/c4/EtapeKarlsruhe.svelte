<!--
  ÉPISODE C4 — ÉTAPE 4, KARLSRUHE (1860)
  ======================================
  L'idée d'Avogadro, reprise par Cannizzaro, est enfin acceptée. Calcul : dans l'eau, 1 g
  d'hydrogène pour 7,94 g d'oxygène (valeur d'aujourd'hui) ; si l'eau est H₂O, il y a deux
  hydrogènes par oxygène, et l'atome d'oxygène pèse 2 × 7,94 = 15,9 fois l'hydrogène : 16, et
  non 8. La formule et la masse se décident ensemble. Dalton, avec 7, cumulait deux erreurs :
  une erreur de mesure (7 au lieu de 7,94) et une erreur de formule (HO).
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
  import { RAPPORT_MODERNE, DALTON_O } from "./donnees.js";
  import { KARLSRUHE } from "./histoire.js";

  let { auContinuer } = $props();

  let masse = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(2*" + RAPPORT_MODERNE + ")"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const rapport = creerValeurAdmise({
        symbole: "r", nom: "grammes d'oxygène pour 1 g d'hydrogène dans l'eau", nombre: RAPPORT_MODERNE, unite: "g", decimales: 2,
        detail: "La mesure d'aujourd'hui, une valeur de table : 1 g d'hydrogène pour 7,94 g d'oxygène."
      });
      masse = creerValeurCalculee({
        symbole: "O", nom: "masse de l'atome d'oxygène, en masses d'hydrogène, si l'eau est H₂O", nombre: r, unite: "", decimales: 1,
        detail: "Deux atomes d'hydrogène pour un d'oxygène : le gramme d'hydrogène compte deux fois plus d'atomes que les 7,94 g d'oxygène. Chaque oxygène pèse donc 2 × 7,94 hydrogènes. Calculé par Giac.",
        operation: "O = 2 \\times 7{,}94 \\times H", parents: [rapport]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <Bandeau numero={4} lieu="Karlsruhe" annee="1860" qui="Stanislao Cannizzaro, et cent quarante chimistes" />
  <div class="ecran-consigne">{KARLSRUHE.texte}</div>

  <div class="ecran-panneau">
    <p class="ecran-encadre">
      Aujourd'hui, on mesure dans l'eau 1 g d'hydrogène pour 7,94 g d'oxygène. Si l'eau est
      H₂O, combien pèse un atome d'oxygène ?
    </p>
    {#if masse === null}
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec Giac</button>
    {:else}
      <p class="mesure">Atome d'oxygène : <ValeurAffichee valeur={masse} avecSymbole={false} /> fois l'hydrogène</p>
      <table class="ecran-carnet trois">
        <thead><tr><th></th><th>formule</th><th>oxygène</th></tr></thead>
        <tbody>
          <tr><td>Dalton, 1808</td><td>HO</td><td>{DALTON_O}</td></tr>
          <tr><td>si HO, avec 7,94</td><td>HO</td><td>7,94</td></tr>
          <tr><td>Cannizzaro, 1860</td><td>H₂O</td><td>15,9, soit 16</td></tr>
        </tbody>
      </table>
      <p class="ecran-encadre">
        16, et non 8. Le 7 de Dalton cumulait deux erreurs : une mesure un peu faible (7 au lieu de
        7,94), et une formule fausse (HO). La formule et la masse de l'atome se décident ensemble.
        C'est aussi ce que disait le spectre de la porte de l'épisode 7b : 16.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .trois { margin: 6px auto; }
</style>
