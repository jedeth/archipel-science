<!--
  L'ÉCRAN « L'OCÉAN »
  ===================
  La carte du jeu montre les îles où l'on joue. L'océan, lui, montre TOUT ce qui est
  prévu, rangé comme sur une carte marine. On y descend en touchant :

      l'océan   les quatre mers ;
      une mer   ses archipels ;
      un archipel   ses îles ;
      une île   sa fiche : son idée, ses étapes, ses cartes à gagner.

  Un « fil d'Ariane », sous la barre, dit où l'on est et permet de remonter :
      L'océan › La mer d'école › Les Nombres › Les parts du gâteau

      <Ocean bind:lieu={lieuDeLOcean} auVoirLaCarte={…} />

  LE LIEU (voir ocean.js) est gardé par App.svelte, pas ici : quand on quitte l'océan pour
  la carte puis qu'on y revient, on retrouve l'endroit où l'on était.

  QUATRE SORTES D'ÎLES (voir etatDeLIle dans ocean.js) :
    - sur la carte du jeu, et on y joue déjà. Elle porte une étoile ;
    - sur la carte du jeu, en construction : elle est dessinée, on peut aller la voir,
      mais aucune de ses étapes ne se joue encore. Pas d'étoile ;
    - en préparation : son nom, ses étapes et ses cartes sont écrits, rien ne s'y joue ;
    - dans la brume : on sait seulement qu'elle viendra. Une pastille grise, marquée « ? ».

  CET ÉCRAN NE CHANGE RIEN à la progression : il la lit, c'est tout.

  UN SEUL MONDE (22 décembre 2026, V2-D, premier pas) : l'océan n'est plus un écran à côté de la
  carte, c'est son zoom arrière (monde/LeMonde.svelte). La barre s'appelle « Le monde », comme celle
  de la carte ; son bouton « De près » (la loupe « + ») avance vers la carte, à l'étape qu'on y
  regardait. Dans un archipel, toucher une île où l'on joue Y ENTRE : la carte s'ouvre sur elle
  (peutEntrer, monde/zoom.js) ; sa fiche reste à un toucher, par « Sa fiche ». Une île en
  construction, en préparation ou dans la brume ouvre sa fiche, sans bouton pour entrer.
  « Accueil » quitte le monde (auQuitter), comme sur la carte.
