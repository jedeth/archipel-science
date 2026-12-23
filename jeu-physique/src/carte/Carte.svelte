<!--
  LA CARTE DE L'ACCUEIL
  =====================
  Le premier écran du jeu. Les épisodes y sont des étapes sur des îles, une île par ligne.
  Décision de Jérôme du 22 novembre 2026 : cette carte remplace la liste en colonne, et
  l'appareil retient le parcours.

  Ce que fait cet écran :
    1. il dessine la carte (le dessin vient de dessin.js) ;
    2. il pose un bouton invisible sur chaque étape : c'est lui qu'on touche ;
    3. il montre, pour l'étape choisie, sa fiche et ses liens avec les autres îles ;
    4. il lance l'épisode quand on appuie sur « Jouer ».

  Trois états pour une étape (CARTE.md, section 9) : traversée, ouverte, en vue.
  CHOIX À VALIDER PAR JÉRÔME : rien n'est verrouillé. Une étape « en vue » peut s'essayer
  quand même. La carte montre le parcours, elle n'interdit pas.

  Deux mises en page :
    - téléphone tenu droit : la carte défile, la fiche reste collée en bas ;
    - écran large : les îles côte à côte, la fiche dans un volet à droite.

  L'ÎLE DU LABORATOIRE (26 novembre 2026) est celle du Chimiodex. Deux différences :
    - ses étapes sont « traversées » quand le joueur possède leur carte : on lit sa
      collection, pas le carnet du parcours (voir laboratoire.js) ;
    - près de son nom, un bouton « Chimiodex » ouvre l'album des cartes.

  L'ÎLE « LES PARENTHÈSES » (28 novembre 2026) est celle du calcul algébrique. Ses étapes se
  jouent dans l'appli qui a ouvert le jeu, l'hôte (voir parentheses.js et lib/hote.js) :
    - une étape est « traversée » quand l'hôte tient sa compétence pour acquise : la carte
      lit sa réponse et ne tient aucun compte à elle ;
    - pour une étape pas encore dorée, la fiche dit où en est le joueur ;
    - sans hôte (dans l'APK), l'île est dessinée, mais sa fiche n'a pas de bouton.

  L'ÎLE « LE POIDS DE L'AIR » (1er décembre 2026) se construit étape par étape. Ses douze
  étapes sont dessinées ; celles qui ne sont pas encore codées restent grises, et leur
  fiche dit « en construction », sans bouton (voir chantiers.js).

  LE BOUTON « OCÉAN » (1er décembre 2026), dans la barre, mène à un autre écran : il montre
  tout ce qui est prévu, bien au-delà des îles de cette carte (voir src/ocean/Ocean.svelte).
  UN SEUL MONDE (22 décembre 2026, V2-D, premier pas) : l'océan n'est plus un autre écran mais le
  zoom arrière de cette carte (monde/LeMonde.svelte). Le bouton s'appelle « Vue d'ensemble » : il
  recule vers l'océan, posé sur l'archipel de l'étape choisie. Le titre de la barre est « Le monde »,
  comme celui de l'océan. La carte dit aussi au monde quelle étape elle montre (auRegarder) : en y
  revenant, on la retrouve.

  LES RÉGIONS (2 décembre 2026). Avec les archipels « Les Nombres » et « Les Formes », la
  carte porte dix-huit îles : trop pour une seule image. Elle se range donc par régions (REGIONS, dans monde.js),
  et n'en montre qu'une à la fois. Une rangée d'onglets, sous la barre, fait passer de
  l'une à l'autre. La région montrée est toujours celle de l'étape choisie : on ne retient
  que l'étape, la région s'en déduit. Ce qui n'existe que dans une région (le bouton du
  Chimiodex, le nid du dragon, le pion) ne se dessine que là.
