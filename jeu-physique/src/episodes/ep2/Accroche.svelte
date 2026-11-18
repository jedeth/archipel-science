<!--
  ÉPISODE 2 — ÉTAPE « ACCROCHE »
  ==============================
  Matrice d'un épisode, étape 1 : « une scène historique datée, qui pose une question ».
  CADRAGE.md : « Pise, 1583, un étudiant de 19 ans chronomètre un lustre avec son pouls. »

  Le nom de l'étudiant n'est pas donné ici : il arrive à la trouvaille, à la fin de
  l'épisode (« découverte avant le nom »).

  PRUDENCE : ce récit célèbre n'est pas établi. On le raconte donc comme un récit (« on
  raconte que »), et la carte souvenir dira à la fin ce qu'il faut en penser.
  Les faits sont sourcés dans histoire.js.
-->
<script>
  import { ANNEE_DU_LUSTRE, AGE_AU_LUSTRE } from "./histoire.js";

  // auContinuer : la fonction à appeler quand le joueur veut commencer.
  let { auContinuer } = $props();
</script>

<div class="ecran accroche">
  <p class="date">Pise, {ANNEE_DU_LUSTRE}</p>

  <p>
    On raconte qu'un étudiant de {AGE_AU_LUSTRE} ans, dans la cathédrale, regarde un lustre
    suspendu à la voûte. On vient de le déplacer pour l'allumer : il se balance, d'abord
    largement, puis de moins en moins.
  </p>

  <!-- Un petit dessin : la voûte, la chaîne et le lustre, écarté de la verticale. -->
  <svg viewBox="0 0 200 120" class="lustre" role="img" aria-label="Un lustre suspendu à une longue chaîne, qui se balance">
    <line x1="30" y1="8" x2="170" y2="8" class="voute" />
    <!-- La verticale, en pointillés : là où le lustre pendrait s'il était immobile. -->
    <line x1="100" y1="8" x2="100" y2="104" class="verticale" />
    <line x1="100" y1="8" x2="136" y2="92" class="chaine" />
    <circle cx="136" cy="96" r="9" class="lampe" />
    <!-- L'arc que parcourt le lustre. -->
    <path d="M 64 92 Q 100 112 136 92" class="arc" />
  </svg>

  <p>
    L'étudiant n'a pas de montre : il n'en existe pas d'assez précise. Alors il compte avec
    ce qu'il a sous la main, les battements de son pouls. Et quelque chose l'étonne : un
    grand balancement et un petit lui semblent durer le même temps.
  </p>

  <p class="question">
    Est-ce possible ? Dans un grand balancement, le lustre parcourt bien plus de chemin.
    Tu vas le vérifier, avec un ressort, une masse, et un chronomètre plus sûr que le pouls.
  </p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Voir le montage</button>
  </div>
</div>

<style>
  .accroche {
    padding: 4px 16px 24px 16px;
    font-size: 16px;
  }

  .date {
    margin: 8px 0;
    font-size: 19px;
    font-weight: 700;
  }

  .lustre {
    display: block;
    width: 70%;
    margin: 6px auto;
  }

  .voute     { stroke: #6b5b4b; stroke-width: 4; }
  .verticale { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .chaine    { stroke: #55606e; stroke-width: 1.6; }
  .lampe     { fill: #e8c58a; stroke: #8a5a14; stroke-width: 1.4; }
  .arc       { fill: none; stroke: var(--action); stroke-width: 1.4; stroke-dasharray: 4 3; }

  .question {
    font-weight: 600;
  }
</style>
