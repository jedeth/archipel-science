/*
  LES TALONS : LES NOTIONS DES PROGRAMMES QUI N'ONT PAS ENCORE D'ÉTAPE
  ====================================================================
  Un talon est une notion qui existe sur la carte sans étape jouable : on sait qu'elle est au
  programme, on n'a pas encore de quoi la jouer. Les 157 lignes de ce fichier viennent des trois
  audits du 10/12/2026, faits par Jérôme avec claude.ai (dossier audits/ à la racine du dépôt) :
    - les maths du lycée (programmes de 2019) : 31 talons ;
    - la physique-chimie du lycée et l'enseignement scientifique (2019 et 2023) : 52 talons ;
    - la prépa, MPSI-MP2I et MP, PCSI et PC (programmes de 2021) : 74 talons.
  Ils sont entrés dans la carte le 11/12/2026, sur décision de Jérôme.

  Le format est celui de maths.js, physique.js et chimie.js : [clé, nom, domaine, cycle, avant].
  Chaque ligne porte en commentaire sa sorte de brique et la ligne du programme qui la justifie.
  Leur sorte est aussi dans sortes.js, comme celle de toutes les notions.

  LES RÈGLES D'UN TALON (vérifiées par controler() dans notions.js, et par les essais de la
  recherche, des parcours et des gabarits de l'Olympiade)
    - Être dans ce fichier, c'est être un talon : notions.js lui donne `talon: true`.
    - Un talon n'est jamais montré à un enfant : aucune étape de la carte du jeu ne le touche,
      aucun gabarit de l'Olympiade ou de « Ma séance » ne le vise, et la recherche ne le propose pas.
    - Il est dispensé de la règle « toute notion du collège et du lycée a une étape » et de la
      promesse des parcours (« toute notion de seconde est jouée ») : il est listé à part, comme
      un trou à combler (trousDuParcours dans src/parcours/parcours.js ; npm run notions -- talons).
    - Le jour où un talon reçoit son étape, sa ligne (avec son commentaire) passe dans le fichier
      de sa discipline, dans la section de son domaine. Sa clé ne change jamais.

  Les six talons de la mesure et des incertitudes sont rangés dans le domaine « mesure » de la
  physique, créé pour eux le 11/12 (les audits les avaient mis dans « signal »). Plusieurs talons
  de prépa s'appuient sur des talons du lycée : c'est pourquoi tous entrent ensemble.
  Logique pure, rien ne touche à l'écran. Vérifié par notions.test.js.
*/

