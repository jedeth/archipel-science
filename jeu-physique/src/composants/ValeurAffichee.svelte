<!--
  COMPOSANT « VALEUR AFFICHÉE »
  =============================
  Affiche une valeur (par exemple « ℓ₁ = 16,9 cm ») sous la forme d'une étiquette
  que le joueur peut toucher. Par défaut, la toucher ouvre sa fiche d'origine.

  La couleur du liseré indique l'origine : vert = lue, violet = calculée, brun = admise, bleu = comptée.

  Utilisation :
    <ValeurAffichee valeur={lecture} />
    <ValeurAffichee valeur={lecture} avecSymbole={false} />     ← seulement « 16,9 cm »
    <ValeurAffichee valeur={lecture} auToucher={maFonction} />  ← un autre effet au toucher
-->
<script>
  import Formule from "./Formule.svelte";
  import { enLatex, nombreEnLatex } from "../lib/valeurs.js";
  import { ouvrirFiche } from "../lib/fiche.svelte.js";

  let {
    valeur,               // l'objet valeur (voir src/lib/valeurs.js)
    avecSymbole = true,   // écrire « ℓ₁ = » devant le nombre ?
    auToucher = null,     // une fonction à appeler au toucher, à la place de la fiche
    grande = false        // une étiquette plus grosse, pour les moments où il faut choisir
  } = $props();

  // Le LaTeX à dessiner, avec ou sans le symbole.
  let latex = $derived(avecSymbole ? enLatex(valeur) : nombreEnLatex(valeur));

  function toucher() {
    if (auToucher !== null) {
      auToucher(valeur);
    } else {
      ouvrirFiche(valeur);
    }
  }
</script>

<!-- class="valeur {valeur.origine}" : la seconde classe est le nom de l'origine
     ("lue", "calculee" ou "admise"), ce qui choisit la couleur dans le <style>. -->
<button class="valeur {valeur.origine}" class:grande onclick={toucher}>
  <Formule {latex} />
</button>

<style>
  .valeur {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    padding: 4px 10px;
    border: 1px solid var(--trait);
    border-left-width: 5px;         /* le liseré de couleur, à gauche */
    border-radius: 8px;
    background: var(--carte);
    font-size: 15px;
    white-space: nowrap;            /* la valeur ne se coupe jamais en deux lignes */
  }

  .valeur.grande {
    min-height: 52px;
    padding: 6px 16px;
    font-size: 19px;
  }

  .valeur.lue      { border-left-color: var(--lue); }
  .valeur.calculee { border-left-color: var(--calculee); }
  .valeur.admise   { border-left-color: var(--admise); }
  .valeur.comptee  { border-left-color: var(--comptee); }

  /* Un léger enfoncement quand le doigt appuie. */
  .valeur:active {
    background: #eceae3;
  }
</style>
