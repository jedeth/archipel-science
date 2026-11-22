<!--
  ÉPISODE V5 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNE-ONDES.md, 6, V5 : « renfort quand l'écart vaut un nombre entier de longueurs d'onde ;
  calme quand il vaut un entier et demi. »

  Le geste de calcul : COMPTER UNE LONGUEUR DANS UNE AUTRE UNITÉ. Le joueur a relevé quatre
  différences de trajets, en mètres. Giac les divise par la longueur d'onde : elles
  deviennent 0 ; 0,5 ; 1 ; 1,5 (à un ou deux centièmes près). La règle se lit alors toute
  seule. Une question l'applique ensuite à une note deux fois plus aiguë.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { QUESTION_DE_LA_NOTE_AIGUE, ADMIS_DE_LA_FORMULE, expressionDuRapport, creerLongueurDOnde, creerRapport } from "./donnees.js";

  // carnet : ce que le joueur a noté (ses quatre relevés, et la longueur d'onde).
  let { carnet, auContinuer } = $props();

  // svelte-ignore state_referenced_locally
  const lambda = creerLongueurDOnde(carnet.lambda);
  // svelte-ignore state_referenced_locally
  const RELEVES = carnet.releves;

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  // Les rapports calculés par Giac : un par relevé, dans le même ordre ; ou null.
  let rapports = $state.raw(null);
  let compris = $state(false);          // la question de la note aiguë est-elle résolue ?

  // Giac divise chaque différence par la longueur d'onde.
  // « async » : la fonction attend Giac sans bloquer l'écran.
  async function diviser() {
    enCours = true;
    erreur = null;
    try {
      const faits = [];
      // « for … of » : on prend les relevés un par un.
      for (const releve of RELEVES) {
        const reponse = await demanderAGiac(expressionDuRapport(releve.difference.nombre, lambda.nombre));
        const nombre = Number(reponse);
        // Number("abc") rend NaN (« pas un nombre ») : on vérifie que Giac a bien rendu un nombre.
        if (Number.isNaN(nombre)) { throw new Error("Réponse de Giac illisible : " + reponse); }
        faits.push(creerRapport(nombre, releve.difference, lambda));
      }
      rapports = faits;
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Tes quatre différences sont en mètres. Les flèches, elles, comptent en tours, c'est-à-dire
    en longueurs d'onde.
    <strong>Fais diviser chaque différence par la longueur d'onde, et lis la règle.</strong>
  </div>

  <div class="ecran-panneau">
    <div class="valeurs"><ValeurAffichee valeur={lambda} /></div>

    <table class="tableau">
      <thead>
        <tr><th>Le son</th><th>Différence</th><th>En longueurs d'onde</th></tr>
      </thead>
      <tbody>
        {#each RELEVES as releve, rang (releve.numero)}
          <tr>
            <td class="sorte">{releve.sorte}</td>
            <td><ValeurAffichee valeur={releve.difference} avecSymbole={false} /></td>
            {#if rapports !== null}
              <td><ValeurAffichee valeur={rapports[rang]} avecSymbole={false} /></td>
            {:else}
              <td class="vide">à calculer</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>

    {#if rapports === null}
      <button class="bouton-principal" onclick={diviser} disabled={enCours}>Diviser par λ avec Giac</button>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        À un ou deux centièmes près : 0 ; 0,5 ; 1 ; 1,5. Le son est fort quand la
        différence des trajets vaut un nombre entier de longueurs d'onde. Il est calme
        quand elle vaut un entier et demi.
      </p>
      <Formule latex={"\\text{renfort : } \\delta = n \\times \\lambda"} bloc />
      <Formule latex={"\\text{calme : } \\delta = \\left(n + \\tfrac{1}{2}\\right) \\times \\lambda"} bloc />
      <p class="ecran-note">Ici, n est un nombre entier : 0, 1, 2…</p>
      <Question question={QUESTION_DE_LA_NOTE_AIGUE} enColonne auJuste={() => { compris = true; }} />
    {/if}

    {#if compris}
      <Admis phrases={ADMIS_DE_LA_FORMULE} />
      <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
    {/if}
    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .tableau { align-self: stretch; border-collapse: collapse; font-size: 13px; }
  .tableau th { padding: 4px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  .tableau .sorte { font-weight: 700; }
  .tableau .vide { color: var(--encre-douce); font-style: italic; }
</style>
