<!--
  ÉPISODE C4 — ÉTAPE 2, GAY-LUSSAC (PARIS, 1808-1810)
  ===================================================
  Les gaz s'unissent selon des rapports simples de VOLUMES : pour l'eau, « 100 d'oxygène pour
  200 d'hydrogène » (Gay-Lussac et Humboldt). Calcul : 200 ÷ 100 = 2. Avec l'eau HO de Dalton,
  pourquoi deux fois plus de volume d'hydrogène ? Puis le pari, comme les acteurs : Dalton
  (1810) a-t-il raison de douter des mesures ?
  Relecture du 22/11 : on dit « hydrogène » et « oxygène » (les noms « dihydrogène » et
  « dioxygène » supposeraient déjà des paires) ; les deux volumes de vapeur, rapportés par
  Avogadro en 1811, attendent l'étape suivante ; les volumes sont des valeurs ADMISES (la
  mesure de Gay-Lussac et Humboldt), pas des lectures du joueur.
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Volumes from "./Volumes.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
  import { REPONSES_DU_DOUTE, COMMENTAIRES_DU_DOUTE } from "./donnees.js";
  import { GAY_LUSSAC, DOUTE_DE_DALTON } from "./histoire.js";

  let { auContinuer } = $props();

  let rapport = $state.raw(null);
  let pari = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(200/100)"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const h = creerValeurAdmise({ symbole: "V_H", nom: "volume d'hydrogène", nombre: 200, unite: "volumes", decimales: 0, detail: "La mesure de Gay-Lussac et Humboldt : « 100 d'oxygène pour 200 d'hydrogène ». Ce n'est pas une mesure faite par nous." });
      const o = creerValeurAdmise({ symbole: "V_O", nom: "volume d'oxygène", nombre: 100, unite: "volumes", decimales: 0, detail: "La même mesure de Gay-Lussac et Humboldt." });
      rapport = creerValeurCalculee({
        symbole: "R", nom: "volume d'hydrogène divisé par le volume d'oxygène", nombre: r, unite: "", decimales: 0,
        detail: "200 volumes d'hydrogène pour 100 d'oxygène : exactement le double. Calculé par Giac.",
        operation: "R = \\dfrac{200}{100}", parents: [h, o]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <Bandeau numero={2} lieu="Paris" annee="1808-1810" qui="Joseph Louis Gay-Lussac, chimiste ; et la réponse de Dalton" />
  <div class="ecran-consigne">{GAY_LUSSAC.texte}</div>

  <Volumes colonnes={[{ titre: "hydrogène", n: 2, formule: null }, { titre: "oxygène", n: 1, formule: null }]} />

  <div class="ecran-panneau">
    {#if rapport === null}
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Combien de fois plus d'hydrogène ?</button>
    {:else}
      <p class="mesure">Hydrogène ÷ oxygène : <ValeurAffichee valeur={rapport} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Deux fois plus de volume d'hydrogène, exactement : un petit nombre entier. Or avec l'eau HO
        de Dalton, un atome d'hydrogène pour un d'oxygène, pourquoi faudrait-il deux fois plus de
        volume d'hydrogène ? Pour Dalton, un rapport aussi rond est suspect.
      </p>
      <p class="citation">{DOUTE_DE_DALTON}</p>
      <p class="question">À ton avis, en 1810 : Dalton a-t-il raison de douter ?</p>
      <Choix reponses={REPONSES_DU_DOUTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <p class="ecran-encadre">{COMMENTAIRES_DU_DOUTE[pari.id]}</p>
        <button class="bouton-principal" onclick={auContinuer}>Verceil, 1811</button>
      {/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .question { margin: 8px 0 4px 0; font-weight: 700; }
  .citation { margin: 6px 0; padding-left: 10px; border-left: 3px solid var(--admise); font-style: italic; font-size: 14px; }
</style>
