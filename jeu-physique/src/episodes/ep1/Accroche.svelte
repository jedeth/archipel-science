<!--
  ÉPISODE 1 — ÉTAPE « ACCROCHE »
  ==============================
  Matrice d'un épisode, étape 1 : « une scène historique datée, qui pose une question ».
  CADRAGE.md : « un message codé, ceiiinosssttuv, publié en 1676 par un savant anglais
  pour cacher une découverte. Le joueur doit la retrouver. »

  Le nom du savant n'est pas donné ici : il arrive à la trouvaille, à la fin de l'épisode
  (« découverte avant le nom »). Les faits sont sourcés dans histoire.js.
-->
<script>
  import { ANAGRAMME } from "./histoire.js";

  // auContinuer : la fonction à appeler quand le joueur veut commencer.
  let { auContinuer } = $props();

  // Les quatorze lettres, une par case. split("") découpe un texte en lettres.
  const lettres = ANAGRAMME.split("");
</script>

<div class="ecran accroche">
  <p class="date">Londres, 1676</p>

  <p>
    À la fin d'un livre consacré à des instruments d'observation, un savant anglais fait
    imprimer quatorze lettres, rangées par ordre alphabétique :
  </p>

  <!-- Les lettres, chacune dans sa case. -->
  <div class="lettres" aria-label={"Les lettres " + lettres.join(", ")}>
    {#each lettres as lettre, numero (numero)}
      <span class="lettre">{lettre}</span>
    {/each}
  </div>

  <p>
    C'est une phrase latine dont il a mélangé les lettres. Il prouve ainsi qu'il a découvert
    quelque chose, sans dire quoi : personne ne peut lui voler son idée, et personne ne
    pourra prétendre l'avoir eue avant lui.
  </p>

  <p class="question">
    Que cache ce message ? Tu vas le retrouver toi-même, avec un ressort, une règle
    et quelques masses.
  </p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Relever le défi</button>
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

  /* Les quatorze cases sur deux rangées de sept. */
  .lettres {
    display: grid;
    grid-template-columns: repeat(7, 1fr);   /* sept colonnes de même largeur */
    gap: 6px;
    margin: 14px 0;
  }

  .lettre {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 44px;
    border: 1px solid var(--trait);
    border-radius: 8px;
    background: var(--carte);
    font-family: Georgia, "Times New Roman", serif;   /* une écriture d'imprimerie ancienne */
    font-size: 24px;
    font-style: italic;
  }

  .question {
    font-weight: 600;
  }
</style>
