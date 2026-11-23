<!--
  STATION A1 — FAIRE DÉFILER LE FILM
  ==================================
  Le dessin d'une image, et deux boutons pour passer à l'image d'avant ou d'après.
  En dessous, le numéro de l'image et l'instant où elle a été prise.

  Le composant parent garde le numéro de l'image affichée : il le donne par
  « bind:image », ce qui veut dire que ce composant peut le lire ET le changer.

  Utilisation :
    <Defilement images={FILM} bind:image={numero} />
    <Defilement images={FILM} temoins={REGLE} bind:image={numero} />
-->
<script>
  import Film from "./Film.svelte";
  import { ecrire } from "./donnees.js";
  import { PAS_DU_FILM } from "./donnees.js";

  let {
    images,                    // les positions de la vraie masse, une par image
    temoins = null,            // les positions du témoin, une par image ; null : pas de témoin
    image = $bindable(0),      // le numéro de l'image affichée (le parent le lit et le change)
    derniere = null            // le numéro de la dernière image qu'on a le droit de voir
  } = $props();

  // La dernière image accessible : celle qu'on nous a donnée, sinon la fin du film.
  let fin = $derived(derniere ?? images.length - 1);

  function precedente() {
    if (image > 0) image = image - 1;
  }
  function suivante() {
    if (image < fin) image = image + 1;
  }
</script>

<div class="defilement">
  <Film position={images[image]}
        temoin={temoins === null ? null : temoins[image]}
        description={"Image " + image + " du film : la masse est à " + ecrire(images[image], 2) + " centimètres de sa position de repos."} />

  <div class="commandes">
    <!-- disabled : le bouton est grisé quand il n'y a plus d'image de ce côté. -->
    <button class="bouton-secondaire" onclick={precedente} disabled={image === 0}>Image précédente</button>
    <!-- aria-live : un lecteur d'écran annonce le nouveau numéro quand il change. -->
    <span class="numero" aria-live="polite">
      Image {image}<br />
      <small>{ecrire(image * PAS_DU_FILM, 2)} s</small>
    </span>
    <button class="bouton-secondaire" onclick={suivante} disabled={image === fin}>Image suivante</button>
  </div>
</div>

<style>
  .defilement {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-self: stretch;
  }
  .commandes {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .numero {
    text-align: center;
    font-weight: 600;
    font-size: 14px;
    min-width: 70px;
  }
  .numero small {
    font-weight: 400;
    color: var(--encre-douce);
  }
</style>
