<!--
  ÉPISODE 7b — LE DÉFI, « L'HYDROGÈNE LOURD »
  ===========================================
  EPISODES-6-7.md, 7.1, étape 8 :
    1. « pari »      : où sera la raie de D–Cl ? (même endroit, plus loin, plus près) ;
    2. « rapport »   : diviser la formule de D–Cl par celle de H–Cl, comme pour l'horloge de
                       Richer (6a) ; k disparaît (Giac vérifie) ; √2 et pas 2 ;
    3. « prevision » : 3,465 × √(m_D / m_H) = 4,90 µm (Giac) ;
    4. « mesure »    : le spectre de D–Cl : 4,78 µm. Écart : 2,4 % ;
    5. (prouver)     : avec la masse réduite, 4,83 µm ; il reste 1 % : la liaison qui mollit
                       (scène suivante).
  Trois nombres, du plus simple au plus fin : 4,90 ; 4,83 ; 4,78.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Spectre from "../ep7a/Spectre.svelte";
  import { demanderAGiac, sontEgales } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { LAMBDA_HCL, LAMBDA_DCL, MASSE_H_U, MASSE_D_U, MASSE_CL_U } from "../../lib/liaison.js";
  import {
    REPONSES_DU_PARI, COMMENTAIRES_DU_PARI, REPONSES_DU_RAPPORT, COMMENTAIRES_DU_RAPPORT, ADMIS_DU_DEFI,
    creerLambdaH, creerLambdaD, creerMasseH, creerMasseD, creerPrevision
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let rapportVerifie = $state(false);
  let rapport = $state(null);
  let prevision = $state.raw(null);
  let lambdaD = $state.raw(null);
  let ecart = $state(null);
  let prouver = $state(false);
  let reduite = $state(null);
  let ecartReduit = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  const H = { lambda0: LAMBDA_HCL, profondeur: 0.9 };
  const D = { lambda0: LAMBDA_DCL, profondeur: 0.9 };

  async function verifierRapport() {
    occupe = true;
    erreur = "";
    try {
      rapportVerifie = await sontEgales("((2*pi*sqrt(mD/k))/(2*pi*sqrt(mH/k)))^2", "mD/mH");
      phase = "rapport";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  async function prevoir() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(" + LAMBDA_HCL + "*sqrt(" + MASSE_D_U + "/" + MASSE_H_U + "))"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      prevision = creerPrevision(r, creerLambdaH(), creerMasseH(), creerMasseD());
      phase = "prevision";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  async function mesurer() {
    occupe = true;
    erreur = "";
    try {
      lambdaD = creerLambdaD();
      ecart = Number(await demanderAGiac("evalf((" + prevision.nombre + "-" + LAMBDA_DCL + ")/" + LAMBDA_DCL + "*100)"));
      if (Number.isNaN(ecart)) { throw new Error("réponse illisible"); }
      phase = "mesure";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; lambdaD = null; }
    occupe = false;
  }

  async function avecMasseReduite() {
    occupe = true;
    erreur = "";
    try {
      const mu = (a) => "(" + a + "*" + MASSE_CL_U + "/(" + a + "+" + MASSE_CL_U + "))";
      // Les deux nombres sont calculés avant d'être montrés ensemble.
      const r = Number(await demanderAGiac("evalf(" + LAMBDA_HCL + "*sqrt(" + mu(MASSE_D_U) + "/" + mu(MASSE_H_U) + "))"));
      const e = Number(await demanderAGiac("evalf((" + r + "-" + LAMBDA_DCL + ")/" + LAMBDA_DCL + "*100)"));
      if (Number.isNaN(r) || Number.isNaN(e)) { throw new Error("réponse illisible"); }
      ecartReduit = e;
      reduite = r;
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  let reperes = $derived.by(() => {
    const r = [];
    if (prevision !== null) { r.push({ lambda: prevision.nombre, texte: "prévu", couleur: "#7c3aed" }); }
    if (reduite !== null) { r.push({ lambda: reduite, texte: "", couleur: "#b45309" }); }
    return r;
  });
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      Le spectre de H–Cl a son creux à 3,465 µm. Dans le spectre de D–Cl, où sera la raie ?
    {:else if phase === "rapport"}
      Même ressort k, deux masses. Divise la formule de D–Cl par celle de H–Cl, comme pour
      l'horloge de Richer dans l'épisode 6a. Par combien la période est-elle multipliée ?
    {:else if phase === "prevision"}
      Une période √2 fois plus longue, c'est une poussée √2 fois plus lente : une longueur
      d'onde √2 fois plus grande.
    {:else}
      Voici le spectre de D–Cl, mesuré.
    {/if}
  </div>

  <Spectre creux={phase === "mesure" ? [D] : [H]} {reperes} point={phase === "mesure" ? LAMBDA_DCL : null} />

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null && pari.id === "loin"} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}<p class="ecran-encadre" class:detour={pari.id !== "loin"}>{COMMENTAIRES_DU_PARI[pari.id]}</p>{/if}
      {#if pari !== null && pari.id === "loin"}
        <button class="bouton-principal" disabled={occupe} onclick={verifierRapport}>De combien ?</button>
      {/if}
    {:else if phase === "rapport"}
      <Formule latex={rapport !== null && rapport.id === "racine" ? "\\dfrac{T_D}{T_H} = \\dfrac{2\\pi\\sqrt{m_D/k}}{2\\pi\\sqrt{m_H/k}} = \\sqrt{\\dfrac{m_D}{m_H}}" : "\\dfrac{T_D}{T_H} = \\dfrac{2\\pi\\sqrt{m_D/k}}{2\\pi\\sqrt{m_H/k}}"} bloc />
      {#if rapportVerifie}<p class="ecran-note">Giac a vérifié : le 2π et la raideur k s'en vont ; il reste la racine du rapport des masses.</p>{/if}
      <Choix reponses={REPONSES_DU_RAPPORT} choisie={rapport} bloque={rapport !== null && rapport.id === "racine"} auChoisir={(r) => { rapport = r; }} />
      {#if rapport !== null}<p class="ecran-encadre" class:detour={rapport.id !== "racine"}>{COMMENTAIRES_DU_RAPPORT[rapport.id]}</p>{/if}
      {#if rapport !== null && rapport.id === "racine"}
        <button class="bouton-principal" disabled={occupe} onclick={prevoir}>Prévoir la raie</button>
      {/if}
    {:else if phase === "prevision"}
      <Formule latex={"\\lambda_D = \\lambda_H \\times \\sqrt{\\dfrac{m_D}{m_H}}"} bloc />
      <p class="mesure">Ta prévision : <ValeurAffichee valeur={prevision} avecSymbole={false} /></p>
      <button class="bouton-principal" disabled={occupe} onclick={mesurer}>Voir le spectre de D–Cl</button>
    {:else}
      <p class="mesure">
        Prévu : <ValeurAffichee valeur={prevision} avecSymbole={false} /><br />
        Mesuré : <ValeurAffichee valeur={lambdaD} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        La raie a bien reculé, de 3,465 à {formaterNombre(LAMBDA_DCL, 3)} µm : un peu moins loin que prévu. Écart :
        {formaterNombre(ecart, 1)} %. C'est la distance entre ton modèle et la mesure. D'où
        vient-elle ?
      </p>
      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : le chlore n'est pas un mur</button>
      {:else}
        <div class="ecran-encadre">
          <p>Avec la masse réduite (épisode 7a), le chlore bouge un peu, pour H–Cl comme pour D–Cl.</p>
          {#if reduite === null}
            <button class="bouton-principal" disabled={occupe} onclick={avecMasseReduite}>Recalculer avec Giac</button>
          {:else}
            <p>
              Nouvelle prévision : <strong>{formaterNombre(reduite, 2)} µm</strong>. Il ne reste
              que {formaterNombre(ecartReduit, 1)} %. Trois nombres, du plus simple au plus fin :
              {formaterNombre(prevision.nombre, 2)} (le mur), {formaterNombre(reduite, 2)} (la masse
              réduite), {formaterNombre(LAMBDA_DCL, 3)} (la mesure).
            </p>
          {/if}
        </div>
      {/if}
      <p class="ecran-encadre">Une part de l'écart vient du chlore, qui n'est pas tout à fait un mur. Le reste, c'est la liaison elle-même : elle n'est pas tout à fait un ressort. Tire dessus pour voir.</p>
      <Admis phrases={ADMIS_DU_DEFI} />
      <button class="bouton-principal" onclick={() => auContinuer({ pari, prevision })}>Étirer la liaison</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
