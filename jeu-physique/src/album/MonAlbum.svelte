<!--
  « MON ALBUM » : L'ÉCRAN (19 décembre 2026, V2-C, le troisième lieu)
  ===================================================================
  PROCHAINE-TRANCHE.md du 19/12, partie C. Toutes les cartes gagnées, sur une seule page, île par île
  (le calcul est dans album.js). De haut en bas :
    - le retour vers « Aujourd'hui », le titre, et une ligne de bilan : « Tu as gagné 5 cartes, sur
      2 îles. » Ni classement, ni pourcentage, ni barre ;
    - une section par île commencée : sa pastille, son nom, un petit « n / m » discret ; puis ses
      anciennes cartes gagnées en grille, et ses briques par lignée (RangeesDeBriques, réemployé tel
      quel : repli, dépli, emboîtement) ;
    - « À lire » (26 décembre 2026, V3) : les cartes des notions de la classe qui n'ont pas encore d'étape,
      par île d'accueil. Lue, une carte quitte cette liste et entre dans l'album, en gris. La section
      n'existe que s'il reste une carte que ce joueur a le droit de voir (lectures.svelte.js) ;
    - l'album vide : un mot doux, sans bouton qui pousse.

      <MonAlbum auRevenir={…} />

  TOUCHER UNE CARTE l'ouvre en grand, dans une boîte posée par-dessus l'écran : le bloc « enGrand »
  de la fiche d'île (FicheDeLIle.svelte), repris. Une brique gagnée se retourne et ses tenons se
  touchent (BriqueQuiGlisse) ; une ancienne carte gagnée se retourne ; une brique pas encore gagnée
  (un ancêtre pâle d'une rangée) reste de dos, et la boîte dit à quelle étape elle se gagne.

  UN LIEU CALME : pas de brique fraîche qui descend (elle appartient à la fiche, juste après le
  gain), pas de score, pas de verrou. Les dessins (figures.js) arrivent après la page : l'album
  s'affiche d'abord sans eux. Les polices sont celles du jeu, sans réseau.
-->
<script>
  import { onMount } from "svelte";
  import "../polices/polices-brique.css";
  import CarteDuJeu from "../composants/CarteDuJeu.svelte";
  import Brique from "../composants/Brique.svelte";
  import BriqueQuiGlisse from "../composants/BriqueQuiGlisse.svelte";
  import RangeesDeBriques from "../composants/RangeesDeBriques.svelte";
  import PastilleDIle from "../ocean/PastilleDIle.svelte";
  import { ILE, carteDeLEtape, etapesDeLIle } from "../ocean/ocean.js";
  import { briqueDeLaNotion, notionPrincipale, estUneBrique } from "../ocean/brique.js";
  import { progression } from "../lib/progression.svelte.js";
  import { hote } from "../lib/hote.svelte.js";
  import { journal } from "../lib/journal.svelte.js";
  import { collectionAvec } from "../lib/chimiodex-collection.js";
  import { traversesAvecLeLabo } from "../carte/laboratoire.js";
  import { traversesAvecLesParentheses } from "../carte/parentheses.js";
  import { monAlbum, aLire, plusLoinQueMaClasse } from "./album.js";
  import { lectures } from "./lectures.svelte.js";
  import { depot } from "../lib/depot.svelte.js";

  let {
    auRevenir,    // revient à l'accueil (« Aujourd'hui »)
  } = $props();

  // ---- Ce que l'enfant a traversé : le même calcul que l'océan (Ocean.svelte) ----
  let collection = $derived(collectionAvec(journal.cartes));
  let traverses = $derived(traversesAvecLesParentheses(traversesAvecLeLabo(progression.traverses, collection), hote.lecture));
  let album = $derived(monAlbum(traverses, lectures.lecture));
  // « À lire » : les cartes de sa classe ; sans classe (un parent), toutes celles qu'il peut voir.
  let lire = $derived(aLire(depot.vue.classe, lectures.lecture));
  let combienALire = $derived(lire.reduce((n, ile) => n + ile.cartes.length, 0));
  // « Plus loin que ma classe » (31 décembre 2026) : les cartes des classes d'après, repliées sous celles de la classe.
  let plusLoin = $derived(plusLoinQueMaClasse(depot.vue.classe, lectures.lecture));
  let combienPlusLoin = $derived(plusLoin.reduce((n, classe) => n + classe.iles.reduce((m, ile) => m + ile.cartes.length, 0), 0));
  let sectionALire = $state();

  // ---- Les dessins des cartes, chargés après la page (comme dans l'océan) ----
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("../ocean/figures.js").then((module) => { figures = module.FIGURES; degrades = module.DEGRADES; });
  });
  // Les dégradés des dessins, posés une fois dans la page (ce code vient du programme lui-même).
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  // ---- La carte ouverte en grand (le bloc « enGrand » de FicheDeLIle.svelte) ----
  let ouverte = $state(null);       // le nom de l'étape de la carte ouverte, ou null
  let retournee = $state(false);    // la carte ouverte montre-t-elle son verso ?
  let boite = $state();             // la boîte <dialog>
  let enGrand = $derived.by(() => {
    if (ouverte === null) return null;
    const carte = carteDeLEtape(ouverte);
    if (carte === null) return null;
    const etape = etapesDeLIle(carte.ile).find((e) => e.nom === carte.etape) ?? { numero: "?", titre: carte.titre, construite: false };
    const section = album.sections.find((s) => s.cle === carte.ile);
    return { carte, etape, gagnee: traverses.includes(carte.etape), ileEnBriques: section?.ileEnBriques ?? false };
  });

  function ouvrir(etape) {
    retournee = false;
    ouverte = etape;
  }
  function fermer() {
    ouverte = null;
    notionOuverte = null;
  }
  // LA CARTE D'UNE NOTION (26 décembre 2026) : la même boîte. La refermer, c'est l'avoir lue : c'est
  // BriqueQuiGlisse qui le dit (« auLire »), en disparaissant avec la boîte.
  let notionOuverte = $state(null);   // la clé de la notion ouverte, ou null
  let laNotion = $derived(notionOuverte === null ? null : briqueDeLaNotion(notionOuverte, traverses, lectures.lecture));
  function ouvrirUneNotion(cle) {
    ouverte = null;
    notionOuverte = cle;
  }

  // Ouvre ou ferme la boîte quand « ouverte » change.
  $effect(() => {
    if (!boite) return;
    const quelqueChose = ouverte !== null || notionOuverte !== null;
    if (quelqueChose && !boite.open) boite.showModal();
    if (!quelqueChose && boite.open) boite.close();
  });

  // Un clic sur le fond sombre, commencé ET fini à côté de la boîte, la ferme (comme la fiche d'île).
  function estSurLeFond(evenement) {
    if (evenement.target !== boite) return false;
    const cadre = boite.getBoundingClientRect();
    return evenement.clientX < cadre.left || evenement.clientX > cadre.right || evenement.clientY < cadre.top || evenement.clientY > cadre.bottom;
  }
  let appuiSurLeFond = false;
  function clicSurLeFond(evenement) {
    if (appuiSurLeFond && estSurLeFond(evenement)) fermer();
    appuiSurLeFond = false;
  }
