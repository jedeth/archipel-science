<!--
  COMPOSANT PRINCIPAL
  ===================
  C'est la racine de l'application : tout ce qui s'affiche est à l'intérieur.
  Il fait quatre choses :
    1. choisir l'ÉCRAN affiché : l'accueil, ou l'un des épisodes ;
    2. lancer le chargement de Giac en arrière-plan, après le premier affichage ;
    3. protéger les zones où Android dessine ses propres barres ;
    4. dessiner l'ascenseur quand la page dépasse de l'écran.

  Chaque épisode est un composant à part (Episode1, Episode2, Episode3a, Episode3b, Episode4, Episode5a, Episode5b, Episode6a, Episode6b, Episode7a, Episode7b, EpisodeC1, EpisodeC2, EpisodeC3, EpisodeC4, EpisodeM1, EpisodeM2, EpisodeM3, EpisodeM4, EpisodeM5, EpisodeM6), qui porte ses propres
  étapes et son propre carnet. App ne sait rien de leur contenu.

  La fiche d'origine (FicheOrigine) est posée ici une seule fois : elle passe
  par-dessus n'importe quel écran quand le joueur touche une valeur.
-->
<script>
  // onMount : une fonction de Svelte qui lance du code une fois le composant affiché.
  import { onMount } from "svelte";
  import Bandeau from "./relecture/Bandeau.svelte";
  import PoigneeDeLEcran from "./relecture/PoigneeDeLEcran.svelte";
  import { relecture } from "./relecture/depot-de-relecture.svelte.js";
  import { BATTEMENT_MS } from "./relecture/relecture.js";
  import { itemDeLEcran } from "./relecture/mobilier.js";
  // Les étapes en préparation (17 décembre 2026, correctif C) : cachées à un enfant tant que le parent
  // ne les lui ouvre pas. Décidé ICI, avant que les écrans ne se dessinent, puis à chaque lecture.
  import { hote } from "./lib/hote.svelte.js";
  import { cacherLesEtapesEnPreparation } from "./lib/hote.js";
  import { masquerLesEtapesEnPreparation } from "./carte/chantiers.js";
  masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(hote.present, hote.lecture));
  $effect(() => { masquerLesEtapesEnPreparation(cacherLesEtapesEnPreparation(hote.present, hote.lecture)); });
  import Accueil from "./episodes/Accueil.svelte";
  // « LE MONDE » (22 décembre 2026, V2-D, premier pas) : la carte et l'océan en un seul lieu, à deux
  // niveaux de zoom (monde/LeMonde.svelte, monde/zoom.js). La place (le zoom, le lieu de l'océan, ce
  // que la carte montrait) est gardée ici : en revenant dans le monde, on la retrouve.
  import LeMonde from "./monde/LeMonde.svelte";
  import { zoomDeDepart } from "./monde/zoom.js";
  import { lieuDeDepart } from "./ocean/ocean.js";
  // LA VISITE GUIDÉE (30 décembre 2026, T1) : le jeu suit son adresse, au démarrage ET en cours de
  // route. etatDeLAdresse rend l'état des dix adresses de navigation ; hors de ces dix, elle rend
  // null et le démarrage garde ses expressions d'avant (les épisodes, la séance, l'aperçu).
  import { etatDeLAdresse } from "./visite/adresses.js";
  // LA VISITE GUIDÉE (30 décembre 2026, tranche T3). Le bandeau conduit LE VRAI JEU : il appelle
  // allerALAdresse à chaque arrêt, comme un lien le ferait. Rien de tout cela n'existe pour un
  // enfant — ni la porte, ni la note (olympiade/outils/visite.js dit pourquoi la famille).
  import Visite from "./visite/Visite.svelte";
  import { laVisiteCommence } from "./visite/visite.js";
  import { demanderLaPorte, laPorteEstOuverte, cEstUnParent } from "./visite/porte.svelte.js";
  import { arretsDeLaVisite, VISITES } from "../../commun/visites.js";
  import { NOUVEAUTES, visiteDesCles } from "../../commun/nouveautes.js";
  import { prendreLaNote } from "../../commun/note-de-visite.js";
  // LA CALCULATRICE PARTOUT (22 décembre 2026) : un seul outil, monté ici, sur tous les écrans de jeu.
  import OutilCalculatrice from "./clavier/OutilCalculatrice.svelte";
  import { progression } from "./lib/progression.svelte.js";
  import Episode1 from "./episodes/ep1/Episode1.svelte";
  import Episode2 from "./episodes/ep2/Episode2.svelte";
  import Episode3a from "./episodes/ep3a/Episode3a.svelte";
  import Episode3b from "./episodes/ep3b/Episode3b.svelte";
  import Episode4 from "./episodes/ep4/Episode4.svelte";
  import Episode5a from "./episodes/ep5a/Episode5a.svelte";
  import Episode5b from "./episodes/ep5b/Episode5b.svelte";
  import Episode6a from "./episodes/ep6a/Episode6a.svelte";
  import Episode6b from "./episodes/ep6b/Episode6b.svelte";
  import Episode7a from "./episodes/ep7a/Episode7a.svelte";
  import Episode7b from "./episodes/ep7b/Episode7b.svelte";
  import EpisodeC1 from "./episodes/c1/EpisodeC1.svelte";
  import EpisodeC2 from "./episodes/c2/EpisodeC2.svelte";
  import EpisodeC3 from "./episodes/c3/EpisodeC3.svelte";
  import EpisodeC4 from "./episodes/c4/EpisodeC4.svelte";
  // La ligne de la mesure (les mathématiques), 21 et 22 novembre 2026 : ses premiers épisodes.
  import EpisodeM1 from "./episodes/m1/EpisodeM1.svelte";
  import EpisodeM2 from "./episodes/m2/EpisodeM2.svelte";
  import EpisodeM3 from "./episodes/m3/EpisodeM3.svelte";
  import EpisodeM4 from "./episodes/m4/EpisodeM4.svelte";
  import EpisodeM5 from "./episodes/m5/EpisodeM5.svelte";
  import EpisodeM6 from "./episodes/m6/EpisodeM6.svelte";
  // La ligne de la vague (les ondes mécaniques), 22 novembre 2026.
  import EpisodeV1 from "./episodes/v1/EpisodeV1.svelte";
  import EpisodeV2 from "./episodes/v2/EpisodeV2.svelte";
  import EpisodeV3 from "./episodes/v3/EpisodeV3.svelte";
  import EpisodeV4 from "./episodes/v4/EpisodeV4.svelte";
  import EpisodeV5 from "./episodes/v5/EpisodeV5.svelte";
  import EpisodeV6 from "./episodes/v6/EpisodeV6.svelte";
  // LE PARCOURS ANALYTIQUE, À L'ESSAI (23 novembre 2026) : trois stations pour l'instant.
  // Elles ne sont pas sur la carte ; on les ouvre par la liste (rubrique « À l'essai ») ou
  // par « #a1 », « #a2 », « #b3 ».
  import EpisodeA1 from "./episodes/a1/EpisodeA1.svelte";
  import EpisodeA2 from "./episodes/a2/EpisodeA2.svelte";
  import EpisodeB3 from "./episodes/b3/EpisodeB3.svelte";
  // LA ZONE CHIMIODEX (26 novembre 2026) : l'atelier des formules, avec la saisie de formule
  // chimique, les cartes à gagner et leur album. C'est l'écran de l'île « Le laboratoire » :
  // ses dix-huit étapes (« x1 » à « x18 ») l'ouvrent toutes, chacune à son défi.
  import EpisodeLabo from "./episodes/labo/EpisodeLabo.svelte";
  import Repere from "./repere/Repere.svelte";
  // L'ÉTABLI DES MODÈLES (31 décembre 2026) : trois modèles physiques à jouer, en relecture.
  import Etabli from "./etabli/Etabli.svelte";
  import { lieuDeLEtabli } from "./etabli/lieu.svelte.js";
  import Olympiade from "./olympiade/Olympiade.svelte";
  import Seance from "./seance/Seance.svelte";
  import SalleDArcade from "./arcade/SalleDArcade.svelte";
  import { gabaritsDeLArcade } from "./arcade/arcade.js";
  import { salleDArcade } from "./arcade/salle-ouverte.svelte.js";
  // À qui « Ma séance » s'ouvre : pas aux classes d'avant la 2nde (la classe vient de l'appli).
  import { seanceConvient } from "./seance/seance.js";
  import Portes from "./portes/Portes.svelte";
  // « AUJOURD'HUI » (18 décembre 2026, V2-C, premier pas) : la journée de l'enfant, accueil par défaut d'un
  // compte d'enfant. Additif : les portes, la carte, l'océan et « Ma séance » restent joignables.
  import AujourdHui from "./accueil/Aujourd-hui.svelte";
  // « MON ALBUM » (19 décembre 2026, V2-C, le troisième lieu) : toutes les cartes gagnées, île par île.
  import MonAlbum from "./album/MonAlbum.svelte";
  import { adresseDeRetour, estUnApercu } from "./lib/retour.js";
  import Chapitres from "./portes/Chapitres.svelte";
  import { defiDeLEtape } from "./carte/laboratoire.js";
  // L'ÎLE « LE POIDS DE L'AIR » (1er décembre 2026) : douze étapes sont dessinées sur la
  // carte (« air1 » à « air12 »), une seule a son écran pour l'instant. Les autres sont
  // « en construction » : voir carte/chantiers.js.
  import EpisodeAir1 from "./episodes/air1/EpisodeAir1.svelte";
  // L'ÎLE « LES PARTS DU GÂTEAU » (2 décembre 2026) : huit étapes sont dessinées sur la
  // carte, les cinq du primaire ont leur écran (« parts1 » à « parts5 »). Les trois du
  // collège sont « en construction ». Ces cinq étapes s'enchaînent : chacune finit par une
  // porte qui ouvre la suivante, d'où « auOuvrir » passé à l'écran, plus bas.
  import EpisodeParts1 from "./episodes/parts/EpisodeParts1.svelte";
  import EpisodeParts2 from "./episodes/parts/EpisodeParts2.svelte";
  import EpisodeParts3 from "./episodes/parts/EpisodeParts3.svelte";
  import EpisodeParts4 from "./episodes/parts/EpisodeParts4.svelte";
  import EpisodeParts5 from "./episodes/parts/EpisodeParts5.svelte";
  // L'ÎLE « LES PARENTHÈSES » (28 novembre 2026) : ses onze étapes (« p1 » à « p11 ») n'ont
  // pas d'écran dans ce jeu. Elles s'ouvrent dans l'appli qui a ouvert le jeu, l'hôte.
  // LE MOULE (4 décembre 2026) : les étapes du primaire qui n'ont pas d'épisode écrit à la
  // main. Un seul composant les joue toutes, à partir d'une fiche de données (le pari, les
  // gestes, les trois défis). Voir MOULE.md et src/episodes/moule/.
  import EtapeDuMoule from "./episodes/moule/EtapeDuMoule.svelte";
  import { estDuMoule } from "./episodes/moule/moule.js";
  import { gesteDeLEtape, etapeDuGeste } from "./carte/parentheses.js";
  import { etapeDuGesteDemande } from "./lib/retour.js";
  import { programmeDeLEtape } from "./seance/programmes.js";
  // La carte « Ma séance » des portes dit l'entraînement du jour, celui d'« Aujourd'hui » (25/12/2026).
  import { entrainementDuJour } from "./seance/aujourdhui.js";
  import { journal } from "./lib/journal.svelte.js";
  import { estEnConstruction } from "./carte/chantiers.js";
  // LE DÉPÔT DU JOURNAL (4 décembre 2026) : le jeu confie le journal du joueur à l'appli
  // qui l'a ouvert, et lui demande une fois si l'appareil est le sien (voir lib/depot.js).
  import { depot } from "./lib/depot.svelte.js";
  import QuestionAppareil from "./composants/QuestionAppareil.svelte";
  // JOUER SANS RÉSEAU (route A, 15/12/2026) : sur un appareil rattaché, la copie de ce qui se joue.
  import { horsLigne } from "./hors-ligne/hors-ligne.svelte.js";
  import FicheOrigine from "./composants/FicheOrigine.svelte";
  import DemoDeLaBrique from "./ocean/DemoDeLaBrique.svelte";
  import { chargerGiac, etatDeGiac } from "./lib/giac.js";

  // ---- Les épisodes ------------------------------------------------------------
  // Le nom de chaque épisode et le composant qui le joue. Pour ajouter un épisode, il
  // suffit d'une ligne ici et d'une carte dans l'écran d'accueil (Accueil.svelte).
  // Un nom d'épisode ne contient pas de tiret : le tiret sépare l'épisode de l'étape
  // dans le raccourci de développement, plus bas.
  // « repere » : le repère (src/repere/, 13 décembre 2026), un outil, pas un épisode : rien n'est noté.
  // « olympiade » : une série de dix exercices (src/olympiade/, 13 décembre 2026) : les vecteurs pour commencer.
  // « seance » : « Ma séance » (src/seance/, 10 décembre 2026, tranche E2), dix exercices choisis
  // par l'engin, rangés dans la progression de l'appli. « #seance » l'ouvre directement.
  // « arcade » : la salle d'arcade (src/arcade/, 23 décembre 2026, V2-E·b·1), la partie bonus des astéroïdes.
  // « #arcade » l'ouvre directement (« #arcade-<graine> » rejoue un tirage, pour les bancs).
  // « etabli » : l'établi des modèles (src/etabli/, 31 décembre 2026), un outil : rien n'est noté. « #etabli » ouvre
  // le sommaire ; « #etabli-canon », « #etabli-onde », « #etabli-electrons » ouvrent chacun le sien.
  const OUTILS = new Set(["repere", "olympiade", "olympiade-fonctions", "seance", "arcade", "etabli"]);
  const EPISODES = { repere: Repere, etabli: Etabli, olympiade: Olympiade, "olympiade-fonctions": Olympiade, seance: Seance, arcade: SalleDArcade, a1: EpisodeA1, a2: EpisodeA2, b3: EpisodeB3, labo: EpisodeLabo, ep1: Episode1, ep2: Episode2, ep3a: Episode3a, ep3b: Episode3b, ep4: Episode4, ep5a: Episode5a, ep5b: Episode5b, ep6a: Episode6a, ep6b: Episode6b, ep7a: Episode7a, ep7b: Episode7b, c1: EpisodeC1, c2: EpisodeC2, c3: EpisodeC3, c4: EpisodeC4, m1: EpisodeM1, m2: EpisodeM2, m3: EpisodeM3, m4: EpisodeM4, m5: EpisodeM5, m6: EpisodeM6, v1: EpisodeV1, v2: EpisodeV2, v3: EpisodeV3, v4: EpisodeV4, v5: EpisodeV5, v6: EpisodeV6, air1: EpisodeAir1, parts1: EpisodeParts1, parts2: EpisodeParts2, parts3: EpisodeParts3, parts4: EpisodeParts4, parts5: EpisodeParts5 };

  // ---- L'écran affiché --------------------------------------------------------
  // "accueil", ou le nom d'un épisode de la liste ci-dessus.
  let ecran = $state("accueil");

  // Le composant de l'épisode affiché, ou null sur l'écran d'accueil.
  // Une étape du moule (« zero1 ») n'est pas dans la liste : elles sont cent, et c'est le
  // même composant qui les joue toutes. Il reçoit le nom de l'étape (voir le rendu, en bas).
  let Episode = $derived(EPISODES[ecran] ?? (estDuMoule(ecran) ? EtapeDuMoule : null));

  // (Développement) l'étape à ouvrir directement dans l'épisode, ou null.
  let etapeDeDepart = $state(null);

  // RACCOURCI DE DÉVELOPPEMENT. Sur l'ordinateur, ajouter à la fin de l'adresse « # », le
  // nom d'un épisode, un tiret et le nom d'une étape ouvre directement cette étape :
  //   http://localhost:5173/#ep1-scene3     la scène 3 de l'épisode 1
  //   http://localhost:5173/#ep2-scene2     la scène 2 de l'épisode 2
  //   http://localhost:5173/#ep2            le début de l'épisode 2
  // Cela évite de tout rejouer à chaque essai. L'adresse n'est lue qu'au chargement de la
  // page. Dans l'application installée sur le téléphone, elle ne porte jamais ce « # » :
  // le raccourci n'y a aucun effet.
  const demande = window.location.hash.slice(1).split("-");   // "#ep2-scene2" → ["ep2", "scene2"]

  /*
    L'ÉTAT QUE DEMANDE L'ADRESSE D'ARRIVÉE (30 décembre 2026, visite guidée T1), ou null si
    l'adresse est hors des dix formes de navigation. Les cinq champs ci-dessous le prennent quand
    il est là, et gardent leur expression d'avant sinon.

    POURQUOI C'EST LA MÊME FONCTION DES DEUX CÔTÉS : allerALAdresse, plus bas, pose le même état en
    cours de route. Si le démarrage et la conduite calculaient chacun le leur, la visite dériverait
    du jeu, et ce qu'elle montre ne serait plus ce que Jérôme montre.
  */
  const etatDeDepart = etatDeLAdresse(window.location.hash);

  // L'ACCUEIL A DEUX VUES (22 novembre 2026) : la carte, qui s'ouvre d'abord, et la liste
  // en colonne. Le joueur passe de l'une à l'autre par un bouton. On retient ici laquelle
  // il regardait : au retour d'un épisode, il la retrouve.
  // « #liste » à la fin de l'adresse ouvre directement la liste : les scripts d'essai
  // s'en servent.
  //
  // UNE TROISIÈME VUE (1er décembre 2026) : l'océan. Il montre tout ce qui est prévu, les
  // mers, les archipels, les îles et leurs cartes à gagner (voir src/ocean/Ocean.svelte).
  // On y vient par le bouton « Océan » de la carte. « #ocean » l'ouvre directement, et la
  // suite de l'adresse dit où : « #ocean-mer-ecole », « #ocean-archipel-nombres »,
  // « #ocean-ile-parts », « #ocean-cartes » (la planche de relecture de toutes les cartes).
  // DEPUIS LE 14 DÉCEMBRE 2026, L'ACCUEIL EST « LES TROIS PORTES » (src/portes/) : Explorer (la
  // carte), S'entraîner et Réviser (les chapitres). « #carte » ouvre la carte directement, « #chapitres »
  // la liste des chapitres, « #chapitre-seconde-maths/les-vecteurs » un chapitre.
  // « #film-seconde-maths/les-fonctions » ouvre un chapitre sur son film, le conférencier
  // (prototype du 14 décembre 2026, src/conferencier/).
  // « #reviser » ouvre la porte « Réviser », avec « Tes cartes du jour » en tête (16 décembre 2026).
  // « #brique-boite1 » ouvre la page de démonstration du moule de la brique (16 décembre 2026,
  // MOULE-DE-LA-BRIQUE.md § 10) : une planche de relecture, hors de la navigation du jeu.
  //
  // « AUJOURD'HUI » (18 décembre 2026, V2-C, premier pas). Sans adresse particulière, la vue est « auto » :
  // un compte d'enfant (le jeu ouvert par l'appli, qui n'est pas celle d'un parent) arrive sur
  // « Aujourd'hui », les autres sur les portes. Le rôle arrive avec la synchronisation, un instant après
  // l'ouverture : « auto » suit. « #aujourd-hui » ouvre l'écran de la journée, « #portes » les portes. Le
  // temps de la bascule, un lien de chaque côté passe de l'un à l'autre, et le choix est retenu
  // (« jeu-physique:accueil » dans le carnet du navigateur).
  // « #mon-album » ouvre « Mon album » (19 décembre 2026), le troisième lieu du bas d'« Aujourd'hui ».
  //
  // UN SEUL MONDE (22 décembre 2026, V2-D) : la carte et l'océan ne sont plus deux vues mais une seule,
  // « monde », à deux niveaux de zoom (« pres » : la carte ; « loin » : l'océan). « #carte » et
  // « #chercher » ouvrent le monde de près, « #ocean… » de loin.
  let vue = $state(etatDeDepart?.vue ?? (demande[0] === "brique" ? "brique" : demande[0] === "aujourd" ? "aujourd-hui" : demande[0] === "mon" ? "album" : demande[0] === "portes" ? "portes" : zoomDeDepart(demande[0]) !== null ? "monde" : ["liste", "chapitres"].includes(demande[0]) ? demande[0] : ["chapitre", "film", "reviser"].includes(demande[0]) ? "chapitres" : "auto"));
  const CLE_DE_L_ACCUEIL = "jeu-physique:accueil";
  function lireLAccueilChoisi() { try { return window.localStorage.getItem(CLE_DE_L_ACCUEIL); } catch { return null; } }
  function retenirLAccueil(choix) { try { window.localStorage.setItem(CLE_DE_L_ACCUEIL, choix); } catch { /* sans carnet, le choix vaut pour cette visite */ } }
  let accueilChoisi = $state(lireLAccueilChoisi());
  // (Développement) « #aujourd-hui-2nde » : la journée d'un élève de 2nde, quand aucun hôte ne dit la classe.
  const classeDeDeveloppement = demande[0] === "aujourd" ? (demande[2] ?? null) : null;
  // En aperçu (25 décembre 2026), le parent regarde l'écran de l'enfant : il arrive sur « Aujourd'hui », comme
  // lui, avec la classe que l'hôte dit (« /apercu/come/api/compte ») ; son propre choix d'accueil ne compte pas.
  const enApercu = estUnApercu(adresseDeRetour(window.location.search));
  // LA CARTE « MA SÉANCE » DES PORTES (25 décembre 2026, « Les derniers fils de la V2 », § 1) : elle dit, et
  // ouvre, l'entraînement du jour, calculé comme pour « Aujourd'hui » (entrainementDuJour, une seule source).
  // Sans classe connue (un parent qui joue pour lui), rien : la carte ne nomme aucun chapitre, et la séance
  // garde sa règle d'avant.
  const entrainementDesPortes = $derived(depot.vue.classe === null ? null : entrainementDuJour(
    { classe: depot.vue.classe, chapitres: hote.chapitresDuMoment },
    { traverses: progression.traverses, faits: journal.faits, comptes: hote.lecture?.comptes ?? {}, maintenant: new Date() },
  ));
  let accueilDuJour = $derived(vue === "aujourd-hui" || (vue === "auto" && hote.present && (enApercu || (depot.vue.role !== "parent" && accueilChoisi !== "portes"))));
  // La vue d'où l'on est parti vers les chapitres : leur bouton « revenir » y ramène.
  let vueAvantLesChapitres = $state("auto");
  // Le chapitre ouvert (sa clé), et la porte par laquelle on y est venu.
  let chapitreOuvert = $state(etatDeDepart !== null ? etatDeDepart.chapitreOuvert
    : demande[0] === "chapitre" || demande[0] === "film" ? demande.slice(1).join("-") : null);
  let porte = $state(etatDeDepart?.porte ?? (demande[0] === "reviser" ? "reviser" : "entrainer"));
  // « #chercher » ouvre la carte avec le panneau de recherche déjà ouvert (12 décembre 2026).
  const rechercheAuDepart = demande[0] === "chercher";
  // Où l'on est dans l'océan. C'est ici qu'on le retient, pas dans l'écran de l'océan : en
  // revenant de la carte, le joueur retrouve l'endroit qu'il regardait.
  let lieuDeLOcean = $state(etatDeDepart?.lieuDeLOcean ?? lieuDeDepart(demande[0] === "ocean" ? demande.slice(1) : []));
  // LE MONDE (22 décembre 2026) : son niveau de zoom, ce que la carte montrait ({ etape, dernier },
  // voir monde/zoom.js), une entrée demandée d'ailleurs ({ ile, etape } : une étape d'un chapitre),
  // et la vue d'où l'on y est entré (son bouton « Accueil » y ramène).
  let zoomDuMonde = $state(etatDeDepart?.zoomDuMonde ?? zoomDeDepart(demande[0]) ?? "pres");
  let souvenirDeLaCarte = $state(null);
  let entreeDansLeMonde = $state(null);
  let vueAvantLeMonde = $state("auto");
  // « in » : ce nom est-il celui d'un épisode de la liste ?
  if (demande[0] in EPISODES || estDuMoule(demande[0])) {
    ecran = demande[0];
    // "??" : s'il n'y a pas de nom d'étape après le tiret, on garde null. Pour la séance, ce qui suit
    // est la clé d'un programme, qui a elle-même un tiret (« #seance-physique-2nde », 22/12/2026).
    etapeDeDepart = demande[0] === "seance" ? demande.slice(1).join("-") || null : demande[1] ?? null;
  } else if (defiDeLEtape(demande[0]) !== null) {
    // « #x6 » : une étape du laboratoire. Elle ouvre l'atelier, à son défi.
    ecran = "labo";
    etapeDeDepart = String(defiDeLEtape(demande[0]));
  }
  // « ?geste=DIST » (23/12/2026, le retrait de l'ancienne appli) : une adresse ancienne de la porte des
  // exercices (« /?geste=DIST », un favori) ouvre la série de l'étape de cette compétence, dans le jeu.
  const etapeDemandee = etapeDuGesteDemande(window.location.search, etapeDuGeste);
  if (ecran === "accueil" && etapeDemandee !== null && programmeDeLEtape(etapeDemandee) !== null) {
    ecran = "seance";
    etapeDeDepart = programmeDeLEtape(etapeDemandee).cle;
  }

  // Entrer dans le monde, au zoom et à l'endroit où on l'avait laissé. La page remonte en haut :
  // les écrans défilent, et l'un ne doit pas hériter de la position de l'autre. (Le passage de la
  // carte à l'océan et retour, le zoom, se fait dans le monde lui-même : monde/LeMonde.svelte.)
  function voirLeMonde() {
    if (vue !== "monde" && vue !== "liste") vueAvantLeMonde = vue;
    vue = "monde";
    window.scrollTo(0, 0);
  }
  // Entrer dans le monde de loin : l'océan, là où on l'avait laissé.
  function voirLOcean() {
    zoomDuMonde = "loin";
    voirLeMonde();
  }
  // Quitter le monde : revenir d'où l'on était venu (Aujourd'hui, ou les portes).
  function quitterLeMonde() {
    vue = vueAvantLeMonde;
    window.scrollTo(0, 0);
  }
  // « Mon album » : on retient d'où l'on vient (« auto », le plus souvent) ; son retour y ramène. Ouvert
  // directement par « #mon-album », il ramène à « Aujourd'hui ».
  let vueAvantLAlbum = $state("aujourd-hui");
  function voirLAlbum() {
    if (vue !== "album") vueAvantLAlbum = vue;
    vue = "album";
    window.scrollTo(0, 0);
  }
  function revenirDeLAlbum() {
    vue = vueAvantLAlbum;
    window.scrollTo(0, 0);
  }
  // Le temps de la bascule : passer d'un accueil à l'autre, et retenir le choix.
  function choisirLAccueil(choix) {
    accueilChoisi = choix;
    retenirLAccueil(choix);
    vue = choix;
    window.scrollTo(0, 0);
  }
  function revenirDesChapitres() {
    vue = vueAvantLesChapitres;
    window.scrollTo(0, 0);
  }
  function voirLesChapitres(laPorte) {
    if (vue !== "chapitres") vueAvantLesChapitres = vue;
    chapitreOuvert = null;
    porte = laPorte;
    vue = "chapitres";
    window.scrollTo(0, 0);
  }
  /*
    ALLER À L'ADRESSE (30 décembre 2026, visite guidée T1).
    Reçoit : une adresse avec son « # » (« #ocean-ile-parts »).
    Renvoie : vrai si le jeu s'y est rendu, faux si l'adresse est hors portée — et dans ce cas il
              N'A RIEN CHANGÉ DU TOUT. Mieux vaut ne pas bouger que laisser le jeu à moitié
              déplacé : un arrêt qui ne marche pas doit se voir, c'est l'anti-but de la conception.

    C'est ce que le démarrage fait déjà (etatDeDepart, plus haut), par la MÊME fonction — et c'est
    ce qui empêche la visite de dériver du jeu.

    « ecran » revient à l'accueil : sans cela, une visite lancée depuis un épisode changerait
    l'adresse pendant que l'écran de l'épisode resterait par-dessus.
  */
  function allerALAdresse(adresse) {
    const etat = etatDeLAdresse(adresse);
    if (etat === null) return false;
    ecran = "accueil";
    vue = etat.vue;
    lieuDeLOcean = etat.lieuDeLOcean;
    zoomDuMonde = etat.zoomDuMonde;
    chapitreOuvert = etat.chapitreOuvert;
    porte = etat.porte;
    window.scrollTo(0, 0);
    return true;
  }

  /*
    LA VISITE EN COURS, ou null. Une seule à la fois : lancer la suivante remplace la précédente.
  */
  let visite = $state(null);
  let menuDesVisites = $state(false);  // le menu de la porte « une visite au choix » est-il ouvert ?

  /*
    CONDUIRE LE JEU À UN ARRÊT. C'est le seul endroit où la visite touche au jeu, et elle n'y touche
    que par allerALAdresse — la même fonction que le démarrage et que « hashchange ». Un arrêt dont
    l'adresse ne mène nulle part NE SE JOUE PAS EN SILENCE : la visite s'arrête, et le bandeau
    disparaît. C'est l'anti-but de la conception, « un arrêt qui casse en silence », et c'est aussi
    pourquoi un essai vérifie CHAQUE adresse de CHAQUE arrêt contre le reconnaisseur.
  */
  function conduireA(visiteNeuve) {
    if (visiteNeuve === null) { visite = null; return; }
    const arret = visiteNeuve.arrets[visiteNeuve.rang];
    // Un arrêt sans adresse ne déplace pas le jeu : c'est celui qui sort par un lien (la page du
    // parent). On le montre là où l'on est.
    if (arret.adresse !== null) {
      if (!allerALAdresse(arret.adresse)) { visite = null; return; }
      // L'adresse de la barre suit, pour qu'un arrêt se partage et que le retour du navigateur marche.
      if (window.location.hash !== arret.adresse) window.history.replaceState(null, "", arret.adresse);
    }
    visite = visiteNeuve;
  }

  /** Lance une visite écrite à la main, par sa clé. */
  function lancerLaVisite(cle) {
    menuDesVisites = false;
    conduireA(laVisiteCommence(arretsDeLaVisite(cle)));
  }

  // Entrer dans le monde de près : la carte, où on l'avait laissée, ou sur une île, une étape.
  function voirLaCarte(ile = null, etape = null) {
    entreeDansLeMonde = ile !== null || etape !== null ? { ile, etape } : null;
    zoomDuMonde = "pres";
    voirLeMonde();
  }

  // Le joueur choisit un épisode sur l'écran d'accueil.
  function ouvrir(episode) {
    // Une étape en construction est dessinée sur la carte, mais elle n'a pas encore
    // d'écran : on ne fait rien (la fiche de la carte n'offre d'ailleurs pas de bouton).
    if (estEnConstruction(episode)) return;
    // Une étape de l'île des parenthèses (« p5 ») : depuis le 23/12/2026, elle se joue DANS LE JEU, en
    // série de 10 sur sa compétence (« Ma séance » sur le programme de l'étape, programmes.js) ; avant,
    // on quittait le jeu pour l'atelier de l'ancienne appli. On note l'étape dans le carnet : en quittant
    // la séance, la carte posera le pion dessus. Avec ou sans hôte, et sans réseau aussi.
    if (gesteDeLEtape(episode) !== null) {
      const deLEtape = programmeDeLEtape(episode);
      if (deLEtape === null) return;
      progression.noterLeDernier(episode);
      etapeDeDepart = deLEtape.cle;
      ecran = "seance";
      window.scrollTo(0, 0);
      return;
    }
    // Une étape du laboratoire (« x6 ») n'a pas d'écran à elle : elle ouvre l'atelier des
    // formules, au défi de sa carte. Pour les autres épisodes, defiDeLEtape rend null.
    const defi = defiDeLEtape(episode);
    if (defi !== null) {
      etapeDeDepart = String(defi);
      ecran = "labo";
    } else {
      etapeDeDepart = null;
      ecran = episode;
    }
    // La carte posera le pion près de cet épisode à la prochaine ouverture. Sauf pour un
    // outil (le repère, l'Olympiade) : le pion reste où il était (14 décembre 2026).
    if (!OUTILS.has(episode)) progression.noterLeDernier(episode);
    window.scrollTo(0, 0);
  }

  // « Ma séance » dans un programme désigné par « Ta séance » (« physique-2nde », 22 décembre 2026) :
  // l'écran le reçoit comme son point de départ. Sans programme, la séance mêle ceux de la classe.
  function ouvrirLaSeance(programme = null) {
    ouvrir("seance");
    etapeDeDepart = typeof programme === "string" ? programme : null;
  }

  // Le joueur touche le bouton « Chimiodex » : l'atelier s'ouvre sur l'album des cartes.
  // On ne note pas de « dernier épisode » : le pion ne bouge pas pour une visite à l'album.
  function ouvrirLeChimiodex() {
    etapeDeDepart = "chimiodex";
    ecran = "labo";
    window.scrollTo(0, 0);
  }

  // LA CARTE PREND TOUTE LA LARGEUR. Sur un écran large, le jeu se tient dans une colonne
  // de la taille d'un téléphone (voir src/app.css). La carte, elle, est dessinée pour
  // profiter de la place : quand c'est elle qu'on affiche, on pose la classe « large » sur
  // la boîte de l'application, et app.css lève la limite de largeur.
  // $effect : ce bloc se relance chaque fois que « ecran » ou « vue » change.
  $effect(() => {
    // L'océan aussi est dessiné pour toute la largeur.
    const surLaCarte = ecran === "accueil" && !accueilDuJour && (vue === "monde" || vue === "portes" || vue === "auto" || vue === "chapitres");
    document.getElementById("app").classList.toggle("large", surLaCarte);
  });

  // Le joueur revient à l'écran d'accueil.
  function revenirALAccueil() {
    etapeDeDepart = null;
    ecran = "accueil";
    window.scrollTo(0, 0);
  }

  // ---- L'ascenseur ------------------------------------------------------------
  // Sur un téléphone, la barre de défilement du système est presque invisible. On dessine
  // donc la nôtre, sur le bord droit, seulement quand la page est plus haute que l'écran.
  let ascenseurUtile = $state(false);   // la page dépasse-t-elle de l'écran ?
  let curseurHaut = $state(0);          // position du curseur dans sa glissière, en %
  let curseurTaille = $state(100);      // hauteur du curseur, en % de la glissière

  // Compare la hauteur de la page à celle de l'écran, et place le curseur.
  function mesurerLaPage() {
    const hauteurPage = document.documentElement.scrollHeight;
    const hauteurEcran = window.innerHeight;
    // + 2 : une marge, pour ne pas afficher l'ascenseur à cause d'un simple arrondi.
    ascenseurUtile = hauteurPage > hauteurEcran + 2;
    // Le curseur occupe dans la glissière la même part que l'écran dans la page.
    curseurTaille = (hauteurEcran / hauteurPage) * 100;
    curseurHaut = (window.scrollY / hauteurPage) * 100;
  }

  /*
    AU MONTAGE : LA NOTE, PUIS LA PORTE (visite guidée T3).
    La note vient de la page du parent, qui a fait le tri des nouveautés avec le repère ; on la
    PREND, c'est-à-dire qu'on l'efface en la lisant — sans quoi un rechargement relancerait la
    visite à chaque ouverture. Elle ne porte que des clés, jamais une donnée d'enfant.
  */
  onMount(() => {
    const cles = prendreLaNote(window.localStorage);
    if (cles !== null) {
      const fabriquee = visiteDesCles(NOUVEAUTES, cles);
      if (fabriquee.arrets.length > 0) conduireA(laVisiteCommence(fabriquee.arrets));
    }
    // La porte, elle, se demande au serveur : le jeu ne connaît pas les familles.
    demanderLaPorte();
  });

  onMount(() => {
    mesurerLaPage();
    // ON ÉCOUTE L'ADRESSE (30 décembre 2026, visite guidée T1). Jusqu'ici le jeu ne la lisait QU'UNE
    // FOIS, au chargement : rien n'écoutait « hashchange ». C'était le premier manque relevé par la
    // conception. Désormais, changer l'adresse déplace le jeu — c'est ainsi que la visite le conduit,
    // et du même coup n'importe quel écran devient atteignable par un lien.
    const suivreLAdresse = () => { allerALAdresse(window.location.hash); };
    window.addEventListener("hashchange", suivreLAdresse);
    // On refait la mesure à chaque défilement et à chaque changement de taille de la fenêtre.
    // passive : on promet au navigateur de ne pas bloquer le défilement, qui reste fluide.
    window.addEventListener("scroll", mesurerLaPage, { passive: true });
    window.addEventListener("resize", mesurerLaPage);
    // ResizeObserver prévient quand la page elle-même change de hauteur : par exemple
    // quand une scène affiche un bouton de plus.
    const observateur = new ResizeObserver(mesurerLaPage);
    observateur.observe(document.body);
    observateur.observe(document.getElementById("app"));
    // La fonction rendue ici est appelée si le composant disparaît : elle fait le ménage.
    return () => {
      window.removeEventListener("hashchange", suivreLAdresse);
      window.removeEventListener("scroll", mesurerLaPage);
      window.removeEventListener("resize", mesurerLaPage);
      observateur.disconnect();
    };
  });

  // ---- L'hôte -----------------------------------------------------------------
  // Chaque fois que la carte s'affiche (à l'ouverture du jeu, puis au retour de chaque
  // épisode), on demande à l'appli qui a ouvert le jeu où en est le joueur : la carte dore
  // les étapes de l'île des parenthèses d'après sa réponse. Sans hôte, rien ne part.
  // « $effect » relance ce bloc quand « ecran » change, et seulement pour cela : c'est la
  // seule valeur vivante qu'il lit.
  $effect(() => {
    if (ecran === "accueil") hote.interroger();
  });

  // ---- Le dépôt du journal ------------------------------------------------------
  // Au même moment (à l'ouverture du jeu, puis au retour de chaque épisode), le jeu
  // synchronise son journal avec l'hôte : il demande qui est connecté, dépose ce que le
  // joueur vient de faire, et reçoit ce qu'il a fait sur ses autres appareils. La carte
  // se redessine seule si des faits arrivent. Sans hôte, rien ne part.
  // À L'ENTRÉE D'UN ÉPISODE, on redemande seulement qui joue : les faits que l'épisode va
  // noter portent ainsi le nom du compte connecté À CE MOMENT (pas celui d'il y a une
  // demi-heure), et cette demande fait repartir l'heure de la session chez l'hôte.
  $effect(() => {
    if (ecran === "accueil") depot.synchroniser();
    else depot.verifierQuiJoue();
    // Au même moment, la relecture : elle apprend si le compte porte le droit, envoie les
    // commentaires qui attendaient, et relit les fils. Sans le droit, elle ne fait que la
    // première demande ; sans hôte, rien ne part (relecture/depot-de-relecture.svelte.js).
    relecture.synchroniser();
  });

  // LE BATTEMENT DE LA RELECTURE (30 décembre 2026, demandé par Jérôme le jour même).
  // Sans lui, une réponse écrite en session n'arrivait qu'au changement d'écran ou au
  // rechargement de la page : il a dû recharger pour la lire. Avec lui, la conversation se
  // suit sur place, comme un fil de discussion.
  // Le minuteur n'existe QUE pour un compte qui porte le droit : « battementUtile » est faux
  // sans lui, l'effet ne pose alors aucun minuteur, et aucun enfant ne demande jamais rien.
  // Quand le droit arrive (première réponse de /api/compte) ou s'en va (404 de la route),
  // l'effet se rejoue tout seul et pose ou retire le minuteur.
  $effect(() => {
    if (!relecture.battementUtile) return;
    const minuteur = setInterval(() => relecture.unCoupDeBattement(), BATTEMENT_MS);
    return () => clearInterval(minuteur);
  });

  // ---- Jouer sans réseau -----------------------------------------------------------
  // La copie se prépare à l'ouverture, sur tout appareil (voir hors-ligne/hors-ligne.svelte.js).
  // Jusqu'au 20/12/2026, elle suivait le rattachement de l'appareil : « C'est mon appareil » la
  // préparait, « Ce n'est pas mon appareil » l'effaçait. Depuis, l'appli s'installe partout ; les
  // données, elles, restent rattachées comme avant (lib/depot.js).
  onMount(() => { horsLigne.accorder(); });

  // Quand le joueur revient sur l'onglet, le compte a pu changer à côté. Sur la carte, on
  // synchronise tout. Au milieu d'un épisode, on demande seulement qui joue, pour que les
  // faits suivants portent le bon nom : la carte ne change pas dans le dos du joueur.
  // La fonction passée est appelée au moment du retour : elle lit « ecran » à cet instant.
  onMount(() => depot.surveiller(() => ecran === "accueil"));

  // LA SONDE DU SERVEUR (la synchro pour un serveur intermittent, 20/12/2026 ; lib/sonde.js). Le
  // serveur n'est allumé qu'environ un jour par semaine : tant que le jeu est visible, on lui demande
  // s'il est là (au lancement, au retour sur l'onglet ou du réseau, puis toutes les quatre minutes).
  // Quand il répond, la synchronisation part si la dernière n'a pas abouti, et la version qu'il sert
  // va à la copie de l'appareil, qui prépare la nouvelle s'il y en a une.
  onMount(() => depot.sonderLeServeur({
    surLaCarte: () => ecran === "accueil",
    auServeur: (version) => horsLigne.voirLaVersionDuServeur(version),
  }));

  // Entre deux affichages de la carte, l'onglet peut rester ouvert longtemps pendant que
  // le compte change à côté : un autre enfant se connecte dans un autre onglet, ou le
  // joueur revient par le bouton « page précédente ». hote.surveiller() écoute ces
  // moments-là et remet la lecture à jour. onMount appelle la fonction qu'il rend quand
  // le composant disparaît : la surveillance s'arrête alors.
  onMount(() => hote.surveiller());

  // L'état de Giac (le moteur de calcul) s'écrit dans la CONSOLE du navigateur, pour qui
  // développe. Jusqu'au 16 décembre 2026, « Giac prêt en 229 ms » restait écrit en bas de
  // tous les écrans : le testeur-élève l'a relevé comme un mot jamais défini. Un enfant ne
  // le voit plus. Quand Giac manque, chaque écran qui en a besoin le dit lui-même.

  onMount(() => {
    // On attend deux dessins de l'écran avant de charger Giac (19 Mo) :
    // le joueur voit ainsi la page tout de suite, sans écran blanc.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        try {
          await chargerGiac();
          console.info("Giac prêt en " + etatDeGiac.dureeEnMs + " ms");
        } catch (erreur) {
          console.error("Giac : ÉCHEC — " + erreur.message);
        }
      });
    });
  });
