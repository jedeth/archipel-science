<!--
  LA FICHE D'UNE ÎLE
  ==================
  Le dernier niveau de l'océan : tout ce qu'on sait d'une île.
    - son nom, son archipel, ce qu'elle raconte ;
    - ce qu'on y fera, si elle n'est pas encore construite ;
    - ses étapes, dans l'ordre du sentier, avec leur niveau et leur état ;
    - ses cartes à collectionner : de face si elles sont gagnées, de dos sinon.

      <FicheDeLIle cle="parts" {traverses} {figures} auVoirLaCarte={…} />

  Toucher une carte l'ouvre en grand, dans une boîte posée par-dessus l'écran. Une carte
  gagnée s'y retourne. Une carte pas encore gagnée y reste de dos, et la boîte dit à quelle
  étape elle se gagne.

  <dialog> est la boîte que le navigateur prévoit pour cela. Ouverte par showModal(), elle
  passe devant tout le reste, retient le clavier à l'intérieur, se ferme par la touche
  Échap, et rend la main au bouton qui l'a ouverte.
-->
<script>
  import CarteDuJeu from "../composants/CarteDuJeu.svelte";
  import BriqueQuiGlisse from "../composants/BriqueQuiGlisse.svelte";
  import RangeesDeBriques from "../composants/RangeesDeBriques.svelte";
  import PastilleDIle from "./PastilleDIle.svelte";
  import { ILE, ARCHIPEL, NIVEAUX, FAMILLES, CHAMPS, estDansLeJeu, etapesDeLIle, cartesDeLIle, compter } from "./ocean.js";
  import Poignee from "../relecture/Poignee.svelte";
  // L'album par rangées (MOULE-DE-LA-BRIQUE.md, tranche M3) : les cartes au moule de la brique.
  import { rangeesDeLIle, ileToutEnBriques, briqueDeLaNotion, notionPrincipale, estUneBrique } from "./brique.js";
  import { progression } from "../lib/progression.svelte.js";
  import { peutEntrer } from "../monde/zoom.js";
  // Les cartes des notions qui n'ont pas encore d'étape (26 décembre 2026) : lues, et à lire.
  import { lectures } from "../album/lectures.svelte.js";

  let {
    cle,             // la clé de l'île ("parts")
    traverses,       // la liste des étapes traversées
    figures,         // les dessins des cartes (FIGURES de figures.js), ou null s'ils chargent encore
    auVoirLaCarte    // la fonction à appeler pour entrer dans l'île (le zoom avant vers la carte) : on lui donne sa clé
  } = $props();

  let ile = $derived(ILE[cle]);
  let archipel = $derived(ARCHIPEL[ile.archipel]);
  let dansLeJeu = $derived(estDansLeJeu(cle));

  // Les étapes, avec leur état : « traversee », « ajouer » (elle se joue) ou « chantier ».
  let etapes = $derived(
    etapesDeLIle(cle).map((etape) => ({
      ...etape,
      etat: traverses.includes(etape.nom) ? "traversee" : etape.construite ? "ajouer" : "chantier",
    })),
  );
  let construites = $derived(etapes.filter((etape) => etape.construite).length);

  // Les cartes, chacune avec son étape et ce qu'on sait d'elle.
  let cartes = $derived(
    cartesDeLIle(cle).map((carte) => ({
      carte,
      etape: etapes.find((etape) => etape.nom === carte.etape),
      gagnee: traverses.includes(carte.etape),
    })),
  );
  let gagnees = $derived(cartes.filter((c) => c.gagnee).length);

  // L'ALBUM PAR RANGÉES (tranche M3). Les cartes au moule de la brique se rangent par lignée ;
  // les autres gardent leur grille. Une île mêlée montre la grille, puis les rangées.
  let toutesLesCartes = $derived(cartesDeLIle(cle));
  let ileEnBriques = $derived(ileToutEnBriques(toutesLesCartes));
  let album = $derived(rangeesDeLIle(toutesLesCartes, traverses, etapes.filter((e) => e.construite).map((e) => e.nom), lectures.lecture));
  let grille = $derived(cartes.filter((c) => !estUneBrique(c.carte)));
  // L'étape que l'enfant vient de traverser : sa brique descend sur sa rangée en arrivant ici.
  let derniere = $derived(progression.dernier);

  // La phrase d'état de l'île, sous son nom.
  let etat = $derived(
    !dansLeJeu ? "En préparation : rien ne s'y joue encore."
    : construites === 0 ? "Sur la carte du jeu : ses étapes sont en construction."
    : construites === etapes.length ? "Sur la carte du jeu : toutes ses étapes se jouent."
    : "Sur la carte du jeu : " + compter(construites, "étape") + " sur " + etapes.length + (construites > 1 ? " se jouent." : " se joue."),
  );

  // ---- La carte ouverte en grand ----------------------------------------------
  let ouverte = $state(null);       // le nom de l'étape de la carte ouverte, ou null
  let retournee = $state(false);    // la carte ouverte montre-t-elle son verso ?
  let boite = $state();             // la boîte <dialog>
  let enGrand = $derived(cartes.find((c) => c.carte.etape === ouverte) ?? null);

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

  /**
    Dit si un appui ou un clic tombe sur le fond sombre, à côté de la boîte.
    Reçoit : l'événement de la souris ou du doigt.
    Renvoie : true ou false.
    Le fond sombre fait partie de <dialog> : la cible est alors la boîte elle-même. Mais
    c'est vrai aussi de sa bordure : on regarde donc en plus si le point est hors du
    rectangle de la boîte.
  */
  function estSurLeFond(evenement) {
    if (evenement.target !== boite) return false;
    const cadre = boite.getBoundingClientRect();
    return evenement.clientX < cadre.left || evenement.clientX > cadre.right || evenement.clientY < cadre.top || evenement.clientY > cadre.bottom;
  }

  // Un clic à côté de la boîte la ferme, s'il a commencé ET fini sur le fond : un doigt
  // posé sur la carte puis glissé dehors ne ferme rien.
  let appuiSurLeFond = false;
  function clicSurLeFond(evenement) {
    if (appuiSurLeFond && estSurLeFond(evenement)) fermer();
    appuiSurLeFond = false;
  }
