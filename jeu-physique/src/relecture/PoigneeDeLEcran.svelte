<!--
  LA POIGNÉE DE L'ÉCRAN : LE FILET
  =================================
  Le § 4.1 de la conception : « on peut commenter n'importe où ». Les poignées d'item ne
  couvrent que les items nommés ; partout ailleurs, celle-ci permet encore de dire quelque
  chose, en nommant l'ÉCRAN où l'on est.

      <PoigneeDeLEcran sur="ecran:ma-seance" />

  Elle flotte en bas à droite, hors du chemin des boutons du jeu, et disparaît pendant qu'un
  bandeau est ouvert : deux poignées à l'écran se gêneraient.

  UN NOM D'ÉCRAN QUE commun/items.js NE CONNAÎT PAS ne donne pas une poignée : un commentaire
  rangé sous un nom inventé serait refusé par le serveur, et Jérôme croirait avoir commenté.
-->
<script>
  import { relecture } from "./depot-de-relecture.svelte.js";
  import { laPoigneeExiste } from "./mobilier.js";

  /* sur : le nom d'item que le filet commente (itemDeLEcran), ou null sur un écran non nommé. */
  let { sur } = $props();

  const existe = $derived(laPoigneeExiste(relecture) && sur !== null && relecture.ouvertSur === null);
</script>

{#if existe}
  <button type="button" class="filet" onclick={() => relecture.ouvrir(sur)}>
    <span aria-hidden="true">✎</span>
    <span class="dit">Commenter l’écran</span>
  </button>
{/if}

<style>
  .filet {
    position: fixed;
    right: 12px;
    /* Pendant une visite guidée, au-dessus de son bandeau : posée dessus, elle masquait « Suivant »
       (commentaire de Jérôme, 31/12/2026). Hors visite, la variable vaut 0px. */
    bottom: calc(12px + max(env(safe-area-inset-bottom), var(--hauteur-de-la-visite, 0px)));
    z-index: 90;
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: 1px solid var(--trait);
    border-radius: 999px;
    background: var(--carte);
    color: var(--encre-douce);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
    opacity: 0.8;
  }

  /* Un bouton du jeu occupe parfois le même coin (« Salle d'arcade » sur l'océan, « Jouer » sur la
     carte) : il porte data-coin-bas-droit, et on se pose au-dessus de lui. */
  :global(body:has([data-coin-bas-droit])) .filet {
    bottom: calc(76px + max(env(safe-area-inset-bottom), var(--hauteur-de-la-visite, 0px)));
  }

  .filet:hover,
  .filet:focus-visible {
    opacity: 1;
    color: var(--action);
    border-color: var(--action);
  }

  /* Sur un écran étroit, le mot disparaît : il ne reste que le crayon. */
  @media (max-width: 420px) {
    .dit {
      display: none;
    }
  }
</style>
