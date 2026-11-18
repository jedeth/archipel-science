<!--
  COMPOSANT « EN-TÊTE »
  =====================
  Le bandeau en haut de chaque épisode : son numéro, son titre, et un bouton pour revenir
  à l'écran d'accueil. Chaque épisode le pose en haut de sa page.

  Utilisation :
    <EnTete numero="Épisode 1" titre="Le message codé" auQuitter={…} />
-->
<script>
  let {
    numero,               // le petit texte au-dessus du titre : « Épisode 1 »
    titre,                // le titre de l'épisode
    auQuitter = null      // la fonction à appeler pour revenir à l'accueil ; null : pas de bouton
  } = $props();
</script>

<header>
  <div class="textes">
    <p class="numero">{numero}</p>
    <h1>{titre}</h1>
  </div>
  {#if auQuitter !== null}
    <button class="accueil" onclick={auQuitter}>Accueil</button>
  {/if}
</header>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;   /* les textes à gauche, le bouton à droite */
    gap: 8px;
    /* env(safe-area-inset-top) : la hauteur de l'encoche ou de la barre d'état du téléphone,
       pour que le titre ne se glisse pas dessous. */
    padding: calc(8px + env(safe-area-inset-top)) 16px 6px 16px;
  }

  .numero {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  h1 {
    margin: 0;
    font-size: 21px;
  }

  /* Le bouton de retour : discret, mais assez haut pour un doigt. */
  .accueil {
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--trait);
    border-radius: 20px;
    background: var(--carte);
    color: var(--action);
    font-size: 13px;
    font-weight: 600;
  }
</style>
