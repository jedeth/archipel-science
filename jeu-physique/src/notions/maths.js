/*
  LES NOTIONS DE MATHÉMATIQUES
  ============================
  Une notion par ligne : [clé, nom, domaine, cycle, avant].
    clé      un mot sans accent ni espace, stable pour toujours (on ajoute, on ne renomme pas) ;
    nom      ce qu'on dirait à un enfant ou à un étudiant, en une ligne ;
    domaine  un rayon du vocabulaire (vocabulaire.js, DOMAINES.maths) ;
    cycle    où le programme place la notion (vocabulaire.js, CYCLES) ;
    avant    les notions qu'il vaut mieux avoir rencontrées d'abord (facultatif, 0 à 3).
  Le niveau n'est pas une barrière : le jeu fait jouer en primaire des notions de 1re.

  Anneau 1 (primaire, collège) et anneau 2 (lycée) sont complets. L'anneau 3 (après le bac)
  est un horizon : une poignée de notions par grande idée, pour que les ponts existent déjà.
*/
export const MATHS = [
  // ---- Les nombres
  ["entiers", "Lire, écrire et ranger les nombres entiers", "nombres", "C2"],
  ["addition-soustraction", "Additionner et soustraire", "nombres", "C2", ["entiers"]],
  ["multiplication", "Multiplier : des rangées égales", "nombres", "C2", ["addition-soustraction"]],
  ["division-euclidienne", "La division euclidienne : quotient et reste", "nombres", "C3", ["multiplication"]],
  ["decimaux", "Les nombres décimaux : la virgule", "nombres", "C3", ["entiers"]],
  ["partage-egal", "Partager en parts égales", "nombres", "C2"],
  ["fraction-part", "Une fraction est une part : le nom d'une part", "nombres", "C3", ["partage-egal"]],
  ["fractions-egales", "Des fractions égales : la même part écrite autrement", "nombres", "C3", ["fraction-part"]],
  ["comparer-fractions", "Comparer deux fractions", "nombres", "C3", ["fractions-egales"]],
  ["fraction-droite-graduee", "Placer une fraction sur une droite graduée", "nombres", "C3", ["fraction-part"]],
  ["fraction-d-une-quantite", "Prendre une fraction d'une quantité", "nombres", "C3", ["fraction-part", "multiplication"]],
  ["fraction-quotient", "La fraction-quotient : 7/3, le nombre qui, multiplié par 3, donne 7", "nombres", "C3", ["fraction-part", "division-euclidienne"]],
  //   objet · cycle 3, 6e (programme de 2025). Ajoutée le 15/12/2026 avec son étape (parts10).
  ["addition-fractions", "Additionner des fractions de dénominateurs différents", "nombres", "C4", ["fractions-egales"]],
  ["multiplication-fractions", "Multiplier deux fractions", "nombres", "C4", ["fraction-d-une-quantite"]],
  ["division-fractions", "Diviser par une fraction, c'est multiplier par son inverse", "nombres", "C4", ["multiplication-fractions"]],
  ["nombres-negatifs", "Rencontrer les nombres négatifs : sous-sol, thermomètre, dette", "nombres", "C3", ["entiers"]],
  ["comparer-relatifs", "Comparer deux nombres relatifs", "nombres", "C4", ["nombres-negatifs"]],
  ["addition-relatifs", "Additionner deux nombres relatifs", "nombres", "C4", ["nombres-negatifs"]],
  ["soustraction-relatifs", "Soustraire, c'est ajouter l'opposé", "nombres", "C4", ["addition-relatifs"]],
  ["oppose-distance-zero", "L'opposé d'un nombre et sa distance à zéro", "nombres", "C4", ["nombres-negatifs"]],
  ["regle-des-signes", "La règle des signes : moins par moins", "nombres", "C4", ["soustraction-relatifs", "multiplication"]],
  ["doublement", "Doubler encore et encore : l'échiquier", "nombres", "C3", ["multiplication"]],
  ["notation-puissance", "La notation puissance : le petit chiffre en l'air", "nombres", "C4", ["multiplication"]],
  ["puissances-de-dix", "Les puissances de dix : compter les zéros", "nombres", "C4", ["notation-puissance"]],
  ["ordres-de-grandeur", "Les ordres de grandeur : de l'atome à la galaxie", "nombres", "C4", ["puissances-de-dix"]],
  ["exposants-negatifs", "Les exposants négatifs : les minuscules", "nombres", "C4", ["notation-puissance"]],
  ["regles-puissances", "Les règles de calcul sur les puissances", "nombres", "C4", ["notation-puissance"]],
  ["ecriture-scientifique", "L'écriture scientifique", "nombres", "C4", ["puissances-de-dix", "exposants-negatifs"]],
  // Ajoutée le 14 décembre 2026 (audit de la 4e), avec l'étape geants9 :
  //   objet · C4 « Les puissances de 10 sont d'abord introduites avec des exposants positifs, puis
  //   négatifs, afin de définir les préfixes de nano à giga et la notation scientifique. »
  //   (repères annuels de 4e, BOEN n° 22 du 29 mai 2019)
  ["prefixes-unites", "Les préfixes de nano à giga : un nom pour une puissance de dix", "nombres", "C4", ["puissances-de-dix", "exposants-negatifs"]],
  ["estimation","Estimer un ordre de grandeur sans calculatrice", "nombres", "C4", ["ordres-de-grandeur"]],
  ["triangle-3-4-5", "Le triangle 3-4-5 et la corde à treize nœuds", "nombres", "C3"],
  ["carres-parfaits", "Carrés parfaits et racines entières", "nombres", "C3", ["multiplication"]],
  ["racine-carree", "La racine carrée : le côté d'un carré d'aire donnée", "nombres", "C4", ["carres-parfaits"]],
  ["encadrer-racine", "Encadrer une racine entre deux décimaux", "nombres", "C4", ["racine-carree", "decimaux"]],
  ["irrationalite-racine-2", "√2 n'est pas une fraction", "nombres", "C4", ["racine-carree", "parite-demonstration"]],
  ["simplifier-racine", "Simplifier une racine : √50 = 5√2", "nombres", "C4", ["racine-carree"]],
  ["racine-d-une-somme", "√(a + b) n'est pas √a + √b", "nombres", "C4", ["racine-carree"]],
  ["nombres-reels", "Les nombres réels : la droite sans trou", "nombres", "2de", ["irrationalite-racine-2"]],
  // La seconde (11 décembre 2026) : les familles de nombres, les intervalles, la valeur absolue.
  ["ensembles-de-nombres", "Les familles de nombres : ℕ, ℤ, 𝔻, ℚ, ℝ, emboîtées", "nombres", "2de", ["nombres-reels", "fraction-part"]],
  ["intervalles", "Les intervalles : tous les nombres entre deux crochets", "nombres", "2de", ["nombres-reels"]],
  ["valeur-absolue", "La valeur absolue : la distance, sans le signe", "nombres", "2de", ["oppose-distance-zero"]],
  ["operations-sur-inegalites", "Additionner, multiplier une inégalité : le signe qui retourne", "nombres", "2de", ["inequations", "comparer-relatifs"]],
  //   loi · 2de « somme et produit d'inégalités, selon le signe » ; talon jusqu'au 14 décembre 2026, son étape : balance11
  ["arrondir-chiffres-significatifs", "Arrondir, encadrer, les chiffres significatifs : la précision qu'on a vraiment", "nombres", "2de", ["decimaux", "estimation"]],
  //   opération · 2de « encadrement décimal à 10⁻ⁿ près, arrondir avec un nombre de chiffres significatifs adapté » — pont vers la mesure en physique ; talon jusqu'au 14 décembre 2026, son étape : geants10

  // ---- La proportionnalité
  ["proportionnalite", "Reconnaître une situation de proportionnalité", "proportionnalite", "C3", ["multiplication"]],
  ["coefficient-proportionnalite", "Le coefficient de proportionnalité : le nombre caché", "proportionnalite", "C3", ["proportionnalite"]],
  ["echelle", "L'échelle d'une carte ou d'un plan", "proportionnalite", "C3", ["coefficient-proportionnalite"]],
  ["produit-en-croix", "La quatrième proportionnelle, le produit en croix", "proportionnalite", "C4", ["coefficient-proportionnalite"]],
  ["pourcentage", "Appliquer un pourcentage", "proportionnalite", "C4", ["fraction-d-une-quantite"]],
  ["evolutions-successives", "Enchaîner deux évolutions : les soldes qui mentent", "proportionnalite", "C4", ["pourcentage"]],
  ["taux-d-evolution", "Taux d'évolution, coefficient multiplicateur, évolution réciproque", "proportionnalite", "2de", ["evolutions-successives"]],
  ["grandeur-quotient", "Les grandeurs quotients : vitesse moyenne, débit, prix au kilo", "proportionnalite", "C4", ["proportionnalite"]],
  ["fonction-lineaire", "La fonction linéaire : une droite qui passe par zéro", "proportionnalite", "C4", ["coefficient-proportionnalite", "courbe-d-une-fonction"]],

  // ---- L'arithmétique
  ["multiples-diviseurs", "Multiples et diviseurs : les tablettes de chocolat", "arithmetique", "C3", ["multiplication"]],
  ["nombres-premiers", "Les nombres premiers : les briques qu'on ne casse plus", "arithmetique", "C3", ["multiples-diviseurs"]],
  ["crible-eratosthene", "Le crible d'Ératosthène", "arithmetique", "C3", ["nombres-premiers"]],
  ["criteres-divisibilite", "Les critères de divisibilité", "arithmetique", "C3", ["multiples-diviseurs"]],
  ["decomposition-facteurs-premiers", "Décomposer en facteurs premiers", "arithmetique", "C4", ["nombres-premiers"]],
  ["pgcd", "Le plus grand diviseur commun", "arithmetique", "C4", ["decomposition-facteurs-premiers"]],
  ["ppcm", "Le plus petit multiple commun", "arithmetique", "C4", ["decomposition-facteurs-premiers"]],
  ["parite-demonstration", "Pair, impair : premières démonstrations", "arithmetique", "C4", ["multiples-diviseurs"]],
  ["algorithme-euclide", "L'algorithme d'Euclide", "arithmetique", "C4", ["pgcd", "division-euclidienne"]],
  ["infinite-nombres-premiers", "Il y a une infinité de nombres premiers", "arithmetique", "Tle", ["nombres-premiers", "raisonnement-absurde"]],
  ["congruences", "Calculer modulo n : neuf plus cinq égale deux", "arithmetique", "TleX", ["division-euclidienne"]],
  ["criteres-par-congruences", "Les critères de divisibilité expliqués par les congruences", "arithmetique", "TleX", ["congruences", "criteres-divisibilite"]],
  ["bezout", "L'identité de Bézout", "arithmetique", "TleX", ["algorithme-euclide"]],
  ["theoreme-gauss", "Le théorème de Gauss", "arithmetique", "TleX", ["bezout"]],
  ["inverse-modulo", "L'inverse modulo n, quand n est premier", "arithmetique", "TleX", ["congruences", "bezout"]],
  ["petit-fermat", "Le petit théorème de Fermat", "arithmetique", "TleX", ["inverse-modulo"]],
  ["rsa", "Le chiffrement RSA", "arithmetique", "TleX", ["petit-fermat"]],

  // ---- Le calcul littéral
  ["expression-litterale", "Une expression avec des lettres", "calcul-litteral", "C4", ["nombre-inconnu"]],
  ["distributivite", "Développer : la distributivité, le champ coupé en deux", "calcul-litteral", "C4", ["expression-litterale"]],
  ["identite", "Une identité : une égalité vraie pour toutes les valeurs de la lettre ; un contre-exemple la réfute", "calcul-litteral", "C4", ["expression-litterale", "distributivite"]],
  //   objet · repères de 4e : la notion d'identité, prouvée par le calcul littéral, réfutée par un contre-exemple. Le
  //   dernier manque de l'audit de la 4e (14/12/2026), né le 15/12/2026 avec son étape (balance12).
  ["moins-devant-parenthese", "Le signe moins devant une parenthèse", "calcul-litteral", "C4", ["distributivite", "soustraction-relatifs"]],
  ["double-distributivite", "La double distributivité : les quatre parcelles", "calcul-litteral", "C4", ["distributivite"]],
  ["factoriser", "Factoriser : retrouver le côté partagé", "calcul-litteral", "C4", ["distributivite"]],
  ["identites-remarquables", "Les identités remarquables", "calcul-litteral", "C4", ["double-distributivite"]],
  ["reconnaitre-identite", "Reconnaître une identité remarquable dans une expression développée", "calcul-litteral", "C4", ["identites-remarquables"]],
  ["expressions-imbriquees", "Des parenthèses dans des parenthèses : ouvrir dans le bon ordre", "calcul-litteral", "C4", ["double-distributivite", "moins-devant-parenthese"]],
  ["equation-produit-nul", "Un produit nul : un facteur est nul", "calcul-litteral", "C4", ["factoriser"]],
  ["forme-canonique", "La forme canonique d'un trinôme", "calcul-litteral", "1re", ["identites-remarquables"]],
  ["isoler-une-variable", "Exprimer une lettre en fonction des autres : de U = RI à I = U/R", "calcul-litteral", "2de", ["expression-litterale", "equation-premier-degre"]],
  //   opération · 2de « exprimer une variable en fonction des autres (U = RI, ax + by = c) » — la brique que toute loi de physique réclame ; talon jusqu'au 14 décembre 2026, son étape : balance10

  // ---- Les équations
  ["nombre-inconnu", "Trouver un nombre inconnu : le sac mystère", "equations", "C3", ["addition-soustraction"]],
  ["equation-premier-degre", "Résoudre ax + b = c : la même chose des deux côtés", "equations", "C4", ["nombre-inconnu"]],
  ["inconnue-des-deux-cotes", "L'inconnue des deux côtés de la balance", "equations", "C4", ["equation-premier-degre"]],
  ["mise-en-equation", "Mettre un problème en équation", "equations", "C4", ["equation-premier-degre"]],
  ["inequations", "Les inéquations : la balance penchée", "equations", "C4", ["equation-premier-degre"]],
  ["equation-x2-egal-a", "x² = a : deux solutions, une ou zéro", "equations", "2de", ["racine-carree", "equation-produit-nul"]],
  ["systeme-deux-equations", "Deux inconnues, deux équations", "equations", "2de", ["inconnue-des-deux-cotes"]],
  ["systeme-graphique", "Résoudre un système par le dessin : deux droites se croisent", "equations", "2de", ["systeme-deux-equations", "equation-droite"]],
  ["second-degre", "L'équation du second degré : deux solutions, une ou zéro", "equations", "1re", ["forme-canonique"]],
  ["somme-produit-racines", "La somme et le produit des racines d'un trinôme", "equations", "1re", ["second-degre"]],

  // ---- La géométrie
  ["cercle-report-longueur", "Le cercle, et reporter une longueur au compas", "geometrie", "C3"],
  ["mediatrice", "La médiatrice : le milieu sans mesurer", "geometrie", "C3", ["cercle-report-longueur"]],
  ["symetrie-axiale", "La symétrie axiale : le pliage", "geometrie", "C3"],
  ["bissectrice", "La bissectrice : le coin partagé", "geometrie", "C3", ["cercle-report-longueur"]],
  ["angle", "Mesurer un angle en degrés", "geometrie", "C3"],
  ["somme-angles-triangle", "La somme des angles d'un triangle", "geometrie", "C4", ["angle"]],
  ["inegalite-triangulaire", "L'inégalité triangulaire : trois baguettes", "geometrie", "C4"],
  // Ajoutée le 14 décembre 2026 (audit de la 4e), avec l'étape compas13 :
  //   loi · C4 « Les cas d'égalité des triangles sont présentés et utilisés pour résoudre des
  //   problèmes. Le lien est fait avec la construction d'un triangle de mesures données (trois
  //   longueurs, une longueur et deux angles, deux longueurs et un angle). »
  //   (repères annuels de 4e, BOEN n° 22 du 29 mai 2019)
  ["cas-egalite-triangles", "Les cas d'égalité des triangles : trois mesures, pas n'importe lesquelles", "geometrie", "C4", ["inegalite-triangulaire", "somme-angles-triangle"]],
  ["symetrie-centrale","La symétrie centrale : le demi-tour", "geometrie", "C4", ["symetrie-axiale"]],
  ["parallelogramme", "Le parallélogramme : des diagonales qui se coupent en leur milieu", "geometrie", "C4", ["symetrie-centrale"]],
  //   objet · cycle 4, 5e (repères de 2019) : défini par ses côtés parallèles ou par ses diagonales,
  //   l'autre propriété démontrée. Ajoutée la nuit du 14/12/2026 avec son étape (compas14).
  ["angles-paralleles", "Les angles des parallèles : alternes-internes et correspondants", "geometrie", "C4", ["angle"]],
  //   loi · cycle 4, 5e : la caractérisation angulaire du parallélisme. Ajoutée avec compas15.
  ["hauteurs-triangle", "Les hauteurs d'un triangle : trois droites, un point", "geometrie", "C4", ["aire-triangle"]],
  //   objet · cycle 4, 5e : les hauteurs, nouvelles droites remarquables. Ajoutée avec compas16.
  ["translation-rotation", "Translations et rotations", "geometrie", "C4", ["symetrie-centrale"]],
  ["pavages", "Les pavages : le sol sans trou", "geometrie", "C4", ["translation-rotation"]],
  ["theoreme-pythagore", "Le théorème de Pythagore : le carré de la diagonale", "geometrie", "C4", ["carres-parfaits", "racine-carree"]],
  ["triangle-rectangle-cercle", "Le triangle rectangle et son cercle", "geometrie", "C4", ["mediatrice"]],
  ["projete-orthogonal", "Le projeté orthogonal : l'ombre au pied du mur", "geometrie", "2de", ["theoreme-pythagore"]],
  ["theoreme-thales", "Le théorème de Thalès : l'ombre de la pyramide", "geometrie", "C4", ["proportionnalite"]],
  ["triangles-semblables", "Triangles semblables et homothéties : la photocopieuse", "geometrie", "C4", ["theoreme-thales"]],
  ["demonstration-geometrique", "Prouver avec une figure : un million d'essais ne font pas une preuve", "geometrie", "C4", ["somme-angles-triangle"]],
  ["construire-racines", "Construire √2, √3, √5 à la règle et au compas : l'escargot", "geometrie", "C4", ["theoreme-pythagore"]],
  ["coniques", "Les coniques : couper un cône, pencher une lampe", "geometrie", "Tle", ["cercle-report-longueur"]],
  // L'espace, ajouté le 14 décembre 2026 avec l'île « La maquette » (audit de la 4e : « Représenter
  // l'espace » n'avait aucune notion). Repères annuels du cycle 4 (BOEN n° 22 du 29 mai 2019) :
  //   5e « Les élèves construisent et mettent en relation une représentation en perspective
  //   cavalière et un patron d'un pavé droit ou d'un cylindre » ; 4e « Les élèves produisent et
  //   mettent en relation une représentation en perspective cavalière et un patron d'une pyramide
  //   ou d'un cône » ; 3e « Un logiciel de géométrie est utilisé pour visualiser des solides et
  //   leurs sections planes. [...] patrons, représentation en perspective cavalière, vues de face,
  //   de dessus, en coupe ». Le patron du cube et du pavé est au cycle 3 (attendus de fin de CM2 et de 6e).
  ["patron-cube-pave", "Le patron du cube et du pavé : la boîte dépliée à plat", "geometrie", "C3", ["perimetre-aire"]],
  ["perspective-cavaliere", "La perspective cavalière : dessiner une boîte sur une feuille plate", "geometrie", "C4", ["patron-cube-pave"]],
  ["patron-pyramide-cone", "Le patron d'une pyramide et d'un cône : le cornet déplié", "geometrie", "C4", ["patron-cube-pave", "nombre-pi"]],
  ["sections-planes", "Les sections planes : la tranche d'un pavé, d'un cylindre, d'une boule", "geometrie", "C4", ["perspective-cavaliere"]],
  ["vues-d-un-solide", "Les vues d'un solide : de face, de dessus, de côté", "geometrie", "C4", ["perspective-cavaliere"]],

  // ---- Les grandeurs
  ["unites-longueur", "Mesurer une longueur, changer d'unité", "grandeurs", "C2"],
  ["perimetre-aire", "Périmètre et aire : la clôture et le gazon", "grandeurs", "C3", ["unites-longueur"]],
  ["aire-triangle", "L'aire du triangle et du parallélogramme : un demi-rectangle", "grandeurs", "C3", ["perimetre-aire"]],
  ["nombre-pi", "Le nombre π : le tour de la roue", "grandeurs", "C3", ["perimetre-aire"]],
  ["aire-disque", "L'aire du disque : la pizza en bandes", "grandeurs", "C3", ["nombre-pi"]],
  ["volume-pave", "Le volume du pavé, du prisme, du cylindre : empiler les étages", "grandeurs", "C3", ["aire-triangle"]],
  ["conversions-volume", "Litres et décimètres cubes : changer de bouteille", "grandeurs", "C3", ["volume-pave"]],
  ["volume-cone-pyramide", "Le volume du cône et de la pyramide : trois pour remplir", "grandeurs", "C4", ["volume-pave"]],
  ["sphere", "Le volume et l'aire de la sphère", "grandeurs", "C4", ["aire-disque", "volume-pave"]],
  ["effet-agrandissement", "L'effet d'un agrandissement : le géant ne tient pas debout", "grandeurs", "C4", ["volume-pave", "notation-puissance"]],
  ["duree", "Mesurer une durée, lire un chronomètre", "grandeurs", "C2"],

  // ---- Les repères et les vecteurs
  ["reperage-plan", "Se repérer avec deux nombres : touché, coulé", "reperes", "C3"],
  ["quatre-quadrants", "Les quatre quadrants : des coordonnées négatives", "reperes", "C4", ["reperage-plan", "nombres-negatifs"]],
  ["vecteur-deplacement", "Le vecteur comme déplacement : trois pas à l'est, deux au nord", "reperes", "2de", ["reperage-plan"]],
  ["latitude-longitude", "Latitude et longitude sur la sphère", "reperes", "C4", ["reperage-plan", "angle"]],
  // Ajoutée le 14 décembre 2026 avec l'étape maquette3 : 4e « Le repérage se fait dans un pavé droit
  //   (abscisse, ordonnée, altitude) » (repères annuels, BOEN n° 22 du 29 mai 2019).
  ["reperage-pave", "Se repérer dans un pavé droit : abscisse, ordonnée, altitude", "reperes", "C4", ["reperage-plan", "perspective-cavaliere"]],
  ["somme-vecteurs", "La somme de deux vecteurs : bout à bout", "reperes", "2de", ["vecteur-deplacement"]],
  ["milieu-distance-repere", "Le milieu et la distance dans un repère", "reperes", "2de", ["reperage-plan", "theoreme-pythagore"]],
  ["equation-droite", "L'équation d'une droite : la pente du toit", "reperes", "2de", ["fonction-affine"]],
  ["colinearite", "Colinéarité et droites parallèles : les rails", "reperes", "2de", ["somme-vecteurs"]],
  ["coordonnees-vecteur", "Les coordonnées d'un vecteur, et sa longueur", "reperes", "2de", ["vecteur-deplacement", "theoreme-pythagore"]],
  ["produit-vecteur-reel", "Multiplier un vecteur par un nombre : la flèche étirée", "reperes", "2de", ["somme-vecteurs"]],
  ["equation-cartesienne-droite", "L'équation cartésienne d'une droite, et son vecteur directeur", "reperes", "2de", ["equation-droite", "colinearite"]],
  ["produit-scalaire", "Le produit scalaire : l'équerre invisible", "reperes", "1re", ["somme-vecteurs", "cosinus-sinus-triangle"]],
  ["equation-cercle", "L'équation d'un cercle", "reperes", "1re", ["milieu-distance-repere"]],
  ["droites-plans-espace", "Droites et plans de l'espace : un étage de plus", "reperes", "Tle", ["colinearite"]],
  ["determinant-deux-vecteurs", "Le déterminant de deux vecteurs : l'aire du parallélogramme, et le test de colinéarité", "reperes", "2de", ["coordonnees-vecteur", "colinearite"]],
  //   loi · 2de « déterminant dans une base orthonormée ; critère de colinéarité » — le déterminant de U1 en est la suite ; talon jusqu'au 14 décembre 2026, son étape : tresor13

  // ---- Les fonctions
  ["notion-fonction", "Une fonction : une machine à prévoir", "fonctions", "C4", ["proportionnalite"]],
  ["courbe-d-une-fonction", "La courbe d'une fonction : lire, tracer", "fonctions", "C4", ["notion-fonction", "reperage-plan"]],
  ["fonction-affine", "La fonction affine : une droite qui ne passe pas par zéro", "fonctions", "C4", ["fonction-lineaire"]],
  ["fonction-carre-inverse", "Les fonctions carré et inverse", "fonctions", "2de", ["courbe-d-une-fonction"]],
  ["variations", "Croissante, décroissante : le tableau de variations", "fonctions", "2de", ["courbe-d-une-fonction"]],
  // La seconde (11 décembre 2026) : l'île « La boîte noire ».
  ["image-antecedent", "Image et antécédent : ce qui sort, ce qui est entré", "fonctions", "2de", ["notion-fonction"]],
  ["resolution-graphique", "Résoudre avec la courbe : f(x) = k, f(x) < g(x)", "fonctions", "2de", ["courbe-d-une-fonction"]],
  ["fonction-cube-racine", "Les fonctions cube et racine carrée", "fonctions", "2de", ["fonction-carre-inverse"]],
  ["parite-fonction", "Fonction paire, fonction impaire : la courbe dans le miroir", "fonctions", "2de", ["courbe-d-une-fonction"]],
  ["tableau-de-signes", "Le tableau de signes : le signe d'un produit, d'un quotient", "fonctions", "2de", ["fonction-affine", "equation-produit-nul"]],
  ["modeliser-par-une-fonction", "Modéliser une situation par une fonction : la courbe qui raconte", "fonctions", "2de", ["notion-fonction"]],
  ["croissance-explosive", "Une croissance qui s'emballe : la rumeur, les plis de la feuille", "fonctions", "C3", ["doublement"]],
  ["croissance-exponentielle", "La croissance exponentielle : les intérêts des intérêts", "fonctions", "C4", ["croissance-explosive", "pourcentage"]],
  ["temps-de-doublement", "Le temps de doublement", "fonctions", "C4", ["croissance-exponentielle"]],
  ["decroissance-exponentielle", "La décroissance exponentielle : la moitié, toujours la moitié", "fonctions", "C4", ["croissance-exponentielle"]],
  ["fonction-exponentielle", "La fonction exponentielle : la courbe qui est sa propre pente", "fonctions", "1re", ["croissance-exponentielle", "nombre-derive"]],
  ["nombre-e", "Le nombre e", "fonctions", "Tle", ["fonction-exponentielle"]],
  ["logarithme", "Le logarithme : compter les zéros, version luxe", "fonctions", "Tle", ["fonction-exponentielle", "puissances-de-dix"]],
  ["proprietes-logarithme", "Le logarithme multiplie en additionnant", "fonctions", "Tle", ["logarithme"]],
  ["echelle-logarithmique", "Les échelles logarithmiques : les échelles tassées", "fonctions", "Tle", ["logarithme"]],

  // ---- Les suites
  ["regle-d-une-suite", "Trouver la règle d'une suite", "suites", "C3", ["addition-soustraction"]],
  ["suite-arithmetique", "La suite arithmétique : toujours la même marche", "suites", "1re", ["regle-d-une-suite"]],
  ["somme-1-a-n", "La somme 1 + 2 + … + n : l'écolier qui additionnait vite", "suites", "C4", ["suite-arithmetique"]],
  ["fibonacci", "La suite de Fibonacci : les lapins", "suites", "C4", ["regle-d-une-suite"]],
  ["suite-geometrique", "La suite géométrique : toujours le même zoom", "suites", "1re", ["regle-d-une-suite", "croissance-exponentielle"]],
  ["somme-suite-geometrique", "La somme d'une suite géométrique : la balle qui rebondit", "suites", "1re", ["suite-geometrique"]],
  ["limite-suite", "La limite d'une suite : la tortue imbattable", "suites", "Tle", ["suite-geometrique"]],
  ["suite-recurrence", "Les suites définies par récurrence : la recette du suivant", "suites", "1re", ["regle-d-une-suite"]],

  // ---- L'analyse
  ["vitesse-instantanee", "Vitesse moyenne et vitesse à un instant : le compteur", "analyse", "C4", ["grandeur-quotient"]],
  ["tangente", "La tangente : le zoom qui redresse", "analyse", "1re", ["courbe-d-une-fonction"]],   // le programme la nomme en première, avec le nombre dérivé (cycle corrigé le 11 décembre 2026)
  ["nombre-derive", "Le nombre dérivé : le nombre de la pente", "analyse", "1re", ["tangente", "vitesse-instantanee"]],
  ["fonction-derivee", "La fonction dérivée : la courbe des pentes", "analyse", "1re", ["nombre-derive"]],
  ["signe-derivee", "Le signe de la dérivée et les variations", "analyse", "1re", ["fonction-derivee", "variations"]],
  ["optimisation", "Chercher un maximum : la plus grande boîte", "analyse", "1re", ["signe-derivee"]],
  ["regles-derivation", "Dériver un produit, un quotient, une composée", "analyse", "Tle", ["fonction-derivee"]],
  ["convexite", "Convexité et point d'inflexion", "analyse", "Tle", ["signe-derivee"]],
  ["integrale-aire", "L'intégrale comme une aire : les bandes sous la courbe", "analyse", "Tle", ["courbe-d-une-fonction"]],
  ["primitives", "Les primitives : le chemin à rebours", "analyse", "Tle", ["fonction-derivee"]],
  ["theoreme-fondamental-analyse", "Dériver et intégrer sont deux gestes inverses", "analyse", "Tle", ["integrale-aire", "primitives"]],
  ["continuite-tvi", "Continuité et théorème des valeurs intermédiaires", "analyse", "Tle", ["courbe-d-une-fonction"]],
  ["equation-differentielle", "Une équation dont l'inconnue est une fonction", "analyse", "Tle", ["fonction-derivee"]],
  ["equation-y-prime-ay-b", "L'équation y′ = ay + b : la tasse qui refroidit", "analyse", "Tle", ["equation-differentielle", "fonction-exponentielle"]],
  ["methode-euler", "La méthode d'Euler : avancer à petits pas", "numerique", "Tle", ["equation-differentielle"]],
  ["dichotomie-numerique", "Chercher une solution par dichotomie", "numerique", "2de", ["continuite-tvi", "dichotomie"]],

  // ---- La trigonométrie
  ["cosinus-sinus-triangle", "Cosinus, sinus et tangente dans le triangle rectangle", "trigonometrie", "C4", ["theoreme-pythagore", "angle"]],
  ["sinus-hauteur", "Le sinus comme une hauteur : la nacelle de la grande roue", "trigonometrie", "C4", ["cosinus-sinus-triangle"]],
  ["table-des-cordes", "Angle au centre et corde : la table des cordes d'Hipparque", "trigonometrie", "2de", ["cosinus-sinus-triangle", "cercle-report-longueur"]],
  ["radian", "Le radian : le tour en rayons", "trigonometrie", "1re", ["nombre-pi"]],
  ["cercle-trigonometrique", "Le cercle de rayon un", "trigonometrie", "1re", ["radian", "sinus-hauteur"]],
  ["valeurs-remarquables", "Les angles qu'on connaît par cœur", "trigonometrie", "1re", ["cercle-trigonometrique"]],
  ["cos2-sin2", "cos² + sin² = 1", "trigonometrie", "1re", ["cercle-trigonometrique", "theoreme-pythagore"]],
  ["fonction-periodique", "Les fonctions périodiques : la vague qui revient", "trigonometrie", "1re", ["cercle-trigonometrique"]],
  ["amplitude-periode-phase", "Amplitude, période, phase", "trigonometrie", "1re", ["fonction-periodique"]],
  ["derivee-sin-cos", "Dériver sinus et cosinus : la pente de la vague", "trigonometrie", "Tle", ["fonction-derivee", "fonction-periodique"]],
  ["corde-vibrante-fonction", "La corde vibrante, d'où est née l'idée de fonction", "trigonometrie", "Tle", ["fonction-periodique", "notion-fonction"]],
  // Deux talons des métiers, sortis le 22/12/2026 : leur étape est sur l'île « Le courant qui tourne » (alternatif1, alternatif5).
  ["grandeur-sinusoidale", "a·sin(ωt + φ) : amplitude, pulsation, phase, et la courbe qu'on lit à l'oscilloscope", "trigonometrie", "Tle", ["amplitude-periode-phase", "radian"]],
  //   objet · bac pro maths Tle groupement A, STI2D 1re · la même brique en maths et en électricité
  ["lineariser-combiner-sinusoides", "a cos ωt + b sin ωt = A cos(ωt + φ) : deux sinusoïdes font une sinusoïde", "trigonometrie", "Tle", ["grandeur-sinusoidale", "representation-de-fresnel"]],
  //   loi · STI2D Tle · ce que Fresnel dessine, le calcul le démontre

  // ---- Les probabilités
  ["vocabulaire-hasard", "Possible, probable, certain", "probabilites", "C3"],
  ["equiprobabilite", "Le dé honnête : des chances égales", "probabilites", "C4", ["vocabulaire-hasard", "fraction-part"]],
  ["frequences-stabilisation", "Mille lancers : les fréquences se stabilisent", "probabilites", "C4", ["equiprobabilite"]],
  ["compter-les-cas", "Compter les cas : le sept gagne avec deux dés", "probabilites", "C4", ["equiprobabilite"]],
  // Ajoutée le 14 décembre 2026 (audit de la 4e), avec l'étape des12 :
  //   loi · C4 « Les calculs de probabilités concernent des situations simples, mais ne relevant
  //   pas nécessairement du modèle équiprobable. Le lien est fait entre les probabilités de deux
  //   événements contraires. » (repères annuels de 4e, BOEN n° 22 du 29 mai 2019)
  ["evenement-contraire", "L'événement contraire : gagner, c'est ne pas perdre", "probabilites", "C4", ["equiprobabilite"]],
  ["arbres-probabilites", "Les arbres de probabilités", "probabilites", "2de", ["compter-les-cas", "multiplication-fractions"]],
  // La seconde reprend le contraire de la 4e (avant ajouté le 14 décembre 2026) et y ajoute « ou » et « et ».
  ["evenements-union-intersection", "Événements : le contraire, « ou bien », « et aussi »", "probabilites", "2de", ["compter-les-cas", "evenement-contraire"]],
  ["simulation-aleatoire", "Simuler le hasard : mille lancers sans dé", "probabilites", "2de", ["frequences-stabilisation", "boucles"]],
  ["independance", "L'indépendance : la pièce sans mémoire", "probabilites", "1re", ["arbres-probabilites"]],
  ["probabilites-conditionnelles", "Les probabilités conditionnelles : les trois portes", "probabilites", "1re", ["arbres-probabilites"]],
  ["formule-de-bayes", "La formule de Bayes : ce que je sais change tout", "probabilites", "Tle", ["probabilites-conditionnelles"]],
  ["denombrement", "Dénombrer : arrangements, combinaisons, les poignées de main", "probabilites", "Tle", ["compter-les-cas"]],
  ["loi-binomiale", "La loi binomiale : la planche à clous", "probabilites", "Tle", ["independance", "denombrement"]],
  ["esperance", "L'espérance : le jeu qui rapporte", "probabilites", "1re", ["equiprobabilite", "moyenne"]],
  ["variance-ecart-type-aleatoire", "La variance et l'écart-type d'une variable aléatoire", "probabilites", "1re", ["esperance"]],
  ["loi-des-grands-nombres", "La loi des grands nombres : la moyenne se calme", "probabilites", "Tle", ["frequences-stabilisation", "esperance"]],
  ["demi-vie-hasard", "Un hasard qui suit une loi : mille dés, la demi-vie", "probabilites", "C4", ["frequences-stabilisation", "decroissance-exponentielle"]],

  // ---- Les statistiques
  ["recueillir-donnees", "Recueillir et ranger des données : le sondage de la cantine", "statistiques", "C3"],
  ["moyenne", "La moyenne : le partage équitable", "statistiques", "C3", ["recueillir-donnees", "division-euclidienne"]],
  ["mediane", "La médiane : celui du milieu", "statistiques", "C4", ["recueillir-donnees"]],
  ["moyenne-ou-mediane", "Moyenne ou médiane : le milliardaire entre dans le café", "statistiques", "C4", ["moyenne", "mediane"]],
  ["lire-un-graphique", "Lire un graphique avec méfiance", "statistiques", "C3", ["recueillir-donnees"]],
  ["histogramme", "L'histogramme : des classes de même largeur, des barres collées", "statistiques", "C4", ["recueillir-donnees", "lire-un-graphique"]],
  //   objet · repères de 3e : regrouper des données en classes de même amplitude, lire et construire
  //   un histogramme. Le dernier manque du parcours de 3e en maths, né le 15/12/2026 avec son étape (sondage11).
  ["dispersion", "Étendue, quartiles, écart-type : serrés ou éparpillés", "statistiques", "2de", ["mediane"]],
  ["fluctuation-echantillonnage", "La fluctuation d'échantillonnage : cent pièces, cent résultats", "statistiques", "2de", ["frequences-stabilisation", "dispersion"]],
  ["correlation-causalite", "Une corrélation n'est pas une cause", "statistiques", "2de", ["lire-un-graphique"]],
  ["echantillon-marge-erreur", "Échantillon et marge d'erreur : mille personnes pour un pays", "statistiques", "Tle", ["frequences-stabilisation", "loi-binomiale"]],
  ["moyenne-ponderee", "La moyenne pondérée, et la linéarité de la moyenne", "statistiques", "2de", ["moyenne"]],
  //   loi · 2de « moyenne pondérée ; linéarité de la moyenne » ; talon jusqu'au 14 décembre 2026, son étape : sondage10

  // ---- La logique et le raisonnement
  ["implication-reciproque", "Si… alors… : implication, réciproque, contre-exemple", "logique", "C4"],
  ["raisonnement-absurde", "Le raisonnement par l'absurde", "logique", "2de", ["implication-reciproque"]],
  ["contraposee", "La contraposée", "logique", "2de", ["implication-reciproque"]],
  ["recurrence", "Le raisonnement par récurrence : les dominos", "logique", "Tle", ["implication-reciproque", "suite-recurrence"]],
  ["connecteurs-logiques", "Et, ou, non, si… alors : les tables de vérité", "logique", "U1", ["implication-reciproque"]],
  ["quantificateurs", "Pour tout, il existe : un exemple prouve, un contre-exemple démolit", "logique", "2de", ["implication-reciproque"]],
  ["ensembles", "Ensembles : appartenir, être inclus, l'intersection et la réunion", "logique", "2de"],
  ["injection-bijection", "Injection, surjection, bijection : chacun sa chambre", "logique", "U1", ["ensembles"]],
  ["denombrable", "Les ensembles dénombrables : l'hôtel infini", "logique", "U1", ["injection-bijection"]],
  ["diagonale-cantor", "L'argument diagonal de Cantor : ℝ n'est pas dénombrable", "logique", "U2", ["denombrable", "nombres-reels"]],
  ["relation-equivalence", "Relations d'équivalence, classes, quotient", "logique", "U2", ["ensembles"]],
  ["disjonction-des-cas", "Le raisonnement par disjonction des cas : un cas après l'autre", "logique", "2de", ["implication-reciproque"]],
  //   opération · 2de « raisonnements par disjonction des cas et par l'absurde » ; talon jusqu'au 14 décembre 2026, son étape : robot13

  // ---- L'algèbre : nombres complexes, matrices, structures, algèbre linéaire
  ["nombre-i", "Un nombre dont le carré vaut −1", "algebre", "TleX", ["second-degre"]],
  ["forme-algebrique", "Partie réelle, partie imaginaire, opérations", "algebre", "TleX", ["nombre-i"]],
  ["plan-complexe", "Le nombre devient un point : le plan complexe", "algebre", "TleX", ["forme-algebrique", "reperage-plan"]],
  ["conjugue", "Le conjugué, et la division", "algebre", "TleX", ["forme-algebrique"]],
  ["module-argument", "Module et argument : la distance et le cap", "algebre", "TleX", ["plan-complexe", "cercle-trigonometrique"]],
  ["multiplier-c-est-tourner", "Multiplier, c'est tourner : les modules se multiplient, les arguments s'ajoutent", "algebre", "TleX", ["module-argument"]],
  ["forme-exponentielle", "La forme exponentielle : e^(iπ) + 1 = 0", "algebre", "TleX", ["multiplier-c-est-tourner", "nombre-e"]],
  ["racines-de-l-unite", "Les racines n-ièmes de l'unité", "algebre", "TleX", ["forme-exponentielle"]],
  ["theoreme-fondamental-algebre", "Toute équation polynomiale a une solution complexe", "algebre", "TleX", ["second-degre", "nombre-i"]],
  ["mandelbrot", "Répéter z² + c : l'ensemble de Mandelbrot", "algebre", "TleX", ["forme-algebrique", "suite-recurrence"]],
  ["matrice-adjacence", "La matrice d'adjacence d'un graphe", "algebre", "Tle", ["graphes"]],
  ["operations-matrices", "Additionner des matrices, les multiplier par un nombre", "algebre", "TleX", ["matrice-adjacence"]],
  ["produit-matrices", "Le produit de matrices : AB n'est pas BA", "algebre", "TleX", ["operations-matrices"]],
  ["puissances-matrice-adjacence", "Les puissances de la matrice d'adjacence comptent les trajets", "algebre", "TleX", ["produit-matrices"]],
  ["matrice-inverse", "La matrice inverse, le déterminant 2 × 2", "algebre", "TleX", ["produit-matrices"]],
  ["systeme-matriciel", "Écrire et résoudre AX = B", "algebre", "TleX", ["matrice-inverse", "systeme-deux-equations"]],
  ["suites-de-matrices", "Les suites de matrices", "algebre", "TleX", ["produit-matrices", "suite-recurrence"]],
  ["chaine-de-markov", "Le promeneur distrait : graphe probabiliste, chaîne de Markov", "algebre", "TleX", ["suites-de-matrices", "arbres-probabilites"]],
  ["distribution-invariante", "Là où il finit par traîner : la distribution invariante", "algebre", "TleX", ["chaine-de-markov"]],
  ["pagerank", "Le classement des pages : PageRank", "algebre", "TleX", ["distribution-invariante"]],
  ["groupe", "Un groupe : des gestes qui se composent, un neutre, un inverse", "algebre", "U1", ["translation-rotation"]],
  ["groupe-non-commutatif", "L'ordre compte : les groupes non commutatifs", "algebre", "U1", ["groupe", "produit-matrices"]],
  ["sous-groupe-lagrange", "Sous-groupes et théorème de Lagrange", "algebre", "U2", ["groupe"]],
  ["permutations", "Le groupe symétrique : les mélanges de cartes", "algebre", "U1", ["groupe-non-commutatif", "denombrement"]],
  ["morphismes", "Morphismes, isomorphismes : deux costumes, un seul groupe", "algebre", "U2", ["groupe"]],
  ["z-sur-nz", "ℤ/nℤ et les groupes quotients", "algebre", "U2", ["congruences", "relation-equivalence"]],
  ["anneaux-corps", "Anneaux, corps, polynômes", "algebre", "U2", ["groupe"]],
  ["burnside", "Actions de groupe et formule de Burnside : colorier un collier", "algebre", "U3", ["permutations"]],
  ["galois", "Pas de formule pour le degré 5 : la théorie de Galois", "algebre", "U3", ["anneaux-corps", "theoreme-fondamental-algebre"]],
  ["espace-vectoriel", "Espace vectoriel, combinaison linéaire : additionner, étirer", "algebre", "U1", ["somme-vecteurs"]],
  ["base-dimension", "Famille libre, génératrice, base, dimension", "algebre", "U1", ["espace-vectoriel"]],
  ["application-lineaire", "Application linéaire et sa matrice : la machine à déformer", "algebre", "U1", ["base-dimension", "produit-matrices"]],
  ["noyau-image-rang", "Noyau, image, théorème du rang", "algebre", "U1", ["application-lineaire"]],
  ["determinant", "Le déterminant : l'aire qui change", "algebre", "U1", ["application-lineaire", "matrice-inverse"]],
  ["pivot-de-gauss", "Mille équations d'un coup : le pivot de Gauss", "algebre", "U1", ["systeme-matriciel"]],
  ["valeurs-propres", "Valeurs propres, vecteurs propres : les directions qui ne tournent pas", "algebre", "U2", ["application-lineaire", "determinant"]],
  ["diagonalisation", "La diagonalisation : le bon point de vue", "algebre", "U2", ["valeurs-propres"]],
  ["espace-euclidien", "Produit scalaire, espaces euclidiens, projection orthogonale", "algebre", "U1", ["produit-scalaire", "espace-vectoriel"]],
  ["theoreme-spectral-svd", "Théorème spectral et décomposition en valeurs singulières : l'image en dix nombres", "algebre", "U2", ["diagonalisation", "espace-euclidien"]],

  // ---- La topologie et la géométrie des surfaces (horizon)
  ["espace-metrique", "Distances, espaces métriques, boules : près, ça veut dire quoi ?", "topologie", "U2", ["milieu-distance-repere", "limite-epsilon"]],
  ["ouverts-fermes", "Ouverts, fermés, adhérence", "topologie", "U2", ["espace-metrique"]],
  ["compacite", "La compacité : on ne s'échappe pas", "topologie", "U2", ["ouverts-fermes", "bornes-atteintes"]],
  ["connexite", "La connexité : d'un seul tenant", "topologie", "U2", ["ouverts-fermes"]],
  ["complet-point-fixe", "Suites de Cauchy, espaces complets, théorème du point fixe", "topologie", "U3", ["espace-metrique"]],
  ["homeomorphisme", "La tasse et le beignet : les homéomorphismes", "topologie", "U3", ["ouverts-fermes"]],
  ["caracteristique-euler", "Compter les trous : S − A + F = 2", "topologie", "U3", ["graphes"]],
  ["courbure", "Courbure des courbes et des surfaces, courbure de Gauss", "topologie", "U3", ["derivees-partielles"]],
  ["theorema-egregium", "Le théorème remarquable de Gauss : pourquoi une carte du monde est toujours fausse", "topologie", "U3", ["courbure", "latitude-longitude"]],

  // ---- L'analyse, après le bac (horizon)
  ["limite-epsilon", "La limite avec ε et N : le jeu du défi", "analyse", "U1", ["limite-suite"]],
  ["borne-superieure", "La borne supérieure : le trou dans les fractions", "analyse", "U1", ["nombres-reels"]],
  ["bornes-atteintes", "Une fonction continue sur un segment atteint ses bornes", "analyse", "U1", ["continuite-tvi"]],
  ["rolle-accroissements-finis", "Rolle et les accroissements finis : la corde et la tangente", "analyse", "U1", ["signe-derivee"]],
  ["taylor", "Taylor et les développements limités : la courbe en kit", "analyse", "U1", ["regles-derivation"]],
  ["integrale-riemann", "L'intégrale de Riemann : l'aire, proprement", "analyse", "U1", ["integrale-aire", "limite-epsilon"]],
  ["series", "Les séries numériques : la somme sans fin", "analyse", "U1", ["somme-suite-geometrique", "limite-epsilon"]],
  ["convergence-absolue", "Convergence absolue et réarrangements : la série qui change d'avis", "analyse", "U1", ["series"]],
  ["suites-de-fonctions", "Suites de fonctions, convergence uniforme", "analyse", "U2", ["series"]],
  ["fonction-deux-variables", "Fonctions de deux variables, lignes de niveau : l'altitude en chaque point", "analyse", "U1", ["courbe-d-une-fonction"]],
  ["derivees-partielles", "Les dérivées partielles : une pente vers l'est, une vers le nord", "analyse", "U1", ["fonction-deux-variables", "fonction-derivee"]],
  ["gradient", "Le gradient : la flèche qui monte le plus", "analyse", "U1", ["derivees-partielles", "somme-vecteurs"]],
  ["differentielle", "Différentielle et plan tangent", "analyse", "U2", ["gradient"]],
  ["hessienne", "Col, sommet ou cuvette : points critiques et matrice hessienne", "analyse", "U2", ["differentielle", "convexite"]],
  ["multiplicateurs-lagrange", "Extrema liés : les multiplicateurs de Lagrange", "analyse", "U2", ["gradient"]],
  ["integrales-multiples", "Intégrales doubles et triples, changement de variables", "analyse", "U2", ["integrale-riemann", "determinant"]],
  ["integrale-curviligne", "Intégrales curvilignes, circulation : le travail le long du chemin", "analyse", "U2", ["integrale-riemann", "produit-scalaire"]],
  ["green-stokes", "Green, Stokes, Ostrogradski : le bord dit tout", "analyse", "U3", ["integrale-curviligne", "integrales-multiples"]],
  ["descente-de-gradient", "La descente de gradient : descendre dans le brouillard", "analyse", "U2", ["gradient"]],
  ["oscillateur-amorti-edo", "Second ordre : oscillateur amorti, résonance", "analyse", "U1", ["equation-differentielle", "derivee-sin-cos"]],
  ["portrait-de-phase", "Le portrait de phase : le champ de flèches", "analyse", "U2", ["equation-differentielle"]],
  ["cauchy-lipschitz", "Une seule route par point : Cauchy-Lipschitz", "analyse", "U2", ["portrait-de-phase"]],
  ["lotka-volterra", "Lapins et renards : le modèle de Lotka-Volterra", "analyse", "U2", ["portrait-de-phase"]],
  ["stabilite-equilibre", "Points d'équilibre et stabilité", "analyse", "U2", ["portrait-de-phase", "valeurs-propres"]],
  ["chaos-lorenz", "Sensibilité aux conditions initiales : le système de Lorenz", "analyse", "U3", ["stabilite-equilibre"]],
  ["edp", "Équations aux dérivées partielles : ondes, chaleur", "analyse", "U3", ["derivees-partielles", "equation-differentielle"]],
  ["harmoniques", "Un son périodique est une somme de sinus", "analyse", "Tle", ["fonction-periodique"]],
  ["coefficients-fourier", "Peser chaque sinus : les coefficients de Fourier", "analyse", "U2", ["harmoniques", "integrale-riemann"]],
  ["serie-fourier", "La série de Fourier, le créneau en vagues, le phénomène de Gibbs", "analyse", "U2", ["coefficients-fourier"]],
  ["epicycles", "La forme complexe : des cercles sur des cercles", "analyse", "U2", ["serie-fourier", "forme-exponentielle"]],
  ["parseval", "L'égalité de Parseval : l'énergie ne se perd pas", "analyse", "U2", ["serie-fourier"]],
  ["transformee-fourier", "La transformée de Fourier : du son au spectre", "analyse", "U3", ["serie-fourier"]],
  ["espace-de-hilbert", "Les fonctions sont des flèches : espaces de Hilbert", "analyse", "U3", ["espace-euclidien", "serie-fourier"]],
  ["integrale-lebesgue", "L'intégrale de Lebesgue", "analyse", "U3", ["integrale-riemann"]],
  ["compression", "Compresser un son, une image", "analyse", "U2", ["serie-fourier"]],
  ["series-entieres", "Séries entières, rayon de convergence", "analyse", "U2", ["series"]],
  ["fonctions-holomorphes", "Fonctions holomorphes, conditions de Cauchy-Riemann", "analyse", "U3", ["series-entieres", "derivees-partielles"]],
  ["transformations-conformes", "Les transformations conformes : les angles survivent", "analyse", "U3", ["fonctions-holomorphes"]],
  ["theoreme-cauchy", "Intégrale le long d'un chemin, théorème et formule de Cauchy", "analyse", "U3", ["fonctions-holomorphes", "integrale-curviligne"]],
  ["residus", "Pôles, séries de Laurent, théorème des résidus : faire le tour du trou", "analyse", "U3", ["theoreme-cauchy"]],
  ["joukovski", "La transformation de Joukovski : l'aile d'avion", "analyse", "U3", ["transformations-conformes"]],

  // ---- Les probabilités et le calcul numérique, après le bac (horizon)
  ["espace-probabilise", "Espace probabilisé, variables aléatoires", "probabilites", "U1", ["probabilites-conditionnelles", "ensembles"]],
  ["lois-a-densite", "Les lois à densité : uniforme, exponentielle, normale", "probabilites", "U2", ["espace-probabilise", "integrale-aire"]],
  ["theoreme-central-limite", "Tout finit en cloche : le théorème central limite", "probabilites", "U2", ["lois-a-densite", "loi-des-grands-nombres"]],
  ["intervalle-de-confiance", "Estimation, intervalle de confiance : la fourchette", "statistiques", "U2", ["theoreme-central-limite", "echantillon-marge-erreur"]],
  ["tests-d-hypothese", "Hasard ou pas ? Les tests d'hypothèse", "statistiques", "U3", ["intervalle-de-confiance"]],
  ["regression", "La droite dans le nuage : régression, moindres carrés", "statistiques", "Tle", ["correlation-causalite", "optimisation"]],
  ["nombres-flottants", "La machine ne sait pas compter : 0,1 + 0,2 ne fait pas 0,3", "numerique", "U1", ["decimaux", "binaire"]],
  ["methode-newton", "Glisser sur la tangente : la méthode de Newton", "numerique", "U1", ["tangente", "suite-recurrence"]],
  ["integration-numerique", "Rectangles, trapèzes, Simpson : les bandes, en mieux", "numerique", "Tle", ["integrale-aire"]],
  ["runge-kutta", "Le pas plus malin : Runge-Kutta", "numerique", "U2", ["methode-euler"]],
  ["interpolation", "Relier les points : interpolation, phénomène de Runge", "numerique", "U2", ["courbe-d-une-fonction"]],
  ["conditionnement", "Grands systèmes linéaires et conditionnement", "numerique", "U3", ["pivot-de-gauss", "nombres-flottants"]],
  ["stabilite-schema", "L'erreur qui gonfle : stabilité d'un schéma numérique", "numerique", "U3", ["runge-kutta"]],
];
