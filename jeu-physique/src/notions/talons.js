/*
  LES TALONS : LES NOTIONS DES PROGRAMMES QUI N'ONT PAS ENCORE D'ÉTAPE
  ====================================================================
  Un talon est une notion qui existe sur la carte sans étape jouable : on sait qu'elle est au
  programme, on n'a pas encore de quoi la jouer. Les 157 lignes de ce fichier venaient des trois
  audits du 10/12/2026, faits par Jérôme avec claude.ai (dossier audits/ à la racine du dépôt) :
    - les maths du lycée (programmes de 2019) : 31 talons ;
    - la physique-chimie du lycée et l'enseignement scientifique (2019 et 2023) : 52 talons ;
    - la prépa, MPSI-MP2I et MP, PCSI et PC (programmes de 2021) : 74 talons.
  Ils sont entrés dans la carte le 11/12/2026, sur décision de Jérôme. Le 14/12/2026, le premier a
  reçu son étape et a quitté ce fichier (tests-chimiques, l'étape tri12, dans chimie.js) : il en
  reste 156. Le même jour, six talons de maths de seconde ont reçu les leurs (balance10, balance11,
  geants10, sondage10, robot13, tresor13) : il en reste 150. Le même jour encore, quatre talons de
  physique-chimie de seconde ont reçu les leurs (chute12, circuit14, tri13, carbone12) : il en reste 146.
  Et le dernier talon du cycle 4, corps-pur-melange, a reçu la sienne (tri14) : il en reste 145.

  Le format est celui de maths.js, physique.js et chimie.js : [clé, nom, domaine, cycle, avant].
  Chaque ligne porte en commentaire sa sorte de brique et la ligne du programme qui la justifie.
  Leur sorte est aussi dans sortes.js, comme celle de toutes les notions.

  Le 16/12/2026, les deux audits du 15/12 (filières techniques : 44 talons ; sciences appliquées :
  90 talons ; effet-de-serre, prévu par le lot des métiers, existait déjà avec son étape chaud15 depuis le 14/12 : 133 talons entrent, après fusion de reacteurs-industriels dans reacteurs-continus et de theoreme-de-shannon
  dans echantillonnage) entrent à leur tour, par claude.ai, sur décision de Jérôme ; avec eux les
  domaines « materiaux » (physique) et « procedes » (chimie), et reacteurs-continus passe en « procedes ».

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

// Les talons de mathématiques : 31 du lycée, 25 de la prépa ; 25 du lycée depuis le 14 décembre 2026 (six ont reçu leur étape).
export const TALONS_MATHS = [
  // ======== LE LYCÉE — audit des maths du lycée (audits/AUDIT-MATHS-LYCEE.md), programmes de 2019 ========
  // ---- nombres (seconde)

  // ---- calcul littéral, logique (seconde)

  // ---- repères (seconde, première, terminale)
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
  // ======== LES MÉTIERS — audit des filières techniques (audits/AUDIT-FILIERES-TECHNIQUES.md), 15/12/2026 : bac pro, STI2D, BTS électrotechnique, FED, bâtiment ========
  ["ajustement-non-affine", "Ajuster un nuage qui n'est pas une droite : changer de variable, z = log y", "statistiques", "Tle", ["lire-un-graphique", "echelle-logarithmique", "fonction-exponentielle"]],
  //   opération · bac pro maths Tle (tous groupements) · la courbe de charge d'une batterie redevient une droite
  ["section-d-un-solide", "Couper un solide par un plan : la section, et ce qu'on voit", "geometrie", "1re", ["volume-cone-pyramide", "projete-orthogonal"]],
  //   opération · bac pro maths 1re (tous groupements) · le plan de coupe, langue du bâtiment
  ["grandeur-sinusoidale", "a·sin(ωt + φ) : amplitude, pulsation, phase, et la courbe qu'on lit à l'oscilloscope", "trigonometrie", "Tle", ["amplitude-periode-phase", "radian"]],
  //   objet · bac pro maths Tle groupement A, STI2D 1re · la même brique en maths et en électricité
  ["lineariser-combiner-sinusoides", "a cos ωt + b sin ωt = A cos(ωt + φ) : deux sinusoïdes font une sinusoïde", "trigonometrie", "Tle", ["grandeur-sinusoidale", "representation-de-fresnel"]],
  //   loi · STI2D Tle · ce que Fresnel dessine, le calcul le démontre
  ["interets-composes", "Les intérêts composés : le capital qui grandit comme une suite géométrique", "suites", "Tle", ["suite-geometrique", "pourcentage"]],
  //   loi · bac pro maths (spécialités sans physique-chimie) · la même suite que la décroissance radioactive, dans l'autre sens

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_PROCEDES_CHIMIE_INDUSTRIELLE ========
  ["cartes-de-controle", "Les cartes de contrôle et le Z-score : surveiller une mesure dans le temps, comparer des laboratoires", "statistiques", "U1", ["variabilite-mesure", "moyenne", "dispersion"]],
  //   instrument · BTS métiers de la chimie, PP · Shewhart, 1924, aux Bell Labs
];

// Les talons de physique : 30 du lycée, 32 de la prépa ; 28 du lycée depuis le 14 décembre 2026 (variabilite-mesure et
// capteur-etalonnage ont reçu leur étape, chute12 et circuit14, et leurs lignes sont passées dans physique.js).
export const TALONS_PHYSIQUE = [
  // ======== LE LYCÉE — audit de la physique-chimie du lycée (audits/AUDIT-PHYSIQUE-CHIMIE-LYCEE.md), programmes de 2019 et 2023 ========
  // ---- la mesure et les incertitudes (domaine mesure, créé le 11/12) : le socle des briques « instrument »
  ["incertitude-type", "L'incertitude-type : de combien la mesure peut se tromper, types A et B", "mesure", "1re", ["variabilite-mesure"]],
  //   objet · 2de (qualitatif) puis 1re « incertitude-type, évaluations de type A et de type B »
  ["incertitude-composee", "L'incertitude d'un résultat calculé : combiner les incertitudes", "mesure", "Tle", ["incertitude-type"]],
  //   opération · Tle « incertitude-type composée »
  ["comparer-a-la-reference", "Comparer à la valeur de référence : l'écart compté en incertitudes", "mesure", "Tle", ["incertitude-type"]],
  //   opération · Tle « comparer à une référence avec le quotient |m_mes − m_réf| / u(m) »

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
  // ======== LES MÉTIERS — audit des filières techniques (audits/AUDIT-FILIERES-TECHNIQUES.md), 15/12/2026 : bac pro, STI2D, BTS électrotechnique, FED, bâtiment ========
  // ---- l'électricité du métier : le régime sinusoïdal et le réseau
  ["valeur-efficace", "La valeur efficace : les 230 V de la prise ne sont pas la crête", "electricite", "1re", ["signal-periodique", "tension", "effet-joule"]],
  //   loi · bac pro G2 1re, STI2D 1re, BTS élec · le multimètre mesure une efficace, l'oscilloscope montre la crête
  ["puissance-active-reactive", "Puissances active, réactive, apparente, et le facteur de puissance", "electricite", "Tle", ["valeur-efficace", "cosinus-sinus-triangle", "puissance-energie-electrique"]],
  //   loi · bac pro G1 G2 Tle, STI2D Tle, BTS élec et FED · pourquoi la facture compte les kVA
  ["representation-de-fresnel", "Le vecteur de Fresnel : une sinusoïde devient une flèche qui tourne", "electricite", "Tle", ["puissance-active-reactive", "vecteur-deplacement", "cercle-trigonometrique"]],
  //   opération · bac pro G2 maths Tle (groupement A), BTS élec · le pont vers les complexes de STI2D et de prépa
  ["reseau-triphase", "Le triphasé : trois tensions décalées d'un tiers de tour, 230 V et 400 V", "electricite", "Tle", ["valeur-efficace", "representation-de-fresnel"]],
  //   objet · bac pro G2 Tle, BTS élec, FED, bâtiment · couplages étoile et triangle en BTS
  ["harmoniques-reseau", "Les harmoniques du réseau : le courant déformé, le taux de distorsion", "electricite", "U1", ["harmoniques", "reseau-triphase"]],
  //   loi · BTS élec · le même mot que le timbre d'un son, sur un câble
  ["loi-de-lenz", "La loi de Lenz : le courant induit s'oppose à ce qui le crée", "magnetisme", "Tle", ["induction", "oersted"]],
  //   loi · bac pro G2 Tle, BTS élec · le signe moins de Faraday, et le freinage magnétique
  ["moteur-asynchrone", "Le moteur asynchrone : le champ tournant et le rotor qui court après", "magnetisme", "Tle", ["reseau-triphase", "loi-de-lenz", "moteur-electrique"]],
  //   objet · bac pro G1 G2 Tle, BTS élec · Tesla, 1888 ; le moteur de presque toutes les usines
  ["point-de-fonctionnement", "Le point de fonctionnement : là où le couple moteur rencontre le couple résistant", "forces", "Tle", ["moteur-asynchrone", "systeme-graphique"]],
  //   loi · STI2D Tle, BTS élec · deux courbes qui se croisent, comme deux fonctions
  ["redressement-filtrage", "Du courant alternatif au continu : la diode, le pont, le condensateur qui lisse", "electricite", "Tle", ["condensateur", "valeur-efficace"]],
  //   opération · bac pro G1 G2 Tle, BTS élec · le chargeur de téléphone ouvert
  ["onduleur-hacheur", "L'onduleur et le hacheur : découper le courant pour le transformer", "electricite", "U1", ["redressement-filtrage", "conducteurs-isolants"]],
  //   opération · bac pro G1 G2 Tle (notion), BTS élec · le variateur de vitesse, le panneau solaire qui parle au réseau ;
  //   l'interrupteur électronique est admis ici : le transistor et la jonction sont en U3 sur la carte (voir le rapport, § 4)
  ["protection-electrique", "Fusible, disjoncteur, différentiel, terre : ce qui s'ouvre avant que ça brûle", "electricite", "1re", ["effet-joule", "intensite", "conducteurs-isolants"]],
  //   instrument · bac pro tous groupements (domaine transversal « sécurité »), STI2D, BTS · chaque règle de la norme est un accident qu'on ne veut plus revoir
  ["cycle-d-hysteresis", "Le fer qui se souvient : le cycle d'hystérésis et les pertes dans les tôles", "magnetisme", "U1", ["electroaimant", "transformateur"]],
  //   loi · BTS élec · pourquoi un transformateur chauffe même à vide

  // ---- la mesure du métier
  ["chaine-de-mesure", "La chaîne de mesure : capteur, conditionneur, convertisseur, et ce qui se perd en route", "signal", "U1", ["capteur-etalonnage", "numeriser", "incertitude-composee"]],
  //   instrument · BTS élec, FED · la température lue sur l'écran a traversé quatre boîtes
  ["regulation-tor-pid", "Tout ou rien, ou proportionnel : le thermostat et le régulateur", "signal", "U1", ["boucle-de-retroaction", "regime-transitoire"]],
  //   loi · BTS élec, FED · le radiateur qui oscille autour de la consigne
  ["regime-transitoire", "Le régime transitoire : le temps de réponse à 5 %, l'échelon", "signal", "U1", ["equation-y-prime-ay-b", "loi-de-newton-refroidissement"]],
  //   loi · BTS élec · la même exponentielle que la tasse qui refroidit

  // ---- la thermique du métier
  ["pouvoir-calorifique", "Le pouvoir calorifique : ce qu'un kilo de combustible peut donner", "thermique", "1re", ["combustion-equation", "energie-de-combustion"]],
  //   loi · bac pro tous groupements 1re, STI2D 1re, BTS FED · le PCI et le PCS, la chaudière à condensation
  ["conductance-thermique-paroi", "Isoler une paroi : conductivité, résistance par mètre carré, parois multicouches", "thermique", "Tle", ["resistance-thermique"]],
  //   loi · bac pro G3 1re, STI2D Tle, BTS bâtiment et FED · le lambda sur le sac de laine de verre
  ["air-humide", "L'air humide : hygrométrie, point de rosée, la buée sur la vitre", "thermique", "U1", ["changement-d-etat-eau", "pression-altitude", "energie-changement-d-etat"]],
  //   objet · BTS FED, BTS bâtiment · le diagramme de l'air humide, outil quotidien du génie climatique
  ["machine-frigorifique", "La machine frigorifique : compresseur, condenseur, détendeur, évaporateur, et le COP", "thermique", "U1", ["pompe-a-chaleur", "energie-changement-d-etat", "entropie-second-principe"]],
  //   objet · BTS FED · le frigo retourné, c'est la pompe à chaleur ; Carnot, 1824
  ["thermometres", "Mesurer une température : la sonde platine, le thermocouple, la thermistance, la caméra", "thermique", "1re", ["temperature", "capteur-etalonnage"]],
  //   instrument · STI2D 1re, BTS élec, FED · chaque sonde a sa loi et sa plage

  // ---- les fluides du métier
  ["perte-de-charge", "La perte de charge : la pression qui s'use dans les tuyaux", "fluides", "U1", ["bernoulli", "effet-joule"]],
  //   loi · BTS FED, BTS bâtiment · pourquoi la pompe doit pousser plus que la hauteur ; l'analogie avec la résistance d'un fil (la viscosité et Reynolds, en U2, viennent après : c'est l'ordre du métier)
  ["tension-superficielle", "La tension superficielle et la capillarité : l'eau qui monte dans le mur", "fluides", "U1", ["cohesion-interactions", "pression-force-surface"]],
  //   loi · BTS bâtiment · les remontées capillaires, la peau de l'eau

  // ---- la mécanique du métier
  ["moment-d-une-force", "Le moment d'une force et le couple : la clé qui serre, le moteur qui tourne", "forces", "1re", ["levier", "force-vecteur"]],
  //   loi · bac pro G1 G3 1re, STI2D Tle, BTS · le bras de levier chiffré
  ["vitesse-angulaire", "La vitesse angulaire : des tours par minute aux radians par seconde", "mouvement", "1re", ["radian", "vecteur-vitesse"]],
  //   objet · STI2D Tle, BTS élec · la plaque du moteur dit 1 450 tr/min
  ["moteur-charge", "Transmettre un mouvement : réducteur, poulie-courroie, le couple qui se multiplie", "forces", "Tle", ["moment-d-une-force", "vitesse-angulaire", "conservation-energie"]],
  //   loi · STI2D Tle, BTS élec, bac pro G1 · la puissance se conserve, pas le couple

  // ---- les ondes du métier
  ["attenuation-acoustique", "Atténuer un bruit : le coefficient d'absorption, l'indice d'affaiblissement d'une paroi", "ondes", "Tle", ["niveau-sonore-decibels", "echelle-logarithmique"]],
  //   loi · bac pro G3 Tle, STI2D Tle, BTS bâtiment · les décibels se soustraient, pas les pressions
  ["reverberation", "La réverbération : la salle qui résonne, la formule de Sabine", "ondes", "U1", ["attenuation-acoustique", "echo-sonar"]],
  //   loi · bac pro G3 (poursuite d'études), BTS bâtiment · Sabine, 1898, et la salle de concert de Boston
  ["fibre-optique", "La fibre optique : la lumière prisonnière, la réflexion totale qui transporte", "optique", "Tle", ["reflexion-totale", "transport-haute-tension"]],
  //   objet · bac pro G2 G6 Tle, STI2D Tle · le même « transport » que le câble, sans effet Joule
  ["photometrie", "Mesurer la lumière : lumen, lux, candela, et le rendement d'une lampe", "optique", "U1", ["puissance", "domaine-audible"]],
  //   instrument · bac pro G3 Tle, STI2D, BTS bâtiment, BTS élec · le luxmètre, et pourquoi la DEL a gagné
  ["irradiance", "L'irradiance : les watts par mètre carré du Soleil, et ce que le panneau en garde", "optique", "1re", ["puissance", "pression-force-surface"]],
  //   loi · STI2D 1re · le pyranomètre ; 1 000 W/m² à midi

  // ---- l'énergie du métier
  ["chaine-energetique", "La chaîne énergétique : d'une source à un usage, avec les pertes à chaque maillon", "energie", "1re", ["rendement-energetique", "energies-stocks-flux"]],
  //   loi · STI2D 1re, BTS élec · le schéma à flèches que tout technicien dessine
  ["eolienne-betz", "L'éolienne et la limite de Betz : on ne prend jamais plus de 59 % du vent", "energie", "U1", ["energie-mecanique", "conservation-du-debit", "chaine-energetique"]],
  //   loi · BTS élec · Betz, 1919 ; le cube de la vitesse du vent

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_SIGNAL_ELECTRONIQUE ========
  ["decibels-signal", "Les décibels du signal : dB, dBm, dBV, et pourquoi on compte en logarithmes", "signal", "U1", ["echelle-logarithmique", "niveau-sonore-decibels", "puissance"]],
  //   objet · BTS SN/CIEL · la même échelle que le son, sur un câble
  ["fonction-de-transfert", "La fonction de transfert : ce que le système fait à chaque fréquence", "signal", "U1", ["impedance-complexe", "forme-exponentielle", "filtre-rc"]],
  //   objet · BTS SN/CIEL, CIRA, élec · la boîte noire de la boîte noire : une fonction de la fréquence
  ["systeme-premier-ordre", "Le premier ordre : la constante de temps, 63 % puis 95 %", "signal", "U1", ["equation-y-prime-ay-b", "regime-transitoire", "fonction-de-transfert"]],
  //   loi · BTS SN/CIEL, CIRA, élec · le circuit RC, la tasse qui refroidit, le réservoir qui se vide : une seule loi
  ["systeme-second-ordre", "Le second ordre : amortissement, pseudo-période, dépassement", "signal", "U1", ["oscillateur-amorti-edo", "circuit-rlc", "fonction-de-transfert"]],
  //   loi · BTS SN/CIEL, CIRA · le ressort amorti de l'épisode 1, vu comme un filtre
  ["analogies-electrique-thermique-mecanique", "La même équation partout : résistance et condensateur, résistance et capacité thermiques, amortisseur et masse", "signal", "U1", ["systeme-premier-ordre", "resistance-thermique", "loi-de-hooke"]],
  //   loi · BTS SN · le pont le plus interdisciplinaire du programme, écrit noir sur blanc
  ["gabarit-de-filtre", "Le gabarit d'un filtre : passe-bas, passe-haut, passe-bande, et la coupure à −3 dB", "signal", "U1", ["filtre-rc", "decibels-bode", "decibels-signal"]],
  //   loi · BTS SN/CIEL, CIRA · Butterworth et Tchebychev, deux façons de s'approcher du gabarit
  ["amplificateur-operationnel", "L'amplificateur opérationnel : le gain infini qu'on dompte par la contre-réaction", "signal", "U1", ["loi-des-noeuds-mailles", "boucle-de-retroaction", "generateur-reel"]],
  //   objet · BTS SN/CIEL, CIRA · le montage suiveur, inverseur, différentiel, d'instrumentation
  ["bruit-et-densite-spectrale", "Le bruit : d'où il vient, comment on le mesure, le rapport signal sur bruit", "signal", "U1", ["agitation-thermique", "decibels-signal", "variabilite-mesure"]],
  //   loi · BTS SN/CIEL · le bruit de Johnson : l'agitation thermique qu'on entend
  ["convertisseurs-can-cna", "Du monde analogique au nombre et retour : résolution, quantum, erreur de quantification", "signal", "U1", ["echantillonnage", "binaire", "incertitude-type"]],
  //   instrument · BTS SN/CIEL, CIRA · le quantum d'un CAN 12 bits sur 10 V
  ["filtre-numerique", "Le filtre numérique : une équation de récurrence qui remplace un circuit", "signal", "U2", ["convertisseurs-can-cna", "suite-recurrence", "fonction-de-transfert"]],
  //   opération · BTS SN/CIEL, CIRA · RIF et RII ; la stabilité se lit dans les pôles
  ["modulation", "Moduler : faire porter un message par une onde, en amplitude, en fréquence, en phase", "signal", "U1", ["grandeur-sinusoidale", "lineariser-combiner-sinusoides", "harmoniques"]],
  //   opération · BTS SN/CIEL · la radio AM de 1906, la FM d'Armstrong en 1933 ; l'encombrement spectral
  ["modulations-numeriques", "ASK, FSK, PSK, QAM : les constellations, et combien de bits par symbole", "signal", "U2", ["modulation", "plan-complexe", "convertisseurs-can-cna"]],
  //   objet · BTS SN/CIEL · le diagramme de constellation est un plan complexe
  ["transmission-bande-de-base", "Transmettre des bits sans porteuse : codages NRZ et Manchester, débit, taux d'erreur, diagramme de l'œil", "signal", "U1", ["binaire", "bruit-et-densite-spectrale"]],
  //   opération · BTS SN/CIEL · le même problème que le message codé de Hooke, à un milliard par seconde
  ["codes-correcteurs", "Les codes correcteurs : ajouter des bits pour retrouver ceux qui se perdent", "signal", "U2", ["transmission-bande-de-base", "parite-demonstration", "compter-les-cas"]],
  //   loi · BTS SN/CIEL · Hamming, 1950 ; la redondance qui fait mieux que répéter trois fois
  ["ligne-de-transmission", "La ligne de transmission : l'impédance caractéristique, le coefficient de réflexion, l'onde qui revient", "signal", "U2", ["reflexion-transmission-impedance", "equation-de-d-alembert", "condensateur"]],
  //   loi · BTS SN/CIEL · le câble coaxial de 50 Ω, le ROS ; Heaviside, 1880, et les équations des télégraphistes
  ["antenne", "L'antenne : la longueur qui fait rayonner, le gain, le diagramme, le bilan de liaison", "ondes", "U2", ["ondes-electromagnetiques", "spectre-electromagnetique", "decibels-signal"]],
  //   objet · BTS SN/CIEL, STI2D (lien dimension-fréquence) · Hertz, 1887 ; le demi-dipôle de λ/2
  ["fibre-optique-modes", "La fibre, de plus près : monomode, multimode, ouverture numérique, atténuation, dispersion", "optique", "U2", ["fibre-optique", "dispersion-vitesse-de-groupe"]],
  //   objet · BTS SN/CIEL · Kao, 1966 : la fibre devient possible quand le verre devient assez pur
  ["compatibilite-electromagnetique", "La compatibilité électromagnétique : ce qui perturbe, ce qui blinde, et les normes", "magnetisme", "U1", ["ondes-electromagnetiques", "induction", "protection-electrique"]],
  //   loi · BTS CIRA, SN/CIEL, élec · la cage de Faraday, 1836 ; pourquoi le câble du capteur est torsadé
  ["composants-optoelectroniques", "Photodiode, phototransistor, DEL, capteur CCD : la lumière qui devient courant, et l'inverse", "moderne", "U1", ["photon", "effet-photoelectrique", "cellule-photovoltaique"]],
  //   instrument · BTS SN/CIEL · la cellule de la porte de garage, le capteur de l'appareil photo
  ["image-numerique", "L'image numérique : un tableau de nombres, le pixel, le RVB, la compression", "signal", "Tle", ["binaire", "synthese-additive", "numeriser"]],
  //   objet · bac pro SN (groupement à vérifier) Tle, BTS SN/CIEL · la taille d'une photo en octets, calculée à la main
  ["colorimetrie", "La colorimétrie : mesurer une couleur, les espaces de couleurs, l'œil comme instrument", "optique", "U1", ["synthese-additive", "synthese-soustractive", "oeil-modele-reduit"]],
  //   instrument · BTS SN/CIEL, bâtiment, métiers de la chimie · le triangle des couleurs, 1931

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_AUTOMATISME_REGULATION ========
  ["fonctions-logiques-industrielles", "ET, OU, NON, bascules, compteurs, temporisations : la logique qui pilote une machine", "signal", "1re", ["portes-logiques", "memoire-bascule"]],
  //   objet · bac pro MELEC, BTS CIRA, élec, MS · le chronogramme et le logigramme
  ["numeration-binaire-hexadecimale", "Compter en base 2 et en base 16 : ce que lit l'automate", "signal", "1re", ["binaire", "notation-puissance"]],
  //   opération · BTS CIRA, SN/CIEL · le mot de 16 bits, l'adresse en hexadécimal
  ["grafcet", "Le GRAFCET : étapes, transitions, réceptivités, le dessin qui fait marcher une machine", "signal", "1re", ["fonctions-logiques-industrielles", "suite-d-instructions"]],
  //   objet · bac pro (MELEC, maintenance), STI2D, BTS CIRA, élec, MS, PP · inventé en France en 1977, devenu norme mondiale (CEI 60848)
  ["automate-programmable", "L'automate programmable : entrées, sorties, cycle de scrutation, et les langages de la norme CEI 61131-3", "signal", "U1", ["grafcet", "processeur", "convertisseurs-can-cna"]],
  //   objet · BTS CIRA, élec, MS, PP · le Modicon 084 de 1969, né pour remplacer les armoires à relais de General Motors
  ["reseaux-industriels", "Les bus de terrain : Modbus, CAN, Profinet, I²C, SPI, RS485 ; qui parle à qui dans l'usine", "signal", "U1", ["reseau-local", "transmission-bande-de-base", "automate-programmable"]],
  //   objet · BTS CIEL, CIRA, élec · le bus CAN de la voiture, né chez Bosch en 1986
  ["supervision-industrielle", "La supervision : l'écran du synoptique, les alarmes, l'historique, la traçabilité", "signal", "U1", ["automate-programmable", "supervision", "reseaux-industriels"]],
  //   objet · BTS CIRA, PP · le SCADA ; la salle de contrôle comme instrument de mesure géant
  ["boucle-de-regulation", "La boucle de régulation : consigne, mesure, écart, correcteur, actionneur ; grandeur réglée, réglante, perturbatrice", "signal", "U1", ["boucle-de-retroaction", "chaine-de-mesure", "regulation-tor-pid"]],
  //   loi · BTS CIRA, PP, FED, élec · le régulateur à boules de Watt, 1788 : la première machine qui se corrige elle-même
  ["actions-p-i-d", "P, I, D : proportionnel pour réagir, intégral pour annuler l'écart, dérivé pour anticiper", "signal", "U1", ["boucle-de-regulation", "nombre-derive", "integrale-aire"]],
  //   loi · BTS CIRA, SN/CIEL, élec, FED, PP · la dérivée et l'intégrale, incarnées dans un boîtier ; Minorsky, 1922, sur un navire
  ["stabilite-boucle-fermee", "Une boucle peut osciller : le critère du revers, les marges de gain et de phase", "signal", "U2", ["actions-p-i-d", "fonction-de-transfert", "decibels-bode"]],
  //   loi · BTS CIRA, SN/CIEL · pourquoi la douche fait chaud-froid ; Nyquist 1932, Bode 1940 ; l'abaque de Black
  ["compromis-stabilite-precision-rapidite", "Le compromis du régleur : stable, précis, rapide, jamais les trois à fond", "signal", "U1", ["actions-p-i-d", "systeme-second-ordre"]],
  //   loi · BTS CIRA, SN/CIEL · le réglage de Ziegler-Nichols, 1942 : pousser jusqu'à l'oscillation, puis reculer
  ["identification-d-un-procede", "Identifier un procédé : lui envoyer un échelon et lire sa réponse pour le modéliser", "signal", "U1", ["systeme-premier-ordre", "boucle-de-regulation", "lire-un-graphique"]],
  //   opération · BTS CIRA · la méthode de Broïda ; le procédé comme boîte noire qu'on fait parler
  ["regulations-complexes", "Au-delà de la boucle simple : cascade, tendance, rapport, split-range", "signal", "U2", ["boucle-de-regulation", "stabilite-boucle-fermee"]],
  //   loi · BTS CIRA · deux boucles emboîtées pour un échangeur
  ["capteurs-industriels", "Les capteurs : résistifs, capacitifs, inductifs, piézoélectriques, optiques ; leur modèle d'ordre 1 ou 2", "mesure", "U1", ["capteur-etalonnage", "chaine-de-mesure", "systeme-premier-ordre"]],
  //   instrument · BTS CIRA, SN/CIEL, élec, MS, PP · le capteur a un temps de réponse : il ment pendant quelques secondes
  ["pont-de-wheatstone-jauge", "Le pont de Wheatstone et la jauge de contrainte : mesurer un déplacement de quelques microns", "mesure", "U1", ["loi-des-noeuds-mailles", "loi-d-ohm", "elasticite-limite"]],
  //   instrument · BTS CIRA, MS, bâtiment · Wheatstone, 1843 ; la balance électronique, c'est une jauge sur un ressort
  ["thermocouple-sonde-platine", "Le thermocouple et la sonde platine : deux métaux qui font une tension, un fil dont la résistance dit la température", "mesure", "U1", ["thermometres", "effet-joule"]],
  //   instrument · BTS CIRA, élec, FED, MS · Seebeck, 1821 ; la Pt100 des usines
  ["mesure-de-pression-niveau", "Mesurer une pression et un niveau : membrane, piézorésistif, pression différentielle, bullage", "mesure", "U1", ["pression-force-surface", "pression-profondeur", "capteurs-industriels"]],
  //   instrument · BTS CIRA, PP, FED · le niveau d'une cuve mesuré par la pression au fond : Pascal au travail
  ["debitmetres", "Mesurer un débit : organes déprimogènes (Venturi, diaphragme), électromagnétique, vortex, Coriolis, ultrasons", "mesure", "U1", ["effet-venturi", "bernoulli", "induction"]],
  //   instrument · BTS CIRA, PP, FED · le débitmètre électromagnétique est la loi de Faraday dans un tuyau
  ["vanne-de-reglage", "La vanne de réglage : caractéristique, coefficient Cv, cavitation, le positionneur", "fluides", "U1", ["perte-de-charge", "bernoulli", "boucle-de-regulation"]],
  //   objet · BTS CIRA, PP · l'actionneur du procédé ; la cavitation qui ronge l'acier
  ["surete-de-fonctionnement", "La sûreté de fonctionnement : fiabilité, disponibilité, maintenabilité, sécurité ; MTBF et taux de défaillance", "signal", "U1", ["demi-vie-hasard", "loi-geometrique-exponentielle", "esperance"]],
  //   loi · BTS CIRA, MS, PP, élec · la loi exponentielle de la panne : la même que la désintégration radioactive
  ["analyse-des-risques-hazop-sil", "HAZOP et SIL : chercher ce qui peut mal tourner, et chiffrer la protection", "signal", "U2", ["surete-de-fonctionnement", "probabilites-conditionnelles", "arbres-probabilites"]],
  //   opération · BTS CIRA, PP, MS · Seveso 1976, Bhopal 1984 : les normes écrites après les accidents ; l'arbre de défaillance est un arbre de probabilités

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_PROCEDES_CHIMIE_INDUSTRIELLE ========
  ["echangeur-de-chaleur", "L'échangeur : co-courant, contre-courant, le coefficient global, la DTLM, l'efficacité", "thermique", "U1", ["resistance-thermique", "conservation-du-debit", "capacite-thermique"]],
  //   objet · BTS PP, CIRA, FED, métiers de la chimie · pourquoi le contre-courant gagne toujours
  ["loi-de-poiseuille", "La loi de Poiseuille : le débit en r⁴, et pourquoi un tuyau deux fois plus fin passe seize fois moins", "fluides", "U1", ["perte-de-charge", "conservation-du-debit"]],
  //   loi · BTS PP, bâtiment · Poiseuille, médecin, 1840, mesurant le sang dans des capillaires de verre
  ["loi-de-jurin", "La loi de Jurin : l'eau qui monte dans un tube fin", "fluides", "U1", ["tension-superficielle"]],
  //   loi · BTS PP, bâtiment · Jurin, 1718 ; la sève des arbres, l'encre du buvard
  ["pompes-npsh-cavitation", "Choisir une pompe : hauteur manométrique, courbe de pompe, point de fonctionnement, NPSH et cavitation", "fluides", "U1", ["bernoulli", "perte-de-charge", "point-de-fonctionnement"]],
  //   objet · BTS CIRA, PP, FED, MS · la pompe qui aspire trop fort fait bouillir l'eau froide
  ["diagramme-de-clapeyron", "Le diagramme (p, v) : le travail d'un gaz est une aire", "thermique", "U1", ["thermique-gaz-parfait", "integrale-aire", "premier-principe"]],
  //   loi · BTS CIRA, PP · Clapeyron, 1834, relit Carnot et dessine ce que Carnot n'avait pas dessiné
  ["diagrammes-thermodynamiques", "Les diagrammes des machines : entropique, de Mollier, du frigoriste ; le cycle dessiné", "thermique", "U2", ["diagramme-de-clapeyron", "entropie-second-principe", "machine-frigorifique"]],
  //   opération · BTS CIRA, FED · lire un cycle frigorifique sur un diagramme enthalpique
  ["rheologie", "La rhéologie : viscosité, fluides newtoniens ou non, le ketchup qui coule quand on le secoue", "fluides", "U1", ["perte-de-charge", "frottements"]],
  //   loi · BTS métiers de la chimie, PP · rhéofluidifiant, rhéoépaississant, thixotrope : la peinture qui ne coule pas du pinceau
  ["mouillage-young-dupre", "Le mouillage : l'angle de contact, la goutte qui s'étale ou qui perle", "fluides", "U1", ["tension-superficielle", "loi-de-jurin"]],
  //   loi · BTS métiers de la chimie, bâtiment · Young, 1805 ; le lotus et la vitre autonettoyante

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_MECANIQUE_MAINTENANCE ========
  ["contrainte-deformation", "Contrainte et déformation : la force par unité de surface, l'allongement relatif", "materiaux", "1re", ["pression-force-surface", "loi-de-hooke", "elasticite-limite"]],
  //   objet · bac pro G1 G3, STI2D, BTS MS, bâtiment, TP · le pascal pour un solide
  ["module-d-young", "Le module d'Young : la raideur d'une matière, pas d'un objet", "materiaux", "Tle", ["contrainte-deformation", "coefficient-proportionnalite"]],
  //   loi · STI2D, BTS MS, bâtiment · Young, 1807 ; l'acier à 210 GPa, le caoutchouc à 0,01
  ["traction-flexion-torsion", "Traction, compression, flexion, torsion, cisaillement : les cinq façons de solliciter une poutre", "materiaux", "U1", ["contrainte-deformation", "moment-d-une-force", "module-d-young"]],
  //   loi · BTS MS, bâtiment, TP · Galilée, 1638, et la poutre encastrée des Discorsi
  ["flambement", "Le flambement : la colonne qui plie avant de casser, la charge critique d'Euler", "materiaux", "U2", ["traction-flexion-torsion", "energie-potentielle-stabilite"]],
  //   loi · BTS bâtiment, TP, MS · Euler, 1744 ; pourquoi une règle fléchit toujours du même côté
  ["fatigue-des-materiaux", "La fatigue : la pièce qui casse après dix mille fois une force qu'elle supportait", "materiaux", "U2", ["contrainte-deformation", "elasticite-limite", "surete-de-fonctionnement"]],
  //   loi · BTS MS, bâtiment · Wöhler, 1860, et les essieux de chemin de fer ; le Comet de 1954
  ["essais-mecaniques", "Les essais : traction, dureté, résilience, et la courbe qu'ils donnent", "materiaux", "U1", ["contrainte-deformation", "module-d-young", "energie-mecanique"]],
  //   instrument · BTS MS, bâtiment, métiers de la chimie · Brinell, Vickers, Charpy : trois façons de taper sur une éprouvette
  ["vibrations-des-machines", "Les vibrations d'une machine : balourd, résonance, et l'analyse vibratoire qui prévoit la panne", "ondes", "U1", ["resonance", "timbre-spectre", "vitesse-angulaire"]],
  //   instrument · BTS MS, élec · le spectre d'une vibration dit quel roulement va lâcher
  ["lubrification-tribologie", "Frottement, usure, lubrification : le film d'huile qui sépare les surfaces", "forces", "U1", ["frottement-solide-coulomb", "rheologie", "effet-joule"]],
  //   loi · BTS MS · Reynolds encore, 1886, avec le palier hydrodynamique
  ["transmissions-mecaniques", "Engrenages, courroies, chaînes, vis-écrou : transmettre et transformer un mouvement", "forces", "1re", ["vitesse-angulaire", "levier", "conservation-energie"]],
  //   objet · bac pro G1, STI2D, BTS MS · le rapport de réduction est une fraction qui tourne
  ["hydraulique-pneumatique", "Vérins, distributeurs, centrales : la puissance par le fluide, et la pression qui fait la force", "fluides", "U1", ["transmission-pression", "conservation-du-debit", "pompes-npsh-cavitation"]],
  //   objet · bac pro G1, BTS MS, PP · Pascal, 1653, et le cric du garage
  ["thermographie-infrarouge", "La caméra thermique : voir la chaleur, trouver la connexion qui chauffe", "mesure", "U1", ["loi-de-wien", "loi-de-stefan-boltzmann", "effet-joule"]],
  //   instrument · BTS MS, élec, bâtiment · le bilan annuel d'une armoire électrique
  ["controles-non-destructifs", "Contrôler sans casser : ultrasons, ressuage, magnétoscopie, radiographie", "mesure", "U2", ["echo-sonar", "champ-magnetique", "activite-radioprotection"]],
  //   instrument · BTS MS, bâtiment, TP · l'échographie d'une soudure
  ["maintenance-preventive-predictive", "Corrective, préventive, prédictive : réparer après, avant, ou juste à temps", "signal", "U1", ["surete-de-fonctionnement", "vibrations-des-machines", "thermographie-infrarouge"]],
  //   loi · BTS MS, élec, PP · la norme EN 13306 ; la courbe en baignoire des défaillances
];

// Les talons de chimie : 21 du lycée, 17 de la prépa (22 du lycée jusqu'au 14/12/2026 : tests-chimiques
// a reçu son étape, tri12, et sa ligne est passée dans chimie.js) ; 19 du lycée depuis le même jour
// (dilution et schema-de-lewis ont reçu les leurs, tri13 et carbone12) ; et le dernier talon du cycle 4,
// corps-pur-melange, a reçu la sienne, tri14, le même jour.
export const TALONS_CHIMIE = [
  // ======== LE LYCÉE — audit de la physique-chimie du lycée (audits/AUDIT-PHYSIQUE-CHIMIE-LYCEE.md), programmes de 2019 et 2023 ========
  // ---- la matière et l'analyse
  ["couleur-complementaire", "La couleur d'une solution : la complémentaire de ce qu'elle absorbe", "analyse", "1re", ["synthese-soustractive"]],
  //   loi · 1re « couleur d'une espèce en solution, spectre d'absorption »
  ["conductimetrie", "La conductimétrie : les ions qui portent le courant, loi de Kohlrausch", "analyse", "Tle", ["concentration-molaire", "loi-d-ohm"]],
  //   instrument · Tle « conductance, conductivité, loi de Kohlrausch, titrage conductimétrique »

  // ---- la liaison et la cohésion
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
  ["reacteurs-continus", "Le réacteur continu : la chimie en usine, temps de passage et taux de conversion", "procedes", "U2", ["loi-de-vitesse", "conservation-du-debit"]],
  //   objet · PC « réacteur parfaitement agité continu, réacteur piston »
  ["catalyse-organometallique", "Les cycles catalytiques : le métal qui fait et défait les liaisons", "cinetique", "U2", ["complexes", "catalyseur"]],
  //   loi · PC « cycles catalytiques, hydrogénation en catalyse homogène »
  ["diels-alder", "La réaction de Diels-Alder : faire un cycle d'un seul coup", "organique", "U2", ["orbitales-moleculaires", "eliminations-additions"]],
  //   opération · PC « réaction de Diels-Alder, règle d'Alder »
  ["enolates-aldolisation", "Énols, énolates, aldolisation : le carbone qui attaque le carbone", "organique", "U2", ["carbonyle-organomagnesiens", "acides-forts-faibles"]],
  //   opération · PC « tautomérie céto-énolique, C-alkylation, aldolisation, crotonisation, Michael »
  ["esters-amides-peptides", "Esters, amides, et la liaison peptidique : comment se fabriquent les protéines", "organique", "U2", ["esters", "amines-amides"]],
  //   opération · PC « synthèse d'esters et d'amides, polyamides, structure primaire des peptides » — un pont vers le vivant
  // ======== LES MÉTIERS — audit des filières techniques (audits/AUDIT-FILIERES-TECHNIQUES.md), 15/12/2026 : bac pro, STI2D, BTS électrotechnique, FED, bâtiment ========
  ["anode-sacrificielle", "L'anode sacrificielle : le zinc qui meurt à la place de l'acier", "oxydoreduction", "Tle", ["corrosion", "classement-des-metaux"]],
  //   loi · bac pro G1 G3 G6 Tle, STI2D 1re, BTS FED et bâtiment · la coque du bateau, le ballon d'eau chaude
  ["durete-de-l-eau", "L'eau dure : calcaire, titre hydrotimétrique, et le tartre dans la chaudière", "analyse", "U1", ["precipitation", "titrage", "concentration-molaire"]],
  //   instrument · BTS FED, bâtiment · le dosage de l'eau, geste quotidien du chauffagiste
  ["traitement-de-l-eau", "Traiter l'eau : adoucir, déminéraliser, désinfecter", "reactions", "U1", ["durete-de-l-eau", "solvatation"]],
  //   opération · BTS FED, bâtiment · la résine échangeuse d'ions, le chlore
  ["ciment-et-beton", "Le ciment qui prend : la chimie du béton, et le béton bas carbone", "reactions", "U1", ["reactions-industrielles", "cristaux-ioniques-covalents"]],
  //   loi · BTS bâtiment 2026 · Vicat (1817), le Panthéon de Rome, et pourquoi le ciment pèse 8 % du CO₂ mondial
  ["combustion-incomplete", "La combustion incomplète : le monoxyde de carbone, le tueur silencieux", "reactions", "1re", ["combustion-equation", "reactif-limitant"]],
  //   loi · bac pro tous groupements 1re, STI2D 1re, BTS FED · la flamme jaune au lieu de bleue
  ["valorisation-des-dechets", "Valoriser : incinération, méthanisation, recyclage des polymères et des métaux", "reactions", "U1", ["combustion-equation", "polymeres"]],
  //   loi · BTS bâtiment 2026, bac pro G5 G6 · la fin de vie d'un matériau fait partie de sa chimie

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_AUTOMATISME_REGULATION ========
  ["analyseurs-industriels", "Les analyseurs en ligne : pH, conductivité, oxygène, infrarouge, chromatographe ; la boucle d'échantillonnage", "analyse", "U2", ["ph", "conductimetrie", "chromatographie"]],
  //   instrument · BTS CIRA, PP, métiers de la chimie · le laboratoire embarqué dans la tuyauterie

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_PROCEDES_CHIMIE_INDUSTRIELLE ========
  ["bilan-matiere", "Le bilan de matière : ce qui entre, ce qui sort, ce qui s'accumule, ce qui réagit", "procedes", "U1", ["conservation-de-la-masse", "tableau-d-avancement", "conservation-du-debit"]],
  //   loi · BTS PP, CIRA, métiers de la chimie · Lavoisier appliqué à une usine entière
  ["bilan-energie-procede", "Le bilan d'énergie d'un procédé : l'enthalpie qui entre et qui sort, les utilités", "procedes", "U1", ["enthalpie-physique", "enthalpie-de-reaction", "bilan-matiere"]],
  //   loi · BTS PP, CIRA · la vapeur, l'eau, l'air comprimé, l'azote : les utilités d'une usine
  ["operations-unitaires", "Les opérations unitaires : une usine est une suite de gestes simples, séparer, chauffer, mélanger, réagir", "procedes", "U1", ["bilan-matiere", "decanter-filtrer", "distillation"]],
  //   objet · BTS PP, métiers de la chimie, CIRA · Little, 1915 : l'idée qui a fondé le génie chimique
  ["rectification-azeotrope", "La rectification : la colonne à plateaux, le reflux, l'engorgement, et l'azéotrope qu'on ne sépare pas", "procedes", "U2", ["distillation-fractionnee", "melanges-binaires", "bilan-matiere"]],
  //   loi · BTS CIRA, PP, métiers de la chimie · pourquoi l'alcool s'arrête à 96 %
  ["extraction-industrielle", "Extraire à l'échelle industrielle : liquide-liquide à contre-courant, solide-liquide, le coefficient de partage", "procedes", "U1", ["extraction-liquide-liquide", "operations-unitaires"]],
  //   opération · BTS PP, métiers de la chimie, CIRA · le café soluble, le sucre de betterave
  ["filtration-separation-solides", "Filtrer, décanter, centrifuger, tamiser : séparer un solide d'un liquide ou d'un autre solide", "procedes", "U1", ["decanter-filtrer", "poussee-d-archimede", "masse-volumique"]],
  //   opération · BTS PP · la station d'épuration, le lait écrémé
  ["sechage-evaporation", "Sécher et évaporer : l'air humide qui emporte l'eau, l'évaporateur à multiple effet", "procedes", "U1", ["air-humide", "energie-changement-d-etat", "bilan-energie-procede"]],
  //   opération · BTS PP · le sel de Guérande et la poudre de lait, même physique
  ["cristallisation", "La cristallisation : sursaturation, germination, croissance, et la taille des grains", "procedes", "U2", ["solubilite-saturation", "etat-cristallin", "precipitation"]],
  //   opération · BTS PP, métiers de la chimie · le sucre en morceaux, le médicament en comprimés
  ["broyage-melange", "Broyer et mélanger : la taille des grains, l'énergie de broyage, l'homogénéité d'un mélange", "procedes", "U1", ["operations-unitaires", "variabilite-mesure"]],
  //   opération · BTS PP, bâtiment (granulats) · le ciment commence par un broyeur
  ["echange-d-ions-membranes", "Résines échangeuses d'ions et membranes : adoucir, dessaler, filtrer à l'échelle de la molécule", "procedes", "U2", ["traitement-de-l-eau", "solvatation", "pression-osmotique"]],
  //   opération · BTS CIRA, PP, FED · l'osmose inverse qui dessale la mer
  ["diagramme-d-ostwald", "Régler une combustion : excès d'air, CO et CO₂ dans les fumées, le diagramme d'Ostwald", "reactions", "U1", ["combustion-incomplete", "pouvoir-calorifique", "reactif-limitant"]],
  //   instrument · BTS CIRA, PP, FED · l'analyseur de fumées du chauffagiste ; pouvoir comburivore et fumigène
  ["qualite-de-l-eau", "Juger une eau : TH, TA, TAC, DCO, DBO, matières en suspension", "analyse", "U1", ["durete-de-l-eau", "titrage", "ph"]],
  //   instrument · BTS CIRA, PP, FED, métiers de la chimie · les indices de l'eau potable et de l'eau rejetée
  ["station-d-epuration", "La station d'épuration : dégrillage, décantation, boues activées, coagulation-floculation", "procedes", "U1", ["filtration-separation-solides", "qualite-de-l-eau", "catalyseur"]],
  //   loi · BTS PP, CIRA · une usine à l'envers, qui défait ce que la ville a fait
  ["cycle-de-l-azote", "Le cycle de l'azote : fixation, nitrification, et les engrais de Haber-Bosch", "reactions", "U1", ["cycle-du-carbone", "equilibre-chimique", "reactions-industrielles"]],
  //   loi · BTS PP, métiers de la chimie · Haber, 1909, Bosch, 1913 : la réaction qui nourrit la moitié de l'humanité
  ["validation-de-methode", "Valider une méthode d'analyse : linéarité, limites de détection, répétabilité, justesse, robustesse", "analyse", "U1", ["incertitude-type", "comparer-a-la-reference", "ajustement-non-affine"]],
  //   opération · BTS métiers de la chimie · le laboratoire qui prouve qu'il mesure juste
  ["spectroscopie-uv-visible", "La spectroscopie UV-visible : Beer-Lambert pour de bon, la couleur dosée", "analyse", "U1", ["beer-lambert", "couleur-complementaire", "niveaux-d-energie"]],
  //   instrument · BTS métiers de la chimie, PP, CIRA · la cuve de 1 cm, le blanc, la droite d'étalonnage
  ["absorption-emission-atomiques", "L'absorption et l'émission atomiques : la flamme qui dose les métaux", "analyse", "U2", ["spectres-de-raies", "test-de-flamme", "spectroscopie-uv-visible"]],
  //   instrument · BTS métiers de la chimie · le test de flamme du collège, devenu instrument de laboratoire
  ["chromatographies-instrumentales", "CPG et CLHP : la chromatographie en colonne sous pression, l'étalonnage interne, le couplage avec la masse", "analyse", "U2", ["chromatographie", "spectrometrie-de-masse", "validation-de-methode"]],
  //   instrument · BTS métiers de la chimie, PP · Tswett, 1903, et ses pigments de feuilles
  ["titrages-complexometriques", "Les titrages par complexation et par précipitation : l'EDTA, le nitrate d'argent", "acides-bases", "U1", ["titrage", "complexes", "precipitation"]],
  //   opération · BTS métiers de la chimie, CIRA · la dureté de l'eau dosée par l'EDTA
  ["tensioactifs-emulsions", "Les tensioactifs : une tête qui aime l'eau, une queue qui la fuit ; émulsions, mousses, suspensions", "liaison", "U1", ["savon-amphiphile", "tension-superficielle", "cohesion-interactions"]],
  //   objet · BTS métiers de la chimie · la mayonnaise, la crème, la peinture : des émulsions qui tiennent
  ["colloides-stabilite", "Les colloïdes et leur stabilité : ce qui empêche la crème de se séparer", "liaison", "U2", ["tensioactifs-emulsions", "marche-au-hasard", "van-der-waals"]],
  //   loi · BTS métiers de la chimie · Graham, 1861 ; le brownien de Perrin dans un verre de lait
  ["transition-vitreuse-polymeres", "Thermoplastique, thermodurcissable, élastomère ; la transition vitreuse, le vieillissement", "organique", "U1", ["polymeres", "cohesion-interactions", "temperature"]],
  //   loi · BTS métiers de la chimie, PP, bâtiment · le même polymère est verre froid et caoutchouc chaud
  ["polymerisation", "Polymériser : en chaîne ou par étapes, radicalaire ou par condensation ; le degré de polymérisation", "organique", "U2", ["polymeres", "mecanisme-reactionnel", "esters-amides-peptides"]],
  //   opération · BTS métiers de la chimie, PP · Baekeland 1907, Carothers 1935 : le plastique et le nylon
  ["stereochimie-industrielle", "Racémique, excès énantiomérique, synthèse asymétrique : pourquoi la moitié d'une molécule peut être un poison", "organique", "U2", ["stereodescripteurs", "chiralite", "pouvoir-rotatoire"]],
  //   loi · BTS métiers de la chimie · la thalidomide, 1961 ; Knowles et Noyori, Nobel 2001
  ["activations-de-reaction", "Activer autrement : micro-ondes, ultrasons, lumière, électricité, transfert de phase", "cinetique", "U2", ["energie-d-activation", "catalyseur", "photon"]],
  //   opération · BTS métiers de la chimie · la chimie verte cherche l'énergie la moins chère
  ["nanomateriaux-cycle-de-vie", "Nanomatériaux et cycle de vie : du berceau à la tombe, l'analyse qui compte tout", "solide", "U2", ["valorisation-des-dechets", "reseau-cristallin", "bilan-matiere"]],
  //   loi · BTS PP, métiers de la chimie, bâtiment · l'analyse du cycle de vie, normalisée ISO 14040
];
