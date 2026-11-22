<!--
  ÉPISODE V1 — ÉTAPE 8 : « FORMULE »
  ==================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 7 : « le joueur remplace k par k + 2k' dans la
  formule de l'épisode 3b. Giac vérifie la substitution et donne 0,889 s. »

  Le geste de calcul de l'épisode : REMPLACER une lettre par une expression.
    1. Du même côté : la formule de l'épisode 3b, telle quelle, redonne 0,993 s.
    2. En sens opposés : par quoi remplacer k ? Trois propositions. Pour chacune, Giac
       calcule la durée, avec les unités ; le joueur la compare à celle du chronomètre.
       Une mauvaise proposition n'est pas refusée : elle est montrée par sa conséquence
       (une durée qui n'est pas celle qu'on a mesurée).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    LIEN, REMPLACEMENTS, BON_REMPLACEMENT, ADMIS_DE_LA_FORMULE, PERIODE_ENSEMBLE, PERIODE_OPPOSEE,
    expressionDeLaPeriode, creerPeriodeParFormule
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu, sinon null
  // La durée donnée par la formule du même côté (une valeur calculée), ou null avant le calcul.
  let dureeDuMemeCote = $state.raw(null);
  // Le dernier remplacement essayé : { remplacement, valeur }, ou null.
  let essai = $state.raw(null);

  let trouve = $derived(essai !== null && essai.remplacement.id === BON_REMPLACEMENT);

  // Demande une durée à Giac. « async » : la fonction attend la réponse de Giac (await)
  // sans bloquer l'écran. try / catch : si Giac ne répond pas, on le dit au joueur.
  //   raideurPourGiac : la raideur à mettre sous la barre, écrite avec ses unités.
  async function demanderLaDuree(raideurPourGiac) {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(expressionDeLaPeriode(raideurPourGiac), "s");
      return Number(reponse.nombre);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
      return null;
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas, réussite ou échec
    }
  }

  // Étape 1 : la formule telle quelle, avec k = 4 N/m.
  async function verifierDuMemeCote() {
    const secondes = await demanderLaDuree("4_(N/m)");
    if (secondes !== null) { dureeDuMemeCote = creerPeriodeParFormule(secondes, "k", null); }
  }

  // Étape 2 : le joueur propose un remplacement de k.
  async function essayer(remplacement) {
    const secondes = await demanderLaDuree(remplacement.giac);
    if (secondes !== null) { essai = { remplacement: remplacement, valeur: creerPeriodeParFormule(secondes, remplacement.texte, LIEN) }; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Dans l'épisode 3b, tu as trouvé la durée d'un aller-retour d'une masse au bout d'un
    ressort. Du même côté, chaque masse oscille comme si elle était seule.
    <strong>Vérifie-le, puis adapte la formule au lâcher en sens opposés.</strong>
  </div>

  <div class="ecran-panneau">
    <Formule latex={"T = 2\\pi\\sqrt{\\dfrac{m}{k}}"} bloc />

    {#if dureeDuMemeCote === null}
      <button class="bouton-principal" onclick={verifierDuMemeCote} disabled={enCours}>Calculer avec Giac, pour 100 g et 4 N/m</button>
    {:else}
      <p class="ligne">La formule donne <ValeurAffichee valeur={dureeDuMemeCote} avecSymbole={false} /> ; le chronomètre avait donné {formaterNombre(PERIODE_ENSEMBLE, 3)} s.</p>

      <p class="ecran-encadre">
        En sens opposés, le chronomètre a donné {formaterNombre(PERIODE_OPPOSEE, 3)} s. La masse
        et la formule n'ont pas changé : c'est la raideur que sent chaque masse qui a changé.
      </p>
      <p class="demande">Par quoi faut-il remplacer k ?</p>
      <!-- Trois boutons : un par proposition. Une fois la bonne trouvée, ils sont grisés. -->
      <div class="propositions">
        {#each REMPLACEMENTS as remplacement (remplacement.id)}
          <button class="bouton-secondaire" class:choisie={essai !== null && essai.remplacement.id === remplacement.id}
                  onclick={() => essayer(remplacement)} disabled={enCours || trouve}>
            <Formule latex={remplacement.latex} />
          </button>
        {/each}
      </div>

      {#if essai !== null}
        <Formule latex={"T = 2\\pi\\sqrt{\\dfrac{m}{" + essai.remplacement.latex + "}}"} bloc />
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={essai.valeur} avecSymbole={false} /></p>
        {#if trouve}
          <p class="ecran-encadre">
            C'est la durée du chronomètre. Tu as remplacé une lettre par une expression :
            la formule de l'épisode 3b sert encore, avec la raideur que la masse sent
            vraiment.
          </p>
          <Admis phrases={ADMIS_DE_LA_FORMULE} />
          <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
        {:else}
          <p class="ecran-encadre detour">
            Le chronomètre a donné {formaterNombre(PERIODE_OPPOSEE, 3)} s : ce n'est pas la même
            durée. Relis la dernière situation des flèches, et essaie un autre remplacement.
          </p>
        {/if}
      {/if}
    {/if}

    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .ligne { margin: 0; text-align: center; }
  .demande { margin: 0; font-weight: 700; }
  .propositions { display: flex; gap: 8px; align-self: stretch; }
  /* flex: 1 : les trois boutons se partagent la largeur à parts égales. */
  .propositions button { flex: 1; }
  .choisie { border-color: var(--action); box-shadow: inset 0 0 0 2px var(--action); }
  /* Le commentaire d'une mauvaise proposition : un liseré orange, ni rouge ni croix. */
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
