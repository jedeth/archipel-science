<!--
  COMPOSANT « PASTILLE D'ÎLE »
  ============================
  Une île vue de haut, toute petite : un cœur à sa couleur, où est écrit son symbole, une
  plage de sable autour, puis l'écume. C'est le dessin de l'ébauche « L'océan des notions ».

      <PastilleDIle {ile} taille={64} />          une île du catalogue
      <PastilleDIle {ile} taille={64} etoile />   avec l'étoile des îles déjà sur la carte
      <PastilleDIle taille={40} />                une île dans la brume : grise, marquée « ? »

  C'est une image : elle est cachée aux lecteurs d'écran. Celui qui la pose écrit le nom à côté.
-->
<script>
  let {
    ile = null,       // une île du catalogue (src/ocean/catalogue.js), ou null pour la brume
    taille = 44,      // le diamètre du cœur, en points
    etoile = false    // true : l'étoile dorée des îles déjà sur la carte du jeu
  } = $props();

  // Plus le symbole est long, plus on l'écrit petit. [...texte] compte les caractères
  // tels qu'on les voit (« H₂O » en a trois).
  let longueur = $derived(ile === null ? 1 : [...ile.symbole].length);
  let corps = $derived(longueur >= 4 ? 0.26 : longueur === 3 ? 0.31 : longueur === 2 ? 0.4 : 0.48);
</script>

<span class="pastille-d-ile" class:fantome={ile === null} style="--t: {taille}px; --k: {ile?.couleur ?? '#8fa9be'}; --corps: {corps};" aria-hidden="true">
  <span class="coeur">{ile?.symbole ?? "?"}</span>
  {#if etoile}<span class="etoile">★</span>{/if}
</span>

<style>
  .pastille-d-ile {
    position: relative;
    flex: none;
    display: inline-grid;
    place-items: center;
    /* Le cœur, plus le sable et l'écume de chaque côté. */
    width: calc(var(--t) * 1.5);
    height: calc(var(--t) * 1.5);
  }
  .coeur {
    display: grid;
    place-items: center;
    width: var(--t);
    height: var(--t);
    border-radius: 50%;
    background: var(--k);
    /* Deux anneaux : le sable, puis l'écume. */
    box-shadow:
      0 0 0 calc(var(--t) * 0.15) #f3e2b3,
      0 0 0 calc(var(--t) * 0.25) rgb(255 255 255 / 0.85),
      0 calc(var(--t) * 0.1) calc(var(--t) * 0.25) calc(var(--t) * 0.2) rgb(20 40 70 / 0.18);
    color: #ffffff;
    font-family: "Atkinson Hyperlegible", Verdana, "DejaVu Sans", sans-serif;
    font-weight: 700;
    font-size: calc(var(--t) * var(--corps));
    line-height: 1;
    white-space: nowrap;
    text-shadow: 0 1px 1px rgb(20 18 16 / 0.35);
  }
  /* Une île dans la brume : on devine qu'elle est là, rien de plus. */
  /* Une île dans la brume. Ses deux couleurs se règlent de l'extérieur (--fond-fantome,
     --anneau-fantome) : le voile blanc prévu pour la mer ne se verrait pas sur du sable. */
  .fantome .coeur {
    background: var(--fond-fantome, rgb(255 255 255 / 0.3));
    box-shadow: 0 0 0 calc(var(--t) * 0.15) var(--anneau-fantome, rgb(255 255 255 / 0.25));
    color: rgb(255 255 255 / 0.9);
    text-shadow: none;
  }
  .etoile {
    position: absolute;
    top: 0;
    right: 0;
    display: grid;
    place-items: center;
    width: calc(var(--t) * 0.46);
    height: calc(var(--t) * 0.46);
    border-radius: 50%;
    background: #f2b705;
    border: 1.5px solid #141210;
    color: #141210;
    font-size: calc(var(--t) * 0.3);
    line-height: 1;
  }
</style>
