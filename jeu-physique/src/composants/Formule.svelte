<!--
  COMPOSANT « FORMULE »
  =====================
  Dessine une formule mathématique avec KaTeX.

  COMMENT LIRE UN FICHIER .svelte
  Un composant est un morceau d'écran réutilisable. Son fichier a trois parties :
    <script>  le JavaScript : les données du composant et ce qu'il sait faire ;
    le HTML   ce qui s'affiche, avec des accolades { } pour y glisser des données ;
    <style>   l'apparence, qui ne s'applique qu'à ce composant.

  Utilisation, depuis un autre composant :
    <Formule latex="F = k\,x" />

  FORMULE TOUCHABLE (scène 3). Si le LaTeX contient des étiquettes \htmlData{noeud=3}{x}
  (voir src/lib/arbre.js), KaTeX entoure la lettre d'une balise portant data-noeud="3".
  En donnant une fonction "auToucher", on est prévenu du numéro touché :
    <Formule latex={…} auToucher={(numero) => …} />
-->
<script>
  import katex from "katex";

  // $props() rend les réglages que le composant parent nous a donnés.
  //   latex : la formule, écrite en LaTeX ;
  //   bloc  : true pour une formule centrée sur sa propre ligne, false pour une formule
  //           glissée dans une phrase. Le "= false" est la valeur par défaut.
  //   auToucher : (facultatif) la fonction à appeler quand le joueur touche une lettre
  //               étiquetée. Elle reçoit le numéro du nœud touché.
  let { latex, bloc = false, auToucher = null } = $props();

  // Le joueur touche la formule : a-t-il touché une lettre étiquetée ?
  function toucher(evenement) {
    if (auToucher === null) { return; }
    // closest remonte de l'endroit touché vers ses parents, jusqu'à trouver une balise
    // qui porte l'attribut data-noeud. Il rend null s'il n'y en a pas.
    const cible = evenement.target.closest("[data-noeud]");
    if (cible !== null) {
      // dataset.noeud est le texte de l'attribut ("3") ; Number le change en nombre (3).
      auToucher(Number(cible.dataset.noeud));
    }
  }

  // $derived : une valeur calculée à partir d'autres. Svelte la recalcule tout seul
  // chaque fois que "latex" ou "bloc" change.
  // renderToString demande à KaTeX le code HTML qui dessine la formule.
  let html = $derived(
    katex.renderToString(latex, {
      displayMode: bloc,
      trust: true,          // autorise les commandes \htmlData, utiles pour les symboles touchables
      strict: false,        // accepte ces commandes, qui ne font pas partie du LaTeX standard
      throwOnError: false   // en cas d'erreur, affiche le texte en rouge au lieu de tout arrêter
    })
  );
</script>

<!-- {@html …} insère du code HTML tel quel. On ne l'utilise que pour du HTML fabriqué
     par KaTeX à partir de NOS formules, jamais pour un texte venu de l'extérieur. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<span class="formule" class:bloc class:touchable={auToucher !== null} onclick={toucher}>{@html html}</span>

<style>
  .formule {
    display: inline-block;
  }

  /* class:bloc ajoute la classe "bloc" quand la variable bloc vaut true. */
  .formule.bloc {
    display: block;
    text-align: center;
  }

  /* Les lettres touchables. :global(…) est nécessaire parce que ces balises sont fabriquées
     par KaTeX, pas écrites dans ce fichier. La marge intérieure (padding) agrandit la zone
     sensible : une lettre seule serait trop petite pour un doigt. */
  .formule.touchable :global([data-noeud]) {
    padding: 6px 12px;
    border-radius: 10px;
    /* Un fond à moitié transparent (le dernier nombre, 0.13, règle l'opacité) :
       le trait de fraction, qui passe derrière, reste visible. */
    background: rgba(29, 95, 191, 0.13);
    cursor: pointer;
  }

  /* Le doigt traverse la mise en page de KaTeX et n'est reçu que par les lettres
     étiquetées (épisode 3b, 19 novembre 2026). Sans cela, sous une racine ou dans une
     fraction, un étage invisible de la mise en page (les « vlist » de KaTeX) passe
     par-dessus la lettre : la toucher en son centre ne désignait rien.
     pointer-events: none rend un élément transparent au toucher ; ses descendants
     marqués « auto » redeviennent touchables, et le toucher remonte quand même jusqu'à
     la balise .formule, qui l'écoute. */
  .formule.touchable :global(.katex) {
    pointer-events: none;
  }

  .formule.touchable :global([data-noeud]) {
    pointer-events: auto;
  }

  /* La lettre choisie par le joueur : fond de la couleur d'action, écriture blanche. */
  .formule.touchable :global([data-noeud]:has(.choisi)) {
    background: var(--action);
    color: #ffffff;
  }
</style>