</script>

{@html blocDesDegrades}
<div class="album">
  <header>
    <button type="button" class="retour" onclick={auRevenir}>← Aujourd'hui</button>
    <h1>Mon album</h1>
    {#if album.gagnees > 0}
      <p class="bilan">Tu as gagné <strong>{album.gagnees}</strong> {album.gagnees > 1 ? "cartes" : "carte"}, sur <strong>{album.ilesCommencees}</strong> {album.ilesCommencees > 1 ? "îles" : "île"}.</p>
    {/if}
    {#if album.lues > 0}
      <p class="lues-en-tout"><strong>{album.lues}</strong> {album.lues > 1 ? "cartes lues, pas encore jouées" : "carte lue, pas encore jouée"}.</p>
    {/if}
    <!-- Le raccourci vers « À lire ». Dans un album vide, la section est déjà sous les yeux. -->
    {#if combienALire > 0 && album.sections.length > 0}
      <button type="button" class="retour vers-a-lire" onclick={() => sectionALire?.scrollIntoView({ block: "start" })}>À lire : {combienALire} {combienALire > 1 ? "cartes" : "carte"} ↓</button>
    {/if}
  </header>

  {#if album.sections.length === 0}
    <p class="vide">Ton album est vide pour l'instant. Gagne ta première carte, et elle viendra s'y poser.</p>
  {:else}
    {#each album.sections as section (section.cle)}
      <section class="ile" style:--k={section.couleur} aria-labelledby={"ile-" + section.cle}>
        <h2 id={"ile-" + section.cle}>
          <PastilleDIle ile={ILE[section.cle]} taille={30} />
          <span class="nom">{section.nom}</span>
          {#if section.gagnees > 0}<span class="compte" aria-label={section.gagnees + " " + (section.gagnees > 1 ? "cartes gagnées" : "carte gagnée") + " sur " + section.total}>{section.gagnees} / {section.total}</span>{/if}
        </h2>
        {#if section.grille.length > 0}
          <ul class="cartes">
            {#each section.grille as carte (carte.etape)}
              <li>
                <button type="button" class="case" data-etape={carte.etape} aria-label={"Carte « " + carte.titre + " » : la voir en grand"} onclick={() => ouvrir(carte.etape)}>
                  <CarteDuJeu {carte} figure={figures?.[carte.etape] ?? null} taille="auto" />
                </button>
              </li>
            {/each}
          </ul>
        {/if}
        {#if section.rangees.length > 0}
          <RangeesDeBriques rangees={section.rangees} {figures} ileEnBriques={section.ileEnBriques} auOuvrir={ouvrir} auOuvrirUneNotion={ouvrirUneNotion} />
        {/if}
        {#if section.lues.length > 0}
          <!-- Les cartes grises que rien, dans cette île, ne relie encore à une rangée. -->
          <ul class="lues">
            {#each section.lues as lue (lue.cle)}
              <li>
                <button type="button" class="case" data-lue={lue.cle} aria-label={"Carte « " + lue.carte.titre + " », lue, pas encore jouée : la relire"} onclick={() => ouvrirUneNotion(lue.cle)}>
                  <Brique carte={lue.carte} etat="lue" taille="vignette" />
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/each}
  {/if}

  <!-- Les cartes d'une île, des noms à toucher. Sert à « À lire » et à « Plus loin que ma classe ». -->
  {#snippet uneIleALire(ile)}
    <div class="ile-a-lire" style:--k={ile.couleur}>
      <h4><PastilleDIle ile={ILE[ile.cle]} taille={24} /> {ile.nom}</h4>
      <ul>
        {#each ile.cartes as carte (carte.notion)}
          <li><button type="button" data-a-lire={carte.notion} onclick={() => ouvrirUneNotion(carte.notion)}>{carte.titre}{#if !carte.validee}<span class="en-relecture">en relecture</span>{/if}</button></li>
        {/each}
      </ul>
    </div>
  {/snippet}

  {#if combienALire > 0 || combienPlusLoin > 0}
    <section class="a-lire" bind:this={sectionALire} aria-labelledby="titre-a-lire">
      <h2 id="titre-a-lire">À lire</h2>
      <p class="mot-d-a-lire">Ces notions n'ont pas encore d'étape à jouer, mais leur carte se lit déjà. Une fois lue, elle entre dans ton album, en gris.</p>
      {#each lire as ile (ile.cle)}
        {@render uneIleALire(ile)}
      {/each}
      {#if combienPlusLoin > 0}
        <!-- Repliée : la classe reste ce qu'on voit d'abord. Fermée, elle ne coûte rien à l'écran. -->
        <details class="plus-loin" data-plus-loin>
          <summary>Plus loin que ma classe <span class="combien">{combienPlusLoin} {combienPlusLoin > 1 ? "cartes" : "carte"}</span></summary>
          {#each plusLoin as classe (classe.cle)}
            <div class="classe-plus-loin" data-classe-plus-loin={classe.cle}>
              <h3>{classe.nom}</h3>
              {#each classe.iles as ile (ile.cle)}
                {@render uneIleALire(ile)}
              {/each}
            </div>
          {/each}
        </details>
      {/if}
    </section>
  {/if}
</div>

<!-- onclose : la boîte s'est fermée toute seule (touche Échap, bouton retour du téléphone). -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="couche" bind:this={boite} onclose={fermer} onpointerdown={(evenement) => (appuiSurLeFond = estSurLeFond(evenement))} onclick={clicSurLeFond} aria-labelledby="titre-de-la-carte-de-l-album">
  {#if enGrand !== null}
    <div class="contenu">
      <header class="tete-de-la-couche">
        <h2 id="titre-de-la-carte-de-l-album">{enGrand.gagnee || enGrand.ileEnBriques ? enGrand.carte.titre : "Carte de l'étape " + enGrand.etape.numero}</h2>
        <button type="button" class="fermer" onclick={fermer}>Fermer</button>
      </header>
      {#if enGrand.gagnee && estUneBrique(enGrand.carte)}
        <!-- Une brique gagnée, en grand : elle se retourne, et ses tenons mènent le long de sa lignée. -->
        <BriqueQuiGlisse depart={briqueDeLaNotion(notionPrincipale(enGrand.carte.etape).cle, traverses)} {figures} traversees={traverses} lecture={lectures.lecture} auLire={lectures.noter} retournable />
      {:else if enGrand.gagnee}
        <CarteDuJeu carte={enGrand.carte} figure={figures?.[enGrand.carte.etape] ?? null} retournable bind:retournee />
      {:else}
        <div class="petite-carte"><CarteDuJeu carte={enGrand.carte} figure={figures?.[enGrand.carte.etape] ?? null} cachee jouable={enGrand.etape.construite} ileEnBriques={enGrand.ileEnBriques} taille="auto" /></div>
        <p class="comment">
          Elle se gagne à l'étape {enGrand.etape.numero} de l'île, « {enGrand.etape.titre} ».
          {#if enGrand.etape.construite}Cette étape se joue sur la carte.{:else}Cette étape est en construction.{/if}
        </p>
      {/if}
    </div>
  {:else if laNotion?.sorte === "notion"}
    <div class="contenu" data-notion-ouverte={notionOuverte}>
      <header class="tete-de-la-couche">
        <h2 id="titre-de-la-carte-de-l-album">{laNotion.carte.titre}</h2>
        <button type="button" class="fermer" onclick={fermer}>Fermer</button>
      </header>
      <BriqueQuiGlisse depart={laNotion} {figures} traversees={traverses} lecture={lectures.lecture} auLire={lectures.noter} retournable />
    </div>
  {/if}
</dialog>

<style>
  .album {
    display: grid; gap: 18px; max-width: 620px; margin: 0 auto; padding: calc(16px + env(safe-area-inset-top)) 16px 32px;
    font-family: "Literata", Georgia, serif; color: var(--encre);
  }
  header { display: grid; gap: 6px; justify-items: start; }
  .retour {
    min-height: 44px; padding: 6px 14px; border: 2px solid var(--trait); border-radius: 999px; background: var(--carte);
    color: var(--action); font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 15px; font-weight: 700; cursor: pointer;
  }
  h1 { margin: 4px 0 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 34px; line-height: 1.05; }
  .bilan, .lues-en-tout, .mot-d-a-lire, .vide { margin: 0; font-size: 16px; line-height: 1.45; color: var(--encre-douce); }
  .bilan strong, .lues-en-tout strong, .mot-d-a-lire strong { color: var(--encre); }
  .vide { padding: 16px; border: 2px dashed var(--trait); border-radius: 18px; }

  /* Une île : un bloc calme, liseré à sa couleur. */
  .ile { display: grid; gap: 12px; min-width: 0; padding: 14px 14px 16px; border: 2px solid var(--trait); border-left: 8px solid var(--k); border-radius: 18px; background: var(--carte); }
  .ile h2 { display: flex; align-items: center; gap: 10px; margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 20px; line-height: 1.15; }
  .nom { flex: 1; min-width: 0; }
  .compte { flex: none; font-size: 14px; font-weight: 600; color: var(--encre-douce); font-variant-numeric: tabular-nums; }

  /* Les anciennes cartes gagnées : la grille de la fiche d'île. */
  .cartes { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 12px 10px; }
  .case { display: block; width: 100%; padding: 0; border: 0; border-radius: 8px; background: none; cursor: pointer; }

  /* Les cartes grises : la largeur d'une rangée de briques. */
  .lues { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 18px 14px; }
  .lues li { width: min(calc(50% - 7px), 230px); }
  /* Une carte lue hors de l'écran n'est ni mise en place ni peinte : un élève de terminale en a jusqu'à 169,
     chacune avec son dessin (31 décembre 2026). 300px : la hauteur d'une vignette, tant qu'elle n'est pas mesurée. */
  .lues li { content-visibility: auto; contain-intrinsic-size: auto 300px; }

  /* « À lire » : des noms à toucher, rangés par île d'accueil. */
  .a-lire { display: grid; gap: 14px; min-width: 0; padding: 14px 14px 16px; border: 2px dashed var(--trait); border-radius: 18px; scroll-margin-top: calc(12px + env(safe-area-inset-top)); }
  .a-lire h2, .a-lire h3, .a-lire h4 { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; line-height: 1.15; }
  .a-lire h2 { font-size: 24px; }
  .a-lire h3 { font-size: 19px; }
  .a-lire h4 { display: flex; align-items: center; gap: 8px; font-size: 16px; }
  /* « Plus loin que ma classe » : repliée, par classe puis par île. */
  .plus-loin { border-top: 2px dashed var(--trait); padding-top: 12px; }
  .plus-loin summary { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-height: 44px; cursor: pointer; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 18px; font-weight: 800; }
  .plus-loin summary .combien { font-size: 14px; font-weight: 600; color: var(--encre-douce); }
  .plus-loin[open] summary { margin-bottom: 10px; }
  .classe-plus-loin { display: grid; gap: 12px; }
  .classe-plus-loin + .classe-plus-loin { margin-top: 18px; }
  summary:focus-visible { outline: 3px solid var(--action); outline-offset: 3px; }
  .ile-a-lire { display: grid; gap: 8px; }
  .a-lire ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
  .a-lire li button {
    display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; min-height: 44px; padding: 6px 12px; border: 2px solid var(--trait); border-left: 6px solid var(--k);
    border-radius: 12px; background: var(--carte); color: var(--encre); font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 15px; font-weight: 600; text-align: left; cursor: pointer;
  }
  .en-relecture { font-size: 12px; font-weight: 600; color: var(--encre-douce); }

  button:focus-visible { outline: 3px solid var(--action); outline-offset: 3px; }

  /* ---- La boîte de la carte en grand (celle de la fiche d'île) ---- */
  .couche {
    width: min(100vw - 24px, 420px); max-width: none;
    max-height: calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    padding: 0; border: 0; border-radius: 18px; background: var(--fond); color: var(--encre); overflow-y: auto;
  }
  .couche::backdrop { background: rgb(31 36 48 / 0.55); }
  .contenu { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 14px 16px 18px 16px; }
  .tete-de-la-couche { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; }
  .tete-de-la-couche h2 { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 18px; font-weight: 700; line-height: 1.2; }
  .fermer {
    flex: none; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px;
    background: transparent; color: var(--action); font-size: 15px; font-weight: 600; cursor: pointer;
  }
  .petite-carte { width: 60%; }
  .comment { margin: 0; text-align: center; }
</style>
