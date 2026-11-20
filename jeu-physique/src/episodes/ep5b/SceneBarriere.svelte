<!--
  ÉPISODE 5b — SCÈNE 2, « LA BARRIÈRE LUMINEUSE »
  ===============================================
  Scénario (EPISODES-4-5.md, phase 4.4, décision IV.13 recommandée) : « l'application mesure
  la vitesse de la masse à son passage par la position de repos, avec une barrière
  lumineuse. » On compare la valeur LUE à la valeur CALCULÉE (scène 1), puis à la vitesse
  du plot de l'épisode 4, 2πA/T : Giac vérifie que les deux écritures sont égales.

  Puis le joueur choisit : le défi, ou le niveau « prouver » (facultatif).

  LA MESURE : la barrière chronomètre le passage de la masse sur 2 mm, de part et d'autre de
  la position de repos, et divise. C'est une vitesse moyenne sur 2 mm (dit dans « ce qu'on
  admet ») ; le monde la calcule exactement, puis la barrière l'affiche au dixième.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import BancHorizontal from "../ep5a/BancHorizontal.svelte";
  import { ecartALInstant, periode } from "../../lib/energie.js";
  import { sontEgales } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { AMPLITUDE, creerVitesseLue, ADMIS_DE_LA_BARRIERE } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  let phase = $state("mesurer");
  let t = $state(0);
  let lue = $state.raw(null);
  let egales = $state(false);
  let occupe = $state(false);
  let erreur = $state("");

  // La masse oscille, lâchée à 4 cm ; on fait tourner une boucle d'animation.
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) { t = t + Math.min(0.1, (maintenant - precedent) / 1000); }
    precedent = maintenant;
    demande = requestAnimationFrame(image);
  }
  demande = requestAnimationFrame(image);
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  // La vitesse moyenne sur 2 mm centrés sur la position de repos, en cm/s : 0,2 cm divisé par
  // la durée que met la masse à passer de +0,1 cm à −0,1 cm.
  function vitesseSurDeuxMillimetres() {
    const w = (2 * Math.PI) / periode();
    const duree = (2 * Math.asin(0.1 / AMPLITUDE)) / w;
    return 0.2 / duree;
  }

  function mesurer() {
    lue = creerVitesseLue(Math.round(vitesseSurDeuxMillimetres() * 10) / 10);
    phase = "comparer";
  }

  async function verifierLEpisode4() {
    occupe = true;
    erreur = "";
    try {
      egales = await sontEgales("A*sqrt(k/m)", "2*pi*A/(2*pi*sqrt(m/k))");
      phase = "episode4";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mesurer"}
      Une barrière lumineuse est posée à la position de repos. Un petit drapeau de 2 mm, fixé
      sur la masse, coupe son faisceau au passage : la barrière chronomètre la coupure, et
      donne la vitesse.
    {:else if phase === "comparer"}
      La barrière a mesuré. Compare avec ton calcul.
    {:else}
      Dans l'épisode 4, le plot du disque faisait le tour d'un cercle de rayon A en un temps
      T : sa vitesse était 2πA / T. Et T = 2π √(m/k).
    {/if}
  </div>

  <BancHorizontal ecart={ecartALInstant(AMPLITUDE, t)} barriere={true} />

  <div class="ecran-panneau">
    {#if phase === "mesurer"}
      <button class="bouton-principal" onclick={mesurer}>Lire la barrière</button>
    {:else if phase === "comparer"}
      <p class="mesure">
        Lue par la barrière : <ValeurAffichee valeur={lue} avecSymbole={false} /><br />
        Calculée par ta formule : <ValeurAffichee valeur={carnet.vitesseCalculee} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        La même vitesse, au dixième près : la formule tirée des jauges prévoit ce que la
        barrière lit. Tu as calculé une vitesse sans chronomètre.
      </p>
      <button class="bouton-principal" disabled={occupe} onclick={verifierLEpisode4}>Et le cercle de l'épisode 4 ?</button>
    {:else}
      <Formule latex={"\\dfrac{2\\pi A}{T} = \\dfrac{2\\pi A}{2\\pi\\sqrt{m/k}} = A\\,\\sqrt{\\dfrac{k}{m}}"} bloc />
      <p class="ecran-encadre">
        {#if egales}Giac le confirme : les deux écritures sont égales.{/if} Deux chemins, le même
        nombre : le cercle de l'épisode 4, et les jauges de l'épisode 5. Ils devaient se
        rejoindre : c'est le même mouvement, vu deux fois.
      </p>
      <Admis phrases={ADMIS_DE_LA_BARRIERE} />
      <button class="bouton-principal" onclick={() => auContinuer({ vitesseLue: lue, prouver: false })}>Passer au défi</button>
      <button class="bouton-secondaire" onclick={() => auContinuer({ vitesseLue: lue, prouver: true })}>Prouver (facultatif)</button>
      <p class="ecran-note">« Prouver » : la vitesse ailleurs qu'au repos, et d'où vient le ½.</p>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .mesure { margin: 0; text-align: center; line-height: 2.2; }
</style>
