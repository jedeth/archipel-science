<!--
  L'ÉTABLI DES MODÈLES : LE RACCOURCI DU RELECTEUR
  ================================================
  Un bouton « L'établi des modèles », avec la mention « en relecture », posé sur les deux écrans
  d'accueil du jeu, à côté de l'interrupteur de relecture.

      <RaccourciDeLEtabli auOuvrir={ouvrir} />

  IL N'EXISTE PAS SANS LE DROIT — pas « grisé » : absent du document. Il suit la même condition
  que le reste du mobilier de relecture (relecture/mobilier.js) : le compte porte le droit
  « relecteur » ET l'interrupteur est allumé. Un enfant ne le voit jamais ; l'interrupteur
  éteint, Jérôme voit l'accueil tel que l'enfant le voit.
-->
<script>
  import { relecture } from "../relecture/depot-de-relecture.svelte.js";
  import { laPoigneeExiste } from "../relecture/mobilier.js";
  import { CADRE } from "./etablis.js";

  let { auOuvrir } = $props();   // la fonction du jeu qui ouvre un écran par son nom

  const existe = $derived(laPoigneeExiste(relecture));
</script>

{#if existe}
  <button type="button" class="raccourci" data-raccourci-etabli onclick={() => auOuvrir("etabli")}>
    <span class="titre">{CADRE.titre}</span>
    <span class="mention">{CADRE.mention}</span>
  </button>
{/if}

<style>
  .raccourci {
    align-self: flex-start;
    width: fit-content;
    max-width: 100%;
    min-height: 44px;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    padding: 6px 14px;
    border: 1px solid var(--action);
    border-radius: 22px;
    background: var(--carte);
    color: var(--action);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
  }
  .mention { padding: 0 8px; border: 1px solid var(--trait); border-radius: 999px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--encre-douce); }
</style>
