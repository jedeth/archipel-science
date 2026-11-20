<!--
  ÉPISODE 7a — SCÈNE 3, « LE MUR DE CHLORE »
  ==========================================
  EPISODES-6-7.md, 7.1, étape 6 :
    1. « forces »  : le ressort est étiré ; il tire l'hydrogène et le chlore : quelle flèche
                     est la plus longue ? Elles sont égales ;
    2. « lacher »  : même force, mais le chlore est 35 fois plus lourd : l'hydrogène fait
                     presque tout le chemin ;
    3. « mur »     : le chlore devient un mur : c'est le ressort couché de l'épisode 5 ;
    4. (prouver)   : la masse réduite, μ = m₁ m₂ / (m₁ + m₂) = 0,980 u, 3 % de moins.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Molecule from "./Molecule.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
  import { MASSE_H_U, MASSE_CL_U } from "../../lib/liaison.js";
  import { REPONSES_DES_FORCES, COMMENTAIRES_DES_FORCES } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("forces");
  let reponse = $state(null);
  let temps = $state(0);
  let lache = $state(false);
  let prouver = $state(false);
  let reduite = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  let juste = $derived(reponse !== null && reponse.id === "egales");
  // L'oscillation après le lâcher (ralentie) : l'hydrogène 35 fois plus que le chlore.
  const AMPLITUDE = 18;
  const RAPPORT = MASSE_CL_U / MASSE_H_U;   // 34,7
  let etirementH = $derived(phase === "forces" ? AMPLITUDE : (lache ? AMPLITUDE * Math.cos(2 * Math.PI * 0.8 * temps) : AMPLITUDE));
  let deplacementCl = $derived(phase === "forces" ? 0 : (lache ? -(AMPLITUDE / RAPPORT) * Math.cos(2 * Math.PI * 0.8 * temps) : 0));

  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) { temps = temps + Math.min(0.1, (maintenant - precedent) / 1000); }
    precedent = maintenant;
    demande = requestAnimationFrame(image);
  }
  function lacher() {
    lache = true;
    temps = 0;
    precedent = null;
    if (demande === null) { demande = requestAnimationFrame(image); }
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  async function calculerMasseReduite() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(subst(mx*my/(mx+my),[mx,my],[" + MASSE_H_U + "," + MASSE_CL_U + "]))"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const mH = creerValeurAdmise({ symbole: "m_1", nom: "masse de l'hydrogène", nombre: MASSE_H_U, unite: "u", decimales: 3, detail: "Une valeur de table, en unités de masse atomique." });
      const mCl = creerValeurAdmise({ symbole: "m_2", nom: "masse du chlore 35", nombre: MASSE_CL_U, unite: "u", decimales: 2, detail: "Une valeur de table, en unités de masse atomique." });
      reduite = creerValeurCalculee({
        symbole: "\\mu", nom: "masse réduite de H–Cl", nombre: r, unite: "u", decimales: 3,
        detail: "La masse qui oscille, si l'on tient compte du chlore qui bouge un peu. Calculé par Giac.",
        operation: "\\mu = \\dfrac{m_1\\,m_2}{m_1 + m_2}", parents: [mH, mCl]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "forces"}
      Le ressort est étiré. Il tire l'hydrogène vers le chlore, et le chlore vers l'hydrogène.
      Quelle flèche est la plus longue ?
    {:else if phase === "lacher"}
      Même force des deux côtés. Mais le chlore est 35 fois plus lourd que l'hydrogène. Lâche,
      et regarde qui bouge.
    {:else}
      Le chlore bouge si peu qu'on peut le prendre pour un mur.
    {/if}
  </div>

  <Molecule etirement={etirementH} deplacementCl={deplacementCl} mur={phase === "mur"}
            fleches={phase === "forces" && juste ? { h: 30, cl: 30 } : null} />

  <div class="ecran-panneau">
    {#if phase === "forces"}
      <Choix reponses={REPONSES_DES_FORCES} choisie={reponse} bloque={juste} enColonne auChoisir={(r) => { reponse = r; }} />
      {#if reponse !== null}<p class="ecran-encadre" class:detour={!juste}>{COMMENTAIRES_DES_FORCES[reponse.id]}</p>{/if}
      {#if juste}<button class="bouton-principal" onclick={() => { phase = "lacher"; }}>Continuer</button>{/if}
    {:else if phase === "lacher"}
      {#if !lache}
        <button class="bouton-principal" onclick={lacher}>Lâcher</button>
      {:else}
        <p class="ecran-encadre">
          L'hydrogène fait presque tout le chemin ; le chlore bouge 35 fois moins, à peine visible.
          Comme le camion et la bille de l'échauffement.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "mur"; }}>Et si le chlore ne bougeait pas du tout ?</button>
      {/if}
    {:else}
      <p class="ecran-encadre">
        Un mur, un ressort, une petite masse : c'est le ressort couché de l'épisode 5. La
        molécule H–Cl, vue de près, est l'oscillateur que tu connais. Et sa période, tu la sais :
        T = 2π √(m / k).
      </p>
      {#if !prouver && reduite === null}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : le chlore n'est pas un mur</button>
      {/if}
      {#if prouver}
        <div class="ecran-encadre">
          <p>Si l'on tient compte du chlore qui bouge un peu, la masse qui oscille n'est plus celle de l'hydrogène, mais la <strong>masse réduite</strong> :</p>
          <Formule latex={"\\mu = \\dfrac{m_1\\,m_2}{m_1 + m_2}"} bloc />
          <p>autrement dit :</p>
          <Formule latex={"\\dfrac{1}{\\mu} = \\dfrac{1}{m_1} + \\dfrac{1}{m_2}"} bloc />
          {#if reduite === null}
            <button class="bouton-principal" disabled={occupe} onclick={calculerMasseReduite}>Calculer avec Giac</button>
          {:else}
            <p class="mesure">Pour H–Cl : <ValeurAffichee valeur={reduite} avecSymbole={false} />, au lieu de 1,008 u : 3 % de moins. Le mur était une bonne approximation.</p>
          {/if}
        </div>
      {/if}
      <button class="bouton-principal" onclick={() => auContinuer({ masseReduite: reduite !== null })}>La raideur de la liaison</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