-->
<script>
  import { onMount, tick } from "svelte";
  import { adresseDeRetour } from "../lib/retour.js";
  import { progression } from "../lib/progression.svelte.js";
  import { EPISODE, accroche } from "./episodes.js";
  import { ILES, ILE_DE, REGIONS, etatsDuJeu, liensDe, placerLeMonde, placeDuPion, premiereEtapeDeLaRegion, ilesDeLaRegion } from "./monde.js";
  import { dessinerLeMonde, arcEntre } from "./dessin.js";
  import { traversesAvecLeLabo } from "./laboratoire.js";
  import { traversesAvecLesParentheses, compteDeLEtape } from "./parentheses.js";
  import { estEnConstruction, estCachee, estDeLOceanApplique } from "./chantiers.js";
  import { hote } from "../lib/hote.svelte.js";
  import { CARTES } from "../lib/chimiodex.js";
  import { collectionAvec } from "../lib/chimiodex-collection.js";
  import { journal } from "../lib/journal.svelte.js";
  import { carteDeLEtape, cartesGagnees, NOMBRE_DE_CARTES } from "./cartes-parentheses.js";
  import { decrireLeDragon } from "./dragon.js";
  import CarteDesParentheses from "../composants/CarteDesParentheses.svelte";
  import AlbumDesParentheses from "./AlbumDesParentheses.svelte";
  import Recherche from "../recherche/Recherche.svelte";

  // auChoisir           : la fonction à appeler avec le nom de l'épisode à lancer ("ep4") ;
  // auVoirLaListe       : la fonction à appeler pour passer à la liste en colonne ;
  // auDezoomer          : la fonction à appeler, avec l'étape choisie, pour reculer vers l'océan
  //                       (tout ce qui est prévu ; « Vue d'ensemble », 22 décembre 2026) ;
  // auRegarder          : la fonction à appeler avec l'étape choisie, chaque fois qu'elle change :
  //                       le monde retient ainsi ce que la carte montrait ;
  // auOuvrirLeChimiodex : la fonction à appeler pour ouvrir l'album des cartes ;
  // ileDeDepart         : la clé d'une île ("parts") quand on arrive de sa fiche de l'océan :
  //                       la carte s'ouvre sur elle. Sinon null.
  // etapeAMontrer       : le nom d'une étape ("circuit6") quand on arrive d'une recherche faite
  //                       dans l'océan : la carte s'ouvre dessus. Sinon null.
  // rechercheAuDepart   : true pour ouvrir le panneau de recherche tout de suite (« #chercher »).
  // auVoirLesPortes     : la fonction à appeler pour revenir aux trois portes (l'accueil, 14 décembre 2026).
  // auArcade            : ouvre la salle d'arcade (23 décembre 2026), ou null ; sa pastille flotte au-dessus de la fiche.
  let { auChoisir, auVoirLaListe, auDezoomer, auRegarder = null, auVoirLesPortes = null, auOuvrirLeChimiodex, ileDeDepart = null, etapeAMontrer = null, rechercheAuDepart = false, auArcade = null } = $props();

  // Le lien de retour vers le site qui a ouvert le jeu, s'il y en a un (src/lib/retour.js).
  const retour = adresseDeRetour(window.location.search);

  // ---- La taille de la fenêtre décide de la mise en page ----
  let largeurFenetre = $state(window.innerWidth);
  let hauteurFenetre = $state(window.innerHeight);
  // « Paysage » : une fenêtre d'au moins 900 points, plus large que haute.
  let paysage = $derived(largeurFenetre >= 900 && largeurFenetre > hauteurFenetre);

  // ---- L'épisode choisi, et la région qu'on regarde ----
  // Le dernier épisode ouvert par le joueur, sinon le tout premier du jeu.
  const dernier = progression.dernier in EPISODE ? progression.dernier : "ep1";
  // Au départ, la carte s'ouvre sur ce dernier épisode. Sauf si on arrive de l'océan pour
  // voir une autre île : alors on choisit la première étape de cette île.
  // (« ileDeDepart » n'est lu qu'ici, une fois, à l'ouverture de la carte.)
  function etapeDeDepart() {
    if (etapeAMontrer !== null && etapeAMontrer in EPISODE) return etapeAMontrer;
    const ile = ILES.find((uneIle) => uneIle.cle === ileDeDepart);
    if (ile === undefined || ile.episodes.length === 0 || ILE_DE[dernier] === ile) return dernier;
    return ile.episodes[0];
  }
  let choix = $state(etapeDeDepart());
  // Le monde retient l'étape choisie (monde/LeMonde.svelte) : il la rendra en revenant de loin.
  $effect(() => { auRegarder?.(choix); });
  // La région montrée : celle de l'île qui porte l'étape choisie.
  let region = $derived(ILE_DE[choix].region);
  // L'océan des notions appliquées (22 décembre 2026) : sa région ne se montre pas à un enfant tant que toutes ses étapes lui
  // sont cachées (chantiers.js) ; on la garde si c'est celle qu'on regarde.
  const regionMontree = (uneRegion) => uneRegion.cle === region || !ilesDeLaRegion(uneRegion.cle).some((ile) => estDeLOceanApplique(ile.cle))
    || ilesDeLaRegion(uneRegion.cle).some((ile) => ile.episodes.some((episode) => !estCachee(episode.id)));
  let regionsMontrees = $derived(REGIONS.filter(regionMontree));

  // ---- Le monde, l'état des épisodes, le dessin ----
  // $derived : ces valeurs se recalculent seules quand ce qu'elles lisent change.
  let monde = $derived(placerLeMonde(paysage ? "paysage" : "portrait", region));
  // Les cartes du Chimiodex que le joueur possède, d'après son journal : les cartes de
  // départ, plus celles qu'il a gagnées. Depuis le 4 décembre 2026 on les lit là, et plus
  // dans la mémoire de l'atelier : si le dépôt apporte une carte gagnée sur un autre
  // appareil (voir lib/depot.js), l'île du laboratoire se dore sans qu'on recharge la page.
  let collection = $derived(collectionAvec(journal.cartes));
  // Tout ce qui est traversé : les épisodes du carnet, les étapes du laboratoire dont le
  // joueur possède la carte, et les étapes des parenthèses que l'hôte a validées.
  // hote.lecture change quand la réponse de l'hôte arrive : la carte se redessine seule.
  let traverses = $derived(traversesAvecLesParentheses(traversesAvecLeLabo(progression.traverses, collection), hote.lecture));
  let etats = $derived(etatsDuJeu(traverses));

  // ---- Ce que l'île « Les parenthèses » doit à l'hôte : les cartes gagnées, le dragon ----
  // Une carte est gagnée quand son étape est dorée : la liste se déduit de la réponse de
  // l'hôte, le jeu ne tient aucun compte à lui. Sans hôte, la liste est vide.
  let gagnees = $derived(cartesGagnees(hote.lecture));
  // Le dragon du nid : son stade et son nom, lus chez l'hôte. Sans réponse : un œuf sans nom.
  let creature = $derived(hote.lecture?.creature ?? { stade: 0, nom: null });
  // La couche ouverte par-dessus la carte : l'album, une carte en grand, le nid. null : aucune.
  let couche = $state(null);

  let dessin = $derived(dessinerLeMonde(monde, etats, traverses, creature.stade));

  // Le bouton du Chimiodex : sa place (en pourcentage de l'image, comme les étapes) et sa
  // largeur. Il est dessiné dans l'image, pour grandir et rapetisser avec elle.
  // null : la région montrée n'a pas l'île du laboratoire, donc pas de bouton.
  const LARGEUR_DU_BOUTON = 172;
  let chimiodex = $derived(
    monde.chimiodex === null ? null : {
      x: monde.chimiodex[0],
      y: monde.chimiodex[1],
      gauche: (monde.chimiodex[0] / monde.largeur) * 100,
      haut: (monde.chimiodex[1] / monde.hauteur) * 100,
      largeur: (LARGEUR_DU_BOUTON / monde.largeur) * 100,
    },
  );

  // Le bouton des cartes de l'île « Les parenthèses », dessiné de la même façon.
  const LARGEUR_DU_BOUTON_DES_CARTES = 124;
  let boutonDesCartes = $derived(
    monde.cartes === null ? null : {
      x: monde.cartes[0],
      y: monde.cartes[1],
      gauche: (monde.cartes[0] / monde.largeur) * 100,
      haut: (monde.cartes[1] / monde.hauteur) * 100,
      largeur: (LARGEUR_DU_BOUTON_DES_CARTES / monde.largeur) * 100,
    },
  );
  // Le bouton invisible posé sur le nid. Le dragon dépasse au-dessus de sa case : le
  // bouton est centré un peu plus haut qu'elle. null : pas de nid dans cette région.
  let boutonDuNid = $derived(
    monde.nid === null ? null : {
      gauche: (monde.nid.x / monde.largeur) * 100,
      haut: ((monde.nid.y - 18) / monde.hauteur) * 100,
    },
  );

  // Les mots qui disent l'état d'une étape.
  const MOTS = { traverse: "traversé", ouvert: "ouvert", envue: "en vue" };

  // Les boutons posés sur les étapes. Leur place est donnée en pourcentage de l'image :
  // elle reste juste quelle que soit la taille de l'écran.
  let etapes = $derived(
    Object.entries(monde.stations).map(([nom, place]) => ({
      nom,
      gauche: (place.x / monde.largeur) * 100,
      haut: (place.y / monde.hauteur) * 100,
      // Ce que lit un lecteur d'écran : le titre, puis l'état.
      voix: EPISODE[nom].titre + ", " + (estEnConstruction(nom) ? "en construction" : MOTS[etats[nom]]),
    })),
  );

  // Les liens de l'épisode choisi, avec le tracé de l'arc qui part vers l'autre étape.
  // Si l'autre étape est dans une autre région, elle n'est pas sur l'image : pas d'arc
  // (trace vaut null), mais la fiche dit quand même la phrase du lien.
  let liens = $derived(
    liensDe(choix, traverses).map((lien) => ({
      ...lien,
      titre: EPISODE[lien.autre].titre,
      trace: lien.autre in monde.stations ? arcEntre(monde.stations[choix], monde.stations[lien.autre]) : null,
    })),
  );

  // La phrase qui résume les liens : « 2 liens allumés, 1 à allumer ».
  let resumeDesLiens = $derived.by(() => {
    const allumes = liens.filter((lien) => lien.allume).length;
    const eteints = liens.length - allumes;
    const morceaux = [];
    if (allumes > 0) morceaux.push(allumes + (allumes > 1 ? " liens allumés" : " lien allumé"));
    if (eteints > 0) morceaux.push(eteints + (allumes > 0 ? "" : eteints > 1 ? " liens" : " lien") + " à allumer");
    return morceaux.join(", ");
  });

  // Tout ce que la fiche montre de l'épisode choisi.
  let fiche = $derived.by(() => {
    const episode = EPISODE[choix];
    const ile = ILE_DE[choix];
    const etat = etats[choix];
    const avant = ile.precedente[choix];
    // Une étape qui ne se joue pas ici. Plus aucune depuis le 23/12/2026 : l'île des parenthèses, qui se
    // jouait chez l'hôte, se joue dans le jeu (une série de la séance), avec ou sans hôte.
    const ailleurs = false;
    // Une étape dessinée sur la carte, mais pas encore codée (voir chantiers.js).
    const enConstruction = estEnConstruction(choix);
    return {
      titre: episode.titre,
      resume: paysage ? episode.resume : accroche(episode.resume),
      ile: ile.nom,
      couleur: ile.couleurDuTexte,
      etat: enConstruction ? "en construction" : MOTS[etat],
      bouton: etat === "traverse" ? "Rejouer" : etat === "ouvert" ? "Jouer" : "Essayer quand même",
      // Pour une étape en vue : le titre de l'épisode qu'il reste à traverser avant.
      // Rien à dire d'une étape en construction : traverser celle d'avant n'y changerait rien.
      manque: etat === "envue" && !ailleurs && !enConstruction ? EPISODE[avant].titre : null,
      // Pour une étape des parenthèses pas encore dorée : « 7 réussites sur tes 10
      // dernières réponses », ou null.
      compte: compteDeLEtape(choix, hote.lecture),
      // Vrai si l'étape ne peut pas se jouer ici : la fiche le dit, sans bouton.
      ailleurs,
      // Vrai si l'étape n'est pas encore codée : la fiche le dit, sans bouton.
      enConstruction,
      // La carte à collectionner de cette étape, si elle est gagnée ; sinon null.
      carte: gagnees.includes(choix) ? carteDeLEtape(choix) : null,
    };
  });

  // Le pion se tient près du dernier épisode ouvert (ou du premier, au tout début).
  // null : ce dernier épisode est dans une autre région, le pion n'est pas sur l'image.
  let pion = $derived(placeDuPion(dernier, monde));

  // ---- L'enfant choisit une étape ----
  // Toucher une étape la montre dans la fiche. Si elle est en construction, le journal le note
  // (19 décembre 2026, V2-F) : le parent le lit sur son tableau de bord, c'est la liste de ce
  // qu'il faut construire ensuite. Seulement quand l'ENFANT la choisit : pas quand la carte
  // s'ouvre d'elle-même sur une étape.
  function choisirLEtape(nom) {
    choix = nom;
    if (estEnConstruction(nom)) journal.noterUneEtapeEnConstruction(nom);
  }

  // ---- La recherche (12 décembre 2026, src/recherche/) ----
  // Le panneau est ouvert ou non ; un résultat choisi mène à son étape, dans sa région.
  let recherche = $state(rechercheAuDepart);
  async function ouvrirLeResultat(resultat) {
    recherche = false;
    if (!(resultat.etape in EPISODE)) return;
    if (region !== ILE_DE[resultat.etape].region) souvenirs[region] = choix;
    choisirLEtape(resultat.etape);
    await tick();
    defilerJusquAuChoix();
    montrerLOngletChoisi();
  }

  // ---- Passer d'une région à l'autre ----
  // Ce qu'on regardait dans chaque région, pour le retrouver en y revenant. Un simple
  // carnet : rien à l'écran ne dépend de lui, il n'a pas besoin de $state.
  const souvenirs = {};
  async function changerDeRegion(cle) {
    if (cle === region) return;
    souvenirs[region] = choix;
    // Dans la région d'arrivée : l'étape qu'on y regardait ; sinon celle du pion, s'il y
    // est ; sinon la première étape de la région.
    choix = souvenirs[cle] ?? (ILE_DE[dernier].region === cle ? dernier : premiereEtapeDeLaRegion(cle));
    // tick() : on attend que Svelte ait redessiné la page avec la nouvelle région.
    await tick();
    defilerJusquAuChoix();
    montrerLOngletChoisi();
  }

  // Sur un téléphone, trois onglets ne tiennent plus dans la largeur : la rangée glisse sous
  // le doigt. On la fait glisser nous-mêmes pour que l'onglet choisi se voie en entier, par
  // exemple quand on arrive de l'océan droit sur une île des Formes. On ne touche qu'au
  // défilement de la rangée (scrollLeft), jamais à celui de la page.
  let rangeeDesOnglets;
  function montrerLOngletChoisi() {
    const onglet = rangeeDesOnglets?.querySelector('[aria-pressed="true"]');
    if (!onglet) return;
    const marge = 10;       // la marge de la rangée (voir .regions, plus bas)
    const gauche = onglet.offsetLeft - marge;
    const droite = onglet.offsetLeft + onglet.offsetWidth + marge;
    if (gauche < rangeeDesOnglets.scrollLeft) rangeeDesOnglets.scrollLeft = gauche;
    else if (droite > rangeeDesOnglets.scrollLeft + rangeeDesOnglets.clientWidth) rangeeDesOnglets.scrollLeft = droite - rangeeDesOnglets.clientWidth;
  }

  // ---- Au premier affichage ----
  let mer;      // la boîte qui contient l'image de la carte
  let boiteDeLaFiche;
  // Sur un téléphone, la carte est plus haute que l'écran : on la fait défiler jusqu'à
  // l'étape choisie, placée au milieu de ce qui reste visible au-dessus de la fiche.
  function defilerJusquAuChoix() {
    if (paysage || !mer) return;
    const echelle = mer.clientWidth / monde.largeur;
    const hautDeLEtape = mer.getBoundingClientRect().top + window.scrollY + monde.stations[choix].y * echelle;
    const visible = window.innerHeight - (boiteDeLaFiche?.offsetHeight ?? 0);
    window.scrollTo(0, Math.max(0, hautDeLEtape - visible / 2));
  }
  onMount(() => {
    const mesurer = () => {
      largeurFenetre = window.innerWidth;
      hauteurFenetre = window.innerHeight;
    };
    window.addEventListener("resize", mesurer);

    // requestAnimationFrame : on attend que le navigateur ait mis la page en place.
    requestAnimationFrame(() => {
      defilerJusquAuChoix();
      montrerLOngletChoisi();
    });

    return () => window.removeEventListener("resize", mesurer);
  });
