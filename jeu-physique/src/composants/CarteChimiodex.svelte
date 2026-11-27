<!--
  COMPOSANT « CARTE DU CHIMIODEX » (zone Chimiodex, étape 3)
  =========================================================
  Dessine une carte du Chimiodex, recto et verso, comme la carte imprimée.
  ZONE-CHIMIODEX.md, section 5.3 : « même mise en page, mêmes polices, mêmes couleurs que les
  cartes imprimées. On touche la carte, elle se retourne. »

      <CarteChimiodex carte={CARTE_PAR_ID["hydrogene-0"]} />
      <CarteChimiodex {carte} bind:retournee />      (le parent peut lire ou choisir la face montrée)

  D'OÙ VIENT LA MISE EN PAGE ? Des deux gabarits du générateur de cartes de Jérôme
  (lycee-recto.html et lycee-verso.html) : une carte de 800 sur 1120, un cadre à la couleur
  de la carte, un panneau crème au trait noir. Les cartes de molécule ont en plus ce que
  montraient les cartes de l'archive : la pastille des points, la formule, la recette.
  Ce que montre chaque face est préparé par src/lib/chimiodex-cartes.js ; ici, on le pose.

  COMMENT UNE CARTE DE 800 TIENT-ELLE SUR UN TÉLÉPHONE ? Toutes les tailles du gabarit sont
  gardées, mais comptées dans une unité qui suit la largeur de la carte : « --u » vaut un
  huit-centième de cette largeur. Un titre de 62 sur la carte imprimée fait donc 62 × --u :
  27 pixels sur une carte large de 350, 62 sur une carte large de 800. La carte entière
  rapetisse ou grandit d'un bloc, comme une photo, et le texte reste du vrai texte.
  (Les très petites étiquettes ont un plancher : en dessous de 8,5 pixels on ne lit plus.)

  ET SI LE TEXTE NE TIENT PAS ? Le générateur de Jérôme refuse d'imprimer une carte qui
  déborde. Ici, la carte s'ajuste seule (fonction ajuster) : elle réduit un peu ses textes,
  puis la hauteur du dessin, jusqu'à ce que tout tienne dans le panneau.

  LA CARTE RESTE CRÈME, même si le téléphone est en thème sombre : c'est un objet, avec ses
  propres couleurs, comme une vraie carte posée sur une table.

  POUR LA RETOURNER : on touche la carte, ou le bouton placé dessous. Le bouton est là pour
  le clavier et les lecteurs d'écran, qui ne « touchent » pas une image. Les cartes de
  molécule n'ont qu'une face pour l'instant : elles ne se retournent pas, et n'ont pas de bouton.

  LA MOLÉCULE EN 3D (étape 4). Une carte imprimée ne peut montrer qu'un dessin. Sur l'écran,
  le cadre de l'illustration d'une carte de molécule montre la molécule en volume : elle
  tourne, et on tourne autour au doigt (src/composants/Molecule3D.svelte). Un bouton, sous
  la carte, repasse au dessin imprimé, et inversement. Il est SOUS la carte et non dans le
  cadre : là, il aurait caché les légendes écrites dans les coins de certains dessins.