-->
<script>
  import { onMount, tick } from "svelte";
  import "../polices/polices-chimiodex.css";
  import { progression } from "../lib/progression.svelte.js";
  import { hote } from "../lib/hote.svelte.js";
  import { collectionAvec } from "../lib/chimiodex-collection.js";
  import { journal } from "../lib/journal.svelte.js";
  import { traversesAvecLeLabo } from "../carte/laboratoire.js";
  import { traversesAvecLesParentheses } from "../carte/parentheses.js";
  import { ILE, ARCHIPEL, CHAMPS, NOMBRE_DE_CARTES, L_OCEAN, NOMS_DES_ETATS, mersDeLOcean, merMontree, bilanDesIles, cartesGagnees, estDansLeJeu, onYJoue, etatDeLIle, filDuLieu, compter, melanger } from "./ocean.js";
  import PastilleDIle from "./PastilleDIle.svelte";
  import FicheDeLIle from "./FicheDeLIle.svelte";
  import PlancheDesCartes from "./PlancheDesCartes.svelte";
  import Recherche from "../recherche/Recherche.svelte";
  import { peutEntrer } from "../monde/zoom.js";

  let {
    lieu = $bindable(L_OCEAN),   // où l'on est dans l'océan (voir ocean.js)
    auVoirLaCarte,               // avancer vers la carte (le zoom avant) : (île, étape), l'une ou l'autre ou rien
    auQuitter = null             // quitter le monde (vers Aujourd'hui ou les portes), ou null
  } = $props();

  // ---- Ce que le joueur a traversé ----
  // Le même calcul que sur la carte du jeu (Carte.svelte) : les épisodes du carnet, les
  // étapes du laboratoire dont on possède la carte, les étapes des parenthèses validées.
  // La collection se lit dans le journal : une carte reçue d'un autre appareil compte aussi.
  let collection = $derived(collectionAvec(journal.cartes));
  let traverses = $derived(traversesAvecLesParentheses(traversesAvecLeLabo(progression.traverses, collection), hote.lecture));

  // ---- Les dessins des cartes ----
  // Ils pèsent lourd (un quart de mégaoctet) et ne servent qu'ici. On ne les charge donc
  // qu'à l'ouverture de l'océan : import() va chercher le fichier à ce moment-là. En
  // attendant, « figures » vaut null et les cartes s'affichent sans leur dessin.
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("./figures.js").then((module) => {
      figures = module.FIGURES;
      degrades = module.DEGRADES;
    });
  });
  // Les dégradés dont les dessins se servent (du métal, de l'eau, du ciel…), posés une
  // seule fois dans la page, dans une image invisible. Ce code vient de figures.js, donc
  // du programme lui-même : c'est pour cela qu'on a le droit de le poser tel quel.
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  // ---- Ce qu'on montre ----
  // L'océan des notions appliquées ne se montre à un enfant qu'une fois une de ses îles validée (merMontree, ocean.js).
  const mers = mersDeLOcean().filter(merMontree);
  const mersFondamentales = mers.filter((m) => m.ocean !== "applique");
  const mersAppliquees = mers.filter((m) => m.ocean === "applique");
  // Le compte de toutes les îles prévues, préparées ou non.
  const toutesLesIles = mers.reduce((somme, mer) => somme + mer.iles.length + mer.brume, 0);
  const ilesPreparees = mers.reduce((somme, mer) => somme + mer.iles.length, 0);
  // Deux comptes à ne pas confondre : les îles dessinées sur la carte du jeu, et, parmi
  // elles, celles où l'on joue déjà.
  const ilesDuJeu = mers.flatMap((mer) => mer.iles).filter(estDansLeJeu).length;
  const ilesOuLOnJoue = mers.flatMap((mer) => mer.iles).filter(onYJoue).length;

  let fil = $derived(filDuLieu(lieu));
  let gagnees = $derived(cartesGagnees(traverses).length);
  // La mer ou l'archipel du lieu, quand le lieu en est un.
  let mer = $derived(lieu.niveau === "mer" ? mers.find((m) => m.cle === lieu.cle) : null);
  let archipel = $derived(lieu.niveau === "archipel" ? ARCHIPEL[lieu.cle] : null);
  // Un nom qui change à chaque lieu : sert à rejouer l'animation d'arrivée.
  let nomDuLieu = $derived(lieu.niveau + "-" + (lieu.cle ?? ""));

  let boiteDuLieu = $state();   // la boîte du lieu affiché

  /**
    Change de lieu : on remonte en haut de la page, et on y amène aussi le clavier et les
    lecteurs d'écran (sans cela, ils resteraient sur un bouton qui vient de disparaître).
    Reçoit : le nouveau lieu.
    tick() attend que la page soit redessinée : avant, la boîte du nouveau lieu n'existe pas.
  */
  async function aller(nouveau) {
    lieu = nouveau;
    window.scrollTo(0, 0);
    await tick();
    boiteDuLieu?.focus({ preventScroll: true });
  }

  /**
    La phrase des comptes d'un groupe d'îles : « 6 îles · 26 cartes · 1 gagnée ».
    Reçoit : le bilan du groupe (voir bilanDesIles), et le nombre d'îles dans la brume.
    Renvoie : la liste des morceaux de la phrase.
  */
  function comptes(bilan, brume) {
    const morceaux = [];
    if (bilan.iles > 0) morceaux.push(compter(bilan.iles, "île"));
    if (brume > 0) morceaux.push(brume + " dans la brume");
    if (bilan.cartes > 0) morceaux.push(compter(bilan.cartes, "carte"));
    if (bilan.gagnees > 0) morceaux.push(compter(bilan.gagnees, "gagnée"));
    return morceaux;
  }

  // ---- La recherche (12 décembre 2026, src/recherche/) ----
  // Une île trouvée s'ouvre ici, dans l'océan ; tout le reste mène à son étape sur la carte.
  let recherche = $state(false);
  function ouvrirLeResultat(resultat) {
    recherche = false;
    if (resultat.type === "ile" || resultat.type === "archipel") aller({ niveau: resultat.type === "ile" ? "ile" : "archipel", cle: resultat.cle });
    else auVoirLaCarte(resultat.ile, resultat.etape);
  }

  // La couleur d'un archipel, foncée pour qu'un titre écrit avec elle se lise sur le sable.
  function couleurDuTitre(couleur) {
    return melanger(couleur, "#141210", 0.7);
  }
