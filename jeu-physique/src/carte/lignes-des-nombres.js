/*
  LES LIGNES DE L'ARCHIPEL « LES NOMBRES »
  ========================================
  Six îles de l'océan des notions (src/ocean/), posées sur la carte du jeu le 2 décembre
  2026 : les fractions, les nombres relatifs, la proportionnalité, les nombres premiers,
  les puissances, les racines carrées. Quarante-sept étapes en tout.

  CINQ DE CES ÉTAPES SE JOUENT : les cinq du primaire de « Les parts du gâteau », depuis
  le 2 décembre 2026 au soir (src/episodes/parts/). Les 42 autres sont « en construction »
  (voir chantiers.js) : la carte les dessine en gris, et leur fiche le dit, sans bouton.

  D'OÙ VIENNENT LES TEXTES
    - id et titre : ceux de l'océan (src/ocean/catalogue.js). Le nom d'une étape est la
      clé de son île suivie de son rang : « parts3 ». Un test vérifie que les deux
      fichiers disent la même chose (src/ocean/ocean.test.js) ;
    - resume : écrit ici. Il pose la situation et la question, sans donner la réponse ni
      le nom de la notion. Chaque nombre cité a été recalculé (voir le test « les résumés
      des Nombres tombent juste », dans carte.test.js).

  Ce fichier est lu par episodes.js, qui ajoute ces six lignes à la suite des autres.
*/

