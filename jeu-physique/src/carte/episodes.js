/*
  LES ÉPISODES, LIGNE PAR LIGNE
  =============================
  La liste de tous les épisodes du jeu, rangés par ligne. Deux écrans s'en servent :
  la carte (src/carte/Carte.svelte) et la liste en colonne (src/episodes/Accueil.svelte).

  Pour chaque épisode :
    id      son nom dans le programme : le même que dans src/App.svelte et que son dossier ;
    numero  ce qui s'écrit au-dessus du titre ;
    titre   son titre. Règle « découverte avant le nom » : ni la notion, ni le savant ;
    resume  deux ou trois phrases qui donnent envie d'y aller.

  L'ordre des épisodes dans une ligne est l'ordre du sentier sur la carte.

  LA DERNIÈRE LIGNE, « Le laboratoire », EST À PART (26 novembre 2026). Ses dix-huit étapes
  ne sont pas dix-huit écrans : ce sont les dix-huit cartes à gagner de l'atelier des
  formules (src/episodes/labo/), dans l'ordre du sentier du Chimiodex. Toucher une étape
  ouvre l'atelier au défi de cette carte. Le lien entre une étape, sa carte et son défi est
  fait dans laboratoire.js ; ici, on n'écrit que ce que la carte du jeu affiche.
  Un résumé y dit ce qu'il y a sur la table, jamais la molécule ni le bilan à trouver.

  LES NEUF DERNIÈRES LIGNES sont celles des archipels de l'océan dessinés en entier
  (2 décembre 2026) : six pour « Les Nombres », trois pour « Les Formes ». Elles sont
  écrites à part, dans lignes-des-nombres.js et lignes-des-formes.js, pour que ce fichier
  reste lisible : chaque archipel de l'océan a ainsi le sien.

  LES VINGT-DEUX SUIVANTES sont les îles posées sur la carte le 4 décembre 2026, pour que
  toutes les cartes « dès le primaire » puissent se gagner. Leurs textes sont rangés par
  île, dans le dossier iles/ ; lignes-de-l-ocean.js les rassemble.
*/

import { LIGNES_DES_NOMBRES } from "./lignes-des-nombres.js";
import { LIGNES_DES_FORMES } from "./lignes-des-formes.js";
import { LIGNES_DE_L_OCEAN } from "./lignes-de-l-ocean.js";

