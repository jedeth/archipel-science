<!--
  COMPOSANT « CARTE DES PARENTHÈSES »
  ===================================
  Dessine une carte à collectionner de l'île « Les parenthèses » : son recto, son verso,
  ou son dos tant qu'elle n'est pas gagnée. Ébauche validée par Jérôme le 29 novembre 2026.

      <CarteDesParentheses carte={carteDeLEtape("p5")} />              (le recto, comme une image)
      <CarteDesParentheses carte={carteDeLEtape("p5")} retournable />  (les deux faces, en grand)
      <CarteDesParentheses />                                          (le dos : pas encore gagnée)

  Ce que dit chaque carte est préparé par src/carte/cartes-parentheses.js ; ici, on le pose.

  LE GABARIT est celui des cartes du Chimiodex (CarteChimiodex.svelte) : une carte de 800
  sur 1120, un cadre à la couleur de l'île, un panneau crème au trait noir, les mêmes deux
  polices. Toutes les tailles sont comptées dans une unité qui suit la largeur de la carte :
  « --u » vaut un huit-centième de cette largeur. La carte rapetisse ou grandit d'un bloc,
  comme une photo. En vignette dans l'album, on reconnaît son dessin ; en grand, on la lit.

  LA CARTE RESTE CRÈME ET ROUGE quel que soit le thème de l'appareil : c'est un objet.

  UNE CARTE NON RETOURNABLE EST UNE IMAGE. Elle est cachée aux lecteurs d'écran : c'est à
  celui qui la pose de dire ce qu'elle est (le bouton de l'album a son étiquette).
  UNE CARTE RETOURNABLE se retourne quand on la touche, ou par le bouton placé dessous. Le
  bouton est là pour le clavier et les lecteurs d'écran, qui ne « touchent » pas une image.

  D'OÙ VIENNENT LES DESSINS ? Le pictogramme est celui de l'étape sur la carte du jeu
  (pictos.js). La figure du verso est fabriquée par cartes-parentheses.js. Ce sont les deux
  seuls endroits où du code est posé tel quel dans la page ({@html}) : il vient du
  programme lui-même, jamais du réseau ni du joueur. Les textes, eux, sont posés comme du texte.
-->
<script>
  import "../polices/polices-chimiodex.css";
  import { habiller } from "../carte/pictos.js";
  import { figureDe, LARGEUR_DE_LA_FIGURE, HAUTEUR_DE_LA_FIGURE, NOMBRE_DE_CARTES } from "../carte/cartes-parentheses.js";

  let {
    carte = null,                  // une carte de CARTES_DES_PARENTHESES ; null : on montre le dos
    retournable = false,           // true : les deux faces, et de quoi la retourner
    retournee = $bindable(false)   // true : c'est le verso qu'on voit
  } = $props();

  // Les couleurs du pictogramme : l'encre de la carte et le rouge de l'île.
  const ENCRE = "#141210";
  const ROUGE = "#d1495b";

  // Les deux dessins, écrits en entier (cadre compris) pour être posés d'un bloc.
  let picto = $derived(carte === null ? "" : `<svg viewBox="0 0 24 24">${habiller(carte.etape, ENCRE, ROUGE)}</svg>`);
  // La figure n'est fabriquée que pour une carte retournable : une vignette n'a pas de verso.
  let figure = $derived(
    carte === null || !retournable ? "" : `<svg viewBox="0 0 ${LARGEUR_DE_LA_FIGURE} ${HAUTEUR_DE_LA_FIGURE}">${figureDe(carte.etape)}</svg>`,
  );

  function retourner() {
    if (retournable) retournee = !retournee;
  }
</script>

