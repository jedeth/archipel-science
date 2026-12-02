/*
  LES LIGNES DE L'ARCHIPEL « LES FORMES »
  =======================================
  Trois îles de l'océan des notions (src/ocean/), posées sur la carte du jeu le 2 décembre
  2026 : la géométrie à la règle et au compas, les périmètres, les aires et les volumes,
  les repères et les vecteurs. Trente étapes en tout.

  La quatrième île de l'archipel, « La mesure », est sur la carte depuis
  longtemps : sa ligne est dans episodes.js, avec les premières îles.

  AUCUNE DE CES ÉTAPES N'EST ENCORE CODÉE. Elles sont toutes « en construction » (voir
  chantiers.js) : la carte les dessine en gris, et leur fiche le dit, sans bouton.

  D'OÙ VIENNENT LES TEXTES
    - id et titre : ceux de l'océan (src/ocean/catalogue.js). Le nom d'une étape est la
      clé de son île suivie de son rang : « compas3 ». Un test vérifie que les deux
      fichiers disent la même chose (src/ocean/ocean.test.js) ;
    - resume : écrit ici. Il pose la situation et la question, sans donner la réponse ni
      le nom de la notion. Chaque nombre cité a été recalculé (voir le test « les résumés
      des Formes tombent juste », dans carte.test.js).

  Ce fichier est lu par episodes.js, qui ajoute ces trois lignes à la suite des autres.
*/

