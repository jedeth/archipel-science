<!--
  ÉPISODE C4 — ÉTAPE 2, GAY-LUSSAC (PARIS, 1808)
  ==============================================
  Les gaz s'unissent selon des rapports simples de VOLUMES : pour l'eau, 2 volumes de
  dihydrogène pour 1 de dioxygène (C1), et 2 volumes de vapeur. Calcul : 3 volumes de gaz en
  donnent 2 de vapeur. Puis le pari, comme les acteurs : Dalton a-t-il raison de douter ?
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Volumes from "./Volumes.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurLue, creerValeurCalculee } from "../../lib/valeurs.js";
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
      const r = Number(await demanderAGiac("evalf(2/(2+1))"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const avant = creerValeurLue({ symbole: "V_1", nom: "volumes de gaz avant (dihydrogène et dioxygène)", nombre: 3, unite: "volumes", decimales: 0, detail: "Lu sur les éprouvettes graduées : 2 volumes de dihydrogène et 1 de dioxygène." });
      const apres = creerValeurLue({ symbole: "V_2", nom: "volumes de vapeur d'eau après", nombre: 2, unite: "volumes", decimales: 0, detail: "Lu sur l'éprouvette, à la même température que les gaz." });
      rapport = creerValeurCalculee({
        symbole: "R", nom: "volume après, divisé par le volume avant", nombre: r, unite: "", decimales: 2,
        detail: "2 volumes de vapeur pour 3 volumes de gaz : le volume a diminué d'un tiers. Calculé par Giac.",
        operation: "R = \\dfrac{2}{2 + 1}", parents: [avant, apres]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <Bandeau numero={2} lieu="Paris" annee="1808" qui="Joseph Louis Gay-Lussac, chimiste" />
  <div class="ecran-consigne">{GAY_LUSSAC.texte}</div>

  <Volumes colonnes={[{ titre: "dihydrogène", n: 2, formule: null }, { titre: "dioxygène", n: 1, formule: null }, { titre: "vapeur d'eau", n: 2, formule: null }]} />

  <div class="ecran-panneau">
    {#if rapport === null}
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Que devient le volume ?</button>
    {:else}
      <p class="mesure">Volume après ÷ volume avant : <ValeurAffichee valeur={rapport} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Trois volumes de gaz en donnent deux de vapeur : des nombres entiers, petits, simples. Or
        avec l'eau HO de Dalton, un atome d'hydrogène pour un d'oxygène, pourquoi faudrait-il deux
        fois plus de volume d'hydrogène ? Et pourquoi la vapeur prendrait-elle deux volumes ?
      </p>
      <p class="citation">{DOUTE_DE_DALTON}</p>
      <p class="question">À ton avis, en 1808 : Dalton a-t-il raison de douter ?</p>
      <Choix reponses={REPONSES_DU_DOUTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <p class="ecran-encadre">{COMMENTAIRES_DU_DOUTE[pari.id]}</p>
        <button class="bouton-principal" onclick={auContinuer}>Turin, trois ans plus tard</button>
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