// Les talons de mathématiques : 31 du lycée, 25 de la prépa.
export const TALONS_MATHS = [
  // ======== LE LYCÉE — audit des maths du lycée (audits/AUDIT-MATHS-LYCEE.md), programmes de 2019 ========
  // ---- nombres (seconde)
  ["operations-sur-inegalites", "Additionner, multiplier une inégalité : le signe qui retourne", "nombres", "2de", ["inequations", "comparer-relatifs"]],
  //   loi · 2de « somme et produit d'inégalités, selon le signe »
  ["arrondir-chiffres-significatifs", "Arrondir, encadrer, les chiffres significatifs : la précision qu'on a vraiment", "nombres", "2de", ["decimaux", "estimation"]],
  //   opération · 2de « encadrement décimal à 10⁻ⁿ près, arrondir avec un nombre de chiffres significatifs adapté » — pont vers la mesure en physique
  ["moyenne-ponderee", "La moyenne pondérée, et la linéarité de la moyenne", "statistiques", "2de", ["moyenne"]],
  //   loi · 2de « moyenne pondérée ; linéarité de la moyenne »

  // ---- calcul littéral, logique (seconde)
  ["isoler-une-variable", "Exprimer une lettre en fonction des autres : de U = RI à I = U/R", "calcul-litteral", "2de", ["expression-litterale", "equation-premier-degre"]],
  //   opération · 2de « exprimer une variable en fonction des autres (U = RI, ax + by = c) » — la brique que toute loi de physique réclame
  ["disjonction-des-cas", "Le raisonnement par disjonction des cas : un cas après l'autre", "logique", "2de", ["implication-reciproque"]],
  //   opération · 2de « raisonnements par disjonction des cas et par l'absurde »

  // ---- repères (seconde, première, terminale)
  ["determinant-deux-vecteurs", "Le déterminant de deux vecteurs : l'aire du parallélogramme, et le test de colinéarité", "reperes", "2de", ["coordonnees-vecteur", "colinearite"]],
  //   loi · 2de « déterminant dans une base orthonormée ; critère de colinéarité » — le déterminant de U1 en est la suite
  ["al-kashi", "La formule d'Al-Kashi : Pythagore quand l'angle n'est pas droit", "reperes", "1re", ["produit-scalaire", "theoreme-pythagore"]],
  //   loi · 1re « formule d'Al-Kashi » (démonstration attendue)
  ["vecteur-normal", "Le vecteur normal d'une droite, et l'équation qui en sort", "reperes", "1re", ["produit-scalaire", "equation-cartesienne-droite"]],
  //   objet · 1re « vecteur normal, équation cartésienne de droite »
  ["equation-de-plan", "Vecteur normal d'un plan, équation d'un plan, droite paramétrée", "reperes", "Tle", ["droites-plans-espace", "vecteur-normal"]],
  //   objet · Tle « équations cartésiennes de plans, représentations paramétriques de droites »

  // ---- équations, fonctions, suites, analyse (première, terminale)
  ["signe-du-trinome", "Le signe d'un trinôme : celui de a, sauf entre les racines", "equations", "1re", ["second-degre", "tableau-de-signes"]],
  //   loi · 1re « signe du trinôme »
  ["derivees-de-reference", "Les dérivées des fonctions de référence : xⁿ, 1/x, √x", "analyse", "1re", ["fonction-derivee"]],
  //   loi · 1re « fonction dérivée de carré, cube, inverse, racine, puissances entières » (démonstrations attendues)
  ["derivee-produit-quotient", "Dériver un produit, un quotient", "analyse", "1re", ["derivees-de-reference"]],
  //   loi · 1re « dérivée d'un produit » (démonstration attendue) — regles-derivation (Tle) garde la composée
  ["proprietes-exponentielle", "exp(a + b) = exp(a) × exp(b) : la relation fonctionnelle de l'exponentielle", "fonctions", "1re", ["fonction-exponentielle", "regles-puissances"]],
  //   loi · 1re « propriétés algébriques, démonstration de la relation fonctionnelle »
  ["variable-aleatoire", "Une variable aléatoire : un nombre tiré au sort, et sa loi", "probabilites", "1re", ["arbres-probabilites"]],
  //   objet · 1re « variables aléatoires : loi, espérance, variance »
  ["probabilites-totales", "La formule des probabilités totales : sommer les chemins de l'arbre", "probabilites", "1re", ["probabilites-conditionnelles"]],
  //   loi · 1re « formule des probabilités totales » — Bayes (Tle) la suppose
  ["coefficients-binomiaux", "Les coefficients binomiaux et le triangle de Pascal", "probabilites", "Tle", ["denombrement"]],
  //   objet · Tle « combinaisons, coefficients binomiaux, triangle de Pascal » (démonstrations : somme = 2ⁿ, relation de Pascal)
  ["theoreme-des-gendarmes", "Le théorème des gendarmes : coincée entre deux suites", "suites", "Tle", ["limite-suite"]],
  //   loi · Tle « théorème des gendarmes »
  ["suite-monotone-bornee", "Une suite croissante et majorée converge", "suites", "Tle", ["limite-suite"]],
  //   loi · Tle « convergence des suites monotones bornées » (démonstration : croissante non majorée)
  ["suite-arithmetico-geometrique", "La suite arithmético-géométrique : le capital qui rapporte et qu'on ponctionne", "suites", "Tle", ["suite-geometrique", "suite-recurrence"]],
  //   objet · Tle complémentaires « suites arithmético-géométriques, solution constante puis solution générale »
  ["limite-fonction-asymptote", "Limites d'une fonction et asymptotes : la courbe qui s'approche sans toucher", "analyse", "Tle", ["limite-suite", "courbe-d-une-fonction"]],
  //   objet · Tle « limites de fonctions et asymptotes »
  ["croissances-comparees", "Les croissances comparées : l'exponentielle gagne toujours", "fonctions", "Tle", ["fonction-exponentielle", "logarithme", "limite-fonction-asymptote"]],
  //   loi · Tle « croissances comparées » (démonstration attendue)
  ["integration-par-parties", "L'intégration par parties : dériver l'un, intégrer l'autre", "analyse", "Tle", ["primitives", "derivee-produit-quotient"]],
  //   opération · Tle « intégration par parties »
  ["valeur-moyenne", "La valeur moyenne d'une fonction : l'aire aplatie en rectangle", "analyse", "Tle", ["integrale-aire"]],
  //   objet · Tle « valeur moyenne »
  ["somme-variables-aleatoires", "Sommer des variables aléatoires : l'espérance est linéaire, les variances s'ajoutent si indépendance", "probabilites", "Tle", ["esperance", "variance-ecart-type-aleatoire", "independance"]],
  //   loi · Tle « linéarité de l'espérance, additivité de la variance »
  ["bienayme-tchebychev", "L'inégalité de Bienaymé-Tchebychev : loin de la moyenne, c'est rare", "probabilites", "Tle", ["variance-ecart-type-aleatoire"]],
  //   loi · Tle « inégalité de Bienaymé-Tchebychev, inégalité de concentration » — c'est elle qui démontre la loi des grands nombres
  ["loi-geometrique-exponentielle", "Le temps d'attente : lois géométrique et exponentielle, l'absence de mémoire", "probabilites", "Tle", ["loi-binomiale", "demi-vie-hasard"]],
  //   objet · Tle complémentaires « loi géométrique, loi exponentielle, absence de mémoire » — pont vers la demi-vie (chimie)
  ["courbe-de-lorenz-gini", "La courbe de Lorenz et l'indice de Gini : mesurer une inégalité", "statistiques", "Tle", ["integrale-aire", "mediane"]],
  //   objet · Tle complémentaires « répartition des richesses : courbe de Lorenz, indice de Gini »

  // ---- maths expertes
  ["formules-d-addition", "cos(a + b), sin(a + b) : les formules d'addition et de duplication, Euler et Moivre", "trigonometrie", "TleX", ["forme-exponentielle", "cos2-sin2"]],
  //   loi · TleX « formules d'addition et de duplication, formules d'Euler, formule de Moivre »
  ["factoriser-un-polynome", "Factoriser un polynôme par une racine : zⁿ − aⁿ, et P(z) quand P(a) = 0", "algebre", "TleX", ["forme-algebrique", "equation-produit-nul"]],
  //   opération · TleX « factorisation de zⁿ − aⁿ et de P(z) lorsque P(a) = 0 ; borne sur le nombre de racines »
  ["equation-diophantienne", "Les équations diophantiennes ax + by = c : des solutions entières", "arithmetique", "TleX", ["bezout", "theoreme-gauss"]],
  //   opération · TleX « résoudre des équations diophantiennes simples »
  ["matrice-transformation", "Une matrice qui tourne le plan : les transformations géométriques en matrices", "algebre", "TleX", ["produit-matrices", "translation-rotation"]],
  //   objet · TleX « transformations géométriques représentées par des matrices »

  // ======== LA PRÉPA — audit de la prépa (audits/AUDIT-PREPA.md), MPSI-MP2I et MP, programmes de 2021 ========
  // ---- MPSI : analyse
  ["fonctions-hyperboliques", "Les fonctions hyperboliques ch, sh, th : la chaînette", "fonctions", "U1", ["fonction-exponentielle", "parite-fonction"]],
  //   objet · MPSI « fonctions sh, ch, th, relation ch² − sh² = 1 »
  ["fonctions-trigonometriques-reciproques", "Arcsin, Arccos, Arctan : retrouver l'angle", "trigonometrie", "U1", ["cercle-trigonometrique", "derivees-de-reference"]],
  //   objet · MPSI « fonctions Arcsin, Arccos, Arctan »
  ["changement-de-variable", "Le changement de variable dans une intégrale", "analyse", "U1", ["primitives", "regles-derivation"]],
  //   opération · MPSI « intégration par parties, changement de variable »
  ["variation-de-la-constante", "Les équations différentielles linéaires du premier ordre : la variation de la constante", "analyse", "U1", ["equation-y-prime-ay-b", "primitives"]],
  //   opération · MPSI « EDL y′ + a(x)y = b(x), variation de la constante, problème de Cauchy »
  ["bolzano-weierstrass", "Suites adjacentes, suites extraites, théorème de Bolzano-Weierstrass", "analyse", "U1", ["limite-epsilon", "suite-monotone-bornee"]],
  //   loi · MPSI « théorème des suites adjacentes, Bolzano-Weierstrass (par dichotomie) »
  ["continuite-uniforme-heine", "La continuité uniforme et le théorème de Heine", "analyse", "U1", ["limite-epsilon", "continuite-tvi"]],
  //   loi · MPSI « continuité uniforme, fonctions lipschitziennes, théorème de Heine »
  ["inegalite-de-jensen", "L'inégalité de Jensen : ce que la convexité promet", "analyse", "U1", ["convexite"]],
  //   loi · MPSI « convexité : inégalité de Jensen, croissance des pentes »
  ["comparaison-asymptotique", "Négligeable, dominé, équivalent : o, O et ∼", "analyse", "U1", ["limite-epsilon", "croissances-comparees"]],
  //   objet · MPSI « relations de domination, de négligeabilité, d'équivalence »
  ["formule-de-stirling", "La formule de Stirling : la taille de n!", "analyse", "U1", ["comparaison-asymptotique", "denombrement"]],
  //   loi · MPSI « formule de Stirling » — le pont vers l'entropie (compter les façons)

  // ---- MPSI : algèbre
  ["polynomes", "Les polynômes : division euclidienne, racines, multiplicité, relations de Viète", "algebre", "U1", ["factoriser-un-polynome", "somme-produit-racines"]],
  //   objet · MPSI « anneau K[X], division euclidienne, racines, multiplicité, formules de Viète »
  ["fractions-rationnelles", "Les fractions rationnelles et leur décomposition en éléments simples", "algebre", "U1", ["polynomes"]],
  //   opération · MPSI « décomposition en éléments simples sur C et sur R »
  ["changement-de-base", "Changer de base : matrices de passage, matrices semblables, trace", "algebre", "U1", ["application-lineaire", "matrice-inverse"]],
  //   opération · MPSI « matrices de passage, matrices semblables, trace »
  ["familles-sommables", "Les familles sommables : sommer dans n'importe quel ordre, Fubini", "analyse", "U1", ["borne-superieure", "limite-epsilon"]],
  //   loi · MPSI « familles sommables, sommation par paquets, Fubini »
  ["covariance", "La covariance : deux variables qui varient ensemble", "probabilites", "U1", ["somme-variables-aleatoires", "espace-probabilise"]],
  //   objet · MPSI « covariance, variables décorrélées, variance d'une somme »

  // ---- MP
  ["theoreme-chinois", "Le théorème chinois : résoudre plusieurs congruences à la fois", "arithmetique", "U2", ["congruences", "bezout", "z-sur-nz"]],
  //   loi · MP « théorème chinois, systèmes de congruences »
  ["indicatrice-d-euler", "L'indicatrice d'Euler et le théorème d'Euler : la clé de RSA", "arithmetique", "U2", ["petit-fermat", "theoreme-chinois"]],
  //   loi · MP « indicatrice d'Euler, multiplicativité, théorème d'Euler »
  ["cayley-hamilton", "Polynôme caractéristique, polynôme minimal, Cayley-Hamilton", "algebre", "U2", ["valeurs-propres", "polynomes"]],
  //   loi · MP « polynôme caractéristique, polynôme minimal, théorème de Cayley-Hamilton »
  ["exponentielle-de-matrice", "L'exponentielle d'une matrice : résoudre d'un coup un système différentiel", "algebre", "U2", ["diagonalisation", "series-entieres"]],
  //   objet · MP « exponentielle d'un endomorphisme, systèmes différentiels à coefficients constants »
  ["isometries-rotations", "Les isométries : rotations et symétries, les matrices orthogonales", "algebre", "U2", ["espace-euclidien", "determinant"]],
  //   objet · MP « matrices orthogonales, O_n(R), SO_n(R), rotations en dimensions 2 et 3 »
  ["normes-equivalentes", "Les normes, et pourquoi elles sont toutes équivalentes en dimension finie", "topologie", "U2", ["espace-metrique", "compacite"]],
  //   loi · MP « normes équivalentes, dimension finie »
  ["integrales-generalisees", "Les intégrales généralisées : une aire infinie peut être finie", "analyse", "U2", ["integrale-riemann", "comparaison-asymptotique"]],
  //   objet · MP « intégrales généralisées, intégrabilité, intégrales de Riemann »
  ["convergence-dominee", "Le théorème de convergence dominée : passer à la limite sous l'intégrale", "analyse", "U2", ["integrales-generalisees", "suites-de-fonctions"]],
  //   loi · MP « théorème de convergence dominée, intégration terme à terme »
  ["integrales-a-parametre", "Les intégrales à paramètre : dériver sous le signe somme", "analyse", "U2", ["convergence-dominee"]],
  //   opération · MP « régularité des intégrales à paramètre »
  ["loi-de-poisson", "La loi de Poisson : les événements rares", "probabilites", "U2", ["loi-binomiale", "series"]],
  //   objet · MP « lois géométrique et de Poisson »
  ["fonction-generatrice", "La fonction génératrice : une loi enfermée dans une série entière", "probabilites", "U2", ["series-entieres", "esperance"]],
  //   objet · MP « fonctions génératrices, E(X) = G′(1) »
];

