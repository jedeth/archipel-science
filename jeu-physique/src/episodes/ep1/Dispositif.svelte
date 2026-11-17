<!--
  ÉPISODE 1 — ÉTAPE « DISPOSITIF »
  ================================
  Matrice d'un épisode, étape 2 : « le montage est montré en image et décrit (comment il
  est tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé. »

  Cet écran ne demande rien au joueur : il présente, puis propose de commencer.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import { creerRessort, positionDuBout } from "../../lib/ressort.js";
  import { MASSE_MARQUEE, NOMBRE_DE_MASSES } from "./donnees.js";

  // "auCommencer" : la fonction que le composant parent nous donne,
  // à appeler quand le joueur veut passer à la scène 1.
  let { auCommencer } = $props();

  const ressort = creerRessort();
</script>

<div class="dispositif">
  <h2>Le montage</h2>

  <div class="colonnes">
    <div class="dessin">
      <!-- Le montage au repos, sans masse et sans interaction. -->
      <Montage positionCible={positionDuBout(ressort, 0)}
               nbDisponibles={NOMBRE_DE_MASSES} masseEnGrammes={MASSE_MARQUEE} />
    </div>

    <div class="texte">
      <p>
        Un <strong>ressort</strong> est accroché par le haut à un support fixe. Il pend à la verticale.
      </p>
      <p>
        À côté, une <strong>règle</strong> graduée, dont le zéro est à la hauteur du support.
        Un <strong class="rouge">repère rouge</strong>, fixé au bout du ressort, montre sa position sur la règle.
      </p>
      <p>
        Tu vas y suspendre des <strong>masses</strong> de {MASSE_MARQUEE} g.
        C'est leur poids qui tire le ressort vers le bas.
      </p>
    </div>
  </div>

  <div class="encadre">
    <p class="titre-encadre">Ce qu'on admet, ce qu'on néglige</p>
    <ul>
      <!-- &nbsp; est une espace insécable : elle empêche le deux-points (et le « g »)
           de se retrouver seuls au début de la ligne suivante. -->
      <li>Chaque masse vaut bien les {MASSE_MARQUEE}&nbsp;g gravés dessus&nbsp;: on ne la pèse pas.</li>
      <li>Le ressort lui-même ne pèse rien. C'est une simplification&nbsp;: un vrai ressort s'étire un peu sous son propre poids.</li>
    </ul>
  </div>

  <p class="geste">
    Tu as déjà tiré sur un élastique : plus tu tires, plus il résiste. Garde ce souvenir en tête.
  </p>

  <button class="bouton-principal" onclick={auCommencer}>Continuer : l'échauffement</button>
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

  .rouge {
    color: var(--repere);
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
