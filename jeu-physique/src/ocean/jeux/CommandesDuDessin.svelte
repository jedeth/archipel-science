<!--
  LES BOUTONS ET LA PHRASE D'UN DESSIN QUI SE JOUE (31 décembre 2026)
  ===================================================================
      <CommandesDuDessin {partie} boutons={boutonsDuDessin(contenu)} />

  Sous la brique ouverte en grand. Les boutons sont ceux que le dessin dessine (<g data-choix>), avec
  LEURS mots : ici ce sont de vrais boutons, de 44 px au moins, pour le doigt comme pour le clavier.
  Une touche « tenue » (Marche, Arrêt) vaut tant qu'on appuie : au doigt, ou avec Entrée ou Espace.
  La phrase dit ce qui vient de changer ; un lecteur d'écran l'annonce.
-->
<script>
  let { partie, boutons = [] } = $props();

  let vue = $derived(partie.vue);
  // Le mot d'un bouton qui change en jouant (« faire tourner », puis « arrêter »).
  let mot = $derived(vue.poses.find(([selecteur]) => selecteur === "[data-mot]")?.[1].texte ?? null);
  // Une rangée par groupe (l'œil, puis le verre) ; un dessin sans groupe n'en a qu'une.
  let rangees = $derived([...new Set(boutons.map((b) => b.groupe))].map((groupe) => boutons.filter((b) => b.groupe === groupe)));
  let touches = $derived(partie.jeu.touches ?? []);
  // Une ligne ne commence pas par « : » : l'espace d'avant ne se coupe pas.
  let phrase = $derived(vue.phrase.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"));

  function tenirAuClavier(evenement, cle) {
    if (evenement.key !== "Enter" && evenement.key !== " ") return;
    evenement.preventDefault();
    if (!evenement.repeat) partie.appuyer("clavier-" + cle, cle);
  }
  function lacherAuClavier(evenement, cle) {
    if (evenement.key === "Enter" || evenement.key === " ") { evenement.preventDefault(); partie.lacher("clavier-" + cle); }
  }
</script>

<div class="commandes-du-dessin" role="group" aria-label={partie.titre} data-commandes-du-dessin={partie.notion}>
  {#each rangees as rangee, n (n)}
    <div class="rangee">
      {#each rangee as bouton (bouton.choix)}
        <button type="button" data-choix-du-dessin={bouton.choix} aria-pressed={bouton.choix in vue.presses ? vue.presses[bouton.choix] : undefined} onclick={() => partie.faire(bouton.choix)}>{bouton.aUnMot && mot !== null ? mot : bouton.texte}</button>
      {/each}
    </div>
  {/each}
  {#if touches.length > 0}
    <div class="rangee">
      {#each touches as touche (touche.cle)}
        {#if touche.bascule}
          <button type="button" role="switch" data-choix-du-dessin={touche.cle} aria-checked={vue.presses[touche.cle] === true} onclick={() => partie.faire(touche.cle)}>{touche.nom}</button>
        {:else}
          <button
            type="button"
            class="tenue"
            data-choix-du-dessin={touche.cle}
            onpointerdown={(evenement) => { evenement.currentTarget.setPointerCapture(evenement.pointerId); partie.appuyer("bouton-" + evenement.pointerId, touche.cle); }}
            onpointerup={(evenement) => partie.lacher("bouton-" + evenement.pointerId)}
            onpointercancel={(evenement) => partie.lacher("bouton-" + evenement.pointerId)}
            onlostpointercapture={(evenement) => partie.lacher("bouton-" + evenement.pointerId)}
            onkeydown={(evenement) => tenirAuClavier(evenement, touche.cle)}
            onkeyup={(evenement) => lacherAuClavier(evenement, touche.cle)}
            onblur={() => partie.lacher("clavier-" + touche.cle)}
            oncontextmenu={(evenement) => evenement.preventDefault()}
          >{touche.nom}</button>
        {/if}
      {/each}
    </div>
  {/if}
  <p class="phrase" aria-live="polite" data-phrase-du-dessin>{phrase}</p>
</div>

<style>
  .commandes-du-dessin { display: grid; gap: 8px; margin-top: 12px; }
  .rangee { display: flex; flex-wrap: wrap; gap: 8px; }
  button {
    flex: 1 1 auto;
    min-height: 44px;
    min-width: 44px;
    padding: 6px 14px;
    border: 2px solid #141210;
    border-radius: 12px;
    background: #fffaf0;
    color: #141210;
    font: 700 16px/1.2 "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    cursor: pointer;
    touch-action: manipulation;
  }
  button.tenue { touch-action: none; user-select: none; -webkit-user-select: none; }
  button[aria-pressed="true"], button[aria-checked="true"], button.tenue:active { background: #f2b705; }
  button:focus-visible { outline: 3px solid var(--action, #1d5fbf); outline-offset: 2px; }
  .phrase { margin: 0; min-height: 2.7em; font: 500 16px/1.35 "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif; color: var(--encre, #141210); }
  /* Sur le papier, un dessin ne se joue pas. */
  @media print { .commandes-du-dessin { display: none; } }
</style>
