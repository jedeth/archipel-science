<!--
  STATION A2 — ÉTAPE 5 : « MESURE »
  =================================
  Le film de la masse lancée (3 cm, avec un élan de 20 cm/s). Le joueur fait défiler les
  cinq premières images et note la position de la masse sur chacune. Il voit qu'elle
  s'éloigne, puis qu'elle revient : le film la montre au plus loin à l'image 3.

  Chaque position notée s'écrit sur la page de calcul, avec son origine : « lue sur le
  montage ».

  Le dessin et les boutons du film sont ceux de la station A1 (même caméra, même règle).

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, étape 5.
-->
<script>
  import Defilement from "../a1/Defilement.svelte";
  import Page from "../a1/Page.svelte";
  import { ecrire } from "../analytique/outils.js";
  import { FILM, LECTURES, PAS_DU_FILM, IMAGES_A_NOTER, IMAGE_LA_PLUS_LOINTAINE } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    auContinuer = () => {}    // appelée quand les cinq images sont notées
  } = $props();

  let image = $state(0);      // le numéro de l'image affichée

  // Les numéros des images à noter : [0, 1, 2, 3, 4].
  const A_NOTER = Array.from({ length: IMAGES_A_NOTER }, (rien, n) => n);

  // L'image affichée est-elle déjà notée sur la page ?
  let dejaNotee = $derived(page.lignes.some((ligne) => ligne.cle === "image-" + image));

  // Les cinq images sont-elles toutes notées ?
  let toutEstNote = $derived(
    A_NOTER.every((n) => page.lignes.some((ligne) => ligne.cle === "image-" + n))
  );

  // Écrit sur la page la position lue sur l'image affichée.
  function noter() {
    page.ajouter({
      cle: "image-" + image,
      texte: "Image " + image + " (" + ecrire(image * PAS_DU_FILM, 2) + " s) : " + ecrire(LECTURES[image], 2) + " cm",
      origine: "lue",
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Fais défiler le film et <strong>note la position de la masse sur les images 0 à {IMAGES_A_NOTER - 1}</strong>.
    Cherche l'image où elle est le plus loin.
  </div>

  <!-- On ne laisse voir que les premières images : la suite, il faudra la calculer. -->
  <Defilement images={FILM} bind:image derniere={IMAGES_A_NOTER - 1} />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={noter} disabled={dejaNotee}>
      {dejaNotee ? "Image " + image + " notée" : "Noter l'image " + image}
    </button>

    <Page lignes={page.lignes} />

    {#if toutEstNote}
      <p class="ecran-encadre" aria-live="polite">
        La masse s'éloigne, puis revient. Le film la montre au plus loin à l'image
        {IMAGE_LA_PLUS_LOINTAINE} : {ecrire(LECTURES[IMAGE_LA_PLUS_LOINTAINE], 2)} cm. Mais entre
        deux images, la caméra ne voit rien : la masse est peut-être allée un peu plus loin.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Passer au calcul</button>
    {/if}
  </div>
</div>