-->
<script>
  import "../polices/polices-chimiodex.css";
  import { rectoDe, versoDe, morceauxDeFormule, modele3DDe, commenceEn3D } from "../lib/chimiodex-cartes.js";
  import { dessinDe } from "../lib/chimiodex-illustrations.js";
  import Molecule3D from "./Molecule3D.svelte";

  let {
    carte,                         // une carte de CARTES (src/lib/chimiodex.js)
    retournee = $bindable(false)   // true : c'est le verso qu'on voit
  } = $props();

  let recto = $derived(rectoDe(carte));
  let verso = $derived(versoDe(carte));          // null pour une carte à une seule face
  let molecule = $derived(recto.points !== null); // les cartes de molécule ont leur mise en page

  // ---- Le dessin -------------------------------------------------------------------------
  // Il arrive un instant après la carte (c'est un fichier à part). En attendant, le cadre
  // du dessin montre son fond de couleur.
  let dessin = $state("");
  $effect(() => {
    const id = carte.id;
    let toujoursLaMemeCarte = true;
    dessin = "";
    dessinDe(id).then((svg) => { if (toujoursLaMemeCarte) { dessin = svg; } });
    // Cette fonction est appelée si la carte change avant l'arrivée du dessin :
    // le dessin de l'ancienne carte ne doit pas se poser sur la nouvelle.
    return () => { toujoursLaMemeCarte = false; };
  });

  // ---- La molécule en 3D -----------------------------------------------------------------
  // « modele » vaut null pour une carte qui n'est pas une molécule : rien ne change pour elle.
  let modele = $derived(modele3DDe(carte));

  // Ce que le joueur a choisi de voir, et pour quelle carte : { id, en3D }. Tant qu'il n'a
  // rien choisi pour CETTE carte, c'est commenceEn3D qui décide (la 3D pour une carte
  // Molécule, le dessin pour une carte de lignée). Retenir l'id évite qu'un choix fait
  // sur une carte ne s'applique à la suivante.
  let choix = $state(null);
  let en3D = $derived(modele !== null && (choix?.id === carte.id ? choix.en3D : commenceEn3D(carte)));

  function changerDeVue() {
    choix = { id: carte.id, en3D: !en3D };
  }

  // ---- Retourner -------------------------------------------------------------------------
  function retourner() {
    if (verso) { retournee = !retournee; }
  }

  // ---- Ajuster le texte à la carte ---------------------------------------------------------
  let scene = $state();          // la boîte qui contient la carte
  let panneauRecto = $state();
  let panneauVerso = $state();

  /*
    Trois réglages par face, posés directement sur le panneau :
      --e : l'échelle des textes et des espaces (1 = les tailles du gabarit) ;
      --i : l'échelle de la hauteur du dessin ;
      --v : l'échelle des valeurs écrites dans les trois petites cases (voir plus bas).
    On part de E_MAX et on réduit par petits pas tant que le contenu dépasse du panneau.
    scrollHeight est la hauteur du contenu, clientHeight celle de la place disponible.

    POURQUOI PARTIR AU-DESSUS DE 1 ? Sur un téléphone, la carte fait 300 pixels de large :
    aux tailles du gabarit, un texte courant y ferait 10 pixels de haut. Une carte peu
    remplie laisse de la place en bas : on la donne aux textes, qui grossissent jusqu'à
    30 % de plus. Une carte bien remplie reste aux tailles du gabarit, ou un peu en dessous.

    ET --v ? Les trois petites cases sont étroites. Quand les textes grossissent, un mot long
    (« Photosynthèse ») n'y tient plus et se coupe en deux. Plutôt que de rapetisser toute la
    carte pour un seul mot, on ne réduit que les valeurs de ces cases, les trois ensemble.
  */
  const E_MAX = 1.3;

  // Dit si, dans une des cases de chiffres de cette face, un mot est coupé en deux lignes.
  // Un « Range » désigne un bout de texte ; getClientRects rend un rectangle par ligne
  // qu'il occupe. Un mot qui occupe deux lignes est donc un mot coupé.
  // Un mot qui tient au pixel près compte aussi comme coupé : d'un téléphone à l'autre, les
  // lettres ne sont pas dessinées exactement à la même largeur, on garde donc 2 pixels de marge.
  function unMotEstCoupe(panneau) {
    for (const valeur of panneau.querySelectorAll(".stat-valeur")) {
      const noeud = valeur.firstChild;
      if (!noeud || noeud.nodeType !== Node.TEXT_NODE) { continue; }
      for (const mot of noeud.textContent.matchAll(/\S+/g)) {
        const bout = document.createRange();
        bout.setStart(noeud, mot.index);
        bout.setEnd(noeud, mot.index + mot[0].length);
        const lignes = bout.getClientRects();
        if (lignes.length === 0) { continue; }
        if (lignes[0].top !== lignes[lignes.length - 1].top) { return true; }
        if (lignes[0].width > valeur.clientWidth - 2) { return true; }
      }
    }
    return false;
  }

  function ajuster(panneau) {
    if (!panneau || panneau.clientHeight === 0) { return; }
    let e = E_MAX;
    let i = 1;
    let v = E_MAX;
    const poser = () => {
      v = Math.min(v, e);          // les cases ne sont jamais écrites plus gros que le reste
      panneau.style.setProperty("--e", e.toFixed(2));
      panneau.style.setProperty("--i", i.toFixed(2));
      panneau.style.setProperty("--v", v.toFixed(2));
    };
    const deborde = () => panneau.scrollHeight > panneau.clientHeight + 1 || panneau.scrollWidth > panneau.clientWidth + 1;
    poser();
    while (deborde() && e > 0.8) { e -= 0.02; poser(); }    // d'abord les textes, un peu
    while (deborde() && i > 0.6) { i -= 0.05; poser(); }    // puis le dessin
    while (deborde() && e > 0.62) { e -= 0.02; poser(); }   // enfin les textes, davantage
    while (unMotEstCoupe(panneau) && v > 0.62) { v -= 0.02; poser(); }   // et les cases, seules
  }

  function toutAjuster() {
    ajuster(panneauRecto);
    ajuster(panneauVerso);
  }

  // La carte s'ajuste quand elle change, quand sa largeur change (téléphone tourné, fenêtre
  // redimensionnée) et quand les polices sont arrivées : un texte en Bangers n'a pas la même
  // largeur que le même texte dans la police de secours.
  $effect(() => {
    void carte.id;               // lire carte.id suffit à relancer cet effet quand la carte change
    toutAjuster();
  });
  $effect(() => {
    if (!scene) { return; }
    const observateur = new ResizeObserver(toutAjuster);
    observateur.observe(scene);
    document.fonts?.ready.then(toutAjuster);
    return () => observateur.disconnect();
  });