export const LIGNES_DES_NOMBRES = [
  {
    cle: "parts",
    nom: "Les parts du gâteau",
    episodes: [
      {
        id: "parts1",
        numero: "Étape 1",
        titre: "La dernière part",
        resume: "Un gâteau, six invités, un couteau. Coupe pour que personne ne soit jaloux. Il reste une part dans le plat : quel nom lui donner ?"
      },
      {
        id: "parts2",
        numero: "Étape 2",
        titre: "Deux pizzas, la même faim",
        resume: "Une pizza coupée en quatre, l'autre en huit. Tu manges deux parts de la première, ta voisine quatre parts de la seconde. Qui a le plus mangé ? Pose les parts les unes sur les autres."
      },
      {
        id: "parts3",
        numero: "Étape 3",
        titre: "Le plus gros morceau",
        resume: "Un tiers de tarte ou un quart de tarte : lequel choisir quand on a très faim ? Méfie-toi du plus grand nombre. Coupe, et compare."
      },
      {
        id: "parts4",
        numero: "Étape 4",
        titre: "Entre zéro et un",
        resume: "Une bande de papier va de 0 à 1. Entre les deux, il y a de la place pour beaucoup de monde. Aligne tes parts sur la bande et trouve l'adresse de chacune."
      },
      {
        id: "parts5",
        numero: "Étape 5",
        titre: "Trois quarts de la classe",
        resume: "Vingt-quatre élèves, et les trois quarts veulent jouer au ballon. Combien de dossards faut-il ? Partage la classe en groupes égaux, puis compte."
      },
      {
        id: "parts6",
        numero: "Étape 6",
        titre: "Les restes du frigo",
        resume: "Il reste une demi-pizza d'hier et un tiers de pizza d'avant-hier. Cela fait-il une pizza entière ? Recoupe les parts pour qu'elles aient toutes la même taille, et tu sauras."
      },
      {
        id: "parts7",
        numero: "Étape 7",
        titre: "La moitié du tiers",
        resume: "Il reste un tiers du gâteau, et tu n'en veux que la moitié. Quelle part du gâteau entier vas-tu manger ? Coupe une part déjà coupée, et regarde."
      },
      {
        id: "parts8",
        numero: "Étape 8",
        titre: "Combien de verres dans la bouteille ?",
        resume: "Une bouteille de deux litres, des verres d'un quart de litre. Combien de verres peux-tu remplir ? Verse, compte, puis cherche le calcul qui donne ce nombre d'un seul coup."
      },
      {
        // Les deux suivantes, le 15 décembre 2026 au matin : deux manques du parcours de 6e.
        id: "parts9",
        numero: "Étape 9",
        titre: "Dix parts, cent parts",
        resume: "Léo a mangé 3 carrés d'une tablette de 10, soit 0,3 de la tablette. Zoé a colorié 25 cases d'une grille de 100, soit 0,25 de la grille. 25 est plus grand que 3 : Zoé en a-t-elle donc plus ?"
      },
      {
        id: "parts10",
        numero: "Étape 10",
        titre: "Sept tiers",
        resume: "Sept galettes pour trois enfants, à partager équitablement, sans miettes. Chacun en aura deux, et il en restera une. Mais combien de galettes chacun, en tout ? Un nombre qui ne tombe pas juste reste un nombre."
      }
    ],
  },
  {
    cle: "zero",
    nom: "Sous zéro",
    episodes: [
      {
        id: "zero1",
        numero: "Étape 1",
        titre: "Le parking du sous-sol",
        resume: "Dans l'ascenseur, le bouton 0 est celui de la rue. Mais il y a des boutons en dessous. Descends au parking, et cherche comment numéroter les étages sous la rue."
      },
      {
        id: "zero2",
        numero: "Étape 2",
        titre: "Plus froid que froid",
        resume: "Deux thermomètres dehors, un matin d'hiver. L'un marque −2 °C, l'autre −10 °C. Lequel est à l'endroit le plus froid ? Range les thermomètres du plus froid au plus chaud."
      },
      {
        id: "zero3",
        numero: "Étape 3",
        titre: "L'ascenseur",
        resume: "Tu pars du deuxième sous-sol et tu montes de cinq étages. Où arrives-tu ? Chaque calcul est un trajet : pilote l'ascenseur, puis devine l'arrivée avant qu'il s'arrête."
      },
      {
        id: "zero4",
        numero: "Étape 4",
        titre: "La bataille navale",
        resume: "Deux droites graduées se croisent, et la mer devient un quadrillage. Un bateau se cache à gauche du zéro, un autre en dessous. Trouve les deux nombres qui disent où tirer."
      },
      {
        id: "zero5",
        numero: "Étape 5",
        titre: "Rendre une dette",
        resume: "Tu dois trois billes à une amie. Elle te dit : « Je t'enlève cette dette. » Te voilà plus riche sans avoir rien reçu. Enlever une dette, est-ce gagner ? Cherche la règle."
      },
      {
        id: "zero6",
        numero: "Étape 6",
        titre: "Le miroir du zéro",
        resume: "Pose un miroir sur le zéro de la droite graduée. Le 4 voit son reflet de l'autre côté, aussi loin que lui. Trouve le reflet de chaque nombre, puis ajoute un nombre et son reflet."
      },
      {
        id: "zero7",
        numero: "Étape 7",
        titre: "Moins par moins",
        resume: "Un film montre un ascenseur qui descend. Passe le film à l'envers : que fait l'ascenseur ? Avec des trajets et des films, cherche le signe d'un produit."
      },
      {
        id: "zero8",
        numero: "Étape 8",
        titre: "Entre deux crochets",
        resume: "Le thermostat accepte toutes les températures de 18 à 22 °C, bornes comprises. Comment écrire d'un coup tous ces nombres, décimales incluses, sans en oublier un ? Deux crochets suffisent, à condition de savoir dans quel sens les tourner."
      },
      {
        id: "zero9",
        numero: "Étape 9",
        titre: "La distance, sans le signe",
        resume: "Sur la droite graduée, −7 et 7 sont tous deux à 7 pas du zéro : la distance ignore le signe. Quels nombres sont à moins de 2 pas de 5 ? Et à moins de 2 pas de −5 ? Cherche une écriture qui dise une distance sans savoir d'avance de quel côté on est."
      }
    ],
  },
  {
    cle: "recette",
    nom: "La même recette",
    episodes: [
      {
        id: "recette1",
        numero: "Étape 1",
        titre: "Des crêpes pour douze",
        resume: "La recette est écrite pour quatre, et vous êtes douze à table. Que faut-il tripler, et que faut-il laisser tel quel ? La farine, les œufs… et le temps de cuisson d'une crêpe ?"
      },
      {
        id: "recette2",
        numero: "Étape 2",
        titre: "Le nombre caché",
        resume: "Au marché, l'ardoise donne le prix de 2 kg, de 3 kg et de 5 kg de pommes. Tu en veux 7 kg, et ce n'est pas écrit. Combien vas-tu payer ? Un seul nombre suffit pour remplir toute la ligne des prix."
      },
      {
        id: "recette3",
        numero: "Étape 3",
        titre: "La carte au 1/25 000",
        resume: "Sur la carte de randonnée, le refuge est à 4 cm du parking. À quelle distance est-il en vrai ? Mesure sur le papier, et trouve la distance sur le terrain."
      },
      {
        id: "recette4",
        numero: "Étape 4",
        titre: "La quatrième case",
        resume: "Un tableau de quatre cases : trois sont remplies, une est vide. Les nombres ne tombent pas juste, impossible de doubler ou de tripler. Cherche le calcul qui remplit la case à tous les coups."
      },
      {
        id: "recette5",
        numero: "Étape 5",
        titre: "Vingt pour cent de plus",
        resume: "Le paquet de céréales annonce « 20 % de produit en plus ». L'ancien paquet pesait 500 g. Combien de grammes en plus, et par quel nombre multiplier l'ancienne masse ?"
      },
      {
        id: "recette6",
        numero: "Étape 6",
        titre: "Les soldes qui mentent",
        resume: "Un prix monte de 20 %, puis baisse de 20 %. Retour au prix de départ ? Fais le calcul sur une étiquette, et prépare-toi à une surprise."
      },
      {
        id: "recette7",
        numero: "Étape 7",
        titre: "Le lièvre et le chronomètre",
        resume: "Le lièvre fait un sprint, la tortue une randonnée. Pour savoir qui va le plus vite, une distance ne suffit pas, une durée non plus. Chronomètre en main, cherche le nombre qui les départage."
      },
      {
        id: "recette8",
        numero: "Étape 8",
        titre: "La droite qui passe par zéro",
        resume: "Place sur un graphique le prix de 1, 2, 3 et 5 kg de pommes. Les points s'alignent, et la ligne passe par un point bien précis. Cherche pourquoi, et ce que sa pente raconte."
      },
      {
        id: "recette9",
        numero: "Étape 9",
        titre: "Le chemin du retour",
        resume: "Un jean augmente de 25 %, puis le vendeur promet une remise qui ramène au prix de départ. Il propose 25 % : est-ce le bon chiffre ? Trouve par quel nombre on multiplie pour monter, puis par lequel il faut multiplier pour redescendre exactement."
      }
    ],
  },
  {
    cle: "briques",
    nom: "Les briques",
    episodes: [
      {
        id: "briques1",
        numero: "Étape 1",
        titre: "Les tablettes de chocolat",
        resume: "Douze carrés de chocolat. Combien de tablettes rectangulaires différentes peux-tu former ? Et avec treize carrés ? Range, compte les rangées, note tout."
      },
      {
        id: "briques2",
        numero: "Étape 2",
        titre: "Les nombres têtus",
        resume: "Certains nombres de carrés ne donnent qu'une seule tablette : une longue barre, rien d'autre. Fais la chasse à ces têtus, de 2 à 30."
      },
      {
        id: "briques3",
        numero: "Étape 3",
        titre: "La passoire",
        resume: "Une grille des nombres de 1 à 100. Barre les multiples de 2, sauf 2. Puis ceux de 3, sauf 3. Continue. Quels nombres passent à travers la passoire ?"
      },
      {
        id: "briques4",
        numero: "Étape 4",
        titre: "Coup d'œil",
        resume: "5 172 carrés de chocolat à partager en trois : est-ce que ça tombe juste ? Pas besoin de poser la division. Cherche les indices qui se lisent dans les chiffres."
      },
      {
        id: "briques5",
        numero: "Étape 5",
        titre: "Casser jusqu'au bout",
        resume: "Casse 60 en deux nombres qui se multiplient, puis recasse chaque morceau, jusqu'à ne plus pouvoir. Recommence en cassant autrement. Que remarques-tu à la fin ?"
      },
      {
        id: "briques6",
        numero: "Étape 6",
        titre: "Le plus grand carreau",
        resume: "Un sol de 180 cm sur 240 cm, à couvrir de carreaux carrés tous pareils, sans en couper un seul. Quel est le plus grand carreau possible ?"
      },
      {
        id: "briques7",
        numero: "Étape 7",
        titre: "Les deux phares",
        resume: "Un phare clignote toutes les 6 secondes, l'autre toutes les 8 secondes. Ils viennent de s'allumer ensemble. Dans combien de temps cela se reproduira-t-il ?"
      },
      {
        id: "briques8",
        numero: "Étape 8",
        titre: "Jamais deux sans trois",
        resume: "Deux nombres impairs ajoutés donnent-ils toujours un nombre pair ? Trois nombres qui se suivent cachent-ils toujours un multiple de 3 ? Essayer cent fois ne prouve rien : cherche une raison qui marche à tous les coups."
      },
      {
        // Ajoutée le 15 décembre 2026 au matin : un manque du parcours de 6e.
        id: "briques9",
        numero: "Étape 9",
        titre: "Deux cents minutes",
        resume: "Le film dure 200 minutes et commence à 20 h 45. Finira-t-il avant minuit ? 200 minutes, est-ce 2 heures, 3 heures, ou autre chose ? Une division, avec son reste, donne la réponse."
      }
    ],
  },
  {
    cle: "geants",
    nom: "Géants et minuscules",
    episodes: [
      {
        id: "geants1",
        numero: "Étape 1",
        titre: "L'échiquier du roi",
        resume: "Un grain de riz sur la première case, deux sur la deuxième, quatre sur la troisième : on double à chaque case. Combien de grains faut-il pour la 64e, la dernière ? Parie, puis compte."
      },
      {
        id: "geants2",
        numero: "Étape 2",
        titre: "Le petit chiffre en l'air",
        resume: "Sur une page de cahier, un 2 de taille normale, avec un petit 5 accroché en haut à droite. Ce n'est pas une faute : c'est un calcul, écrit en raccourci. Combien vaut-il ?"
      },
      {
        id: "geants3",
        numero: "Étape 3",
        titre: "Compter les zéros",
        resume: "Mille, un million, un milliard : combien de zéros derrière le 1 ? Et que deviennent les zéros quand on multiplie un million par mille ?"
      },
      {
        id: "geants4",
        numero: "Étape 4",
        titre: "Le voyage du zoom",
        resume: "Colle ton œil sur ta règle : 1 mm entre deux petits traits. Recule : un grand pas, 1 m. Recule encore : 1 km. Combien de millimètres y a-t-il dans 1 km ? Parie, puis monte les marches."
      },
      {
        id: "geants5",
        numero: "Étape 5",
        titre: "Les minuscules",
        resume: "Le zoom repart dans l'autre sens : dix fois plus près, encore dix fois. Un cheveu, une cellule, un atome. Comment écrire ces tailles sans aligner des zéros après la virgule ?"
      },
      {
        id: "geants6",
        numero: "Étape 6",
        titre: "Empiler les exposants",
        resume: "Multiplier 10³ par 10⁴, diviser 10⁷ par 10², mettre 10² au carré : faut-il vraiment écrire tous les zéros ? Cherche les raccourcis, et vérifie-les."
      },
      {
        id: "geants7",
        numero: "Étape 7",
        titre: "Le nombre en valise",
        resume: "De la Terre au Soleil : environ 150 000 000 km. Une bactérie : environ 0,000 002 m. Trouve une façon d'écrire ces nombres qui tienne en quelques signes et qui se compare d'un coup d'œil."
      },
      {
        id: "geants8",
        numero: "Étape 8",
        titre: "À la louche",
        resume: "Combien de fois ton cœur bat-il en un an ? Pas de calculatrice : des nombres ronds et des puissances de dix suffisent pour trouver le bon ordre de grandeur."
      },
      {
        // Ajoutée le 14 décembre 2026, au bout de l'île : une notion de 4e que la carte n'avait pas.
        id: "geants9",
        numero: "Étape 9",
        titre: "Du nano au giga",
        resume: "Au microscope électronique, une bactérie mesure 2 µm de long et un virus 100 nm. À lire les nombres seuls, 100 écrase 2. Combien de ces virus, mis bout à bout, font la longueur de la bactérie ?"
      },
      {
        // Ajoutée le 14 décembre 2026, au bout de l'île : un talon de seconde reçoit son étape.
        id: "geants10",
        numero: "Étape 10",
        titre: "Les chiffres qui comptent",
        resume: "Ta calculatrice écrit π = 3,141592654. Archimède, lui, n'était sûr que de 3,14. Combien de chiffres garder d'un nombre, d'une mesure, d'un résultat ? Arrondis, encadre, et compte les chiffres qui disent vraiment quelque chose.",
      },
      {
        // Ajoutée le 15 décembre 2026 au matin : un manque du parcours de 6e.
        id: "geants11",
        numero: "Étape 11",
        titre: "Huit milliards",
        resume: "Le compteur de la population mondiale affiche 8231456789, sans un espace. Huit cents millions ? Huit milliards ? Quatre-vingts milliards ? Avant de lire un grand nombre, il faut savoir où couper."
      }
    ],
  },
  {
    cle: "racine",
    nom: "Le côté du carré",
    episodes: [
      {
        id: "racine1",
        numero: "Étape 1",
        titre: "La corde à treize nœuds",
        resume: "Une corde, treize nœuds, douze intervalles égaux. Tends-la en triangle, avec trois, quatre et cinq intervalles. Un de ses coins est spécial. Lequel, et à quoi peut-il servir sur un chantier ?"
      },
      {
        id: "racine2",
        numero: "Étape 2",
        titre: "Le chemin à l'envers",
        resume: "Un carré de 5 de côté compte 25 carreaux : facile. Fais le chemin à l'envers. Un carré de 49 carreaux : combien de côté ? Et un carré de 144 ?"
      },
      {
        id: "racine3",
        numero: "Étape 3",
        titre: "Le carré penché",
        resume: "Sur la planche à clous, tends un élastique en carré penché, d'un clou à son voisin en diagonale. Compte ses carreaux : il en couvre exactement 2. Mais alors, combien mesure son côté ?"
      },
      {
        id: "racine4",
        numero: "Étape 4",
        titre: "Entre 1,4 et 1,5",
        resume: "Le côté du carré de 2 carreaux n'est ni 1, ni 2. Essaie 1,4 : trop petit. Essaie 1,5 : trop grand. Resserre l'étau, une décimale après l'autre."
      },
      {
        id: "racine5",
        numero: "Étape 5",
        titre: "Le nombre qui ne finit pas",
        resume: "Tu as resserré l'étau dix fois, et les décimales continuent. Existe-t-il une fraction qui tombe pile ? Suis le raisonnement pas à pas, jusqu'à une impossibilité."
      },
      {
        id: "racine6",
        numero: "Étape 6",
        titre: "Sortir du carré",
        resume: "Un carré de 50 carreaux : son côté n'est pas un nombre entier. Mais ce grand carré se découpe en 25 petits carrés de 2 carreaux. Que dit ce découpage sur son côté ?"
      },
      {
        id: "racine7",
        numero: "Étape 7",
        titre: "Le piège de l'addition",
        resume: "Un carré de 9 carreaux et un carré de 16 carreaux. On réunit tous leurs carreaux en un seul grand carré. Son côté mesure-t-il 3 + 4 ? Compte avant de répondre."
      },
      {
        id: "racine8",
        numero: "Étape 8",
        titre: "L'escargot",
        resume: "Un triangle rectangle, puis un autre posé sur le premier, puis un autre encore : la figure s'enroule comme une coquille. Avec une règle et une équerre, construis des longueurs qu'aucune graduation ne donne."
      },
      {
        id: "racine9",
        numero: "Étape 9",
        titre: "Un tiers n'a pas de virgule",
        resume: "Un tiers, c'est 0,333… et ça ne s'arrête jamais : aucun nombre à virgule ne vaut exactement un tiers. Pourtant un quart, lui, s'écrit 0,25. Range les nombres en familles emboîtées, des entiers jusqu'à √2 : où chacun s'arrête-t-il ?"
      }
    ],
  },
];
