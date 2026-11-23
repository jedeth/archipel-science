<!--
  STATION B3 — ÉTAPE 5 : « MESURE »
  =================================
  Un moteur secoue maintenant le support, à une cadence qu'on choisit. Le joueur essaie
  trois cadences (lente, moyenne, rapide). Pour chacune, il regarde le mouvement une fois
  installé et relève l'amplitude de la masse sur les deux BUTÉES : deux petits curseurs
  que la masse a poussés de chaque côté.

  Chaque amplitude notée s'écrit sur la page de calcul, avec son origine : « lue sur le
  montage ».

  Le mouvement montré est le mouvement INSTALLÉ (le désordre du départ est déjà éteint) :
  la station ne le fait pas attendre ici, elle le montrera dans le tableur.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5, étape 5.
-->
<script>
  import { onDestroy } from "svelte";
  import Montage from "./Montage.svelte";
  import Page from "../a1/Page.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { ecrire } from "../analytique/outils.js";
  import { CADENCES_A_MESURER, support, masseInstallee, amplitudeParLaFormule, RAPPEL_DU_PARI } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    pari = null,              // l'identifiant du pari ("non", "parfois", "toujours"), ou null
    auContinuer = () => {}    // appelée quand les trois amplitudes sont notées
  } = $props();

  let cadence = $state(null);         // la cadence choisie, en rad/s ; null avant tout choix
  const horloge = creerHorloge();     // fait avancer le temps du montage
  onDestroy(horloge.arreter);

  // Le joueur choisit une cadence : le montage repart avec elle.
  function choisir(nouvelle) {
    cadence = nouvelle;
    horloge.demarrer();
  }

  // La clé de la ligne de la page pour une cadence : "mesure-6.29".
  function cle(valeur) {
    return "mesure-" + valeur;
  }
  function estNotee(valeur) {
    return page.lignes.some((ligne) => ligne.cle === cle(valeur));
  }

  // L'amplitude de la masse à la cadence choisie : ce que montrent les butées.
  let amplitude = $derived(cadence === null ? null : amplitudeParLaFormule(cadence));
  // Les butées n'apparaissent qu'après un aller-retour du support : le temps que la masse les pousse.
  let buteesPosees = $derived(cadence !== null && horloge.etat.temps >= (2 * Math.PI) / cadence);

  function noter() {
    page.ajouter({
      cle: cle(cadence),
      texte: "Cadence " + ecrire(cadence, 2) + " rad/s : la masse va jusqu'à " + ecrire(amplitude, 1) + " cm",
      origine: "lue",
    });
  }

  let toutEstNote = $derived(CADENCES_A_MESURER.every((valeur) => estNotee(valeur)));
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un moteur secoue le support de 1 cm de chaque côté. <strong>Essaie les trois cadences,
    et note pour chacune jusqu'où va la masse.</strong> Les deux butées vertes restent au
    plus loin qu'elle est allée.
  </div>

  <Montage support={cadence === null ? 0 : support(cadence, horloge.etat.temps)}
           position={cadence === null ? 0 : masseInstallee(cadence, horloge.etat.temps)}
           butees={buteesPosees ? amplitude : null}
           description="Le support est secoué par un moteur. La masse va et vient ; deux butées marquent le plus loin qu'elle atteint." />

  <div class="ecran-panneau">
    <!-- Un bouton par cadence. « role=group » : ces boutons forment un seul groupe de choix.
         L'unité est dite une fois, au-dessus : sur un téléphone, « 6,29 rad/s » ne tient pas
         dans un bouton d'un tiers d'écran. -->
    <p class="ecran-note">La cadence du support, en radians par seconde :</p>
    <div class="cadences" role="group" aria-label="La cadence du support, en radians par seconde">
      {#each CADENCES_A_MESURER as valeur (valeur)}
        <button class="bouton-secondaire" class:choisi={cadence === valeur} onclick={() => choisir(valeur)}>
          {ecrire(valeur, valeur % 1 === 0 ? 0 : 2)}{#if estNotee(valeur)} ✓{/if}
        </button>
      {/each}
    </div>

    {#if cadence !== null}
      <p class="ecran-note">Un aller-retour du support dure {ecrire((2 * Math.PI) / cadence, 2)} s.</p>
      <button class="bouton-principal" onclick={noter} disabled={!buteesPosees || estNotee(cadence)}>
        {estNotee(cadence) ? "Amplitude notée" : "Noter jusqu'où va la masse"}
      </button>
    {/if}

    <Page lignes={page.lignes} />

    {#if toutEstNote}
      <div class="ecran-encadre" aria-live="polite">
        <p>À la cadence lente, la masse suit le support. À la cadence rapide, elle bouge moins
          que lui. Entre les deux, elle bouge six fois plus.</p>
        {#if pari !== null}<p>{RAPPEL_DU_PARI[pari]}</p>{/if}
      </div>
      <button class="bouton-principal" onclick={auContinuer}>Passer au calcul</button>
    {/if}
  </div>
</div>

<style>
  .cadences {
    display: grid;
    grid-template-columns: repeat(3, 1fr);     /* trois boutons côte à côte */
    gap: 8px;
    align-self: stretch;
  }
  /* La cadence en cours est entourée. */
  .choisi {
    outline: 2px solid var(--action);
    outline-offset: 1px;
  }
  .ecran-encadre p {
    margin: 2px 0;
  }
</style>
