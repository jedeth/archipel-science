<!--
  ÉPISODE 3a — ÉTAPE « TROUVAILLE »
  =================================
  Matrice d'un épisode, étape 9 : « les noms arrivent à la fin ».
  CADRAGE.md : « "redresser une courbe" ; T² est proportionnel à m. »

  Le joueur emporte ici le tableau de ses mesures (PARCOURS-OSCILLATEUR.md : « ce qu'il
  emporte : le tableau T(m) »). L'application ne garde rien en mémoire d'un épisode à
  l'autre : le tableau est donc simplement montré.

  Le mot nouveau de l'épisode, « inertie », reçoit sa PASTILLE ÉTYMOLOGIQUE. Elle est
  rangée dans histoire.js, avec sa source.
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";
  import { RAIDEUR_SOUPLE, RAIDEUR_RAIDE, mesuresDuRessort } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   carnet      : on y lit les mesures de la scène 2 ;
  //   auContinuer : la fonction à appeler pour passer à la porte.
  let { carnet, auContinuer } = $props();

  // Les mesures de chaque ressort, de la masse la plus légère à la plus lourde.
  let souples = $derived(mesuresDuRessort(carnet.mesures, RAIDEUR_SOUPLE));
  let raides = $derived(mesuresDuRessort(carnet.mesures, RAIDEUR_RAIDE));
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>
  <p class="chapeau">Tu as tout fait sans eux. Les voici.</p>

  <div class="ecran-encadre nom">
    <p class="mot">Redresser une courbe</p>
    <p>
      Des points sur une courbe se lisent mal. Tu as cherché quel calcul les aligne sur une
      droite : ni la racine carrée, ni l'inverse, mais le carré. C'est un geste de
      physicien, et il resservira.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le carré de la période est proportionnel à la masse</p>
    <p>
      Masse double, T² double. Masse quadruple, T² quadruple : la période T, elle, ne fait
      que doubler.
    </p>
    <!-- Le tableau que le joueur a lui-même rempli, sur le ressort souple. -->
    {#if souples.length > 0}
      <table class="ecran-carnet tableau">
        <thead>
          <tr><th>masse</th><th>période T</th><th>T²</th></tr>
        </thead>
        <tbody>
          {#each souples as m (m.periode.id)}
            <tr>
              <td><ValeurAffichee valeur={m.masse} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.periode} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.carre} avecSymbole={false} /></td>
            </tr>
          {/each}
        </tbody>
      </table>
      <p class="note">Ton tableau, avec le ressort souple. Garde-le en tête : il resservira.</p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La raideur compte aussi</p>
    <p>
      Avec un ressort quatre fois plus raide, T² est quatre fois plus petit, et la période
      deux fois plus courte. Plus le ressort est raide, plus il ramène fort.
    </p>
    {#if souples.length > 0 && raides.length > 0}
      <p class="mesure">
        Avec 100 g :
        <ValeurAffichee valeur={souples[souples.length - 1].periode} avecSymbole={false} />
        puis
        <ValeurAffichee valeur={raides[raides.length - 1].periode} avecSymbole={false} />
      </p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'inertie</p>
    <p>
      Plus un objet a de masse, plus il est difficile de changer sa vitesse : il faut plus
      de force, ou plus de temps. C'est son inertie. C'est elle qui allonge la période
      quand la masse grandit.
    </p>
    <Formule latex={"F = m\\,a"} bloc />
    <p>
      La force, la masse et l'accélération vont ensemble. Tu l'as constaté ; ce n'est pas
      encore démontré.
    </p>
  </div>

  <div class="ecran-encadre nom oreille">
    <p class="mot">À écouter chez toi</p>
    <p>
      Reprends la règle qui dépasse de la table. Avec une gomme fixée au bout, elle vibre
      plus lentement et le son est plus grave : plus de masse, période plus longue.
      Fais-la moins dépasser : elle devient plus raide, et le son monte.
    </p>
  </div>

  <h3>D'où vient ce mot ?</h3>
  <!-- <dl> est une liste de définitions : <dt> porte le mot, <dd> son explication. -->
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille">
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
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

  .tableau {
    margin-top: 6px;
  }

  /* Dans le tableau, les étiquettes de valeur sont resserrées.
     :global(…) vise un élément dessiné par un AUTRE composant (ValeurAffichee). */
  .tableau :global(.valeur) {
    min-height: 36px;
    padding: 2px 5px;
    border-left-width: 4px;
    font-size: 13px;
  }

  .nom .note {
    margin: 4px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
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
