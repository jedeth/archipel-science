<!--
  LE PANNEAU DE RECHERCHE
  =======================
  Se pose par-dessus la carte ou l'océan (12 décembre 2026, voir recherche.js). Une case,
  la liste de ce qui ressemble à ce qu'on tape, et un geste qui y mène.

      <Recherche auFermer={…} auOuvrir={(resultat) => …} />

  auFermer  : la fonction à appeler pour refermer le panneau ;
  auOuvrir  : la fonction à appeler avec le résultat choisi ({ type, cle, ile, etape, … }).
  Échap referme ; Entrée ouvre le premier résultat.
-->
<script>
  import { onMount } from "svelte";
  import { chercher, SORTES } from "./recherche.js";

  let { auFermer, auOuvrir } = $props();
  let texte = $state("");
  let champ = $state();
  let resultats = $derived(chercher(texte));

  onMount(() => champ?.focus());

  function clavier(evenement) {
    if (evenement.key === "Escape") auFermer();
    else if (evenement.key === "Enter" && resultats.length > 0) auOuvrir(resultats[0]);
  }
</script>

<div class="voile" role="dialog" aria-label="Chercher dans le jeu">
  <div class="panneau">
    <header>
      <input type="search" bind:this={champ} bind:value={texte} onkeydown={clavier} placeholder="Une étape, une île, une notion, une carte…" aria-label="Ce que tu cherches" autocomplete="off" />
      <button type="button" class="fermer" onclick={auFermer}>Fermer</button>
    </header>
    {#if texte.trim().length < 2}
      <p class="aide">Tape au moins deux lettres : « ohm », « pizza », « vecteur », « tambour »… Les accents ne comptent pas.</p>
    {:else if resultats.length === 0}
      <p class="aide">Rien ne ressemble à « {texte.trim()} ». Essaie un autre mot.</p>
    {:else}
      <ol class="resultats" aria-live="polite">
        {#each resultats as resultat (resultat.type + "-" + resultat.cle)}
          <li>
            <button type="button" class="resultat" onclick={() => auOuvrir(resultat)}>
              <span class="sorte sorte-{resultat.type}">{SORTES[resultat.type]}</span>
              <span class="mots">
                <span class="titre">{resultat.titre}</span>
                <span class="sous">{resultat.sous}</span>
              </span>
            </button>
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</div>

<style>
  .voile {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: calc(12px + env(safe-area-inset-top)) 12px 12px;
    background: rgba(31, 36, 48, 0.55);
  }
  .panneau {
    width: 100%;
    max-width: 560px;
    max-height: calc(100vh - 24px - env(safe-area-inset-top));
    display: flex;
    flex-direction: column;
    background: var(--carte);
    border-radius: 16px;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }
  header {
    display: flex;
    gap: 8px;
    padding: 12px;
    border-bottom: 1px solid var(--trait);
  }
  input {
    flex: 1;
    min-width: 0;
    min-height: 44px;
    padding: 0 14px;
    border: 2px solid var(--trait);
    border-radius: 22px;
    font: inherit;
    font-size: 16px;
    color: var(--encre);
    background: var(--fond);
  }
  input:focus { outline: none; border-color: var(--action); }
  .fermer {
    min-height: 44px;
    padding: 0 14px;
    border: 2px solid var(--action);
    border-radius: 22px;
    background: transparent;
    color: var(--action);
    font: inherit;
    font-weight: 600;
  }
  .aide { margin: 0; padding: 16px; color: var(--encre-douce); }
  .resultats {
    margin: 0;
    padding: 6px 0;
    list-style: none;
    overflow-y: auto;
  }
  .resultat {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    width: 100%;
    padding: 9px 12px;
    border: none;
    background: transparent;
    text-align: left;
    font: inherit;
    color: var(--encre);
  }
  .resultat:hover, .resultat:focus-visible { background: #eef3fb; outline: none; }
  .sorte {
    flex: none;
    min-width: 58px;
    margin-top: 2px;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    text-align: center;
    color: #fff;
    background: var(--encre-douce);
  }
  .sorte-etape { background: #1d5fbf; }
  .sorte-ile { background: #0e9aa7; }
  .sorte-notion { background: #6a3fa0; }
  .sorte-carte { background: #c2702a; }
  .mots { display: flex; flex-direction: column; min-width: 0; }
  .titre { font-weight: 700; }
  .sous { font-size: 13px; color: var(--encre-douce); }
</style>
