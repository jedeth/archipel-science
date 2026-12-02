<!--
  ÎLE « LES PARTS DU GÂTEAU » — ÉCRAN « LA PORTE »
  ================================================
  Le dernier écran d'une étape. Il ne récapitule pas : il ouvre la suite, en posant la
  question de l'étape d'après (la même accroche que celle qui ouvrira cette étape).

  APRÈS L'ÉTAPE 5, la suite se joue au collège : les étapes 6 à 8 sont dessinées sur la
  carte, pas encore jouables. On le dit, avec leurs titres.

  Utilisation :
    <Porte nom="parts1" auRecommencer={…} auQuitter={…} auOuvrir={…} />
-->
<script>
  import { carteDeLEtape } from "../../ocean/ocean.js";
  import { LIGNES_DES_NOMBRES } from "../../carte/lignes-des-nombres.js";
  import { ACCROCHES } from "./donnees.js";

  let {
    nom,                  // le nom de l'étape qui s'achève : « parts1 »
    auRecommencer,        // la fonction appelée par « Rejouer l'étape »
    auQuitter = null,     // la fonction appelée par « Retour à l'accueil »
    auOuvrir = null       // la fonction qui ouvre une autre étape, par son nom
  } = $props();

  let carte = $derived(carteDeLEtape(nom));
  // L'étape d'après, si elle est du primaire : « parts2 » après « parts1 ».
  let suivante = $derived(carteDeLEtape("parts" + (carte.numero + 1)));

  // Les étapes du collège : celles de l'île qui n'ont pas de carte du primaire.
  const ILE = LIGNES_DES_NOMBRES.find((ligne) => ligne.cle === "parts");
  const AU_COLLEGE = ILE.episodes.filter((episode) => carteDeLEtape(episode.id) === null);
</script>

<div class="ecran">
  {#if suivante !== null}
    <h2>Une porte s'ouvre</h2>
    <div class="ecran-encadre">
      <p class="vers">Étape {suivante.numero} · {suivante.titre}</p>
      {#each ACCROCHES[suivante.etape] as phrase (phrase)}
        <p>{phrase}</p>
      {/each}
    </div>
  {:else}
    <h2>La suite se joue au collège</h2>
    <div class="ecran-encadre">
      <p>Tu sais nommer une part, reconnaître deux fractions égales, les comparer, les placer sur une droite, et prendre une fraction d'un nombre.</p>
      <p>L'île continue. Trois étapes sont encore en construction :</p>
      <ul>
        {#each AU_COLLEGE as episode (episode.id)}
          <li>{episode.titre}</li>
        {/each}
      </ul>
    </div>
  {/if}

  <div class="ecran-panneau">
    <p class="fin">Fin de l'étape {carte.numero}.</p>
    {#if suivante !== null && auOuvrir !== null}
      <button class="bouton-principal" onclick={() => auOuvrir(suivante.etape)}>Étape suivante</button>
      <button class="bouton-secondaire" onclick={auQuitter}>Retour à l'accueil</button>
    {:else}
      <button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>
    {/if}
    <button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'étape</button>
  </div>
</div>

<style>
  h2 { margin: 6px 2px 10px 2px; font-size: 20px; }
  .ecran-encadre p { margin: 0 0 8px 0; line-height: 1.45; }
  .ecran-encadre p:last-child { margin-bottom: 0; }
  .ecran-encadre ul { margin: 0; padding-left: 20px; }
  .vers { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--encre-douce); }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
