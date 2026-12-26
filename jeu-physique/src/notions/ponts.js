/*
  LES PONTS ENTRE DISCIPLINES
  ===========================
  Un pont relie deux notions de disciplines (ou de domaines) différents, avec la phrase qui
  dit pourquoi : [clé, clé, phrase]. C'est le pari de Jérôme (4 décembre 2026) : si les
  liens entre maths, physique et chimie sont architecturés, des notions d'après le bac se
  relient bien plus tôt. Les ponts ne sont pas des « avant » : on ne demande rien, on
  montre que c'est la même idée vue d'une autre île.

  Les phrases sont relues avec la même exigence que les cartes : un nombre cité est vérifié.
*/
export const PONTS = [
  // ---- La proportionnalité, partout
  ["proportionnalite", "loi-de-hooke", "Deux fois plus de masse, deux fois plus d'allongement : la loi de Hooke est une situation de proportionnalité, le coefficient s'appelle la raideur."],
  ["fonction-lineaire", "loi-d-ohm", "U = R × I est une fonction linéaire : la résistance est le coefficient directeur de la droite tension-intensité."],
  ["coefficient-proportionnalite", "masse-volumique", "La masse volumique est le coefficient qui relie la masse au volume : c'est le nombre caché de la recette, pour la matière."],
  ["grandeur-quotient", "intensite", "Une intensité est un débit de charges, comme une vitesse est un débit de distance : des grandeurs quotients, toutes."],
  ["produit-en-croix", "proportions-reaction", "Les proportions d'une réaction se lisent comme une recette : le produit en croix donne ce qu'il faut de chaque réactif."],
  ["proportionnalite", "compter-en-pesant", "Compter des clous en les pesant, c'est de la proportionnalité : la chimie compte ses atomes exactement comme ça."],
  ["echelle", "systeme-solaire-echelle", "Mettre le système solaire à l'échelle, c'est appliquer un coefficient : une carte du ciel, comme une carte routière."],
  ["theoreme-thales", "tour-de-la-terre", "Ératosthène mesure la Terre avec une ombre et un angle : le même raisonnement que l'ombre de la pyramide."],

  // ---- Les puissances et les ordres de grandeur
  ["ordres-de-grandeur", "atome-presque-vide", "Un atome est cent mille fois plus grand que son noyau : sans les puissances de dix, ce vide est impossible à se figurer."],
  ["ecriture-scientifique", "mole", "Une mole, c'est 6,02 × 10²³ : la première raison d'exister de l'écriture scientifique, c'est de pouvoir écrire ce nombre."],
  ["ecriture-scientifique", "vitesse-de-la-lumiere", "3 × 10⁸ mètres par seconde : la vitesse de la lumière est le premier grand nombre qu'on écrit en notation scientifique."],
  ["echelle-logarithmique", "ph", "Le pH est une échelle logarithmique : une marche de plus, c'est dix fois plus d'ions. Les décibels font pareil pour le son."],
  ["echelle-logarithmique", "niveau-sonore-decibels", "Dix décibels de plus, dix fois plus de puissance : le niveau sonore compte les zéros, comme le pH. Un logarithme avant la lettre."],
  ["echelle-logarithmique", "decibels-bode", "Les décibels tassent l'échelle des gains comme le pH tasse celle des acides : un logarithme, pour voir petit et grand sur le même dessin."],

  // ---- L'exponentielle, la même courbe dans six îles
  ["decroissance-exponentielle", "demi-vie", "La demi-vie des noyaux est une décroissance exponentielle : la moitié, toujours la moitié, à chaque durée égale."],
  ["decroissance-exponentielle", "condensateur", "Un condensateur se vide comme un noyau se désintègre : la même courbe, avec une constante de temps à la place d'une demi-vie."],
  ["demi-vie", "condensateur", "Le condensateur a sa constante de temps comme le noyau a sa demi-vie : à chaque durée égale, il reste la même fraction de ce qu'il y avait."],
  ["decroissance-exponentielle", "temps-de-demi-reaction", "Le temps de demi-réaction d'une réaction d'ordre 1 est la demi-vie de la chimie : la même loi, la même courbe."],
  ["equation-y-prime-ay-b", "equilibre-thermique", "La tasse qui refroidit suit y′ = ay + b : la vitesse du refroidissement est proportionnelle à l'écart de température."],
  ["fonction-exponentielle", "facteur-de-boltzmann", "La probabilité qu'une particule ait une énergie E tombe comme e^(−E/kT) : l'exponentielle règle toute la physique statistique."],
  ["logarithme", "datation-carbone-14", "Dater un mammouth, c'est résoudre une exponentielle : il faut un logarithme pour sortir le temps de la formule."],
  ["logarithme", "potentiel-nernst", "La loi de Nernst met un logarithme des concentrations dans la tension d'une pile : le pH et la pile parlent la même langue."],
  ["suite-geometrique", "croissance-exponentielle", "Une suite géométrique est une exponentielle qui avance par pas entiers : les intérêts composés, année après année."],

  // ---- Les vecteurs et les forces
  ["coordonnees-vecteur", "vecteur-vitesse", "Le vecteur vitesse a deux coordonnées et une longueur : la flèche de la carte au trésor, posée sur une chronophotographie."],
  ["proportionnalite", "energie-changement-d-etat", "Deux fois plus de glace, deux fois plus d'énergie pour la fondre : l'énergie de fusion est proportionnelle à la masse, 334 kJ par kilogramme."],
  ["courbe-d-une-fonction", "caracteristique-dipole", "La caractéristique d'un dipôle est la courbe d'une fonction : la tension entre, le courant sort. Une droite pour la résistance, une courbe pour la lampe."],
  ["somme-vecteurs", "force-vecteur", "Deux forces s'ajoutent comme deux vecteurs : bout à bout. La règle du parallélogramme est la même en physique et en maths."],
  ["produit-scalaire", "travail-force", "Le travail d'une force est un produit scalaire : seule compte la part de la force dans la direction du déplacement."],
  ["vecteur-deplacement", "odometrie", "Un robot qui compte ses tours de roue additionne des vecteurs déplacement : c'est ainsi qu'il sait où il est."],
  ["equation-droite", "predire-avec-une-droite", "Prédire avec une droite, c'est choisir la pente et l'ordonnée à l'origine qui collent le mieux au nuage de points."],
  ["colinearite", "espace-vectoriel", "Deux vecteurs colinéaires sont la première famille liée qu'on rencontre : l'algèbre linéaire commence sur les rails."],

  // ---- Les dérivées et le mouvement
  ["vitesse-instantanee", "vitesse-positions", "La vitesse lue image par image est une vitesse moyenne sur un intervalle très court : la dérivée est au bout de ce zoom."],
  ["nombre-derive", "acceleration", "L'accélération est la dérivée de la vitesse, qui est la dérivée de la position : deux fois le nombre de la pente."],
  ["integrale-aire", "chute-carre-du-temps", "La distance parcourue est l'aire sous la courbe de vitesse : pour une chute, un triangle, d'où le carré du temps."],
  ["theoreme-fondamental-analyse", "energie-ressort", "L'énergie d'un ressort est l'aire sous la droite de Hooke, ½ k x² : intégrer la force donne l'énergie."],
  ["optimisation", "moindre-action", "Chercher la plus grande boîte et chercher le chemin de moindre action, c'est le même geste : annuler une dérivée."],
  ["equation-differentielle", "deuxieme-loi-newton", "F = m a est une équation différentielle : elle dit comment la vitesse change, et il faut l'intégrer pour avoir la trajectoire."],
  ["derivee-sin-cos", "periode-masse-ressort", "Un ressort oscille en sinus parce que la dérivée seconde du sinus est l'opposé du sinus : la loi de Hooke en équation."],
  ["gradient", "champ-electrique", "Le champ électrique est l'opposé du gradient du potentiel : la flèche qui descend le plus vite la colline électrique."],
  ["descente-de-gradient", "reduire-l-erreur", "Une IA apprend en descendant le gradient de son erreur : chaque pas suit la pente la plus raide vers le bas."],
  ["methode-euler", "boucle-de-retroaction", "Un robot qui corrige sa route à chaque tour de boucle avance comme la méthode d'Euler : un petit pas, puis on recalcule."],

  // ---- La trigonométrie et les ondes
  ["sinus-hauteur", "mouvement-circulaire", "La hauteur d'une nacelle de grande roue dessine un sinus : la projection d'un mouvement circulaire est une oscillation."],
  ["fonction-periodique", "onde-propagation", "Une onde est une fonction périodique dans le temps et dans l'espace : la vague de la grande roue, qui en plus voyage."],
  ["amplitude-periode-phase", "interferences", "Deux ondes s'ajoutent ou s'annulent selon leur phase : les interférences sont une addition de sinus décalés."],
  ["harmoniques", "onde-stationnaire", "Une corde vibre sur sa note et ses harmoniques : les modes de la corde sont la série de Fourier avant la lettre."],
  ["corde-vibrante-fonction", "onde-stationnaire", "C'est pour décrire la corde vibrante qu'Euler et d'Alembert ont eu besoin de l'idée de fonction : la physique a inventé l'outil."],
  ["forme-exponentielle", "filtre-rc", "Une tension qui oscille s'écrit comme un nombre complexe qui tourne : les calculs de filtres deviennent des divisions."],
  ["transformee-fourier", "heisenberg", "Une onde courte a un spectre large : l'inégalité de Heisenberg est une propriété de la transformée de Fourier, pas une bizarrerie."],
  ["radian", "angles-et-boucles-robot", "Un robot qui tourne compte en degrés, le mathématicien en radians : l'arc parcouru par la roue, divisé par le rayon."],

  // ---- Les probabilités et la matière
  ["demi-vie-hasard", "demi-vie", "Mille dés dont on retire les six à chaque lancer : la pile fond de moitié à chaque tour, exactement comme les noyaux radioactifs."],
  ["frequences-stabilisation", "agitation-thermique", "La température est une moyenne sur des milliards de grains qui gigotent : c'est parce que les fréquences se stabilisent qu'elle a un sens."],
  ["denombrement", "entropie-statistique", "L'entropie compte les façons d'être en désordre : S = k ln W, et W est un dénombrement."],
  ["loi-binomiale", "rapport-signal-bruit", "Moyenner cent mesures divise le bruit par dix : la racine carrée de la loi binomiale, au service de la mesure."],
  ["lois-a-densite", "fonction-d-onde", "Le carré de la fonction d'onde est une densité de probabilité : la règle de Born est une loi à densité."],
  ["probabilites-conditionnelles", "modeles-de-langage", "Un modèle de langage calcule la probabilité du mot suivant sachant les précédents : une probabilité conditionnelle géante."],
  ["moyenne", "erreurs-de-mesure", "Un capteur ment un peu, dans un sens puis dans l'autre : la moyenne de plusieurs mesures ment moins."],
  ["correlation-causalite", "erreurs-biais", "Une IA apprend des corrélations, jamais des causes : c'est pour ça qu'elle se trompe avec aplomb."],

  // ---- La géométrie et la matière
  ["pavages", "reseau-cristallin", "Un cristal est un pavage de l'espace : la maille se répète comme le motif d'un carrelage, sans trou."],
  ["sphere", "empilements-compacts", "Empiler des oranges, c'est de la géométrie de sphères : 74 % de l'espace au mieux, le reste est du vide."],
  ["symetrie-axiale", "chiralite", "Une molécule chirale est son image dans un miroir sans pouvoir se superposer à elle : la symétrie axiale, en trois dimensions."],
  ["groupe", "groupes-d-espace", "Les symétries d'un cristal forment un groupe, et il n'y en a que 230 possibles : l'algèbre dit ce que la nature peut construire."],
  ["theoreme-pythagore", "milieu-distance-repere", "La distance entre deux points d'un repère, c'est Pythagore appliqué aux coordonnées."],
  ["coniques", "orbites-ellipses", "Les orbites des planètes sont des ellipses, et une ellipse est un cône coupé : Apollonios avait l'outil deux mille ans avant Kepler."],
  ["triangle-rectangle-cercle", "table-des-cordes", "La table des cordes d'Hipparque est la première table trigonométrique : un angle au centre, une corde, un triangle dans le cercle."],

  // ---- Le calcul littéral et la chimie
  ["equation-premier-degre", "equilibrer-une-equation", "Équilibrer une réaction, c'est résoudre un petit système : autant d'atomes de chaque sorte à gauche qu'à droite."],
  ["identites-remarquables", "second-degre", "Le discriminant sort d'une identité remarquable : mettre le trinôme sous forme canonique, c'est reconnaître (x + b)²."],
  ["nombre-inconnu", "reactif-limitant", "Trouver ce qui manque pour finir la recette, c'est trouver un nombre inconnu : le réactif limitant est un sac mystère."],

  // ---- L'électricité et les fluides
  ["tension", "pression-profondeur", "La tension est une hauteur de chute pour les charges, comme la pression est une hauteur d'eau : deux façons de dire « d'où ça pousse »."],
  ["intensite", "conservation-du-debit", "Ce qui entre dans un nœud en ressort : la loi des nœuds de l'électricité est la conservation du débit d'un fluide."],
  ["loi-d-ohm", "viscosite", "Un tuyau fin résiste à l'eau comme un fil fin résiste au courant : la loi de Poiseuille est la loi d'Ohm des fluides."],
  ["effet-joule", "travail-chaleur", "Le fil qui chauffe et le fouet de Joule racontent la même chose : de l'énergie qui finit en chaleur."],

  // ---- L'information, le hasard et l'arithmétique
  ["congruences", "chiffrement-par-substitution", "Décaler l'alphabet de trois, c'est additionner 3 modulo 26 : César faisait des congruences sans le savoir."],
  ["rsa", "cle-publique", "Le cadenas d'Internet est une multiplication modulo un nombre géant, facile à faire et presque impossible à défaire."],
  ["bit", "transistor", "Un bit est un transistor ouvert ou fermé : toute l'informatique repose sur un robinet à électrons qui ne connaît que deux positions."],
  ["implication-reciproque", "portes-logiques", "Une porte ET, une porte OU, une porte NON : la logique des mathématiciens, gravée dans le silicium."],
  ["dichotomie", "index", "Un index de base de données cherche comme on devine un nombre : en coupant en deux, vingt fois pour un million de lignes."],
  ["graphes", "routage", "Internet est un graphe : les routeurs sont ses sommets, et chaque paquet y cherche un chemin."],
  ["graphes", "pagerank", "Le web est un graphe dont les pages sont les sommets et les liens les arêtes : le classement des pages est un vecteur propre de sa matrice."],
  ["recurrence", "recursivite", "Une fonction récursive se prouve par récurrence : si elle marche au rang n, elle marche au rang n + 1."],
  ["denombrement", "problemes-np", "Le voyageur de commerce a (n − 1)!/2 tournées possibles : avec vingt villes, soixante millions de milliards. Dénombrer dit pourquoi la machine cale."],
  ["vitesse-du-son", "capteur-ultrasons", "Le capteur à ultrasons mesure une durée et la multiplie par la vitesse du son : 340 mètres par seconde, aller-retour."],
  ["boucle-de-retroaction", "pid", "Le correcteur PID est la boucle de rétroaction du robot, écrite proprement : proportionnel, intégral, dérivé."],
  ["recueillir-donnees", "table", "Un tableau de base de données est le sondage de la cantine, rangé pour qu'une machine le lise."],
  ["pourcentage", "ventes-tva", "La TVA est un pourcentage qu'on ajoute, la remise un pourcentage qu'on retire : les soldes qui mentent, à la caisse."],

  // ---- L'atome, le noyau et le quantique
  ["spectres-de-raies", "niveaux-d-energie", "Chaque raie d'un spectre est un saut entre deux marches de l'atome : le code-barres des étoiles est un escalier."],
  ["test-de-flamme", "spectres-de-raies", "La couleur d'une flamme et le spectre d'une étoile sont la même signature : chaque élément a ses raies."],
  ["periode-masse-ressort", "liaison-ressort", "Une liaison chimique vibre comme un ressort : sa raideur se mesure à la lumière infrarouge qu'elle absorbe."],
  ["onde-stationnaire", "puits-infini", "La particule dans une boîte a les mêmes niveaux que la corde entre ses deux chevalets : des ondes stationnaires."],
  ["energie-relativiste", "energie-de-liaison", "La masse qui manque à un noyau est de l'énergie : E = mc² pèse les liaisons nucléaires."],
  ["fonction-d-onde", "orbitales-atomiques", "Une orbitale est une fonction d'onde d'électron : la forme du nuage, c'est là où la probabilité est grande."],
  ["pile-deux-metaux", "pile-chimie", "La pile du physicien et celle du chimiste sont la même : deux métaux, un acide, des électrons qui préfèrent un côté."],
  ["electrolyse-de-l-eau", "electrolyse", "Les bulles de 1800 et l'électrolyse de terminale sont la même expérience : du courant qui défait une molécule."],

  // ---- Deux notions de 4e arrivées avec leur étape (14 décembre 2026). En fin de liste, pour ne
  // rien changer aux lanternes que les ponts du dessus ont déjà allumées.
  ["unites-longueur", "annee-lumiere", "L'année-lumière est une unité de longueur, comme le kilomètre, en bien plus grand : 1 année-lumière vaut 9,46 × 10¹² km, comme 1 km vaut 1 000 m. Changer d'unité, c'est multiplier."],
  ["formes-conversions-energie", "combustion", "Une combustion est une conversion d'énergie : l'énergie chimique du combustible devient chaleur et lumière, et le carbone qu'il contient part dans l'air en dioxyde de carbone."],

  // ---- Le catalogue de la V3 et de la V4 (24/12/2026) : les ponts des talons neufs. Aucun ne relie encore deux étapes ; ils
  // attendent les cartes. Chaque phrase est à relire avec l'exigence des cartes avant de se montrer.
  ["barycentre", "centre-de-gravite-et-basculement", "Le centre de gravité d'un objet est le barycentre de ses masses : le même calcul de moyenne pondérée, en géométrie et à l'atelier."],
  ["taux-d-accroissement", "vitesse-positions", "Une vitesse moyenne est un taux d'accroissement : la distance parcourue divisée par la durée, la pente entre deux points du graphique."],
  ["faux-positifs-sensibilite", "imagerie-medicale", "Un examen médical a ses faux positifs et ses faux négatifs : sa sensibilité et sa spécificité se lisent dans un tableau croisé."],
  ["modele-de-malthus", "demi-vie", "Une population qui croît et un noyau qui se désintègre suivent la même équation, y′ = ay : seul le signe de a change."],
  ["fonction-reciproque", "ph-logarithme", "Le logarithme défait la puissance de dix : passer de la concentration au pH, puis du pH à la concentration, c'est utiliser une fonction et sa réciproque."],
  ["topographie", "triangulation-meridien", "Le géomètre sur son chantier refait, en petit, la triangulation de Delambre et Méchain : un côté mesuré, des angles, et la trigonométrie fait le reste."],
  ["vitesse-de-coupe", "radian", "La vitesse de coupe d'un outil est celle d'un point du cercle : le rayon multiplié par la vitesse angulaire, comptée en radians par seconde."],
  ["glucides", "photosynthese-bilan", "Le glucose que la photosynthèse fabrique est le premier des glucides : l'énergie du Soleil, mise en réserve dans des liaisons chimiques."],
  ["fermentations", "catalyse-enzymes", "La levure fermente grâce à ses enzymes : des catalyseurs que le vivant fabrique, et que trop de chaleur détruit."],
  ["cristaux-liquides", "polarisation", "Un écran à cristaux liquides tourne la polarisation de la lumière entre deux filtres croisés : pixel par pixel, il laisse passer ou il éteint."],
  ["accumulateurs", "stockage-de-l-energie", "Une batterie stocke l'énergie sous forme chimique, un barrage sous forme mécanique : le rendement de l'aller-retour les départage."],
  ["coefficient-de-correlation", "ajustement-d-un-modele", "Ajuster une droite à des mesures, c'est la régression des statisticiens : le physicien y ajoute l'incertitude de chaque point."],
  ["densite-de-probabilite", "orbitales-atomiques", "Le carré de la fonction d'onde est une densité de probabilité : une orbitale dit où l'électron a des chances d'être, pas où il est."],
  ["marche-aleatoire", "mouvement-brownien", "Le grain de pollen de Brown fait une marche aléatoire : après n chocs, il s'est éloigné comme la racine carrée de n."],
  ["loi-normale", "distribution-de-maxwell", "Chaque composante de la vitesse d'une molécule suit une loi normale : la distribution de Maxwell est une courbe en cloche à trois dimensions."],
  ["divergence-et-rotationnel", "equations-de-maxwell", "Les quatre équations de Maxwell s'écrivent avec une divergence et un rotationnel : deux pour le champ électrique, deux pour le champ magnétique."],
  ["transformee-de-laplace", "fonction-de-transfert", "La fonction de transfert d'un circuit est le rapport de deux transformées de Laplace : celle de la sortie, divisée par celle de l'entrée."],
  ["edo-lineaire-d-ordre-2", "circuit-rlc", "Un circuit RLC et une masse au bout d'un ressort obéissent à la même équation du second ordre : l'inductance joue la masse, la résistance le frottement."],
  ["oscillateur-harmonique", "liaison-ressort", "Une liaison chimique vibre comme un ressort : sa raideur et les masses des deux atomes fixent la fréquence que l'infrarouge absorbe."],
  ["potentiels-thermodynamiques", "enthalpie-libre", "L'enthalpie libre des chimistes est un potentiel thermodynamique : à température et pression fixées, c'est elle qui diminue jusqu'à l'équilibre."],
  ["espaces-hermitiens", "postulats-de-la-mecanique-quantique", "En mécanique quantique, un état est un vecteur d'un espace hermitien, et une grandeur mesurable un opérateur dont les valeurs propres sont réelles."],
  ["groupe", "symetrie-moleculaire", "Les symétries d'une molécule forment un groupe : l'eau en a quatre, l'ammoniac six, et ce groupe dit quelles vibrations l'infrarouge peut voir."],
  ["fonction-de-partition", "constante-d-equilibre", "Une constante d'équilibre se calcule avec les fonctions de partition des molécules : la physique statistique explique la chimie."],
  ["statistiques-quantiques", "regles-de-remplissage", "Deux électrons ne peuvent pas occuper le même état : le principe de Pauli, qui range les électrons en couches, fait aussi la statistique de Fermi-Dirac."],
  ["diffraction-de-fraunhofer", "diffraction-rayons-x", "La figure de diffraction d'un cristal est la transformée de Fourier de son réseau : la même idée que pour une fente, à l'échelle des atomes."],
  ["champ-cristallin", "milieux-magnetiques", "Le champ cristallin dit combien d'électrons restent célibataires dans un complexe : c'est ce nombre qui décide s'il est attiré par un aimant."],
  ["corps-finis", "codes-correcteurs", "Les codes qui corrigent les erreurs d'un CD ou d'un QR code calculent dans un corps fini : ce sont les codes de Reed et Solomon, nés en 1960."],
  ["transformee-de-fourier-rapide", "analyse-spectrale", "Un analyseur de spectre calcule une transformée de Fourier rapide : sans cet algorithme de 1965, ni le MP3 ni le Wi-Fi."],
  ["geodesiques", "relativite-generale-apercu", "En relativité générale, un corps en chute libre suit une géodésique : la ligne la plus droite possible dans une géométrie que les masses ont courbée."],
];