</script>

<article class="fiche" style="--k: {ile.couleur};">
  <header class="tete">
    <PastilleDIle {ile} taille={64} etoile={construites > 0} />
    <div class="noms">
      <span class="bandeau">{archipel.nom} · {CHAMPS[archipel.champ]}</span>
      <h2 class="bd">{ile.nom}</h2>
      <p class="sous">{ile.sous}</p>
    </div>
  </header>

  <p class="etat" class:dans-le-jeu={construites > 0} class:dessinee={dansLeJeu && construites === 0}>{etat}</p>

  <section>
    <h3>L'idée</h3>
    <p>{ile.idee}</p>
  </section>

  {#if ile.jeu !== null}
    <section>
      <h3>Ce qu'on y fera</h3>
      <p>{ile.jeu}</p>
      <!-- « Ce sera » tant que rien ne se joue sur l'île ; « C'est » dès qu'une étape se joue. -->
      <p class="petit">{construites > 0 ? "C'est" : "Ce sera"} {FAMILLES[ile.famille]}.</p>
    </section>
  {/if}

  <section>
    <h3>Les {etapes.length} étapes du sentier</h3>
    <ol class="etapes">
      {#each etapes as etape (etape.nom)}
        <li class={etape.etat}>
          <!-- La poignée de relecture : elle n'existe que pour un compte relecteur, et ne
               mène nulle part — elle ouvre le bandeau par-dessus (relecture/Poignee.svelte). -->
          <Poignee sur={`etape:${etape.nom}`} />
          <span class="numero">{etape.numero}</span>
          <span class="texte">
            <span class="titre">{etape.titre}</span>
            {#if etape.notion !== null}<span class="notion">{etape.notion}</span>{/if}
            <span class="marques">
              {#if etape.etiquette !== null}<span class="niveau">{etape.etiquette}</span>{/if}
              {#if etape.niveau !== null}<span class="niveau {etape.niveau}">{NIVEAUX[etape.niveau]}</span>{/if}
              <span class="etat-de-l-etape">
                {#if etape.etat === "traversee"}traversée{:else if etape.etat === "ajouer"}se joue sur la carte{:else}en construction{/if}
              </span>
            </span>
          </span>
        </li>
      {/each}
    </ol>
  </section>

  {#if cartes.length > 0}
    <section>
      <h3>{compter(cartes.length, "carte")} à gagner</h3>
      <p class="petit">
        {#if gagnees === 0}Une carte se gagne en traversant son étape.{:else}Tu en as {gagnees} sur {cartes.length}. Une carte se gagne en traversant son étape.{/if}
      </p>
      {#if grille.length > 0}
        <ul class="cartes">
          {#each grille as { carte, etape, gagnee } (carte.etape)}
            <li>
              <button
                type="button"
                class="case"
                data-etape={carte.etape}
                aria-label={gagnee ? "Carte « " + carte.titre + " » : la voir en grand" : "Carte de l'étape " + etape.numero + ", pas encore gagnée"}
                onclick={() => ouvrir(carte.etape)}
              >
                <CarteDuJeu {carte} figure={figures?.[carte.etape] ?? null} cachee={!gagnee} jouable={etape.construite} taille="auto" />
                <span class="legende">étape {etape.numero}</span>
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      <!-- Les briques, par lignée : la tête en haut, ce qu'elle réclame dessous, emboîtées. -->
      {#if album.rangees.length > 0}
        <div class="briques">
          {#if grille.length > 0}<p class="petit">Et {compter(album.rangees.reduce((n, r) => n + r.briques.length, 0), "brique")}, par lignée :</p>{/if}
          <RangeesDeBriques rangees={album.rangees} {figures} {ileEnBriques} {derniere} auOuvrir={ouvrir} auOuvrirUneNotion={ouvrirUneNotion} />
        </div>
      {/if}
    </section>
  {/if}

  <!-- Entrer dans l'île : le zoom avant vers la carte (un seul monde, 22 décembre 2026). Seulement pour
       une île où l'on joue : une île dessinée mais en construction garde l'océan, sans bouton. -->
  {#if peutEntrer(cle)}
    <div class="actions">
      <button type="button" class="bouton-principal" onclick={() => auVoirLaCarte(cle)}>Entrer sur l'île</button>
    </div>
  {/if}
</article>

<!-- onclose : la boîte s'est fermée toute seule (touche Échap, bouton retour du téléphone). -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="couche" bind:this={boite} onclose={fermer} onpointerdown={(evenement) => (appuiSurLeFond = estSurLeFond(evenement))} onclick={clicSurLeFond} aria-labelledby="titre-de-la-carte-ouverte">
  {#if enGrand !== null}
    <div class="contenu">
      <header class="tete-de-la-couche">
        <h2 id="titre-de-la-carte-ouverte">{enGrand.gagnee ? enGrand.carte.titre : "Carte de l'étape " + enGrand.etape.numero}</h2>
        <button type="button" class="fermer" onclick={fermer}>Fermer</button>
      </header>
      {#if enGrand.gagnee && estUneBrique(enGrand.carte)}
        <!-- Une brique gagnée, en grand : elle se retourne, et ses tenons se touchent (la
             brique voisine glisse à sa place : on parcourt la lignée du doigt). -->
        <BriqueQuiGlisse depart={briqueDeLaNotion(notionPrincipale(enGrand.carte.etape).cle, traverses)} {figures} traversees={traverses} lecture={lectures.lecture} auLire={lectures.noter} retournable />
      {:else if enGrand.gagnee}
        <CarteDuJeu carte={enGrand.carte} figure={figures?.[enGrand.carte.etape] ?? null} retournable bind:retournee />
      {:else}
        <div class="petite-carte"><CarteDuJeu carte={enGrand.carte} figure={figures?.[enGrand.carte.etape] ?? null} cachee jouable={enGrand.etape.construite} {ileEnBriques} taille="auto" /></div>
        <p class="comment">
          Elle se gagne à l'étape {enGrand.etape.numero}, « {enGrand.etape.titre} ».
          {#if enGrand.etape.construite}Cette étape se joue sur la carte.{:else}Cette étape est en construction.{/if}
        </p>
      {/if}
    </div>
  {:else if laNotion?.sorte === "notion"}
    <div class="contenu" data-notion-ouverte={notionOuverte}>
      <header class="tete-de-la-couche">
        <h2 id="titre-de-la-carte-ouverte">{laNotion.carte.titre}</h2>
        <button type="button" class="fermer" onclick={fermer}>Fermer</button>
      </header>
      <BriqueQuiGlisse depart={laNotion} {figures} traversees={traverses} lecture={lectures.lecture} auLire={lectures.noter} retournable />
    </div>
  {/if}
</dialog>

<style>
  .fiche {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 18px 16px 20px 16px;
    border-radius: 22px;
    border: 3px solid #141210;
    background: var(--carte);
    /* L'ombre décalée des cases de bande dessinée, à la couleur de l'île. */
    box-shadow: 6px 6px 0 var(--k);
  }
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
  }

  /* ---- La tête : la pastille et les noms ---- */
  .tete {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .noms {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-width: 0;
  }
  .bandeau {
    padding: 2px 10px;
    border-radius: 999px;
    background: var(--k);
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    text-shadow: 0 1px 1px rgb(20 18 16 / 0.35);
  }
  h2 {
    margin: 0;
    font-size: 34px;
    letter-spacing: 1px;
    line-height: 1;
    text-wrap: balance;
  }
  .sous {
    margin: 0;
    color: var(--encre-douce);
    font-weight: 600;
  }
  .etat {
    margin: 0;
    padding: 8px 12px;
    border-radius: 12px;
    border: 2px dashed var(--trait);
    font-size: 14px;
    font-weight: 600;
    color: var(--encre-douce);
  }
  .etat.dans-le-jeu {
    border: 2px solid #f2b705;
    background: #fff6d8;
    color: var(--encre);
  }
  /* Dessinée sur la carte, sans étape à jouer : un trait plein, sans le doré, que l'on
     garde pour les îles où l'on joue. */
  .etat.dessinee {
    border-style: solid;
    color: var(--encre);
  }

  section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
  }
  h3 {
    margin: 0;
    font-size: 13px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--encre-douce);
  }
  section p {
    margin: 0;
    max-width: 62ch;
  }
  .petit {
    font-size: 14px;
    color: var(--encre-douce);
  }

  /* ---- Les briques, par rangées (tranche M3) ---- */
  .briques { display: flex; flex-direction: column; gap: 8px; min-width: 0; }

  /* ---- Les étapes ---- */
  .etapes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .etapes li {
    position: relative;   /* le coin où se pose la poignée de relecture */
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  /* Le rond du numéro : gris en construction, à la couleur de l'île si l'étape se joue, doré si elle est traversée. */
  .numero {
    flex: none;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 2px solid var(--trait);
    background: #f1eee6;
    color: var(--encre-douce);
    font-size: 14px;
    font-weight: 700;
  }
  .ajouer .numero {
    border-color: #141210;
    background: var(--k);
    color: #ffffff;
  }
  .traversee .numero {
    border-color: #141210;
    background: #f2b705;
    color: #141210;
  }
  .texte {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .titre { font-weight: 700; }
  .notion {
    font-size: 14px;
    color: var(--encre-douce);
  }
  .marques {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-size: 12px;
  }
  .niveau {
    padding: 1px 8px;
    border-radius: 999px;
    border: 1.5px solid var(--trait);
    font-weight: 700;
    color: var(--encre-douce);
    white-space: nowrap;
  }
  /* « Dès le primaire » se remarque : c'est par ces étapes qu'on commence à construire. */
  .niveau.P {
    border-color: #141210;
    background: #f2b705;
    color: #141210;
  }
  .etat-de-l-etape { color: var(--encre-douce); }
  .traversee .etat-de-l-etape, .ajouer .etat-de-l-etape {
    font-weight: 700;
    color: var(--encre);
  }

  /* ---- Les cartes ---- */
  .cartes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 12px 10px;
  }
  .case {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 100%;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: none;
    cursor: pointer;
  }
  .case:focus-visible, .fermer:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 3px;
  }
  .legende {
    font-size: 12px;
    font-weight: 600;
    color: var(--encre-douce);
  }
  .actions {
    display: flex;
    justify-content: center;
  }

  /* ---- La boîte de la carte en grand ---- */
  /* Sans marge intérieure : tout clic sur elle, hors de son contenu, tombe sur le fond. */
  .couche {
    width: min(100vw - 24px, 420px);
    max-width: none;
    max-height: calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    padding: 0;
    border: 0;
    border-radius: 18px;
    background: var(--fond);
    color: var(--encre);
    overflow-y: auto;
  }
  .couche::backdrop {
    background: rgb(31 36 48 / 0.55);
  }
  .contenu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 18px 16px;
  }
  .tete-de-la-couche {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
  }
  .tete-de-la-couche h2 {
    font-size: 18px;
    font-family: inherit;
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.2;
  }
  .fermer {
    flex: none;
    min-height: 44px;
    padding: 0 14px;
    border: 2px solid var(--action);
    border-radius: 22px;
    background: transparent;
    color: var(--action);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .petite-carte { width: 60%; }
  .comment {
    margin: 0;
    text-align: center;
  }
</style>