</script>

<!-- Un texte de carte : des lignes, et dans chaque ligne des morceaux, gras ou non.
     Aucune balise des données n'est donnée telle quelle au navigateur. -->
{#snippet texte(lignes)}{#each lignes as ligne, i (i)}{#if i > 0}<br />{/if}{#each ligne as m, j (j)}{#if m.gras}<b>{m.texte}</b>{:else}{m.texte}{/if}{/each}{/each}{/snippet}

<!-- Une formule en lettres de titre : les indices sont de vrais chiffres, abaissés. -->
{#snippet formuleEnTitre(formule)}{#each morceauxDeFormule(formule) as m, i (i)}{#if m.indice}<sub>{m.texte}</sub>{:else}{m.texte}{/if}{/each}{/snippet}

{#snippet pied(gauche, droite)}
  <div class="pied-zone">
    <div class="pied"><span>{gauche}</span><span class="pied-droite">{droite}</span></div>
  </div>
{/snippet}

<div class="chimiodex-carte">
  <div class="scene" bind:this={scene}>
    <!-- Le clic sur la carte est un raccourci pour le doigt et la souris. Le clavier et les
         lecteurs d'écran passent par le vrai bouton, juste en dessous. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="carte" class:retournee class:se-retourne={verso !== null} class:molecule onclick={retourner}>

      <!-- ================= LE RECTO ================= -->
      <!-- inert : la face cachée ne se lit pas et ne se touche pas. -->
      <article class="face recto" style:background={recto.couleur} aria-label={"Carte " + recto.nom + ", recto"} inert={retournee}>
        <div class="panneau" bind:this={panneauRecto}>
          <div class="haut">
            <div class="pastilles">
              {#each recto.pastilles as p (p.texte)}
                <span class="pastille" style:background={p.fond} style:color={p.encre}>{p.texte}</span>
              {/each}
            </div>
            {#if recto.points !== null}
              <div class="points"><span class="etiquette">POINTS</span><span class="points-disque bd">{recto.points}</span></div>
            {:else if recto.coin}
              <div class="coin">{recto.coin}</div>
            {/if}
          </div>

          {#if recto.revelation}<div class="revelation">Révélation de : {recto.revelation}</div>{/if}

          <div class="titre">
            <span class="nom bd">{recto.nom}</span>
            {#if recto.formule}<span class="formule bd" style:color={recto.couleur}>{@render formuleEnTitre(recto.formule)}</span>{/if}
            {#if recto.sousTitre}<span class="sous-titre bd">{recto.sousTitre}</span>{/if}
          </div>

          <!-- Le dessin vient d'un fichier du jeu (chimiodex/illustrations/), vérifié par un
               test : c'est le seul endroit de la carte où du code HTML est posé tel quel. -->
          <div class="illus" style:background={recto.fondIllustration}>
            {#if en3D}
              <!-- enPause : inutile de faire tourner une molécule qu'on ne voit pas. -->
              <Molecule3D {modele} enPause={retournee} />
            {:else}
              <div class="dessin" aria-hidden="true">{@html dessin}</div>
            {/if}
          </div>

          {#if recto.recette}
            <div class="recette">
              <span class="etiquette">RECETTE</span>
              {#each recto.recette as r (r.symbole)}
                <span class="ingredient"><span class="ingredient-disque bd" style:background={r.fond} style:color={r.encre}>{r.symbole}</span>× {r.nombre}</span>
              {/each}
            </div>
            <div class="condition"><b>Condition :</b> {recto.condition}</div>
          {/if}

          {#if recto.revele}
            <div class="revele">
              <div class="bandeau-ligne">{recto.revele.ligne}</div>
              <div class="revele-texte">{@render texte(recto.revele.lignes)}</div>
            </div>
          {/if}

          <div class="stats" style:grid-template-columns={"repeat(" + recto.stats.length + ", minmax(0, 1fr))"}>
            {#each recto.stats as [nom, valeur] (nom)}
              <div class="stat"><div class="stat-nom">{nom}</div><div class="stat-valeur">{valeur}</div></div>
            {/each}
          </div>

          <div class="capacites">
            {#each recto.capacites as c (c.nom)}
              <div class="capacite">
                <div class="capacite-titre">
                  <span class="capacite-type" class:attaque={c.attaque}>{c.type}</span>
                  <span class="capacite-nom bd">{c.nom}</span>
                </div>
                <div class="capacite-texte">{@render texte(c.lignes)}</div>
              </div>
            {/each}
          </div>

          {#if recto.citation}<div class="citation au-recto">« {recto.citation} »</div>{/if}
          {@render pied(recto.pied, recto.piedDroite)}
        </div>
      </article>

      <!-- ================= LE VERSO ================= -->
      {#if verso}
        <article class="face verso" style:background={verso.couleur} aria-label={"Carte " + recto.nom + ", verso : la fiche de révision"} inert={!retournee}>
          <div class="panneau" bind:this={panneauVerso}>
            <div class="bandeau">
              <div class="bandeau-titre">
                <span class="bandeau-nom bd">{verso.titre}</span>
                {#if verso.element}<span class="bandeau-element">{verso.element}</span>{/if}
                {#if verso.sousTitre}<span class="bandeau-sous-titre">{verso.sousTitre}</span>{/if}
              </div>
              {#if verso.ligne}<div class="bandeau-ligne">{verso.ligne}</div>{/if}
            </div>

            {#each verso.sections as s (s.titre)}
              <div class="section {s.style}">
                <div class="section-titre" style:color={s.encreDuTitre}>{s.titre}</div>
                <div class="section-texte">{@render texte(s.lignes)}</div>
              </div>
            {/each}

            {#if verso.citation}<div class="citation">« {verso.citation} »</div>{/if}
            {@render pied(verso.pied, verso.piedDroite)}
          </div>
        </article>
      {/if}
    </div>
  </div>

  {#if verso}
    <button type="button" class="retourner" onclick={retourner}>
      <span aria-hidden="true">↻</span> {retournee ? "Revoir le recto" : "Retourner la carte"}
    </button>
  {/if}

  <!-- Sous une carte de molécule : passer de la 3D au dessin imprimé, et inversement.
       Caché quand c'est le verso qu'on regarde : l'illustration est de l'autre côté. -->
  {#if modele && !retournee}
    <button type="button" class="changer-de-vue" onclick={changerDeVue}>
      {en3D ? "Voir le dessin de la carte" : "Voir la molécule en 3D"}
    </button>
  {/if}
</div>

<style>
  /* Les couleurs des cartes imprimées (gabarit _base.html). Elles ne suivent pas le thème. */
  .chimiodex-carte {
    --encre-carte: #141210;
    --papier: #fffaf0;
    --gris-carte: #4a3f33;
    --rouge-carte: #b3261e;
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
    « perspective » donne de la profondeur au retournement : sans elle, la carte
    s'aplatirait au lieu de tourner.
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
    aspect-ratio: 800 / 1120;     /* le format des cartes imprimées, 63 × 88 mm */
    transform-style: preserve-3d; /* les deux faces tournent ensemble, dos à dos */
    transition: transform 0.6s;
    color: var(--encre-carte);
    font-family: "Atkinson Hyperlegible", Verdana, "DejaVu Sans", sans-serif;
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
    padding: calc(18 * var(--u));
    /* La carte imprimée a les coins carrés, pour le massicot. À l'écran, rien à couper :
       les coins sont arrondis, comme ceux d'une carte à jouer. */
    border-radius: calc(30 * var(--u));
    box-shadow: 0 1px 2px rgb(20 18 16 / 0.35), 0 4px 12px rgb(20 18 16 / 0.2);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .verso { transform: rotateY(180deg); }

  /*
    LE PANNEAU. --t est l'unité des textes et des espaces : l'unité du gabarit, multipliée
    par l'échelle --e que la fonction ajuster() choisit. Les traits, eux, gardent --u.
  */
  .panneau {
    --e: 1;
    --i: 1;
    --v: 1;
    --t: calc(var(--u) * var(--e));
    flex-grow: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: calc(12 * var(--t));
    padding: calc(20 * var(--t)) calc(22 * var(--u));
    background: var(--papier);
    border: max(1.5px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(22 * var(--u));
    overflow: hidden;
  }

  /* La police des titres, celle des bandes dessinées. */
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
    letter-spacing: calc(1.5 * var(--t));
    line-height: 1;
  }
  /* Un indice de formule : un chiffre ordinaire, plus petit et abaissé. */
  .bd sub {
    font-size: 0.62em;
    vertical-align: baseline;
    position: relative;
    top: 0.22em;
    line-height: 0;
  }

  /* Les petites étiquettes en capitales grises : POINTS, RECETTE. */
  .etiquette {
    font-size: max(8.5px, calc(16 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1 * var(--t));
    color: var(--gris-carte);
  }

  /* ---- Le haut : les pastilles à gauche, le coin à droite ---- */
  .haut {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(10 * var(--t));
  }
  .pastilles {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8 * var(--t));
  }
  .pastille {
    padding: calc(4 * var(--t)) calc(14 * var(--t));
    border: max(1.2px, calc(3 * var(--u))) solid var(--encre-carte);
    border-radius: 999px;
    font-size: max(8.5px, calc(19 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1.5 * var(--t));
    white-space: nowrap;
  }
  .coin {
    font-size: max(9px, calc(24 * var(--t)));
    font-weight: 700;
    text-align: right;
  }
  .points {
    display: flex;
    align-items: center;
    gap: calc(8 * var(--t));
  }
  .points-disque {
    display: flex;
    align-items: center;
    justify-content: center;
    width: calc(54 * var(--t));
    height: calc(54 * var(--t));
    border: max(1.2px, calc(3.5 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    background: var(--dore);
    font-size: calc(32 * var(--t));
    letter-spacing: 0;
  }

  .revelation {
    margin-top: calc(-6 * var(--t));
    font-size: max(9px, calc(18 * var(--t)));
    font-style: italic;
    color: var(--gris-carte);
  }

  /* ---- Le nom, la formule, le surnom ---- */
  .titre {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: calc(4 * var(--t)) calc(14 * var(--t));
  }
  .nom {
    font-size: calc(62 * var(--t));
    letter-spacing: calc(2 * var(--t));
    line-height: 0.95;
  }
  .sous-titre {
    font-size: calc(34 * var(--t));
    color: var(--rouge-carte);
  }
  /* Carte de molécule : la formule est poussée à droite, le surnom passe à la ligne. */
  .formule {
    margin-left: auto;
    font-size: calc(48 * var(--t));
    white-space: nowrap;
  }
  .molecule .nom { font-size: calc(56 * var(--t)); }
  .molecule .sous-titre { flex-basis: 100%; font-size: calc(31 * var(--t)); }

  /* ---- Le dessin ---- */
  .illus {
    flex-shrink: 0;
    height: calc(352 * var(--u) * var(--i));
    display: flex;
    align-items: center;
    justify-content: center;
    border: max(1.5px, calc(4 * var(--u))) solid var(--encre-carte);
    border-radius: calc(18 * var(--u));
    overflow: hidden;
  }
  .molecule .illus { height: calc(292 * var(--u) * var(--i)); }
  .dessin {
    width: 100%;
    height: 100%;
  }
  /* :global : le dessin est posé par {@html}, Svelte ne le « voit » pas dans ce fichier. */
  .illus :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* ---- La recette d'une molécule ---- */
  .recette {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: calc(8 * var(--t)) calc(10 * var(--t));
  }
  .ingredient {
    display: inline-flex;
    align-items: center;
    gap: calc(7 * var(--t));
    padding: calc(4 * var(--t)) calc(13 * var(--t)) calc(4 * var(--t)) calc(4 * var(--t));
    border: max(1.2px, calc(2.5 * var(--u))) solid var(--encre-carte);
    border-radius: 999px;
    background: #ffffff;
    font-size: calc(23 * var(--t));
    font-weight: 700;
    white-space: nowrap;
  }
  .ingredient-disque {
    display: flex;
    align-items: center;
    justify-content: center;
    width: calc(34 * var(--t));
    height: calc(34 * var(--t));
    border: max(1px, calc(2.5 * var(--u))) solid var(--encre-carte);
    border-radius: 50%;
    font-size: calc(21 * var(--t));
    letter-spacing: 0;
  }
  .condition {
    margin-top: calc(-4 * var(--t));
    font-size: calc(23 * var(--t));
    line-height: 1.25;
  }

  /* ---- Le bandeau noir : « ce que la carte révèle » au recto, le titre au verso ---- */
  .revele, .bandeau {
    display: flex;
    flex-direction: column;
    gap: calc(4 * var(--t));
    background: var(--encre-carte);
    color: #fdf3e8;
  }
  .revele {
    padding: calc(10 * var(--t)) calc(16 * var(--t));
    border-radius: calc(14 * var(--u));
  }
  .revele-texte {
    font-size: calc(24 * var(--t));
    line-height: 1.28;
  }
  .bandeau {
    padding: calc(14 * var(--t)) calc(18 * var(--t));
    border-radius: calc(18 * var(--u));
  }
  .bandeau-titre {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: calc(4 * var(--t)) calc(14 * var(--t));
  }
  .bandeau-nom {
    font-size: calc(44 * var(--t));
    letter-spacing: calc(2 * var(--t));
  }
  .bandeau-element {
    align-self: center;
    padding: calc(2 * var(--t)) calc(10 * var(--t));
    border: max(1px, calc(2 * var(--u))) solid var(--encre-carte);
    border-radius: 999px;
    background: #ece6da;
    color: var(--encre-carte);
    font-size: max(8.5px, calc(18 * var(--t)));
    font-weight: 700;
    white-space: nowrap;
  }
  .bandeau-sous-titre {
    font-size: calc(26 * var(--t));
    font-weight: 700;
  }
  .bandeau-ligne {
    font-size: max(8.5px, calc(19 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1.5 * var(--t));
    color: var(--dore);
  }

  /* ---- Les trois caractéristiques ---- */
  .stats {
    display: grid;
    gap: calc(10 * var(--t));
  }
  .stat {
    min-width: 0;
    padding: calc(8 * var(--t)) calc(12 * var(--t));
    border: max(1.2px, calc(3 * var(--u))) solid var(--encre-carte);
    border-radius: calc(14 * var(--u));
    background: #ffffff;
  }
  .stat-nom {
    font-size: max(8.5px, calc(16 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1 * var(--t));
    color: var(--gris-carte);
  }
  .stat-valeur {
    font-size: calc(28 * var(--u) * var(--v));
    font-weight: 700;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  .molecule .stat-valeur { font-size: calc(25 * var(--u) * var(--v)); }

  /* ---- Les capacités ---- */
  .capacites {
    display: flex;
    flex-direction: column;
    gap: calc(12 * var(--t));
  }
  .capacite-titre {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: calc(4 * var(--t)) calc(12 * var(--t));
  }
  .capacite-type {
    padding: calc(3 * var(--t)) calc(10 * var(--t));
    border: max(1px, calc(2 * var(--u))) solid var(--encre-carte);
    border-radius: calc(8 * var(--u));
    background: #ece6da;
    font-size: max(8.5px, calc(17 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1.5 * var(--t));
    white-space: nowrap;
  }
  .capacite-type.attaque { background: #f7dcd9; }
  .capacite-nom { font-size: calc(40 * var(--t)); }
  .capacite-texte {
    font-size: calc(30 * var(--t));
    line-height: 1.28;
  }
  .molecule .capacite-nom { font-size: calc(34 * var(--t)); }
  .molecule .capacite-texte { font-size: calc(26 * var(--t)); }

  /* ---- Les encadrés du verso ---- */
  .section {
    display: flex;
    flex-direction: column;
    gap: calc(4 * var(--t));
    padding: calc(10 * var(--t)) calc(16 * var(--t));
    border: max(1.2px, calc(3 * var(--u))) solid var(--encre-carte);
    border-radius: calc(16 * var(--u));
  }
  .section.blanc { background: #ffffff; }
  .section.vert { background: #e3efe2; }
  .section.jaune { background: #fff3d6; }
  .section.rouge { background: #f7dcd9; }
  .section.bleu { background: #dde8f3; }
  .section.gris { background: #ece6da; }
  .section-titre {
    font-size: max(8.5px, calc(19 * var(--t)));
    font-weight: 700;
    letter-spacing: calc(1.5 * var(--t));
  }
  .section-texte {
    font-size: calc(26 * var(--t));
    line-height: 1.3;
  }

  .citation {
    padding: calc(2 * var(--t)) calc(6 * var(--t));
    font-size: calc(25 * var(--t));
    font-style: italic;
    line-height: 1.35;
  }
  /* Au recto d'une molécule, la citation est plus discrète, juste au-dessus du pied. */
  .citation.au-recto {
    font-size: calc(22 * var(--t));
    line-height: 1.3;
    color: var(--gris-carte);
  }

  /* ---- Le pied : il occupe la place qui reste et se colle en bas ---- */
  .pied-zone {
    flex-grow: 1;
    display: flex;
    align-items: flex-end;
  }
  .pied {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(10 * var(--t));
    padding-top: calc(10 * var(--t));
    border-top: max(1.2px, calc(3 * var(--u))) solid var(--encre-carte);
    /* Le pied reste petit : il ne grossit pas avec les autres textes (min(--e, 1)). */
    font-size: max(8.5px, calc(19 * var(--u) * min(var(--e), 1)));
    color: var(--gris-carte);
  }
  .pied-droite {
    font-weight: 700;
    text-align: right;
  }

  /* ---- Les boutons sous la carte : la retourner, changer de vue (3D ou dessin) ---- */
  .retourner, .changer-de-vue {
    min-height: 40px;
    padding: 6px 14px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--action);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .retourner:focus-visible, .changer-de-vue:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }
</style>
