<!--
  ÉPISODE V4 — ÉTAPE 5 : « LAPLACE » (quatrième temps de l'enquête, première partie)
  =================================================================================
  LIGNE-ONDES.md, 6, V4 : « Laplace répare le calcul. Comprimé très vite, l'air s'échauffe,
  comme dans une pompe à vélo ; il résiste davantage. La formule de Newton est multipliée
  par racine de 1,4 : 331 m/s. Ce qu'on admet : le nombre 1,4. »

  Trois temps :
    1. LE PISTON. Le joueur l'enfonce d'un dixième, lentement puis vite. Lentement, la
       pression monte de 113 hPa et la température ne bouge pas. Vite, elle monte de
       161 hPa, et l'air s'échauffe de 12,6 °C. Le ressort de l'air est 1,4 fois plus raide
       quand on le comprime vite.
    2. LE SON. Un son comprime l'air des centaines de fois par seconde : c'est « vite ».
    3. LA FORMULE RÉPARÉE. Giac calcule racine(1,4 × P ÷ ρ) : 331,2 m/s. La mesure de 1738
       donnait 333. Le pari est rappelé.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Piston from "./Piston.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    QUESTION_DU_SON_RAPIDE, EXPRESSION_DE_LAPLACE, RAPPEL_DU_PARI, ADMIS_DE_LAPLACE,
    creerPression, creerPressionDuPiston, creerTemperatureDuPiston, creerHausse, creerVitesseDeLaplace, creerVitesseDe1738
  } from "./donnees.js";

  // carnet : ce que le joueur a noté (son pari).
  let { carnet, auContinuer } = $props();

  // ---- Le piston --------------------------------------------------------------------------------
  // L'état du piston : "repos" (pas enfoncé), "lent" (enfoncé lentement), "vite" (enfoncé vite).
  let etat = $state("repos");
  // Les façons d'enfoncer déjà essayées. $state.raw : on remplace la liste entière.
  let essayees = $state.raw([]);
  let lesDeux = $derived(essayees.includes("lent") && essayees.includes("vite"));

  // Ce que montrent le manomètre et le thermomètre, selon l'état du piston.
  let pression = $derived(etat === "repos" ? creerPression() : creerPressionDuPiston(etat === "vite"));
  let temperature = $derived(creerTemperatureDuPiston(etat === "vite"));

  function enfoncer(facon) {
    etat = facon;
    if (!essayees.includes(facon)) { essayees = [...essayees, facon]; }
  }

  // ---- Le son, puis la formule ------------------------------------------------------------------
  let compris = $state(false);          // la question « lentement ou vite ? » est-elle résolue ?
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let vitesse = $state.raw(null);       // la vitesse donnée par la formule réparée (une valeur), ou null
  const mesure = creerVitesseDe1738();

  async function calculer() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DE_LAPLACE, "m/s");
      vitesse = creerVitesseDeLaplace(Number(reponse.nombre), 0);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Paris, 1816. Pierre-Simon Laplace remarque ce que Newton n'avait pas vu : comprimé très
    vite, l'air s'échauffe, comme dans une pompe à vélo.
    <strong>Enfonce le piston d'un dixième, lentement puis vite, et compare la pression.</strong>
  </div>

  <Piston enfonce={etat !== "repos"} vite={etat === "vite"} />

  <div class="ecran-panneau">
    <div class="boutons">
      <button class="bouton-principal" onclick={() => enfoncer("lent")} disabled={etat !== "repos"}>Enfoncer lentement</button>
      <button class="bouton-principal" onclick={() => enfoncer("vite")} disabled={etat !== "repos"}>Enfoncer vite</button>
      <button class="bouton-secondaire" onclick={() => { etat = "repos"; }} disabled={etat === "repos"}>Relâcher</button>
    </div>
    <!-- Le manomètre et le thermomètre. -->
    <div class="valeurs" aria-live="polite">
      <ValeurAffichee valeur={pression} />
      <ValeurAffichee valeur={temperature} />
    </div>

    {#if lesDeux}
      <table class="tableau">
        <thead>
          <tr><th>Enfoncé</th><th>Hausse de pression</th><th>Température</th></tr>
        </thead>
        <tbody>
          <tr>
            <td class="facon">lentement</td>
            <td><ValeurAffichee valeur={creerHausse(false)} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={creerTemperatureDuPiston(false)} avecSymbole={false} /></td>
          </tr>
          <tr>
            <td class="facon">vite</td>
            <td><ValeurAffichee valeur={creerHausse(true)} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={creerTemperatureDuPiston(true)} avecSymbole={false} /></td>
          </tr>
        </tbody>
      </table>
      <p class="ecran-encadre">
        Pour le même enfoncement, la pression monte de 113 hPa lentement, et de 161 hPa
        vite : environ 1,4 fois plus. Enfoncé lentement, l'air laisse partir sa chaleur.
        Enfoncé vite, il la garde, et il résiste davantage : son ressort est plus raide.
      </p>
      <Question question={QUESTION_DU_SON_RAPIDE} auJuste={() => { compris = true; }} />
    {:else}
      <p class="ecran-note">Essaie les deux façons d'enfoncer. Relâche entre les deux.</p>
    {/if}

    {#if compris}
      <Formule latex={"v = \\sqrt{\\dfrac{1{,}4 \\times P}{\\rho}}"} bloc />
      {#if vitesse === null}
        <button class="bouton-principal" onclick={calculer} disabled={enCours}>Calculer avec Giac</button>
      {:else}
        <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={vitesse} avecSymbole={false} /></p>
        <div class="valeurs"><ValeurAffichee valeur={mesure} /></div>
        <p class="ecran-encadre">
          La mesure de 1738 donnait 333 m/s. L'écart n'est plus que d'un demi pour cent.
          Le nombre caché devant la formule de Newton n'était pas 1, mais la racine de 1,4.
          Les unités ne pouvaient pas le voir : 1,4 n'a pas d'unité.
        </p>
        <p class="ecran-encadre">{RAPPEL_DU_PARI[carnet.pari.id]}</p>
        <Admis phrases={ADMIS_DE_LAPLACE} />
        <button class="bouton-principal" onclick={auContinuer}>Refaire la mesure</button>
      {/if}
      {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
  .tableau { align-self: stretch; border-collapse: collapse; font-size: 13px; }
  .tableau th { padding: 4px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  .tableau .facon { font-weight: 600; }
</style>
