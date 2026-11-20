<!--
  ÉPISODE 3b — SCÈNE 2, « LE NOMBRE CACHÉ »
  =========================================
  CADRAGE.md : « il divise ses mesures de T par cette quantité et trouve toujours 6,28. Il
  reconnaît 2π : T = 2π √(m/k). »

  QUATRE PHASES, le joueur avance à son rythme :
    1. « premiere » : la première division, faite par le joueur (Giac calcule) ;
    2. « autres »   : les sept autres, faites par l'application pour lui, qui le dit ;
    3. « nombre »   : ce nombre qui revient, le connais-tu ? (l'échauffement l'a préparé) ;
    4. « formule »  : la formule complète, et une période PRÉVUE comparée à une période LUE.
       C'est la réponse à la porte de l'épisode 3a : on peut prévoir sans mesurer.

  Les huit mesures sont celles de l'épisode 3a, REFAITES pour le joueur et annoncées comme
  telles : l'application ne garde rien d'un épisode à l'autre.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac, calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    mesuresDeLEpisode3a, quotientEnGiac, creerQuotient, REPONSES_DU_NOMBRE,
    BONNE_REPONSE_DU_NOMBRE, COMMENTAIRES_DU_NOMBRE, ADMIS_DU_NOMBRE, nomDuRessort, creerPeriodePrevue
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  // $state.raw : on remplace toute la liste d'un coup, sans modifier ses éléments.
  let mesures = $state.raw(mesuresDeLEpisode3a());
  let phase = $state("premiere");        // "premiere", "autres", "nombre" ou "formule"
  let occupe = $state(false);
  let erreur = $state("");
  let reponse = $state(null);
  let prevue = $state(null);             // la période prévue par la formule, ou null

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let juste = $derived(reponse !== null && reponse.id === BONNE_REPONSE_DU_NOMBRE);
  // La mesure de 100 g sur le ressort souple : celle que l'on compare à la formule.
  let reference = $derived(mesures.find((m) => m.raideur === 4 && m.masse.nombre === 100));

  // ---- Les actions ------------------------------------------------------------

  // Fait calculer par Giac le quotient d'une mesure, et le range dans la liste.
  async function calculerQuotient(indice) {
    const nombre = Number(await demanderAGiac(quotientEnGiac(mesures[indice])));
    if (Number.isNaN(nombre)) { throw new Error("réponse illisible"); }
    mesures = mesures.map((m, i) => (i === indice ? { ...m, quotient: creerQuotient(m, nombre) } : m));
  }

  async function diviserLaPremiere() {
    occupe = true;
    erreur = "";
    try {
      await calculerQuotient(0);
      phase = "autres";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  async function diviserLesAutres() {
    occupe = true;
    erreur = "";
    try {
      for (let i = 1; i < mesures.length; i++) {
        await calculerQuotient(i);
      }
      phase = "nombre";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // La formule trouvée, appliquée à 100 g et 4 N/m : la période PRÉVUE, sans chronomètre.
  async function prevoir() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("2*pi*sqrt(100_g/4_(N/m))", "s");
      prevue = creerPeriodePrevue(reference, r.nombre);
      phase = "formule";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "premiere"}
      Voici les huit mesures de l'épisode 3a, refaites pour toi : quatre masses, deux
      ressorts. Divise la première période par <Formule latex={"\\sqrt{m/k}"} /> : s'il n'y a
      pas de nombre caché, tu dois trouver 1.
    {:else if phase === "autres"}
      Ce n'est pas 1 : un nombre se cache bien devant la racine. Est-ce toujours le même ?
      Les sept autres divisions sont faites pour toi, par Giac.
    {:else if phase === "nombre"}
      Huit mesures, deux ressorts, quatre masses : toujours 6,28, à un ou deux centièmes
      près. Ce nombre, tu l'as rencontré tout à l'heure.
    {:else}
      La formule est complète. Tu peux maintenant prévoir une période sans chronomètre.
    {/if}
  </div>

  <table class="ecran-carnet tableau">
    <thead>
      <tr><th>ressort</th><th>masse</th><th>période T</th><th>T / √(m/k)</th></tr>
    </thead>
    <tbody>
      {#each mesures as m (m.periode.id)}
        <tr>
          <td class="ressort">{nomDuRessort(m.raideur).replace("ressort ", "")} ({m.raideur} N/m)</td>
          <td><ValeurAffichee valeur={m.masse} avecSymbole={false} /></td>
          <td><ValeurAffichee valeur={m.periode} avecSymbole={false} /></td>
          <td>
            {#if m.quotient}
              <ValeurAffichee valeur={m.quotient} avecSymbole={false} />
            {:else}
              <span class="vide">?</span>
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <p class="ecran-note">Touche un nombre pour voir d'où il vient.</p>

  <div class="ecran-panneau">
    {#if phase === "premiere"}
      <button class="bouton-principal" disabled={occupe} onclick={diviserLaPremiere}>Diviser la première</button>
    {:else if phase === "autres"}
      <button class="bouton-principal" disabled={occupe} onclick={diviserLesAutres}>Faire les sept autres</button>
    {:else if phase === "nombre"}
      <Choix reponses={REPONSES_DU_NOMBRE} choisie={reponse} bloque={juste} enColonne
             auChoisir={(r) => { reponse = r; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{COMMENTAIRES_DU_NOMBRE[reponse.id]}</p>
      {/if}
      {#if juste}
        <div class="ecran-encadre formule">
          <p>La période s'écrit donc :</p>
          <Formule latex={"T = 2\\pi \\, \\sqrt{\\dfrac{m}{k}}"} bloc />
          <p>
            Les unités ont donné la racine ; les mesures ont donné le nombre. Il fallait les
            deux.
          </p>
        </div>
        <button class="bouton-principal" disabled={occupe} onclick={prevoir}>Prévoir une période</button>
      {/if}
    {:else}
      <div class="ecran-encadre">
        <p>Pour 100 g sur le ressort souple, Giac applique la formule :</p>
        <Formule latex={"T = 2\\pi \\, \\sqrt{\\dfrac{100\\,\\mathrm{g}}{4\\,\\mathrm{N/m}}} = " + formaterNombre(prevue.nombre, 3).replace(",", "{,}") + "\\,\\mathrm{s}"} bloc />
        <p>
          Prévue par le calcul : <ValeurAffichee valeur={prevue} avecSymbole={false} />. Lue au chronomètre
          (puis divisée par cinq) : <ValeurAffichee valeur={reference.periode} avecSymbole={false} />.
          Les deux se rejoignent au millième près. C'est la réponse à la porte de
          l'épisode 3a : avec la masse et la raideur, on peut prévoir sans mesurer.
        </p>
      </div>
      <Admis phrases={ADMIS_DU_NOMBRE} />
      <button class="bouton-principal" onclick={() => auContinuer({ mesures: mesures })}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .tableau {
    margin-top: 6px;
  }

  .ressort {
    font-size: 12px;
    color: var(--encre-douce);
  }

  .vide {
    color: var(--encre-douce);
  }

  .formule p {
    margin: 0 0 6px 0;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
