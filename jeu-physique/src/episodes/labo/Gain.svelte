<!--
  ATELIER DES FORMULES — LE PIÈGE DÉJOUÉ
  ======================================
  Ce qui s'affiche quand le joueur a répondu « aucune » et que c'était vrai : un panneau
  noir, avec le calcul des gants et l'explication. Le texte vient de gainDuPiege (phrases.js).

  ET LES CARTES GAGNÉES ? Depuis l'étape 3, une molécule ou une réaction gagnée montre la
  vraie carte du Chimiodex (src/composants/CarteChimiodex.svelte) : c'est EpisodeLabo qui
  la pose. Ce panneau-ci ne sert plus qu'au piège, qui n'a pas de carte : HO n'est pas une
  molécule stable.
-->
<script>
  import FormuleChimique from "../../composants/FormuleChimique.svelte";

  let { gain } = $props();    // { etiquette, nom, surnom, formule, couleur, cases, citation, lignes }
</script>

<!-- style:--couleur : la couleur de la carte, lue dans les données, devient une variable
     que la feuille de style de ce composant utilise (le bandeau, la bordure). -->
<article class="gain" style:--couleur={gain.couleur}>
  <header>
    <p class="etiquette">{gain.etiquette}</p>
    <h2>{gain.nom}</h2>
    <p class="surnom">{gain.surnom}</p>
  </header>

  <div class="corps">
    {#if gain.formule}
      <p class="formule"><FormuleChimique texte={gain.formule} /></p>
    {/if}

    <dl class="cases">
      {#each gain.cases as [nom, valeur] (nom)}
        <div>
          <dt>{nom}</dt>
          <dd>{valeur}</dd>
        </div>
      {/each}
    </dl>

    {#if gain.citation}
      <p class="citation">« {gain.citation} »</p>
    {/if}

    {#each gain.lignes as ligne, i (i)}
      <p class="ligne">{ligne}</p>
    {/each}
  </div>
</article>

<style>
  .gain {
    overflow: hidden;               /* le bandeau suit les coins arrondis */
    border: 3px solid var(--couleur);
    border-radius: 14px;
    background: var(--carte);
  }

  header {
    padding: 8px 12px 9px 12px;
    background: var(--couleur);
    color: #ffffff;
    text-align: center;
  }

  .etiquette {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 0.9;
  }

  h2 {
    margin: 2px 0 0 0;
    font-size: 21px;
    line-height: 1.15;
    letter-spacing: 0.02em;
  }

  .surnom {
    margin: 2px 0 0 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
  }

  .corps {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 12px 12px;
  }

  .corps p {
    margin: 0;
  }

  .formule {
    font-size: 24px;
    font-weight: 600;
    text-align: center;
  }

  /* Les cases de chiffres : deux par rangée. */
  .cases {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin: 0;
  }

  .cases div {
    padding: 4px 8px;
    border: 1px solid var(--trait);
    border-radius: 8px;
  }

  dt {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--encre-douce);
  }

  dd {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }

  .citation {
    font-size: 14px;
    font-style: italic;
    text-align: center;
  }

  .ligne {
    font-size: 14px;
  }
</style>
