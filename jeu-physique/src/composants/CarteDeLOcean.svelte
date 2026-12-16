<!--
  COMPOSANT « CARTE DE L'OCÉAN »
  ==============================
  Dessine une carte à collectionner d'une île de l'océan : son recto, son verso, ou son dos
  tant qu'elle n'est pas gagnée.

      <CarteDeLOcean {carte} {figure} />               (le recto, comme une image)
      <CarteDeLOcean {carte} {figure} retournable />   (les deux faces, en grand)
      <CarteDeLOcean {carte} {figure} retournee />     (le verso, comme une image)
      <CarteDeLOcean {carte} cachee />                 (le dos : pas encore gagnée)

  Ce que dit chaque carte vient de src/ocean/cartes.js ; ici, on le pose.

  LE GABARIT est celui des autres cartes du jeu (CarteChimiodex, CarteDesParentheses) : une
  carte de 800 sur 1120, un cadre à la couleur de l'île, un panneau crème au trait noir, les
  mêmes deux polices. Toutes les tailles sont comptées dans une unité qui suit la largeur de
  la carte : « --u » vaut un huit-centième de cette largeur. La carte rapetisse ou grandit
  d'un bloc, comme une photo.

  LE RECTO porte un dessin, le titre de l'étape et la compétence. LE VERSO porte la règle,
  puis une phrase pour sourire ou pour chercher. Cette phrase change de ton d'une carte à
  l'autre (neuf formes d'humour, voir FORMES dans cartes.js) : sa case en porte le nom.

  LA CARTE GARDE SES COULEURS quel que soit le thème de l'appareil : c'est un objet.

  UNE CARTE NON RETOURNABLE EST UNE IMAGE. Elle est cachée aux lecteurs d'écran : c'est à
  celui qui la pose de dire ce qu'elle est.
  UNE CARTE RETOURNABLE se retourne quand on la touche, ou par le bouton placé dessous. Le
  bouton est là pour le clavier et les lecteurs d'écran, qui ne « touchent » pas une image.

  D'OÙ VIENT LE DESSIN ? De src/ocean/figures.js, fabriqué par outils/ocean/fabriquer.mjs.
  C'est le seul endroit où du code est posé tel quel dans la page ({@html}) : il vient du
  programme lui-même, jamais du réseau ni du joueur. Les textes sont posés comme du texte.
  Les dessins se servent de onze dégradés (du métal, de l'eau, du ciel…) : l'écran qui pose
  des cartes doit poser aussi, une fois, le bloc DEGRADES de figures.js.

  UN VERSO BAVARD : certaines règles sont longues. Le texte du verso est écrit le plus gros
  possible, puis réduit cran par cran tant qu'il dépasse du panneau (voir ajusterLeVerso).
-->
<script>
  import "../polices/polices-chimiodex.css";
  import { ILE, ARCHIPEL, formeDeLaCarte, melanger } from "../ocean/ocean.js";

  let {
    carte,                         // une carte de CARTES (src/ocean/cartes.js)
    figure = null,                 // l'intérieur de son dessin, ou null s'il n'est pas encore chargé
    cachee = false,                // true : on ne montre que le dos
    retournable = false,           // true : les deux faces, et de quoi la retourner
    retournee = $bindable(false)   // true : c'est le verso qu'on voit
  } = $props();

  const ENCRE = "#141210";

  let ile = $derived(ILE[carte.ile]);
  let archipel = $derived(ARCHIPEL[ile.archipel]);
  let forme = $derived(formeDeLaCarte(carte));
  // La couleur de l'île, foncée pour qu'un texte écrit avec elle se lise sur le papier crème.
  let couleurDuTexte = $derived(melanger(ile.couleur, ENCRE, 0.72));
  let couleurDuDos = $derived(melanger(ile.couleur, ENCRE, 0.82));
  // Le symbole de l'île tient dans un disque : plus il est long, plus on l'écrit petit.
  // [...texte] compte les caractères tels qu'on les voit (« H₂O » en a trois).
  let tailleDuSymbole = $derived([...ile.symbole].length >= 4 ? "long" : [...ile.symbole].length === 3 ? "moyen" : "court");
  // Le dessin, écrit en entier (cadre compris) pour être posé d'un bloc.
  let dessin = $derived(figure === null ? "" : `<svg viewBox="0 0 320 200">${figure}</svg>`);
  // On ne fabrique le verso que si on peut le voir.
  let avecVerso = $derived(!cachee && (retournable || retournee));

  function retourner() {
    if (retournable) retournee = !retournee;
  }

  // ---- Le verso bavard --------------------------------------------------------
  const CORPS_LE_PLUS_GROS = 46;   // la taille du texte du verso, en unités de la carte
  const CORPS_LE_PLUS_PETIT = 34;
  // Une carte du lycée porte deux lignes de plus (la pastille, le pont) : son verso a le droit de
  // descendre plus bas, jusqu'à 24, pour que tout tienne (12 décembre 2026).
  const CORPS_LE_PLUS_PETIT_DU_LYCEE = 24;
  let panneauDuVerso = $state();   // la boîte du panneau du verso, quand il existe

  /**
    Choisit la taille du texte du verso : la plus grosse qui ne dépasse pas du panneau.
    Reçoit : la boîte du panneau.
    scrollHeight est la hauteur dont le contenu aurait besoin ; clientHeight, celle qu'il a.
  */
  function ajusterLeVerso(panneau) {
    let corps = CORPS_LE_PLUS_GROS;
    panneau.style.setProperty("--corps", corps);
    const plancher = carte.pastille || carte.pont ? CORPS_LE_PLUS_PETIT_DU_LYCEE : CORPS_LE_PLUS_PETIT;
    while (corps > plancher && panneau.scrollHeight > panneau.clientHeight + 1) {
      corps -= 2;
      panneau.style.setProperty("--corps", corps);
    }
  }

  // On ajuste quand le verso apparaît, quand la carte change, et quand la carte change de
  // taille (ResizeObserver prévient ; une carte dans une boîte fermée mesure zéro, il faut
  // donc attendre qu'elle s'ouvre). Les polices arrivent parfois après le premier dessin :
  // on ajuste une dernière fois quand elles sont là.
  $effect(() => {
    const panneau = panneauDuVerso;
    if (!panneau) return;
    carte.etape;   // lu pour que ce bloc se relance quand la carte change
    const ajuster = () => { if (panneau.clientHeight > 0) ajusterLeVerso(panneau); };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(panneau);
    document.fonts?.ready.then(ajuster);
    return () => observateur.disconnect();
  });
</script>

{#snippet pied()}
  <div class="pied"><span>{archipel.nom}</span><span class="pied-droite">étape {carte.numero}</span></div>
{/snippet}

<div class="carte-de-l-ocean" style="--k: {ile.couleur}; --k-texte: {couleurDuTexte}; --k-dos: {couleurDuDos};">
  <div class="scene" aria-hidden={retournable ? undefined : "true"}>
    {#if cachee}
      <!-- ================= LE DOS : une carte pas encore gagnée ================= -->
      <div class="carte">
        <div class="face dos">
          <div class="panneau-dos">
            <span class="vague">≈</span>
            <span class="inconnue bd">?</span>
            <span class="vague">≈</span>
          </div>
        </div>
      </div>
    {:else}
      <!-- Le clic sur la carte est un raccourci pour le doigt et la souris. Le clavier et
           les lecteurs d'écran passent par le vrai bouton, juste en dessous. -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="carte" class:retournee class:se-retourne={retournable} onclick={retourner}>

        <!-- ================= LE RECTO ================= -->
        <!-- inert : la face cachée ne se lit pas et ne se touche pas. -->
        <article class="face recto" aria-label={"Carte « " + carte.titre + " », recto"} inert={retournee}>
          <div class="panneau">
            <div class="haut">
              <span class="pastille bd">{ile.nom}</span>
              <span class="disque {tailleDuSymbole}">{ile.symbole}</span>
            </div>
            <!-- Le dessin. Les lecteurs d'écran lisent le titre et la compétence, juste dessous. -->
            <div class="figure" aria-hidden="true">{@html dessin}</div>
            <!-- Le titre et la compétence vont ensemble : un seul bloc, sinon le vide les sépare. -->
            <div class="texte">
              <div class="titre bd">{carte.titre}</div>
              <div class="geste">{carte.competence}</div>
            </div>
            {@render pied()}
          </div>
        </article>

        <!-- ================= LE VERSO ================= -->
        {#if avecVerso}
          <article class="face verso" aria-label={"Carte « " + carte.titre + " », verso : la règle"} inert={!retournee}>
            <div class="panneau" bind:this={panneauDuVerso}>
              <div class="titre-du-verso bd">{carte.titre}</div>
              <div class="case blanche">
                <div class="etiquette">La règle</div>
                <div class="regle">{carte.regle}</div>
              </div>
              <!-- La petite annonce a un cadre en pointillés, comme dans un journal. -->
              <div class="case sourire" class:annonce={carte.forme === "annonce"} style="background: {forme.fond};">
                <div class="etiquette">{forme.rubrique}</div>
                <div class="phrase">{carte.phrase}</div>
              </div>
              <!-- Les cartes du lycée (12 décembre 2026, CARTES-POKEMON.md) : deux lignes de plus, en plus petit.
                   La pastille, une anecdote d'histoire des sciences datée ; le pont, le lien avec une autre île. -->
              {#if carte.pastille || carte.pont}
                <div class="case plus">
                  {#if carte.pastille}<div class="petite-ligne"><span class="etiquette">Pastille</span><span class="petit">{carte.pastille}</span></div>{/if}
                  {#if carte.pont}<div class="petite-ligne"><span class="etiquette">Pont</span><span class="petit">{carte.pont}</span></div>{/if}
                </div>
              {/if}
              {@render pied()}
            </div>
          </article>
        {/if}
      </div>
    {/if}
  </div>

  {#if !cachee && retournable}
    <button type="button" class="retourner" onclick={retourner}>
      <span aria-hidden="true">↻</span> {retournee ? "Revoir le recto" : "Retourner la carte"}
    </button>
  {/if}
</div>

<style>
  /* Les couleurs de la carte. Elles ne suivent pas le thème. */
  .carte-de-l-ocean {
    --encre-carte: #141210;
    --papier: #fffaf0;
    --gris-carte: #6b6156;
    --dore: #f2b705;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
  }

  /*
    LA SCÈNE. « container-type » fait de cette boîte la règle de mesure de tout ce qu'elle
    contient : à l'intérieur, 100cqw veut dire « toute la largeur de la scène ».
    « perspective » donne de la profondeur au retournement.
  */
  .scene {
    container-type: inline-size;
    width: 100%;
    perspective: 1400px;
  }

  .carte {
    --u: calc(100cqw / 800);      /* un huit-centième de la largeur : l'unité du gabarit */
    position: relative;
    width: 100%;
    aspect-ratio: 800 / 1120;     /* le format d'une carte à jouer, 63 × 88 mm */
    transform-style: preserve-3d; /* les deux faces tournent ensemble, dos à dos */
    transition: transform 0.6s;
    color: var(--encre-carte);
    font-family: "Atkinson Hyperlegible", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(29 * var(--u));
    line-height: 1.25;
    text-align: left;
  }
  .carte.se-retourne { cursor: pointer; }
  .carte.retournee { transform: rotateY(180deg); }

  /* Qui a demandé moins d'animations à son appareil voit la carte changer de face d'un coup. */
  @media (prefers-reduced-motion: reduce) {
    .carte { transition: none; }
  }

  /* Les deux faces sont posées l'une sur l'autre. Chacune est invisible vue de dos. */
  .face {
    position: absolute;
    inset: 0;
    display: flex;
    padding: calc(24 * var(--u));
    border-radius: calc(30 * var(--u));
    background: var(--k);
    box-shadow: 0 1px 2px rgb(20 18 16 / 0.35), 0 calc(6 * var(--u)) calc(18 * var(--u)) rgb(20 18 16 / 0.2);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .verso { transform: rotateY(180deg); }

  .panneau {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: calc(14 * var(--u));
    padding: calc(24 * var(--u)) calc(28 * var(--u)) calc(18 * var(--u));
    background: var(--papier);
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(22 * var(--u));
    overflow: hidden;
  }

  /* La police des titres, celle des bandes dessinées. */
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
  }

  /* ---- Le recto ---- */
  .haut {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(12 * var(--u));
  }
  .pastille {
    padding: calc(4 * var(--u)) calc(22 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 999px;
    background: var(--k);
    color: #ffffff;
    font-size: calc(32 * var(--u));
    letter-spacing: calc(2 * var(--u));
    line-height: 1.15;
    text-transform: uppercase;
  }
  .disque {
    flex: none;
    display: grid;
    place-items: center;
    width: calc(88 * var(--u));
    height: calc(88 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    background: var(--dore);
    font-weight: 700;
    font-size: calc(42 * var(--u));
    line-height: 1;
    white-space: nowrap;
  }
  .disque.moyen { font-size: calc(31 * var(--u)); }
  .disque.long { font-size: calc(25 * var(--u)); }

  /* Le cadre du dessin : un papier à carreaux, comme un cahier. */
  .figure {
    flex: none;
    aspect-ratio: 320 / 200;
    display: grid;
    place-items: center;
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(16 * var(--u));
    overflow: hidden;
    background-color: #fbf5e4;
    background-image:
      linear-gradient(#eadfc6 calc(2 * var(--u)), transparent calc(2 * var(--u))),
      linear-gradient(90deg, #eadfc6 calc(2 * var(--u)), transparent calc(2 * var(--u)));
    background-size: calc(40 * var(--u)) calc(40 * var(--u));
  }
  .texte {
    display: flex;
    flex-direction: column;
    gap: calc(10 * var(--u));
  }
  .titre {
    display: flex;
    align-items: center;
    min-height: calc(140 * var(--u));   /* la place de deux lignes : toutes les cartes s'alignent */
    font-size: calc(70 * var(--u));
    letter-spacing: calc(2 * var(--u));
    line-height: 1;
    text-wrap: balance;
  }
  .geste {
    font-size: calc(38 * var(--u));
    line-height: 1.2;
    font-weight: 700;
    color: var(--k-texte);
  }
  .pied {
    display: flex;
    justify-content: space-between;
    gap: calc(12 * var(--u));
    font-size: calc(22 * var(--u));
    color: var(--gris-carte);
  }
  .pied-droite { font-weight: 700; color: var(--encre-carte); }

  /* ---- Le verso ---- */
  .titre-du-verso {
    font-size: calc(58 * var(--u));
    letter-spacing: calc(1.5 * var(--u));
    line-height: 1.05;
  }
  .case {
    display: flex;
    flex-direction: column;
    gap: calc(6 * var(--u));
    padding: calc(14 * var(--u)) calc(20 * var(--u)) calc(18 * var(--u));
    border: max(1px, calc(3 * var(--u))) solid var(--encre-carte);
    border-radius: calc(14 * var(--u));
  }
  .case.sourire { flex: 1; }     /* la case du bas prend la place qui reste */
  /* Les deux lignes du lycée : plus petites que la règle et la phrase, et elles suivent --corps. */
  .case.plus { gap: calc(6 * var(--u)); padding-top: calc(8 * var(--u)); padding-bottom: calc(10 * var(--u)); background: #f6efe0; }
  .petite-ligne { display: flex; flex-direction: column; gap: calc(2 * var(--u)); }
  .petite-ligne .etiquette { font-size: calc(19 * var(--u)); }
  .petit { font-size: calc(var(--corps, 46) * 0.78 * var(--u)); line-height: 1.22; }
  .case.annonce { border-style: dashed; }
  .etiquette {
    font-size: calc(24 * var(--u));
    font-weight: 700;
    letter-spacing: calc(2 * var(--u));
    text-transform: uppercase;
    color: var(--gris-carte);
  }
  /* --corps : la taille du texte, choisie par ajusterLeVerso. */
  .regle {
    font-size: calc(var(--corps, 46) * var(--u));
    font-weight: 700;
    line-height: 1.25;
  }
  .phrase {
    font-size: calc(var(--corps, 46) * var(--u));
    font-style: italic;
    line-height: 1.3;
  }

  /* ---- Le dos ---- */
  .panneau-dos {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: calc(20 * var(--u));
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(22 * var(--u));
    background-color: var(--k-dos);
    background-image: radial-gradient(circle at center, rgb(255 250 240 / 0.16) calc(5 * var(--u)), transparent calc(6 * var(--u)));
    background-size: calc(46 * var(--u)) calc(46 * var(--u));
    color: var(--papier);
    line-height: 1;
  }
  .vague {
    font-size: calc(170 * var(--u));
    font-weight: 700;
    opacity: 0.85;
  }
  .inconnue {
    display: grid;
    place-items: center;
    width: calc(230 * var(--u));
    height: calc(230 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    background: var(--dore);
    color: var(--encre-carte);
    font-size: calc(170 * var(--u));
  }

  /* ---- Le bouton sous la carte ---- */
  .retourner {
    min-height: 44px;
    padding: 6px 14px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--action);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .retourner:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }

  /*
    LE DESSIN DES FIGURES
    =====================
    Les dessins sont posés par {@html} : Svelte ne les « voit » pas dans ce fichier. Il
    faut donc écrire :global(…) pour que ces règles les atteignent.
    Chaque trait d'un dessin porte une lettre, qui dit comment le peindre :
        e  un trait noir épais          t  un trait noir fin        d  un pointillé
        q  le quadrillage, discret      a  un trait à la couleur de l'île
        f  une forme à la couleur de l'île, bordée de noir
        o  doré    w  papier    b  bleu d'eau    g  gris    n  noir plein
        h  à la couleur de l'île, sans bord noir
  */
  .figure :global(svg) { display: block; width: 100%; height: 100%; }
  .figure :global(.e) { fill: none; stroke: #141210; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
  .figure :global(.t) { fill: none; stroke: #141210; stroke-width: 2; stroke-linecap: round; }
  .figure :global(.d) { fill: none; stroke: #141210; stroke-width: 3; stroke-dasharray: 7 7; stroke-linecap: round; }
  .figure :global(.q) { fill: none; stroke: #cdbf9f; stroke-width: 2; }
  .figure :global(.a) { fill: none; stroke: var(--k); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
  .figure :global(.f) { fill: var(--k); stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .figure :global(.o) { fill: #f2b705; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .figure :global(.w) { fill: #fffaf0; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .figure :global(.b) { fill: #9bd0ee; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .figure :global(.g) { fill: #cfc6b4; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .figure :global(.n) { fill: #141210; }
  /* « m » : une mesure, en pointillé violet. Elle vient des dessins au cran 3 du moule de la
     brique (16 décembre 2026) ; l'ancienne carte les montre aussi quand elle les imprime. */
  .figure :global(.m) { fill: none; stroke: #4b3f8f; stroke-width: 3; stroke-dasharray: 6 7; stroke-linecap: round; }
  .figure :global(.h) { fill: var(--k); stroke: var(--k); stroke-width: 3; stroke-linejoin: round; }
  /* Les mots écrits dans un dessin. X : un gros mot de bande dessinée. G : gros. W : blanc. s : petit. */
  .figure :global(text) { font-family: "Atkinson Hyperlegible", Verdana, "DejaVu Sans", sans-serif; font-weight: 700; font-size: 21px; fill: #141210; text-anchor: middle; }
  .figure :global(text.X) { font-family: "Bangers", Impact, sans-serif; font-weight: 400; font-size: 36px; letter-spacing: 1px; }
  .figure :global(text.G) { font-size: 30px; }
  .figure :global(text.W) { fill: #ffffff; }
  .figure :global(text.s) { font-size: 16px; }

  /*
    LE MOUVEMENT DES DESSINS : cinq gestes, pas plus.
        an-va      va et vient d'un point à un autre      an-tourne  tourne sur place
        an-bat     s'éclaire et s'éteint                  an-coule   des tirets qui avancent
        an-penche  se balance autour de son pied
    Chaque dessin règle son geste par des variables (--dx, --dy, --t, --o, --a).
    Rien ne bouge chez qui a demandé moins d'animations à son appareil.
  */
  .figure :global(.an-coule) { stroke-dasharray: 6 10; }
  @media (prefers-reduced-motion: no-preference) {
    .figure :global(.an-va) { animation: an-va var(--t, 3s) ease-in-out infinite alternate; }
    .figure :global(.an-tourne) { transform-box: fill-box; transform-origin: center; animation: an-tourne var(--t, 8s) linear infinite; }
    .figure :global(.an-bat) { animation: an-bat var(--t, 2s) ease-in-out infinite alternate; }
    .figure :global(.an-coule) { animation: an-coule var(--t, 1.2s) linear infinite; }
    .figure :global(.an-penche) { transform-box: fill-box; transform-origin: 50% 100%; animation: an-penche var(--t, 2.4s) ease-in-out infinite alternate; }
  }
  /* -global- : le nom de l'animation n'est pas réservé à ce composant, les dessins posés
     par {@html} peuvent donc s'en servir. */
  @keyframes -global-an-va { to { transform: translate(var(--dx, 0px), var(--dy, 0px)); } }
  @keyframes -global-an-tourne { to { transform: rotate(360deg); } }
  @keyframes -global-an-bat { from { opacity: var(--o, 0.25); } to { opacity: 1; } }
  @keyframes -global-an-coule { to { stroke-dashoffset: -16; } }
  @keyframes -global-an-penche { from { transform: rotate(calc(-1 * var(--a, 6deg))); } to { transform: rotate(var(--a, 6deg)); } }
</style>
