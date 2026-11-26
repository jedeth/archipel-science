<!--
  ATELIER DES FORMULES — LE RETOUR
  ================================
  Ce que le jeu répond quand la formule n'est pas encore la bonne : quelques phrases, et
  parfois un tableau qui compare deux comptes d'atomes. Les mots viennent de phrases.js.

  Rien n'est perdu : la formule du joueur reste écrite au-dessus, il la corrige.

  La couleur du bord ne dit pas tout : chaque retour commence par un mot, « Pas encore »
  ou « À compléter ». Dans le tableau, le signe = ou ≠ accompagne la couleur.
-->
<script>
  import FormuleChimique from "../../composants/FormuleChimique.svelte";
  import { ELEMENTS_DU_CHIMIODEX } from "../../lib/chimiodex.js";

  let { retour } = $props();    // { ton, lignes, tableau, formules } : voir phrases.js
</script>

<div class="retour" class:faux={retour.ton === "faux"}>
  <p class="mot">{retour.ton === "faux" ? "Pas encore" : "À compléter"}</p>
  {#each retour.lignes as ligne, i (i)}
    <p>{ligne}</p>
  {/each}

  {#if retour.formules?.length > 0}
    <p class="formules">
      {#each retour.formules as formule (formule)}
        <span class="sans-carte"><FormuleChimique texte={formule} /></span>
      {/each}
    </p>
  {/if}

  {#if retour.tableau}
    <table class="ecran-carnet">
      <thead>
        <tr>
          <th scope="col">Atomes</th>
          <th scope="col">{retour.tableau.entetes[0]}</th>
          <th scope="col">{retour.tableau.entetes[1]}</th>
          <th scope="col"><span class="cache">Égal ?</span></th>
        </tr>
      </thead>
      <tbody>
        {#each retour.tableau.lignes as ligne (ligne.element)}
          <tr class:ecart={!ligne.egal}>
            <th scope="row">{ELEMENTS_DU_CHIMIODEX[ligne.element].nom} ({ligne.element})</th>
            <td>{ligne.avant}</td>
            <td>{ligne.apres}</td>
            <td class="verdict">{ligne.egal ? "=" : "≠"}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
</div>

<style>
  .retour {
    padding: 8px 12px 10px 12px;
    border: 1px solid var(--trait);
    border-left: 5px solid var(--admise);
    border-radius: 10px;
    background: var(--carte);
    font-size: 14px;
  }

  .retour.faux {
    border-left-color: var(--repere);
  }

  .retour p {
    margin: 0 0 6px 0;
  }

  .mot {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--admise);
  }

  .faux .mot {
    color: var(--repere);
  }

  .formules {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .sans-carte {
    padding: 2px 10px;
    border: 1px dashed var(--repere);
    border-radius: 8px;
    font-size: 17px;
    font-weight: 600;
  }

  table {
    margin-top: 4px;
  }

  tbody th {
    font-weight: 400;
    color: var(--encre);
    text-align: left;
  }

  td {
    font-size: 15px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  tbody tr {
    border-top: 1px solid var(--trait);
  }

  /* Une ligne où les deux comptes diffèrent. */
  .ecart td {
    color: var(--repere);
  }

  /* Un texte pour le lecteur d'écran seulement : l'en-tête de la colonne des signes. */
  .cache {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
