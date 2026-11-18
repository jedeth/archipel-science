<!--
  ÉPISODE 2 — ÉTAPE « DISPOSITIF »
  ================================
  Matrice d'un épisode, étape 2 : « le montage est montré en image et décrit (comment il
  est tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé. »
  CADRAGE.md : « le ressort vertical de l'épisode 1, avec une masse que l'on écarte de sa
  position de repos puis qu'on lâche. »

  Décision de Jérôme (18 novembre 2026) : le ressort est un NOUVEAU ressort, plus souple,
  pour que le mouvement soit assez lent à suivre. Il faut le dire au joueur.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import { positionDeRepos } from "../../lib/oscillateur.js";
  import { MASSE, ADMIS_DU_MONTAGE, creerOscillateurDeLEpisode } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à l'étape suivante.
  let { auContinuer } = $props();

  const oscillateur = creerOscillateurDeLEpisode();
  const repos = positionDeRepos(oscillateur);
</script>

<div class="ecran dispositif">
  <h2>Le montage</h2>

  <div class="colonnes">
    <div class="dessin">
      <!-- Le montage, la masse immobile à sa position de repos, sans interaction. -->
      <Montage positionCible={repos} nbSuspendues={1} masseEnGrammes={MASSE}
               reperes={[{ cm: repos, nom: "repos" }]} />
    </div>

    <div class="texte">
      <p>
        Un <strong>ressort</strong> pend à la verticale, accroché à un support fixe. Ce n'est
        pas celui de l'épisode 1 : il est <strong>plus souple</strong>, il s'allonge cinq fois
        plus pour la même charge.
      </p>
      <p>
        Une <strong>masse</strong> de {MASSE} g y est suspendue. Elle est immobile : c'est sa
        <strong>position de repos</strong>. Le ressort y tire vers le haut autant que le poids
        tire vers le bas.
      </p>
      <p>
        Tu vas écarter la masse de cette position, vers le bas, puis la lâcher. Elle fera
        des <strong>allers-retours</strong>, de haut en bas, autour de sa position de repos.
      </p>
    </div>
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
    Tu as déjà poussé quelqu'un sur une balançoire : elle part, revient, repart. Garde ce
    va-et-vient en tête.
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

  /* Deux colonnes côte à côte : le dessin à gauche, le texte à droite. */
  .colonnes {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  .dessin {
    flex: 0 0 42%;            /* largeur fixe : 42 % de l'écran */
  }

  .texte {
    flex: 1;                  /* prend la place restante */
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
