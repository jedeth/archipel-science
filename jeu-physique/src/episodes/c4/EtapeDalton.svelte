<!--
  ÉPISODE C4 — ÉTAPE 1, DALTON (MANCHESTER, 1808)
  ===============================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C4 : « quand on n'obtient qu'une combinaison de deux corps,
  il faut présumer qu'elle est binaire » ; l'eau, « comme 1 à 7, à peu près » : H = 1, O = 7.
  Le joueur, avec la boîte de Dalton (un seul trou à l'oxygène), construit l'eau la plus
  simple : HO. Calcul : la masse de l'atome d'oxygène, 7 fois celle de l'hydrogène.
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
  import { paillasseVide, ajouterMolecule, accrocher, bilan } from "../../lib/paillasse.js";
  import Admis from "../../composants/Admis.svelte";
  import { DALTON_O, ADMIS_DE_DALTON } from "./donnees.js";
  import { DALTON } from "./histoire.js";

  let { auContinuer } = $props();

  let etat = $state.raw(ajouterMolecule(ajouterMolecule(paillasseVide(), "O_DALTON"), "H_SEUL"));
  let masse = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");
  let construite = $derived(bilan(etat).parFormule.HO === 1);

  function surAccrocher(a, b) { const r = accrocher(etat, a, b); etat = r.etat; return r.refus; }

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(" + DALTON_O + "/1)"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const mesure = creerValeurAdmise({
        symbole: "r", nom: "grammes d'oxygène pour 1 g d'hydrogène, d'après Dalton", nombre: DALTON_O, unite: "g", decimales: 0,
        detail: "La mesure de Dalton en 1808 : l'eau est faite d'hydrogène et d'oxygène « comme 1 à 7, à peu près ». Ce n'est pas une mesure faite par nous."
      });
      masse = creerValeurCalculee({
        symbole: "O", nom: "masse de l'atome d'oxygène, en masses d'hydrogène, si l'eau est HO", nombre: r, unite: "", decimales: 0,
        detail: "Si l'eau est HO, il y a autant d'atomes dans 1 g d'hydrogène que dans 7 g d'oxygène : chaque atome d'oxygène pèse donc 7 fois plus. Calculé par Giac.",
        operation: "O = \\dfrac{7\\,\\mathrm{g}}{1\\,\\mathrm{g}} \\times H", parents: [mesure]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <Bandeau numero={1} lieu="Manchester" annee="1808" qui="John Dalton, maître d'école et savant" />
  <div class="ecran-consigne">
    {#if !construite}
      {DALTON.idee} Sur sa paillasse, l'oxygène n'a qu'un trou. Fabrique son eau : touche une
      boule, puis l'autre.
    {:else}
      L'eau de Dalton : un hydrogène, un oxygène. HO.
    {/if}
  </div>

  <Paillasse3D {etat} peutAccrocher={!construite} auAccrocher={surAccrocher} hauteur={200} />

  <div class="ecran-panneau">
    {#if construite}
      <p class="ecran-encadre">{DALTON.mesure}</p>
      {#if masse === null}
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Combien pèse l'atome d'oxygène ?</button>
      {:else}
        <p class="mesure">Atome d'oxygène : <ValeurAffichee valeur={masse} avecSymbole={false} /> fois l'hydrogène</p>
        <p class="ecran-encadre">Pour Dalton, l'atome d'oxygène pèse 7 fois l'atome d'hydrogène. Retiens ce nombre : la formule et la masse vont ensemble. Si l'eau n'est pas HO, ce nombre change.</p>
        <Admis phrases={ADMIS_DE_DALTON} />
        <button class="bouton-principal" onclick={auContinuer}>Paris, au même moment</button>
      {/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
</style>
