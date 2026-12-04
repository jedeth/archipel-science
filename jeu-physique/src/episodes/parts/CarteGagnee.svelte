<!--
  ÉCRAN « LA CARTE GAGNÉE »
  ========================
  Né sur l'île « Les parts du gâteau », il sert depuis à toutes les îles (le moule).
  L'étape est traversée : le joueur gagne sa carte, celle de l'océan. Il peut la retourner
  pour relire la règle au verso. La même carte l'attend ensuite dans l'océan, sur la fiche
  de l'île.

  LE DESSIN DE LA CARTE est lourd (src/ocean/figures.js porte les dessins des 106 cartes du
  primaire). On ne le charge qu'ici, au moment d'en avoir besoin : import() va le chercher
  pendant que la carte s'affiche déjà, avec son titre.

  Utilisation :
    <CarteGagnee nom="parts1" auContinuer={…} />
-->
<script>
  import CarteDeLOcean from "../../composants/CarteDeLOcean.svelte";
  import { carteDeLEtape, ILE } from "../../ocean/ocean.js";

  let {
    nom,             // le nom de l'étape : « parts1 »
    auContinuer      // la fonction appelée par le bouton « Continuer »
  } = $props();

  let carte = $derived(carteDeLEtape(nom));
  let figures = $state(null);     // les dessins des cartes, une fois chargés
  let degrades = $state("");      // les dégradés dont ces dessins se servent
  let retournee = $state(false);  // true : on voit le verso

  import("../../ocean/figures.js").then((module) => {
    figures = module.FIGURES;
    degrades = module.DEGRADES;
  });

  let figure = $derived(figures?.[carte.etape] ?? null);
</script>

<!-- Les dégradés des dessins : posés une fois, dans une image invisible. Ce texte vient du
     programme lui-même (figures.js), jamais du réseau ni du joueur. -->
{@html `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`}

<div class="ecran">
  <h2>Tu gagnes une carte</h2>
  <p class="ecran-note">Touche-la pour la retourner : la règle est au verso.</p>

  <div class="cadre">
    <CarteDeLOcean {carte} {figure} retournable bind:retournee />
  </div>

  <div class="ecran-panneau">
    <!-- Le nom de l'île se lit dans le catalogue : cet écran sert à toutes les îles. -->
    <p class="ecran-note">Tu la retrouveras dans l'océan, sur l'île « {ILE[carte.ile].nom} ».</p>
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  h2 { margin: 6px 2px 4px 2px; font-size: 20px; text-align: center; }
  .cadre { width: 78%; margin: 10px auto 0 auto; }
</style>
