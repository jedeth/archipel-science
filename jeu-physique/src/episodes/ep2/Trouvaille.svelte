<!--
  ÉPISODE 2 — ÉTAPE « TROUVAILLE »
  ================================
  Matrice d'un épisode, étape 9 : « les noms arrivent à la fin ».
  CADRAGE.md : « période, amplitude, isochronisme. Accroche sonore : une corde pincée fort
  ou doucement donne la même note. »

  Jusqu'ici, le joueur a tout fait sans les mots savants : « un aller-retour », « l'écart
  au lâcher », « mettre toujours le même temps ». Cette étape lui donne les noms de ce
  qu'il a trouvé lui-même, et celui de l'étudiant de Pise.

  Avec chaque mot vient sa PASTILLE ÉTYMOLOGIQUE (demande de Jérôme). Les pastilles sont
  rangées dans histoire.js, avec leur source.
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES, SAVANT } from "./histoire.js";

  // Ce que le composant parent nous donne :
  //   carnet      : on y lit les mesures de la scène 2 ;
  //   auContinuer : la fonction à appeler pour passer à la carte souvenir.
  let { carnet, auContinuer } = $props();

  // La première mesure du joueur, si l'on est arrivé ici en ayant joué la scène 2.
  let mesure = $derived(carnet.mesures.length > 0 ? carnet.mesures[0] : null);
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>
  <p class="chapeau">Tu as tout fait sans eux. Les voici.</p>

  <div class="ecran-encadre nom">
    <p class="mot">Une oscillation</p>
    <p>
      C'est un aller-retour de la masse autour de sa position de repos. Elle oscille : elle
      va, revient, et recommence.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La période</p>
    <p>
      C'est la durée d'une oscillation, celle que tu obtenais en divisant par dix. On la
      note T, et elle se compte en secondes.
    </p>
    <!-- La valeur que le joueur a lui-même calculée. -->
    {#if mesure !== null}
      <p class="mesure">La période de ton ressort : <ValeurAffichee valeur={mesure.periode} avecSymbole={false} /></p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'amplitude</p>
    <p>
      C'est l'écart le plus grand entre la masse et sa position de repos : ici, l'écart
      qu'elle avait quand tu l'as lâchée.
    </p>
    {#if mesure !== null}
      <p class="mesure">L'amplitude de ta première mesure : <ValeurAffichee valeur={mesure.amplitude} avecSymbole={false} /></p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'isochronisme</p>
    <p>
      C'est ce que tu as mesuré : la période ne dépend pas de l'amplitude. Les oscillations
      du ressort sont isochrones. Celles du pendule ne le sont que pour de petits angles.
    </p>
    <p>
      L'étudiant de Pise s'appelait {SAVANT.nom} ({SAVANT.naissance}-{SAVANT.mort}).
    </p>
  </div>

  <div class="ecran-encadre nom oreille">
    <p class="mot">À écouter chez toi</p>
    <p>
      Pince une corde de guitare très doucement, puis fort. Le son est plus ou moins fort,
      mais c'est la même note : la corde vibre plus ou moins loin, jamais plus ou moins
      vite. Tu entends l'isochronisme.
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
  <p class="source">Étymologies vérifiées dans le Trésor de la langue française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Retourner à Pise</button>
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

  /* L'encadré « à écouter » se distingue par un liseré : c'est une expérience à refaire. */
  .oreille {
    border-left: 5px solid var(--action);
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