</script>

<div class="ocean">
  <header class="barre">
    {#if auQuitter !== null}<button type="button" class="petit-bouton" onclick={auQuitter} aria-label="Revenir à l'accueil">Accueil</button>{/if}
    <h1>Le monde</h1>
    <button type="button" class="petit-bouton" onclick={() => (recherche = true)} aria-label="Chercher dans le jeu">Chercher</button>
    <!-- Le zoom avant : revenir de près, sur la carte, à l'étape qu'on y regardait. -->
    <button type="button" class="petit-bouton zoom" onclick={() => auVoirLaCarte()} aria-label="De près : revenir sur la carte" data-zoom-avant>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2" /><path d="M15 15l5.5 5.5M7 10h6M10 7v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
      <span class="mot">De près</span>
    </button>
  </header>
  {#if recherche}
    <Recherche auFermer={() => (recherche = false)} auOuvrir={ouvrirLeResultat} />
  {/if}

  <!-- Le fil d'Ariane : absent tout en haut, où il ne dirait que « L'océan ». -->
  {#if fil.length > 1}
    <nav class="fil" aria-label="Où tu es dans l'océan">
      <ol>
        {#each fil as maillon, i (maillon.nom)}
          <li>
            {#if i < fil.length - 1}
              <button type="button" onclick={() => aller(maillon.lieu)}>{maillon.nom}</button>
            {:else}
              <span aria-current="page">{maillon.nom}</span>
            {/if}
          </li>
        {/each}
      </ol>
    </nav>
  {/if}

  {@html blocDesDegrades}

  <div class="contenu">
    <!-- {#key} : quand le nom du lieu change, tout ce bloc est détruit puis reconstruit.
         L'animation d'arrivée (voir le style) se rejoue donc à chaque lieu. -->
    {#key nomDuLieu}
      <div class="lieu" tabindex="-1" bind:this={boiteDuLieu} data-lieu={nomDuLieu}>

        {#if lieu.niveau === "ocean"}
          <!-- ================= L'OCÉAN : LES QUATRE MERS ================= -->
          <div class="tete">
            <h2 class="bd">Les quatre mers</h2>
            <p class="cartouche">
              {toutesLesIles} îles sont prévues. {ilesPreparees} ont déjà leur nom, leurs étapes et leurs cartes. {ilesDuJeu} sont dessinées sur la carte du jeu, et on joue déjà sur {ilesOuLOnJoue}.
            </p>
            <p class="cartouche dore">Cartes gagnées : <b>{gagnees}</b> sur {NOMBRE_DE_CARTES}</p>
          </div>
          <ul class="mers">
            {#each mersFondamentales as uneMer (uneMer.cle)}
              <li>{@render boutonDeMer(uneMer)}</li>
            {/each}
          </ul>
          {#if mersAppliquees.length > 0}
            <!-- L'autre océan (22 décembre 2026) : les notions appliquées, le pro, la techno, le BTS. Noms provisoires. -->
            <div class="tete">
              <h2 class="bd">L'autre océan</h2>
              <p class="cartouche">Les notions appliquées : la même physique, vue depuis les métiers.</p>
            </div>
            <ul class="mers">
              {#each mersAppliquees as uneMer (uneMer.cle)}
                <li>{@render boutonDeMer(uneMer)}</li>
              {/each}
            </ul>
          {/if}

        {:else if mer !== null}
          <!-- ================= UNE MER : SES ARCHIPELS ================= -->
          <div class="tete">
            <h2 class="bd">{mer.nom}</h2>
            <p class="cartouche">
              {mer.sous} · {[compter(mer.archipels.length, "archipel"), ...comptes(bilanDesIles(mer.iles, traverses), mer.brume)].join(" · ")}
            </p>
          </div>
          <ul class="archipels">
            {#each mer.archipels as unArchipel (unArchipel.cle)}
              {@const bilan = bilanDesIles(unArchipel.iles, traverses)}
              <li>
                {#if unArchipel.iles.length > 0}
                  <button type="button" class="archipel" data-archipel={unArchipel.cle} onclick={() => aller({ niveau: "archipel", cle: unArchipel.cle })}>
                    {@render hautFond(unArchipel, bilan)}
                  </button>
                {:else}
                  <!-- Un archipel entièrement dans la brume : on le voit, on n'y entre pas. -->
                  <div class="archipel embrume" data-archipel={unArchipel.cle}>
                    {@render hautFond(unArchipel, bilan)}
                  </div>
                {/if}
              </li>
            {/each}
          </ul>

        {:else if archipel !== null}
          <!-- ================= UN ARCHIPEL : SES ÎLES ================= -->
          <div class="tete">
            <h2 class="bd">{archipel.nom}</h2>
            <p class="cartouche">
              {CHAMPS[archipel.champ]} · {comptes(bilanDesIles(archipel.iles, traverses), archipel.brume).join(" · ")}
            </p>
          </div>
          <ul class="iles">
            {#each archipel.iles as cle (cle)}
              {@const ile = ILE[cle]}
              {@const bilan = bilanDesIles([cle], traverses)}
              {@const entrer = peutEntrer(cle)}
              <li class:jouable={entrer}>
                <!-- Une île où l'on joue : y entrer (le zoom avant vers la carte). Les autres : leur fiche. -->
                <button type="button" class="ile" data-ile={cle} data-entrer={entrer ? "" : undefined} onclick={() => (entrer ? auVoirLaCarte(cle) : aller({ niveau: "ile", cle }))}>
                  <PastilleDIle {ile} taille={56} etoile={onYJoue(cle)} />
                  <span class="texte">
                    <span class="nom bd">{ile.nom}</span>
                    <span class="sous">{ile.sous}</span>
                    <span class="etat" class:dans-le-jeu={etatDeLIle(cle) === "jouable"} class:dessinee={etatDeLIle(cle) === "dessinee"}>
                      {entrer ? "Entrer sur l'île" : NOMS_DES_ETATS[etatDeLIle(cle)]}
                    </span>
                    <span class="comptes">
                      {[compter(bilan.etapes, "étape"), ...comptes({ ...bilan, iles: 0 }, 0)].join(" · ")}
                    </span>
                  </span>
                </button>
                {#if entrer}
                  <button type="button" class="vers-la-fiche" data-fiche={cle} onclick={() => aller({ niveau: "ile", cle })} aria-label={"La fiche de l'île « " + ile.nom + " » : son idée, ses étapes, ses cartes"}>Sa fiche</button>
                {/if}
              </li>
            {/each}
            {#if archipel.brume > 0}
              <li>
                <div class="ile embrumee">
                  <span class="fantomes" aria-hidden="true">
                    {#each { length: archipel.brume } as _, i (i)}<PastilleDIle taille={30} />{/each}
                  </span>
                  <span class="texte">
                    <span class="sous">{archipel.brume > 1 ? archipel.brume + " autres îles sont" : "Une autre île est"} encore dans la brume.</span>
                  </span>
                </div>
              </li>
            {/if}
          </ul>

        {:else if lieu.niveau === "ile"}
          <!-- ================= UNE ÎLE : SA FICHE ================= -->
          <div class="colonne">
            <FicheDeLIle cle={lieu.cle} {traverses} {figures} {auVoirLaCarte} />
          </div>

        {:else}
          <!-- ================= LA PLANCHE DE RELECTURE ================= -->
          <PlancheDesCartes {figures} />
        {/if}
      </div>
    {/key}
  </div>
</div>

<!-- Le bouton d'une mer sur l'écran de l'océan : sa houle, son nom, le semis de ses îles, ses comptes. Sert aux deux océans. -->
{#snippet boutonDeMer(uneMer)}
  {@const bilan = bilanDesIles(uneMer.iles, traverses)}
  <button type="button" class="mer {uneMer.cle}" class:fermee={!uneMer.ouverte} data-mer={uneMer.cle} onclick={() => aller({ niveau: "mer", cle: uneMer.cle })}>
    <span class="houle" aria-hidden="true"></span>
    <span class="nom bd">{uneMer.nom}</span>
    <span class="sous">{uneMer.sous}</span>
    <!-- Le semis : un point par île, groupés par archipel. Une image de ce qui attend. -->
    <span class="semis" aria-hidden="true">
      {#each uneMer.archipels as unArchipel (unArchipel.cle)}
        <span class="grappe">
          {#each unArchipel.iles as cle (cle)}<span class="point" style="--k: {ILE[cle].couleur};"></span>{/each}
          {#each { length: unArchipel.brume } as _, i (i)}<span class="point fantome"></span>{/each}
        </span>
      {/each}
    </span>
    <span class="comptes">
      {#if uneMer.ouverte}
        {[compter(uneMer.archipels.length, "archipel"), ...comptes(bilan, uneMer.brume)].join(" · ")}
      {:else}
        Dans la brume : {compter(uneMer.brume, "île")} à venir
      {/if}
    </span>
    {#if !uneMer.ouverte}<span class="brume" aria-hidden="true"></span>{/if}
  </button>
{/snippet}

<!-- Le dessin d'un archipel sur l'écran d'une mer : un haut-fond de sable, ses îles en
     pastilles, ses comptes. Sert deux fois : en bouton, ou en simple bloc s'il est dans la brume. -->
{#snippet hautFond(unArchipel, bilan)}
  <span class="champ">{CHAMPS[unArchipel.champ]}</span>
  <span class="nom bd" style="--titre: {couleurDuTitre(unArchipel.couleur)};">{unArchipel.nom}</span>
  <span class="pastilles" aria-hidden="true">
    {#each unArchipel.iles as cle (cle)}<PastilleDIle ile={ILE[cle]} taille={26} etoile={onYJoue(cle)} />{/each}
    {#each { length: unArchipel.brume } as _, i (i)}<PastilleDIle taille={26} />{/each}
  </span>
  <span class="comptes">
    {#if unArchipel.iles.length > 0}
      {comptes(bilan, unArchipel.brume).join(" · ")}
    {:else}
      Dans la brume : {compter(unArchipel.brume, "île")} à venir
    {/if}
  </span>
{/snippet}

<style>
  /* ---- La mer, sur tout l'écran ---- */
  .ocean {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100dvh;
    /* Du bleu clair des hauts-fonds, en haut, au bleu profond du large, en bas. */
    background: linear-gradient(180deg, #3a9fdb 0%, #2f8fd0 45%, #1f6fae 100%);
  }
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
    letter-spacing: 1px;
  }

  /* ---- La barre du haut : la même que celle de la carte du jeu ---- */
  .barre {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px;
    background: var(--carte);
    border-bottom: 1px solid var(--trait);
  }
  .barre h1 {
    flex: 1;
    margin: 0;
    font-size: 20px;
  }
  .petit-bouton {
    display: inline-flex;
    align-items: center;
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
  /* Le bouton du zoom avant : la loupe « + », puis son nom ; la loupe seule sur un petit téléphone. */
  .barre h1 { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .zoom { gap: 6px; white-space: nowrap; }
  @media (max-width: 430px) {
    .barre { gap: 6px; padding-left: 12px; padding-right: 12px; }
    .barre h1 { font-size: 18px; }
    .petit-bouton { padding: 0 10px; font-size: 14px; }
  }
  @media (max-width: 400px) {
    .zoom .mot { display: none; }
  }

  /* ---- Le fil d'Ariane ---- */
  .fil {
    padding: 4px 16px;
    background: #fff8e6;
    border-bottom: 2px solid #141210;
  }
  .fil ol {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    max-width: 1080px;
    margin: 0 auto;
    padding: 0;
    font-size: 14px;
  }
  .fil li {
    display: flex;
    align-items: center;
  }
  /* Le chevron entre deux maillons. Il est dessiné par le style : ce n'est pas du texte à lire. */
  .fil li + li::before {
    content: "›";
    padding: 0 6px;
    color: var(--encre-douce);
  }
  .fil button {
    min-height: 36px;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--action);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .fil span { font-weight: 700; }

  .contenu {
    flex: 1;
    width: 100%;
    max-width: 1080px;
    margin: 0 auto;
    padding: 16px 12px calc(28px + env(safe-area-inset-bottom)) 12px;
  }
  .lieu {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  /* On y amène le clavier à chaque changement de lieu : pas de cadre autour pour autant. */
  .lieu:focus { outline: none; }
  .colonne {
    width: 100%;
    max-width: 720px;
    margin: 0 auto;
  }

  /* L'arrivée dans un lieu : il monte un peu en se dévoilant, comme si on approchait.
     Seulement si l'appareil ne demande pas de réduire les animations. */
  @media (prefers-reduced-motion: no-preference) {
    .lieu { animation: arrivee 0.32s ease-out; }
    .houle { animation: houle 9s linear infinite; }
    .brume { animation: derive 14s ease-in-out infinite alternate; }
  }
  @keyframes arrivee {
    from { opacity: 0; transform: translateY(12px) scale(0.985); }
  }
  @keyframes houle {
    to { background-position-x: 120px; }
  }
  @keyframes derive {
    from { transform: translateX(-4%); }
    to { transform: translateX(4%); }
  }

  /* ---- La tête d'un lieu : son nom, écrit sur la mer ---- */
  .tete {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  h2 {
    margin: 0;
    color: #ffffff;
    font-size: clamp(36px, 9vw, 52px);
    line-height: 1;
    /* Un liseré sombre : des lettres blanches sur de l'eau claire doivent rester lisibles. */
    text-shadow: 0 3px 0 #0d3a63, 0 0 8px rgb(13 58 99 / 0.45);
    text-wrap: balance;
  }
  .cartouche {
    margin: 0;
    padding: 6px 12px;
    border-radius: 12px;
    background: rgb(9 44 78 / 0.62);
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
  }
  .cartouche.dore {
    border: 2px solid #141210;
    background: #f2b705;
    color: #141210;
  }

  button:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 2px;
    box-shadow: 0 0 0 6px #141210;
  }
  .barre button:focus-visible, .fil button:focus-visible {
    outline-color: var(--action);
    box-shadow: none;
  }

  /* ---- Les quatre mers ---- */
  .mers, .archipels, .iles {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .mers {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .mer {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    width: 100%;
    padding: 16px 16px 14px 16px;
    border: 3px solid #141210;
    border-radius: 22px;
    /* Chaque mer a son bleu, de plus en plus profond vers le large. Tous sont assez
       sombres pour qu'un petit texte blanc s'y lise. */
    background: var(--eau);
    color: #ffffff;
    text-align: left;
    box-shadow: 5px 5px 0 rgb(9 44 78 / 0.55);
    overflow: hidden;
    cursor: pointer;
  }
  .mer.ecole { --eau: #1b76b8; }
  .mer.barre { --eau: #17639f; }
  .mer.large { --eau: #124d80; }
  .mer.machines { --eau: #0f7a76; }
  .mer.appliquee { --eau: #6b4a2b; }
  /* La houle : une ligne de vagues répétée sur toute la mer, qui glisse lentement. */
  .houle {
    position: absolute;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='44'%3E%3Cpath d='M0 22 Q15 12 30 22 T60 22 T90 22 T120 22' fill='none' stroke='white' stroke-opacity='.13' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E");
    pointer-events: none;
  }
  /* La brume d'une mer où rien n'est encore préparé : un voile clair, par-dessus tout. */
  .brume {
    position: absolute;
    inset: -10% -8%;
    background:
      radial-gradient(ellipse 45% 60% at 82% 30%, rgb(255 255 255 / 0.5), transparent 70%),
      radial-gradient(ellipse 50% 70% at 60% 85%, rgb(255 255 255 / 0.38), transparent 70%);
    pointer-events: none;
  }
  .mer > :not(.houle, .brume) { position: relative; }
  .mer .nom {
    font-size: clamp(30px, 8vw, 40px);
    line-height: 1;
    text-shadow: 0 2px 0 rgb(9 44 78 / 0.7);
  }
  .mer .sous {
    font-size: 15px;
    font-weight: 600;
  }
  .mer .comptes {
    font-size: 14px;
    font-weight: 600;
  }
  .semis {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    padding: 6px 0;
  }
  .grappe {
    display: flex;
    gap: 4px;
  }
  /* Un point : une île vue de très loin, avec sa plage. */
  .point {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: var(--k);
    box-shadow: 0 0 0 2px #f3e2b3;
  }
  .point.fantome {
    background: rgb(255 255 255 / 0.28);
    box-shadow: 0 0 0 2px rgb(255 255 255 / 0.3);
  }

  /* ---- Une mer : ses archipels, en hauts-fonds de sable ---- */
  .archipels {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
  }
  .archipels li { display: flex; }
  .archipel {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    width: 100%;
    padding: 12px 14px 12px 14px;
    border: 3px solid #141210;
    border-radius: 26px 18px 24px 16px;   /* quatre coins inégaux : un banc de sable, pas une boîte */
    background: #fff8e6;
    color: var(--encre);
    text-align: left;
    box-shadow: 5px 5px 0 rgb(9 44 78 / 0.55);
  }
  button.archipel { cursor: pointer; }
  .archipel .champ {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--encre-douce);
  }
  .archipel .nom {
    color: var(--titre);
    font-size: 28px;
    line-height: 1;
  }
  .archipel .comptes, .ile .comptes {
    font-size: 14px;
    color: var(--encre-douce);
  }
  .pastilles {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    margin: 0 -4px;
  }
  /* Sur le sable d'un archipel où l'on entre, les îles de brume sont grises (voir PastilleDIle). */
  button.archipel .pastilles {
    --fond-fantome: #b3c1ce;
    --anneau-fantome: #dfe5ea;
  }
  /* Un archipel dans la brume : pâle, en pointillés, et sans ombre (on n'y entre pas). */
  .archipel.embrume {
    border: 2px dashed rgb(255 255 255 / 0.75);
    background: rgb(255 255 255 / 0.22);
    color: #ffffff;
    box-shadow: none;
  }
  .archipel.embrume .nom { color: #ffffff; text-shadow: 0 2px 0 rgb(9 44 78 / 0.6); }
  .archipel.embrume .champ, .archipel.embrume .comptes {
    align-self: flex-start;
    padding: 1px 8px;
    border-radius: 999px;
    background: rgb(9 44 78 / 0.62);
    color: #ffffff;
  }

  /* ---- Un archipel : ses îles ---- */
  .iles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 14px;
  }
  .iles li { display: flex; }
  /* Une île où l'on joue : le bouton pour y entrer, et dessous, à droite, celui de sa fiche. */
  .iles li.jouable { flex-direction: column; align-items: stretch; gap: 6px; }
  .vers-la-fiche {
    align-self: flex-end;
    min-height: 36px;
    padding: 0 14px;
    border: 2px solid #141210;
    border-radius: 18px;
    background: #fff8e6;
    color: #141210;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
  }
  .ile {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 14px 8px 8px;
    border: 3px solid #141210;
    border-radius: 60px 22px 22px 60px;   /* ronde du côté de la pastille */
    background: #fff8e6;
    color: var(--encre);
    text-align: left;
    box-shadow: 5px 5px 0 rgb(9 44 78 / 0.55);
  }
  button.ile { cursor: pointer; }
  .ile .texte {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    min-width: 0;
  }
  .ile .nom {
    font-size: 24px;
    line-height: 1.05;
  }
  .ile .sous {
    font-size: 15px;
    font-weight: 600;
  }
  .etat {
    padding: 1px 9px;
    border-radius: 999px;
    border: 1.5px dashed var(--encre-douce);
    font-size: 12px;
    font-weight: 700;
    color: var(--encre-douce);
  }
  .etat.dans-le-jeu {
    border: 1.5px solid #141210;
    background: #f2b705;
    color: #141210;
  }
  /* Dessinée sur la carte, sans étape à jouer : un trait plein comme les îles du jeu,
     mais pas de doré, que l'on garde pour ce qui se joue. */
  .etat.dessinee {
    border: 1.5px solid var(--encre-douce);
  }
  .ile.embrumee {
    padding: 10px 14px;
    border: 2px dashed rgb(255 255 255 / 0.75);
    border-radius: 22px;
    background: rgb(255 255 255 / 0.22);
    color: #ffffff;
    box-shadow: none;
  }
  .fantomes { display: flex; }

  /* Sur un téléphone, les îles se suivent en zigzag : une à gauche, une à droite, comme
     les pierres d'un gué. */
  @media (max-width: 640px) {
    .iles li:nth-child(odd) { padding-right: 22px; }
    .iles li:nth-child(even) { padding-left: 22px; }
  }
</style>
