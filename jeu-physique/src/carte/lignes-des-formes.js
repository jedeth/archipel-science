/*
  LES LIGNES DE L'ARCHIPEL « LES FORMES »
  =======================================
  Trois îles de l'océan des notions (src/ocean/), posées sur la carte du jeu le 2 décembre
  2026 : la géométrie à la règle et au compas, les périmètres, les aires et les volumes,
  les repères et les vecteurs. Trente étapes en tout. Une quatrième le 14 décembre 2026,
  « La maquette » : l'espace (patrons, perspective cavalière, repérage dans un pavé,
  sections, vues), six étapes.

  La quatrième île de l'archipel, « La mesure », est sur la carte depuis
  longtemps : sa ligne est dans episodes.js, avec les premières îles.

  Une étape se joue dès qu'elle a sa fiche du moule (FICHES_DU_COLLEGE ou FICHES_DU_LYCEE,
  dans src/episodes/moule/moule.js) ; les autres sont « en construction » (voir chantiers.js) :
  la carte les dessine en gris, et leur fiche le dit, sans bouton.

  D'OÙ VIENNENT LES TEXTES
    - id et titre : ceux de l'océan (src/ocean/catalogue.js). Le nom d'une étape est la
      clé de son île suivie de son rang : « compas3 ». Un test vérifie que les deux
      fichiers disent la même chose (src/ocean/ocean.test.js) ;
    - resume : écrit ici. Il pose la situation et la question, sans donner la réponse ni
      le nom de la notion. Chaque nombre cité a été recalculé (voir le test « les résumés
      des Formes tombent juste », dans carte.test.js).

  Ce fichier est lu par episodes.js, qui ajoute ces quatre lignes à la suite des autres.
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
        resume: "Un segment sur une feuille, une règle si usée qu'on n'y lit plus rien, et un compas. Peux-tu marquer son milieu, exactement, sans rien mesurer ? Deux coups de compas et un trait suffisent."
      },
      {
        id: "compas3",
        numero: "Étape 3",
        titre: "Le pliage",
        resume: "Une feuille rectangulaire, plus longue que large. Tu la plies d'un coin au coin opposé. Les deux moitiés vont-elles se recouvrir exactement ? Et quel pli marcherait ?"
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
        resume: "Trois baguettes : 3 cm, 4 cm et 8 cm. Essaie de fermer le triangle. Rien à faire ! Quelle baguette changer pour y arriver ? Trouve la règle qui dit d'avance si le triangle fermera."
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
      },
      {
        id: "compas12",
        numero: "Étape 12",
        titre: "L'ombre au pied du mur",
        resume: "Le soleil est à la verticale. Un poteau penché projette son ombre au sol. Où tombe exactement l'ombre de son sommet ? Cherche le point du sol le plus proche du sommet, puis montre que c'est le même. Quelle distance sépare alors le sommet du sol ?"
      },
      {
        // Ajoutée le 14 décembre 2026, au bout de l'île : une notion de 4e que la carte n'avait pas.
        id: "compas13",
        numero: "Étape 13",
        titre: "Le triangle au téléphone",
        resume: "Ton ami doit tracer exactement le même triangle que toi, mais il ne le voit pas : tu le lui dictes au téléphone. Longueurs, angles : combien de mesures faut-il lui donner, et lesquelles ?"
      },
      {
        // Les trois suivantes, la nuit du 14 décembre 2026 : trois notions de 5e que la carte n'avait pas.
        id: "compas14",
        numero: "Étape 14",
        titre: "Les baguettes croisées",
        resume: "Deux crayons de longueurs différentes, croisés en leur milieu, et un élastique tendu autour de leurs quatre bouts. Tourne l'un des crayons : la figure change. Mais qu'est-ce qui ne change jamais ?"
      },
      {
        id: "compas15",
        numero: "Étape 15",
        titre: "Le Z des parallèles",
        resume: "Une rue coupe deux avenues parallèles. Au premier carrefour, elle fait un angle de 65° avec l'avenue. Au second carrefour, sans rapporteur, que sais-tu des angles ? Lesquels sont égaux, et pourquoi ?"
      },
      {
        id: "compas16",
        numero: "Étape 16",
        titre: "Trois hauteurs, un point",
        resume: "Un triangle de carton a trois côtés : trois bases possibles pour calculer son aire, et trois hauteurs. Les trois calculs donnent-ils la même aire ? Et ces trois hauteurs, où se croisent-elles ?"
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
        resume: "Deux jardins. Le premier mesure 4 m sur 4 m, le second 7 m sur 1 m. Il faut la même longueur de clôture pour les deux. Faut-il aussi le même sac de graines de gazon ? Compte les carreaux."
      },
      {
        id: "plein2",
        numero: "Étape 2",
        titre: "Le triangle est un demi-rectangle",
        resume: "Une affiche de 6 carreaux sur 4. On y peint un triangle : sa base est tout le bas, sa pointe touche le bord du haut. Quelle part de l'affiche recouvre-t-il ? Et si la pointe glisse ?"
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
        resume: "Une pizza de 20 cm de large, coupée en 8 parts égales. Range les parts en file, une pointe en haut, la suivante pointe en bas. À quoi ressemble la file ? Et avec 16 parts plus fines ?"
      },
      {
        id: "plein5",
        numero: "Étape 5",
        titre: "Empiler les étages",
        resume: "Une boîte vide de 4 cubes de long, 3 de large et 2 de haut. Tu veux la remplir de petits cubes, sans laisser de vide. Combien en faut-il ? Cherche sans les compter un par un."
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
        resume: "Bataille navale : un bateau rouge et un bateau bleu sur le quadrillage. Ton adversaire tire : « D2 ! » Lequel est touché ? Et pourquoi faut-il une lettre et un nombre pour viser une case, pas un seul ?"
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
      },
      {
        id: "tresor11",
        numero: "Étape 11",
        titre: "La flèche étirée",
        resume: "Le vecteur (3 ; 2) emmène trois pas à l'est et deux au nord. Fais-le deux fois de suite : quel vecteur unique remplace ce double trajet ? Et une fois et demie ? Puis mesure la longueur de la flèche (3 ; 2) : un triangle caché dans le quadrillage te la donne."
      },
      {
        id: "tresor12",
        numero: "Étape 12",
        titre: "La droite en trois nombres",
        resume: "Tous les points du rail vérifient 2x − 3y + 3 = 0. Le point (3 ; 3) est-il sur le rail ? Et (6 ; 4) ? Trois nombres suffisent à décrire la droite, et deux d'entre eux cachent la direction du rail. Lesquels ?"
      },
      {
        // Ajoutée le 14 décembre 2026, au bout de l'île : un talon de seconde reçoit son étape.
        id: "tresor13",
        numero: "Étape 13",
        titre: "Le parallélogramme écrasé",
        resume: "Deux flèches partent du même point, u (3 ; 1) et v (5 ; 2), et tendent un parallélogramme. Quelle est son aire, en carreaux ? Et que devient-il quand v s'aligne sur u ? Un seul calcul, ad − bc, répond aux deux questions.",
      }
    ],
  },
  {
    // Ajoutée le 14 décembre 2026 : « Représenter l'espace », le thème du cycle 4 qui n'avait pas d'île
    // (repères annuels de la 5e, de la 4e et de la 3e, BOEN n° 22 du 29 mai 2019).
    cle: "maquette",
    nom: "La maquette",
    episodes: [
      {
        id: "maquette1",
        numero: "Étape 1",
        titre: "Le dé à plat",
        resume: "Découpe un dé en carton le long de quelques arêtes, sans rien détacher : il s'étale en six carrés. Les faces opposées d'un dé font toujours 7. Sur le carton déplié, où sont le 1 et le 6 ? Et six carrés collés au hasard se replient-ils toujours en cube ?"
      },
      {
        id: "maquette2",
        numero: "Étape 2",
        titre: "La boîte qui penche",
        resume: "Dessine une boîte à chaussures sur une feuille plate, comme tu la vois. La face de devant garde sa forme. Mais les arêtes qui s'enfoncent vers le fond, dans quel sens les tracer, et de quelle longueur ? Et celles que tu ne vois pas, les oublies-tu ?"
      },
      {
        id: "maquette3",
        numero: "Étape 3",
        titre: "La mouche dans la boîte",
        resume: "Une mouche s'est posée dans une boîte de 5 cm de long, 4 cm de large et 3 cm de haut. Deux nombres ne suffisent plus pour dire où elle est. Pars d'un coin : combien de nombres te faut-il, dans quel ordre, et lequel ne dépasse jamais 3 ?"
      },
      {
        id: "maquette4",
        numero: "Étape 4",
        titre: "Le cornet déplié",
        resume: "Un cornet de glace a une ouverture de 3 cm de rayon et un bord de 12 cm. Coupe-le le long d'un trait droit et déplie-le : quelle forme obtiens-tu, et quelle part d'un disque entier ? Et une pyramide à base carrée, combien de triangles autour du carré ?"
      },
      {
        id: "maquette5",
        numero: "Étape 5",
        titre: "Trancher le fromage",
        resume: "Un couteau tranche un pavé de fromage, une bûche ronde et une boule de mozzarella. Selon le solide et le sens du couteau, la face coupée change de forme. Lequel donne toujours un disque, quel que soit le coup ? Et peut-on tirer un triangle d'un cube ?"
      },
      {
        id: "maquette6",
        numero: "Étape 6",
        titre: "Vu du ciel",
        resume: "Un drone photographie un objet d'en haut : un rond. Ton ami, au sol, le voit de face : un triangle. Quel est cet objet ? Puis un autre : un rectangle de face, un rond d'en haut. Une seule vue suffit-elle pour reconnaître un solide à coup sûr ?"
      }
    ],
  },
];
