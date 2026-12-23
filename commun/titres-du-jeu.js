/*
  LES TITRES DU JEU DE SCIENCES
  =============================
  FICHIER ÉCRIT PAR UN OUTIL : ne pas le corriger à la main.

  Il donne le titre de chaque étape du jeu et le nom de chaque carte du Chimiodex. La page
  du parent, dans l'appli de la famille, s'en sert pour écrire « Le verre retourné » là où
  le journal de l'enfant dit « air1 ». La partie « seance » donne, pour chaque compétence de
  « Ma séance », son nom, ses façons de répondre et le libellé de chacune de ses erreurs.
  La partie « revisables » donne les étapes qui ont une carte de l'océan : celles-là se révisent.
  La partie « parentheses » donne les compétences de l'île des parenthèses : une carte par compétence validée.

  Pour le refaire après avoir ajouté une étape, changé un titre ou un libellé, depuis jeu-physique :

      npm run titres

  Un test du jeu (src/lib/titres.test.js) échoue tant que ce fichier n'est pas à jour.
*/
export const TITRES_DU_JEU = {
  "etapes": {
    "ep1": "Le message codé",
    "ep2": "Le lustre de Pise",
    "ep3a": "Le jeu de masses",
    "ep3b": "Peser un astronaute",
    "ep4": "Les lunes de Jupiter",
    "ep5a": "Les deux jauges",
    "ep5b": "Le lanceur de billes",
    "ep6a": "L'horloge qui retarde",
    "ep6b": "Le clou de Galilée",
    "ep7a": "La liaison-ressort",
    "ep7b": "L'hydrogène lourd",
    "c1": "Des bulles dans l'eau",
    "c2": "Deux gaz qui font de l'eau",
    "c3": "La buée sous la casserole",
    "c4": "L'enquête de l'eau",
    "m1": "Le carré de la diagonale",
    "m2": "L'ombre de la pyramide",
    "m3": "La figure qui prouve",
    "m4": "Le cône coupé",
    "m5": "La table des cordes",
    "m6": "La machine à prévoir",
    "v1": "Deux horloges qui s'accordent",
    "v2": "La file de ressorts",
    "v3": "La note de la corde",
    "v4": "Le son a besoin d'air",
    "v5": "Deux ondes au même endroit",
    "v6": "La lumière fait des franges",
    "x1": "Les jumeaux",
    "x2": "La braqueuse",
    "x3": "Le colosse",
    "x4": "Le parrain",
    "x5": "Le coup double",
    "x6": "Le décollage",
    "x7": "Le double pacte",
    "x8": "La gazinière",
    "x9": "Le démontage",
    "x10": "Mission Mars",
    "x11": "Le traître",
    "x12": "Le carburant de course",
    "x13": "Le triple verrou",
    "x14": "L'alliance",
    "x15": "Le gros coup",
    "x16": "Nourrir le monde",
    "x17": "Le carburant liquide",
    "x18": "La légendaire",
    "p1": "Le champ coupé en deux",
    "p2": "Le moins devant la porte",
    "p3": "Les quatre parcelles",
    "p4": "Le côté partagé",
    "p5": "Le carré qui grandit",
    "p6": "Le carré qui rétrécit",
    "p7": "Le coin découpé",
    "p8": "Les trois empreintes",
    "p9": "Les poupées russes",
    "p10": "Le zéro caché",
    "p11": "Le fond de la vallée",
    "air1": "Le verre retourné",
    "air2": "Le bidon qui se froisse",
    "air3": "Seize chevaux",
    "air4": "Eurêka",
    "air5": "Flotte ou coule",
    "air6": "Le clou et la raquette",
    "air7": "La colonne de dix mètres",
    "air8": "Plus profond, plus fort",
    "air9": "Le fond qui tombe",
    "air10": "La seringue bouchée",
    "air11": "La montagne et le ballon",
    "air12": "Le souffle qui aspire",
    "parts1": "La dernière part",
    "parts2": "Deux pizzas, la même faim",
    "parts3": "Le plus gros morceau",
    "parts4": "Entre zéro et un",
    "parts5": "Trois quarts de la classe",
    "parts6": "Les restes du frigo",
    "parts7": "La moitié du tiers",
    "parts8": "Combien de verres dans la bouteille ?",
    "parts9": "Dix parts, cent parts",
    "parts10": "Sept tiers",
    "zero1": "Le parking du sous-sol",
    "zero2": "Plus froid que froid",
    "zero3": "L'ascenseur",
    "zero4": "La bataille navale",
    "zero5": "Rendre une dette",
    "zero6": "Le miroir du zéro",
    "zero7": "Moins par moins",
    "zero8": "Entre deux crochets",
    "zero9": "La distance, sans le signe",
    "recette1": "Des crêpes pour douze",
    "recette2": "Le nombre caché",
    "recette3": "La carte au 1/25 000",
    "recette4": "La quatrième case",
    "recette5": "Vingt pour cent de plus",
    "recette6": "Les soldes qui mentent",
    "recette7": "Le lièvre et le chronomètre",
    "recette8": "La droite qui passe par zéro",
    "recette9": "Le chemin du retour",
    "briques1": "Les tablettes de chocolat",
    "briques2": "Les nombres têtus",
    "briques3": "La passoire",
    "briques4": "Coup d'œil",
    "briques5": "Casser jusqu'au bout",
    "briques6": "Le plus grand carreau",
    "briques7": "Les deux phares",
    "briques8": "Jamais deux sans trois",
    "briques9": "Deux cents minutes",
    "geants1": "L'échiquier du roi",
    "geants2": "Le petit chiffre en l'air",
    "geants3": "Compter les zéros",
    "geants4": "Le voyage du zoom",
    "geants5": "Les minuscules",
    "geants6": "Empiler les exposants",
    "geants7": "Le nombre en valise",
    "geants8": "À la louche",
    "geants9": "Du nano au giga",
    "geants10": "Les chiffres qui comptent",
    "geants11": "Huit milliards",
    "racine1": "La corde à treize nœuds",
    "racine2": "Le chemin à l'envers",
    "racine3": "Le carré penché",
    "racine4": "Entre 1,4 et 1,5",
    "racine5": "Le nombre qui ne finit pas",
    "racine6": "Sortir du carré",
    "racine7": "Le piège de l'addition",
    "racine8": "L'escargot",
    "racine9": "Un tiers n'a pas de virgule",
    "compas1": "La fleur à six pétales",
    "compas2": "Le milieu sans mesurer",
    "compas3": "Le pliage",
    "compas4": "Le coin partagé",
    "compas5": "Les trois coins déchirés",
    "compas6": "Trois baguettes",
    "compas7": "Demi-tour",
    "compas8": "Glisser, tourner",
    "compas9": "Le sol sans trou",
    "compas10": "Le cercle voit tout",
    "compas11": "La photocopieuse",
    "compas12": "L'ombre au pied du mur",
    "compas13": "Le triangle au téléphone",
    "compas14": "Les baguettes croisées",
    "compas15": "Le Z des parallèles",
    "compas16": "Trois hauteurs, un point",
    "plein1": "La clôture et le gazon",
    "plein2": "Le triangle est un demi-rectangle",
    "plein3": "Le tour de la roue",
    "plein4": "La pizza en bandes",
    "plein5": "Empiler les étages",
    "plein6": "Changer de bouteille",
    "plein7": "Trois pour remplir",
    "plein8": "La boule dans la boîte",
    "plein9": "Le géant ne tient pas debout",
    "tresor1": "Touché, coulé",
    "tresor2": "Trois pas à l'est, deux au nord",
    "tresor3": "Le tour du monde",
    "tresor4": "Bout à bout",
    "tresor5": "Le milieu du pont",
    "tresor6": "La pente du toit",
    "tresor7": "Les rails",
    "tresor8": "L'équerre invisible",
    "tresor9": "Le rond sur la carte",
    "tresor10": "Un étage de plus",
    "tresor11": "La flèche étirée",
    "tresor12": "La droite en trois nombres",
    "tresor13": "Le parallélogramme écrasé",
    "maquette1": "Le dé à plat",
    "maquette2": "La boîte qui penche",
    "maquette3": "La mouche dans la boîte",
    "maquette4": "Le cornet déplié",
    "maquette5": "Trancher le fromage",
    "maquette6": "Vu du ciel",
    "balance1": "Le sac mystère",
    "balance2": "La même chose des deux côtés",
    "balance3": "Des sacs sur les deux plateaux",
    "balance4": "L'énigme en phrases",
    "balance5": "La balance penchée",
    "balance6": "Deux inconnues, deux indices",
    "balance7": "Deux droites se croisent",
    "balance8": "Deux solutions, une ou zéro",
    "balance9": "La somme et le produit",
    "balance10": "Changer de vedette",
    "balance11": "Le sens qui se retourne",
    "balance12": "Quel que soit le sac",
    "robot1": "La tartine",
    "robot2": "Encore, encore, encore",
    "robot3": "Si le mur, alors tourne",
    "robot4": "La boîte à étiquette",
    "robot5": "Devine mon nombre",
    "robot6": "Ranger les cartes",
    "robot7": "Zéro et un",
    "robot8": "Si… alors…",
    "robot9": "Les dominos",
    "robot10": "La recette nommée",
    "robot11": "Dedans ou dehors",
    "robot12": "Pour tous, ou pour un seul",
    "robot13": "Un cas, puis l'autre",
    "des1": "Possible, probable, certain",
    "des2": "Le dé honnête",
    "des3": "Mille lancers",
    "des4": "Le sept gagne",
    "des5": "L'arbre des possibles",
    "des6": "La pièce sans mémoire",
    "des7": "Les trois portes",
    "des8": "Les poignées de main",
    "des9": "La planche à clous",
    "des10": "Le jeu qui rapporte",
    "des11": "Ou bien, et aussi",
    "des12": "Gagner, c'est ne pas perdre",
    "sondage1": "Le sondage de la cantine",
    "sondage2": "Le partage équitable",
    "sondage3": "Celui du milieu",
    "sondage4": "Le milliardaire entre dans le café",
    "sondage5": "Le graphique menteur",
    "sondage6": "Serrés ou éparpillés",
    "sondage7": "Les deux courbes qui montent",
    "sondage8": "Mille personnes pour un pays",
    "sondage9": "Cent pièces, cent résultats",
    "sondage10": "Les notes qui pèsent plus",
    "sondage11": "Des classes de même largeur",
    "escaliers1": "La suite logique",
    "escaliers2": "Toujours la même marche",
    "escaliers3": "L'écolier qui additionnait vite",
    "escaliers4": "Le nénuphar",
    "escaliers5": "Les lapins",
    "escaliers6": "Toujours le même zoom",
    "escaliers7": "La balle qui rebondit",
    "escaliers8": "La tortue imbattable",
    "escaliers9": "La recette du suivant",
    "pente1": "Le compteur de vitesse",
    "pente2": "Le zoom qui redresse",
    "pente3": "Le nombre de la pente",
    "pente4": "La courbe des pentes",
    "pente5": "Monter, descendre",
    "pente6": "La plus grande boîte",
    "pente7": "Les règles du jeu",
    "pente8": "La courbe qui se penche",
    "pente9": "Les bandes sous la courbe",
    "pente10": "Le chemin à rebours",
    "pente11": "La distance sous le compteur",
    "boule1": "La rumeur",
    "boule2": "Les intérêts des intérêts",
    "boule3": "Le temps qui double",
    "boule4": "La moitié, toujours la moitié",
    "boule5": "La courbe qui est sa propre pente",
    "boule6": "Le nombre 2,718…",
    "boule7": "Compter les zéros, version luxe",
    "boule8": "La règle qui multiplie en additionnant",
    "boule9": "Les échelles tassées",
    "boule10": "La tasse qui refroidit",
    "roue1": "La nacelle",
    "roue2": "Le tour en rayons",
    "roue3": "Le cercle de rayon un",
    "roue4": "Les angles qu'on connaît par cœur",
    "roue5": "Toujours un",
    "roue6": "La vague qui revient",
    "roue7": "Plus haut, plus vite, plus tôt",
    "roue8": "La pente de la vague",
    "roue9": "Le nombre qui fait tourner",
    "boite1": "La machine à nombres",
    "boite2": "Le portrait de la machine",
    "boite3": "Là où les courbes se croisent",
    "boite4": "Ça monte, ça descend",
    "boite5": "La parabole et l'hyperbole",
    "boite6": "Le cube et la racine",
    "boite7": "La courbe dans le miroir",
    "boite8": "Le tableau des signes",
    "boite9": "La courbe qui raconte",
    "chute1": "Qui bouge, au juste ?",
    "chute2": "Image par image",
    "chute3": "Le marteau et la plume",
    "chute4": "Un, trois, cinq, sept",
    "chute5": "La pente qui ralentit le temps",
    "chute6": "De plus en plus vite",
    "chute7": "Le boulet et le mât",
    "chute8": "La courbe du jet d'eau",
    "chute9": "Le singe et le chasseur",
    "chute10": "Le saut depuis l'espace",
    "chute11": "La flèche de la vitesse",
    "chute12": "Dix lâchers, dix temps",
    "pousser1": "La patinoire",
    "pousser2": "Les flèches",
    "pousser3": "Poids n'est pas masse",
    "pousser4": "Plus lourd, plus dur à lancer",
    "pousser5": "Le skate et le mur",
    "pousser6": "Ça frotte",
    "pousser7": "Soulever le monde",
    "pousser8": "La corde et les poulies",
    "pousser9": "Le carambolage",
    "pousser10": "La petite balle qui s'envole",
    "pousser11": "L'anneau ou le disque ?",
    "pousser12": "Sans toucher",
    "ciel1": "L'ombre du bâton",
    "ciel2": "Le croissant",
    "ciel3": "La Terre penchée",
    "ciel4": "Le petit pois et le ballon",
    "ciel5": "Le canon sur la montagne",
    "ciel6": "La pomme et la Lune",
    "ciel7": "La mer qui monte",
    "ciel8": "Les lunes en retard",
    "ciel9": "Les ovales",
    "ciel10": "Le carré et le cube",
    "ciel11": "Peser la Terre",
    "ciel12": "Une année de chemin",
    "ciel13": "L'ombre de la Lune",
    "ciel14": "Un tour, un jour",
    "chaud1": "Tiède, c'est combien ?",
    "chaud2": "Le rail trop long",
    "chaud3": "L'eau qui refuse de chauffer",
    "chaud4": "Le mélange",
    "chaud5": "La cuillère brûlante",
    "chaud6": "Le sable et la mer",
    "chaud7": "Les grains qui gigotent",
    "chaud8": "Le froid a un fond",
    "chaud9": "Le fouet qui chauffe l'eau",
    "chaud10": "Le ballon dans le congélateur",
    "chaud11": "Rien ne se perd, tout s'éparpille",
    "chaud12": "La couverture de la Terre",
    "chaud13": "Le prix du glaçon",
    "chaud14": "Le téléphone qui chauffe",
    "chaud15": "Les gaz qui tiennent chaud",
    "chaud16": "Ce qui ne s'épuise pas",
    "circuit1": "La boucle",
    "circuit2": "Ça passe ou ça ne passe pas",
    "circuit3": "La guirlande de Noël",
    "circuit4": "Le débit",
    "circuit5": "La hauteur de chute",
    "circuit6": "Le frein",
    "circuit7": "La facture",
    "circuit8": "Le fil qui chauffe",
    "circuit9": "Le citron",
    "circuit10": "Le réservoir qui se vide",
    "circuit11": "Le capteur",
    "circuit12": "Ce qui entre ressort",
    "circuit13": "La carte d'identité du dipôle",
    "circuit14": "La courbe qui donne la température",
    "aimant1": "Le ballon et les cheveux",
    "aimant2": "Le dessin de la limaille",
    "aimant3": "L'aimant cassé",
    "aimant4": "La Terre est un aimant",
    "aimant5": "Le clou qui attrape",
    "aimant6": "L'aiguille qui sursaute",
    "aimant7": "Ça tourne",
    "aimant8": "Bouger pour allumer",
    "aimant9": "Monter et descendre la tension",
    "aimant10": "L'étincelle à distance",
    "charges1": "Les lignes invisibles",
    "charges2": "La force entre deux charges",
    "charges3": "La particule dans le couloir",
    "rayon1": "Le théâtre d'ombres",
    "rayon2": "Le billard",
    "rayon3": "La paille cassée",
    "rayon4": "Sept couleurs dans le blanc",
    "rayon5": "Rouge plus vert",
    "rayon6": "Le verre qui rassemble",
    "rayon7": "L'image à l'envers",
    "rayon8": "Huit minutes de retard",
    "rayon9": "La loi du verre",
    "rayon10": "Le rayon prisonnier",
    "rayon11": "Le code-barres des étoiles",
    "rayon12": "La sirène qui passe",
    "rayon13": "La lunette",
    "rayon14": "L'œil, un appareil photo",
    "rayon15": "Voir dans le noir",
    "tambour1": "Le riz qui saute",
    "tambour2": "Le tic-tac",
    "tambour3": "Le coup de pistolet",
    "tambour4": "Le mur du bruit",
    "tambour5": "La même note, deux voix",
    "tambour6": "L'écho de la falaise",
    "tambour7": "Ce que l'oreille n'entend pas",
    "tambour8": "Trois courts, trois longs",
    "tri1": "Solide, liquide, gaz",
    "tri2": "Le glaçon ne pèse pas moins",
    "tri3": "Où est passé le sucre ?",
    "tri4": "Le café et le filtre",
    "tri5": "L'encre qui grimpe",
    "tri6": "Le verre à étages",
    "tri7": "Faire bouillir pour trier",
    "tri8": "Trop, c'est trop",
    "tri9": "Sirop léger, sirop corsé",
    "tri10": "La balance du percepteur",
    "tri11": "L'air n'est pas un seul gaz",
    "tri12": "Démasquer un gaz",
    "tri13": "Allonger le sirop",
    "tri14": "Pur ou mélangé ?",
    "tri15": "Ce que l'aimant attrape",
    "tableau1": "Presque rien dedans",
    "tableau2": "Le numéro de la maison",
    "tableau3": "La réussite du chimiste",
    "tableau4": "Les cases vides",
    "tableau5": "Les cousins",
    "tableau6": "La flamme qui signe",
    "tableau7": "Les pelures de l'oignon",
    "tableau8": "Huit, le nombre du bonheur",
    "tableau9": "Le sel de table",
    "tableau10": "Les faux jumeaux",
    "tableau11": "Qui tire le plus fort ?",
    "coeur1": "La plaque dans le tiroir",
    "coeur2": "Mille dés",
    "coeur3": "Poussières d'étoiles",
    "coeur4": "Le noyau trop gros",
    "coeur5": "Trois façons de partir",
    "coeur6": "L'âge du mammouth",
    "coeur7": "Le compteur qui crépite",
    "coeur8": "La masse qui manque",
    "coeur9": "Casser les gros",
    "coeur10": "Coller les petits",
    "douzaine1": "Compter en pesant",
    "douzaine2": "Le paquet géant",
    "douzaine3": "Le poids du paquet",
    "douzaine4": "Paquets par litre",
    "douzaine5": "La recette exacte",
    "douzaine6": "Le pain qui manque",
    "douzaine7": "Le carnet de bord",
    "douzaine8": "La goutte de trop",
    "douzaine9": "La couleur qui dose",
    "douzaine10": "Le volume du paquet",
    "chou1": "La potion qui change de couleur",
    "chou2": "Le citron et le savon",
    "chou3": "L'échelle de 0 à 14",
    "chou4": "Diluer ne suffit pas",
    "chou5": "Le duel",
    "chou6": "L'acide qui ronge",
    "chou7": "Dix fois plus à chaque marche",
    "chou8": "Le couple",
    "chou9": "Le vinaigre résiste",
    "chou10": "Le saut",
    "chou11": "Le sang ne change pas d'avis",
    "chou12": "Les losanges rouges",
    "chou13": "Le compte des ions",
    "rouille1": "Le clou qui rougit",
    "rouille2": "Le classement des métaux",
    "rouille3": "Deux métaux dans un citron",
    "rouille4": "Le vélo oublié",
    "rouille5": "Le feu",
    "rouille6": "Le voleur d'électrons",
    "rouille7": "Les demi-équations",
    "rouille8": "Le pont",
    "rouille9": "À l'envers",
    "rouille10": "La pile qui ne s'use que si…",
    "carbone1": "Quatre bras",
    "carbone2": "Un, deux, trois, quatre",
    "carbone3": "Les mêmes pièces, un autre meuble",
    "carbone4": "L'écriture rapide",
    "carbone5": "Le petit bout qui change tout",
    "carbone6": "L'odeur de banane",
    "carbone7": "Le savon",
    "carbone8": "Le collier de perles",
    "carbone9": "La colonne à trier",
    "carbone10": "Ce qui reste dans le ballon",
    "carbone11": "La main gauche",
    "carbone12": "Des points et des traits",
    "vite1": "La course des comprimés",
    "vite2": "Chaud ou froid dans la main",
    "vite3": "Le chrono de la réaction",
    "vite4": "La moitié du chemin",
    "vite5": "Le coup de pouce",
    "vite6": "Le col à franchir",
    "vite7": "Le carburant",
    "vite8": "Le match nul",
    "vite9": "Dans quel sens ?",
    "vite10": "Forcer la main",
    "paquet1": "Deux boîtes et un fil",
    "paquet2": "L'adresse sur l'enveloppe",
    "paquet3": "La lettre en morceaux",
    "paquet4": "Le facteur de chaque carrefour",
    "paquet5": "L'annuaire",
    "paquet6": "L'accusé de réception",
    "paquet7": "Le guichet",
    "paquet8": "Les étages",
    "paquet9": "La box de la maison",
    "paquet10": "Les câbles sous la mer",
    "cadenas1": "Le message secret",
    "cadenas2": "Casser le code",
    "cadenas3": "Le mot de passe",
    "cadenas4": "Le faux message",
    "cadenas5": "Trois copies",
    "cadenas6": "L'empreinte",
    "cadenas7": "La même clé pour deux",
    "cadenas8": "Le cadenas qu'on distribue ouvert",
    "cadenas9": "Le petit cadenas du navigateur",
    "cadenas10": "Le cadenas en nombres",
    "machine1": "Ouvert, fermé",
    "machine2": "Compter avec deux doigts",
    "machine3": "Tout est nombre",
    "machine4": "Les portes",
    "machine5": "Additionner avec des portes",
    "machine6": "Se souvenir",
    "machine7": "Le chef d'orchestre",
    "machine8": "La langue de la machine",
    "machine9": "Le maître d'hôtel",
    "machine10": "Le grain de sable",
    "serveur1": "L'ordinateur sans écran",
    "serveur2": "La commande et le plat",
    "serveur3": "Les numéros qui répondent",
    "serveur4": "Parler à la machine",
    "serveur5": "Le portier",
    "serveur6": "Les boîtes",
    "serveur7": "La cuisine d'essai",
    "serveur8": "La mise à la carte",
    "serveur9": "Le tableau de bord",
    "serveur10": "Le plan B",
    "site1": "La page est un texte",
    "site2": "Le lien",
    "site3": "L'habillage",
    "site4": "Ce qui bouge",
    "site5": "La page qui s'adapte",
    "site6": "Le formulaire",
    "site7": "La vitrine et l'arrière-boutique",
    "site8": "Le guichet des données",
    "site9": "Se souvenir de toi",
    "site10": "Pour tout le monde",
    "donnees1": "Le tableau",
    "donnees2": "Le numéro unique",
    "donnees3": "Ne rien écrire deux fois",
    "donnees4": "Poser une question",
    "donnees5": "Croiser deux tableaux",
    "donnees6": "Compter et grouper",
    "donnees7": "Sauver et restaurer",
    "donnees8": "Tout ou rien",
    "donnees9": "Trouver vite",
    "donnees10": "Le plan du classeur",
    "crm1": "Le carnet d'adresses",
    "crm2": "Qui a dit quoi",
    "crm3": "Du curieux au client",
    "crm4": "L'entonnoir",
    "crm5": "La relance",
    "crm6": "Ranger en familles",
    "crm7": "Le service après",
    "crm8": "Le tableau de bord",
    "crm9": "Les données des gens",
    "crm10": "Brancher les outils",
    "erp1": "Le chemin d'une commande",
    "erp2": "Le stock",
    "erp3": "Acheter",
    "erp4": "La recette et son coût",
    "erp5": "Vendre",
    "erp6": "Les deux colonnes",
    "erp7": "Un seul classeur pour tous",
    "erp8": "Qui a le droit",
    "erp9": "Les chiffres du mois",
    "erp10": "Changer d'outil",
    "python1": "La recette",
    "python2": "La boîte à étiquette",
    "python3": "Si… sinon",
    "python4": "Recommencer",
    "python5": "La recette qu'on nomme",
    "python6": "Le message d'erreur est un ami",
    "python7": "La liste",
    "python8": "Le carnet à onglets",
    "python9": "Les briques des autres",
    "python10": "Essayer avant de croire",
    "python11": "Relire le code d'une IA",
    "python12": "Le dé dans la machine",
    "chemin1": "Chercher dans le désordre",
    "chemin2": "Couper en deux",
    "chemin3": "Trier des cartes",
    "chemin4": "Trier plus vite",
    "chemin5": "Compter les pas",
    "chemin6": "La fonction qui s'appelle elle-même",
    "chemin7": "La carte en points et en traits",
    "chemin8": "Explorer le labyrinthe",
    "chemin9": "Le plus court chemin",
    "chemin10": "Le voyageur de commerce",
    "mbot1": "Avancer, tourner",
    "mbot2": "Un carré, puis une étoile",
    "mbot3": "Voir l'obstacle",
    "mbot4": "Suivre la ligne",
    "mbot5": "Le robot ment un peu",
    "mbot6": "Savoir où l'on est",
    "mbot7": "Corriger en roulant",
    "mbot8": "Le robot qui parle",
    "mbot9": "Deux robots",
    "mbot10": "Le robot qui reconnaît",
    "ia1": "Apprendre par l'exemple",
    "ia2": "Le plus proche voisin",
    "ia3": "Elle se trompe avec aplomb",
    "ia4": "Bien demander",
    "ia5": "La droite dans le nuage",
    "ia6": "Le neurone",
    "ia7": "Descendre dans le brouillard",
    "ia8": "Les couches",
    "ia9": "Les mots en flèches",
    "ia10": "Deviner le mot suivant",
    "ia11": "Ce que ça coûte",
    "alternatif1": "La prise qui respire",
    "alternatif2": "230, ce n'est pas la crête",
    "alternatif3": "Ce que paie l'usine",
    "alternatif4": "La flèche qui tourne",
    "alternatif5": "Deux vagues font une vague"
  },
  "cartes": {
    "hydrogene-0": "HYDROPIOU",
    "hydrogene-1": "PROTONNERRE",
    "hydrogene-2": "PONTACROCHE",
    "hydrogene-3": "ARC-EN-CIELIX",
    "oxygene-0": "OXYLOU",
    "oxygene-1": "SACADOUBLETS",
    "oxygene-2": "COUDOXY",
    "oxygene-3": "FRIGOMAGNET",
    "carbone-0": "DON CARBONIO",
    "carbone-1": "RAVIOLIAISON",
    "carbone-2": "TÉTRAGNOCCHI",
    "carbone-3": "SPAGHETTORBITAL",
    "azote-0": "PYJAMAX",
    "azote-1": "VERROUPIONCE",
    "azote-2": "PARAPLUIX",
    "azote-3": "SIGMAPHITIX",
    "mol-c2h6": "ÉTHANE",
    "mol-ch3oh": "MÉTHANOL",
    "mol-ch4": "MÉTHANE",
    "mol-co2": "DIOXYDE DE CARBONE",
    "mol-h2": "DIHYDROGÈNE",
    "mol-h2o": "EAU",
    "mol-n2": "DIAZOTE",
    "mol-nh3": "AMMONIAC",
    "mol-o2": "DIOXYGÈNE",
    "mol-ch4-1": "MÉTHANE",
    "mol-ch4-2": "MÉTHANE",
    "mol-ch4-3": "MÉTHANE",
    "mol-co2-1": "DIOXYDE DE CARBONE",
    "mol-co2-2": "DIOXYDE DE CARBONE",
    "mol-co2-3": "DIOXYDE DE CARBONE",
    "mol-h2o-1": "EAU",
    "mol-h2o-2": "EAU",
    "mol-h2o-3": "EAU",
    "catalyseur-cu": "CUIVRE",
    "catalyseur-fe": "FER",
    "catalyseur-ni": "NICKEL",
    "energie-chaleur": "CHALEUR",
    "energie-electricite": "ÉLECTRICITÉ",
    "energie-lumiere": "LUMIÈRE",
    "reaction-combustion-c2h6": "COMBUSTION DE L'ÉTHANE",
    "reaction-combustion-ch3oh": "COMBUSTION DU MÉTHANOL",
    "reaction-combustion-ch4": "COMBUSTION DU MÉTHANE",
    "reaction-combustion-h2": "COMBUSTION DE L'HYDROGÈNE",
    "reaction-electrolyse": "ÉLECTROLYSE DE L'EAU",
    "reaction-haber": "SYNTHÈSE DE L'AMMONIAC",
    "reaction-methanol": "MÉTHANOL VERT",
    "reaction-photosynthese": "PHOTOSYNTHÈSE",
    "reaction-sabatier": "RÉACTION DE SABATIER"
  },
  "seance": {
    "vec-coordonnees": {
      "nom": "Les coordonnées d'un vecteur",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SIGNE": "A − B au lieu de B − A",
        "ECHANGE": "x et y échangés",
        "SOMME": "les coordonnées des points additionnées"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-somme": {
      "nom": "La somme de deux vecteurs",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DIFFERENCE": "une soustraction au lieu d'une somme",
        "PRODUIT": "les coordonnées multipliées"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-difference": {
      "nom": "La différence de deux vecteurs",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "INVERSE": "v − u au lieu de u − v",
        "SOMME": "une somme au lieu d'une différence"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-produit": {
      "nom": "Le produit d'un vecteur par un nombre",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "AJOUT": "le nombre ajouté au lieu d'être multiplié",
        "UNE-SEULE": "seule la première coordonnée multipliée",
        "SIGNE": "le signe du nombre oublié"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-milieu": {
      "nom": "Le milieu d'un segment",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DEMI-VECTEUR": "la moitié du vecteur, pas le milieu",
        "SANS-DIVISION": "la somme, sans diviser par 2"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-distance": {
      "nom": "La distance entre deux points",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "SANS-RACINE": "la racine carrée oubliée",
        "SOMME-DES-ECARTS": "la somme des écarts au lieu de Pythagore"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-gravite": {
      "nom": "Le centre de gravité d'un triangle",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DIVISE-PAR-2": "divisé par 2 au lieu de 3",
        "MILIEU-AB": "le milieu de [AB], le sommet C oublié"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-point": {
      "nom": "Le point défini par un vecteur",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SOUSTRAIT": "le vecteur soustrait au lieu d'être ajouté",
        "ECHANGE": "les coordonnées du vecteur échangées"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "vec-parallelogramme": {
      "nom": "Le quatrième sommet d'un parallélogramme",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SOMMET-OPPOSE": "le sommet qui ferait ACBD",
        "SOMME": "le sommet qui ferait ABDC"
      },
      "programme": {
        "cle": "vecteurs",
        "nom": "les vecteurs"
      }
    },
    "pui-valeur": {
      "nom": "La valeur d'une puissance",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "PRODUIT": "la base multipliée par l'exposant",
        "INVERSE": "la base et l'exposant échangés",
        "ZERO": "un zéro de trop"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pui-dix-negatif": {
      "nom": "Les puissances de 10 d'exposant négatif",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "NEGATIF": "un exposant négatif lu comme un nombre négatif",
        "ZERO_DE_TROP": "un zéro de trop",
        "ZERO_DE_MOINS": "un zéro de moins"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pui-produit": {
      "nom": "Le produit de deux puissances de 10",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "PRODUIT": "les exposants multipliés",
        "SOUSTRACTION": "les exposants soustraits"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pui-quotient": {
      "nom": "Le quotient de deux puissances de 10",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "ADDITION": "les exposants ajoutés",
        "INVERSE": "le bas moins le haut",
        "DIVISION": "les exposants divisés"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pui-scientifique": {
      "nom": "L'écriture scientifique",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "ZEROS": "les zéros comptés au lieu des rangs",
        "CHIFFRES": "les chiffres comptés au lieu des rangs",
        "SIGNE": "le signe de l'exposant oublié"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "lit-valeur": {
      "nom": "Calculer une expression pour une valeur de x",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "CARRE": "le carré d'un nombre négatif pris négatif",
        "SIGNE": "une erreur de signe dans le produit",
        "DOUBLE": "(ax)² au lieu de a × x²"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "lit-reduire": {
      "nom": "Réduire une expression",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "SIGNE": "le signe d'un terme en x oublié",
        "MELANGE": "les x et les nombres seuls mélangés"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "lit-developper": {
      "nom": "Développer une expression",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "OUBLI": "le second terme pas multiplié",
        "SIGNE": "une erreur de signe",
        "ADDITION": "k ajouté au lieu d'être multiplié"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "eq-premier-degre": {
      "nom": "Résoudre une équation",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "TRANSPOSE": "un nombre changé de membre sans changer de signe",
        "MULTIPLIE": "multiplié par a au lieu de diviser",
        "SOUSTRAIT": "a soustrait au lieu de diviser"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "eq-deux-membres": {
      "nom": "Une équation, des x des deux côtés",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SIGNE_X": "un terme en x changé de membre sans changer de signe",
        "SIGNE_NOMBRE": "un nombre changé de membre sans changer de signe",
        "INVERSE": "la division à l'envers"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pyth-hypotenuse": {
      "nom": "Pythagore : l'hypoténuse",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SOMME": "les longueurs ajoutées, pas leurs carrés",
        "RACINE": "la racine carrée oubliée",
        "DIFFERENCE": "une différence de carrés au lieu d'une somme"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "pyth-cote": {
      "nom": "Pythagore : un côté de l'angle droit",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SOMME": "une somme de carrés au lieu d'une différence",
        "RACINE": "la racine carrée oubliée",
        "DIFFERENCE": "les longueurs soustraites, pas leurs carrés"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "prop-quatrieme": {
      "nom": "La quatrième proportionnelle",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "ADDITIF": "un écart ajouté au lieu d'un rapport",
        "INVERSE": "le rapport pris à l'envers"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "prop-pourcentage": {
      "nom": "Appliquer un pourcentage",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "PRODUIT": "la division par 100 oubliée",
        "SOUSTRACTION": "t soustrait au lieu de prendre t %"
      },
      "programme": {
        "cle": "quatrieme",
        "nom": "le calcul de 4e"
      }
    },
    "ce2-table": {
      "nom": "Les tables de multiplication",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "ADDITION": "les deux nombres ajoutés",
        "VOISINE": "un rang trop bas dans la table"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-double": {
      "nom": "Le double d'un nombre",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PLUS_DEUX": "2 ajouté au lieu de doubler",
        "RETENUE": "la retenue oubliée"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-moitie": {
      "nom": "La moitié d'un nombre",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "DOUBLE": "le double au lieu de la moitié",
        "MOINS_DEUX": "2 enlevé au lieu de partager en deux"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-complement-100": {
      "nom": "Aller jusqu'à 100",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "DIZAINE_DE_TROP": "une dizaine de trop (chaque chiffre complété à 10)"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-addition": {
      "nom": "Additionner avec une retenue",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "RETENUE": "une retenue oubliée"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-soustraction": {
      "nom": "Soustraire avec une retenue",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PETIT_DU_GRAND": "le petit chiffre ôté du grand",
        "RETENUE": "la retenue pas rendue"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-multiplication": {
      "nom": "Multiplier par un chiffre",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "UNITES": "seules les unités multipliées",
        "RETENUE": "la retenue oubliée"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-ecrire-nombre": {
      "nom": "Écrire un nombre en chiffres",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "ORDRE": "les chiffres dans l'ordre de la phrase",
        "SANS_ZERO": "le zéro des dizaines oublié"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-dizaines": {
      "nom": "Le nombre de dizaines, de centaines",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "CHIFFRE": "le chiffre au lieu du nombre"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-probleme-groupes": {
      "nom": "Problème : des groupes égaux",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "ADDITION": "les deux nombres ajoutés"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-probleme-partage": {
      "nom": "Problème : partager en parts égales",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "SOUSTRACTION": "le nombre d'enfants enlevé",
        "MULTIPLICATION": "multiplié au lieu de partager"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "ce2-probleme-ecart": {
      "nom": "Problème : combien de plus ?",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "ADDITION": "ajouté au lieu de chercher l'écart"
      },
      "programme": {
        "cle": "ce2",
        "nom": "la course aux maths"
      }
    },
    "phy-fusion": {
      "nom": "L'énergie pour fondre la glace",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "GRAMMES": "la masse laissée en grammes",
        "QUOTIENT_AU_LIEU_PRODUIT": "L divisé par m au lieu de multiplier",
        "DIVISE_PAR_L": "m divisé par L au lieu de multiplier"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-vitesse-moyenne": {
      "nom": "La vitesse entre deux images",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "CENTIMETRES": "la distance laissée en centimètres",
        "PRODUIT_AU_LIEU_QUOTIENT": "d × Δt au lieu de d ÷ Δt",
        "QUOTIENT_INVERSE": "Δt ÷ d au lieu de d ÷ Δt"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-kmh-ms": {
      "nom": "Les km/h et les m/s",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "KMH_MS_INVERSE": "× 3,6 et ÷ 3,6 inversés",
        "PUISSANCE_DIX": "36 au lieu de 3,6"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-poids": {
      "nom": "Le poids et la masse",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "GRAMMES": "la masse laissée en grammes",
        "MASSE_POUR_POIDS": "la masse prise pour le poids",
        "QUOTIENT_AU_LIEU_PRODUIT": "m ÷ g au lieu de m × g",
        "G_DE_LA_TERRE": "le g de la Terre ailleurs"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-chute-hauteur": {
      "nom": "La hauteur de chute",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "DEMI_OUBLIE": "le ½ oublié",
        "CARRE_OUBLIE": "t au lieu de t²",
        "CARRE_SUR_PRODUIT": "(g·t)² au lieu de g·t²",
        "CARRE_DU_DEMI": "(½·g)² au lieu de ½·g"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-frequence": {
      "nom": "Période et fréquence",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "MS_S": "les millisecondes prises pour des secondes",
        "CONVERSION_INVERSE": "la conversion des ms faite à l'envers",
        "INVERSE_OUBLIE": "l'inverse oublié"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-echo": {
      "nom": "L'écho et la vitesse du son",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "ALLER_RETOUR": "l'aller-retour oublié",
        "QUOTIENT_AU_LIEU_PRODUIT": "v ÷ t au lieu de v × t",
        "DOUBLE": "multiplié par 2 au lieu de divisé"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-snell": {
      "nom": "La loi de Snell-Descartes",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "QUOTIENT_INVERSE": "multiplié par n₂ au lieu de divisé",
        "SANS_INDICE": "l'indice du verre oublié"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-noeuds": {
      "nom": "La loi des nœuds",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "SOMME": "I + I₁ au lieu de I − I₁",
        "EGALES": "le courant pris égal dans les deux branches",
        "MOITIE": "le courant partagé en deux moitiés"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-mailles": {
      "nom": "La loi des mailles",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "SOMME": "U_G + U₁ au lieu de U_G − U₁",
        "EGALES": "la tension prise égale à celle du générateur",
        "MOITIE": "la tension partagée en deux moitiés"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "phy-ohm": {
      "nom": "La loi d'Ohm",
      "facons": [
        "trous",
        "chasse"
      ],
      "erreurs": {
        "MILLIAMPERES": "les milliampères pris pour des ampères",
        "AMPERES": "l'intensité laissée en ampères",
        "QUOTIENT_AU_LIEU_PRODUIT": "R ÷ I au lieu de R × I",
        "PRODUIT_AU_LIEU_QUOTIENT": "U × R au lieu de U ÷ R",
        "QUOTIENT_INVERSE": "la division à l'envers"
      },
      "programme": {
        "cle": "physique-2nde",
        "nom": "la physique de 2nde"
      }
    },
    "pui-base-negative": {
      "nom": "Une puissance d'un nombre négatif",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "SIGNE": "le signe du résultat",
        "PRODUIT": "la base multipliée par l'exposant",
        "SANS-PARENTHESES": "−a^n lu (−a)^n"
      },
      "programme": {
        "cle": "4e-puissances",
        "nom": "les puissances"
      }
    },
    "pui-petits-exposants": {
      "nom": "Les exposants 0, 1 et négatifs",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "ZERO-NUL": "a⁰ pris pour 0",
        "ZERO-BASE": "a⁰ pris pour a",
        "UN-UN": "a¹ pris pour 1",
        "NEGATIF": "un exposant négatif lu comme un nombre négatif",
        "NEGATIF-PRODUIT": "a⁻ⁿ pris pour −a × n"
      },
      "programme": {
        "cle": "4e-puissances",
        "nom": "les puissances"
      }
    },
    "pui-puissance": {
      "nom": "La puissance d'une puissance de 10",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "AJOUT": "les exposants ajoutés",
        "PUISSANCE": "un exposant élevé à la puissance de l'autre"
      },
      "programme": {
        "cle": "4e-puissances",
        "nom": "les puissances"
      }
    },
    "pui-prefixe": {
      "nom": "Les préfixes et les puissances de 10",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "SIGNE": "le signe de l'exposant",
        "VOISIN": "le préfixe voisin",
        "DEUX-RANGS": "deux rangs de mille au lieu d'un",
        "SENS": "multiplié au lieu de divisé, ou l'inverse"
      },
      "programme": {
        "cle": "4e-puissances",
        "nom": "les puissances"
      }
    },
    "pui-sci-ecrire": {
      "nom": "Écrire en écriture scientifique",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "TROP-GRAND": "égal, mais le premier nombre au-delà de 10",
        "TROP-PETIT": "égal, mais le premier nombre sous 1",
        "SIGNE": "le signe de l'exposant",
        "ENVERS": "la virgule compensée à l'envers"
      },
      "programme": {
        "cle": "4e-puissances",
        "nom": "les puissances"
      }
    },
    "pyth-reciproque": {
      "nom": "Pythagore : le triangle est-il rectangle ?",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "SOMME": "les longueurs ajoutées, pas leurs carrés",
        "GRAND-DANS-LA-SOMME": "le plus grand côté mis dans la somme"
      },
      "programme": {
        "cle": "4e-triangles",
        "nom": "Pythagore"
      }
    },
    "lit2-double": {
      "nom": "La double distributivité",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DOUBLE_PARTIELLE": "seuls les deux bouts multipliés",
        "CROISE_SIGNE": "un signe perdu sur un terme croisé"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-carre-plus": {
      "nom": "L'identité (a + b)²",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DP_OUBLIE": "le double produit oublié",
        "DP_MOITIE": "le produit pas doublé",
        "CARRE_COEF": "le coefficient de x pas mis au carré"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-carre-moins": {
      "nom": "L'identité (a − b)²",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DP_OUBLIE": "le double produit oublié",
        "IR_CONFONDUES": "(a − b)² pris pour a² − b²",
        "SIGNE_CARRE": "le carré de −b pris négatif",
        "DP_MOITIE": "le produit pas doublé"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-difference": {
      "nom": "L'identité (a + b)(a − b)",
      "facons": [
        "trous",
        "tuiles",
        "chasse"
      ],
      "erreurs": {
        "DIFF_SIGNE": "b² ajouté au lieu d'être soustrait",
        "CARRE_COEF": "le coefficient de x pas mis au carré",
        "DOUBLE_PARTIELLE": "des termes croisés en trop"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-facteur": {
      "nom": "Le facteur commun",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "FACT_RESTE_FAUX": "un seul terme divisé par le facteur commun",
        "FACT_SIGNE": "le signe dans la parenthèse"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-facteur-groupe": {
      "nom": "Un facteur commun entre parenthèses",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "COMPOSE_PRODUIT": "les parenthèses multipliées au lieu d'être ajoutées",
        "COMPOSE_SIGNE": "le signe de la seconde parenthèse oublié"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-factoriser-identite": {
      "nom": "Factoriser avec une identité",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "IR_CONFONDUES": "a² − b² pris pour (a − b)²",
        "CARRE_COEF": "le coefficient de x² pris pour celui de x",
        "SIGNE_CARRE": "le signe du double produit"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "lit2-produit-nul": {
      "nom": "L'équation produit nul",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PRODUIT_NUL_SIGNE": "le signe d'une solution",
        "PRODUIT_NUL_COEF": "le coefficient de x pas divisé"
      },
      "programme": {
        "cle": "2nde-litteral",
        "nom": "le calcul littéral"
      }
    },
    "iso-produit": {
      "nom": "Isoler dans un produit ou un quotient",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PRODUIT_AU_LIEU_QUOTIENT": "multiplié au lieu de diviser",
        "QUOTIENT_AU_LIEU_PRODUIT": "divisé au lieu de multiplier",
        "QUOTIENT_INVERSE": "le quotient inversé",
        "FACTEUR_2_OUBLIE": "le facteur 2 oublié",
        "DEMI_MAL_PASSE": "le ½ mal passé",
        "RACINE_OUBLIEE": "la racine oubliée",
        "RACINE_PARTIELLE": "la racine sur une partie seulement"
      },
      "programme": {
        "cle": "2nde-physique",
        "nom": "la physique"
      }
    },
    "iso-carre": {
      "nom": "Isoler sous un carré",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PRODUIT_AU_LIEU_QUOTIENT": "multiplié au lieu de diviser",
        "QUOTIENT_AU_LIEU_PRODUIT": "divisé au lieu de multiplier",
        "QUOTIENT_INVERSE": "le quotient inversé",
        "FACTEUR_2_OUBLIE": "le facteur 2 oublié",
        "DEMI_MAL_PASSE": "le ½ mal passé",
        "RACINE_OUBLIEE": "la racine oubliée",
        "RACINE_PARTIELLE": "la racine sur une partie seulement"
      },
      "programme": {
        "cle": "2nde-physique",
        "nom": "la physique"
      }
    },
    "aff-tableau": {
      "nom": "La loi d'un tableau de valeurs",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PENTE_UN_POINT": "la pente lue en un seul point",
        "ORDONNEE_FAUSSE": "l'ordonnée à l'origine lue au premier point"
      },
      "programme": {
        "cle": "2nde-fonctions",
        "nom": "les fonctions affines"
      }
    },
    "aff-graphe": {
      "nom": "La loi d'une droite tracée",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "PENTE_UN_POINT": "la pente lue en un seul point",
        "ORDONNEE_FAUSSE": "l'ordonnée à l'origine lue au premier point"
      },
      "programme": {
        "cle": "2nde-fonctions",
        "nom": "les fonctions affines"
      }
    },
    "aff-nature": {
      "nom": "Proportionnelle, affine, ou ni l'une ni l'autre",
      "facons": [
        "chasse"
      ],
      "erreurs": {
        "AFFINE_A_TORT": "dit affine à tort",
        "AFFINE_MANQUEE": "une relation affine pas reconnue",
        "ORDONNEE_FAUSSE": "proportionnelle et affine confondues"
      },
      "programme": {
        "cle": "2nde-fonctions",
        "nom": "les fonctions affines"
      }
    },
    "lit1-canonique": {
      "nom": "La forme canonique",
      "facons": [
        "trous"
      ],
      "erreurs": {
        "CANO_MOITIE": "b au lieu de sa moitié",
        "CANO_CARRE": "p² pas retranché",
        "CANO_SIGNE": "le signe dans la parenthèse"
      },
      "programme": {
        "cle": "parentheses-p11",
        "nom": "la forme canonique"
      }
    }
  },
  "revisables": [
    "parts1",
    "parts2",
    "parts3",
    "parts4",
    "parts5",
    "parts6",
    "parts7",
    "parts8",
    "parts9",
    "parts10",
    "zero1",
    "zero2",
    "zero3",
    "zero4",
    "zero5",
    "zero6",
    "zero7",
    "zero8",
    "zero9",
    "recette1",
    "recette2",
    "recette3",
    "recette4",
    "recette5",
    "recette6",
    "recette7",
    "recette8",
    "recette9",
    "briques1",
    "briques2",
    "briques3",
    "briques4",
    "briques5",
    "briques6",
    "briques7",
    "briques8",
    "briques9",
    "geants1",
    "geants2",
    "geants3",
    "geants4",
    "geants5",
    "geants6",
    "geants7",
    "geants8",
    "geants9",
    "geants10",
    "geants11",
    "racine1",
    "racine2",
    "racine3",
    "racine4",
    "racine5",
    "racine6",
    "racine7",
    "racine8",
    "racine9",
    "balance1",
    "balance2",
    "balance3",
    "balance4",
    "balance5",
    "balance6",
    "balance7",
    "balance8",
    "balance9",
    "balance10",
    "balance11",
    "balance12",
    "robot1",
    "robot2",
    "robot3",
    "robot4",
    "robot5",
    "robot6",
    "robot7",
    "robot8",
    "robot10",
    "robot11",
    "robot12",
    "robot13",
    "compas1",
    "compas2",
    "compas3",
    "compas4",
    "compas5",
    "compas6",
    "compas7",
    "compas8",
    "compas9",
    "compas10",
    "compas11",
    "compas12",
    "compas13",
    "compas14",
    "compas15",
    "compas16",
    "plein1",
    "plein2",
    "plein3",
    "plein4",
    "plein5",
    "plein6",
    "plein7",
    "plein8",
    "plein9",
    "tresor1",
    "tresor2",
    "tresor3",
    "tresor4",
    "tresor5",
    "tresor6",
    "tresor7",
    "tresor8",
    "tresor9",
    "tresor11",
    "tresor12",
    "tresor13",
    "maquette1",
    "maquette2",
    "maquette3",
    "maquette4",
    "maquette5",
    "maquette6",
    "des1",
    "des2",
    "des3",
    "des4",
    "des5",
    "des6",
    "des7",
    "des10",
    "des11",
    "des12",
    "sondage1",
    "sondage2",
    "sondage3",
    "sondage4",
    "sondage5",
    "sondage6",
    "sondage7",
    "sondage9",
    "sondage10",
    "sondage11",
    "escaliers1",
    "escaliers2",
    "escaliers3",
    "escaliers4",
    "escaliers5",
    "escaliers6",
    "escaliers9",
    "pente1",
    "pente2",
    "pente3",
    "pente4",
    "pente5",
    "pente6",
    "boule1",
    "boule2",
    "boule3",
    "boule4",
    "boule5",
    "roue1",
    "roue2",
    "roue3",
    "roue4",
    "roue5",
    "roue6",
    "roue7",
    "boite1",
    "boite2",
    "boite3",
    "boite4",
    "boite5",
    "boite6",
    "boite7",
    "boite8",
    "boite9",
    "chute1",
    "chute2",
    "chute3",
    "chute4",
    "chute5",
    "chute6",
    "chute7",
    "chute11",
    "chute12",
    "pousser1",
    "pousser2",
    "pousser3",
    "pousser5",
    "pousser6",
    "pousser7",
    "pousser8",
    "pousser10",
    "pousser12",
    "ciel1",
    "ciel2",
    "ciel3",
    "ciel4",
    "ciel5",
    "ciel6",
    "ciel7",
    "ciel8",
    "ciel12",
    "ciel13",
    "ciel14",
    "air1",
    "air2",
    "air3",
    "air4",
    "air5",
    "air6",
    "air7",
    "air8",
    "air9",
    "air10",
    "air11",
    "chaud1",
    "chaud2",
    "chaud3",
    "chaud4",
    "chaud5",
    "chaud6",
    "chaud7",
    "chaud8",
    "chaud9",
    "chaud13",
    "chaud14",
    "chaud15",
    "chaud16",
    "circuit1",
    "circuit2",
    "circuit3",
    "circuit4",
    "circuit5",
    "circuit6",
    "circuit7",
    "circuit8",
    "circuit9",
    "circuit11",
    "circuit12",
    "circuit13",
    "circuit14",
    "aimant1",
    "aimant2",
    "aimant3",
    "aimant4",
    "aimant5",
    "aimant6",
    "aimant7",
    "aimant8",
    "charges1",
    "rayon1",
    "rayon2",
    "rayon3",
    "rayon4",
    "rayon5",
    "rayon6",
    "rayon7",
    "rayon8",
    "rayon9",
    "rayon10",
    "rayon11",
    "rayon14",
    "rayon15",
    "tambour1",
    "tambour2",
    "tambour3",
    "tambour4",
    "tambour5",
    "tambour6",
    "tambour7",
    "tambour8",
    "alternatif1",
    "alternatif2",
    "alternatif3",
    "alternatif4",
    "alternatif5",
    "tri1",
    "tri2",
    "tri3",
    "tri4",
    "tri5",
    "tri6",
    "tri7",
    "tri8",
    "tri9",
    "tri10",
    "tri11",
    "tri12",
    "tri13",
    "tri14",
    "tri15",
    "tableau1",
    "tableau2",
    "tableau3",
    "tableau4",
    "tableau5",
    "tableau6",
    "tableau7",
    "tableau8",
    "tableau9",
    "tableau10",
    "tableau11",
    "coeur1",
    "coeur2",
    "coeur3",
    "coeur9",
    "coeur10",
    "douzaine1",
    "douzaine2",
    "douzaine3",
    "douzaine4",
    "douzaine5",
    "douzaine6",
    "douzaine7",
    "douzaine8",
    "douzaine9",
    "douzaine10",
    "chou1",
    "chou2",
    "chou3",
    "chou4",
    "chou5",
    "chou6",
    "chou8",
    "chou12",
    "chou13",
    "rouille1",
    "rouille2",
    "rouille3",
    "rouille4",
    "rouille5",
    "rouille6",
    "rouille7",
    "carbone1",
    "carbone2",
    "carbone3",
    "carbone4",
    "carbone5",
    "carbone12",
    "vite1",
    "vite2",
    "vite7",
    "paquet1",
    "paquet2",
    "paquet3",
    "paquet4",
    "paquet5",
    "paquet10",
    "cadenas1",
    "cadenas2",
    "cadenas3",
    "cadenas4",
    "cadenas5",
    "machine1",
    "machine2",
    "machine3",
    "machine4",
    "serveur1",
    "serveur2",
    "serveur3",
    "site1",
    "site2",
    "site3",
    "donnees1",
    "donnees2",
    "crm1",
    "crm2",
    "erp1",
    "erp2",
    "python1",
    "python2",
    "python3",
    "python4",
    "python5",
    "python6",
    "python7",
    "python12",
    "chemin1",
    "chemin2",
    "mbot1",
    "mbot2",
    "mbot3",
    "mbot4",
    "mbot5",
    "ia1",
    "ia2",
    "ia3",
    "ia4"
  ],
  "parentheses": [
    "DIST",
    "SIGNE",
    "DOUBLE",
    "FACT_COMMUN",
    "IR_CARRE_PLUS",
    "IR_CARRE_MOINS",
    "IR_DIFF",
    "RECO",
    "COMPOSE",
    "PRODUIT_NUL",
    "CANONIQUE"
  ],
  "iles": {
    "ressort": {
      "nom": "Le ressort",
      "etapes": [
        "ep1",
        "ep2",
        "ep3a",
        "ep3b",
        "ep4",
        "ep5a",
        "ep5b",
        "ep6a",
        "ep6b",
        "ep7a",
        "ep7b"
      ]
    },
    "eau": {
      "nom": "L'eau",
      "etapes": [
        "c1",
        "c2",
        "c3",
        "c4"
      ]
    },
    "mesure": {
      "nom": "La mesure",
      "etapes": [
        "m1",
        "m2",
        "m3",
        "m4",
        "m5",
        "m6"
      ]
    },
    "vague": {
      "nom": "La vague",
      "etapes": [
        "v1",
        "v2",
        "v3",
        "v4",
        "v5",
        "v6"
      ]
    },
    "labo": {
      "nom": "Le laboratoire",
      "etapes": [
        "x1",
        "x2",
        "x3",
        "x4",
        "x5",
        "x6",
        "x7",
        "x8",
        "x9",
        "x10",
        "x11",
        "x12",
        "x13",
        "x14",
        "x15",
        "x16",
        "x17",
        "x18"
      ]
    },
    "parentheses": {
      "nom": "Les parenthèses",
      "etapes": [
        "p1",
        "p2",
        "p3",
        "p4",
        "p5",
        "p6",
        "p7",
        "p8",
        "p9",
        "p10",
        "p11"
      ]
    },
    "air": {
      "nom": "Le poids de l'air",
      "etapes": [
        "air1",
        "air2",
        "air3",
        "air4",
        "air5",
        "air6",
        "air7",
        "air8",
        "air9",
        "air10",
        "air11",
        "air12"
      ]
    },
    "parts": {
      "nom": "Les parts du gâteau",
      "etapes": [
        "parts1",
        "parts2",
        "parts3",
        "parts4",
        "parts5",
        "parts6",
        "parts7",
        "parts8",
        "parts9",
        "parts10"
      ]
    },
    "zero": {
      "nom": "Sous zéro",
      "etapes": [
        "zero1",
        "zero2",
        "zero3",
        "zero4",
        "zero5",
        "zero6",
        "zero7",
        "zero8",
        "zero9"
      ]
    },
    "recette": {
      "nom": "La même recette",
      "etapes": [
        "recette1",
        "recette2",
        "recette3",
        "recette4",
        "recette5",
        "recette6",
        "recette7",
        "recette8",
        "recette9"
      ]
    },
    "briques": {
      "nom": "Les briques",
      "etapes": [
        "briques1",
        "briques2",
        "briques3",
        "briques4",
        "briques5",
        "briques6",
        "briques7",
        "briques8",
        "briques9"
      ]
    },
    "geants": {
      "nom": "Géants et minuscules",
      "etapes": [
        "geants1",
        "geants2",
        "geants3",
        "geants4",
        "geants5",
        "geants6",
        "geants7",
        "geants8",
        "geants9",
        "geants10",
        "geants11"
      ]
    },
    "racine": {
      "nom": "Le côté du carré",
      "etapes": [
        "racine1",
        "racine2",
        "racine3",
        "racine4",
        "racine5",
        "racine6",
        "racine7",
        "racine8",
        "racine9"
      ]
    },
    "compas": {
      "nom": "Règle et compas",
      "etapes": [
        "compas1",
        "compas2",
        "compas3",
        "compas4",
        "compas5",
        "compas6",
        "compas7",
        "compas8",
        "compas9",
        "compas10",
        "compas11",
        "compas12",
        "compas13",
        "compas14",
        "compas15",
        "compas16"
      ]
    },
    "plein": {
      "nom": "Le plein et le creux",
      "etapes": [
        "plein1",
        "plein2",
        "plein3",
        "plein4",
        "plein5",
        "plein6",
        "plein7",
        "plein8",
        "plein9"
      ]
    },
    "tresor": {
      "nom": "La carte au trésor",
      "etapes": [
        "tresor1",
        "tresor2",
        "tresor3",
        "tresor4",
        "tresor5",
        "tresor6",
        "tresor7",
        "tresor8",
        "tresor9",
        "tresor10",
        "tresor11",
        "tresor12",
        "tresor13"
      ]
    },
    "maquette": {
      "nom": "La maquette",
      "etapes": [
        "maquette1",
        "maquette2",
        "maquette3",
        "maquette4",
        "maquette5",
        "maquette6"
      ]
    },
    "balance": {
      "nom": "La balance",
      "etapes": [
        "balance1",
        "balance2",
        "balance3",
        "balance4",
        "balance5",
        "balance6",
        "balance7",
        "balance8",
        "balance9",
        "balance10",
        "balance11",
        "balance12"
      ]
    },
    "robot": {
      "nom": "Le robot",
      "etapes": [
        "robot1",
        "robot2",
        "robot3",
        "robot4",
        "robot5",
        "robot6",
        "robot7",
        "robot8",
        "robot9",
        "robot10",
        "robot11",
        "robot12",
        "robot13"
      ]
    },
    "des": {
      "nom": "Les dés",
      "etapes": [
        "des1",
        "des2",
        "des3",
        "des4",
        "des5",
        "des6",
        "des7",
        "des8",
        "des9",
        "des10",
        "des11",
        "des12"
      ]
    },
    "sondage": {
      "nom": "Le sondage",
      "etapes": [
        "sondage1",
        "sondage2",
        "sondage3",
        "sondage4",
        "sondage5",
        "sondage6",
        "sondage7",
        "sondage8",
        "sondage9",
        "sondage10",
        "sondage11"
      ]
    },
    "escaliers": {
      "nom": "Les escaliers",
      "etapes": [
        "escaliers1",
        "escaliers2",
        "escaliers3",
        "escaliers4",
        "escaliers5",
        "escaliers6",
        "escaliers7",
        "escaliers8",
        "escaliers9"
      ]
    },
    "pente": {
      "nom": "La pente",
      "etapes": [
        "pente1",
        "pente2",
        "pente3",
        "pente4",
        "pente5",
        "pente6",
        "pente7",
        "pente8",
        "pente9",
        "pente10",
        "pente11"
      ]
    },
    "boule": {
      "nom": "La boule de neige",
      "etapes": [
        "boule1",
        "boule2",
        "boule3",
        "boule4",
        "boule5",
        "boule6",
        "boule7",
        "boule8",
        "boule9",
        "boule10"
      ]
    },
    "roue": {
      "nom": "La grande roue",
      "etapes": [
        "roue1",
        "roue2",
        "roue3",
        "roue4",
        "roue5",
        "roue6",
        "roue7",
        "roue8",
        "roue9"
      ]
    },
    "boite": {
      "nom": "La boîte noire",
      "etapes": [
        "boite1",
        "boite2",
        "boite3",
        "boite4",
        "boite5",
        "boite6",
        "boite7",
        "boite8",
        "boite9"
      ]
    },
    "chute": {
      "nom": "La chute",
      "etapes": [
        "chute1",
        "chute2",
        "chute3",
        "chute4",
        "chute5",
        "chute6",
        "chute7",
        "chute8",
        "chute9",
        "chute10",
        "chute11",
        "chute12"
      ]
    },
    "pousser": {
      "nom": "Pousser, tirer",
      "etapes": [
        "pousser1",
        "pousser2",
        "pousser3",
        "pousser4",
        "pousser5",
        "pousser6",
        "pousser7",
        "pousser8",
        "pousser9",
        "pousser10",
        "pousser11",
        "pousser12"
      ]
    },
    "ciel": {
      "nom": "Le ciel",
      "etapes": [
        "ciel1",
        "ciel2",
        "ciel3",
        "ciel4",
        "ciel5",
        "ciel6",
        "ciel7",
        "ciel8",
        "ciel9",
        "ciel10",
        "ciel11",
        "ciel12",
        "ciel13",
        "ciel14"
      ]
    },
    "chaud": {
      "nom": "Le chaud et le froid",
      "etapes": [
        "chaud1",
        "chaud2",
        "chaud3",
        "chaud4",
        "chaud5",
        "chaud6",
        "chaud7",
        "chaud8",
        "chaud9",
        "chaud10",
        "chaud11",
        "chaud12",
        "chaud13",
        "chaud14",
        "chaud15",
        "chaud16"
      ]
    },
    "circuit": {
      "nom": "Le circuit",
      "etapes": [
        "circuit1",
        "circuit2",
        "circuit3",
        "circuit4",
        "circuit5",
        "circuit6",
        "circuit7",
        "circuit8",
        "circuit9",
        "circuit10",
        "circuit11",
        "circuit12",
        "circuit13",
        "circuit14"
      ]
    },
    "aimant": {
      "nom": "L'aimant",
      "etapes": [
        "aimant1",
        "aimant2",
        "aimant3",
        "aimant4",
        "aimant5",
        "aimant6",
        "aimant7",
        "aimant8",
        "aimant9",
        "aimant10"
      ]
    },
    "charges": {
      "nom": "Les charges",
      "etapes": [
        "charges1",
        "charges2",
        "charges3"
      ]
    },
    "rayon": {
      "nom": "Le rayon",
      "etapes": [
        "rayon1",
        "rayon2",
        "rayon3",
        "rayon4",
        "rayon5",
        "rayon6",
        "rayon7",
        "rayon8",
        "rayon9",
        "rayon10",
        "rayon11",
        "rayon12",
        "rayon13",
        "rayon14",
        "rayon15"
      ]
    },
    "tambour": {
      "nom": "Le tambour",
      "etapes": [
        "tambour1",
        "tambour2",
        "tambour3",
        "tambour4",
        "tambour5",
        "tambour6",
        "tambour7",
        "tambour8"
      ]
    },
    "tri": {
      "nom": "Le grand tri",
      "etapes": [
        "tri1",
        "tri2",
        "tri3",
        "tri4",
        "tri5",
        "tri6",
        "tri7",
        "tri8",
        "tri9",
        "tri10",
        "tri11",
        "tri12",
        "tri13",
        "tri14",
        "tri15"
      ]
    },
    "tableau": {
      "nom": "Le grand tableau",
      "etapes": [
        "tableau1",
        "tableau2",
        "tableau3",
        "tableau4",
        "tableau5",
        "tableau6",
        "tableau7",
        "tableau8",
        "tableau9",
        "tableau10",
        "tableau11"
      ]
    },
    "coeur": {
      "nom": "Le cœur de l'atome",
      "etapes": [
        "coeur1",
        "coeur2",
        "coeur3",
        "coeur4",
        "coeur5",
        "coeur6",
        "coeur7",
        "coeur8",
        "coeur9",
        "coeur10"
      ]
    },
    "douzaine": {
      "nom": "La douzaine du chimiste",
      "etapes": [
        "douzaine1",
        "douzaine2",
        "douzaine3",
        "douzaine4",
        "douzaine5",
        "douzaine6",
        "douzaine7",
        "douzaine8",
        "douzaine9",
        "douzaine10"
      ]
    },
    "chou": {
      "nom": "Le chou rouge",
      "etapes": [
        "chou1",
        "chou2",
        "chou3",
        "chou4",
        "chou5",
        "chou6",
        "chou7",
        "chou8",
        "chou9",
        "chou10",
        "chou11",
        "chou12",
        "chou13"
      ]
    },
    "rouille": {
      "nom": "La rouille et la pile",
      "etapes": [
        "rouille1",
        "rouille2",
        "rouille3",
        "rouille4",
        "rouille5",
        "rouille6",
        "rouille7",
        "rouille8",
        "rouille9",
        "rouille10"
      ]
    },
    "carbone": {
      "nom": "Les chaînes de carbone",
      "etapes": [
        "carbone1",
        "carbone2",
        "carbone3",
        "carbone4",
        "carbone5",
        "carbone6",
        "carbone7",
        "carbone8",
        "carbone9",
        "carbone10",
        "carbone11",
        "carbone12"
      ]
    },
    "vite": {
      "nom": "Vite ou jamais",
      "etapes": [
        "vite1",
        "vite2",
        "vite3",
        "vite4",
        "vite5",
        "vite6",
        "vite7",
        "vite8",
        "vite9",
        "vite10"
      ]
    },
    "paquet": {
      "nom": "La lettre en morceaux",
      "etapes": [
        "paquet1",
        "paquet2",
        "paquet3",
        "paquet4",
        "paquet5",
        "paquet6",
        "paquet7",
        "paquet8",
        "paquet9",
        "paquet10"
      ]
    },
    "cadenas": {
      "nom": "Le cadenas",
      "etapes": [
        "cadenas1",
        "cadenas2",
        "cadenas3",
        "cadenas4",
        "cadenas5",
        "cadenas6",
        "cadenas7",
        "cadenas8",
        "cadenas9",
        "cadenas10"
      ]
    },
    "machine": {
      "nom": "La machine toute nue",
      "etapes": [
        "machine1",
        "machine2",
        "machine3",
        "machine4",
        "machine5",
        "machine6",
        "machine7",
        "machine8",
        "machine9",
        "machine10"
      ]
    },
    "serveur": {
      "nom": "La cuisine du restaurant",
      "etapes": [
        "serveur1",
        "serveur2",
        "serveur3",
        "serveur4",
        "serveur5",
        "serveur6",
        "serveur7",
        "serveur8",
        "serveur9",
        "serveur10"
      ]
    },
    "site": {
      "nom": "La vitrine",
      "etapes": [
        "site1",
        "site2",
        "site3",
        "site4",
        "site5",
        "site6",
        "site7",
        "site8",
        "site9",
        "site10"
      ]
    },
    "donnees": {
      "nom": "Le grand classeur",
      "etapes": [
        "donnees1",
        "donnees2",
        "donnees3",
        "donnees4",
        "donnees5",
        "donnees6",
        "donnees7",
        "donnees8",
        "donnees9",
        "donnees10"
      ]
    },
    "crm": {
      "nom": "Le carnet de clients",
      "etapes": [
        "crm1",
        "crm2",
        "crm3",
        "crm4",
        "crm5",
        "crm6",
        "crm7",
        "crm8",
        "crm9",
        "crm10"
      ]
    },
    "erp": {
      "nom": "La colonne vertébrale",
      "etapes": [
        "erp1",
        "erp2",
        "erp3",
        "erp4",
        "erp5",
        "erp6",
        "erp7",
        "erp8",
        "erp9",
        "erp10"
      ]
    },
    "python": {
      "nom": "Le python",
      "etapes": [
        "python1",
        "python2",
        "python3",
        "python4",
        "python5",
        "python6",
        "python7",
        "python8",
        "python9",
        "python10",
        "python11",
        "python12"
      ]
    },
    "chemin": {
      "nom": "Le plus court chemin",
      "etapes": [
        "chemin1",
        "chemin2",
        "chemin3",
        "chemin4",
        "chemin5",
        "chemin6",
        "chemin7",
        "chemin8",
        "chemin9",
        "chemin10"
      ]
    },
    "mbot": {
      "nom": "Le robot qui sort de l'écran",
      "etapes": [
        "mbot1",
        "mbot2",
        "mbot3",
        "mbot4",
        "mbot5",
        "mbot6",
        "mbot7",
        "mbot8",
        "mbot9",
        "mbot10"
      ]
    },
    "ia": {
      "nom": "Le perroquet savant",
      "etapes": [
        "ia1",
        "ia2",
        "ia3",
        "ia4",
        "ia5",
        "ia6",
        "ia7",
        "ia8",
        "ia9",
        "ia10",
        "ia11"
      ]
    },
    "alternatif": {
      "nom": "Le courant qui tourne",
      "etapes": [
        "alternatif1",
        "alternatif2",
        "alternatif3",
        "alternatif4",
        "alternatif5"
      ]
    }
  }
};