</script>

<!-- L'écran choisi. Chaque épisode reçoit la fonction qui ramène à l'accueil.
     L'accueil est la carte, ou la liste si le joueur l'a demandée. -->
{#if Episode !== null}
  <!-- « #key » : quand on passe d'une étape du moule à la suivante, le composant reste le
       même et seul le nom change. La clé le fait repartir de zéro, à la première scène.
       Les épisodes écrits à la main ne lisent pas « nom » : ils savent qui ils sont. -->
  {#key ecran}
    <Episode nom={ecran} {etapeDeDepart} auQuitter={revenirALAccueil} auOuvrir={ouvrir} />
  {/key}
{:else if accueilDuJour}
  <AujourdHui classe={depot.vue.classe ?? classeDeDeveloppement} comptes={hote.lecture?.comptes ?? {}} auOuvrir={ouvrir} auSeance={ouvrirLaSeance} auOcean={voirLOcean} auCarte={() => voirLaCarte()}
              auMonde={voirLeMonde} auAlbum={voirLAlbum} auArcade={gabaritsDeLArcade(depot.vue.classe ?? classeDeDeveloppement).length > 0 ? () => ouvrir("arcade") : null} auAncienAccueil={() => choisirLAccueil("portes")} />
{:else if vue === "album"}
  <MonAlbum auRevenir={revenirDeLAlbum} />
{:else if vue === "portes" || vue === "auto"}
  <Portes auSeance={() => ouvrirLaSeance(entrainementDesPortes?.programme ?? null)} seance={seanceConvient(depot.vue.classe)} programme={entrainementDesPortes?.nomDuProgramme ?? null} auExplorer={() => voirLaCarte()} auEntrainer={() => voirLesChapitres("entrainer")} auReviser={() => voirLesChapitres("reviser")} auOuvrir={ouvrir} dernier={progression.dernier} retour={adresseDeRetour(window.location.search)} auAujourdhui={() => choisirLAccueil("aujourd-hui")} />
{:else if vue === "chapitres"}
  <Chapitres bind:chapitre={chapitreOuvert} {porte} auRevenir={revenirDesChapitres} auVoirLaCarte={voirLaCarte} auOuvrir={ouvrir} filmAuDepart={demande[0] === "film"} classe={depot.vue.classe} />
{:else if vue === "brique"}
  <DemoDeLaBrique etape={demande[1] ?? "boite1"} />
{:else if vue === "liste"}
  <Accueil auChoisir={ouvrir} auVoirLaCarte={() => voirLaCarte()} auOuvrirLeChimiodex={ouvrirLeChimiodex} />
{:else}
  <!-- « Le monde » : la carte (de près) et l'océan (de loin), un seul lieu (monde/LeMonde.svelte). -->
  <LeMonde bind:zoom={zoomDuMonde} bind:lieu={lieuDeLOcean} bind:souvenir={souvenirDeLaCarte} bind:entree={entreeDansLeMonde} {rechercheAuDepart}
           auChoisir={ouvrir} auVoirLaListe={() => (vue = "liste")} auQuitter={quitterLeMonde} auOuvrirLeChimiodex={ouvrirLeChimiodex} auArcade={() => ouvrir("arcade")} />
{/if}

<!-- LE MOBILIER DE RELECTURE (30 décembre 2026). Posé UNE FOIS, au-dessus de tout : le bandeau
     n'existe que quand une poignée l'a ouvert, et rien de tout cela n'existe pour un compte qui
     ne porte pas le droit « relecteur ». Jérôme relit EN JOUANT : le jeu ne bouge pas.
     La poignée de l'écran est le FILET du § 4.1 : partout où aucune poignée d'item n'a été
     posée, on peut toujours commenter l'écran où l'on est. -->
<PoigneeDeLEcran sur={itemDeLEcran({ ecran, dansUnEpisode: Episode !== null, vue, accueilDuJour, etabli: lieuDeLEtabli.cle })} />
<Bandeau />

<!-- LA VISITE GUIDÉE (30 décembre 2026). Le bandeau en bas, et la porte « une visite au choix »,
     qui n'existe que pour la famille de démonstration : un enfant ne voit NI l'un NI l'autre.
     La porte se range sous le bandeau de relecture, comme lui au-dessus du jeu, et comme lui
     elle ne gêne pas le jeu : on continue de jouer pendant une visite, c'est tout son objet. -->
<Visite {visite} auChanger={conduireA} auArreter={() => { visite = null; }} estParent={cEstUnParent()} />
{#if laPorteEstOuverte() && visite === null}
  <div class="porte-de-la-visite">
    {#if menuDesVisites}
      <ul class="menu-des-visites">
        {#each VISITES as uneVisite (uneVisite.cle)}
          <li><button type="button" onclick={() => lancerLaVisite(uneVisite.cle)}>{uneVisite.titre}</button></li>
        {/each}
      </ul>
    {/if}
    <!-- LE NOM DE CETTE CLASSE A ÉTÉ CHOISI DEUX FOIS, et le banc Playwright a tranché les deux
         fois : « poignee » appartient déjà au rail de relecture, dont le banc l'interroge, et
         « porte » appartient aux TROIS PORTES DE L'ACCUEIL (Explorer, S'entraîner, Réviser).
         D'où « visite-au-choix », qui ne désigne que ce bouton-ci. -->
    <button type="button" class="visite-au-choix" onclick={() => { menuDesVisites = !menuDesVisites; }}
            aria-expanded={menuDesVisites} aria-label="Lancer une visite guidée">Visite</button>
  </div>
{/if}

<!-- LA CALCULATRICE PARTOUT (22 décembre 2026) : sur tous les écrans de jeu (un épisode, une étape du
     moule, la séance, l'Olympiade, le laboratoire, le repère). Pas sur les écrans de passage. -->
<!-- Pas dans la salle d'arcade (23/12/2026) : on y attrape des morceaux, rien à calculer à la machine.
     Ni quand elle s'ouvre par-dessus « Ma séance » (l'écran reste « seance ») : la salle le dit elle-même
     (arcade/salle-ouverte.svelte.js). -->
{#if Episode !== null && ecran !== "arcade" && salleDArcade.ouvertes === 0}
  <OutilCalculatrice />
{/if}


<FicheOrigine />

<!-- La question « Cet appareil est-il à toi ? », posée une fois à un élève connecté sur un
     appareil qui n'est encore rattaché à personne. Seulement sur l'accueil : on ne coupe
     pas un épisode pour la poser. -->
{#if ecran === "accueil" && depot.question}
  <QuestionAppareil compte={depot.vue.compte} avis={depot.avis} auOui={() => depot.rattacher()} auNon={() => depot.refuser()} />
{/if}

<!-- Deux bandes opaques, là où Android dessine ses propres barres par-dessus l'application :
     la barre d'état en haut (heure, batterie) et la barre de navigation en bas (les trois boutons).
     Ces barres sont transparentes : sans les bandes, un bouton de la page arrivé dessous
     reste visible, mais le doigt qui le vise touche en réalité un bouton d'Android.
     aria-hidden : un lecteur d'écran n'a rien à en dire. -->
<div class="bande-systeme haut" aria-hidden="true"></div>
<div class="bande-systeme bas" aria-hidden="true"></div>

<!-- L'ascenseur : une glissière sur le bord droit et, dedans, un curseur qui montre quelle
     partie de la page est à l'écran. Il n'existe que si la page dépasse de l'écran.
     Il se contente de montrer : on fait défiler la page avec le doigt, comme d'habitude. -->
{#if ascenseurUtile}
  <div class="ascenseur" aria-hidden="true">
    <div class="curseur" style="top: {curseurHaut}%; height: {curseurTaille}%;"></div>
  </div>
{/if}

<style>
  .ascenseur {
    position: fixed;
    /* Entre les deux barres d'Android, collé au bord droit. */
    top: calc(env(safe-area-inset-top) + 4px);
    bottom: calc(max(env(safe-area-inset-bottom), var(--hauteur-de-la-visite, 0px)) + 4px);
    right: 2px;
    width: 5px;
    border-radius: 3px;
    background: rgba(29, 95, 191, 0.12);   /* la glissière : la couleur d'action, très pâle */
    z-index: 6;
    pointer-events: none;     /* le doigt passe au travers : l'ascenseur ne gêne aucun geste */
  }

  .ascenseur .curseur {
    position: absolute;
    left: 0;
    right: 0;
    border-radius: 3px;
    background: var(--action);
    opacity: 0.55;
    /* À son apparition, le curseur clignote doucement trois fois, puis reste calme. */
    animation: signaler 1.4s ease-in-out 3;
  }

  /* Le clignotement : le curseur devient plus net, puis revient à son état normal. */
  @keyframes signaler {
    0%   { opacity: 0.55; }
    50%  { opacity: 1; }
    100% { opacity: 0.55; }
  }

  /* Certaines personnes demandent à leur téléphone de réduire les animations :
     on respecte ce réglage, l'ascenseur reste alors fixe. */
  @media (prefers-reduced-motion: reduce) {
    .ascenseur .curseur { animation: none; }
  }

  .bande-systeme {
    position: fixed;          /* reste en place même si la page défile */
    left: 0;
    right: 0;
    background: var(--fond);
    z-index: 5;               /* au-dessus de la page, en dessous de la fiche d'origine (10) */
  }

  /* env(safe-area-inset-…) : la hauteur exacte de chaque barre d'Android. Sur un écran
     sans barre (l'ordinateur), elle vaut 0 et les bandes sont invisibles. */
  .bande-systeme.haut {
    top: 0;
    height: env(safe-area-inset-top);
  }

  .bande-systeme.bas {
    bottom: 0;
    height: env(safe-area-inset-bottom);
  }

  /* LE BANDEAU DE LA VISITE NE RECOUVRE JAMAIS CE QU'IL FAIT REGARDER (30/12/2026). Tant qu'une
     visite court, Visite.svelte mesure sa propre hauteur et la pose ici ; le jeu s'arrête donc
     juste au-dessus. Une hauteur écrite en dur mentirait dès qu'une phrase passe sur trois lignes,
     et c'est justement sur un téléphone étroit que cela arriverait. Hors visite, la variable vaut
     0px et rien ne change. UN ÉLÉMENT FIXÉ EN BAS NE SUIT PAS CETTE MARGE : il lit lui-même la
     variable dans son « bottom » (31/12/2026), et le banc visite_guidee.py, pas 10, le mesure. :global parce que #app est la boîte de la page, hors de ce composant. */
  :global(#app) {
    padding-bottom: var(--hauteur-de-la-visite, 0px);
  }

  /* LA PORTE « UNE VISITE AU CHOIX » (30/12/2026). Discrète, en bas à gauche : elle n'apparaît que
     pour la famille de démonstration, et jamais pendant une visite — le bandeau prend sa place. */
  .porte-de-la-visite {
    position: fixed;
    left: 10px;
    /* Au-dessus de la question de l'appareil, dont elle recouvrait le « Oui ». */
    bottom: calc(10px + max(env(safe-area-inset-bottom), var(--hauteur-de-la-question, 0px)));
    z-index: 7;
    display: grid;
    gap: 6px;
    justify-items: start;
  }
  /* La pastille de la calculatrice occupe le même coin dans les exercices : on se pose au-dessus. */
  :global(body:has([data-outil-calculatrice])) .porte-de-la-visite {
    bottom: calc(72px + env(safe-area-inset-bottom));
  }
  .porte-de-la-visite .visite-au-choix {
    font: inherit;
    font-size: 13px;
    padding: 6px 12px;
    border-radius: 14px;
    border: 1px solid var(--trait);
    background: var(--carte);
    color: var(--encre-douce);
    opacity: 0.85;
    cursor: pointer;
  }
  .menu-des-visites {
    list-style: none;
    margin: 0;
    padding: 6px;
    display: grid;
    gap: 4px;
    background: var(--carte);
    border: 1px solid var(--trait);
    border-radius: 12px;
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.12);
  }
  .menu-des-visites button {
    font: inherit;
    font-size: 14px;
    padding: 8px 12px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--encre);
    text-align: left;
    width: 100%;
    cursor: pointer;
  }

</style>
