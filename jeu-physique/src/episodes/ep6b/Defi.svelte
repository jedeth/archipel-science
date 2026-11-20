<!--
  ÉPISODE 6b — LE DÉFI
  ====================
  EPISODES-6-7.md, 6b, étape 8 : « lâchée de 20 cm au-dessus de la position de repos, à
  quelle vitesse la bille passera-t-elle en bas ? » Giac calcule 1,98 m/s ; une barrière au
  point bas LIT la vitesse (mesure faite pour le joueur, annoncée). Puis une balançoire de
  2,5 m lâchée à 45° : 3,8 m/s.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre, creerValeurCalculee } from "../../lib/valeurs.js";
  import { HAUTEUR_CD, PESANTEUR, ADMIS_DU_DEFI, creerHauteurCD, creerVitesseCalculee, creerVitesseLue, creerPesanteur } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("prevoir");
  let prevue = $state.raw(null);
  let kmh = $state(null);
  let lue = $state.raw(null);
  let balancoire = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function prevoir() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("sqrt(2*9.81_(N/kg)*20_cm)", "m/s");
      prevue = creerVitesseCalculee(r.nombre, creerHauteurCD(HAUTEUR_CD));
      kmh = (await calculerEnUnite("sqrt(2*9.81_(N/kg)*20_cm)", "km/h")).nombre;
      phase = "mesurer";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  function mesurer() {
    // Le monde : sans frottement, la vitesse au point bas est exactement √(2 g h).
    lue = creerVitesseLue(Math.round(Math.sqrt(2 * PESANTEUR * (HAUTEUR_CD / 100)) * 100) / 100);
    phase = "balancoire";
  }

  async function calculerBalancoire() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("sqrt(2*9.81_(N/kg)*(2.5_m*(1-cos(pi/4))))", "m/s");
      balancoire = creerValeurCalculee({
        symbole: "v_b", nom: "vitesse en bas d'une balançoire de 2,5 m lâchée à 45°", nombre: r.nombre, unite: "m/s", decimales: 1,
        detail: "La hauteur de lâcher vaut 2,5 m × (1 − cos 45°) = 0,73 m ; puis v = √(2 g h). Calculé par Giac.",
        operation: "v = \\sqrt{2\\,g \\times 2{,}5\\,\\mathrm{m} \\times (1 - \\cos 45°)}",
        parents: [creerPesanteur()]
      });
      phase = "fin";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "prevoir"}
      Lâchée de 20 cm au-dessus de la position de repos, à quelle vitesse la bille passera-t-elle
      en bas ? Prévois-le avec ta formule.
    {:else if phase === "mesurer"}
      Maintenant, mesure-la : une barrière lumineuse est placée au point bas.
    {:else}
      Une balançoire de 2,5 m, lâchée à 45°. Quelle vitesse en bas ?
    {/if}
  </div>

  <div class="ecran-panneau">
    {#if phase === "prevoir"}
      <button class="bouton-principal" disabled={occupe} onclick={prevoir}>Calculer v = √(2 g h)</button>
    {:else if phase === "mesurer"}
      <p class="mesure">Prévue : <ValeurAffichee valeur={prevue} avecSymbole={false} />, soit {formaterNombre(kmh, 1)} km/h : l'allure d'un piéton pressé.</p>
      <button class="bouton-principal" onclick={mesurer}>Lâcher et lire la barrière</button>
    {:else}
      <p class="mesure">
        Prévue : <ValeurAffichee valeur={prevue} avecSymbole={false} /><br />
        Lue par la barrière : <ValeurAffichee valeur={lue} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">Le calcul prévoit ce que la barrière lit. Cette mesure a été faite pour toi.</p>
      {#if phase === "balancoire"}
        <button class="bouton-principal" disabled={occupe} onclick={calculerBalancoire}>Et la balançoire ?</button>
      {:else}
        <p class="mesure">Balançoire : <ValeurAffichee valeur={balancoire} avecSymbole={false} />, environ {formaterNombre(balancoire.nombre * 3.6, 0)} km/h.</p>
        <p class="ecran-encadre">
          À 45°, la formule de la période de l'épisode 6a ne marchait plus bien. Celle-ci, si :
          l'échange entre la hauteur et la vitesse tient pour tous les écarts. C'est la formule
          de la période qui demandait de petits écarts.
        </p>
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-principal" onclick={() => auContinuer({ vitesse: prevue })}>Continuer</button>
      {/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
</style>