export const LIGNES = [
  {
    cle: "ressort",
    nom: "Le ressort",
    episodes: [
      {
        id: "ep1",
        numero: "Épisode 1",
        titre: "Le message codé",
        resume: "Londres, 1676. Un savant cache sa découverte dans quatorze lettres. Avec un ressort, une règle et quelques masses, retrouve ce qu'il a trouvé."
      },
      {
        id: "ep2",
        numero: "Épisode 2",
        titre: "Le lustre de Pise",
        resume: "Pise, 1583. Un étudiant regarde un lustre se balancer. Tirée deux fois plus loin, une masse met-elle plus longtemps à revenir ? Chronomètre en main, mesure-le."
      },
      {
        id: "ep3a",
        numero: "Épisode 3",
        titre: "Le jeu de masses",
        resume: "Tirer plus loin ne change pas la durée d'un aller-retour. Alors qu'est-ce qui la change ? Quatre masses, deux ressorts, un chronomètre : cherche la règle cachée."
      },
      {
        id: "ep3b",
        numero: "Épisode 3, suite",
        titre: "Peser un astronaute",
        resume: "En orbite, 1973. Dans la station Skylab, une balance n'indique rien. Avec un ressort, une chaise et un chronomètre, invente la balance qui marche là-haut."
      },
      {
        id: "ep4",
        numero: "Épisode 4",
        titre: "Les lunes de Jupiter",
        resume: "Padoue, 1610. Un professeur voit de petits points aller et venir près de Jupiter, nuit après nuit. Avec un ressort, un disque et une lampe, découvre ce qu'ils font vraiment."
      },
      {
        id: "ep5a",
        numero: "Épisode 5",
        titre: "Les deux jauges",
        resume: "Leyde, 1722. Des boules de laiton tombent dans l'argile. Aux extrémités, la masse du ressort s'arrête : où est passé son mouvement ? Deux jauges vont te le montrer."
      },
      {
        id: "ep5b",
        numero: "Épisode 5, suite",
        titre: "Le lanceur de billes",
        resume: "Les jauges savent-elles prédire une vitesse ? Une formule, une barrière lumineuse, et un lanceur à régler pour que la bille parte à 1 m/s tout juste."
      },
      {
        id: "ep6a",
        numero: "Épisode 6",
        titre: "L'horloge qui retarde",
        resume: "Cayenne, 1672. Une horloge réglée à Paris retarde de deux minutes et demie par jour, sans être cassée. Avec un fil, une bille et un chronomètre, trouve pourquoi."
      },
      {
        id: "ep6b",
        numero: "Épisode 6, suite",
        titre: "Le clou de Galilée",
        resume: "Un mur, un clou, un fil et une balle de plomb : dans le dernier livre de Galilée, un clou raccourcit le pendule en plein vol. La balle remonte-t-elle moins haut ?"
      },
      {
        id: "ep7a",
        numero: "Épisode 7",
        titre: "La liaison-ressort",
        resume: "1800 : au-delà du rouge, une lumière invisible chauffe encore. Pousse une molécule au bon rythme, et mesure la raideur d'une liaison chimique."
      },
      {
        id: "ep7b",
        numero: "Épisode 7, suite",
        titre: "L'hydrogène lourd",
        resume: "Un hydrogène deux fois plus lourd : où sera la raie ? Puis tire sur une liaison jusqu'à la casser, et découvre le nom de tout ce que tu as joué."
      }
    ],
  },
  {
    cle: "eau",
    nom: "L'eau",
    episodes: [
      {
        id: "c1",
        numero: "Épisode C1",
        titre: "Des bulles dans l'eau",
        resume: "Londres, 1800. Une pile toute neuve, une goutte d'eau, des bulles. Peut-on défaire l'eau ? Défais des molécules au doigt, en trois dimensions."
      },
      {
        id: "c2",
        numero: "Épisode C2",
        titre: "Deux gaz qui font de l'eau",
        resume: "Paris, 1783. Avec deux gaz, on fabrique de l'eau. Combien de chaque ? Et que récupère-t-on en la refaisant ?"
      },
      {
        id: "c3",
        numero: "Épisode C3",
        titre: "La buée sous la casserole",
        resume: "Lac Majeur, 1776. Un gaz des marais qui brûle. Sous une casserole froide, sa flamme laisse de la buée : d'où vient cette eau ? Brûle des molécules au doigt, et compte les atomes."
      },
      {
        id: "c4",
        numero: "Épisode C4",
        titre: "L'enquête de l'eau",
        resume: "1808-1860. Personne ne voit un atome. L'eau est-elle faite d'un hydrogène et d'un oxygène, ou de deux hydrogènes ? Mène l'enquête en quatre étapes, avec ce qu'on savait à chaque date."
      }
    ],
  },
  {
    cle: "mesure",
    nom: "La mesure",
    episodes: [
      {
        id: "m1",
        numero: "Épisode M1",
        titre: "Le carré de la diagonale",
        resume: "Mésopotamie, vers 1800 avant notre ère. Un scribe grave des nombres dans l'argile, et en laisse un de côté. Avec un quadrillage et trois carrés, cherche comment il pouvait le connaître."
      },
      {
        id: "m2",
        numero: "Épisode M2",
        titre: "L'ombre de la pyramide",
        resume: "Égypte, vers 600 avant notre ère. Une pyramide trop haute pour être mesurée, un bâton de 2 m, le Soleil. Déplace le Soleil, et cherche ce que les ombres disent de la hauteur."
      },
      {
        id: "m3",
        numero: "Épisode M3",
        titre: "La figure qui prouve",
        resume: "Alexandrie, vers 300 avant notre ère. Une règle sans graduation, un compas, et une question : un million d'essais font-ils une preuve ? Compte des régions, puis déplace un carré en trois gestes."
      },
      {
        id: "m4",
        numero: "Épisode M4",
        titre: "Le cône coupé",
        resume: "Perge et Alexandrie, vers 200 avant notre ère. Une lampe de poche, un mur : penche la lampe, et regarde la tache changer de forme. Puis trace la courbe du milieu avec une ficelle."
      },
      {
        id: "m5",
        numero: "Épisode M5",
        titre: "La table des cordes",
        resume: "Rhodes, vers 140 avant notre ère. Un astronome veut la distance de la Lune ; aucune corde n'y va. Ouvre un angle dans un cercle, relève la corde, et remplis la table qui passe des angles aux longueurs."
      },
      {
        id: "m6",
        numero: "Épisode M6",
        titre: "La machine à prévoir",
        resume: "Berlin, 1746. Une corde qui vibre, et une question : y a-t-il une formule pour n'importe quel dessin ? Déplace un chevalet, écoute la note, mesure, et fabrique une règle qui prévoit ce que tu n'as jamais mesuré."
      }
    ],
  },
  {
    cle: "vague",
    nom: "La vague",
    episodes: [
      {
        id: "v1",
        numero: "Épisode V1",
        titre: "Deux horloges qui s'accordent",
        resume: "La Haye, 1665. Deux horloges suspendues côte à côte se mettent à battre ensemble, sans se toucher. Relie deux masses par un petit ressort, lâche l'une, et regarde ce que fait l'autre."
      },
      {
        id: "v2",
        numero: "Épisode V2",
        titre: "La file de ressorts",
        resume: "Bâle, 1727. Des masses à la file, reliées par des ressorts. Secoue la première : une bosse s'en va. Chronomètre-la, et trouve ce qui fixe sa vitesse."
      },
      {
        id: "v3",
        numero: "Épisode V3",
        titre: "La note de la corde",
        resume: "Paris, 1636. Une corde tendue par un poids. Pince-la, change le poids, secoue son bout : trouve ce qui fixe sa note, et les cadences où elle s'emballe."
      },
      {
        id: "v4",
        numero: "Épisode V4",
        titre: "Le son a besoin d'air",
        resume: "Oxford, vers 1660. Une montre sous une pompe à air : son tic-tac s'éteint. Suis l'enquête, de Newton à Laplace : un calcul trop court de 16 %, un canon tiré la nuit, et la chaleur qui manquait."
      },
      {
        id: "v5",
        numero: "Épisode V5",
        titre: "Deux ondes au même endroit",
        resume: "Londres, 1802. Deux pointes battent l'eau d'une cuve ; deux haut-parleurs jouent la même note. Promène un micro : le son est fort ici, presque nul là. Relève les trajets, et trouve la règle."
      },
      {
        id: "v6",
        numero: "Épisode V6",
        titre: "La lumière fait des franges",
        resume: "Londres, 1803. La lumière est-elle faite de grains, ou est-ce une onde ? Ouvre deux fentes, mesure les franges à la règle, et tires-en une longueur plus petite qu'un millième de millimètre."
      }
    ],
  },
  {
    cle: "labo",
    nom: "Le laboratoire",
    // Dix-huit étapes : une par carte du sentier du Chimiodex (voir en tête du fichier).
    episodes: [
      {
        id: "x1",
        numero: "Étape 1",
        titre: "Les jumeaux",
        resume: "Deux hydrogènes, un gant chacun. Écris la molécule qu'ils forment : c'est la première du laboratoire."
      },
      {
        id: "x2",
        numero: "Étape 2",
        titre: "La braqueuse",
        resume: "Deux hydrogènes et un oxygène à deux gants. Écris la molécule qu'ils forment."
      },
      {
        id: "x3",
        numero: "Étape 3",
        titre: "Le colosse",
        resume: "Un azote à trois gants, trois hydrogènes. Écris la molécule : elle tient sur trois pieds."
      },
      {
        id: "x4",
        numero: "Étape 4",
        titre: "Le parrain",
        resume: "Un carbone à quatre gants, quatre hydrogènes. Toute une famille autour de Don Carbonio."
      },
      {
        id: "x5",
        numero: "Étape 5",
        titre: "Le coup double",
        resume: "Deux oxygènes, deux gants chacun. Une seule liaison ne suffit pas : trouve comment ils se tiennent."
      },
      {
        id: "x6",
        numero: "Étape 6",
        titre: "Le décollage",
        resume: "Deux gaz et une étincelle : la flamme des fusées. Écris ce qui sort de la tuyère."
      },
      {
        id: "x7",
        numero: "Étape 7",
        titre: "Le double pacte",
        resume: "Un carbone et deux oxygènes. Tous les gants sont pris, et la molécule est toute droite."
      },
      {
        id: "x8",
        numero: "Étape 8",
        titre: "La gazinière",
        resume: "Le gaz de la cuisine brûle. Écris ce que laisse sa flamme bleue, avec les bons nombres."
      },
      {
        id: "x9",
        numero: "Étape 9",
        titre: "Le démontage",
        resume: "De l'eau et deux éclairs : la molécule se défait. Écris les deux gaz qui sortent."
      },
      {
        id: "x10",
        numero: "Étape 10",
        titre: "Mission Mars",
        resume: "Dans une station spatiale, l'air expiré passe sur du nickel avec un autre gaz. Écris ce qui en sort."
      },
      {
        id: "x11",
        numero: "Étape 11",
        titre: "Le traître",
        resume: "Un carbone, quatre hydrogènes, un oxygène : le cousin toxique de l'alcool. Écris sa formule."
      },
      {
        id: "x12",
        numero: "Étape 12",
        titre: "Le carburant de course",
        resume: "Le carburant des voitures de course brûle. Écris le bilan de sa flamme."
      },
      {
        id: "x13",
        numero: "Étape 13",
        titre: "Le triple verrou",
        resume: "Deux azotes, trois gants chacun. La liaison la plus dure à ouvrir du laboratoire."
      },
      {
        id: "x14",
        numero: "Étape 14",
        titre: "L'alliance",
        resume: "Deux carbones, six hydrogènes : deux familles qui se tiennent par un seul gant."
      },
      {
        id: "x15",
        numero: "Étape 15",
        titre: "Le gros coup",
        resume: "La plus grosse flamme du laboratoire : il lui faut sept molécules de gaz pour brûler."
      },
      {
        id: "x16",
        numero: "Étape 16",
        titre: "Nourrir le monde",
        resume: "Deux gaz et du fer : de quoi fabriquer les engrais qui nourrissent la planète."
      },
      {
        id: "x17",
        numero: "Étape 17",
        titre: "Le carburant liquide",
        resume: "Du gaz capté dans l'air, un autre gaz et du cuivre : un carburant sans pétrole."
      },
      {
        id: "x18",
        numero: "Étape 18",
        titre: "La légendaire",
        resume: "Un gaz, de l'eau et trois lumières : ce que les plantes font en silence."
      }
    ],
  },
  {
    cle: "parentheses",
    nom: "Les parenthèses",
    // Les onze compétences du calcul algébrique de l'appli de la famille. Ces étapes n'ont
    // pas d'écran dans ce jeu : elles s'ouvrent dans l'appli (voir carte/parentheses.js).
    episodes: [
      {
        id: "p1",
        numero: "Étape 1",
        titre: "Le champ coupé en deux",
        resume: "Un champ, une clôture au milieu. Son aire se compte de deux façons : d'un seul coup, ou parcelle par parcelle. Écris les deux."
      },
      {
        id: "p2",
        numero: "Étape 2",
        titre: "Le moins devant la porte",
        resume: "Un signe moins attend devant la parenthèse. Quand la porte s'ouvre, que deviennent les signes de ceux qui étaient dedans ?"
      },
      {
        id: "p3",
        numero: "Étape 3",
        titre: "Les quatre parcelles",
        resume: "Deux clôtures se croisent : le champ a quatre parcelles. Chaque morceau de la largeur rencontre chaque morceau de la longueur."
      },
      {
        id: "p4",
        numero: "Étape 4",
        titre: "Le côté partagé",
        resume: "Deux parcelles collées par un côté de même longueur. Retrouve ce côté : il suffit à refermer le champ en un seul rectangle."
      },
      {
        id: "p5",
        numero: "Étape 5",
        titre: "Le carré qui grandit",
        resume: "Un carré dont le côté s'allonge. Il gagne deux bandes et un petit coin : compte-les une fois pour toutes."
      },
      {
        id: "p6",
        numero: "Étape 6",
        titre: "Le carré qui rétrécit",
        resume: "Le même carré, côté raccourci. On retire deux bandes, mais elles se chevauchent dans un coin : que faut-il rendre ?"
      },
      {
        id: "p7",
        numero: "Étape 7",
        titre: "Le coin découpé",
        resume: "Un grand carré, un petit carré découpé dans son coin. Ce qui reste se recolle en un seul rectangle : lequel ?"
      },
      {
        id: "p8",
        numero: "Étape 8",
        titre: "Les trois empreintes",
        resume: "Trois formes laissent trois traces différentes. Devant une expression développée, retrouve laquelle est passée par là."
      },
      {
        id: "p9",
        numero: "Étape 9",
        titre: "Les poupées russes",
        resume: "Une expression en cache une autre, qui en cache une autre. Ouvre-les dans le bon ordre, sans en casser une."
      },
      {
        id: "p10",
        numero: "Étape 10",
        titre: "Le zéro caché",
        resume: "Un produit vaut zéro. L'un des deux facteurs est donc coupable : interroge-les l'un après l'autre."
      },
      {
        id: "p11",
        numero: "Étape 11, en prime",
        titre: "Le fond de la vallée",
        resume: "Une courbe en forme de vallée. Réécris son expression pour lire, sans rien tracer, où se trouve son point le plus bas."
      }
    ],
  },
  {
    cle: "air",
    nom: "Le poids de l'air",
    // L'île de la pression (1er décembre 2026). Douze étapes, du verre retourné de l'école
    // primaire au souffle qui aspire du lycée. Elles se construisent une par une : la liste
    // de celles qui se jouent déjà est dans carte/chantiers.js.
    episodes: [
      {
        id: "air1",
        numero: "Étape 1",
        titre: "Le verre retourné",
        resume: "Un verre plein d'eau, une carte posée dessus. Retourne le tout : l'eau reste dans le verre. Cherche qui la retient, et avec quelle force."
      },
      {
        id: "air2",
        numero: "Étape 2",
        titre: "Le bidon qui se froisse",
        resume: "Un bidon de métal, un fond d'eau qui bout, un bouchon bien vissé. En refroidissant, le bidon s'écrase tout seul. Cherche ce qui l'écrase."
      },
      {
        id: "air3",
        numero: "Étape 3",
        titre: "Seize chevaux",
        resume: "Deux demi-boules de cuivre posées l'une contre l'autre, et seize chevaux pour les séparer. Aucune colle, aucun crochet : cherche ce qui les serre."
      },
      {
        id: "air4",
        numero: "Étape 4",
        titre: "Eurêka",
        resume: "Un caillou pendu à un peson indique 500 g. On le plonge tout entier dans un bocal plein d'eau à ras bord. Le peson va-t-il changer ? Pèse aussi l'eau qui déborde."
      },
      {
        id: "air5",
        numero: "Étape 5",
        titre: "Flotte ou coule",
        resume: "Au bord d'un étang, un tronc d'arbre de 200 kg et un caillou de 20 g. On met les deux à l'eau. Lequel reste à la surface ? Cherche ce qui décide."
      },
      {
        id: "air6",
        numero: "Étape 6",
        titre: "Le clou et la raquette",
        resume: "Un clou s'enfonce dans la planche, une raquette tient sur la neige. Compte la surface sur laquelle la force appuie."
      },
      {
        id: "air7",
        numero: "Étape 7",
        titre: "La colonne de dix mètres",
        resume: "Les pompes des fontainiers ne montent jamais l'eau plus haut qu'une dizaine de mètres. Remplace l'eau par un liquide bien plus lourd, et mesure la hauteur qui reste."
      },
      {
        id: "air8",
        numero: "Étape 8",
        titre: "Plus profond, plus fort",
        resume: "Un tonneau plein, un long tuyau très fin planté dessus. Quelques verres d'eau versés tout en haut suffiraient à le faire craquer. Qu'est-ce qui compte : la quantité d'eau, ou sa hauteur ?"
      },
      {
        id: "air9",
        numero: "Étape 9",
        titre: "Le fond qui tombe",
        resume: "Un tube ouvert, fermé en bas par un simple disque qui tient tout seul sous l'eau. Verse de l'eau dedans : à quel moment le fond tombe-t-il ?"
      },
      {
        id: "air10",
        numero: "Étape 10",
        titre: "La seringue bouchée",
        resume: "Bouche une seringue pleine d'air et pousse le piston. Plus l'air est serré, plus il résiste. Mesure, et cherche la règle."
      },
      {
        id: "air11",
        numero: "Étape 11",
        titre: "La montagne et le ballon",
        resume: "Le même instrument, lu au pied puis au sommet d'une montagne, ne dit pas la même chose. Monte avec lui, puis lâche un ballon et suis-le."
      },
      {
        id: "air12",
        numero: "Étape 12",
        titre: "Le souffle qui aspire",
        resume: "Souffle entre deux feuilles de papier : elles se rapprochent au lieu de s'écarter. Mesure ce que devient la poussée de l'air quand il file."
      }
    ],
  },
  // Les six îles de l'archipel « Les Nombres » (2 décembre 2026), toutes en construction :
  // leurs quarante-sept étapes sont écrites à part, dans lignes-des-nombres.js.
  ...LIGNES_DES_NOMBRES,
  // Les trois îles de l'archipel « Les Formes » (2 décembre 2026), toutes en construction :
  // leurs trente étapes sont écrites dans lignes-des-formes.js.
  ...LIGNES_DES_FORMES,
  // Les vingt-deux îles posées le 4 décembre 2026 : leurs 229 étapes sont rassemblées par
  // lignes-de-l-ocean.js, à partir du dossier iles/.
  ...LIGNES_DE_L_OCEAN,
];

// Tous les épisodes dans un seul dictionnaire, pour retrouver un épisode par son nom :
// EPISODE["ep4"].titre vaut « Les lunes de Jupiter ».
export const EPISODE = {};
for (const ligne of LIGNES) {
  for (const episode of ligne.episodes) {
    EPISODE[episode.id] = { ...episode, ligne: ligne.cle };
  }
}

/*
  Rend le début d'un résumé : ses premières phrases, tant qu'elles tiennent dans « limite »
  lettres. Sur un téléphone, la fiche de la carte n'a pas la place du résumé entier.
  La première phrase est toujours gardée, même si elle dépasse.
*/
export function accroche(resume, limite = 120) {
  // On coupe après un point, un point d'interrogation ou d'exclamation suivi d'un espace.
  const phrases = resume.split(/(?<=[.?!])\s+/);
  let garde = phrases[0];
  for (const phrase of phrases.slice(1)) {
    if (garde.length + 1 + phrase.length > limite) break;
    garde += " " + phrase;
  }
  return garde;
}
