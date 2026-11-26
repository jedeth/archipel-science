<!--
  ATELIER DES FORMULES — LA TABLE
  ===============================
  Ce qui est posé devant le joueur, selon la sorte de défi (voir defis.js) :

    - un ASSEMBLAGE : des atomes, un jeton chacun. Sous le nom de l'atome, ses GANTS, des
      points dorés : autant que de liaisons à former (H 1, O 2, N 3, C 4) ;
    - une RÉACTION : les réactifs avec leurs coefficients, et la condition de la carte.

  Ce composant ne fait que dessiner : il ne sait pas si la réponse est juste.
-->
<script>
  import FormuleChimique from "../../composants/FormuleChimique.svelte";
  import { ELEMENTS_DU_CHIMIODEX, moleculeDesAtomes } from "../../lib/chimiodex.js";

  let { defi } = $props();     // le défi affiché (src/episodes/labo/defis.js)

  // « 2 gants », « 1 gant » : pour le lecteur d'écran, qui ne voit pas les points dorés.
  function gantsEnMots(nombre) {
    return nombre + (nombre > 1 ? " gants" : " gant");
  }
</script>

<section class="table" aria-label="Sur la table">
  {#if defi.sorte === "assemblage"}
    <ul class="atomes">
      {#each defi.atomes as symbole, i (i)}
        {@const element = ELEMENTS_DU_CHIMIODEX[symbole]}
        <li class="atome" aria-label={element.nom + ", " + gantsEnMots(element.gants)}>
          <!-- style:background : la couleur de la boule vient des données, pas de la feuille de style. -->
          <span class="boule" class:claire={symbole === "H"} style:background={element.couleur} aria-hidden="true">{symbole}</span>
          <span class="nom" aria-hidden="true">{element.nom}</span>
          <span class="gants" aria-hidden="true">{#each Array(element.gants) as _, g (g)}<span class="gant"></span>{/each}</span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="surnom">{defi.reaction.surnom}</p>
    <div class="reactifs">
      {#each defi.reaction.reactifs as terme, i (i)}
        {#if i > 0}<span class="signe" aria-hidden="true">+</span>{/if}
        <span class="reactif">
          <span class="ecriture"><FormuleChimique texte={(terme.coef > 1 ? terme.coef + " " : "") + terme.formule} /></span>
          <span class="nom">{moleculeDesAtomes(terme.atomes)?.nomCourant ?? ""}</span>
        </span>
      {/each}
      <span class="signe" aria-label="donne">→</span>
      <span class="inconnu" aria-label="à trouver">?</span>
    </div>
    <p class="condition">Condition : <strong>{defi.reaction.condition}</strong></p>
  {/if}
</section>

<style>
  /* La table : un tapis clair, bordé comme les panneaux du jeu. */
  .table {
    padding: 10px 8px;
    border: 1px solid var(--trait);
    border-radius: 12px;
    background: #eef1e6;
  }

  /* Les jetons d'atomes : posés en rangées, centrés. flex-wrap : ils passent à la ligne
     quand la rangée est pleine (l'éthane a huit atomes). */
  .atomes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 5px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .atome {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    width: 62px;                 /* cinq jetons par rangée sur un téléphone */
    padding: 5px 0 6px 0;
    border: 1px solid var(--trait);
    border-radius: 9px;
    background: var(--carte);
  }

  .boule {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1.5px solid var(--encre);
    color: #ffffff;
    font-size: 16px;
    font-weight: 700;
  }

  /* L'hydrogène a une boule blanche : son symbole s'écrit en sombre. */
  .boule.claire {
    color: var(--encre);
  }

  .atome .nom {
    font-size: 10px;
    color: var(--encre-douce);
  }

  .gants {
    display: flex;
    gap: 3px;
    min-height: 9px;
  }

  .gant {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: 1px solid #7a5a00;
    background: #f2b705;
  }

  /* Le surnom de la réaction, comme un titre d'affiche. */
  .surnom {
    margin: 0 0 6px 0;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-align: center;
    color: var(--encre-douce);
  }

  .reactifs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .reactif {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 10px 4px 10px;
    border: 1px solid var(--trait);
    border-radius: 9px;
    background: var(--carte);
  }

  .ecriture {
    font-size: 20px;
    font-weight: 600;
  }

  .reactif .nom {
    font-size: 10px;
    color: var(--encre-douce);
  }

  .signe {
    font-size: 20px;
    font-weight: 600;
  }

  /* La case à remplir : un point d'interrogation dans un cadre en pointillés. */
  .inconnu {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    min-height: 44px;
    border: 2px dashed var(--action);
    border-radius: 9px;
    color: var(--action);
    font-size: 20px;
    font-weight: 700;
  }

  .condition {
    margin: 8px 0 0 0;
    font-size: 13px;
    text-align: center;
  }
</style>
