<!--
  L'ÉTABLI DES MODÈLES : LE CADRE
  ===============================
  Le haut de chaque écran de l'établi : la mention « en relecture », le bouton de retour, le titre
  commun et la phrase d'entrée. Ce qu'on pose dedans s'affiche dessous.

      <Cadre titre="L'établi des modèles" entree="Le canon sur la montagne. …" mention="en relecture"
             retour="Accueil" auRetour={…}> … </Cadre>

  C'EST AUSSI ICI QUE SONT LES RÉGLAGES D'APPARENCE COMMUNS aux pièces de l'établi (les cartes
  blanches, les petits textes, les boutons à choix), écrits une fois sous la classe « etabli ».
  Les couleurs sont celles du jeu (app.css). Quatre manquaient, pour le dessin :
    le fantôme  : celle des valeurs admises du jeu (brun orangé), presque celle de la page ;
    la mesure   : celle des valeurs lues sur un instrument (vert) ;
    la terre et le ciel de la scène : repris de la page, le jeu n'en a pas.
-->
<script>
  let {
    titre,            // le titre commun : « L'établi des modèles »
    entree = null,    // la phrase d'entrée de l'établi, ou rien sur le sommaire
    mention,          // « en relecture »
    retour,           // le mot du bouton de retour
    auRetour,         // la fonction à appeler quand on le touche
    children,
  } = $props();
</script>

<main class="etabli">
  <header>
    <div class="haut">
      <p class="mention">{mention}</p>
      <button type="button" class="retour" onclick={auRetour}>{retour}</button>
    </div>
    <h1>{titre}</h1>
    {#if entree}<p class="entree">{entree}</p>{/if}
  </header>
  {@render children()}
</main>

<style>
  .etabli {
    --fantome: var(--admise);
    --mesure: var(--lue);
    --terre: #dde7d3;
    --ciel: #fbfaf6;
    max-width: 640px;
    margin: 0 auto;
    /* En bas, de la place pour que la dernière carte passe au-dessus de « Commenter l'écran ». */
    padding: calc(8px + env(safe-area-inset-top)) 16px 96px;
    font-size: 1.0625rem;
    line-height: 1.5;
  }
  .haut { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .mention {
    margin: 0;
    padding: 1px 10px;
    border: 1px solid var(--trait);
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }
  /* Le bouton de retour : celui des en-têtes du jeu, à la hauteur d'un doigt. */
  .retour {
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--trait);
    border-radius: 22px;
    background: var(--carte);
    color: var(--action);
    font-size: 0.875rem;
    font-weight: 600;
  }
  h1 { margin: 8px 0 2px; font-size: 1.45rem; line-height: 1.2; }
  .entree { margin: 6px 0; }

  /* ---- Ce que les pièces de l'établi partagent ---- */
  .etabli :global(p) { margin: 6px 0; }
  .etabli :global(.petit) { font-size: 0.875rem; color: var(--encre-douce); }
  .etabli :global(.gras) { font-weight: 600; }
  .etabli :global(.piste) { border-left: 4px solid var(--action); padding: 6px 10px; margin-top: 10px; background: var(--fond); border-radius: 0 8px 8px 0; }
  .etabli :global(.reglage) { margin-top: 12px; }
  .etabli :global(.reglage .nom) { font-weight: 600; display: block; margin-bottom: 6px; }
  .etabli :global(.grille) { display: grid; gap: 8px; }
  .etabli :global(.grille.c2) { grid-template-columns: 1fr 1fr; }
  .etabli :global(.grille.c3) { grid-template-columns: repeat(3, 1fr); }
  .etabli :global(.grille.c4) { grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .etabli :global(.grille.c6) { grid-template-columns: repeat(6, 1fr); gap: 6px; }
  /* Un bouton à choix : assez haut pour un doigt ; enfoncé, il prend la couleur d'action. */
  .etabli :global(.choix) {
    min-height: 44px;
    padding: 8px 10px;
    border: 2px solid var(--trait);
    border-radius: 12px;
    background: var(--carte);
    line-height: 1.25;
    cursor: pointer;
  }
  .etabli :global(.grille.c6 .choix) { padding: 8px 0; }
  .etabli :global(.choix[aria-pressed="true"]) { background: var(--action); border-color: var(--action); color: #ffffff; font-weight: 600; }
  .etabli :global(.choix:disabled) { opacity: 0.45; cursor: default; }
  .etabli :global(button:focus-visible), .etabli :global(input:focus-visible) { outline: 3px solid var(--action); outline-offset: 2px; }
  .etabli :global(.lancer) { display: grid; gap: 8px; margin-top: 12px; }
  .etabli :global(.lancer.c2) { grid-template-columns: 1.4fr 1fr; }
  .etabli :global(.lancer .large) { grid-column: 1 / -1; }
  .etabli :global(.lancer button) { width: 100%; padding: 0 10px; }
  .etabli :global(.formule-encadree) { margin: 10px 0 0; padding: 10px 12px; border-left: 4px solid var(--action); background: var(--fond); border-radius: 0 8px 8px 0; overflow-x: auto; overflow-y: hidden; }
  .etabli :global(.formule-encadree .katex-display) { margin: 0; }
</style>
