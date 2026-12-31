<!--
  COMPOSANT « BRIQUE » : LA CARTE AU NOUVEAU MOULE
  ================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md, tranches M0 puis M1.) Une notion est une brique
  de construction : elle RÉCLAME d'autres notions et elle en FOURNIT une. Cette carte le
  montre sur ses bords, comme une brique à emboîter montre ses tenons :

      la tranche du haut   ce que la brique fournit : des tenons en relief ;
      la tranche du bas    ce qu'elle réclame : des creux, un par notion (un ✓ marque ce
                           qu'on possède déjà).

      <Brique {carte} {figure} />                       (le recto, comme une image)
      <Brique {carte} {figure} retournee />             (le verso, comme une image)
      <Brique {carte} {figure} retournable />           (les deux faces, et de quoi la retourner)
      <Brique {carte} taille="petite" />                (le petit format, 70 × 98 mm)
      <Brique {carte} taille="vignette" />              (la vignette, pour un écran : moins de 240 px)
      <Brique {carte} taille="auto" />                  (la vignette sous 240 px de large, la petite au-delà)
      <Brique {carte} etat="a-gagner" />                (étoiles vides)
      <Brique {carte} etat="silhouette" />              (le titre seul)
      <Brique etat="talon" talon={briqueDUnTalon(cle, 3)} />
      <Brique carte={carteDeNotion} etat="lue" />       (une notion sans étape, lue : grise, mais tout se lit ;
                                                         "a-lire" : la même, pas encore lue)
      <Brique {carte} auTenon={(sens, cle) => …} />     (les noms des tenons sont des boutons)

  ELLE NE REMPLACE PAS CarteDeLOcean.svelte : le primaire et le collège gardent l'ancienne
  carte. Seules les cartes dont la source dit « moule: "brique" » sortent ici ; c'est
  CarteDuJeu.svelte qui choisit entre les deux.

  CE QUE LA BRIQUE DIT vient de deux endroits :
    - la carte elle-même (src/ocean/cartes.js) : titre, règle, phrase, pastille, résumé, adresse ;
    - ce que brique.js DÉDUIT de la carte des notions : la nature, les tenons, les filières,
      le pont. Rien de cela n'est écrit dans les cartes.

  LE GABARIT : toutes les tailles sont comptées dans une unité, « --u », un huit-centième de
  la largeur de la carte. La carte rapetisse ou grandit d'un bloc, comme une photo. Ses
  proportions sont celles d'une feuille A6 : 105 sur 148 mm, soit 800 sur 1127 unités.

  TROIS TAILLES, UNE SEULE SOURCE. La grande (A6) montre tout. La petite (70 × 98 mm) coupe :
  sa pastille s'arrête à 180 signes, et son verso n'a ni l'adresse ni les filières.
  LA VIGNETTE (PROCHAINE-TRANCHE.md du 16/12, 22 h, § 2.1, tranche M4c) : à 172 px de large, la
  petite brique était illisible (son résumé faisait cinq pixels). Toute brique rendue à moins de
  240 px est donc une vignette : la tranche du haut et ses tenons SANS leurs noms, l'en-tête réduit
  aux étoiles, le dessin, le cartouche de nature et le titre (deux lignes au plus, 14 px au moins à
  172 px de large) ; ni résumé, ni pied ; la tranche du bas et ses creux, sans noms. Ouverte en
  grand, la brique redevient la grande. Avec taille="auto", la brique mesure sa largeur et choisit :
  la vignette sous 240 px, la petite au-delà. Le verso d'une vignette est celui de la petite.

  QUATRE ÉTATS (§ 3 du moule) : gagnee (étoiles pleines), a-gagner (étoiles vides),
  silhouette (le titre seul), talon (gris, en pointillé : personne ne l'a encore dessinée).
  LES ÉTOILES COMPTENT LE NIVEAU, jamais la réussite. Ni score, ni verrou.

  LES TENONS EN RELIEF (décision de Jérôme, 16 décembre, 16 h 40). Les deux bandes sont les
  tranches d'une brique vue de biais, dessinées en SVG : trois faces (le dessus, le devant,
  le côté), et sur le dessus un cylindre par tenon. La tranche du bas est translucide : on y
  voit les creux, en pointillé. Un tenon et un creux de même rang sont à la même place :
  deux briques posées l'une sur l'autre s'emboîtent (Emboitement.svelte). Les NOMS sont
  écrits à côté, jamais sur les tenons. Arêtes nettes : le chanfrein attend la finition.
  Ce n'est pas de la 3D : c'est un dessin, il s'imprime et marche hors ligne.

  LES GESTES (tranche M1). Rien ne bouge tout seul : chaque mouvement répond à un doigt.
    - RETOURNER : un demi-tour de 400 ms autour de l'axe vertical, en touchant la brique ou
      par le bouton placé dessous (pour le clavier et les lecteurs d'écran) ;
    - GLISSER : toucher le nom d'un tenon appelle « auTenon » ; c'est BriqueQuiGlisse.svelte
      qui fait entrer la brique voisine ;
    - EMBOÎTER : Emboitement.svelte.
  Qui a demandé moins d'animations à son appareil (prefers-reduced-motion) voit la face
  changer d'un coup.

  QUATRE COULEURS PAR BRIQUE : l'encre, le papier, la couleur de l'île (et ses nuances), la
  couleur de la nature. Tout texte se lit à 4,5 pour 1 au moins : les couleurs sont
  assombries par le calcul quand il le faut (lisibleSur, encreSur, brique.js).
  LA BRIQUE GARDE SES COULEURS quel que soit le thème de l'appareil : c'est un objet.

  UNE BRIQUE NON RETOURNABLE EST UNE IMAGE, cachée aux lecteurs d'écran : c'est à celui qui
  la pose de dire ce qu'elle est. La face qu'on ne voit pas est « inert » : elle ne se lit
  pas et ne se touche pas.

  LE DESSIN vient de src/ocean/figures.js : c'est le seul endroit où du code est posé tel
  quel dans la page ({@html}) ; il vient du programme lui-même, jamais du réseau ni du
  joueur. Il est repeint ici en deux couleurs, sans dégradé ; il sera refait en M4.

  LES MOLÉCULES EN VOLUME (18 décembre 2026, tranche « la chimie au propre », PROCHAINE-TRANCHE.md § A.2).
  Une carte dont la source porte la clé « volume » (carbone2, carbone3, carbone5) montre, à la place de son
  dessin, ses molécules en boules et bâtons, qui tournent doucement et qu'on tourne au doigt : le composant
  du Chimiodex, Molecule3D.svelte, nourri par src/ocean/volume.js. Deux molécules se posent côte à côte, à la
  même échelle. La vignette garde le dessin plat : trop petite pour qu'on y tourne quoi que ce soit.
  Le doigt qui fait tourner la molécule ne retourne pas la brique (Molecule3D retient ce clic-là).
-->
<script>
  import "../polices/polices-brique.css";
  import "../polices/polices-chimiodex.css";   // « Atkinson Hyperlegible » : les mots des dessins de notion
  import Formule from "./Formule.svelte";
  import Molecule3D from "./Molecule3D.svelte";
  import { LARGEUR as LARGEUR_DU_VOLUME, HAUTEUR as HAUTEUR_DU_VOLUME } from "../lib/molecule-3d.js";
  import { modelesDuVolume } from "../ocean/volume.js";
  import { dessinAutonome } from "../ocean/dessin-de-notion.js";
  import { dessinsDeNotion, demanderLesDessinsDeNotion } from "../ocean/dessins-de-notion.svelte.js";
  import { jeuDeLaNotion } from "../ocean/jeux/index.js";
  import { boutonsDuDessin } from "../ocean/jeux/jouer.js";
  import { Partie } from "../ocean/jeux/partie.svelte.js";
  import DessinQuiSeJoue from "../ocean/jeux/DessinQuiSeJoue.svelte";
  import CommandesDuDessin from "../ocean/jeux/CommandesDuDessin.svelte";
  import { ILE, formeDeLaCarte } from "../ocean/ocean.js";
  import { hote } from "../lib/hote.svelte.js";
  import {
    ENCRE, PAPIER, GRIS_DU_TALON, ETOILES_AU_PLUS, LONGUEURS, RELIEF, VIGNETTE_SOUS,
    briqueDeLaCarte, couper, meler, lisibleSur, encreSur, placeDuTenon,
  } from "../ocean/brique.js";

  let {
    carte = null,                  // une carte de CARTES (src/ocean/cartes.js) ; null pour un talon
    figure = null,                 // l'intérieur de son dessin, ou null s'il n'est pas encore chargé
    taille = "grande",             // "grande" (A6), "petite" (70 × 98 mm), "vignette" (moins de 240 px) ou "auto"
    etat = "gagnee",               // "gagnee", "a-gagner", "silhouette", "talon", "lue" ou "a-lire"
    retournable = false,           // true : on peut la retourner, au doigt ou par son bouton
    joue = false,                  // true : la carte est ouverte en grand, son dessin se joue s'il a un jeu
    retournee = $bindable(false),  // true : c'est le verso qu'on voit
    possedees = [],                // les clés des notions que le joueur possède déjà (leur creux reçoit un ✓)
    talon = null,                  // pour l'état « talon » : ce que rend briqueDUnTalon (brique.js)
    ile: cleDeLIle = null,         // pour un talon : la clé de son île, s'il en a une
    auTenon = null,                // (sens, clé) => … : appelée quand on touche le nom d'un tenon ; null : ce sont des étiquettes
    creuxOuverts = false,          // true : la tranche du bas laisse voir ce qui est dessous (Emboitement.svelte)
  } = $props();

  let estUnTalon = $derived(etat === "talon");
  let enSilhouette = $derived(etat === "silhouette");
  // LA CARTE GRISE (26 décembre 2026, ocean/carte-de-notion.js) : une notion qu'on lit avant de pouvoir la
  // jouer. Sans couleur, mais le papier, le trait plein et tout le texte : on ne la confond pas avec un
  // talon (fond gris, pointillé, « ? »).
  let grise = $derived(etat === "lue" || etat === "a-lire");
  /*
    LE DESSIN D'UNE CARTE DE NOTION (31 décembre 2026). La carte nomme son dessin (« illustration »), et
    c'est la brique qui va le chercher : aucun écran n'a à le lui passer. Les dessins arrivent à la
    demande (ocean/dessins-de-notion.svelte.js) ; le temps qu'ils arrivent, le cadre reste vide, et s'ils
    n'arrivent pas, la brique montre ce qu'elle montrait avant eux : la formule, ou le signe de la nature.
    Sans « illustration », c'est aussi la formule ou le signe. La formule se lit toujours au verso.
    À LIRE, le dessin a ses couleurs ; LUE (dans l'album, pas encore jouée), il les perd comme la carte.
  */
  const pose = $props.id();
  let illustration = $derived(grise && carte?.illustration ? carte.illustration : null);
  $effect(() => { if (illustration !== null) demanderLesDessinsDeNotion(); });
  // Qui a demandé moins d'animations à son appareil reçoit le dessin à l'arrêt (trois dessins bougent).
  const moinsDAnimations = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  let contenuDeLIllustration = $derived(illustration === null ? null : dessinsDeNotion.de(illustration));
  let dessinDeNotion = $derived(contenuDeLIllustration === null ? null
    : dessinAutonome(contenuDeLIllustration, dessinsDeNotion.degrades, pose, { sansAnimation: moinsDAnimations }));
  // Le dessin est demandé et n'est pas encore là : on n'affiche pas la formule pour la remplacer aussitôt.
  let attendLeDessin = $derived(illustration !== null && !dessinsDeNotion.prets && !dessinsDeNotion.echec);
  /*
    LE DESSIN QUI SE JOUE (31 décembre 2026). 54 cartes de notion ont un dessin qui vit (ocean/jeux).
    Il ne vit que sur la carte ouverte en grand (« joue ») : en vignette et sur le papier, il reste fixe.
    La partie naît avec la carte et s'en va avec elle ; elle n'écrit rien nulle part : jouer avec un
    dessin n'est pas jouer une étape, la carte reste grise. Tant que le jeu n'est pas arrivé, ou s'il
    n'arrive pas, la carte montre son dessin fixe.
  */
  let notionJouee = $derived(joue && !vignette && illustration !== null && jeuDeLaNotion(illustration) !== null ? illustration : null);
  let partie = $state.raw(null);
  $effect(() => {
    const notion = notionJouee;
    if (notion === null) return;
    partie = new Partie(notion, moinsDAnimations);
    return () => { partie = null; };
  });
  let seJoue = $derived(partie !== null && partie.prete && contenuDeLIllustration !== null);
  let mentionDeLecture = $derived(etat === "lue" ? "lue, pas encore jouée" : "à lire");
  // La largeur à l'écran, mesurée : pour taille="auto", elle choisit entre la vignette et la petite.
  // Tant qu'elle n'est pas mesurée (0), on part de la vignette : c'est le cas le plus courant.
  let largeur = $state(0);
  let vignette = $derived(taille === "vignette" || (taille === "auto" && largeur < VIGNETTE_SOUS));
  // La petite : demandée, ou la vignette pour son verso (le même texte, coupé de même).
  let petite = $derived(taille === "petite" || taille === "auto" || vignette);
  // L'en-tête des cartes : ce que le parent a réglé chez l'hôte (la classe, par défaut).
  let enTete = $derived(hote.lecture?.enTeteDesCartes ?? "classe");
  let brique = $derived(carte ? briqueDeLaCarte(carte, enTete) : null);
  let ile = $derived(ILE[carte?.ile ?? cleDeLIle] ?? null);
  let forme = $derived(carte ? formeDeLaCarte(carte) : null);

  // Ce que les deux tranches et le cartouche montrent, pour une carte ou pour un talon.
  let titre = $derived(estUnTalon ? (talon?.titre ?? "") : carte.titre);
  let nature = $derived(estUnTalon ? talon?.nature : brique.nature);
  // La notion de cette brique : c'est elle que son tenon du haut fournit.
  let cleDeLaNotion = $derived(estUnTalon ? (talon?.cle ?? null) : (brique.notion?.cle ?? null));
  let fournit = $derived(enSilhouette ? [] : (estUnTalon ? (talon?.fournit ?? []) : brique.fournit).map((nom) => ({ cle: cleDeLaNotion, nom })));
  let reclame = $derived(estUnTalon ? (talon?.reclame ?? []) : enSilhouette ? [] : brique.reclame);

  // ---- Les couleurs -------------------------------------------------------------------
  // Un talon est gris ; une silhouette garde la couleur de son île, sans rien dire d'autre.
  let k = $derived(estUnTalon || grise || ile === null ? GRIS_DU_TALON.trait : ile.couleur);
  let fond = $derived(estUnTalon ? GRIS_DU_TALON.fond : PAPIER);
  let kPale = $derived(estUnTalon ? "#dfe2e4" : grise ? GRIS_DU_TALON.fond : meler(k, PAPIER, 0.14));
  let kClair = $derived(meler(k, "#ffffff", 0.5));       // le dessus de la tranche et des tenons, en pleine lumière
  let kSombre = $derived(meler(k, ENCRE, 0.7));          // le côté de la tranche, à l'ombre
  let kTranslucide = $derived(meler(k, fond, 0.3));      // la tranche du bas, vue à travers
  let kTexte = $derived(lisibleSur(k, fond));            // la couleur de l'île, pour un texte sur le papier
  let kTextePale = $derived(lisibleSur(k, kPale));       // la même, pour un texte sur le fond pâle
  let motDuHaut = $derived(encreSur(k));                 // « fournit », écrit sur le devant de la tranche
  let motDuBas = $derived(encreSur(kTranslucide));       // « réclame », sur la tranche translucide
  let couleurDeNature = $derived(lisibleSur(grise ? GRIS_DU_TALON.trait : nature?.couleur ?? GRIS_DU_TALON.trait, fond));
  let gris = $derived(lisibleSur("#6b6156", fond));      // le gris du pied

  let etoiles = $derived(brique?.etoiles ?? 0);
  // Les molécules en volume, s'il y en a (src/ocean/volume.js) ; jamais sur la vignette, un talon ou une silhouette.
  let volumes = $derived(carte && !vignette && !estUnTalon && !enSilhouette ? modelesDuVolume(carte) : []);
  // Une brique qu'on manipule (qu'on retourne, ou dont on touche les tenons) n'est pas une simple image :
  // la molécule s'y atteint au clavier, et les lecteurs d'écran lisent sa description.
  let manipulable = $derived(retournable || auTenon !== null);
  // Le cadre de chaque molécule épouse sa case : la hauteur du dessin de Molecule3D est fixe (250 unités),
  // sa largeur suit la proportion de la case mesurée. Sans cela, la molécule, dessinée dans un cadre plus
  // large que haut, n'occupait que le milieu d'une case presque carrée. Tant que rien n'est mesuré : 600.
  let caseDuVolume = $state({ largeur: 0, hauteur: 0 });
  let largeurDUneMolecule = $derived(caseDuVolume.largeur > 0 && caseDuVolume.hauteur > 0
    ? HAUTEUR_DU_VOLUME * caseDuVolume.largeur / caseDuVolume.hauteur / volumes.length
    : LARGEUR_DU_VOLUME / Math.max(1, volumes.length));
  // Le dessin, écrit en entier pour être posé d'un bloc.
  let dessin = $derived(figure === null ? "" : `<svg viewBox="0 0 320 200">${figure}</svg>`);
  // La pastille : entière sur la grande brique, coupée sur la petite.
  let pastille = $derived(carte?.pastille ? couper(carte.pastille, petite ? LONGUEURS.pastilleEnPetit : LONGUEURS.pastille) : null);
  // Sa date est écrite en couleur : on la sépare du reste du texte quand il commence par elle.
  let debutDeLaPastille = $derived(pastille ? (/^(Vers )?-?\d{3,4}/u.exec(pastille)?.[0] ?? "") : "");
  let suiteDeLaPastille = $derived(pastille ? pastille.slice(debutDeLaPastille.length) : "");
  // Un talon et une silhouette n'ont pas de verso : il n'y a rien à lire derrière.
  let avecVerso = $derived(!estUnTalon && !enSilhouette);
  let montreLeVerso = $derived(avecVerso && retournee);

  function retourner() {
    if (retournable && avecVerso) retournee = !retournee;
  }

  // Le joueur touche le nom d'un tenon. stopPropagation : ce toucher ne retourne pas la brique.
  function toucherUnTenon(evenement, sens, cle) {
    evenement.stopPropagation();
    auTenon?.(sens, cle);
  }

  // ---- Un verso bavard ------------------------------------------------------------------
  // Le texte du verso est écrit le plus gros possible, puis réduit cran par cran tant qu'il
  // dépasse de la brique. La petite brique a moins de cases et s'imprime plus petit : son
  // texte part de plus gros.
  const CORPS_LE_PLUS_GROS = { grande: 36, petite: 46 };   // en unités de la carte
  const CORPS_LE_PLUS_PETIT = 20;
  let boiteDuVerso = $state();

  function ajusterLeVerso(boite) {
    let corps = CORPS_LE_PLUS_GROS[petite ? "petite" : "grande"];
    boite.style.setProperty("--corps", corps);
    while (corps > CORPS_LE_PLUS_PETIT && boite.scrollHeight > boite.clientHeight + 1) {
      corps -= 1;
      boite.style.setProperty("--corps", corps);
    }
    // Une carte grise a parfois une formule plus LARGE que sa case (26 décembre 2026) : elle seule rapetisse.
    // Les cartes d'étape gardent leur réglage d'avant.
    const formule = grise ? boite.querySelector(".formule-du-verso") : null;
    if (formule === null) return;
    let part = 1.1;
    formule.style.setProperty("--part", part);
    while (part > 0.5 && (formule.scrollWidth > formule.clientWidth || boite.scrollWidth > boite.clientWidth)) {
      part -= 0.05;
      formule.style.setProperty("--part", part);
    }
  }

  // La carte, par sa clé : l'album rend un objet neuf à chaque lecture pour la même carte, et une mesure
  // n'a pas à repartir pour autant (31 décembre 2026 : 150 cartes lues remesurées à chaque carte refermée).
  let cleDeLaCarte = $derived(carte?.etape ?? carte?.notion ?? null);

  // La formule du recto d'une carte grise : la plus grosse possible, réduite tant qu'elle déborde de son cadre.
  let cadreDeLaFormule = $state();
  $effect(() => {
    const cadre = cadreDeLaFormule;
    if (!cadre) return;
    cleDeLaCarte; vignette;
    // Centrée, une formule trop large déborde des DEUX côtés, et scrollWidth ne voit que la droite : on compare
    // la largeur de la formule elle-même à celle du cadre. (Pas getBoundingClientRect : une brique qui se
    // retourne y est écrasée.)
    const deborde = () => {
      const dessin = cadre.querySelector(".katex-html, .inconnue");
      if (dessin === null) return false;
      const marge = 8;
      return dessin.scrollWidth > cadre.clientWidth - marge || dessin.scrollHeight > cadre.clientHeight - marge
        || dessin.offsetWidth > cadre.clientWidth - marge || dessin.offsetHeight > cadre.clientHeight - marge;
    };
    const ajuster = () => {
      let corps = vignette ? 84 : 60;
      cadre.style.setProperty("--corps-de-la-formule", corps);
      while (corps > 16 && deborde()) {
        corps -= 2;
        cadre.style.setProperty("--corps-de-la-formule", corps);
      }
    };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(cadre);
    // Les polices de KaTeX n'arrivent qu'à la première formule, APRÈS cette mesure : on mesure à nouveau.
    document.fonts?.addEventListener?.("loadingdone", ajuster);
    return () => {
      observateur.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", ajuster);
    };
  });

  $effect(() => {
    const boite = boiteDuVerso;
    if (!boite) return;
    // Le verso d'une carte grise en vignette, que rien ne retourne, ne se mesure pas : personne ne le voit, et
    // chaque mesure oblige le navigateur à remettre la page en place. Un élève de terminale en a jusqu'à 169
    // dans son album (31 décembre 2026). Les cartes d'étape gardent leur réglage d'avant.
    if (grise && vignette && !retournable && !retournee) return;
    cleDeLaCarte; taille;   // lus pour que ce bloc se relance quand la carte ou la taille change
    const ajuster = () => { if (boite.clientHeight > 0) ajusterLeVerso(boite); };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(boite);
    document.fonts?.ready.then(ajuster);
    if (grise) document.fonts?.addEventListener?.("loadingdone", ajuster);
    return () => {
      observateur.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", ajuster);
    };
  });

  // Les mesures du relief, pour le dessin des tranches (voir RELIEF, brique.js, et le § 7 du moule).
  const { hauteur: HAUTEUR, devant: DEVANT, biais: BIAIS, ciel: CIEL, aplati: A, hauteurDuTenon: MONTE, base: BASE } = RELIEF;
  const R = RELIEF.diametre / 2;
</script>

<!--
  UNE TRANCHE ET SES TENONS. « sens » : "haut" (fournit) ou "bas" (réclame).
  Le dessin est un SVG de 800 sur 100 : le dessus de la tranche (un parallélogramme, en
  clair), son devant (un rectangle, à la couleur de l'île), son côté (à l'ombre). Sur le
  dessus, un cylindre par tenon : un corps, et une ellipse pour son sommet. En bas, la
  tranche est translucide et les cylindres sont des creux, en pointillé.
-->
{#snippet tranche(sens, mot, tenons)}
  {@const haut = sens === "haut"}
  {@const Y = haut ? CIEL : 0}                      <!-- le haut du dessus de la tranche, dans son dessin -->
  {@const H = Y + HAUTEUR}                          <!-- la hauteur du dessin : en haut, le ciel des tenons en plus -->
  {@const ARETE = Y + HAUTEUR - DEVANT}             <!-- l'arête entre le dessus et le devant -->
  <!-- Trois creux et trois noms ne tiennent pas sur la tranche : les noms passent dessous, en
       petit (§ 2.1 de la tranche du 16/12). Deux noms longs aussi. -->
  <!-- M4c : deux noms qui, ensemble, dépassent 40 signes (« La boîte à étiquette », « Encore, encore,
       encore ») ne tiennent pas non plus. -->
  {@const nomsDessous = !vignette && !haut && (tenons.length === 3 || (tenons.length === 2 && (tenons.some((t) => [...t.nom].length > 22) || tenons.reduce((n, t) => n + [...t.nom].length, 0) > 40)))}
  <div class="tranche {sens}" class:ouverte={!haut && creuxOuverts} class:noms-dessous={nomsDessous} data-tenons={tenons.length}>
    <svg class="relief" viewBox="0 0 800 {H}" preserveAspectRatio="none" aria-hidden="true">
      <!-- La dalle : le dessus (clair), le devant (la couleur de l'île), le côté (à l'ombre). -->
      <g class="dalle">
        <polygon class="dessus" points="{BIAIS},{Y} 800,{Y} {800 - BIAIS},{ARETE} 0,{ARETE}" />
        <rect class="devant" x="0" y={ARETE} width={800 - BIAIS} height={DEVANT} />
        <polygon class="cote" points="{800 - BIAIS},{ARETE} 800,{Y} 800,{H} {800 - BIAIS},{H}" />
      </g>
      <!-- En haut, un cylindre par notion fournie, qui monte au-dessus de la tranche. En bas, un
           creux par notion réclamée : une ellipse en pointillé, le fond pâle de l'île dedans.
           Sans rien à fournir (un talon, une silhouette), un creux vide en haut aussi. -->
      {#each (tenons.length > 0 ? tenons : [null]) as tenon, rang (rang)}
        {@const x = placeDuTenon(rang)}
        {@const yBase = Y + BASE}
        {#if haut && tenon !== null}
          <g class="tenon" data-tenon={tenon.cle}>
            <path class="corps" d="M{x - R} {yBase - MONTE} V{yBase} A{R} {A} 0 0 0 {x + R} {yBase} V{yBase - MONTE} Z" />
            <ellipse class="sommet" cx={x} cy={yBase - MONTE} rx={R} ry={A} />
          </g>
        {:else}
          <g class="tenon creux" data-tenon={tenon?.cle ?? ""}><ellipse class="sommet" cx={x} cy={yBase} rx={R} ry={A} /></g>
        {/if}
      {/each}
    </svg>
    <!-- Une vignette n'écrit ni le mot ni les noms : à sa taille, ils feraient quatre pixels. -->
    {#if !vignette}
    <span class="mot">{mot}</span>
    <!-- Les noms, à droite des tenons, dans le même ordre, jamais dessus. data-nombre : plus il y en a, plus ils sont écrits petit. -->
    <div class="noms" data-nombre={tenons.length} style="--debut: {placeDuTenon(Math.max(tenons.length, 1) - 1) + R + 14};">
      {#each tenons as tenon (tenon.cle ?? tenon.nom)}
        {#if auTenon}
          <button type="button" class="nom" class:long={[...tenon.nom].length > 32} class:tres-long={[...tenon.nom].length > 42} data-tenon={tenon.cle} onclick={(evenement) => toucherUnTenon(evenement, sens, tenon.cle)}
            aria-label={sens === "haut" ? "Voir une brique qui réclame « " + tenon.nom + " »" : "Voir la brique « " + tenon.nom + " »"}>
            {#if sens === "bas" && possedees.includes(tenon.cle)}<span class="coche" aria-hidden="true">✓</span>{/if}{tenon.nom}
          </button>
        {:else}
          <span class="nom" class:long={[...tenon.nom].length > 32} class:tres-long={[...tenon.nom].length > 42} data-tenon={tenon.cle}>
            {#if sens === "bas" && possedees.includes(tenon.cle)}<span class="coche" aria-hidden="true">✓</span>{/if}{tenon.nom}
          </span>
        {/if}
      {/each}
    </div>
    {/if}
  </div>
{/snippet}

<div
  class="brique"
  class:petite={petite && !vignette}
  class:vignette
  class:talon={estUnTalon}
  bind:clientWidth={largeur}
  class:silhouette={enSilhouette}
  class:grise
  data-etat={etat}
  style="--k: {k}; --k-pale: {kPale}; --k-clair: {kClair}; --k-sombre: {kSombre}; --k-translucide: {kTranslucide}; --k-texte: {kTexte}; --k-texte-pale: {kTextePale}; --mot-haut: {motDuHaut}; --mot-bas: {motDuBas}; --nature: {couleurDeNature}; --fond: {fond}; --gris: {gris};"
>
  <!-- Les noms des tenons, quand ce sont des boutons, doivent rester lisibles par un lecteur
       d'écran : la scène n'est alors pas cachée. -->
  <div class="scene" aria-hidden={retournable || auTenon ? undefined : "true"}>
    <!-- Le clic sur la brique est un raccourci pour le doigt et la souris. Le clavier et les
         lecteurs d'écran passent par le vrai bouton, juste en dessous. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="carte" class:retournee={montreLeVerso} class:se-retourne={retournable && avecVerso} onclick={retourner}>

      <!-- ================= LE RECTO ================= -->
      <article class="face recto" aria-label={"Brique « " + titre + " », recto"} inert={montreLeVerso}>
        {@render tranche("haut", "fournit", fournit)}

        <div class="milieu">
          <!-- L'en-tête : l'île, le niveau, les étoiles. -->
          <div class="entete">
            {#if !vignette}<span class="ile">{ile?.nom ?? "Sur la carte"}</span>{/if}
            {#if brique && !enSilhouette}
              {#if brique.niveau && !vignette}<span class="niveau">{brique.niveau}</span>{/if}
              <!-- Les étoiles disent le niveau. Pleines : la brique est gagnée ; vides : à gagner. -->
              {#if grise}<span class="mention">{mentionDeLecture}</span>{:else}
              <span class="etoiles">{#each { length: ETOILES_AU_PLUS } as _, i}<span class:eteinte={i >= etoiles}>{etat === "gagnee" && i < etoiles ? "★" : "☆"}</span>{/each}</span>
              {/if}
            {/if}
          </div>

          <!-- Le dessin prend toute la hauteur libre. Les lecteurs d'écran lisent le titre et le résumé. -->
          {#if volumes.length > 0}
            <!-- Les molécules en volume, à la place du dessin. Ce n'est pas .dessin : ses règles (« pas de
                 dégradé ») éteindraient les reflets des boules. Une seule invitation à tourner, sur la première. -->
            <div class="volume" data-volume={volumes.length} bind:clientWidth={caseDuVolume.largeur} bind:clientHeight={caseDuVolume.hauteur}>
              {#each volumes as modele, rang (rang)}
                <div class="une-molecule">
                  <Molecule3D {modele} largeur={largeurDUneMolecule} invite={rang === 0 ? 0.5 : false} focusable={manipulable} enPause={montreLeVerso} />
                </div>
              {/each}
            </div>
          {:else if seJoue}
            <!-- Le même dessin, vivant : la partie y change ce qu'il faut. Ses boutons sont sous la brique. -->
            <div class="dessin-de-notion" data-dessin-de-notion={illustration} data-se-joue style:--k-dessin={ile?.couleur ?? GRIS_DU_TALON.trait}>
              <DessinQuiSeJoue {partie} contenu={contenuDeLIllustration} degrades={dessinsDeNotion.degrades} {pose} visible={!montreLeVerso} />
            </div>
          {:else if dessinDeNotion !== null}
            <!-- Le dessin de la carte de notion, dans ses couleurs (celles de la relecture de Jérôme). -->
            <div class="dessin-de-notion" data-dessin-de-notion={illustration} style:--k-dessin={ile?.couleur ?? GRIS_DU_TALON.trait} aria-hidden="true">{@html dessinDeNotion}</div>
          {:else if attendLeDessin}
            <div class="dessin-de-notion en-attente" data-dessin-de-notion-attendu={illustration} aria-hidden="true"></div>
          {:else if grise}
            <div class="cadre-de-la-formule" bind:this={cadreDeLaFormule}>
              {#if carte.formule}<Formule latex={carte.formule} bloc />{:else}<span class="inconnue" aria-hidden="true">{nature?.icone ?? ""}</span>{/if}
            </div>
          {:else}
            <div class="dessin" aria-hidden="true">
              {#if estUnTalon || enSilhouette}<span class="inconnue">?</span>{:else}{@html dessin}{/if}
            </div>
          {/if}

          <!-- Le cartouche de nature, le titre et le résumé vont ensemble, collés au pied. -->
          <div class="texte">
            {#if nature}
              <div class="cartouche"><span class="icone" aria-hidden="true">{nature.icone}</span>{nature.nom}</div>
            {/if}
            <div class="titre">{titre}</div>
            {#if vignette}
              <!-- La vignette s'arrête au titre. -->
            {:else if estUnTalon}
              <p class="resume">{talon?.phrase}</p>
            {:else if !enSilhouette}
              <p class="resume">{brique.resume}</p>
            {/if}
          </div>

          {#if brique && !enSilhouette && !vignette}
            <div class="pied">
              <span>{[nature?.nom, brique.date].filter(Boolean).join(" · ")}</span>
              <span class="pied-droite">{grise ? "son étape n'existe pas encore" : "étape " + carte.numero}</span>
            </div>
          {/if}
        </div>

        {@render tranche("bas", "réclame", reclame)}
      </article>

      <!-- ================= LE VERSO ================= -->
      {#if avecVerso}
        <article class="face verso" aria-label={"Brique « " + titre + " », verso : la règle"} inert={!montreLeVerso}>
          <div class="dos" bind:this={boiteDuVerso}>
            <div class="titre-du-verso">{titre}</div>

            <!-- 1. La règle, et sa formule quand elle en a une. -->
            <div class="case">
              <div class="etiquette">La règle</div>
              {#if carte.formule}<div class="formule formule-du-verso"><Formule latex={carte.formule} bloc /></div>{/if}
              <div class="regle">{carte.regle}</div>
            </div>

            <!-- 2. La phrase, sur son fond jaune pâle, sous le nom de sa forme. -->
            {#if forme}
            <div class="case phrase-du-verso">
              <div class="etiquette">{forme.rubrique}</div>
              <div class="phrase">{carte.phrase}</div>
            </div>
            {/if}

            <!-- 3. La pastille : l'anecdote d'histoire, sa date en couleur de nature. -->
            {#if pastille}
              <div class="case">
                <div class="etiquette">Pastille</div>
                <div class="petit"><span class="date">{debutDeLaPastille}</span>{suiteDeLaPastille}</div>
              </div>
            {/if}

            <!-- 4. Le pont, sur le fond pâle de l'île : le lien avec une autre île. -->
            {#if brique.pont}
              <div class="case pont">
                <div class="etiquette">Pont</div>
                <div class="petit">{brique.pont}</div>
              </div>
            {/if}

            <!-- 5 et 6. Sur la grande brique seulement : l'adresse réelle, puis le pied. -->
            {#if !petite}
              {#if brique.adresse}
                <div class="case adresse">
                  <div class="etiquette">Où ça sert aujourd'hui</div>
                  <div class="petit">{brique.adresse}</div>
                </div>
              {/if}
              <div class="pied-du-verso">
                {#if brique.filieres.length > 0}<div>On la retrouve en : {brique.filieres.map((f) => f.nom).join(", ")}.</div>{/if}
                <div>
                  réclame : {brique.reclame.length > 0 ? brique.reclame.map((t) => t.nom).join(", ") : "rien"}
                  · fournit : {brique.fournit.join(", ")}
                </div>
              </div>
            {/if}
          </div>
        </article>
      {/if}
    </div>
  </div>

  {#if seJoue && !montreLeVerso}
    <CommandesDuDessin {partie} boutons={boutonsDuDessin(contenuDeLIllustration)} />
  {/if}

  {#if retournable && avecVerso}
    <button type="button" class="retourner" onclick={retourner}>
      <span aria-hidden="true">↻</span> {retournee ? "Revoir le recto" : "Retourner la brique"}
    </button>
  {/if}
</div>

<style>
  /* Les couleurs de la brique. Elles ne suivent pas le thème de l'appareil. */
  .brique {
    --encre-brique: #1f1d1a;
    --papier: #fbfaf6;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
  }

  /* LA SCÈNE. « container-type » fait de cette boîte la règle de mesure de tout ce qu'elle
     contient : à l'intérieur, 100cqw veut dire « toute la largeur de la scène ».
     « perspective » donne de la profondeur au demi-tour. */
  .scene {
    container-type: inline-size;
    width: 100%;
    perspective: 1400px;
  }

  .carte {
    --u: calc(100cqw / 800);      /* un huit-centième de la largeur : l'unité du gabarit */
    position: relative;
    width: 100%;
    aspect-ratio: 800 / 1127;     /* une feuille A6 : 105 × 148 mm */
    transform-style: preserve-3d; /* les deux faces tournent ensemble, dos à dos */
    transition: transform 0.4s;   /* RETOURNER : un demi-tour de 400 ms (§ 5 du moule) */
    color: var(--encre-brique);
    font-family: "Literata", Georgia, "DejaVu Serif", serif;
    font-size: calc(28 * var(--u));
    line-height: 1.3;
    text-align: left;
  }
  .carte.se-retourne { cursor: pointer; }
  .carte.retournee { transform: rotateY(180deg); }
  /* Qui a demandé moins d'animations à son appareil voit la brique changer de face d'un coup. */
  @media (prefers-reduced-motion: reduce) {
    .carte { transition: none; }
  }

  /* Les deux faces sont posées l'une sur l'autre. Chacune est invisible vue de dos. */
  .face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    /* La face elle-même n'a pas de fond : ce sont ses parties (les tranches, le milieu, le
       dos) qui portent le papier. La tranche du bas peut ainsi devenir transparente quand la
       brique est posée sur une autre (voir « .tranche.ouverte »). */
    border: max(1.2px, calc(4 * var(--u))) solid var(--encre-brique);
    border-radius: calc(34 * var(--u));
    box-shadow: 0 1px 2px rgb(20 18 16 / 0.3), 0 calc(6 * var(--u)) calc(18 * var(--u)) rgb(20 18 16 / 0.18);
    overflow: hidden;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .verso { transform: rotateY(180deg); }
  /* Un talon : personne ne l'a encore dessiné. Son bord est en pointillé. */
  .talon .face { border-style: dashed; border-color: #6b6f73; box-shadow: none; }

  /* ---- Les tranches et leurs tenons en relief ---------------------------------------------
     Une tranche fait 100 unités de haut. Son dessin (le SVG) la remplit ; le mot et les noms
     sont posés par-dessus. */
  /* Les mesures du relief (RELIEF, brique.js, § 7 du moule) : la tranche du haut fait 90 unités,
     plus 45 de « ciel » où montent les tenons ; celle du bas, 90. */
  .tranche {
    position: relative;
    flex: none;
    background: var(--fond);
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
  }
  .tranche.haut { height: calc(135 * var(--u)); }
  .tranche.bas { height: calc(90 * var(--u)); }
  /* Les noms passés dessous : la tranche garde sa hauteur, et prend une ligne de plus. */
  .tranche.bas.noms-dessous { height: calc(150 * var(--u)); }
  /* Posée sur une autre brique (Emboitement.svelte, l'album), la tranche du bas n'a plus de
     papier derrière elle : on voit, à travers, les tenons de la brique d'en dessous. */
  .tranche.ouverte { background: transparent; }
  .relief { position: absolute; top: 0; left: 0; display: block; width: 100%; }
  .tranche.haut .relief { height: calc(135 * var(--u)); }
  .tranche.bas .relief { height: calc(90 * var(--u)); }
  .dessus { fill: var(--k-clair); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .devant { fill: var(--k); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .cote { fill: var(--k-sombre); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .tenon .corps { fill: var(--k); stroke: var(--encre-brique); stroke-width: 3; stroke-linejoin: round; }
  .tenon .sommet { fill: var(--k-clair); stroke: var(--encre-brique); stroke-width: 3; }
  /* La tranche du bas est translucide (40 % de la couleur de l'île) : on voit les creux, et ce
     qu'il y a dessous. */
  .tranche.bas .dalle { opacity: 0.4; }
  /* Un creux (ou un tenon vide) : une ellipse en pointillé épais, le fond pâle de l'île dedans.
     On doit voir le trou. */
  .tenon.creux .sommet { fill: var(--k-pale); stroke-width: 3; stroke-dasharray: 9 7; }
  /* Posée sur une autre brique, le creux laisse voir le tenon qui est dedans. */
  .tranche.ouverte .tenon.creux .sommet { fill: none; }

  /* Le mot, écrit sur le devant de la tranche, à gauche. Il porte la couleur de ce devant :
     ainsi son contraste se mesure sur son vrai fond. */
  .mot {
    position: absolute;
    left: calc(14 * var(--u));
    padding: 0 calc(6 * var(--u));
    font-size: calc(20 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1.5 * var(--u));
    line-height: 1.25;
    text-transform: uppercase;
  }
  .tranche.haut .mot { top: calc(99 * var(--u)); background: var(--k); color: var(--mot-haut); }
  .tranche.bas .mot { top: calc(54 * var(--u)); background: var(--k-translucide); color: var(--mot-bas); }

  /* Les noms : des étiquettes blanches au bord d'encre, à droite des tenons, à leur hauteur. */
  .noms {
    position: absolute;
    left: calc(var(--debut, 170) * var(--u));   /* juste après le dernier tenon dessiné */
    right: calc(34 * var(--u));
    top: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: calc(10 * var(--u));
  }
  .tranche.haut .noms { bottom: calc(40 * var(--u)); }   /* centrés sur les tenons, qui montent dans le ciel */
  .tranche.bas .noms { bottom: calc(46 * var(--u)); }    /* centrés sur les creux */
  /* Les noms passés sous la tranche : sur une ou deux lignes, en petit, depuis la gauche. */
  .tranche.noms-dessous .noms {
    left: calc(30 * var(--u));
    right: calc(30 * var(--u));
    top: calc(96 * var(--u));
    bottom: auto;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: calc(6 * var(--u));
  }
  .tranche.noms-dessous .nom { height: calc(44 * var(--u)); font-size: calc(17 * var(--u)) !important; padding: 0 calc(10 * var(--u)) !important; }
  .nom {
    min-width: 0;
    display: inline-flex;
    align-items: center;
    gap: calc(8 * var(--u));
    height: calc(60 * var(--u));
    margin: 0;
    padding: 0 calc(18 * var(--u));
    background: #ffffff;
    border: max(1px, calc(3 * var(--u))) solid var(--encre-brique);
    border-radius: calc(12 * var(--u));
    color: var(--encre-brique);
    font-family: inherit;
    font-size: calc(25 * var(--u));
    font-weight: 600;
    line-height: 1.1;
    /* Un nom tient sur une ligne : trop long, il finirait par « … ». */
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button.nom { cursor: pointer; }
  button.nom:focus-visible { outline: max(2px, calc(5 * var(--u))) solid var(--encre-brique); outline-offset: calc(3 * var(--u)); }
  /* Deux ou trois noms se partagent la ligne : ils sont écrits plus petit et plus serrés. */
  .noms[data-nombre="2"] .nom { font-size: calc(20 * var(--u)); padding: 0 calc(12 * var(--u)); }
  .noms[data-nombre="3"] .nom { font-size: calc(16 * var(--u)); padding: 0 calc(8 * var(--u)); }
  .noms[data-nombre="2"], .noms[data-nombre="3"] { gap: calc(7 * var(--u)); }
  /* Un nom long, seul sur sa ligne, est écrit plus petit plutôt que coupé. */
  .noms[data-nombre="1"] .nom.long, .petite .noms[data-nombre="1"] .nom.long { font-size: calc(20 * var(--u)); padding: 0 calc(12 * var(--u)); }
  .noms[data-nombre="1"] .nom.tres-long, .petite .noms[data-nombre="1"] .nom.tres-long { font-size: calc(17 * var(--u)); padding: 0 calc(10 * var(--u)); }
  .coche { color: var(--k-texte); font-weight: 800; }

  /* ---- Le milieu du recto ---- */
  .milieu {
    flex: 1;
    min-height: 0;
    background: var(--fond);
    display: flex;
    flex-direction: column;
    gap: calc(16 * var(--u));
    padding: calc(18 * var(--u)) calc(34 * var(--u)) calc(14 * var(--u));
  }
  .entete {
    flex: none;
    display: flex;
    align-items: baseline;
    gap: calc(14 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(23 * var(--u));
    line-height: 1.2;
  }
  .ile { font-weight: 800; color: var(--k-texte); text-transform: uppercase; letter-spacing: calc(1.2 * var(--u)); }
  .niveau { flex: 1; color: var(--gris); }
  .etoiles { flex: none; font-size: calc(30 * var(--u)); letter-spacing: calc(2 * var(--u)); color: var(--encre-brique); }
  .etoiles .eteinte { visibility: hidden; }   /* une brique de collège a deux étoiles, pas quatre dont deux vides */

  /* Le dessin prend la hauteur libre (au moins un quart de la carte), sur le fond pâle de
     l'île : le bloc nature-titre-résumé reste collé au pied, sans bande vide. */
  .dessin {
    flex: 1;
    min-height: calc(260 * var(--u));
    display: grid;
    place-items: center;
    border-radius: calc(22 * var(--u));
    background: var(--k-pale);
    overflow: hidden;
  }
  .inconnue {
    font-family: "Bricolage Grotesque", Verdana, sans-serif;
    font-weight: 800;
    font-size: calc(200 * var(--u));
    line-height: 1;
    color: var(--k-texte-pale);
    opacity: 0.55;
  }
  .cadre-de-la-formule {
    flex: 1;
    min-height: calc(180 * var(--u));
    display: grid;
    place-content: center;
    padding: calc(12 * var(--u));
    border-radius: calc(22 * var(--u));
    background: var(--k-pale);
    font-size: calc(var(--corps-de-la-formule, 60) * var(--u));
    overflow: hidden;
  }
  .cadre-de-la-formule :global(.katex-display) { margin: 0; }
  /*
    LE DESSIN D'UNE CARTE DE NOTION (31 décembre 2026)
    ==================================================
    Posé par {@html}, comme les autres : d'où :global(…). Les mêmes lettres que les figures des cartes
    d'étape, peintes comme sur l'ancienne carte (CarteDeLOcean.svelte) et non en deux couleurs : c'est
    ainsi que Jérôme les a relus, un par un, et plusieurs portent leurs propres couleurs.
    Le cadre garde la proportion du dessin (320 × 200) : rien n'est rogné, sur un téléphone non plus.
  */
  .dessin-de-notion {
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
    border-radius: calc(22 * var(--u));
    background: #fffaf0;
    overflow: hidden;
    --k: var(--k-dessin);
  }
  .dessin-de-notion.en-attente { min-height: calc(180 * var(--u)); background: var(--k-pale); }
  .dessin-de-notion :global(svg) { display: block; width: 100%; height: 100%; }
  /* Lue, pas encore jouée : le dessin perd ses couleurs avec la carte. */
  .brique[data-etat="lue"] .dessin-de-notion { filter: grayscale(1); }
  /* PAS DE BOUTON MORT : 40 dessins portent des boutons (<g data-choix="…">) qui ne répondent pas encore.
     Ils restent dans le dessin, avec tous leurs « data-… », pour la tranche des dessins qui se jouent. */
  .dessin-de-notion :global([data-choix]) { display: none; }
  .dessin-de-notion :global(.e) { fill: none; stroke: #141210; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
  .dessin-de-notion :global(.t) { fill: none; stroke: #141210; stroke-width: 2; stroke-linecap: round; }
  .dessin-de-notion :global(.d) { fill: none; stroke: #141210; stroke-width: 3; stroke-dasharray: 7 7; stroke-linecap: round; }
  .dessin-de-notion :global(.q) { fill: none; stroke: #cdbf9f; stroke-width: 2; }
  .dessin-de-notion :global(.a) { fill: none; stroke: var(--k); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
  .dessin-de-notion :global(.f) { fill: var(--k); stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .dessin-de-notion :global(.o) { fill: #f2b705; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .dessin-de-notion :global(.w) { fill: #fffaf0; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .dessin-de-notion :global(.b) { fill: #9bd0ee; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .dessin-de-notion :global(.g) { fill: #cfc6b4; stroke: #141210; stroke-width: 4; stroke-linejoin: round; }
  .dessin-de-notion :global(.n) { fill: #141210; }
  .dessin-de-notion :global(.m) { fill: none; stroke: #4b3f8f; stroke-width: 3; stroke-dasharray: 6 7; stroke-linecap: round; }
  .dessin-de-notion :global(.h) { fill: var(--k); stroke: var(--k); stroke-width: 3; stroke-linejoin: round; }
  .dessin-de-notion :global(text) { font-family: "Atkinson Hyperlegible", Verdana, "DejaVu Sans", sans-serif; font-weight: 700; font-size: 21px; fill: #141210; text-anchor: middle; }
  .dessin-de-notion :global(text.G) { font-size: 30px; }
  .dessin-de-notion :global(text.W) { fill: #ffffff; }
  .dessin-de-notion :global(text.s) { font-size: 16px; }
  /* Ce qu'une carte grise dit à la place des étoiles. */
  .mention { flex: none; padding: 0 calc(12 * var(--u)); border: max(1px, calc(2.5 * var(--u))) solid var(--gris); border-radius: 999px; font-weight: 700; color: var(--encre-brique); }
  .vignette .mention { flex: 1; font-size: max(11px, calc(50 * var(--u))); line-height: 1.35; text-align: center; white-space: nowrap; }
  .texte { flex: none; display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
  .cartouche {
    display: flex;
    align-items: center;
    gap: calc(10 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(23 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1 * var(--u));
    text-transform: uppercase;
    color: var(--nature);
  }
  .icone { font-size: calc(26 * var(--u)); line-height: 1; }
  .titre {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-weight: 800;
    font-size: calc(54 * var(--u));
    line-height: 1.05;
    text-wrap: balance;
  }
  .resume { margin: 0; font-size: calc(29 * var(--u)); line-height: 1.32; }
  .pied {
    flex: none;
    display: flex;
    justify-content: space-between;
    gap: calc(12 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(21 * var(--u));
    color: var(--gris);
  }
  .pied-droite { font-weight: 600; color: var(--encre-brique); }

  /* ---- Le verso ---- */
  .dos {
    flex: 1;
    min-height: 0;
    background: var(--fond);
    display: flex;
    flex-direction: column;
    gap: calc(12 * var(--u));
    padding: calc(28 * var(--u)) calc(30 * var(--u)) calc(22 * var(--u));
    border-top: calc(22 * var(--u)) solid var(--k);     /* un rappel de la tranche, à la couleur de l'île */
    overflow: hidden;
  }
  .titre-du-verso {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-weight: 800;
    font-size: calc(40 * var(--u));
    line-height: 1.05;
  }
  .case {
    display: flex;
    flex-direction: column;
    gap: calc(4 * var(--u));
    padding: calc(10 * var(--u)) calc(18 * var(--u)) calc(13 * var(--u));
    border: max(1px, calc(2.5 * var(--u))) solid var(--encre-brique);
    border-radius: calc(14 * var(--u));
  }
  .phrase-du-verso { background: #fbf1c7; }
  .pont { background: var(--k-pale); }
  .adresse { border-style: dashed; }
  .etiquette {
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(19 * var(--u));
    font-weight: 600;
    letter-spacing: calc(1.6 * var(--u));
    text-transform: uppercase;
    color: var(--gris);
  }
  .pont .etiquette { color: var(--k-texte-pale); }
  /* --corps : la taille du texte, choisie par ajusterLeVerso. */
  .regle { font-size: calc(var(--corps, 30) * var(--u)); font-weight: 600; line-height: 1.28; }
  .formule { font-size: calc(var(--corps, 30) * var(--part, 1.1) * var(--u)); }
  .phrase { font-size: calc(var(--corps, 30) * 0.96 * var(--u)); font-style: italic; line-height: 1.3; }
  .petit { font-size: calc(var(--corps, 30) * 0.86 * var(--u)); line-height: 1.26; }
  .date { font-family: "Bricolage Grotesque", Verdana, sans-serif; font-weight: 800; color: var(--nature); }
  .pied-du-verso {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: calc(3 * var(--u));
    font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif;
    font-size: calc(19 * var(--u));
    line-height: 1.25;
    color: var(--gris);
  }

  /* ---- La petite brique (70 × 98 mm) : les mêmes zones, écrites un peu plus gros, parce
     qu'elle est imprimée plus petit. ---- */
  .petite .titre { font-size: calc(60 * var(--u)); }
  .petite .resume { font-size: calc(33 * var(--u)); }
  .petite .entete, .petite .cartouche { font-size: calc(26 * var(--u)); }
  .petite .noms[data-nombre="1"] .nom { font-size: calc(28 * var(--u)); }
  .petite .pied { font-size: calc(24 * var(--u)); }
  .petite .mot { font-size: calc(22 * var(--u)); }

  /* ---- La vignette (moins de 240 px de large) : peu de choses, écrites gros, avec un plancher en
     pixels (la rangée de l'album fait 157 px sur un téléphone de 390). À 172 px, une unité
     fait 0,215 px : le titre (68 unités) fait 14,6 px, les étoiles et le cartouche (58) 12,5 px. ---- */
  .vignette .entete { justify-content: flex-end; }
  .vignette .etoiles { font-size: max(12px, calc(58 * var(--u))); letter-spacing: 0; line-height: 1; }
  .vignette .milieu { gap: calc(14 * var(--u)); padding: calc(14 * var(--u)) calc(26 * var(--u)) calc(18 * var(--u)); }
  .vignette .dessin { min-height: calc(200 * var(--u)); }
  /* Les molécules en volume : le même cadre que le dessin, une case par molécule. */
  .volume {
    flex: 1;
    min-height: calc(260 * var(--u));
    display: flex;
    border-radius: calc(22 * var(--u));
    background: var(--k-pale);
    overflow: hidden;
  }
  .une-molecule { flex: 1; min-width: 0; }
  .vignette .cartouche { font-size: max(12px, calc(58 * var(--u))); letter-spacing: 0; text-transform: none; gap: calc(12 * var(--u)); }
  .vignette .icone { font-size: max(12px, calc(54 * var(--u))); }
  /* Le titre : deux lignes au plus. Au-delà, il finirait par « … » (l'essai vérifie qu'aucun n'en a besoin). */
  .vignette .titre {
    font-size: max(14px, calc(68 * var(--u)));
    line-height: 1.08;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }

  /* ---- Le bouton sous la brique ---- */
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
  .retourner:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }

  /*
    LE DESSIN, AU CRAN 3 DU MOULE
    =============================
    Les dessins sont posés par {@html} : Svelte ne les « voit » pas dans ce fichier. Il faut
    donc écrire :global(…) pour que ces règles les atteignent. Chaque trait d'un dessin porte
    une lettre (voir CarteDeLOcean.svelte) ; ici, ces lettres sont repeintes avec DEUX couleurs
    seulement, l'encre et celle de l'île, des traits plus fins, sans dégradé ni ombre.
  */
  .dessin :global(svg) { display: block; width: 100%; height: 100%; }
  /* Pas de dégradé ni d'ombre : ce qui était peint avec un dégradé (fill="url(#…)") ne l'est plus. */
  .dessin :global([fill^="url("]) { fill: none; }
  .dessin :global([stroke^="url("]) { stroke: none; }
  .dessin :global(ellipse[opacity]) { display: none; }   /* l'ombre portée des anciens dessins */
  .dessin :global(.e) { fill: none; stroke: #1f1d1a; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  .dessin :global(.t) { fill: none; stroke: #1f1d1a; stroke-width: 2; stroke-linecap: round; }
  .dessin :global(.d) { fill: none; stroke: #1f1d1a; stroke-width: 2.5; stroke-dasharray: 6 7; stroke-linecap: round; }
  .dessin :global(.q) { fill: none; stroke: var(--k); stroke-width: 1; opacity: 0.35; }
  .dessin :global(.a) { fill: none; stroke: var(--k); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  .dessin :global(.f) { fill: var(--k); stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.o), .dessin :global(.b), .dessin :global(.g) { fill: var(--k-pale); stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.w) { fill: #fbfaf6; stroke: #1f1d1a; stroke-width: 3; stroke-linejoin: round; }
  .dessin :global(.n) { fill: #1f1d1a; }
  /* « m » : une MESURE, en pointillé violet (§ 5 du moule : le violet des tenons pour les mesures).
     Les dessins au cran 3 (tranche M4) s'en servent pour les guides de lecture : de l'axe à la courbe. */
  .dessin :global(.m) { fill: none; stroke: #4b3f8f; stroke-width: 2.5; stroke-dasharray: 5 6; stroke-linecap: round; }
  .dessin :global(.h) { fill: var(--k); stroke: var(--k); stroke-width: 2.5; stroke-linejoin: round; }
  .dessin :global(text) { font-family: "Bricolage Grotesque", Verdana, "DejaVu Sans", sans-serif; font-weight: 600; font-size: 20px; fill: #1f1d1a; text-anchor: middle; }
  .dessin :global(text.X) { font-weight: 800; font-size: 32px; }
  .dessin :global(text.G) { font-size: 28px; }
  .dessin :global(text.W) { fill: #ffffff; }
  .dessin :global(text.s) { font-size: 16px; }
</style>