</script>

<div class="ecran-carte" class:paysage>
  <header class="barre">
    {#if retour !== null}
      <!-- Un lien, pas un bouton : il quitte le jeu pour une autre page. -->
      <a class="petit-bouton" href={retour}>← Exercices</a>
    {/if}
    {#if auVoirLesPortes !== null}<button class="petit-bouton" onclick={auVoirLesPortes} aria-label="Revenir à l'accueil">Accueil</button>{/if}
    <h1>Le monde</h1>
    <button class="petit-bouton" onclick={() => (recherche = true)} aria-label="Chercher dans le jeu">Chercher</button>
    <!-- La vue d'ensemble : recule vers l'océan (les mers, les archipels, les îles à venir), posé sur
         l'archipel de l'étape choisie (src/ocean/Ocean.svelte, monde/LeMonde.svelte). -->
    <button class="petit-bouton zoom" onclick={() => auDezoomer(choix)} aria-label="Vue d'ensemble : reculer vers l'océan" data-zoom-arriere>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2" /><path d="M15 15l5.5 5.5M7 10h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
      <span class="mot">Vue d'ensemble</span>
    </button>
    <button class="petit-bouton" onclick={auVoirLaListe}>Liste</button>
  </header>
  {#if recherche}
    <Recherche auFermer={() => (recherche = false)} auOuvrir={ouvrirLeResultat} />
  {/if}

  <!-- Le bassin : la place réservée à la carte. Sur un écran large, il est plus haut que
       l'image ; la mer continue en dessous. -->
  <div class="bassin">
  <!-- Les onglets des régions. aria-pressed dit laquelle est montrée. Sur un téléphone,
       la rangée reste collée en haut de l'écran pendant que la carte défile. -->
  <nav class="regions" bind:this={rangeeDesOnglets} aria-label="Les régions de la carte">
    {#each regionsMontrees as uneRegion (uneRegion.cle)}
      <button class="region" aria-pressed={uneRegion.cle === region} onclick={() => changerDeRegion(uneRegion.cle)}>
        <span class="nom-de-region">{uneRegion.nom}</span>
      </button>
    {/each}
  </nav>
  <!-- La carte. --pas : la largeur d'un bouton d'étape, en pourcentage de l'image
       (48 points sur un téléphone). -->
  <div class="mer" bind:this={mer} style="--pas: {(48 / monde.largeur) * 100}%">
    <!-- Le dessin, écrit par dessin.js. {@html} pose ce texte tel quel dans la page :
         on ne s'en sert que pour un texte fabriqué par le programme lui-même. -->
    {@html dessin}

    <!-- Par-dessus le dessin : ce qui change quand on touche une étape. Même cadre que
         le dessin (viewBox), donc mêmes coordonnées. -->
    <svg class="dessus" viewBox="0 0 {monde.largeur} {monde.hauteur}" aria-hidden="true">
      {#each liens as lien (lien.autre)}
        {#if lien.trace !== null}
          <path class="ombre-du-lien" d={lien.trace} />
          <path class="lien" class:allume={lien.allume} d={lien.trace} />
        {/if}
      {/each}
      <circle class="anneau" cx={monde.stations[choix].x} cy={monde.stations[choix].y} r="22" />
      {#if pion !== null}
        <g transform="translate({pion.x} {pion.y})">
          <ellipse cx="0" cy="1" rx="8" ry="3.5" fill="#1d3b2a" opacity=".25" />
          <g class="pion">
            <path d="M-6.5 0q0-13 6.5-13t6.5 13Z" fill="#e5484d" />
            <path d="M0-13q6.5 0 6.5 13h-6.5Z" fill="#c2343a" />
            <circle cx="0" cy="-17" r="5.6" fill="#ffd9b0" stroke="#c2343a" stroke-width="1.4" />
          </g>
        </g>
      {/if}
      <!-- Le bouton du Chimiodex : une pastille pleine, pour qu'on voie qu'elle se touche
           (les noms des îles, eux, sont sur fond blanc). Deux petites cartes, puis le compte. -->
      {#if chimiodex !== null}
        <g transform="translate({chimiodex.x} {chimiodex.y})">
          <rect x={-LARGEUR_DU_BOUTON / 2} y="-13" width={LARGEUR_DU_BOUTON} height="29" rx="14.5" fill="#1f2430" opacity=".22" />
          <rect x={-LARGEUR_DU_BOUTON / 2} y="-15" width={LARGEUR_DU_BOUTON} height="29" rx="14.5" fill="#8e3fb5" stroke="#5a2377" stroke-width="2" />
          <rect x="-72" y="-8" width="11" height="15" rx="2" fill="#f2a81d" stroke="#5a2377" stroke-width="1.2" transform="rotate(-12 -66 0)" />
          <rect x="-66" y="-8" width="11" height="15" rx="2" fill="#fffdf6" stroke="#5a2377" stroke-width="1.2" transform="rotate(8 -60 0)" />
          <text x="-47" y="4" font-size="12" font-weight="800" fill="#fff" text-anchor="start">Chimiodex {collection.length} / {CARTES.length}</text>
        </g>
      {/if}
      <!-- Le bouton des cartes des parenthèses, au rouge de l'île. Seulement quand le jeu
           est ouvert depuis l'appli de la famille : ailleurs, aucune carte ne peut être gagnée. -->
      {#if hote.present && boutonDesCartes !== null}
        <g transform="translate({boutonDesCartes.x} {boutonDesCartes.y})">
          <rect x={-LARGEUR_DU_BOUTON_DES_CARTES / 2} y="-13" width={LARGEUR_DU_BOUTON_DES_CARTES} height="29" rx="14.5" fill="#1f2430" opacity=".22" />
          <rect x={-LARGEUR_DU_BOUTON_DES_CARTES / 2} y="-15" width={LARGEUR_DU_BOUTON_DES_CARTES} height="29" rx="14.5" fill="#a12c3d" stroke="#6e1b29" stroke-width="2" />
          <rect x="-48" y="-8" width="11" height="15" rx="2" fill="#f2b705" stroke="#6e1b29" stroke-width="1.2" transform="rotate(-12 -42 0)" />
          <rect x="-42" y="-8" width="11" height="15" rx="2" fill="#fffaf0" stroke="#6e1b29" stroke-width="1.2" transform="rotate(8 -36 0)" />
          <text x="-23" y="4" font-size="12" font-weight="800" fill="#fff" text-anchor="start">Cartes {gagnees.length} / {NOMBRE_DE_CARTES}</text>
        </g>
      {/if}
    </svg>

    <!-- Un bouton invisible sur chaque étape. aria-pressed dit lequel est choisi. -->
    {#each etapes as etape (etape.nom)}
      <button
        class="etape"
        style="left: {etape.gauche}%; top: {etape.haut}%"
        aria-label={etape.voix}
        aria-pressed={etape.nom === choix}
        onclick={() => choisirLEtape(etape.nom)}
      ></button>
    {/each}

    <!-- Le bouton invisible posé sur la pastille du Chimiodex. -->
    {#if chimiodex !== null}
      <button
        class="vers-le-chimiodex"
        style="left: {chimiodex.gauche}%; top: {chimiodex.haut}%; width: {chimiodex.largeur}%"
        aria-label={"Ouvrir ton Chimiodex : " + collection.length + " cartes sur " + CARTES.length}
        onclick={auOuvrirLeChimiodex}
      ></button>
    {/if}

    {#if hote.present && boutonDesCartes !== null && boutonDuNid !== null}
      <!-- Le bouton invisible posé sur la pastille des cartes des parenthèses. -->
      <button
        class="vers-les-cartes"
        style="left: {boutonDesCartes.gauche}%; top: {boutonDesCartes.haut}%; width: {boutonDesCartes.largeur}%"
        aria-label={"Ouvrir les cartes des parenthèses : " + gagnees.length + " sur " + NOMBRE_DE_CARTES}
        onclick={() => (couche = { sorte: "album" })}
      ></button>
      <!-- Le bouton invisible posé sur le nid du dragon. -->
      <button
        class="vers-le-nid"
        style="left: {boutonDuNid.gauche}%; top: {boutonDuNid.haut}%"
        aria-label={decrireLeDragon(creature.stade, creature.nom) + " : le voir de près"}
        onclick={() => (couche = { sorte: "nid" })}
      ></button>
    {/if}
  </div>
  </div>

  <!-- La fiche de l'épisode choisi. aria-live : un lecteur d'écran annonce son changement. -->
  <section class="fiche" bind:this={boiteDeLaFiche} aria-live="polite">
    <!-- LA SALLE D'ARCADE (23 décembre 2026, V2-E·b·1) : une pastille posée juste au-dessus de la fiche (elle
         la suit quand la fiche reste collée en bas), pour ne jamais cacher « Jouer ». En paysage, au bas de la fiche. -->
    {#if auArcade !== null}
      <button type="button" class="vers-l-arcade" onclick={auArcade} data-vers-l-arcade>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2 L16 12 L21 17 L14.5 15.5 L12 21 L9.5 15.5 L3 17 L8 12 Z" fill="currentColor" /></svg>
      <span>Salle d'arcade</span>
    </button>
    {/if}
    <p class="ligne">
      <span class="ile" style="color: {fiche.couleur}">{fiche.ile}</span>
      <span class="etat">{fiche.etat}</span>
    </p>
    <h2>{fiche.titre}</h2>
    <p class="resume">{fiche.resume}</p>

    {#if liens.length > 0}
      <!-- <details> : un bloc qui se déplie quand on touche son titre. Sur écran large,
           il est déjà ouvert. -->
      <details class="liens" open={paysage}>
        <summary>{resumeDesLiens}</summary>
        <ul>
          {#each liens as lien (lien.autre)}
            {#if lien.allume}
              <li class="allume">« {lien.titre} » : {lien.phrase}</li>
            {:else}
              <li>À allumer avec « {lien.titre} »</li>
            {/if}
          {/each}
        </ul>
      </details>
    {/if}

    {#if fiche.manque !== null}
      <p class="manque">Tu n'as pas encore traversé « {fiche.manque} ».</p>
    {/if}
    {#if fiche.compte !== null}
      <p class="compte">{fiche.compte}.</p>
    {/if}
    {#if fiche.carte !== null}
      <!-- L'étape est dorée : sa carte est gagnée. Toute la ligne est un bouton, qui
           l'ouvre en grand. La petite carte est une image ; le texte dit ce que fait le bouton. -->
      <button class="carte-gagnee" onclick={() => (couche = { sorte: "carte", etape: choix })}>
        <span class="petite-carte"><CarteDesParentheses carte={fiche.carte} /></span>
        <span class="mots-de-la-carte">Tu as gagné sa carte.<br /><span class="voir">Voir la carte</span></span>
      </button>
    {/if}
    {#if fiche.enConstruction}
      <!-- L'étape n'est pas encore codée : pas de bouton, on le dit. -->
      <p class="ailleurs">Cette étape est en construction. Elle arrivera bientôt.</p>
    {:else if fiche.ailleurs}
      <!-- Dans l'APK, ou le jeu ouvert seul : pas de bouton, on dit où l'île se joue. -->
      <p class="ailleurs">Cette île se joue dans l'appli de la famille.</p>
    {:else}
      <button class="bouton-principal" onclick={() => auChoisir(choix)}>{fiche.bouton}</button>
    {/if}

    <!-- La légende. Sur un téléphone, la place manque : elle n'apparaît que sur écran large. -->
    {#if paysage}
      <ul class="legende">
        <li><span class="rond traverse"></span>traversé : tu es allé jusqu'à sa porte</li>
        <li><span class="rond ouvert"></span>ouvert : le sentier y mène</li>
        <li><span class="rond envue"></span>en vue : pas encore</li>
        <li><span class="rond lanterne"></span>une lanterne par lien avec une autre île</li>
      </ul>
    {/if}
  </section>

  <!-- La couche qui se pose par-dessus la carte : l'album des parenthèses, une carte en
       grand, ou le nid du dragon. Elle ne montre rien tant que « couche » vaut null. -->
  <AlbumDesParentheses bind:couche {gagnees} {creature} />
</div>

<style>
  .ecran-carte {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  /* ---- La barre du haut ---- */
  .barre {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px;
    background: var(--carte);
    border-bottom: 1px solid var(--trait);
  }
  .barre h1 {
    flex: 1;                    /* le titre prend la place libre, les boutons vont au bord */
    margin: 0;
    font-size: 20px;
  }
  /* Un bouton plus bas que les boutons du jeu, pour ne pas alourdir la barre. Sa zone
     sensible fait quand même 44 points de haut. */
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
    text-decoration: none;
    white-space: nowrap;        /* « ← Exercices » ne se coupe pas en deux lignes */
  }
  /* Sur un téléphone, la barre porte jusqu'à trois boutons et le titre : on resserre tout
     d'un cran, et c'est le titre qui cède la place s'il en manque encore. */
  .barre h1 {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  @media (max-width: 430px) {
    .barre { gap: 6px; padding-left: 12px; padding-right: 12px; }
    .barre h1 { font-size: 18px; }
    .petit-bouton { padding: 0 10px; font-size: 14px; }
  }
  /* Le bouton de la vue d'ensemble : la loupe « − », puis son nom. Sur un petit téléphone, la loupe
     seule (le nom reste dit aux lecteurs d'écran) : le titre de la barre garde sa place. */
  .zoom { gap: 6px; }
  @media (max-width: 400px) {
    .zoom .mot { display: none; }
  }

  /* ---- Les onglets des régions ---- */
  .regions {
    position: sticky;           /* la rangée reste en haut de l'écran quand la carte défile */
    top: 0;
    z-index: 2;                 /* devant la carte et ses boutons d'étape */
    display: flex;
    gap: 2px;
    padding: 0 10px;
    overflow-x: auto;           /* quand il y aura trop de régions pour la largeur : on fait glisser */
    background: var(--carte);
    border-bottom: 1px solid var(--trait);
  }
  /* Le bouton fait 44 points de haut pour le doigt ; la pastille qu'on voit est plus basse. */
  .region {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 3px;
    border: none;
    background: transparent;
  }
  .nom-de-region {
    padding: 5px 12px;
    border: 2px solid var(--trait);
    border-radius: 16px;
    color: var(--encre-douce);
    font-size: 14px;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
  }
  .region[aria-pressed="true"] .nom-de-region {
    border-color: var(--action);
    background: var(--action);
    color: #fff;
  }
  .region:focus-visible .nom-de-region {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }

  /* ---- La carte ---- */
  .mer {
    position: relative;         /* les boutons d'étape se placent par rapport à cette boîte */
    isolation: isolate;         /* l'ordre d'empilement des boutons reste une affaire interne à la
                                   carte : aucun ne passe devant la fiche, collée en bas de l'écran */
    background: #3a9fdb;        /* la couleur de la mer, le temps que l'image arrive */
    line-height: 0;             /* pas d'interligne sous l'image */
  }
  /* L'image écrite par {@html} n'appartient pas à ce composant : :global() permet de la
     viser quand même. */
  .mer :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .mer .dessus {
    position: absolute;
    inset: 0;                   /* exactement par-dessus le dessin */
    pointer-events: none;       /* le doigt passe au travers, jusqu'aux boutons */
  }

  .etape {
    position: absolute;
    z-index: 1;                 /* devant le bouton du nid : là où ils se touchent, l'étape gagne */
    width: var(--pas);
    aspect-ratio: 4 / 5;        /* un peu plus haut que large : la pastille et son socle */
    transform: translate(-50%, -40%);
    padding: 0;
    border: none;
    border-radius: 40%;
    background: transparent;
  }
  .etape:focus-visible {
    outline: 3px solid var(--action);
  }
  /* Le bouton invisible du Chimiodex. Au moins 44 points de haut, pour le doigt. */
  .vers-le-chimiodex,
  .vers-les-cartes {
    position: absolute;
    min-height: 44px;
    transform: translate(-50%, -50%);
    padding: 0;
    border: none;
    border-radius: 22px;
    background: transparent;
  }
  /* Le bouton invisible du nid : un rond de 48 points, comme une étape. */
  .vers-le-nid {
    position: absolute;
    width: var(--pas);
    min-width: 44px;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
  }
  .vers-le-chimiodex:focus-visible,
  .vers-les-cartes:focus-visible,
  .vers-le-nid:focus-visible {
    outline: 3px solid var(--action);
  }

  /* L'anneau autour de l'étape choisie. */
  .anneau {
    fill: none;
    stroke: var(--action);
    stroke-width: 4;
  }
  /* Un lien : gris et en pointillés tant qu'il est éteint, doré quand il est allumé. */
  .ombre-du-lien {
    fill: none;
    stroke: #1f2430;
    stroke-width: 5.5;
    stroke-linecap: round;
    opacity: 0.22;
  }
  .lien {
    fill: none;
    stroke: #e8ecea;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-dasharray: 1 8;
  }
  .lien.allume {
    stroke: #ffd24a;
    animation: defiler 1.6s linear infinite;
  }
  .pion {
    animation: sautiller 1.1s ease-in-out infinite alternate;
  }
  @keyframes defiler {
    to { stroke-dashoffset: -18; }
  }
  @keyframes sautiller {
    to { transform: translateY(-4px); }
  }
  /* Qui a demandé à son appareil de réduire les animations n'en voit aucune. */
  @media (prefers-reduced-motion: reduce) {
    .lien.allume, .pion { animation: none; }
  }

  /* ---- La fiche ---- */
  .fiche {
    position: sticky;           /* elle reste collée en bas de l'écran pendant que la carte défile */
    bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 16px calc(14px + env(safe-area-inset-bottom)) 16px;
    background: var(--carte);
    border-top: 1px solid var(--trait);
  }
  .ligne {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin: 0;
    font-size: 13px;
  }
  .ile { font-weight: 800; }
  .etat { font-weight: 600; color: var(--encre-douce); }
  .fiche h2 {
    margin: 0;
    font-size: 19px;
    line-height: 1.2;
  }
  .resume {
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
    color: var(--encre-douce);
  }
  .liens {
    font-size: 14px;
    line-height: 1.4;
  }
  .liens summary {
    min-height: 32px;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    color: var(--encre-douce);
    cursor: pointer;
  }
  /* La petite lanterne devant le résumé des liens. */
  .liens summary::before {
    content: "";
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1px solid #9a6412;
    background: #ffd24a;
  }
  .liens ul {
    margin: 4px 0 0 0;
    padding: 0 0 0 18px;
    color: var(--encre-douce);
  }
  .liens li.allume { color: var(--encre); }
  /* Le compte des dernières réponses, sur l'île des parenthèses : une ligne discrète. */
  .compte {
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
    color: var(--encre-douce);
  }
  /* La carte gagnée : une petite carte, deux lignes de texte. Toute la ligne se touche. */
  .carte-gagnee {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 6px 12px 6px 8px;
    border: 1px solid var(--trait);
    border-radius: 12px;
    background: var(--fond);
    color: var(--encre);
    font-size: 14px;
    line-height: 1.4;
    text-align: left;
  }
  .carte-gagnee:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }
  .petite-carte {
    flex: none;
    width: 40px;
  }
  .voir {
    color: var(--action);
    font-weight: 700;
  }
  /* « ailleurs » : le mot qui remplace le bouton quand l'étape ne se joue pas ici. */
  .manque,
  .ailleurs {
    margin: 0;
    padding: 8px 12px;
    border-radius: 10px;
    background: #f0eee6;
    font-size: 14px;
    line-height: 1.4;
  }

  /* ---- Écran large : la carte à gauche, la fiche dans un volet à droite ---- */
  .ecran-carte.paysage {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;   /* la carte prend ce qui reste */
    grid-template-rows: auto 1fr;
  }
  .paysage .barre {
    grid-column: 1 / -1;        /* la barre court sur les deux colonnes */
  }
  /* Avec l'île du laboratoire, l'image est plus large que haute : sous elle, le bassin
     garde la couleur du bas de la mer, et on ne voit pas la couture. */
  .paysage .bassin {
    background: #2f8fd0;
  }
  /* La pastille de la salle d'arcade, au-dessus de la fiche (23/12/2026). */
  .vers-l-arcade { position: absolute; right: 12px; bottom: calc(100% + 10px); display: inline-flex; align-items: center; gap: 8px;
    min-height: 44px; padding: 0 14px; border: 2px solid #101a33; border-radius: 22px; background: #233a6b; color: #ffe27a;
    font: inherit; font-size: 14px; font-weight: 800; box-shadow: 0 3px 10px rgba(0, 0, 0, .25); cursor: pointer; }
  .vers-l-arcade span { color: #fff; }
  .paysage .vers-l-arcade { position: static; order: 99; align-self: flex-end; }
  .paysage .fiche {
    position: static;
    align-self: start;
    gap: 12px;
    padding: 24px;
    border-top: none;
  }
  .paysage .fiche h2 { font-size: 22px; }

  /* ---- La légende (écran large) ---- */
  .legende {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 12px 0 0 0;
    padding: 16px 0 0 0;
    border-top: 1px solid var(--trait);
    list-style: none;
    font-size: 13px;
    line-height: 1.3;
    color: var(--encre-douce);
  }
  .legende li {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  /* Le petit rond de chaque ligne de la légende : les couleurs des pastilles de la carte. */
  .rond {
    flex: none;
    width: 14px;
    height: 14px;
    box-sizing: border-box;
    border-radius: 50%;
    border: 3px solid #1f9d6b;
    background: #fffdf6;
  }
  .rond.ouvert { border-color: #ff8a1f; }
  .rond.envue { border-color: #9aa39d; background: #eef1ee; }
  .rond.lanterne { width: 10px; height: 10px; margin: 0 2px; border: 1px solid #9a6412; background: #ffd24a; }
  .paysage .resume { font-size: 15px; }
</style>