// Les talons de physique : 30 du lycée, 32 de la prépa.
export const TALONS_PHYSIQUE = [
  // ======== LE LYCÉE — audit de la physique-chimie du lycée (audits/AUDIT-PHYSIQUE-CHIMIE-LYCEE.md), programmes de 2019 et 2023 ========
  // ---- la mesure et les incertitudes (domaine mesure, créé le 11/12) : le socle des briques « instrument »
  ["variabilite-mesure", "Mesurer dix fois, trouver dix valeurs : moyenne, écart-type, histogramme", "mesure", "2de", ["moyenne", "dispersion"]],
  //   loi · 2de « variabilité d'une mesure, histogramme, moyenne, écart-type »
  ["incertitude-type", "L'incertitude-type : de combien la mesure peut se tromper, types A et B", "mesure", "1re", ["variabilite-mesure"]],
  //   objet · 2de (qualitatif) puis 1re « incertitude-type, évaluations de type A et de type B »
  ["incertitude-composee", "L'incertitude d'un résultat calculé : combiner les incertitudes", "mesure", "Tle", ["incertitude-type"]],
  //   opération · Tle « incertitude-type composée »
  ["comparer-a-la-reference", "Comparer à la valeur de référence : l'écart compté en incertitudes", "mesure", "Tle", ["incertitude-type"]],
  //   opération · Tle « comparer à une référence avec le quotient |m_mes − m_réf| / u(m) »
  ["capteur-etalonnage", "Le capteur et sa courbe d'étalonnage : la résistance qui donne la température", "mesure", "2de", ["caracteristique-dipole", "loi-d-ohm"]],
  //   instrument · 2de « capteurs résistifs, courbe d'étalonnage, microcontrôleur »

  // ---- le mouvement et les forces
  ["referentiel-galileen", "Le référentiel galiléen : là où le principe d'inertie est vrai", "forces", "Tle", ["inertie", "relativite-du-mouvement"]],
  //   objet · Tle « référentiel galiléen »
  ["centre-de-masse", "Le centre de masse : le point qui suit la loi de Newton", "forces", "Tle", ["deuxieme-loi-newton", "moyenne"]],
  //   objet · Tle « centre de masse »
  ["repere-de-frenet", "Le repère de Frenet : l'accélération le long de la route, et vers le centre", "mouvement", "Tle", ["mouvement-circulaire", "acceleration"]],
  //   objet · Tle « repère de Frenet pour un mouvement circulaire »
  ["champ-de-gravitation", "Le champ de gravitation : la pesanteur en chaque point de l'espace", "gravitation", "1re", ["gravitation-universelle", "poids-masse"]],
  //   objet · 1re « force et champ gravitationnels et électrostatiques »
  ["loi-de-coulomb", "La loi de Coulomb : la gravitation des charges électriques", "electricite", "1re", ["electricite-statique", "gravitation-universelle"]],
  //   loi · 1re « loi de Coulomb, analogie avec la gravitation »

  // ---- l'énergie
  ["theoreme-energie-cinetique", "Le théorème de l'énergie cinétique : le travail des forces change la vitesse", "energie", "1re", ["travail-force", "energie-mecanique"]],
  //   loi · 1re « théorème de l'énergie cinétique »
  ["rendement-energetique", "Le rendement : ce qu'on récupère sur ce qu'on fournit", "energie", "1re", ["puissance", "conservation-energie"]],
  //   loi · 1re « rendement d'un convertisseur » ; ES Tle « rendement global d'une chaîne de conversion »
  ["energies-stocks-flux", "Les sources d'énergie : stocks et flux, renouvelables ou non", "energie", "1re", ["puissance", "photosynthese-bilan"]],
  //   objet · ES 1re « sources d'énergie : stocks et flux, renouvelables et non renouvelables »
  ["generateur-reel", "La pile n'est pas parfaite : une source idéale et une résistance interne", "electricite", "1re", ["loi-d-ohm", "caracteristique-dipole"]],
  //   loi · 1re « source réelle de tension modélisée par une source idéale et une résistance »
  ["transport-haute-tension", "Transporter l'électricité : la haute tension contre l'effet Joule", "electricite", "Tle", ["effet-joule", "transformateur"]],
  //   loi · ES Tle « optimisation du transport de l'électricité »
  ["alternateur", "L'alternateur : faire tourner un aimant pour produire le courant", "magnetisme", "Tle", ["induction", "rendement-energetique"]],
  //   objet · ES Tle « alternateurs : induction électromagnétique, Faraday, Maxwell »

  // ---- les ondes, la lumière, les couleurs
  ["longueur-d-onde", "La longueur d'onde : la période dans l'espace, λ = v × T", "ondes", "1re", ["signal-periodique", "celerite"]],
  //   objet · 1re « double périodicité, relation entre période, longueur d'onde et célérité »
  ["gamme-musicale", "L'octave et les gammes : les rapports de fréquences de Pythagore", "ondes", "1re", ["frequence-hauteur", "timbre-spectre"]],
  //   objet · ES 1re « intervalle musical, octave, gamme »
  ["relation-de-conjugaison", "La relation de conjugaison : où se forme l'image, et de quelle taille", "optique", "1re", ["construire-une-image", "theoreme-thales"]],
  //   loi · 1re « relation de conjugaison, grandissement »
  ["synthese-soustractive", "La couleur des objets : ce qu'ils absorbent, diffusent, transmettent", "optique", "1re", ["synthese-additive", "dispersion-spectre"]],
  //   loi · 1re « couleur des objets, synthèses additive et soustractive, vision trichromatique »
  ["spectre-electromagnetique", "Le spectre électromagnétique : des ondes radio aux rayons gamma, λ = c/ν", "optique", "1re", ["dispersion-spectre", "vitesse-de-la-lumiere"]],
  //   objet · 1re « domaines des ondes électromagnétiques, λ = c/ν »

  // ---- la chaleur, le Soleil, le climat
  ["loi-de-wien", "La loi de Wien : plus c'est chaud, plus c'est bleu", "thermique", "1re", ["dispersion-spectre", "temperature"]],
  //   loi · ES 1re « loi de Wien » (la carte n'avait que le corps noir, en U3)
  ["loi-de-stefan-boltzmann", "La loi de Stefan-Boltzmann : la puissance rayonnée grandit comme T⁴", "thermique", "Tle", ["loi-de-wien", "puissance"]],
  //   loi · ES 1re « loi de Stefan » ; Tle « bilan thermique Terre-atmosphère, loi de Stefan-Boltzmann »
  ["energie-interne", "L'énergie interne : l'énergie cachée dans l'agitation des grains", "thermique", "Tle", ["agitation-thermique", "energie-mecanique"]],
  //   objet · Tle « énergie interne, contributions microscopiques »
  ["resistance-thermique", "Flux thermique et résistance thermique : la loi d'Ohm de la chaleur", "thermique", "Tle", ["conduction-convection-rayonnement", "loi-d-ohm"]],
  //   loi · Tle « flux thermique, résistance thermique »
  ["loi-de-newton-refroidissement", "La loi de Newton du refroidissement : le café qui tiédit", "thermique", "Tle", ["equilibre-thermique", "equation-y-prime-ay-b"]],
  //   loi · Tle « loi de Newton, temps caractéristique » — le pont vers l'équation différentielle des maths
  ["rechauffement-climatique", "Le réchauffement climatique : forçage radiatif et rétroactions", "thermique", "Tle", ["bilan-radiatif"]],
  //   loi · ES Tle « forçage radiatif, rétroactions, rôle de l'océan »

  // ---- la Terre et le ciel, avec leur histoire
  ["heliocentrisme", "Le Soleil au centre : de Ptolémée à Copernic et Galilée", "gravitation", "1re", ["relativite-du-mouvement", "phases-de-la-lune"]],
  //   loi · ES 1re « passage du géocentrisme à l'héliocentrisme, controverse majeure »
  ["triangulation-meridien", "Mesurer le méridien : la triangulation de Delambre et Méchain, et le mètre", "gravitation", "1re", ["tour-de-la-terre", "cosinus-sinus-triangle"]],
  //   instrument · ES 1re « triangulation de Delambre et Méchain »
  ["age-de-la-terre", "L'âge de la Terre : Kelvin, les sédiments, puis la radioactivité", "gravitation", "1re", ["demi-vie", "equilibre-thermique"]],
  //   instrument (une expérience historique, décision du 11/12) · ES 1re « arguments historiques sur l'âge de la Terre ; 4,57 milliards d'années » — un savant entêté tout trouvé : Kelvin

  // ======== LA PRÉPA — audit de la prépa (audits/AUDIT-PREPA.md), PCSI et PC, programmes de 2021 ========
  // ---- PCSI : la mesure
  ["monte-carlo-incertitudes", "Propager les incertitudes par la simulation : la méthode de Monte-Carlo", "mesure", "U1", ["incertitude-composee", "simulation-aleatoire"]],
  //   opération · PCSI « simulation Monte-Carlo, intervalle de confiance et loi normale, régression linéaire »

  // ---- PCSI : les circuits
  ["arqs", "L'approximation des régimes quasi stationnaires : quand le circuit est trop petit pour l'onde", "electricite", "U1", ["intensite", "vitesse-de-la-lumiere"]],
  //   objet · PCSI « condition d'application de l'ARQS »
  ["bobine-inductance", "La bobine : l'inductance qui retient le courant", "electricite", "U1", ["induction", "condensateur"]],
  //   objet · PCSI « dipôles R, L, C, énergies stockées, continuité de l'intensité dans une bobine »
  ["modele-de-thevenin", "Le modèle de Thévenin : tout générateur est une pile et une résistance", "electricite", "U1", ["generateur-reel", "loi-des-noeuds-mailles"]],
  //   loi · PCSI « modèle de Thévenin, diviseurs de tension et de courant »
  ["circuit-rlc", "Le circuit RLC : pulsation propre, facteur de qualité, régimes", "electricite", "U1", ["bobine-inductance", "oscillateur-amorti-edo"]],
  //   loi · PCSI « oscillateur harmonique LC, circuit RLC série, facteur de qualité »
  ["impedance-complexe", "Les impédances complexes : la loi d'Ohm en régime sinusoïdal", "electricite", "U1", ["forme-exponentielle", "circuit-rlc"]],
  //   opération · PCSI « impédances complexes, association d'impédances »
  ["resonance", "La résonance : le régime forcé, l'acuité, le pont qui oscille", "ondes", "U1", ["impedance-complexe", "periode-masse-ressort"]],
  //   loi · PCSI « régime sinusoïdal forcé, résonance, acuité »

  // ---- PCSI : la mécanique
  ["coordonnees-polaires", "Coordonnées polaires, cylindriques, sphériques : se repérer en tournant", "mouvement", "U1", ["repere-de-frenet", "cosinus-sinus-triangle"]],
  //   objet · PCSI « coordonnées cartésiennes, cylindriques, sphériques »
  ["frottement-solide-coulomb", "Le frottement solide : les lois de Coulomb, le glissement et l'adhérence", "forces", "U1", ["frottements", "deuxieme-loi-newton"]],
  //   loi · PCSI « lois de Coulomb du frottement de glissement »
  ["energie-potentielle-stabilite", "Énergie potentielle et stabilité : tout minimum est un ressort", "energie", "U1", ["conservation-energie", "energie-ressort", "taylor"]],
  //   loi · PCSI « positions d'équilibre, stabilité, approximation harmonique » — le pont qui fait de chaque liaison un ressort
  ["force-de-lorentz-cyclotron", "La force de Lorentz : la particule qui tourne dans un champ magnétique", "magnetisme", "U1", ["charge-champ-uniforme", "mouvement-circulaire"]],
  //   loi · PCSI « force de Lorentz, mouvement dans un champ magnétostatique uniforme »
  ["theoreme-moment-cinetique", "Le moment cinétique et sa conservation : la patineuse qui accélère", "forces", "U1", ["quantite-de-mouvement", "levier"]],
  //   loi · PCSI « moment cinétique, moment d'une force, théorème du moment cinétique »
  ["vitesse-de-liberation", "La vitesse de libération : de combien lancer pour ne jamais retomber", "gravitation", "U1", ["energie-potentielle-stabilite", "gravitation-universelle"]],
  //   loi · PCSI « vitesses cosmiques : orbite basse, vitesse de libération » — brique du trou noir (Michell, 1783)

  // ---- PCSI : la thermodynamique
  ["theorie-cinetique", "La pression vient des chocs : la théorie cinétique des gaz", "thermique", "U1", ["thermique-gaz-parfait", "quantite-de-mouvement"]],
  //   loi · PCSI « vitesse quadratique moyenne, pression cinétique, température cinétique »
  ["enthalpie-physique", "L'enthalpie : l'énergie qui compte à pression constante", "thermique", "U1", ["premier-principe", "energie-interne"]],
  //   objet · PCSI « enthalpie, capacité thermique à pression constante »
  ["entropie-second-principe", "Le second principe : l'entropie créée n'est jamais négative", "thermique", "U1", ["irreversibilite", "premier-principe"]],
  //   loi · PCSI « entropie échangée, entropie créée, ΔS = S_éch + S_créé »
  ["loi-de-laplace-adiabatique", "La loi de Laplace : la pompe à vélo qui chauffe", "thermique", "U1", ["entropie-second-principe", "loi-de-boyle"]],
  //   loi · PCSI « évolution adiabatique, loi de Laplace »
  ["calorimetrie", "La calorimétrie : mesurer une chaleur", "thermique", "U1", ["capacite-thermique", "equilibre-thermique"]],
  //   instrument · PCSI « calorimétrie »

  // ---- PCSI : l'induction, la quantique
  ["courants-de-foucault", "Les courants de Foucault : l'aimant qui tombe au ralenti dans le tube", "magnetisme", "U1", ["induction", "force-de-laplace"]],
  //   loi · PCSI « freinage par courants de Foucault »
  ["moment-magnetique", "Le moment magnétique : l'aimant vu comme une boucle de courant", "magnetisme", "U1", ["champ-magnetique", "force-de-laplace"]],
  //   objet · PCSI « moment magnétique, dipôle magnétique, couple sur une spire »
  ["modele-de-bohr", "Le modèle de Bohr : l'atome planétaire, et pourquoi il ne tient pas", "moderne", "U1", ["niveaux-d-energie", "mouvement-circulaire"]],
  //   loi · PCSI « modèle planétaire de Bohr et ses limites, niveaux de l'hydrogène »

  // ---- PC
  ["coherence-temporelle", "La cohérence : pourquoi deux lampes n'interfèrent pas", "ondes", "U2", ["interferences", "chemin-optique"]],
  //   loi · PC « largeur spectrale, cohérence temporelle, perte de contraste »
  ["diffusion-fick", "La diffusion : la goutte d'encre qui s'étale, la loi de Fick", "thermique", "U2", ["agitation-thermique", "derivees-partielles"]],
  //   loi · PC « diffusion de particules, loi de Fick, équation de diffusion »
  ["marche-au-hasard", "La marche au hasard : le mouvement brownien d'Einstein et Perrin", "thermique", "U2", ["diffusion-fick", "loi-binomiale"]],
  //   loi · PC « marche au hasard, libre parcours moyen, coefficient de diffusion »
  ["diffusion-thermique", "La diffusion thermique : la loi de Fourier, l'équation de la chaleur", "thermique", "U2", ["resistance-thermique", "diffusion-fick"]],
  //   loi · PC « loi de Fourier, premier principe local, équation de diffusion thermique »
  ["derivee-particulaire", "Suivre le fluide ou le regarder passer : description d'Euler, dérivée particulaire", "fluides", "U2", ["conservation-du-debit", "derivees-partielles"]],
  //   objet · PC « description eulérienne, dérivée particulaire, divergence »
  ["effet-hall", "L'effet Hall : le champ magnétique qui pousse les charges sur le côté", "magnetisme", "U2", ["force-de-lorentz-cyclotron", "modele-de-drude"]],
  //   loi · PC « effet Hall »
  ["dipole-electrostatique", "Le dipôle électrostatique : la molécule d'eau vue de loin", "electricite", "U2", ["potentiel-electrique", "electronegativite"]],
  //   objet · PC « dipôle électrostatique, moment dipolaire, polarisabilité »
  ["equation-de-d-alembert", "L'équation de d'Alembert : l'équation de toutes les ondes", "ondes", "U2", ["onde-propagation", "derivees-partielles"]],
  //   loi · PC « équation de d'Alembert, célérité, corde vibrante »
  ["dispersion-vitesse-de-groupe", "Dispersion, vitesse de phase et vitesse de groupe : le paquet d'ondes", "ondes", "U2", ["equation-de-d-alembert", "harmoniques"]],
  //   loi · PC « relation de dispersion, vitesses de phase et de groupe, paquets d'ondes »
  ["effet-de-peau", "L'effet de peau : le courant qui fuit vers la surface", "magnetisme", "U2", ["equations-de-maxwell", "loi-d-ohm"]],
  //   loi · PC « conducteur ohmique, effet de peau »
  ["reflexion-transmission-impedance", "Réfléchir ou transmettre : les coefficients à l'interface, l'adaptation d'impédance", "ondes", "U2", ["equation-de-d-alembert", "impedance-complexe"]],
  //   loi · PC « coefficients de réflexion et de transmission, adaptation d'impédance »
];

