<!--
  ÉPISODE C4 — ÉTAPE 4, KARLSRUHE (1860)
  ======================================
  Un pari comme les acteurs : combien de temps avant que l'idée d'Avogadro soit acceptée ? Puis
  Karlsruhe et Cannizzaro, qui retient 16 pour l'oxygène. Enfin, hors de l'étape datée, « le
  regard d'aujourd'hui » : avec la mesure moderne (1 g d'hydrogène pour 7,94 g d'oxygène), si
  l'eau est H₂O, l'oxygène pèse 2 × 7,94 = 15,9 hydrogènes. Le 7 de Dalton cumulait une erreur
  de mesure et une erreur de formule.
  Relecture du 22/11 : la valeur moderne est sortie de l'étape de 1860 ; le tableau dit
  « aujourd'hui » ; « 16, et non 7,94 (presque 8) ».
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
  import { RAPPORT_MODERNE, DALTON_O, REPONSES_DE_L_ACCEPTATION } from "./donnees.js";
  import { KARLSRUHE } from "./histoire.js";

  let { auContinuer } = $props();

  let pari = $state(null);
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
        detail: "Deux atomes d'hydrogène pour un d'oxygène : 1 g d'hydrogène contient deux fois plus d'atomes que les 7,94 g d'oxygène. Chaque oxygène pèse donc 2 × 7,94 hydrogènes. Calculé par Giac.",
        operation: "O = 2 \\times 7{,}94 \\times H", parents: [rapport]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <Bandeau numero={4} lieu="Karlsruhe" annee="1860" qui="Stanislao Cannizzaro, et cent quarante chimistes" />

  {#if pari === null}
    <div class="ecran-consigne">
      Nous sommes en 1811. L'idée d'Avogadro explique les volumes de l'eau et de l'ammoniac. À ton
      avis, combien de temps faudra-t-il pour que les chimistes l'acceptent ?
    </div>
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DE_L_ACCEPTATION} choisie={pari} enColonne auChoisir={(r) => { pari = r; }} />
    </div>
  {:else}
    <div class="ecran-consigne">{KARLSRUHE.texte}</div>
    <div class="ecran-panneau">
      <p class="ecran-encadre">
        {pari.id === "cinquante" ? "C'était ton pari : un demi-siècle." : "Ton pari était trop rapide : un demi-siècle."}
        Et même après Karlsruhe, il faudra encore des années pour que tous adoptent les nouvelles
        formules. Cannizzaro, lui, retient pour l'atome d'oxygène 16 fois l'hydrogène.
      </p>

      <div class="aujourdhui">
        <p class="titre">Le regard d'aujourd'hui</p>
        <p>On mesure aujourd'hui, dans l'eau, 1 g d'hydrogène pour 7,94 g d'oxygène. Si l'eau est H₂O, combien pèse un atome d'oxygène ?</p>
        {#if masse === null}
          <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec Giac</button>
        {:else}
          <p class="mesure">Atome d'oxygène : <ValeurAffichee valeur={masse} avecSymbole={false} /> fois l'hydrogène</p>
          <table class="ecran-carnet trois">
            <thead><tr><th></th><th>formule</th><th>oxygène</th></tr></thead>
            <tbody>
              <tr><td>Dalton, 1808</td><td>HO</td><td>{DALTON_O}</td></tr>
              <tr><td>HO, mesure d'aujourd'hui</td><td>HO</td><td>7,94</td></tr>
              <tr><td>H₂O, mesure d'aujourd'hui</td><td>H₂O</td><td>15,9</td></tr>
            </tbody>
          </table>
          <p>
            16, et non 7,94 (presque 8). Le 7 de Dalton cumulait deux erreurs : une mesure un peu
            faible (7 au lieu de 7,94), et une formule fausse (HO). La formule et la masse de
            l'atome se décident ensemble. Si tu as ouvert le « prouver » de la porte de l'épisode
            7b, le spectre y disait déjà : 16.
          </p>
          <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
        {/if}
      </div>
    </div>
  {/if}
  {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .trois { margin: 6px auto; }
  .aujourdhui { padding: 10px 12px; border-radius: 12px; border: 2px dashed var(--calculee); background: var(--carte); font-size: 15px; }
  .aujourdhui p { margin: 0 0 8px 0; }
  .titre { font-size: 13px; font-weight: 700; color: var(--calculee); }
</style>
