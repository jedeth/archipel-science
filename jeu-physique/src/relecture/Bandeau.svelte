<!--
  LE BANDEAU DE RELECTURE
  =======================
  En bas de l'écran, pleine largeur : de quoi écrire une remarque sur l'item qu'on vient de
  marquer, et lire le fil s'il y en a déjà un. Posé UNE FOIS, dans App.svelte, au-dessus de
  tout ; il n'existe que quand une poignée l'a ouvert.

      <Bandeau />

  LA FORME, TRANCHÉE SUR MAQUETTE (30/12/2026) : un bandeau, pas une fenêtre au milieu. Le
  commentaire est une CONVERSATION : on relit ce qui a déjà été dit, puis on ajoute.

  QUAND LE FIL ATTEND UNE RÉPONSE, « C'est réglé » et « Toujours pas » REMPLACENT l'envoi
  (mobilier.js) : c'est le seul moment où Jérôme a un jugement à rendre, et le lui demander à
  côté d'une zone de texte le noierait.
-->
<script>
  import { relecture } from "./depot-de-relecture.svelte.js";
  import { libelleDuBandeau, boutonsDuBandeau, resteAEcrire, filDeLItem, phraseDeLaVersion, LE_PLAFOND } from "./mobilier.js";

  /* La version qui tourne, gravée à l'assemblage (vite.config.js). Null en développement. */
  const VERSION = typeof __VERSION_DU_JEU__ === "undefined" ? null : __VERSION_DU_JEU__;
  import { LIBELLES_DES_ETIQUETTES, ETIQUETTES } from "../../../commun/commentaires.js";

  let texte = $state("");
  let etiquette = $state("ca-bloque");

  const sur = $derived(relecture.ouvertSur);
  const fil = $derived(sur === null ? null : filDeLItem(relecture.fils, sur));
  const boutons = $derived(boutonsDuBandeau(fil));
  const reste = $derived(resteAEcrire(texte));

  /** Vide le brouillon et ferme : l'écran d'après repart propre. */
  function refermer() {
    texte = "";
    etiquette = "ca-bloque";
    relecture.fermer();
  }

  function envoyer() {
    if (texte.trim() === "") return;
    relecture.envoyer({ sur, etiquette, texte: texte.trim(), contexte: relecture.contexteOuvert });
    texte = "";
    etiquette = "ca-bloque";
  }

  function repondre(sorte) {
    relecture.repondre(fil.id, sorte);
    refermer();
  }
</script>

{#if sur !== null}
  <div class="bandeau" role="dialog" aria-label="Commenter">
    <div class="tete">
      <strong>{libelleDuBandeau(sur)}</strong>
      <button type="button" class="fermer" onclick={refermer} aria-label="Fermer">×</button>
    </div>

    <!-- LE FIL : ce qui a déjà été dit sur cet item. Un commentaire est une conversation. -->
    {#if fil}
      <ol class="fil">
        {#each fil.lignes as ligne (ligne.id)}
          <li>
            <span class="sorte">{ligne.sorte}</span> {ligne.texte}
            <!-- Un changement entré dans une version qu'on ne joue pas encore : le dire, sinon
                 Jérôme répondrait « toujours pas » à tort (voir phraseDeLaVersion). -->
            {#if phraseDeLaVersion(ligne, VERSION)}
              <span class="version">{phraseDeLaVersion(ligne, VERSION)}</span>
            {/if}
          </li>
        {/each}
      </ol>
    {/if}

    {#if boutons[0] === "envoyer"}
      <div class="etiquettes">
        {#each ETIQUETTES as valeur (valeur)}
          <button
            type="button"
            class="etiquette"
            class:choisie={etiquette === valeur}
            aria-pressed={etiquette === valeur}
            onclick={() => { etiquette = valeur; }}
          >{LIBELLES_DES_ETIQUETTES[valeur]}</button>
        {/each}
      </div>
      <!-- maxlength : le texte se COUPE à la saisie. Le serveur refuse au-delà de 400 ;
           mieux vaut empêcher que refuser une remarque déjà écrite. -->
      <textarea bind:value={texte} maxlength={LE_PLAFOND} rows="3" placeholder="Ce qui te gêne, en une phrase."></textarea>
      <div class="pied">
        <span class="reste">il reste {reste} signes</span>
        <button type="button" class="action" disabled={texte.trim() === ""} onclick={envoyer}>Envoyer</button>
      </div>
    {:else}
      <!-- Le fil attend une réponse : deux boutons, et rien d'autre à faire. -->
      <div class="pied deux">
        <button type="button" class="action" onclick={() => repondre("regle")}>C’est réglé</button>
        <button type="button" class="encore" onclick={() => repondre("toujours-pas")}>Toujours pas</button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .bandeau {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 100;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
    background: var(--carte);
    border-top: 1px solid var(--trait);
    box-shadow: 0 -6px 18px rgb(0 0 0 / 12%);
    color: var(--encre);
    /* Le bandeau ne mange jamais plus de la moitié de l'écran : on relit le jeu. */
    max-height: 56vh;
    overflow-y: auto;
  }

  .tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .fermer {
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--encre-douce);
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
  }

  .fil {
    margin: 0;
    padding: 0 0 0 1em;
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: var(--encre-douce);
    font-size: 0.9rem;
  }

  /* L'avertissement de version : il doit se voir, sans crier. */
  .version {
    display: block;
    margin-top: 2px;
    color: var(--repere);
    font-size: 0.8rem;
  }

  .sorte {
    font-variant: all-small-caps;
    letter-spacing: 0.04em;
    color: var(--action);
  }

  .etiquettes {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .etiquette {
    min-height: 36px;
    padding: 4px 10px;
    border: 1px solid var(--trait);
    border-radius: 999px;
    background: var(--fond);
    color: var(--encre-douce);
    font-size: 0.85rem;
    cursor: pointer;
  }

  .etiquette.choisie {
    border-color: var(--action);
    background: var(--action);
    color: #fff;
  }

  textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 8px;
    border: 1px solid var(--trait);
    border-radius: 6px;
    background: var(--fond);
    color: var(--encre);
    font: inherit;
    resize: vertical;
  }

  .pied {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pied.deux > * {
    flex: 1;
  }

  .reste {
    color: var(--encre-douce);
    font-size: 0.85rem;
  }

  .action,
  .encore {
    min-height: 44px;
    padding: 8px 16px;
    border: 1px solid var(--action);
    border-radius: 6px;
    background: var(--action);
    color: #fff;
    font: inherit;
    cursor: pointer;
  }

  .encore {
    background: var(--carte);
    color: var(--action);
  }

  .action:disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>