// Les talons de chimie : 22 du lycée, 17 de la prépa.
export const TALONS_CHIMIE = [
  // ======== LE LYCÉE — audit de la physique-chimie du lycée (audits/AUDIT-PHYSIQUE-CHIMIE-LYCEE.md), programmes de 2019 et 2023 ========
  // ---- la matière et l'analyse
  ["corps-pur-melange", "Corps pur ou mélange : homogène, hétérogène", "matiere", "C4", ["etats-de-la-matiere"]],
  //   objet · 2de « corps purs et mélanges » (revu du cycle 4, absent de la carte)
  ["tests-chimiques", "Reconnaître un gaz : la bûchette, l'eau de chaux, la petite détonation", "analyse", "C4", ["composition-de-l-air", "combustion"]],
  //   instrument · 2de « tests chimiques de l'eau, du dihydrogène, du dioxygène, du dioxyde de carbone »
  ["dilution", "Diluer : le facteur de dilution et la fiole jaugée", "quantites", "2de", ["concentration-en-masse"]],
  //   opération · 2de « préparation d'une solution par dissolution ou dilution, choix de la verrerie »
  ["couleur-complementaire", "La couleur d'une solution : la complémentaire de ce qu'elle absorbe", "analyse", "1re", ["synthese-soustractive"]],
  //   loi · 1re « couleur d'une espèce en solution, spectre d'absorption »
  ["conductimetrie", "La conductimétrie : les ions qui portent le courant, loi de Kohlrausch", "analyse", "Tle", ["concentration-molaire", "loi-d-ohm"]],
  //   instrument · Tle « conductance, conductivité, loi de Kohlrausch, titrage conductimétrique »

  // ---- la liaison et la cohésion
  ["schema-de-lewis", "Le schéma de Lewis : doublets liants et non liants", "liaison", "2de", ["couches-electroniques", "liaison-covalente"]],
  //   objet · 2de « modèle de Lewis, doublets liants et non liants » ; 1re « lacune électronique »
  ["liaison-hydrogene", "La liaison hydrogène : le petit pont qui tient l'eau et l'ADN", "liaison", "1re", ["electronegativite"]],
  //   objet · 1re « cohésion : interactions, liaison hydrogène » — une brique de la grande question de l'ADN
  ["cohesion-interactions", "Ce qui tient un liquide ou un solide : les interactions entre molécules", "liaison", "1re", ["electronegativite", "liaison-ionique"]],
  //   loi · 1re « cohésion des solides et des liquides : interactions ioniques, polaires, apolaires »
  ["solvatation", "L'eau dissout le sel : dissociation et solvatation des ions", "liaison", "1re", ["dissolution", "liaison-ionique", "electronegativite"]],
  //   loi · 1re « dissolution des solides ioniques, solvatation, équation de dissolution »
  ["etat-cristallin", "L'état cristallin : le sel en cubes, la maille, et le verre sans ordre", "solide", "1re", ["liaison-ionique", "masse-volumique-chimie"]],
  //   objet · ES 1re « le chlorure de sodium, la maille, solides amorphes »

  // ---- l'énergie des réactions, l'avancement
  ["energie-de-liaison-chimique", "L'énergie d'une liaison chimique : casser coûte, former rapporte", "thermochimie", "1re", ["liaison-covalente", "energie-de-combustion"]],
  //   loi · 2de « énergie de liaison » ; 1re « estimer l'énergie de réaction à partir des énergies de liaison »
  //   (la carte n'a que energie-de-liaison, qui est l'énergie de liaison du NOYAU)
  ["taux-d-avancement-final", "Le taux d'avancement final : la réaction qui s'arrête en chemin", "thermochimie", "Tle", ["tableau-d-avancement", "equilibre-chimique"]],
  //   objet · Tle « taux d'avancement final, transformations non totales »

  // ---- les acides et les bases
  ["constante-d-acidite", "La constante d'acidité Ka : mesurer la force d'un acide", "acides-bases", "Tle", ["acides-forts-faibles", "quotient-de-reaction", "ph-logarithme"]],
  //   objet · Tle « constantes KA et Ke »
  ["diagramme-de-predominance", "Le diagramme de prédominance : qui domine, selon le pH", "acides-bases", "Tle", ["constante-d-acidite"]],
  //   objet · Tle « diagrammes de prédominance et de distribution »

  // ---- la synthèse organique
  ["extraction-liquide-liquide", "L'ampoule à décanter : l'extraction liquide-liquide", "organique", "1re", ["solubilite-saturation", "decanter-filtrer"]],
  //   opération · 1re « solubilité, miscibilité, extraction liquide-liquide »
  ["etapes-d-une-synthese", "Une synthèse en quatre temps : réaction, isolement, purification, analyse", "organique", "1re", ["chromatographie", "groupes-caracteristiques"]],
  //   opération · 2de « montage à reflux » ; 1re « étapes d'un protocole de synthèse »
  ["amines-amides", "Amines, amides, halogénoalcanes : de nouvelles familles", "organique", "Tle", ["groupes-caracteristiques"]],
  //   objet · Tle « esters, amines, amides, halogénoalcanes »
  ["categories-de-reactions", "Reconnaître une réaction : substitution, addition, élimination", "organique", "Tle", ["groupes-caracteristiques", "mecanisme-fleche-courbe"]],
  //   opération · Tle « types de réactions : substitution, addition, élimination »
  ["chimie-verte", "La chimie écoresponsable : moins de déchets, d'énergie, de solvants", "organique", "Tle", ["rendement"]],
  //   loi · Tle « synthèses écoresponsables »

  // ---- le noyau, l'atmosphère
  ["loi-de-decroissance-radioactive", "La loi de décroissance radioactive : N(t) = N₀ e^(−λt)", "noyau", "Tle", ["demi-vie", "fonction-exponentielle"]],
  //   loi · Tle « loi de décroissance, constante radioactive, équation différentielle d'ordre 1 »
  ["cycle-du-carbone", "Le cycle du carbone : réservoirs, flux, et ce que l'humanité y ajoute", "reactions", "Tle", ["photosynthese-bilan", "combustion"]],
  //   loi · ES Tle « réservoirs et flux de carbone »
  ["ozone", "L'ozone : la couche qui filtre les ultraviolets", "reactions", "Tle", ["composition-de-l-air", "photon"]],
  //   loi · ES Tle « formation de l'ozone stratosphérique, rôle protecteur contre les UV »

  // ======== LA PRÉPA — audit de la prépa (audits/AUDIT-PREPA.md), PCSI et PC, programmes de 2021 ========
  // ---- PCSI
  ["activite-chimique", "L'activité : la concentration qui compte vraiment", "thermochimie", "U1", ["quotient-de-reaction", "concentration-molaire"]],
  //   objet · PCSI « activité, quotient de réaction, constante thermodynamique K° »
  ["stereodescripteurs", "R ou S, Z ou E : nommer l'arrangement dans l'espace", "organique", "U1", ["chiralite", "isomeres"]],
  //   opération · PCSI « descripteurs R/S et Z/E, énantiomérie, diastéréoisomérie »
  ["conformations", "Les conformations : la molécule qui tourne autour d'une liaison, la projection de Newman", "organique", "U1", ["isomeres", "geometrie-des-molecules"]],
  //   objet · PCSI « stéréoisomérie de conformation, Newman, barrière conformationnelle »
  ["pouvoir-rotatoire", "Le pouvoir rotatoire : la lumière qui tourne dans le sucre, loi de Biot", "analyse", "U1", ["chiralite", "synthese-soustractive"]],
  //   instrument · PCSI « activité optique, pouvoir rotatoire, loi de Biot » — Biot, puis Pasteur et ses cristaux (1848)
  ["van-der-waals", "Les interactions de van der Waals : la polarisabilité, le gecko qui tient au plafond", "liaison", "U1", ["cohesion-interactions", "electronegativite"]],
  //   loi · PCSI « interactions de van der Waals, polarisabilité »
  ["etat-quasi-stationnaire", "L'approximation de l'état quasi stationnaire : l'intermédiaire qui ne s'accumule pas", "cinetique", "U1", ["loi-de-vitesse", "mecanisme-fleche-courbe"]],
  //   opération · PCSI « AEQS, équilibre rapidement établi, étape cinétiquement déterminante »
  ["controle-cinetique-thermodynamique", "Le plus rapide ou le plus stable : contrôle cinétique, contrôle thermodynamique", "cinetique", "U1", ["energie-d-activation", "equilibre-chimique"]],
  //   loi · PCSI « contrôle cinétique et contrôle thermodynamique »
  ["nombre-d-oxydation", "Le nombre d'oxydation : compter les électrons qu'un atome a cédés", "oxydoreduction", "U1", ["oxydant-reducteur", "electronegativite"]],
  //   objet · PCSI « nombre d'oxydation »
  ["oxydation-des-alcools", "Oxyder un alcool : selon sa classe, l'aldéhyde, la cétone ou l'acide", "organique", "U1", ["groupes-caracteristiques", "nombre-d-oxydation"]],
  //   opération · PCSI « oxydation des alcools selon leur classe, réduction des carbonyles »
  ["protection-acetalisation", "Protéger une fonction : l'acétalisation et le Dean-Stark", "organique", "U1", ["groupes-caracteristiques", "equilibre-chimique"]],
  //   opération · PCSI « acétalisation, protection-déprotection du carbonyle »

  // ---- PC
  ["relation-de-van-t-hoff", "La relation de van't Hoff : la constante d'équilibre change avec la température", "thermochimie", "U2", ["constante-d-equilibre", "enthalpie-de-reaction"]],
  //   loi · PC « relation de van't Hoff »
  ["pression-osmotique", "La pression osmotique : l'eau qui traverse la membrane", "thermochimie", "U2", ["potentiel-chimique"]],
  //   loi · PC « osmose et pression osmotique » — un pont vers le vivant (la cellule)
  ["reacteurs-continus", "Le réacteur continu : la chimie en usine, temps de passage et taux de conversion", "cinetique", "U2", ["loi-de-vitesse", "conservation-du-debit"]],
  //   objet · PC « réacteur parfaitement agité continu, réacteur piston »
  ["catalyse-organometallique", "Les cycles catalytiques : le métal qui fait et défait les liaisons", "cinetique", "U2", ["complexes", "catalyseur"]],
  //   loi · PC « cycles catalytiques, hydrogénation en catalyse homogène »
  ["diels-alder", "La réaction de Diels-Alder : faire un cycle d'un seul coup", "organique", "U2", ["orbitales-moleculaires", "eliminations-additions"]],
  //   opération · PC « réaction de Diels-Alder, règle d'Alder »
  ["enolates-aldolisation", "Énols, énolates, aldolisation : le carbone qui attaque le carbone", "organique", "U2", ["carbonyle-organomagnesiens", "acides-forts-faibles"]],
  //   opération · PC « tautomérie céto-énolique, C-alkylation, aldolisation, crotonisation, Michael »
  ["esters-amides-peptides", "Esters, amides, et la liaison peptidique : comment se fabriquent les protéines", "organique", "U2", ["esters", "amines-amides"]],
  //   opération · PC « synthèse d'esters et d'amides, polyamides, structure primaire des peptides » — un pont vers le vivant
];
