<!--
  ÉPISODE 6a — LE DÉFI, « L'HORLOGE DE RICHER »
  =============================================
  EPISODE-6-PENDULE.md : « l'horloge de Richer retarde de 148 secondes sur les 86 400 d'une
  journée. La période s'est allongée de 0,17 %. Comme T varie comme 1/√g, la pesanteur a
  baissé du double : environ 0,34 %. Le joueur fait ce calcul. »

  LES PHASES :
    1. « division » : quelle part de la journée ? (148 / 86 400 : Giac calcule 0,17 %) ;
    2. « cause »    : le fil n'a pas changé ; qu'est-ce qui a changé ? (« la longueur » est
                      accueillie : Newton y a pensé) ;
    3. « rapport »  : diviser la formule de Cayenne par celle de Paris (L et 2π s'en vont ;
                      Giac vérifie) ;
    4. « double »   : de combien g a-t-elle baissé ? 0,34 % (Giac) ;
    5. « cayenne »  : g à Cayenne, avec 9,81 à Paris : 9,776 N/kg.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac, sontEgales } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee, formaterNombre } from "../../lib/valeurs.js";
  import {
    DIVISIONS, REPONSES_DE_LA_CAUSE, COMMENTAIRES_DE_LA_CAUSE, REPONSES_DU_DOUBLE, BONNE_REPONSE_DU_DOUBLE,
    COMMENTAIRES_DU_DOUBLE, SECONDES_PAR_JOUR, RETARD, ADMIS_DU_DEFI
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("division");
  let choixDivision = $state(null);
  let cause = $state(null);
  let double = $state(null);
  let allongement = $state.raw(null);
  let baisse = $state.raw(null);
  let gCayenne = $state.raw(null);
  let rapportVerifie = $state(false);
  let occupe = $state(false);
  let erreur = $state("");

  const retard = creerValeurAdmise({
    symbole: "r", nom: "retard de l'horloge à Cayenne", nombre: RETARD, unite: "s", decimales: 0,
    detail: "Rapporté par Newton (Principia, livre III, prop. XX) : 2 min 28 s par jour. Ce n'est pas une lecture faite par nous."
  });
  const jour = creerValeurAdmise({
    symbole: "J", nom: "durée d'un jour", nombre: SECONDES_PAR_JOUR, unite: "s", decimales: 0,
    detail: "24 × 60 × 60 secondes : une définition."
  });

  async function choisirDivision(d) {
    choixDivision = d;
    erreur = "";
    if (!d.bonne) { return; }
    occupe = true;
    try {
      const r = Number(await demanderAGiac("evalf(" + d.giac + ")"));
      allongement = creerValeurCalculee({
        symbole: "a", nom: "allongement de la période", nombre: r * 100, unite: "%", decimales: 2,
        detail: "Le retard divisé par la durée d'un jour : chaque aller-retour a duré un peu plus, de cette part. Calculé par Giac.",
        operation: "a = \\dfrac{148}{86\\,400}", parents: [retard, jour]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; choixDivision = null; }
    occupe = false;
  }

  async function verifierRapport() {
    occupe = true;
    erreur = "";
    try {
      rapportVerifie = await sontEgales("((2*pi*sqrt(L/gC))/(2*pi*sqrt(L/gP)))^2", "gP/gC");
      phase = "double";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  async function calculerLaBaisse() {
    occupe = true;
    erreur = "";
    try {
      const b = Number(await demanderAGiac("evalf(1-1/(86400/(86400-148))^2)"));
      baisse = creerValeurCalculee({
        symbole: "b", nom: "baisse de la pesanteur de Paris à Cayenne", nombre: b * 100, unite: "%", decimales: 2,
        detail: "g est sous la racine : le rapport des pesanteurs est le CARRÉ du rapport des périodes. Calculé par Giac.",
        operation: "b = 1 - \\left(\\dfrac{86\\,400 - 148}{86\\,400}\\right)^{2}", parents: [retard, jour]
      });
      const g = Number(await demanderAGiac("evalf(9.81*(1/(86400/(86400-148))^2))"));
      gCayenne = creerValeurCalculee({
        symbole: "g_C", nom: "pesanteur à Cayenne, d'après l'horloge", nombre: g, unite: "N/kg", decimales: 3,
        detail: "9,81 N/kg à Paris, diminués de la baisse calculée. Calculé par Giac.",
        operation: "g_C = 9{,}81 \\times \\left(\\dfrac{86\\,400 - 148}{86\\,400}\\right)^{2}", parents: [baisse]
      });
      phase = "cayenne";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "division"}
      À Paris, l'horloge de Richer compte 86 400 secondes par jour. À Cayenne, elle perd 148
      secondes par jour : chaque aller-retour de son pendule a duré un peu plus. De quelle part ?
    {:else if phase === "cause"}
      Le pendule a ralenti. Personne n'a touché à sa tige. Qu'est-ce qui a changé ?
    {:else if phase === "rapport"}
      À Paris comme à Cayenne, la même formule, la même longueur L : seule la pesanteur change.
      Divise la formule de Cayenne par celle de Paris.
    {:else if phase === "double"}
      La période a augmenté de 0,17 %. De combien la pesanteur a-t-elle baissé ?
    {:else}
      La pesanteur à Cayenne, d'après l'horloge de Richer.
    {/if}
  </div>

  <div class="cadrans" aria-hidden="true">
    <div class="cadran"><span>Paris</span><strong>12:00:00</strong></div>
    <div class="cadran retard"><span>Cayenne, un jour plus tard</span><strong>11:57:32</strong></div>
  </div>

  <div class="ecran-panneau">
    {#if phase === "division"}
      <div class="formules">
        {#each DIVISIONS as d (d.id)}
          <button class="bouton-secondaire carte-formule" disabled={occupe || (allongement !== null)} onclick={() => choisirDivision(d)}>
            <Formule latex={d.latex} />
          </button>
        {/each}
      </div>
      {#if choixDivision !== null && !choixDivision.bonne}
        <p class="ecran-encadre detour">{choixDivision.commentaire}</p>
      {/if}
      {#if allongement !== null}
        <p class="mesure">Allongement de la période : <ValeurAffichee valeur={allongement} avecSymbole={false} /></p>
        <button class="bouton-principal" onclick={() => { phase = "cause"; }}>Pourquoi ?</button>
      {/if}
    {:else if phase === "cause"}
      <Choix reponses={REPONSES_DE_LA_CAUSE} choisie={cause} bloque={cause !== null && cause.id === "g"} enColonne auChoisir={(r) => { cause = r; }} />
      {#if cause !== null}
        <p class="ecran-encadre" class:detour={cause.id !== "g"}>{COMMENTAIRES_DE_LA_CAUSE[cause.id]}</p>
      {/if}
      {#if cause !== null && cause.id === "g"}
        <button class="bouton-principal" onclick={() => { phase = "rapport"; }}>Calculer</button>
      {/if}
    {:else if phase === "rapport"}
      <Formule latex={"\\dfrac{T_{\\text{Cayenne}}}{T_{\\text{Paris}}} = \\dfrac{2\\pi\\sqrt{L/g_{\\text{Cayenne}}}}{2\\pi\\sqrt{L/g_{\\text{Paris}}}} = \\sqrt{\\dfrac{g_{\\text{Paris}}}{g_{\\text{Cayenne}}}}"} bloc />
      <p class="ecran-encadre">Diviser deux égalités membre à membre : le 2π et la longueur L s'en vont, il ne reste que les pesanteurs.</p>
      <button class="bouton-principal" disabled={occupe} onclick={verifierRapport}>Faire vérifier par Giac</button>
    {:else if phase === "double"}
      {#if rapportVerifie}<p class="ecran-note">Giac a vérifié : le carré du rapport des périodes est le rapport des pesanteurs.</p>{/if}
      <Choix reponses={REPONSES_DU_DOUBLE} choisie={double} bloque={double !== null && double.id === BONNE_REPONSE_DU_DOUBLE} auChoisir={(r) => { double = r; }} />
      {#if double !== null}
        <p class="ecran-encadre" class:detour={double.id !== BONNE_REPONSE_DU_DOUBLE}>{COMMENTAIRES_DU_DOUBLE[double.id]}</p>
        {#if double.id === BONNE_REPONSE_DU_DOUBLE}
          <button class="bouton-principal" disabled={occupe} onclick={calculerLaBaisse}>Calculer avec Giac</button>
        {/if}
      {/if}
    {:else}
      <p class="mesure">
        Baisse de la pesanteur : <ValeurAffichee valeur={baisse} avecSymbole={false} /><br />
        À Cayenne : <ValeurAffichee valeur={gCayenne} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        Près de l'équateur, la pesanteur est un peu plus faible : environ {formaterNombre(gCayenne.nombre, 3)} N/kg
        d'après l'horloge, contre 9,81 à Paris. Les mesures d'aujourd'hui donnent 9,781 : la carte
        souvenir te dira d'où vient l'écart.
      </p>
      <Admis phrases={ADMIS_DU_DEFI} />
      <button class="bouton-principal" onclick={() => auContinuer()}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .cadrans { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 6px 0; }
  .cadran { display: grid; justify-items: center; padding: 8px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); font-size: 12px; color: var(--encre-douce); }
  .cadran strong { font-size: 20px; color: var(--encre); font-variant-numeric: tabular-nums; }
  .cadran.retard strong { color: var(--repere); }
  .formules { display: grid; gap: 8px; width: 100%; }
  .carte-formule { min-height: 56px; border-radius: 12px; font-size: 18px; color: var(--encre); }
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
