<!--
  ÉPISODE V4 — ÉTAPE 3 : « NEWTON » (deuxième temps de l'enquête)
  ===============================================================
  LIGNE-ONDES.md, 6, V4 : « Newton, 1687 : l'air est une file de ressorts. Sa raideur est sa
  pression (c'est le ressort de l'air), son inertie sa masse volumique. Le joueur calcule
  v = racine(P ÷ ρ) : 280 m/s. »

  Le geste de calcul est celui des épisodes V2 et V3 : TROUVER UNE FORMULE PAR LES UNITÉS.
  Quatre combinaisons de P et de ρ ; Giac les calcule avec les unités et refuse celles qui
  ne sont pas des vitesses.

  CE QUE L'ÉCRAN DIT À LA FIN : les unités ne voient pas un nombre caché devant la formule.
  Dans V2 et V3, la mesure avait répondu « 1 ». Ici, la mesure va répondre autre chose :
  c'est tout le sujet de l'enquête.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac, lireReponseAvecUnite, calculerEnUnite } from "../../lib/giac.js";
  import { uniteMksaEnLatex } from "../ep3b/donnees.js";
  import { COMBINAISONS, BONNE_COMBINAISON, ADMIS_DE_NEWTON, creerPression, creerMasseVolumique, creerVitesseDeNewton } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { newton: la vitesse calculée, en m/s }.
  let { auContinuer } = $props();

  const pression = creerPression();
  const masseVolumique = creerMasseVolumique(0);

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  // Le dernier essai : { combinaison, valeur } si Giac a accepté,
  //                    { combinaison, unite } (une unité écrite en LaTeX) s'il a refusé.
  let essai = $state.raw(null);
  let trouve = $derived(essai !== null && essai.combinaison.id === BONNE_COMBINAISON);

  // Le joueur choisit une combinaison. « async » : la fonction attend Giac sans bloquer l'écran.
  async function essayer(combinaison) {
    enCours = true;
    erreur = null;
    try {
      // Giac calcule avec les unités, puis convertit en mètres par seconde.
      const reponse = await calculerEnUnite(combinaison.giac, "m/s");
      essai = { combinaison: combinaison, valeur: creerVitesseDeNewton(Number(reponse.nombre)) };
    } catch (refus) {
      // Giac refuse : les unités ne sont pas celles d'une vitesse. On lui demande alors ce
      // que la combinaison vaut dans les unités de base (« mksa » : mètre, kilogramme, seconde, ampère).
      try {
        const enUnitesDeBase = lireReponseAvecUnite(await demanderAGiac("mksa(" + combinaison.giac + ")"));
        essai = { combinaison: combinaison, unite: uniteMksaEnLatex(enUnitesDeBase.unite) };
      } catch (e) {
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Londres, 1687. Isaac Newton regarde l'air comme ta file de l'épisode V2 : des tranches
    d'air qui se poussent l'une l'autre. Le ressort, c'est la pression de l'air (P).
    L'inertie, c'est la masse d'un mètre cube d'air (ρ, la lettre grecque « rhô »).
    <strong>Quelle combinaison de P et de ρ donne une vitesse ?</strong>
  </div>

  <div class="ecran-panneau">
    <div class="valeurs">
      <ValeurAffichee valeur={pression} />
      <ValeurAffichee valeur={masseVolumique} />
    </div>

    <!-- Les quatre combinaisons : une grille de deux colonnes. -->
    <div class="combinaisons">
      {#each COMBINAISONS as combinaison (combinaison.id)}
        <button class="bouton-secondaire" class:choisie={essai !== null && essai.combinaison.id === combinaison.id}
                onclick={() => essayer(combinaison)} disabled={enCours || trouve}>
          <Formule latex={combinaison.latex} />
        </button>
      {/each}
    </div>

    {#if essai !== null && !trouve}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-encadre detour" aria-live="polite">
        Giac refuse de convertir en mètres par seconde. Cette combinaison donne des
        <Formule latex={essai.unite} /> : {essai.combinaison.refus} Essaie une autre combinaison.
      </p>
    {/if}

    {#if trouve}
      <Formule latex={"v = \\sqrt{\\dfrac{P}{\\rho}}"} bloc />
      <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={essai.valeur} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        C'est la même forme que pour la file et pour la corde : un ressort, divisé par une
        inertie, sous une racine. Mais les unités ne voient pas un nombre caché devant la
        formule. Dans les épisodes V2 et V3, la mesure avait répondu : 1. Ici aussi, il
        faut une mesure.
      </p>
      <Admis phrases={ADMIS_DE_NEWTON} />
      <button class="bouton-principal" onclick={() => auContinuer({ newton: essai.valeur.nombre })}>Aller écouter le canon</button>
    {/if}

    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* Une grille de deux colonnes égales. */
  .combinaisons { align-self: stretch; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .combinaisons button { min-height: 64px; }
  .choisie { border-color: var(--action); box-shadow: inset 0 0 0 2px var(--action); }
  .ligne { margin: 0; text-align: center; }
  /* Le commentaire d'un essai refusé : un liseré orange, ni rouge ni croix. */
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
