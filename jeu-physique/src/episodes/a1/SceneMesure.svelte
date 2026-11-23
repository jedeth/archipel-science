<!--
  STATION A1 — ÉTAPE 5 : « MESURE »
  =================================
  Le joueur fait défiler le film et NOTE la position de la masse sur les quatre premières
  images. Chaque position notée devient une ligne de sa page de calcul, avec l'origine
  « lue sur le montage ».

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1, étape 5.
-->
<script>
  import Defilement from "./Defilement.svelte";
  import Page from "./Page.svelte";
  import { ecrire } from "./donnees.js";
  import { FILM, LECTURES, PAS_DU_FILM, IMAGES_A_NOTER } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station (voir src/lib/page.svelte.js)
    auContinuer = () => {}    // appelée quand les quatre images sont notées
  } = $props();

  let image = $state(0);      // le numéro de l'image affichée

  // L'image affichée est-elle déjà notée sur la page ? On cherche sa clé parmi les lignes.
  let dejaNotee = $derived(page.lignes.some((ligne) => ligne.cle === "image-" + image));

  // Les quatre premières images sont-elles toutes notées ?
  let toutEstNote = $derived(
    [0, 1, 2, 3].every((n) => page.lignes.some((ligne) => ligne.cle === "image-" + n))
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
    Fais défiler le film et <strong>note la position de la masse sur les images 0, 1, 2 et 3</strong>.
    La position se lit sur la règle, sous le trait rouge.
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
        Quatre positions, à 0,05 s d'intervalle. La masse parcourt de plus en plus de chemin
        d'une image à la suivante : elle prend de la vitesse.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Passer au calcul</button>
    {/if}
  </div>
</div>
