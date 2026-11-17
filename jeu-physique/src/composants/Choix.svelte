<!--
  COMPOSANT « CHOIX »
  ===================
  Une question à choix : quelques boutons, dont un seul peut être choisi.
  Il sert à toutes les questions de l'épisode à partir de la scène 3.

  Ce composant ne sait pas quelle réponse est la bonne : il montre les boutons, colore
  celui qui est choisi, et prévient son parent.

  Utilisation :
    <Choix reponses={[{ id: "a", texte: "Plus longue" }, { id: "b", texte: "Plus courte" }]}
           choisie={reponse} auChoisir={(r) => { reponse = r; }} />
-->
<script>
  let {
    reponses,              // la liste des réponses : [{ id: "a", texte: "…" }, …]
    choisie = null,        // la réponse choisie (un des objets de la liste), ou null
    enColonne = false,     // true : les boutons sont empilés (pour des réponses longues)
    bloque = false,        // true : on ne peut plus changer de réponse
    auChoisir = () => {}   // appelée avec la réponse touchée
  } = $props();
</script>

<div class="choix" class:en-colonne={enColonne}>
  {#each reponses as reponse (reponse.id)}
    <!-- aria-pressed dit à un lecteur d'écran quel bouton est enfoncé. -->
    <button class="bouton-secondaire reponse"
            class:choisie={choisie !== null && choisie.id === reponse.id}
            aria-pressed={choisie !== null && choisie.id === reponse.id}
            disabled={bloque}
            onclick={() => auChoisir(reponse)}>
      {reponse.texte}
    </button>
  {/each}
</div>

<style>
  /* Les boutons côte à côte, sur une seule ligne, à parts égales. */
  .choix {
    display: flex;
    gap: 8px;
    align-self: stretch;      /* le bloc prend toute la largeur disponible */
    width: 100%;
  }

  .reponse {
    flex: 1;
    padding: 6px 6px;
    font-size: 14px;
  }

  /* Variante : les boutons empilés, chacun sur toute la largeur. */
  .choix.en-colonne {
    flex-direction: column;
  }

  .choix.en-colonne .reponse {
    flex: none;
    padding: 6px 14px;
    font-size: 15px;
  }

  /* La réponse choisie est remplie de la couleur d'action. */
  .reponse.choisie {
    background: var(--action);
    color: #ffffff;
  }

  /* Un bouton bloqué qui n'est pas la réponse choisie s'efface un peu. */
  .reponse:disabled:not(.choisie) {
    opacity: 0.45;
  }
</style>
