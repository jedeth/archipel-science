<!--
  COMPOSANT « FICHE D'ORIGINE »
  =============================
  Le panneau qui monte du bas de l'écran quand le joueur touche une valeur.
  Il répond à la question : « d'où vient ce nombre ? »

    - valeur lue      : sur quel instrument elle a été relevée ;
    - valeur calculée : par quelle opération, à partir de quelles valeurs.
                        Ces valeurs sont elles-mêmes touchables : on remonte ainsi
                        la chaîne jusqu'aux lectures et aux valeurs admises ;
    - valeur admise   : pourquoi on l'accepte sans la mesurer ;
    - valeur comptée  : comptée un par un (des atomes), donc exacte (ligne de l'eau).

  Ce composant est posé une seule fois, dans App.svelte. Il se montre ou se cache
  tout seul selon le contenu de "fiche" (voir src/lib/fiche.svelte.js).
-->
<script>
  import Formule from "./Formule.svelte";
  import ValeurAffichee from "./ValeurAffichee.svelte";
  import { fiche, ouvrirFiche, fermerFiche } from "../lib/fiche.svelte.js";
  import { enLatex, LIBELLES_ORIGINE, genealogie } from "../lib/valeurs.js";

  // Combien de lectures et de valeurs admises se cachent derrière cette valeur ?
  // (Les valeurs calculées intermédiaires ne sont pas comptées.)
  let nombreDeSources = $derived(
    fiche.valeur === null
      ? 0
      : genealogie(fiche.valeur).filter((v) => v.origine !== "calculee").length
  );
</script>

<!-- {#if …} : ce qui suit n'existe dans la page que si la condition est vraie. -->
{#if fiche.valeur !== null}
  <!-- Le voile sombre derrière la fiche. Le toucher ferme la fiche. -->
  <button class="voile" onclick={fermerFiche} aria-label="Fermer la fiche"></button>

  <section class="fiche {fiche.valeur.origine}">
    <p class="origine">{LIBELLES_ORIGINE[fiche.valeur.origine]}</p>

    <div class="grand"><Formule latex={enLatex(fiche.valeur)} /></div>
    <p class="nom">{fiche.valeur.nom}</p>

    <p class="detail">{fiche.valeur.detail}</p>

    {#if fiche.valeur.origine === "calculee"}
      {#if fiche.valeur.operation !== null}
        <div class="operation"><Formule latex={fiche.valeur.operation} bloc /></div>
      {/if}

      <p class="sous-titre">Calculée à partir de :</p>
      <div class="parents">
        <!-- {#each …} répète le bloc pour chaque parent. (parent.id) aide Svelte
             à reconnaître chaque élément de la liste. -->
        {#each fiche.valeur.parents as parent (parent.id)}
          <!-- Toucher un parent remplace le contenu de la fiche par ce parent. -->
          <ValeurAffichee valeur={parent} auToucher={ouvrirFiche} />
        {/each}
      </div>

      <p class="sources">
        En remontant toute la chaîne, cette valeur repose sur {nombreDeSources}
        {nombreDeSources > 1 ? "valeurs lues, comptées ou admises" : "valeur lue, comptée ou admise"}.
      </p>
    {/if}

    <button class="bouton-principal fermer" onclick={fermerFiche}>Fermer</button>
  </section>
{/if}

<style>
  .voile {
    position: fixed;          /* reste en place même si la page défile */
    inset: 0;                 /* occupe tout l'écran */
    border: none;
    background: rgba(20, 24, 32, 0.45);
    z-index: 10;              /* passe au-dessus du reste */
  }

  .fiche {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 11;
    max-height: 80vh;         /* au plus 80 % de la hauteur de l'écran */
    overflow-y: auto;
    padding: 16px 20px 24px 20px;
    border-top: 6px solid var(--trait);
    border-radius: 18px 18px 0 0;
    background: var(--carte);
  }

  .fiche.lue      { border-top-color: var(--lue); }
  .fiche.calculee { border-top-color: var(--calculee); }
  .fiche.admise   { border-top-color: var(--admise); }
  .fiche.comptee  { border-top-color: var(--comptee); }

  .origine {
    margin: 0 0 8px 0;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .lue .origine      { color: var(--lue); }
  .calculee .origine { color: var(--calculee); }
  .admise .origine   { color: var(--admise); }
  .comptee .origine  { color: var(--comptee); }

  .grand {
    font-size: 24px;
  }

  .nom {
    margin: 2px 0 12px 0;
    color: var(--encre-douce);
  }

  .detail {
    margin: 0 0 12px 0;
  }

  .operation {
    margin: 8px 0 12px 0;
    padding: 10px;
    border-radius: 8px;
    background: var(--fond);
    font-size: 18px;
    overflow-x: auto;
  }

  .sous-titre {
    margin: 0 0 6px 0;
    font-weight: 600;
  }

  .parents {
    display: flex;
    flex-wrap: wrap;          /* passe à la ligne s'il n'y a pas la place */
    gap: 8px;
  }

  .sources {
    margin: 12px 0 0 0;
    font-size: 14px;
    color: var(--encre-douce);
  }

  .fermer {
    display: block;
    margin: 18px auto 0 auto;
  }
</style>