export const LIGNES_DES_FORMES = [
  {
    cle: "compas",
    nom: "Règle et compas",
    episodes: [
      {
        id: "compas1",
        numero: "Étape 1",
        titre: "La fleur à six pétales",
        resume: "Trace un cercle. Sans changer l'écartement du compas, pique sur le cercle et reporte, encore et encore. Combien de fois avant de retomber sur le premier point ? Une fleur apparaît."
      },
      {
        id: "compas2",
        numero: "Étape 2",
        titre: "Le milieu sans mesurer",
        resume: "Deux villages, une route toute droite entre eux, et pas de règle graduée. Où planter le panneau, pile à mi-chemin ? Deux coups de compas et un trait suffisent. Cherche lesquels."
      },
      {
        id: "compas3",
        numero: "Étape 3",
        titre: "Le pliage",
        resume: "Une tache d'encre, une feuille pliée en deux, et voilà un papillon. Où se pose chaque point quand on referme la feuille ? Devine la figure entière avant de déplier."
      },
      {
        id: "compas4",
        numero: "Étape 4",
        titre: "Le coin partagé",
        resume: "Une pointe de tarte pour deux, et chacun surveille l'autre. Comment couper ce coin en deux coins tout à fait pareils, sans rapporteur ? Le compas sait le faire."
      },
      {
        id: "compas5",
        numero: "Étape 5",
        titre: "Les trois coins déchirés",
        resume: "Découpe un triangle, n'importe lequel. Déchire ses trois coins et pose-les pointe contre pointe. Que dessinent-ils ensemble ? Recommence avec un triangle très pointu, puis un très plat."
      },
      {
        id: "compas6",
        numero: "Étape 6",
        titre: "Trois baguettes",
        resume: "Trois baguettes : 3 cm, 4 cm et 9 cm. Essaie de fermer le triangle. Rien à faire ! Quelle baguette changer pour y arriver ? Trouve la règle qui dit d'avance si le triangle fermera."
      },
      {
        id: "compas7",
        numero: "Étape 7",
        titre: "Demi-tour",
        resume: "Fais faire un demi-tour à une carte à jouer, autour de son centre. Le roi de cœur n'a pas changé ! Quelles lettres de l'alphabet résistent aussi au demi-tour ? Cherche le point autour duquel tout tourne."
      },
      {
        id: "compas8",
        numero: "Étape 8",
        titre: "Glisser, tourner",
        resume: "Une frise le long d'un mur, un manège qui tourne. Un motif glisse sans se pencher, un autre pivote autour d'un point. Déplace la figure pour la poser pile sur sa jumelle : quel geste faut-il ?"
      },
      {
        id: "compas9",
        numero: "Étape 9",
        titre: "Le sol sans trou",
        resume: "Tu carrelles une salle avec un seul modèle de carreau, sans trou ni chevauchement. Avec des carrés, c'est facile. Avec des triangles ? Des hexagones ? Et avec des pentagones réguliers ? Essaie."
      },
      {
        id: "compas10",
        numero: "Étape 10",
        titre: "Le cercle voit tout",
        resume: "Plante deux piquets et tends un fil entre eux : c'est le diamètre d'un cercle. Promène-toi sur ce cercle en regardant les deux piquets. Sous quel angle les vois-tu ? Change de place, et regarde encore."
      },
      {
        id: "compas11",
        numero: "Étape 11",
        titre: "La photocopieuse",
        resume: "La photocopieuse agrandit ton dessin à 200 %. Toutes les longueurs doublent. Et les angles, que deviennent-ils ? Mesure avant, mesure après, puis cherche ce que l'agrandissement garde et ce qu'il change."
      }
    ],
  },
  {
    cle: "plein",
    nom: "Le plein et le creux",
    episodes: [
      {
        id: "plein1",
        numero: "Étape 1",
        titre: "La clôture et le gazon",
        resume: "Deux jardins. Le premier mesure 6 m sur 6 m, le second 10 m sur 2 m. Il faut la même longueur de clôture pour les deux. Faut-il aussi le même sac de graines de gazon ? Compte les carreaux."
      },
      {
        id: "plein2",
        numero: "Étape 2",
        titre: "Le triangle est un demi-rectangle",
        resume: "Un rectangle de carton, un coup de ciseaux d'un coin à l'autre : deux triangles. Quelle place prend chacun ? Et si le triangle penche, peut-on encore le ranger dans un rectangle ? Découpe et recolle."
      },
      {
        id: "plein3",
        numero: "Étape 3",
        titre: "Le tour de la roue",
        resume: "Fais rouler une roue d'un tour complet le long d'une règle. Combien de fois son diamètre a-t-elle parcouru ? Essaie avec une petite roue, puis avec une grande. Un nombre têtu revient chaque fois."
      },
      {
        id: "plein4",
        numero: "Étape 4",
        titre: "La pizza en bandes",
        resume: "Découpe une pizza en anneaux, du bord jusqu'au centre, et déroule chaque anneau en une bande droite. Empile les bandes, de la plus longue à la plus courte. Quelle figure obtiens-tu ? Sa surface est celle de la pizza."
      },
      {
        id: "plein5",
        numero: "Étape 5",
        titre: "Empiler les étages",
        resume: "Un étage de 4 cubes sur 3, et 5 étages. Combien de cubes dans l'immeuble ? Et si l'étage est un triangle, ou un disque ? Empile, et cherche ce qui ne change pas dans le calcul."
      },
      {
        id: "plein6",
        numero: "Étape 6",
        titre: "Changer de bouteille",
        resume: "Un cube creux de 10 cm de côté, et une bouteille d'un litre. Verse la bouteille dans le cube. Déborde-t-il ? Et combien de ces cubes faut-il pour remplir un bac d'un mètre de côté ?"
      },
      {
        id: "plein7",
        numero: "Étape 7",
        titre: "Trois pour remplir",
        resume: "Un cornet et un verre droit, de même ouverture et de même hauteur. Remplis le cornet de sable et verse-le dans le verre. Combien de cornets pour le remplir à ras bord ? Parie, puis verse."
      },
      {
        id: "plein8",
        numero: "Étape 8",
        titre: "La boule dans la boîte",
        resume: "Une boule entre tout juste dans une boîte ronde, aussi haute que large. Quelle part de la boîte occupe-t-elle ? Remplis le vide avec de l'eau, et compare. Archimède en était si fier qu'il voulut ce dessin sur sa tombe."
      },
      {
        id: "plein9",
        numero: "Étape 9",
        titre: "Le géant ne tient pas debout",
        resume: "Un géant deux fois plus grand que toi, deux fois plus large, deux fois plus épais. Combien de fois plus lourd ? Et ses os, combien de fois plus solides ? Compte avec des cubes : le géant a un problème."
      }
    ],
  },
  {
    cle: "tresor",
    nom: "La carte au trésor",
    episodes: [
      {
        id: "tresor1",
        numero: "Étape 1",
        titre: "Touché, coulé",
        resume: "Un navire se cache sur le quadrillage. « B 4 ? » Dans l'eau. Pourquoi faut-il deux renseignements pour viser une case, et pas un seul ? Cache ton trésor, puis donne son adresse sans te tromper d'ordre."
      },
      {
        id: "tresor2",
        numero: "Étape 2",
        titre: "Trois pas à l'est, deux au nord",
        resume: "Le parchemin dit : trois pas à l'est, deux au nord. D'où que tu partes, le geste est le même. Pars du palmier, puis du rocher. Arrives-tu au même endroit ? Qu'est-ce qui reste pareil ?"
      },
      {
        id: "tresor3",
        numero: "Étape 3",
        titre: "Le tour du monde",
        resume: "Sur un globe, le quadrillage ne tient plus à plat. Comment dire où se trouve un bateau, seul au milieu de l'océan ? Il faut encore deux nombres, mais ce sont des angles. Cherche d'où on les mesure."
      },
      {
        id: "tresor4",
        numero: "Étape 4",
        titre: "Bout à bout",
        resume: "Trois pas à l'est et deux au nord, puis un pas à l'est et quatre au nord. Un pirate pressé veut y aller d'un seul trait. Quel déplacement unique remplace les deux ? Et si on les fait dans l'autre ordre ?"
      },
      {
        id: "tresor5",
        numero: "Étape 5",
        titre: "Le milieu du pont",
        resume: "Un pont relie la case (2 ; 1) à la case (8 ; 9). Où planter le pilier du milieu ? Et quelle longueur de corde faut-il pour le traverser ? Le quadrillage cache un triangle qui te le dira."
      },
      {
        id: "tresor6",
        numero: "Étape 6",
        titre: "La pente du toit",
        resume: "Un toit monte de 2 carreaux chaque fois qu'on avance de 3. Il part de la hauteur 1. Le point (6 ; 5) est-il sur le toit ? Et le point (9 ; 8) ? Trouve la règle qui trie tous les points d'un coup."
      },
      {
        id: "tresor7",
        numero: "Étape 7",
        titre: "Les rails",
        resume: "Un rail avance de 2 et monte de 3 à chaque traverse. Son voisin avance de 6 et monte de 9. Ces deux rails se croiseront-ils un jour ? Trouve un calcul qui le dit sans rien dessiner."
      },
      {
        id: "tresor8",
        numero: "Étape 8",
        titre: "L'équerre invisible",
        resume: "Un mur part dans la direction (4 ; 3), l'autre dans la direction (−3 ; 4). Sont-ils d'équerre ? Tu n'as ni équerre ni rapporteur, seulement ces quatre nombres. Un seul calcul suffit : cherche-le."
      },
      {
        id: "tresor9",
        numero: "Étape 9",
        titre: "Le rond sur la carte",
        resume: "Le trésor est à 5 pas du puits, dit le parchemin. Le puits est à l'origine du quadrillage. La case (3 ; 4) est-elle une bonne cachette ? Et la case (4 ; 4) ? Trouve la règle que suivent toutes les bonnes cases."
      },
      {
        id: "tresor10",
        numero: "Étape 10",
        titre: "Un étage de plus",
        resume: "Le trésor n'est pas enterré : il est dans une tour, au troisième étage. Deux nombres ne suffisent plus. Combien en faut-il ? Et deux couloirs qui ne se croisent jamais sont-ils forcément parallèles ?"
      }
    ],
  },
];
