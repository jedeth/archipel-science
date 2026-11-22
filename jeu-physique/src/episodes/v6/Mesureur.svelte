<!--
  ÉPISODE V6 — MESURER LE PAS DES FRANGES
  =======================================
  L'écran, sa règle, et ce qu'il faut pour mesurer : le joueur touche deux franges
  brillantes ; le jeu relève leurs places sur la règle, compte les intervalles qui les
  séparent, et divise.

      pas des franges = distance entre les deux franges ÷ nombre d'intervalles

  LA MÉTHODE. On ne mesure pas un seul intervalle : une erreur d'un demi-millimètre sur
  6,5 mm, ce serait huit pour cent. On vise deux franges éloignées : la même erreur, sur
  52 mm, ne pèse plus qu'un pour cent. Le jeu demande donc AU MOINS QUATRE intervalles.

  Ce composant sert deux fois : à l'étape de la mesure (lumière rouge) et dans le défi
  (lumière verte). Il prévient son parent quand la mesure est faite : auMesurer(le pas).
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Franges from "./Franges.svelte";
  import { LUMIERES, frangeLaPlusProche, placeDeLaFrange, creerPlace, creerIntervalles, creerPas } from "./donnees.js";

  let {
    lumiere = "rouge",      // la couleur de la lampe : "rouge", "vert" ou "bleu"
    auMesurer = () => {}    // appelée avec le pas (une valeur) quand la mesure est bonne, avec null sinon
  } = $props();

  const INTERVALLES_MIN = 4;        // le nombre d'intervalles qu'il faut au moins

  // Les numéros des franges visées (0 : la frange centrale). Au plus deux.
  // $state.raw : on remplace la liste entière à chaque toucher.
  let visees = $state.raw([]);

  // Les places des franges visées sur la règle (deux valeurs lues), ou null s'il en manque.
  let places = $derived(visees.map((numero, rang) => creerPlace(rang + 1, placeDeLaFrange(numero, LUMIERES[lumiere]))));
  // Le nombre d'intervalles entre les deux franges visées. Math.abs : sans signe.
  let nombre = $derived(visees.length === 2 ? Math.abs(visees[1] - visees[0]) : 0);
  let intervalles = $derived(nombre > 0 ? creerIntervalles(nombre) : null);
  // Le pas des franges, dès que deux franges différentes sont visées.
  let pas = $derived(intervalles !== null ? creerPas(places[0], places[1], intervalles) : null);
  let assezLoin = $derived(nombre >= INTERVALLES_MIN);

  // Le joueur touche l'écran : on vise la frange brillante la plus proche de son doigt.
  function viser(millimetres) {
    const numero = frangeLaPlusProche(millimetres, LUMIERES[lumiere]);
    // Deux franges sont déjà visées : ce toucher recommence la mesure.
    visees = visees.length < 2 ? [...visees, numero] : [numero];
    // On prévient le parent : le pas si la mesure est bonne, sinon null.
    const nouveauNombre = visees.length === 2 ? Math.abs(visees[1] - visees[0]) : 0;
    if (nouveauNombre >= INTERVALLES_MIN) {
      const lues = visees.map((n, rang) => creerPlace(rang + 1, placeDeLaFrange(n, LUMIERES[lumiere])));
      auMesurer(creerPas(lues[0], lues[1], creerIntervalles(nouveauNombre)));
    } else {
      auMesurer(null);
    }
  }
</script>

<!-- Les repères : les graduations des franges visées (la valeur lue, sans son origine). -->
<Franges {lumiere} ouvertes={2} touchable auToucher={viser} reperes={places.map((place) => place.nombre)}
         description="L'écran rayé de franges, et la règle posée dessous. Touche une frange brillante pour la viser." />

<div class="ecran-panneau">
  <div class="valeurs">
    {#each places as place (place.symbole)}
      <ValeurAffichee valeur={place} />
    {/each}
    {#if intervalles !== null}<ValeurAffichee valeur={intervalles} />{/if}
  </div>
  <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
  <p class="ecran-note constat" aria-live="polite">
    {#if visees.length === 0}
      Touche une première frange brillante.
    {:else if visees.length === 1}
      Touche une seconde frange brillante, loin de la première.
    {:else if nombre === 0}
      Tu as visé deux fois la même frange. Touche-en une autre.
    {:else if !assezLoin}
      C'est trop près : vise deux franges séparées par au moins quatre intervalles. Une erreur de lecture pèsera moins.
    {:else}
      {nombre} intervalles entre tes deux franges : la mesure est bonne.
    {/if}
  </p>
  {#if pas !== null && assezLoin}
    <p class="ligne">Le pas des franges : <ValeurAffichee valeur={pas} /></p>
  {/if}
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; min-height: 40px; }
  .ligne { margin: 0; text-align: center; }
  .constat { min-height: 3em; text-align: center; }
</style>