<!-- Une formule : ses lettres en italique, le reste droit (voir morceauxDeMaths). -->
{#snippet maths(morceaux)}{#each morceaux as m, i (i)}{#if m.italique}<i>{m.texte}</i>{:else}{m.texte}{/if}{/each}{/snippet}

{#snippet pied()}
  <div class="pied"><span>{carte.pied}</span><span class="pied-droite">{carte.numero} / {NOMBRE_DE_CARTES}</span></div>
{/snippet}

<div class="carte-des-parentheses">
  <div class="scene" aria-hidden={retournable ? undefined : "true"}>
    {#if carte === null}
      <!-- ================= LE DOS : une carte pas encore gagnée ================= -->
      <div class="carte">
        <div class="face dos">
          <div class="panneau-dos bd"><span>(</span><span class="inconnue">?</span><span>)</span></div>
        </div>
      </div>
    {:else}
      <!-- Le clic sur la carte est un raccourci pour le doigt et la souris. Le clavier et
           les lecteurs d'écran passent par le vrai bouton, juste en dessous. -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="carte" class:retournee class:se-retourne={retournable} onclick={retourner}>

        <!-- ================= LE RECTO ================= -->
        <!-- inert : la face cachée ne se lit pas et ne se touche pas. -->
        <article class="face recto" aria-label={"Carte " + carte.numero + ", " + carte.titre + ", recto"} inert={retournee}>
          <div class="panneau">
            <div class="haut">
              <span class="pastille bd">{carte.famille}</span>
              <span class="disque bd">{carte.numero}</span>
            </div>
            <div class="illus" aria-hidden="true">{@html picto}</div>
            <div class="titre bd">{carte.titre}</div>
            <div class="geste">{carte.geste}</div>
            {@render pied()}
          </div>
        </article>

        <!-- ================= LE VERSO ================= -->
        {#if retournable}
          <article class="face verso" aria-label={"Carte " + carte.numero + ", " + carte.titre + ", verso : la règle"} inert={!retournee}>
            <div class="panneau">
              <div class="haut-du-verso">
                <span class="disque petit bd">{carte.numero}</span>
                <div>
                  <div class="titre-du-verso bd">{carte.titre}</div>
                  <div class="geste">{carte.geste}</div>
                </div>
              </div>

              <div class="section jaune">
                <div class="etiquette">La règle</div>
                {#if carte.mots !== null}
                  <div class="regle en-mots">{carte.mots}</div>
                {:else}
                  {#each carte.regle as ligne, i (i)}<div class="regle">{@render maths(ligne)}</div>{/each}
                {/if}
              </div>

              <!-- La figure : un dessin. Les lecteurs d'écran lisent la phrase qui la décrit, juste dessous. -->
              <div class="figure" aria-hidden="true">{@html figure}</div>

              <div class="section blanc">
                <div class="etiquette">Ce que montre la figure</div>
                <p>{#each carte.dit as m, i (i)}{#if m.formule}<span class="formule">{@render maths(m.formule)}</span>{:else}{m.texte}{/if}{/each}</p>
              </div>
              {@render pied()}
            </div>
          </article>
        {/if}
      </div>
    {/if}
  </div>

  {#if carte !== null && retournable}
    <button type="button" class="retourner" onclick={retourner}>
      <span aria-hidden="true">↻</span> {retournee ? "Revoir le recto" : "Retourner la carte"}
    </button>
  {/if}
</div>

<style>
  /* Les couleurs de la carte. Elles ne suivent pas le thème. */
  .carte-des-parentheses {
    --encre-carte: #141210;
    --papier: #fffaf0;
    --gris-carte: #6b6156;
    --rouge-ile: #d1495b;
    --rouge-texte: #a12c3d;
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
    background: var(--rouge-ile);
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
    gap: calc(16 * var(--u));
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
  }
  .pastille {
    padding: calc(4 * var(--u)) calc(24 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 999px;
    background: var(--rouge-ile);
    color: #ffffff;
    font-size: calc(34 * var(--u));
    letter-spacing: calc(2 * var(--u));
    line-height: 1.15;
    text-transform: uppercase;
  }
  .disque {
    flex: none;
    display: grid;
    place-items: center;
    width: calc(92 * var(--u));
    height: calc(92 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    background: var(--dore);
    font-size: calc(54 * var(--u));
    line-height: 1;
  }
  .disque.petit {
    width: calc(70 * var(--u));
    height: calc(70 * var(--u));
    font-size: calc(40 * var(--u));
  }
  /* Le cadre du pictogramme et celui de la figure : un papier à carreaux, comme un cahier. */
  .illus, .figure {
    flex: 1 1 0;                  /* ils prennent toute la place que les textes laissent */
    min-height: 0;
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
  /* :global : les dessins sont posés par {@html}, Svelte ne les « voit » pas dans ce fichier. */
  .illus :global(svg) {
    display: block;
    width: 66%;
    height: auto;
  }
  .figure :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .titre {
    display: flex;
    align-items: center;
    min-height: calc(156 * var(--u));   /* la place de deux lignes : toutes les cartes s'alignent */
    font-size: calc(78 * var(--u));
    letter-spacing: calc(2 * var(--u));
    line-height: 1;
    text-wrap: balance;
  }
  .geste {
    font-size: calc(33 * var(--u));
    font-weight: 700;
    color: var(--rouge-texte);
  }
  .pied {
    display: flex;
    justify-content: space-between;
    gap: calc(12 * var(--u));
    font-size: calc(22 * var(--u));
    color: var(--gris-carte);
  }
  .pied-droite { font-weight: 700; }

  /* ---- Le verso ---- */
  .haut-du-verso {
    display: flex;
    align-items: center;
    gap: calc(18 * var(--u));
  }
  .titre-du-verso {
    font-size: calc(46 * var(--u));
    letter-spacing: calc(1.5 * var(--u));
    line-height: 1.05;
  }
  .haut-du-verso .geste { font-size: calc(27 * var(--u)); }
  .section {
    display: flex;
    flex-direction: column;
    gap: calc(4 * var(--u));
    padding: calc(12 * var(--u)) calc(20 * var(--u)) calc(14 * var(--u));
    border: max(1px, calc(3 * var(--u))) solid var(--encre-carte);
    border-radius: calc(14 * var(--u));
  }
  .section.jaune { background: #fff3d6; }
  .section.blanc { background: #ffffff; }
  .etiquette {
    font-size: calc(20 * var(--u));
    font-weight: 700;
    letter-spacing: calc(2 * var(--u));
    text-transform: uppercase;
    color: var(--gris-carte);
  }
  .regle {
    font-size: calc(46 * var(--u));
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;          /* une ligne de formule ne se coupe pas */
  }
  .regle.en-mots {
    font-size: calc(34 * var(--u));
    white-space: normal;
  }
  .section p {
    margin: 0;
    font-size: calc(29 * var(--u));
    line-height: 1.3;
  }
  /* Une formule dans une phrase : en gras, et jamais coupée en deux par un retour à la ligne. */
  .formule {
    font-weight: 700;
    white-space: nowrap;
  }

  /* ---- Le dos ---- */
  .panneau-dos {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(30 * var(--u));
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(22 * var(--u));
    background-color: #b93a4c;
    background-image: radial-gradient(circle at center, rgb(255 250 240 / 0.16) calc(5 * var(--u)), transparent calc(6 * var(--u)));
    background-size: calc(46 * var(--u)) calc(46 * var(--u));
    color: var(--papier);
    font-size: calc(380 * var(--u));
    line-height: 1;
  }
  .inconnue {
    display: grid;
    place-items: center;
    width: calc(190 * var(--u));
    height: calc(190 * var(--u));
    border: max(1px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    background: var(--dore);
    color: var(--encre-carte);
    font-size: calc(150 * var(--u));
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
</style>
