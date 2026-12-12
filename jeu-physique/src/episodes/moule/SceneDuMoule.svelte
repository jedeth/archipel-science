<!--
  LE MOULE — ÉCRAN « LA SCÈNE »
  =============================
  Le premier écran d'une étape. Il suit toujours le même ordre :

    1. l'accroche : une situation de tous les jours, et une question ;
    2. le pari    : le joueur choisit une réponse AVANT de voir. On ne lui dit pas encore
                    s'il a raison ;
    3. les gestes : un à trois boutons. Chaque bouton fait un geste (« Verser l'eau »,
                    « Compter les carreaux ») et montre ce qui se passe ;
    4. la relecture : on revient au pari, et on dit ce qu'il valait.

  POURQUOI PARIER D'ABORD ? Parce qu'on regarde mieux une expérience quand on a misé sur
  son résultat. Un pari perdu n'est pas une faute : c'est une surprise, et on s'en souvient.

  Utilisation :
    <SceneDuMoule {etape} accent="#e08a1a" auContinuer={…} />
-->
<script>
  import { tick } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Figure from "./Figure.svelte";

  let {
    etape,           // la fiche de l'étape (voir MOULE.md)
    accent,          // la couleur de l'île
    auContinuer      // la fonction appelée par le bouton « À toi »
  } = $props();

  let pari = $state(null);      // l'id de la réponse choisie, ou null
  let faits = $state(0);        // combien de gestes sont faits
  let dernierBloc = $state();   // le dernier bloc affiché, pour le faire venir à l'écran

  let gestesFinis = $derived(faits === etape.gestes.length);

  // Fait le geste suivant, puis amène ce qu'il montre sous les yeux du joueur.
  async function faireLeGeste() {
    faits += 1;
    await tick();                 // on attend que la page soit redessinée
    dernierBloc?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each etape.accroche as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  <Figure figure={etape.figure} {accent} />

  <div class="ecran-panneau">
    <p class="titre">Ton pari</p>
    <Choix reponses={etape.pari.reponses} choisie={pari === null ? null : { id: pari }} bloque={pari !== null}
           enColonne auChoisir={(reponse) => { pari = reponse.id; }} />

    {#if pari !== null}
      <p class="ecran-note" role="status">Pari noté. Maintenant, on regarde.</p>

      {#each etape.gestes.slice(0, faits) as geste, rang (rang)}
        <div class="geste" bind:this={dernierBloc}>
          <Figure figure={geste.figure} {accent} />
          <p class="ecran-encadre">{geste.texte}</p>
        </div>
      {/each}

      {#if !gestesFinis}
        <button class="bouton-principal" onclick={faireLeGeste}>{etape.gestes[faits].bouton}</button>
      {:else}
        <div class="retour" bind:this={dernierBloc}>
          <p class="titre">Et ton pari ?</p>
          <p class="ecran-encadre relecture" class:gagne={pari === etape.pari.bonne} role="status">{etape.pari.relectures[pari]}</p>
          {#if etape.aRefaire}
            <p class="ecran-note"><strong>À refaire chez toi.</strong> {etape.aRefaire}</p>
          {/if}
        </div>
        <button class="bouton-principal" onclick={auContinuer}>À toi</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .ecran-consigne p { margin: 0 0 6px 0; line-height: 1.45; }
  .ecran-consigne p:last-child { margin-bottom: 0; font-weight: 700; }

  .titre {
    margin: 4px 2px 0 2px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  .geste, .retour { display: flex; flex-direction: column; gap: 8px; align-self: stretch; }
  .geste p, .retour p { margin: 0; line-height: 1.45; }

  .relecture { border-left: 5px solid var(--admise); }
  .relecture.gagne { border-left-color: #2e7d32; }
</style>
