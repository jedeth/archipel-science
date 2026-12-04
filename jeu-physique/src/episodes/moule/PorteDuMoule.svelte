<!--
  LE MOULE — ÉCRAN « LA PORTE »
  =============================
  Le dernier écran d'une étape. Il ne récapitule pas : il ouvre la suite, en posant la
  question de l'étape d'après (la même accroche que celle qui ouvrira cette étape).

  L'ÉTAPE D'APRÈS est la prochaine étape DU PRIMAIRE de l'île. Sur certaines îles elle n'est
  pas la voisine : sur « Pousser, tirer », après l'étape 1 vient l'étape 7.

  QUAND IL N'Y EN A PLUS, la suite se joue au collège : les autres étapes de l'île sont
  dessinées sur la carte, pas encore jouables. On le dit, avec leurs titres.

  Utilisation :
    <PorteDuMoule nom="zero1" {etapes} auRecommencer={…} auQuitter={…} auOuvrir={…} />
-->
<script>
  import { carteDeLEtape, etapesDeLIle, ILE } from "../../ocean/ocean.js";
  import { suivanteDuPrimaire } from "./moule.js";

  let {
    nom,                  // le nom de l'étape qui s'achève : « zero1 »
    etapes,               // les fiches de l'île : nom de l'étape -> fiche
    auRecommencer,        // la fonction appelée par « Rejouer l'étape »
    auQuitter = null,     // la fonction appelée par « Retour à l'accueil »
    auOuvrir = null       // la fonction qui ouvre une autre étape, par son nom
  } = $props();

  let carte = $derived(carteDeLEtape(nom));
  let suivante = $derived(suivanteDuPrimaire(nom));
  let accroche = $derived(suivante === null ? [] : etapes[suivante.etape]?.accroche ?? []);

  // Les étapes de l'île qui ne se jouent pas encore.
  let aVenir = $derived(etapesDeLIle(carte.ile).filter((etape) => !etape.construite));
</script>

<div class="ecran">
  {#if suivante !== null}
    <h2>Une porte s'ouvre</h2>
    <div class="ecran-encadre">
      <p class="vers">Étape {suivante.numero} · {suivante.titre}</p>
      {#each accroche as phrase (phrase)}
        <p>{phrase}</p>
      {/each}
    </div>
  {:else}
    <h2>Tu as fait le tour de l'île</h2>
    <div class="ecran-encadre">
      <p>Tu as gagné toutes les cartes de l'île « {ILE[carte.ile].nom} » qui se jouent dès l'école.</p>
      {#if aVenir.length > 0}
        <p>L'île continue au collège. {aVenir.length > 1 ? "Ces étapes sont" : "Cette étape est"} encore en construction :</p>
        <ul>
          {#each aVenir as etape (etape.nom)}
            <li>{etape.titre}</li>
          {/each}
        </ul>
      {/if}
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
