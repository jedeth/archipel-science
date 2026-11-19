<!--
  ÉPISODE 3a — ÉTAPE « DISPOSITIF »
  =================================
  Matrice d'un épisode, étape 2 : « le montage est montré en image et décrit (comment il
  est tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé. »
  CADRAGE.md : « le même ressort vertical, avec un jeu de masses et plusieurs ressorts de
  raideurs différentes. »

  L'épisode n'a pas d'accroche historique (décision de Jérôme, 19 novembre 2026) : cet
  écran commence donc par rappeler la question laissée par l'épisode 2. L'application ne
  garde rien en mémoire d'un épisode à l'autre.

  PROPOSITION DE CLAUDE : le geste vécu de la règle qui vibre au bord d'une table.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import { positionDeRepos } from "../../lib/oscillateur.js";
  import {
    RAIDEUR_SOUPLE, RAIDEUR_RAIDE, MASSES, ADMIS_DU_MONTAGE, creerOscillateurPour
  } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à l'étape suivante.
  let { auContinuer } = $props();

  // Les deux ressorts sont montrés avec la même masse, la plus lourde : on voit ainsi
  // que le second s'allonge bien moins que le premier.
  const MASSE_MONTREE = MASSES[MASSES.length - 1];
  const reposSouple = positionDeRepos(creerOscillateurPour(RAIDEUR_SOUPLE, MASSE_MONTREE));
  const reposRaide = positionDeRepos(creerOscillateurPour(RAIDEUR_RAIDE, MASSE_MONTREE));
</script>

<div class="ecran dispositif">
  <h2>Le montage</h2>

  <p class="rappel">
    Dans l'épisode 2, tu as tiré une masse de plus ou moins loin avant de la lâcher : la
    durée d'un aller-retour n'a pas bougé. Alors qu'est-ce qui la change ?
  </p>

  <!-- Les deux ressorts côte à côte, chacun avec la masse de 100 g, immobile. -->
  <div class="duo">
    <div class="dessin">
      <Montage positionCible={reposSouple} nbSuspendues={1} masseEnGrammes={MASSE_MONTREE}
               reperes={[{ cm: reposSouple, nom: "repos" }]} defilable />
      <p class="legende">Le ressort souple</p>
    </div>
    <div class="dessin">
      <Montage positionCible={reposRaide} nbSuspendues={1} masseEnGrammes={MASSE_MONTREE}
               reperes={[{ cm: reposRaide, nom: "repos" }]} ressortRaide defilable />
      <p class="legende">Le ressort raide</p>
    </div>
  </div>

  <div class="texte">
    <p>
      Voici le <strong>ressort souple</strong> de l'épisode 2, et un second ressort, au fil
      plus épais : il est <strong>plus raide</strong>. Avec la même masse de
      {MASSE_MONTREE} g, il s'allonge quatre fois moins.
    </p>
    <p>
      Tu as aussi <strong>quatre masses marquées</strong> : {MASSES.join(" g, ")} g. Tu en
      suspendras une à la fois. À chaque fois, tu écarteras la masse de sa
      <strong>position de repos</strong>, vers le bas, puis tu la lâcheras, et
      l'application chronométrera ses allers-retours.
    </p>
  </div>

  <div class="encadre">
    <p class="titre-encadre">Ce qu'on admet, ce qu'on néglige</p>
    <ul>
      {#each ADMIS_DU_MONTAGE as phrase (phrase)}
        <li>{phrase}</li>
      {/each}
    </ul>
  </div>

  <p class="geste">
    À essayer chez toi : pose une règle en plastique au bord d'une table, en la laissant
    dépasser, et fais-la vibrer. Recommence avec une gomme fixée au bout. Regarde, et
    écoute.
  </p>

  <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
</div>

<style>
  .dispositif {
    padding: 4px 16px 24px 16px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .rappel {
    margin: 0 0 10px 0;
    font-weight: 600;
  }

  /* Les deux montages côte à côte, chacun sur la moitié de la largeur. */
  .duo {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .dessin {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
  }

  .legende {
    margin: 2px 0 8px 0;
    font-size: 13px;
    font-weight: 700;
    text-align: center;
    color: var(--encre-douce);
  }

  .texte {
    font-size: 15px;
  }

  .texte p {
    margin: 0 0 10px 0;
  }

  .encadre {
    margin: 12px 0;
    padding: 10px 12px;
    border-left: 5px solid var(--admise);
    border-radius: 8px;
    background: var(--carte);
    font-size: 14px;
  }

  .titre-encadre {
    margin: 0 0 4px 0;
    font-weight: 700;
    color: var(--admise);
  }

  ul {
    margin: 0;
    padding-left: 18px;
  }

  li {
    margin-bottom: 4px;
  }

  .geste {
    margin: 0 0 16px 0;
    font-size: 14px;
    font-style: italic;
    color: var(--encre-douce);
  }

  .bouton-principal {
    display: block;
    margin: 0 auto;
  }
</style>
