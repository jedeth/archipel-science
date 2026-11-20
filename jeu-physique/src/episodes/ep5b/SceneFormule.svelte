<!--
  ÉPISODE 5b — SCÈNE 1, « LA FORMULE »
  ====================================
  Scénario (EPISODES-4-5.md, étape 7, phases 4.1 à 4.3) : la loi des jauges en tuiles,
  ½ m v² + ½ k x² = ½ k A², chaque terme coloré comme sa jauge ; à la position de repos,
  remplacer x par 0 ; multiplier par 2, diviser par m, prendre la racine : v = A √(k/m).
  Puis Giac calcule : 25,30 cm/s.

  Les gestes se font par choix (décision de Jérôme du 20 novembre 2026), dans le composant
  GestesGuides.svelte.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "./GestesGuides.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { LOI_DES_JAUGES, GESTES_DE_LA_FORMULE, ADMIS_DE_LA_FORMULE, creerVitesseCalculee } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("loi");
  let vitesse = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("4_cm*sqrt(4_(N/m)/(100_g))", "cm/s");
      vitesse = creerVitesseCalculee(r.nombre);
      phase = "nombre";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "loi"}
      La jauge « mouvement » se calcule elle aussi : ½ m v². Ici, on l'admet ; le niveau
      « prouver » dira d'où vient le ½. À chaque instant, mouvement plus ressort égale le total :
    {:else if phase === "gestes"}
      Isole la vitesse v, au moment où la masse passe par sa position de repos.
    {:else}
      v est seul. Giac calcule avec la masse de 100 g, le ressort de 4 N/m et l'écart de 4 cm.
    {/if}
  </div>

  {#if phase === "loi"}
    <div class="loi">
      <Formule latex={"\\textcolor{#1565c0}{\\dfrac{1}{2}\\,m\\,v^{2}} + \\textcolor{#00796b}{\\dfrac{1}{2}\\,k\\,x^{2}} = \\dfrac{1}{2}\\,k\\,A^{2}"} bloc />
      <p class="legende-loi">
        <span class="mouvement">mouvement</span> + <span class="ressort">ressort</span> = total
      </p>
    </div>
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={() => { phase = "gestes"; }}>Isoler v</button>
    </div>
  {:else}
    <GestesGuides depart={LOI_DES_JAUGES} etapes={GESTES_DE_LA_FORMULE} auFinir={() => { phase = "isole"; }} />
    <div class="ecran-panneau">
      {#if phase === "isole"}
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec les nombres</button>
      {:else if phase === "nombre"}
        <p class="resultat">Vitesse au passage : <ValeurAffichee valeur={vitesse} avecSymbole={false} /></p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={() => auContinuer({ vitesseCalculee: vitesse })}>La mesurer pour de vrai</button>
      {/if}
      {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .loi { margin: 10px 0; padding: 8px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); font-size: 18px; overflow-x: auto; }
  .legende-loi { margin: 0; text-align: center; font-size: 14px; font-weight: 700; }
  .mouvement { color: var(--fleche-vitesse); }
  .ressort { color: var(--fleche-ressort); }
  .resultat { margin: 0; text-align: center; font-size: 16px; }
</style>
