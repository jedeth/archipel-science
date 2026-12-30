<!--
  LA POIGNÉE DE RELECTURE
  =======================
  Un petit rond posé au coin d'un item, qui ouvre le bandeau pour commenter CET item.

      <Poignee sur="etape:ep1" contexte={{ gabarit, graine }} />

  TROIS CHOSES À NE PAS PERDRE DE VUE :

  · ELLE N'EXISTE PAS SANS LE DROIT. Pas « cachée » : absente du document. Un enfant qui
    fouillerait la page ne trouverait rien, et l'interrupteur de la carte d'accueil la fait
    disparaître pour que Jérôme relise le parcours tel que l'enfant le voit.

  · ELLE MARQUE, ELLE N'EMMÈNE PAS (§ 5.2). Elle ouvre un bandeau par-dessus l'écran ; le jeu
    ne bouge pas d'un pixel. Jérôme relit EN JOUANT : un mobilier qui déplacerait le jeu lui
    ferait perdre l'écran qu'il commentait.

  · SA PASTILLE NE DIT QU'UNE CHOSE : « celui-ci attend un geste de toi ». Voir mobilier.js.

  44 px : la taille minimale d'une cible tactile. Le rond est discret (un trait, pas un aplat)
  pour ne pas manger l'écran qu'on relit.
-->
<script>
  import { relecture } from "./depot-de-relecture.svelte.js";
  import { laPoigneeExiste, laPastilleParait, filDeLItem } from "./mobilier.js";

  /* sur : le nom de l'item (« etape:ep1ptt ») ; contexte : l'exercice, s'il y en a un. */
  let { sur, contexte = null } = $props();

  const existe = $derived(laPoigneeExiste(relecture));
  const fil = $derived(filDeLItem(relecture.fils, sur));
  const attend = $derived(laPastilleParait(fil));
</script>

{#if existe}
  <button
    class="poignee"
    class:attend
    type="button"
    aria-label={attend ? "Commenter — ce fil attend ta réponse" : "Commenter"}
    onclick={(evenement) => {
      /* Le clic ne doit pas atteindre l'item en dessous : une poignée posée sur une carte
         ouvrirait la carte en même temps que le bandeau. */
      evenement.stopPropagation();
      relecture.ouvrir(sur, contexte);
    }}
  >
    <span aria-hidden="true">✎</span>
    {#if attend}<span class="pastille" aria-hidden="true"></span>{/if}
  </button>
{/if}

<style>
  .poignee {
    /* 44 px : la cible tactile minimale. Posée au coin de l'item, sans le recouvrir. */
    position: absolute;
    top: 2px;
    right: 2px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    border: 1px solid var(--trait);
    border-radius: 50%;
    background: var(--carte);
    color: var(--encre-douce);
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
    /* Discrète : on relit l'écran, pas le mobilier. */
    opacity: 0.75;
    z-index: 20;
  }

  .poignee:hover,
  .poignee:focus-visible {
    opacity: 1;
    color: var(--action);
    border-color: var(--action);
  }

  /* Un fil qui attend une réponse : la poignée cesse d'être discrète. */
  .poignee.attend {
    opacity: 1;
    border-color: var(--repere);
    color: var(--repere);
  }

  .pastille {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--repere);
  }
</style>
