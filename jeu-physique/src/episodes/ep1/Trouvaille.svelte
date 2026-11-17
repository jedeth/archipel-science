<!--
  ÉPISODE 1 — ÉTAPE « TROUVAILLE »
  ================================
  Matrice d'un épisode, étape 9 : « les noms arrivent à la fin ».
  CADRAGE.md : « loi de Hooke, raideur, force de rappel ».

  Jusqu'ici, le joueur a tout fait sans les mots savants : « le nombre k », « la somme des
  deux forces ». Cette étape lui donne les noms de ce qu'il a trouvé lui-même.

  Avec chaque mot vient sa PASTILLE ÉTYMOLOGIQUE (demande de Jérôme : « tout terme
  introduit dans le jeu reçoit sa pastille étymologique, au moment de la trouvaille »).
  Les pastilles sont rangées dans histoire.js, avec leur source.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES, SAVANT } from "./histoire.js";

  // Ce que le composant parent nous donne :
  //   carnet      : on y lit k, la valeur que le joueur a calculée dans la scène 3 ;
  //   auContinuer : la fonction à appeler pour passer à la carte souvenir.
  let { carnet, auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>
  <p class="chapeau">Tu as tout fait sans eux. Les voici.</p>

  <div class="ecran-encadre nom">
    <p class="mot">La loi de Hooke</p>
    <div class="formule"><Formule latex={"F = k \\, x"} bloc /></div>
    <p>
      La force d'un ressort est proportionnelle à son allongement. Elle porte le nom du savant
      anglais au message codé : {SAVANT.nom} ({SAVANT.naissance}-{SAVANT.mort}).
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La raideur</p>
    <p>
      C'est le nombre k. Plus il est grand, plus il faut tirer fort pour allonger le ressort.
    </p>
    <!-- La valeur que le joueur a lui-même calculée. Elle n'existe pas si l'on arrive ici
         sans avoir joué la scène 3 : on ne l'affiche alors pas. -->
    {#if carnet.k !== null}
      <p class="mesure">La raideur de ton ressort : <ValeurAffichee valeur={carnet.k} /></p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La force de rappel</p>
    <div class="formule"><Formule latex={"F = -k \\, x"} bloc /></div>
    <p>
      C'est la somme des forces qui ramène les masses vers leur position de repos, quand x
      est compté depuis cette position. Elle les « rappelle ».
    </p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <!-- <dl> est une liste de définitions : <dt> porte le mot, <dd> son explication. -->
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille">
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
  </dl>
  <p class="source">Étymologies vérifiées dans le Dictionnaire de l'Académie française, 9<sup>e</sup> édition.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Déchiffrer le message codé</button>
  </div>
</div>

<style>
  .trouvaille {
    padding: 4px 12px 24px 12px;
  }

  h2 {
    margin: 8px 0 2px 0;
    font-size: 19px;
  }

  h3 {
    margin: 16px 0 6px 0;
    font-size: 16px;
  }

  .chapeau {
    margin: 0 0 10px 0;
    color: var(--encre-douce);
  }

  .nom {
    margin-bottom: 8px;
  }

  .nom p {
    margin: 0 0 4px 0;
  }

  .mot {
    font-size: 16px;
    font-weight: 700;
  }

  .formule {
    margin: 4px 0;
    font-size: 22px;
  }

  .mesure {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;          /* la valeur passe à la ligne si elle manque de place */
  }

  .pastilles {
    margin: 0;
  }

  /* Une pastille : un liseré de couleur, le mot en gras, son origine dessous. */
  .pastille {
    margin-bottom: 8px;
    padding: 6px 10px;
    border-left: 4px solid var(--admise);
    border-radius: 6px;
    background: var(--carte);
    font-size: 14px;
  }

  dt {
    font-weight: 700;
  }

  dd {
    margin: 2px 0 0 0;
  }

  .source {
    margin: 4px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
  }
</style>
