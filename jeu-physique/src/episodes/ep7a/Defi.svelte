<!--
  ÉPISODE 7a — LE DÉFI, « UNE SECONDE DE LIAISON »
  ================================================
  EPISODES-6-7.md, 7.7 (comparaisons pour l'enfant) : « en une seconde, la liaison H–Cl fait
  8,65 × 10¹³ allers-retours. Une horloge qui bat la seconde mettrait 2,7 millions d'années
  pour battre autant de fois. » Le défi entraîne le geste nouveau de l'épisode, les puissances
  de 10 : diviser 8,65 × 10¹³ secondes par le nombre de secondes d'une année.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee, formaterNombre } from "../../lib/valeurs.js";
  import { REPONSES_DU_DEFI } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  let pari = $state(null);
  let annees = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  const annee = creerValeurAdmise({
    symbole: "a", nom: "secondes dans une année", nombre: 365.25 * 86400, unite: "s", decimales: 2, scientifique: true,
    detail: "365,25 jours de 86 400 secondes : environ 3,16 × 10⁷ secondes."
  });

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const f = carnet.frequence ? carnet.frequence.nombre : 8.65224e13;
      const r = Number(await demanderAGiac("evalf(" + f.toExponential(5) + "/(365.25*86400))"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      annees = creerValeurCalculee({
        symbole: "N", nom: "années pour battre autant de fois que la liaison en une seconde", nombre: r, unite: "ans", decimales: 2, scientifique: true,
        detail: "Une horloge qui bat la seconde bat f fois en f secondes ; divisé par le nombre de secondes d'une année. Calculé par Giac.",
        operation: "N = \\dfrac{8{,}65 \\times 10^{13}\\,\\mathrm{s}}{3{,}16 \\times 10^{7}\\,\\mathrm{s/an}}",
        parents: carnet.frequence ? [carnet.frequence, annee] : [annee]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    En une seconde, la liaison H–Cl fait 8,65 × 10¹³ allers-retours. Une horloge à balancier bat
    la seconde. Combien de temps lui faut-il pour battre autant de fois ?
  </div>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_DEFI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null && annees === null}
      <p class="ecran-encadre">
        8,65 × 10¹³ battements, un par seconde : 8,65 × 10¹³ secondes. Une année compte
        environ 3,16 × 10⁷ secondes. Il reste à diviser : on soustrait les exposants, 13 − 7 = 6.
      </p>
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Diviser avec Giac</button>
    {/if}
    {#if annees !== null}
      <p class="mesure"><ValeurAffichee valeur={annees} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Environ {formaterNombre(annees.nombre / 1e6, 1)} millions d'années.
        {#if pari.id === "millions"}C'était ton pari.{:else}Ton pari était bien trop court : les puissances de 10 trompent l'intuition.{/if}
        Ce qu'une horloge bat en 2,7 millions d'années, la liaison le fait en une seconde. Voilà
        pourquoi il fallait ralentir le dessin cent mille milliards de fois.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; font-size: 16px; }
</style>
