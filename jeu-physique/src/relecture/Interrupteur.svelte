<!--
  L'INTERRUPTEUR DU MOBILIER DE RELECTURE
  ========================================
  Une pastille « Relecture » en haut de l'écran d'accueil : bleu plein quand le mobilier
  s'affiche, gris cerné quand il est masqué.

      <Interrupteur />

  Elle N'EXISTE PAS sans le droit — pas « grisée » : absente du document. Les règles sont dans
  interrupteur.js ; ici, on dessine.
-->
<script>
  import { relecture } from "./depot-de-relecture.svelte.js";
  import { apparenceDeLInterrupteur } from "./interrupteur.js";

  const vue = $derived(apparenceDeLInterrupteur(relecture));
</script>

{#if vue !== null}
  <button
    type="button"
    class="interrupteur"
    class:plein={vue.plein}
    aria-pressed={vue.enfonce}
    title={vue.plein ? "Masquer le mobilier de relecture sur cet appareil" : "Montrer le mobilier de relecture"}
    onclick={() => relecture.basculer()}
  >
    <span aria-hidden="true">✎</span>
    {vue.mot}
    {#if vue.attente}<span class="attente">{vue.attente}</span>{/if}
  </button>
{/if}

<style>
  .interrupteur {
    /* Une PASTILLE, pas une barre : dans un en-tête en colonne, un bouton s'étirerait sur
       toute la largeur et se donnerait l'air d'une action principale. Ce n'en est pas une. */
    align-self: flex-start;
    width: fit-content;
    max-width: 100%;
    min-height: 36px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border: 1px solid var(--trait);
    border-radius: 999px;
    background: var(--carte);
    color: var(--encre-douce);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }

  /* Allumé : bleu plein. C'est l'état où le mobilier s'affiche. */
  .interrupteur.plein {
    border-color: var(--action);
    background: var(--action);
    color: #fff;
  }

  .attente {
    padding: 0 6px;
    border-radius: 999px;
    background: rgb(255 255 255 / 25%);
    font-size: 0.78rem;
  }
</style>
