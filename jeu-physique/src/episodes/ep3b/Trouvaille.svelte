<!--
  ÉPISODE 3b — ÉTAPE « TROUVAILLE »
  =================================
  Matrice d'un épisode, étape 9 : « les noms arrivent à la fin ».
  CADRAGE.md : « formule de la période, inertie, analyse dimensionnelle ».

  Le point fragile du cadrage est redit ici en clair : « l'analyse dimensionnelle ne
  démontre pas (elle suppose que seules m et k comptent et laisse la constante inconnue),
  il faut le dire au joueur ».

  Les mots nouveaux reçoivent leur PASTILLE ÉTYMOLOGIQUE (histoire.js).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES, LETTRE_PI } from "./histoire.js";

  let { carnet, auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>
  <p class="chapeau">Tu as tout fait sans eux. Les voici.</p>

  <div class="ecran-encadre nom">
    <p class="mot">La formule de la période</p>
    <Formule latex={"T = 2\\pi \\, \\sqrt{\\dfrac{m}{k}}"} bloc />
    <p>
      Elle prévoit la durée d'un aller-retour avec la masse et la raideur, sans
      chronomètre. Retournée, elle pèse une masse avec un chronomètre, sans balance :
    </p>
    <Formule latex={"m = \\left(\\dfrac{T}{2\\pi}\\right)^{2} k"} bloc />
    {#if carnet.masseDeLAstronaute}
      <p class="note">
        C'est ainsi que tu as trouvé
        <ValeurAffichee valeur={carnet.masseDeLAstronaute} avecSymbole={false} /> pour l'astronaute.
      </p>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'analyse dimensionnelle</p>
    <p>
      Regarder de quoi une grandeur est faite (des kilogrammes, des mètres, des secondes)
      pour deviner comment l'assembler. C'est elle qui t'a donné la racine de m sur k.
    </p>
    <p class="limite">
      Mais elle ne démontre rien. Elle a supposé que seules la masse et la raideur
      comptaient, et elle n'a pas vu le 2π : un nombre sans unité lui est invisible. Il a
      fallu les mesures pour le trouver. Pour comprendre d'où il vient, il faudra un
      autre chemin.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La masse inerte</p>
    <p>
      La chaise de Skylab ne pèse rien : elle mesure la résistance au mouvement, l'inertie
      de l'épisode 3a. Sur Terre, une balance mesure le poids, la force avec laquelle la
      Terre attire. Les deux donnent le même nombre de kilogrammes : c'est une coïncidence
      si profonde qu'Einstein en a fait le point de départ d'une théorie.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le nombre π</p>
    <p>{LETTRE_PI.texte}</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille" class:histoire={pastille.type === 2}>
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Dictionnaire de l'Académie française et le Trésor de la langue française.</p>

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
    margin-bottom: 10px;
  }

  .nom p {
    margin: 0 0 6px 0;
  }

  .mot {
    font-weight: 700;
    font-size: 16px;
  }

  .note {
    font-size: 13px;
    color: var(--encre-douce);
  }

  .limite {
    padding-left: 8px;
    border-left: 3px solid var(--admise);
  }

  .pastilles {
    margin: 0;
  }

  .pastille {
    margin-bottom: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  /* Une pastille « d'histoire » : le mot garde la trace d'un autre sens. */
  .pastille.histoire {
    border-left: 4px solid var(--admise);
  }

  .pastille dt {
    font-weight: 700;
  }

  .pastille dd {
    margin: 2px 0 0 0;
    font-size: 14px;
  }

  .source {
    font-size: 12px;
    color: var(--encre-douce);
  }
</style>
