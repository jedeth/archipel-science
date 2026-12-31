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
  Le 19/12/2026, loi-de-coulomb a reçu la sienne, charges2, sur l'île neuve des charges, et a rejoint physique.js.
  Le 22/12/2026, l'île « Le courant qui tourne » (alternatif1 à 5, la première de l'océan des notions appliquées) donne la leur
  à cinq talons des métiers : grandeur-sinusoidale et lineariser-combiner-sinusoides rejoignent maths.js ; valeur-efficace,
  puissance-active-reactive et representation-de-fresnel rejoignent physique.js. Il en reste 272.

  Le 24/12/2026, à la demande de Jérôme, claude.ai verse le catalogue de la V3 et de la V4 : 419 talons de plus.
  V3 : le lycée général complété sur les programmes de maths parus le 2 avril 2026 (114 talons), et la physique appliquée des
  voies professionnelle et technologique (107). V4 : de la terminale à la licence (198). Rien n'est joué :
  ce sont des talons. Les sources et les choix sont dans audits/V3-CATALOGUE-DES-NOTIONS.md et audits/V4-OCEAN-DES-NOTIONS.md.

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
  ["limite-fonction-asymptote", "Limites d'une fonction et asymptotes : la courbe qui s'approche autant qu'on veut", "analyse", "Tle", ["limite-suite", "courbe-d-une-fonction"]],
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
  ["interets-composes", "Les intérêts composés : le capital qui grandit comme une suite géométrique", "suites", "Tle", ["suite-geometrique", "pourcentage"]],
  //   loi · bac pro maths (spécialités sans physique-chimie) · la même suite que la décroissance radioactive, dans l'autre sens

  // ======== LES SCIENCES APPLIQUÉES — audit électronique, automatisme, procédés, maintenance (audits/AUDIT-SCIENCES-APPLIQUEES.md), 15/12/2026 : BTS CIEL, CIRA, pilotage de procédés, métiers de la chimie, maintenance des systèmes · TALONS_PROCEDES_CHIMIE_INDUSTRIELLE ========
  ["cartes-de-controle", "Les cartes de contrôle et le Z-score : surveiller une mesure dans le temps, comparer des laboratoires", "statistiques", "U1", ["variabilite-mesure", "moyenne", "dispersion"]],
  //   instrument · BTS métiers de la chimie, PP · Shewhart, 1924, aux Bell Labs

  // ======== V3 — LE LYCÉE GÉNÉRAL, COMPLÉTÉ (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- la seconde (programme de 2026)
  ["produit-cartesien", "Le produit cartésien : tous les couples, rangés dans un tableau", "logique", "2de", ["ensembles", "reperage-plan"]],
  //   objet · 2de 2026 « couple, produit cartésien » · Descartes, 1637 : un point du plan devient un couple de nombres
  ["encadrement-decimal", "Encadrer un réel entre deux décimaux, à 10⁻ⁿ près", "nombres", "2de", ["decimaux", "nombres-reels"]],
  //   opération · 2de 2026 « encadrement décimal ; encadrer √2 par balayage » · Stevin, La Disme, 1585
  ["developpement-decimal-periodique", "Un tiers n'est pas décimal : les chiffres d'un rationnel finissent par se répéter", "nombres", "2de", ["fraction-quotient", "division-euclidienne"]],
  //   loi · 2de 2026, démonstration « 1/3 n'est pas décimal » ; approfondissement « périodicité des rationnels »
  ["comparaison-additive-multiplicative", "Comparer deux quantités : par leur différence ou par leur quotient", "proportionnalite", "2de", ["grandeur-quotient", "pourcentage"]],
  //   opération · 2de 2026 « comparaison additive et multiplicative »
  ["inegalite-des-moyennes", "Moyenne arithmétique, moyenne géométrique : laquelle est la plus grande ?", "nombres", "2de", ["racine-carree", "identites-remarquables"]],
  //   loi · 2de 2026, approfondissement ; repris en Tle 2027 · Euclide, Éléments, VI.13 : la moyenne géométrique se construit dans un demi-cercle
  ["ensemble-de-definition", "L'ensemble de définition : là où la formule a un sens", "fonctions", "2de", ["notion-fonction", "intervalles"]],
  //   objet · 2de 2026 « ensemble de définition »
  ["equation-quotient", "L'équation quotient A(x)/B(x) = k : résoudre sans jamais diviser par zéro", "equations", "2de", ["equation-produit-nul", "ensemble-de-definition", "tableau-de-signes"]],
  //   opération · 2de 2026 « équation quotient avec ensemble de définition »
  ["fonction-valeur-absolue", "La fonction valeur absolue : une courbe en V", "fonctions", "2de", ["valeur-absolue", "fonction-affine"]],
  //   objet · 2de 2026 « fonctions valeur absolue, carré, inverse »
  ["extremums", "Maximum et minimum : le plus haut et le plus bas d'une courbe sur un intervalle", "fonctions", "2de", ["variations"]],
  //   objet · 2de 2026 « maximum, minimum ; problèmes d'optimisation » · Fermat, 1637 : la méthode des maxima et minima
  ["taux-d-accroissement", "Le taux d'accroissement : la pente entre deux points d'une courbe", "fonctions", "2de", ["fonction-affine", "grandeur-quotient"]],
  //   objet · 2de 2026 « taux d'accroissement » ; 1re 2026 « taux de variation, sécantes »
  ["relation-de-chasles", "La relation de Chasles : AB + BC = AC, on enchaîne les déplacements", "reperes", "2de", ["somme-vecteurs"]],
  //   loi · 2de 2026 « somme de vecteurs (relation de Chasles) » · Michel Chasles, 1837
  ["norme-d-un-vecteur", "Base orthonormée et norme : la longueur d'un vecteur par Pythagore", "reperes", "2de", ["coordonnees-vecteur", "theoreme-pythagore"]],
  //   objet · 2de 2026 « base orthonormée, norme »
  ["positions-relatives-droites", "Parallèles ou sécantes : le décider par le calcul, et trouver le point commun", "reperes", "2de", ["equation-cartesienne-droite", "systeme-deux-equations"]],
  //   opération · 2de 2026 « parallélisme et sécance, point d'intersection »
  ["regions-du-plan", "Une inégalité découpe le plan : demi-plans et régions", "reperes", "2de", ["equation-droite", "inequations"]],
  //   objet · 2de 2026, approfondissement « parties du plan définies par des inégalités »
  ["barycentre", "Le barycentre : le point d'équilibre de points pesants", "reperes", "2de", ["somme-vecteurs", "produit-vecteur-reel", "moyenne-ponderee"]],
  //   objet · 2de 2026 et Tle 2027, approfondissement · Archimède, la loi du levier ; Möbius, Le Calcul barycentrique, 1827
  ["aire-par-le-sinus", "L'aire d'un triangle par le sinus : ½ ab sin C", "trigonometrie", "2de", ["aire-triangle", "cosinus-sinus-triangle"]],
  //   loi · 2de 2026, approfondissement
  ["concours-des-droites-du-triangle", "Hauteurs, médianes, médiatrices : trois droites, un seul point", "geometrie", "2de", ["hauteurs-triangle", "mediatrice", "barycentre"]],
  //   loi · 2de 2026, approfondissement · Euler, 1765 : trois de ces points sont alignés
  ["longueur-d-une-courbe", "La longueur d'une courbe : l'approcher par des segments de plus en plus courts", "numerique", "2de", ["milieu-distance-repere", "courbe-d-une-fonction"]],
  //   opération · 2de 2026, algorithme « longueur approchée d'une portion de courbe » · Archimède encadre π par des polygones
  ["boite-a-moustaches", "La boîte à moustaches : résumer une série en cinq nombres, et comparer deux séries d'un coup d'œil", "statistiques", "2de", ["mediane", "dispersion"]],
  //   instrument · 2de 2026 « quartiles, boîtes à moustaches » (automatisme de 1re) · John Tukey, 1977
  ["classes-et-frequences-cumulees", "Regrouper en classes : l'histogramme, les fréquences cumulées, la classe médiane", "statistiques", "2de", ["histogramme", "mediane"]],
  //   opération · 2de 2026 « regroupement en classes, polygone des fréquences cumulées »
  ["tableau-croise", "Le tableau croisé : fréquences marginales et fréquences conditionnelles", "statistiques", "2de", ["pourcentage", "recueillir-donnees"]],
  //   instrument · 2de 2026 « croisement de deux variables qualitatives » (venu de la 1re)
  ["loi-de-probabilite", "La loi de probabilité : une probabilité pour chaque issue, et le total fait 1", "probabilites", "2de", ["equiprobabilite", "frequences-stabilisation"]],
  //   objet · 2de 2026 « loi de probabilité sur un univers fini »
  ["faux-positifs-sensibilite", "Faux positifs, faux négatifs : ne pas confondre la probabilité de B sachant A et celle de A sachant B", "probabilites", "2de", ["tableau-croise", "arbres-probabilites"]],
  //   loi · 2de 2026 « sensibilité, spécificité » ; maths complémentaires 2027 « valeurs prédictives » ; enseignement scientifique de Tle
  // ---- la première : spécialité et maths de l'enseignement scientifique (programmes de 2026)
  ["condition-necessaire-suffisante", "Nécessaire, suffisante : ce qu'il faut, ce qui suffit", "logique", "1re", ["implication-reciproque", "contraposee"]],
  //   objet · 1re 2026 « conditions nécessaire et suffisante »
  ["negation-d-une-proposition", "Nier une proposition : le contraire de « tous » est « au moins un ne… pas »", "logique", "1re", ["quantificateurs", "contraposee"]],
  //   opération · 1re 2026 « négation d'une proposition quantifiée »
  ["modes-de-generation-suite", "Fabriquer une suite : par une formule, de proche en proche, par un algorithme, par un dessin", "suites", "1re", ["regle-d-une-suite", "notion-fonction"]],
  //   objet · 1re 2026 « modes de génération d'une suite »
  ["somme-suite-arithmetique", "La somme d'une suite arithmétique : la moyenne des deux bouts, fois le nombre de termes", "suites", "1re", ["suite-arithmetique", "somme-1-a-n"]],
  //   loi · 1re 2026, démonstration « 1 + 2 + … + n » · le jeune Gauss et la somme de 1 à 100 (anecdote)
  ["sens-de-variation-suite", "Une suite monte ou descend : le signe de u(n+1) − u(n)", "suites", "1re", ["suite-arithmetique", "suite-geometrique", "variations"]],
  //   opération · 1re 2026 « sens de variation d'une suite »
  ["limite-intuitive-suite", "Vers quoi va une suite : un nombre, l'infini, ou rien du tout", "suites", "1re", ["suite-geometrique", "sens-de-variation-suite"]],
  //   objet · 1re 2026 « intuition de la limite : finie, infinie, absence de limite »
  ["approximation-affine", "L'approximation affine : tout près de a, la courbe se confond avec sa tangente", "analyse", "1re", ["nombre-derive", "tangente"]],
  //   loi · 1re 2026 « approximation linéaire de f(a + h) » · Newton et Leibniz, années 1670
  ["derivabilite-en-un-point", "Continue, mais pas dérivable : la valeur absolue en 0, la racine carrée en 0", "analyse", "1re", ["nombre-derive", "fonction-valeur-absolue", "fonction-cube-racine"]],
  //   loi · 1re 2026 « dérivabilité de la valeur absolue en 0 ; √x non dérivable en 0 »
  ["position-relative-courbes", "Laquelle des deux courbes est au-dessus : le signe de la différence", "fonctions", "1re", ["tableau-de-signes", "signe-derivee"]],
  //   opération · 1re 2026 « position relative de courbes »
  ["inegalite-par-etude-de-fonction", "Démontrer une inégalité en étudiant une fonction", "analyse", "1re", ["signe-derivee", "extremums"]],
  //   opération · 1re 2026 « inégalités par étude de fonctions »
  ["exponentielle-et-suites-geometriques", "L'exponentielle prolonge les suites géométriques : ce qui se passe entre deux entiers", "fonctions", "1re", ["fonction-exponentielle", "suite-geometrique"]],
  //   loi · 1re 2026 « lien avec les suites géométriques, dérivée de t ↦ e^(at), modélisation » · Euler, 1748, Introductio in analysin infinitorum
  ["exponentielle-de-base-a", "Les fonctions x ↦ aˣ : elles montent si a dépasse 1, elles descendent sinon", "fonctions", "1re", ["croissance-exponentielle", "decroissance-exponentielle", "exposants-negatifs"]],
  //   objet · 1re 2026, maths de l'enseignement scientifique « fonctions exponentielles de base a »
  ["ajustement-affine", "Le nuage de points et la droite qui le résume : point moyen, interpoler, extrapoler", "statistiques", "1re", ["fonction-affine", "moyenne"]],
  //   instrument · 1re 2026, maths de l'enseignement scientifique et voie technologique « ajustement affine, point moyen » · Legendre, 1805 : les moindres carrés
  ["cercle-de-diametre-ab", "Les points M où MA·MB = 0 : le cercle de diamètre [AB]", "reperes", "1re", ["produit-scalaire", "triangle-rectangle-cercle"]],
  //   loi · 1re 2026, démonstration exigible · le théorème de l'angle droit inscrit, attribué à Thalès
  ["epreuves-independantes", "Deux épreuves indépendantes à la suite : on multiplie le long des branches", "probabilites", "1re", ["independance", "arbres-probabilites"]],
  //   loi · 1re 2026 « succession de deux épreuves indépendantes »
  ["epreuve-de-bernoulli", "L'épreuve de Bernoulli : succès ou échec, et on recommence", "probabilites", "1re", ["epreuves-independantes"]],
  //   objet · 1re 2026 « répétition de n ≤ 4 épreuves de Bernoulli » · Jacques Bernoulli, Ars Conjectandi, 1713
  ["linearite-de-l-esperance", "L'espérance d'une somme est la somme des espérances", "probabilites", "1re", ["esperance", "variable-aleatoire"]],
  //   loi · 1re 2026 « linéarité de l'espérance » ; Tle 2027
  ["konig-huygens", "König-Huygens : la variance est la moyenne des carrés moins le carré de la moyenne", "probabilites", "1re", ["variance-ecart-type-aleatoire", "identites-remarquables"]],
  //   loi · 1re 2026 « formule de König-Huygens »
  ["jeu-equitable", "Le jeu équitable : une espérance de gain nulle", "probabilites", "1re", ["esperance"]],
  //   objet · 1re 2026 « jeu équitable » · Pascal et Fermat, 1654, le problème des partis ; Huygens, 1657
  ["moyenne-d-echantillon", "Simuler des échantillons : la moyenne observée s'approche de l'espérance, à 2σ/√n près", "probabilites", "1re", ["esperance", "simulation-aleatoire", "variance-ecart-type-aleatoire"]],
  //   instrument · 1re 2026 « expérimentations : proportion d'écarts inférieurs à 2σ/√n »
  ["plus-court-chemin-sur-la-sphere", "Le plus court chemin sur la Terre : un arc de grand cercle", "geometrie", "1re", ["latitude-longitude", "sphere", "radian"]],
  //   loi · enseignement scientifique de 1re (2023), 3.1 « plus court chemin entre deux points de la surface »
  // ---- la terminale : spécialité et maths complémentaires (programmes de 2027)
  ["k-uplets-et-parties", "Compter sans énumérer : on ajoute les cas séparés, on multiplie les choix ; nᵏ listes, 2ⁿ parties", "probabilites", "Tle", ["denombrement", "produit-cartesien"]],
  //   loi · Tle 2027 « principes additif et multiplicatif, k-uplets, parties d'un ensemble »
  ["factorielle-permutations", "n! : le nombre de façons de ranger n objets", "probabilites", "Tle", ["denombrement"]],
  //   objet · Tle 2027 « n! et permutations »
  ["vecteurs-de-l-espace", "Les vecteurs de l'espace : combinaisons linéaires, bases et repères", "reperes", "Tle", ["coordonnees-vecteur", "reperage-pave", "colinearite"]],
  //   objet · Tle 2027 « vecteurs, droites et plans de l'espace »
  ["produit-scalaire-dans-l-espace", "Le produit scalaire dans l'espace : orthogonalité, norme, distance", "reperes", "Tle", ["produit-scalaire", "vecteurs-de-l-espace"]],
  //   opération · Tle 2027 « orthogonalité et distances dans l'espace »
  ["representation-parametrique", "La représentation paramétrique d'une droite : un point, un vecteur, un paramètre", "reperes", "Tle", ["vecteurs-de-l-espace", "equation-cartesienne-droite"]],
  //   objet · Tle 2027 « représentation paramétrique d'une droite »
  ["projete-orthogonal-sur-un-plan", "Le projeté orthogonal sur un plan : le point le plus proche", "reperes", "Tle", ["equation-de-plan", "produit-scalaire-dans-l-espace", "projete-orthogonal"]],
  //   loi · Tle 2027, démonstration exigible
  ["intersections-dans-l-espace", "Droites et plans qui se coupent : un système linéaire à résoudre", "reperes", "Tle", ["equation-de-plan", "representation-parametrique", "systeme-deux-equations"]],
  //   opération · Tle 2027 « traduction en systèmes linéaires : alignement, coplanarité, intersections »
  ["sphere-dans-l-espace", "La sphère dans l'espace : son équation, son plan tangent, sa section par un plan", "reperes", "Tle", ["equation-cercle", "produit-scalaire-dans-l-espace", "sphere"]],
  //   objet · Tle 2027, approfondissements
  ["operations-sur-les-limites", "Calculer une limite : sommes, produits, quotients, et les formes indéterminées", "suites", "Tle", ["limite-suite"]],
  //   opération · Tle 2027 « opérations sur les limites »
  ["inegalite-de-bernoulli", "L'inégalité de Bernoulli : (1 + a)ⁿ ≥ 1 + na, et qⁿ file vers l'infini", "suites", "Tle", ["recurrence", "suite-geometrique"]],
  //   loi · Tle 2027, démonstration exigible « limite de qⁿ » · Jacques Bernoulli, 1689
  ["suites-adjacentes", "Deux suites adjacentes : l'une monte, l'autre descend, elles se rejoignent", "suites", "Tle", ["suite-monotone-bornee", "limite-suite"]],
  //   loi · Tle 2027, approfondissement · Archimède : les polygones dedans et dehors du cercle
  ["suite-recurrente-d-ordre-2", "Les suites récurrentes linéaires d'ordre 2 : Fibonacci a une formule", "suites", "Tle", ["fibonacci", "second-degre", "suite-geometrique"]],
  //   loi · Tle 2027, approfondissement · de Moivre, puis Binet, 1843
  ["methode-de-heron", "La méthode de Héron : une racine carrée par des moyennes successives", "numerique", "Tle", ["racine-carree", "suite-recurrence", "limite-suite"]],
  //   opération · Tle 2027, approfondissement « méthodes de Newton et de Héron » · Héron d'Alexandrie, Iᵉʳ siècle ; la tablette babylonienne YBC 7289
  ["toile-d-araignee", "La toile d'araignée : voir une suite récurrente rebondir entre la courbe et la droite y = x", "suites", "Tle", ["suite-recurrence", "courbe-d-une-fonction"]],
  //   instrument · maths complémentaires 2027 « représentation de u(n+1) = f(u(n)) »
  ["fonction-reciproque", "La fonction réciproque : défaire une fonction, et replier sa courbe sur la droite y = x", "fonctions", "Tle", ["continuite-tvi", "variations"]],
  //   objet · Tle 2027 « ln, réciproque de exp » ; maths complémentaires « réciproque d'une fonction strictement monotone »
  ["fonction-tangente", "La fonction tangente : la pente du rayon, et ses asymptotes", "trigonometrie", "Tle", ["derivee-sin-cos", "limite-fonction-asymptote"]],
  //   objet · Tle 2027, approfondissement
  ["modele-de-malthus", "Malthus : une population qui croît en proportion d'elle-même", "analyse", "Tle", ["equation-differentielle", "croissance-exponentielle"]],
  //   loi · enseignement scientifique de Tle 3.4 ; maths complémentaires 2027 « modèles d'évolution » · Malthus, 1798
  ["equation-logistique", "L'équation logistique : une croissance qui plafonne", "analyse", "Tle", ["modele-de-malthus", "equation-y-prime-ay-b"]],
  //   loi · Tle 2027, approfondissement ; maths complémentaires « Verhulst » · Verhulst, 1838
  ["proprietes-de-l-integrale", "Linéarité, positivité, relation de Chasles : les règles de calcul de l'intégrale", "analyse", "Tle", ["integrale-aire"]],
  //   loi · Tle 2027 « linéarité, positivité, intégration des inégalités, relation de Chasles »
  ["aire-entre-deux-courbes", "L'aire entre deux courbes : l'intégrale de la différence", "analyse", "Tle", ["integrale-aire", "primitives", "position-relative-courbes"]],
  //   opération · Tle 2027 « aire entre deux courbes »
  ["volume-de-revolution", "Le volume d'un solide de révolution : empiler des disques", "analyse", "Tle", ["integrale-aire", "aire-disque", "volume-cone-pyramide"]],
  //   opération · maths complémentaires 2027 « calcul de volumes (solides de révolution) » · Archimède, la sphère et le cylindre ; Cavalieri, 1635
  ["methode-de-monte-carlo", "Monte-Carlo : calculer une aire en tirant des points au hasard", "numerique", "Tle", ["integrale-aire", "simulation-aleatoire", "loi-des-grands-nombres"]],
  //   instrument · Tle 2027 « méthode de Monte-Carlo » ; maths complémentaires « approximation de π » · l'aiguille de Buffon, 1777 ; Ulam et von Neumann, 1946
  ["algorithme-de-brouncker", "ln 2 par des rectangles : l'algorithme de Brouncker", "numerique", "Tle", ["logarithme", "integration-numerique"]],
  //   opération · Tle 2027 « algorithme de Brouncker » · Brouncker, 1668 : l'aire sous l'hyperbole
  ["algorithme-de-briggs", "L'algorithme de Briggs : fabriquer une table de logarithmes à la main", "numerique", "Tle", ["logarithme", "racine-carree", "dichotomie-numerique"]],
  //   opération · maths complémentaires 2027 « approche historique de la fonction logarithme » · Napier, 1614 ; Briggs, 1624
  ["inegalite-de-concentration", "La moyenne d'un échantillon se concentre : combien de tirages pour être sûr à 95 % ?", "probabilites", "Tle", ["bienayme-tchebychev", "somme-variables-aleatoires"]],
  //   loi · Tle 2027 « inégalité de concentration, taille d'échantillon »
  ["marche-aleatoire", "La marche aléatoire : pile j'avance, face je recule", "probabilites", "Tle", ["somme-variables-aleatoires", "loi-binomiale"]],
  //   objet · Tle 2027, approfondissement · Pearson nomme la « random walk » en 1905
  ["densite-de-probabilite", "La densité : une probabilité lue comme une aire sous la courbe", "probabilites", "Tle", ["integrale-aire", "loi-de-probabilite"]],
  //   objet · maths complémentaires 2027 « lois à densité »
  ["loi-uniforme", "La loi uniforme : toutes les valeurs d'un intervalle ont la même chance", "probabilites", "Tle", ["densite-de-probabilite"]],
  //   objet · maths complémentaires 2027 « loi uniforme sur [0, 1] et sur [a, b] »
  ["fonction-de-repartition", "La fonction de répartition : la probabilité d'être en dessous de x", "probabilites", "Tle", ["densite-de-probabilite", "primitives"]],
  //   objet · maths complémentaires 2027 « fonction de répartition »
  ["absence-de-memoire", "L'absence de mémoire : attendre encore ne dépend pas du temps déjà attendu", "probabilites", "Tle", ["loi-geometrique-exponentielle", "probabilites-conditionnelles"]],
  //   loi · maths complémentaires 2027 « temps d'attente : propriété sans mémoire »
  ["coefficient-de-correlation", "Le coefficient de corrélation : à quel point un nuage ressemble à une droite", "statistiques", "Tle", ["regression", "ajustement-affine"]],
  //   objet · maths complémentaires 2027 « droite des moindres carrés, coefficient de corrélation » · Galton, 1888 ; Pearson, 1896
  ["deciles-et-rapport-interdecile", "Déciles et rapport interdécile : mesurer l'écart entre le haut et le bas d'une répartition", "statistiques", "Tle", ["boite-a-moustaches", "courbe-de-lorenz-gini"]],
  //   objet · maths complémentaires 2027 « répartition des richesses, inégalités »
  // ---- la terminale, maths expertes (programme de 2019)
  ["equations-dans-c", "Les équations du second degré dans ℂ : un discriminant négatif n'arrête plus rien", "algebre", "TleX", ["second-degre", "nombre-i"]],
  //   opération · maths expertes « équations polynomiales » · Cardan, 1545 ; Bombelli, 1572
  ["complexes-et-geometrie", "Les complexes font de la géométrie : alignement, angle droit, cercle", "algebre", "TleX", ["module-argument", "plan-complexe"]],
  //   instrument · maths expertes « utilisation des nombres complexes en géométrie » · Wessel, 1799 ; Argand, 1806

  // ======== V3 — LA PHYSIQUE APPLIQUÉE DES VOIES PROFESSIONNELLE ET TECHNOLOGIQUE (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- la géométrie du chantier
  ["topographie", "Implanter et niveler : angles, distances et altitudes sur le chantier", "trigonometrie", "1re", ["cosinus-sinus-triangle", "theoreme-thales"]],
  //   instrument · bac pro technicien géomètre-topographe, travaux publics (groupement 6) · Snellius, 1617 : un arc de méridien mesuré par triangulation

  // ======== V4 — DE LA TERMINALE À LA LICENCE (bac + 1 à bac + 3) (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- bac + 1 : les fondements, l'analyse, l'algèbre linéaire
  ["image-directe-et-reciproque", "Image directe, image réciproque : ce qu'une application fait à une partie", "logique", "U1", ["injection-bijection", "ensembles"]],
  //   opération · MPSI, MP2I, L1 « applications » · Dedekind, 1888
  ["relation-d-ordre", "Les relations d'ordre : majorant, plus grand élément, ordre total ou partiel", "logique", "U1", ["ensembles", "operations-sur-inegalites"]],
  //   objet · MPSI, L1 « relations d'ordre »
  ["analyse-synthese", "Analyse-synthèse et récurrence forte : deux façons de trouver et de prouver", "logique", "U1", ["recurrence", "raisonnement-absurde"]],
  //   opération · MPSI, L1 « rudiments de logique, raisonnements »
  ["sommes-et-produits", "Les symboles Σ et Π : sommes doubles, télescopage, changement d'indice", "calcul-litteral", "U1", ["somme-suite-geometrique", "somme-suite-arithmetique"]],
  //   instrument · MPSI, L1 « calculs algébriques, sommes et produits » · Euler introduit Σ en 1755
  ["binome-de-newton", "La formule du binôme : développer (a + b)ⁿ d'un seul coup", "calcul-litteral", "U1", ["coefficients-binomiaux", "recurrence"]],
  //   loi · MPSI, L1 « formule du binôme » · al-Karaji, vers l'an 1000 ; Pascal, 1654 ; Newton, 1665
  ["partie-entiere-et-densite", "Partie entière, et densité des rationnels : entre deux réels, toujours une fraction", "nombres", "U1", ["borne-superieure", "ensembles-de-nombres"]],
  //   loi · MPSI, L1 « nombres réels »
  ["suites-de-cauchy", "Les suites de Cauchy : converger sans connaître sa limite", "analyse", "U1", ["limite-epsilon", "borne-superieure"]],
  //   loi · L1-L2 « suites de Cauchy, complétude de ℝ » · Cauchy, Cours d'analyse, 1821
  ["suites-recurrentes", "u(n+1) = f(u(n)) : points fixes, intervalles stables, convergence", "analyse", "U1", ["suite-recurrence", "continuite-tvi", "limite-epsilon"]],
  //   opération · MPSI, L1 « suites récurrentes »
  ["theoreme-de-la-bijection", "Continue et strictement monotone : une bijection, et sa réciproque est continue", "analyse", "U1", ["continuite-tvi", "fonction-reciproque", "injection-bijection"]],
  //   loi · MPSI, L1 « théorème de la bijection »
  ["derivees-successives", "Dérivées successives, classe Cⁿ, formule de Leibniz", "analyse", "U1", ["regles-derivation", "binome-de-newton"]],
  //   loi · MPSI, L1 « dérivées d'ordre supérieur » · Leibniz, 1695
  ["taylor-reste-integral", "Taylor avec reste intégral, inégalité de Taylor-Lagrange : savoir de combien on se trompe", "analyse", "U1", ["taylor", "integration-par-parties"]],
  //   loi · MPSI, L1 « formules de Taylor » · Taylor, 1715 ; Lagrange, 1797
  ["sommes-de-riemann", "Les sommes de Riemann : l'intégrale comme limite de sommes", "analyse", "U1", ["integrale-riemann", "integration-numerique"]],
  //   loi · MPSI, L1 « sommes de Riemann » · Riemann, 1854
  ["primitives-des-fractions-rationnelles", "Primitives des fractions rationnelles, et des fractions en sinus et cosinus", "analyse", "U1", ["fractions-rationnelles", "changement-de-variable"]],
  //   opération · L1 « calcul de primitives », règles de Bioche
  ["edo-lineaire-d-ordre-2", "y″ + ay′ + by = f : l'équation caractéristique, et le second membre", "analyse", "U1", ["oscillateur-amorti-edo", "equations-dans-c", "variation-de-la-constante"]],
  //   loi · MPSI, L1 « équations différentielles linéaires du second ordre à coefficients constants » · Euler, 1743
  ["courbes-parametrees", "Les courbes paramétrées : tangente, points singuliers, longueur", "analyse", "U1", ["representation-parametrique", "fonction-derivee"]],
  //   objet · L1-L2 « courbes paramétrées » · la cycloïde, de Roberval à Huygens, 1634-1659
  ["pgcd-de-polynomes", "Le PGCD de deux polynômes, les polynômes irréductibles : l'arithmétique recommence", "algebre", "U1", ["polynomes", "algorithme-euclide"]],
  //   opération · MPSI, L1 « arithmétique des polynômes »
  ["sous-espaces-et-somme-directe", "Sous-espaces vectoriels, somme directe, supplémentaires", "algebre", "U1", ["espace-vectoriel"]],
  //   objet · MPSI, L1 « sous-espaces, sommes » · Grassmann, 1844
  ["matrice-d-une-application-lineaire", "La matrice d'une application linéaire : un tableau pour une transformation", "algebre", "U1", ["application-lineaire", "produit-matrices"]],
  //   instrument · MPSI, L1 « matrices et applications linéaires » · Cayley, 1858
  ["projecteurs-et-symetries", "Projecteurs et symétries : projeter deux fois ne change plus rien", "algebre", "U1", ["sous-espaces-et-somme-directe", "application-lineaire"]],
  //   objet · MPSI, L1 « projecteurs, symétries »
  ["systemes-lineaires-et-rang", "Les systèmes linéaires : le rang, la compatibilité, la forme des solutions", "algebre", "U1", ["pivot-de-gauss", "noyau-image-rang"]],
  //   loi · MPSI, L1 « systèmes linéaires » · Rouché, 1875
  ["cauchy-schwarz", "L'inégalité de Cauchy-Schwarz : un produit scalaire ne dépasse jamais le produit des longueurs", "algebre", "U1", ["espace-euclidien"]],
  //   loi · MPSI, L1-L2 « inégalité de Cauchy-Schwarz » · Cauchy, 1821 ; Schwarz, 1888
  ["gram-schmidt", "Orthonormaliser une base : le procédé de Gram-Schmidt", "algebre", "U1", ["espace-euclidien", "cauchy-schwarz"]],
  //   opération · MPSI, L1-L2 « orthonormalisation » · Gram, 1883 ; Schmidt, 1907
  ["signature-d-une-permutation", "Cycles, transpositions, signature : une permutation est paire ou impaire", "algebre", "U1", ["permutations"]],
  //   loi · MPSI, L2 « groupe symétrique, signature » · le taquin, 1880 : la moitié des positions sont impossibles
  ["variables-aleatoires-discretes", "Variables aléatoires discrètes : la loi, l'espérance, la formule de transfert", "probabilites", "U1", ["espace-probabilise", "series"]],
  //   objet · MPSI, L1-L2 « variables aléatoires discrètes »
  ["independance-mutuelle", "L'indépendance mutuelle : plus forte que l'indépendance deux à deux", "probabilites", "U1", ["independance", "espace-probabilise"]],
  //   loi · MPSI, L1-L2 « indépendance mutuelle, lemme des coalitions »
  // ---- bac + 2 : séries, réduction, calcul différentiel, probabilités
  ["criteres-de-convergence-des-series", "Séries alternées, comparaison avec une intégrale, règle de d'Alembert", "analyse", "U2", ["series", "convergence-absolue", "integrales-generalisees"]],
  //   loi · MP, PC, L2 « séries numériques » · Leibniz ; d'Alembert, 1768
  ["series-de-fonctions", "Séries de fonctions : la convergence normale, et le droit d'intervertir", "analyse", "U2", ["suites-de-fonctions", "series"]],
  //   loi · MP, PC, L2 « séries de fonctions » · Weierstrass, années 1840-1860
  ["theoreme-de-dirichlet", "Le théorème de Dirichlet : quand la série de Fourier retrouve la fonction", "analyse", "U2", ["serie-fourier"]],
  //   loi · L2-L3 « convergence des séries de Fourier » · Dirichlet, 1829
  ["fonction-gamma", "La fonction Γ d'Euler : la factorielle entre les entiers", "analyse", "U2", ["integrales-a-parametre", "factorielle-permutations", "formule-de-stirling"]],
  //   objet · MP, L2-L3, exemple d'intégrale à paramètre · Euler, 1729
  ["transformee-de-laplace", "La transformée de Laplace : changer une équation différentielle en algèbre", "analyse", "U2", ["integrales-generalisees", "edo-lineaire-d-ordre-2"]],
  //   instrument · L2 de physique et de sciences pour l'ingénieur, BTS, PSI · Laplace, 1782 ; Heaviside, années 1890
  ["matrice-jacobienne", "La jacobienne et la règle de la chaîne : dériver une composée à plusieurs variables", "analyse", "U2", ["differentielle", "produit-matrices"]],
  //   loi · MP, PC, L2 « calcul différentiel » · Jacobi, 1841
  ["divergence-et-rotationnel", "Divergence, rotationnel, laplacien : ce qu'un champ de vecteurs fait autour d'un point", "analyse", "U2", ["gradient", "derivees-partielles"]],
  //   instrument · L2 « analyse vectorielle » ; outils de PCSI-PC · Maxwell, 1873 ; Gibbs et Heaviside, années 1880
  ["systemes-differentiels-lineaires", "X′ = AX : l'exponentielle de matrice résout le système", "analyse", "U2", ["exponentielle-de-matrice", "diagonalisation"]],
  //   loi · MP, PC, L2 « systèmes différentiels linéaires à coefficients constants »
  ["applications-lineaires-continues", "Applications linéaires continues, et la norme d'un opérateur", "topologie", "U2", ["normes-equivalentes", "application-lineaire"]],
  //   objet · MP, L2-L3 « espaces vectoriels normés »
  ["trigonalisation-et-polynome-minimal", "Trigonaliser ; le polynôme minimal ; le lemme des noyaux", "algebre", "U2", ["diagonalisation", "cayley-hamilton", "pgcd-de-polynomes"]],
  //   loi · MP, L2 « réduction des endomorphismes »
  ["formes-lineaires-et-dualite", "Formes linéaires, hyperplans, dualité", "algebre", "U2", ["noyau-image-rang"]],
  //   objet · MP, L2 « formes linéaires et hyperplans »
  ["formes-quadratiques", "Formes bilinéaires et quadratiques : réduction de Gauss, signature", "algebre", "U2", ["espace-euclidien", "theoreme-spectral-svd"]],
  //   objet · L2-L3 « formes quadratiques » · la loi d'inertie de Sylvester, 1852
  ["geometrie-affine", "Géométrie affine et euclidienne : barycentres, applications affines, isométries du plan et de l'espace", "geometrie", "U2", ["barycentre", "isometries-rotations"]],
  //   objet · L2-L3 « géométrie affine et euclidienne » · Klein, le programme d'Erlangen, 1872
  ["decompositions-de-matrices", "LU, Cholesky, QR : casser une matrice pour résoudre vite", "numerique", "U2", ["pivot-de-gauss", "gram-schmidt"]],
  //   opération · L2-L3 « analyse numérique matricielle » · Cholesky, vers 1910 ; Turing, 1948
  ["loi-normale", "La loi normale : la courbe en cloche", "probabilites", "U2", ["lois-a-densite", "densite-de-probabilite"]],
  //   objet · L2 « lois usuelles à densité » · de Moivre, 1733 ; Gauss, 1809
  ["couples-de-variables-aleatoires", "Couples de variables aléatoires : loi conjointe, lois marginales, lois conditionnelles", "probabilites", "U2", ["covariance", "integrales-multiples"]],
  //   objet · MP, L2 « couples et vecteurs aléatoires »
  // ---- bac + 3 : la licence
  ["espaces-de-banach", "Les espaces de Banach : des espaces normés où les suites de Cauchy convergent", "topologie", "U3", ["complet-point-fixe", "normes-equivalentes", "suites-de-cauchy"]],
  //   objet · L3 « topologie, espaces de Banach » · Banach, 1922 et 1932
  ["stone-weierstrass", "Approcher toute fonction continue par des polynômes : Weierstrass, Bernstein, Stone", "analyse", "U3", ["suites-de-fonctions", "compacite"]],
  //   loi · L3 « approximation uniforme » · Weierstrass, 1885 ; Bernstein, 1912
  ["inversion-locale-et-fonctions-implicites", "Inversion locale et fonctions implicites : résoudre une équation sans formule", "analyse", "U3", ["matrice-jacobienne", "complet-point-fixe"]],
  //   loi · L3 « calcul différentiel » · Dini, 1877
  ["sous-varietes", "Sous-variétés de ℝⁿ et espace tangent : courbes et surfaces, proprement", "topologie", "U3", ["inversion-locale-et-fonctions-implicites", "multiplicateurs-lagrange"]],
  //   objet · L3 « sous-variétés, extrema liés »
  ["geodesiques", "Les géodésiques : le plus court chemin sur une surface", "topologie", "U3", ["courbure", "plus-court-chemin-sur-la-sphere"]],
  //   objet · L3 « géométrie différentielle des courbes et des surfaces » · Jean Bernoulli et Euler, 1728 ; Gauss, 1827
  ["tribus-et-mesures", "Tribus et mesures : dire ce qui est mesurable", "analyse", "U3", ["denombrable", "espace-probabilise"]],
  //   objet · L3 « théorie de la mesure » · Borel, 1898 ; Lebesgue, 1902
  ["fubini", "Fubini et le changement de variables : intégrer dans l'ordre qu'on veut", "analyse", "U3", ["integrale-lebesgue", "integrales-multiples"]],
  //   loi · L3 « intégrales multiples » · Fubini, 1907 ; Tonelli, 1909
  ["espaces-lp", "Les espaces Lᵖ : inégalités de Hölder et de Minkowski", "analyse", "U3", ["integrale-lebesgue", "espaces-de-banach"]],
  //   objet · L3 « espaces Lᵖ » · F. Riesz, 1910
  ["convolution", "La convolution : lisser une fonction en la moyennant", "analyse", "U3", ["espaces-lp", "transformee-fourier"]],
  //   opération · L3 « convolution et régularisation »
  ["bases-hilbertiennes", "Projection sur un convexe fermé, bases hilbertiennes, théorème de Riesz", "analyse", "U3", ["espace-de-hilbert", "parseval"]],
  //   loi · L3 « espaces de Hilbert » · F. Riesz et Fréchet, 1907
  ["series-de-laurent", "Séries de Laurent : pôles et singularités essentielles", "analyse", "U3", ["fonctions-holomorphes", "series-entieres"]],
  //   objet · L3 « analyse complexe » · Laurent, 1843
  ["principe-du-maximum", "Le principe du maximum, Liouville, et d'Alembert-Gauss démontré", "analyse", "U3", ["theoreme-cauchy", "theoreme-fondamental-algebre"]],
  //   loi · L3 « analyse complexe » · Liouville, 1847
  ["distributions", "La distribution de Dirac et les dérivées au sens faible", "analyse", "U3", ["transformee-fourier", "convolution"]],
  //   objet · L3 de mathématiques appliquées et de physique · Dirac, 1927 ; Schwartz, médaille Fields 1950
  ["separation-des-variables", "Chaleur, ondes, Laplace : résoudre par séparation des variables", "analyse", "U3", ["edp", "serie-fourier"]],
  //   opération · L3 « équations aux dérivées partielles » · d'Alembert, 1747 ; Fourier, 1822
  ["optimisation-convexe", "Minimiser une fonction convexe : conditions d'optimalité de Karush, Kuhn et Tucker", "analyse", "U3", ["multiplicateurs-lagrange", "inegalite-de-jensen"]],
  //   loi · L3 « optimisation » · Karush, 1939 ; Kuhn et Tucker, 1951
  ["reduction-de-jordan", "La réduction de Jordan et la décomposition de Dunford", "algebre", "U3", ["trigonalisation-et-polynome-minimal"]],
  //   loi · L3 « réduction des endomorphismes » · Jordan, 1870
  ["espaces-hermitiens", "Espaces hermitiens : le produit scalaire sur les complexes, les endomorphismes normaux", "algebre", "U3", ["espace-euclidien", "theoreme-spectral-svd", "conjugue"]],
  //   objet · L3 « algèbre bilinéaire » · Hermite, 1855
  ["groupes-quotients", "Sous-groupes distingués, groupes quotients, théorèmes d'isomorphisme", "algebre", "U3", ["sous-groupe-lagrange", "morphismes"]],
  //   objet · L3 « théorie des groupes » · Galois, 1832 ; Jordan, 1870
  ["theoremes-de-sylow", "Les théorèmes de Sylow : ce qu'on sait d'un groupe rien qu'à son nombre d'éléments", "algebre", "U3", ["groupes-quotients", "burnside"]],
  //   loi · L3 « théorie des groupes » · Sylow, 1872
  ["anneaux-principaux", "Idéaux ; anneaux euclidiens, principaux, factoriels", "algebre", "U3", ["anneaux-corps", "bezout", "pgcd-de-polynomes"]],
  //   objet · L3 « anneaux et arithmétique » · Kummer, 1847 ; Dedekind, 1871
  ["corps-finis", "Extensions de corps et corps finis : des nombres en quantité finie où l'on divise", "algebre", "U3", ["anneaux-principaux", "z-sur-nz"]],
  //   objet · L3 « corps » · Galois, 1830 ; les codes de Reed et Solomon, 1960
  ["residus-quadratiques", "Résidus quadratiques et loi de réciprocité", "arithmetique", "U3", ["z-sur-nz", "petit-fermat"]],
  //   loi · L3 « théorie des nombres » · Gauss, Disquisitiones arithmeticae, 1801
  ["axiome-du-choix", "L'axiome du choix et le lemme de Zorn", "logique", "U3", ["relation-d-ordre", "diagonale-cantor"]],
  //   loi · L3 « théorie des ensembles » · Zermelo, 1904 ; Zorn, 1935
  ["convergences-de-variables-aleatoires", "Presque sûre, en probabilité, en loi : trois façons de converger", "probabilites", "U3", ["theoreme-central-limite", "integrale-lebesgue"]],
  //   loi · L3 « probabilités »
  ["loi-forte-des-grands-nombres", "La loi forte des grands nombres : la moyenne converge presque sûrement", "probabilites", "U3", ["convergences-de-variables-aleatoires", "loi-des-grands-nombres"]],
  //   loi · L3 « probabilités » · Borel, 1909 ; Kolmogorov, 1933
  ["esperance-conditionnelle", "Espérance conditionnelle et martingales : le jeu équitable, en général", "probabilites", "U3", ["couples-de-variables-aleatoires", "tribus-et-mesures", "jeu-equitable"]],
  //   objet · L3 « probabilités » · Kolmogorov, 1933 ; Doob, 1953
  ["maximum-de-vraisemblance", "Estimer un paramètre : biais, risque, maximum de vraisemblance", "statistiques", "U3", ["intervalle-de-confiance", "loi-normale"]],
  //   opération · L3 « statistique inférentielle » · Fisher, 1922
  ["regression-lineaire-multiple", "La régression linéaire à plusieurs variables : projeter les données sur un sous-espace", "statistiques", "U3", ["regression", "gram-schmidt", "loi-normale"]],
  //   instrument · L3 « modèle linéaire » · Gauss et Legendre ; Gauss-Markov
  ["methodes-iteratives", "Jacobi, Gauss-Seidel, gradient conjugué : résoudre un grand système sans l'inverser", "numerique", "U3", ["conditionnement", "descente-de-gradient"]],
  //   opération · L3 « analyse numérique matricielle » · Hestenes et Stiefel, 1952
  ["differences-finies", "Les différences finies : mettre une équation aux dérivées partielles sur une grille", "numerique", "U3", ["edp", "stabilite-schema"]],
  //   opération · L3 « analyse numérique des EDP » · Courant, Friedrichs et Lewy, 1928
  ["transformee-de-fourier-rapide", "La transformée de Fourier rapide : n log n au lieu de n²", "numerique", "U3", ["transformee-fourier", "racines-de-l-unite"]],
  //   instrument · L3 « analyse numérique, traitement du signal » · Cooley et Tukey, 1965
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

  // ======== V3 — LE LYCÉE GÉNÉRAL, COMPLÉTÉ (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- la seconde et la première (programmes de 2019), l'enseignement scientifique de première (2023)
  ["grandissement", "Le grandissement : combien de fois l'image est plus grande que l'objet, et dans quel sens", "optique", "2de", ["construire-une-image", "theoreme-thales"]],
  //   objet · 2de « grandissement » ; 1re « image droite, image renversée »
  ["lignes-de-champ", "Les lignes de champ : dessiner un champ pour le voir", "electricite", "1re", ["champ-electrique", "champ-magnetique"]],
  //   instrument · 1re « lignes de champ, cartographie d'un champ électrostatique » · Faraday, années 1830-1850
  ["intensite-debit-de-charges", "L'intensité est un débit : des charges qui passent, comptées par seconde", "electricite", "1re", ["intensite", "grandeur-quotient"]],
  //   objet · 1re « porteur de charge, intensité et débit de charges » · Ampère, 1820
  ["bilan-de-puissance-d-un-circuit", "Le bilan de puissance d'un circuit : ce que la source fournit, ce que chacun reçoit", "electricite", "1re", ["puissance-energie-electrique", "generateur-reel"]],
  //   opération · 1re « bilan de puissance, rendement d'un convertisseur »
  ["forces-conservatives", "Forces conservatives : quand le travail ne dépend pas du chemin suivi", "energie", "1re", ["travail-force", "energie-mecanique"]],
  //   loi · 1re « forces conservatives, énergie potentielle ; forces non conservatives »
  ["retard-d-une-onde", "Le retard : l'onde arrive plus tard là où c'est plus loin", "ondes", "1re", ["onde-propagation", "celerite"]],
  //   objet · 1re « onde mécanique progressive, retard »
  ["vision-des-couleurs", "Trois cônes pour toutes les couleurs : la trichromie de l'œil", "optique", "1re", ["synthese-additive", "oeil-modele-reduit"]],
  //   loi · 1re « vision des couleurs et trichromie » · Young, 1802 ; Maxwell, 1861 : la première photographie en couleurs
  ["equivalence-masse-energie", "E = mc² : le Soleil maigrit pour briller", "moderne", "1re", ["fusion", "puissance"]],
  //   loi · enseignement scientifique de 1re, 2.1 « équivalence masse-énergie » ; STI2D Tle « défaut de masse » · Einstein, 1905
  ["puissance-solaire-et-latitude", "Pourquoi il fait plus chaud à midi et sous les tropiques : la puissance reçue dépend de l'angle", "thermique", "1re", ["saisons", "irradiance", "cosinus-sinus-triangle"]],
  //   loi · enseignement scientifique de 1re, 2.1 « puissance radiative et angle d'incidence »
  ["distance-a-l-horizon", "Jusqu'où voit-on ? La distance à l'horizon par Pythagore", "gravitation", "1re", ["theoreme-pythagore", "tour-de-la-terre"]],
  //   opération · enseignement scientifique de 1re, 3.1 « distance à l'horizon »
  ["corde-vibrante", "La corde vibrante : sa fréquence dépend de sa longueur, de sa tension et de sa masse", "ondes", "1re", ["frequence-hauteur", "celerite"]],
  //   loi · enseignement scientifique de 1re, 4.1 « tension, longueur et masse linéique d'une corde » · Mersenne, Harmonie universelle, 1636
  ["numerisation-du-son", "Numériser un son : échantillonner, quantifier, compresser", "signal", "1re", ["signal-periodique", "timbre-spectre"]],
  //   opération · enseignement scientifique de 1re, 4.2 « le son, une information à coder » · Shannon, 1948 ; le CD, 1982
  // ---- la terminale (programme de 2019), l'enseignement scientifique de terminale (2023)
  ["mouvement-uniformement-accelere", "Le mouvement rectiligne uniformément accéléré : la vitesse grandit comme le temps, la distance comme son carré", "mouvement", "Tle", ["acceleration", "chute-carre-du-temps"]],
  //   loi · Tle « mouvements rectilignes uniforme et uniformément accéléré » ; bac pro, module de mécanique · Galilée, Discorsi, 1638
  ["satellite-geostationnaire", "Le satellite géostationnaire : tourner aussi vite que la Terre", "gravitation", "Tle", ["troisieme-loi-kepler", "mouvement-circulaire"]],
  //   objet · Tle « satellite géostationnaire » · Arthur C. Clarke, 1945
  ["accelerateur-lineaire", "L'accélérateur linéaire : pousser une charge avec un champ électrique", "electricite", "Tle", ["charge-champ-uniforme", "theoreme-energie-cinetique"]],
  //   instrument · Tle « principe de l'accélérateur linéaire de particules chargées » · Wideröe, 1928 ; Cockcroft et Walton, 1932
  ["capteurs-capacitifs", "Le capteur capacitif : l'écran tactile mesure une capacité", "electricite", "Tle", ["condensateur", "capteur-etalonnage"]],
  //   instrument · Tle « capteurs capacitifs »
  ["grossissement", "Le grossissement : sous quel angle on voit, avec et sans l'instrument", "optique", "Tle", ["lunette-astronomique"]],
  //   objet · Tle « grossissement de la lunette » ; STL « loupe, microscope, télescope »
  ["forcage-et-retroactions", "Forçage radiatif et rétroactions : ce qui pousse le climat, ce qui amplifie, ce qui freine", "thermique", "Tle", ["bilan-radiatif", "rechauffement-climatique"]],
  //   loi · enseignement scientifique de Tle, 1.2 « forçage radiatif, rétroactions »
  ["stockage-de-l-energie", "Stocker l'énergie : le barrage, la batterie, l'hydrogène, le volant", "energie", "Tle", ["chaine-energetique", "rendement-energetique"]],
  //   objet · enseignement scientifique de Tle, 2.2 « stockage : chimique, mécanique, électromagnétique » ; STI2D 1re
  ["unites-d-energie", "Joule, kilowattheure, tonne équivalent pétrole : convertir sans perdre l'ordre de grandeur", "energie", "Tle", ["puissance-energie-electrique", "ordres-de-grandeur"]],
  //   opération · enseignement scientifique de Tle, 2.3 « unités d'énergie : tep, kWh »

  // ======== V3 — LA PHYSIQUE APPLIQUÉE DES VOIES PROFESSIONNELLE ET TECHNOLOGIQUE (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- la mesure et l'énergie (STI2D, STL)
  ["systeme-international", "Le Système international : sept unités de base, toutes redéfinies en 2019", "mesure", "1re", ["prefixes-unites", "grandeur-quotient"]],
  //   objet · STI2D 1re « grandeurs et unités, Système international » · la Convention du mètre, 1875 ; le kilogramme redéfini par la constante de Planck, 2019
  ["justesse-et-fidelite", "Justesse et fidélité : viser juste, viser groupé", "mesure", "1re", ["variabilite-mesure"]],
  //   objet · STI2D 1re et STL « justesse et fidélité, sources d'erreurs »
  ["convention-generateur-recepteur", "Générateur ou récepteur : dans quel sens compter la puissance", "electricite", "1re", ["tension", "intensite", "puissance-energie-electrique"]],
  //   loi · STI2D 1re « conventions générateur et récepteur »
  ["valeur-moyenne-d-un-signal", "Valeur moyenne d'un signal : sa composante continue, sa composante alternative", "signal", "1re", ["signal-periodique", "moyenne"]],
  //   objet · STI2D 1re « grandeurs périodiques : valeur moyenne, composantes continue et alternative »
  ["energie-massique-et-volumique", "Énergie massique, énergie volumique : pourquoi l'essence bat encore la batterie", "energie", "Tle", ["pouvoir-calorifique", "grandeur-quotient"]],
  //   objet · STI2D Tle « énergies massique et volumique »
  ["hydroelectricite", "Le barrage : une chute d'eau devient de l'électricité", "energie", "1re", ["energie-mecanique", "puissance", "formes-conversions-energie"]],
  //   objet · STI2D 1re « conversions et chaînes énergétiques, ressource renouvelable » · Bergès et la houille blanche, 1869-1889
  ["conversion-photothermique", "Le chauffe-eau solaire : changer le rayonnement en chaleur", "thermique", "Tle", ["irradiance", "capacite-thermique"]],
  //   instrument · STI2D Tle « conversion photothermique »
  ["caracteristique-d-un-panneau-solaire", "La caractéristique d'un panneau solaire : chercher le point de puissance maximale", "electricite", "Tle", ["cellule-photovoltaique", "caracteristique-dipole", "point-de-fonctionnement"]],
  //   instrument · STI2D Tle « caractéristique d'un panneau photovoltaïque, rendement »
  // ---- l'électricité des métiers
  ["risques-electriques", "Le courant dans le corps : électrisation, électrocution, et les seuils à connaître", "electricite", "1re", ["protection-electrique", "intensite"]],
  //   loi · ST2S 1re « risques électriques » ; bac pro et CAP, module sécurité
  ["champ-d-une-bobine", "Le champ magnétique d'une bobine : proportionnel au courant", "magnetisme", "1re", ["electroaimant", "oersted", "proportionnalite"]],
  //   loi · bac pro 1re « caractériser un champ magnétique » · Ampère et le solénoïde, 1820-1822
  ["moteur-a-courant-continu", "Le moteur à courant continu : le couple suit le courant, la vitesse suit la tension", "magnetisme", "Tle", ["moteur-electrique", "champ-d-une-bobine", "puissance"]],
  //   loi · bac pro Tle, groupements 1 et 2 « moteurs » · Gramme, 1873 : la dynamo réversible
  ["moteur-synchrone-et-pas-a-pas", "Moteur synchrone, moteur pas à pas : tourner au rythme exact du champ", "magnetisme", "Tle", ["alternateur", "moteur-electrique"]],
  //   objet · bac pro Tle « moteur synchrone ou asynchrone » ; STL Tle « moteur pas à pas, contrôler une position »
  ["couplage-etoile-triangle", "Étoile ou triangle : deux façons de brancher trois enroulements", "electricite", "Tle", ["reseau-triphase"]],
  //   objet · bac pro Tle, groupement 2, poursuite d'études « couplages étoile et triangle »
  ["compensation-du-reactif", "Relever le facteur de puissance : des condensateurs pour soulager la ligne", "electricite", "Tle", ["puissance-active-reactive", "condensateur"]],
  //   opération · STI2D Tle « facteur de puissance » ; enseignement professionnel MELEC
  ["schemas-de-liaison-a-la-terre", "TT, TN, IT : comment le neutre et les carcasses sont reliés à la terre", "electricite", "Tle", ["protection-electrique", "reseau-triphase"]],
  //   objet · enseignement professionnel MELEC ; STI2D Tle « protection des personnes et des matériels »
  ["section-des-cables", "Choisir la section d'un câble : l'échauffement et la chute de tension", "electricite", "Tle", ["effet-joule", "loi-d-ohm", "transport-haute-tension"]],
  //   opération · enseignement professionnel MELEC, norme NF C 15-100
  ["haut-parleur-et-microphone", "Haut-parleur et microphone : la même machine, dans les deux sens", "magnetisme", "Tle", ["induction", "son-vibration", "champ-d-une-bobine"]],
  //   instrument · bac pro Tle, groupement 2, poursuite d'études · Bell, 1876 ; Rice et Kellogg, 1925
  ["laser-usages-et-securite", "Le laser : une seule couleur, une seule direction, et des dangers pour l'œil", "optique", "1re", ["spectres-de-raies", "lumiere-droite"]],
  //   objet · STI2D 1re « lumière laser et protection » ; bac pro, module sécurité · Maiman, 1960
  ["choisir-une-source-lumineuse", "Choisir une lampe : les lumens, les lux, l'efficacité, le spectre", "optique", "1re", ["sources-objets-diffusants", "puissance", "spectres-de-raies"]],
  //   instrument · bac pro « choisir une source lumineuse » ; STI2D 1re « sources lumineuses » · Edison, 1879 ; la DEL bleue, Nobel 2014
  // ---- la mécanique des métiers
  ["equilibre-sous-trois-forces", "L'équilibre sous trois forces : elles se coupent en un point et se ferment en triangle", "forces", "1re", ["force-vecteur", "somme-vecteurs"]],
  //   loi · bac pro 1re « équilibre d'un solide soumis à trois forces au plus » · Stevin, 1586
  ["centre-de-gravite-et-basculement", "Centre de gravité et base de sustentation : pourquoi ça bascule", "forces", "1re", ["moment-d-une-force", "poids-masse"]],
  //   loi · bac pro 1re « centre de gravité, basculement »
  ["couple-et-puissance-en-rotation", "Couple et puissance en rotation : la puissance est le couple fois la vitesse angulaire", "energie", "Tle", ["moment-d-une-force", "vitesse-angulaire", "puissance"]],
  //   loi · STI2D Tle « mouvement de rotation, moment d'une force et couple »
  ["frottement-solide-ou-fluide", "Frottement solide, frottement fluide : deux lois différentes", "forces", "Tle", ["frottements", "deuxieme-loi-newton"]],
  //   loi · STI2D Tle « frottements fluide-solide et solide-solide » · Amontons, 1699 ; Coulomb, 1781
  ["trainee-et-portance", "Traînée et portance : ce que l'air fait à un objet qui avance", "fluides", "Tle", ["bernoulli", "frottements", "pression-force-surface"]],
  //   loi · bac pro Tle, groupement 1, poursuite d'études « traînée et portance » · Cayley, 1799 ; Lilienthal, 1889
  ["distance-d-arret", "Distance de réaction, distance de freinage : la vitesse se paie au carré", "mouvement", "1re", ["energie-mecanique", "vitesse-positions", "frottements"]],
  //   loi · ST2S 1re « sécurité routière : distance de freinage et distance d'arrêt »
  ["descente-de-charges", "La descente de charges : suivre le poids du toit jusqu'au sol", "forces", "1re", ["poids-masse", "pression-force-surface"]],
  //   opération · enseignements techniques du bâtiment
  ["poutre-en-flexion", "La poutre fléchie : où ça tire, où ça pousse, et pourquoi un profil en I", "materiaux", "Tle", ["contrainte-deformation", "moment-d-une-force"]],
  //   loi · enseignements techniques du bâtiment et de la mécanique ; STI2D · Galilée, 1638 ; Navier, 1826
  ["arrimage-et-chargement", "Charger un camion : répartir les masses, arrimer contre l'inertie", "forces", "1re", ["inertie", "frottements", "centre-de-gravite-et-basculement"]],
  //   opération · bac pro conducteur transport routier marchandises (groupement 6)
  ["stabilite-du-navire", "La stabilité d'un navire : centre de gravité, centre de carène, métacentre", "fluides", "Tle", ["poussee-d-archimede", "centre-de-gravite-et-basculement"]],
  //   loi · bac pro maritimes et maintenance nautique · Bouguer, Traité du navire, 1746
  ["vitesse-de-coupe", "La vitesse de coupe : relier le diamètre, la fréquence de rotation et l'avance", "mouvement", "1re", ["vitesse-angulaire", "nombre-pi"]],
  //   opération · enseignement professionnel de l'usinage · Taylor, 1907 : la durée de vie de l'outil
  ["metrologie-dimensionnelle", "Mesurer une pièce : pied à coulisse, micromètre, tolérances", "mesure", "1re", ["variabilite-mesure", "decimaux"]],
  //   instrument · enseignement professionnel de l'usinage, de la chaudronnerie, des microtechniques · Vernier, 1631 ; Palmer, 1848
  ["quartz-et-piezoelectricite", "Le quartz : un cristal qui vibre juste", "ondes", "Tle", ["isochronisme", "etat-cristallin"]],
  //   instrument · bac pro microtechniques (groupement 4), horlogerie · Pierre et Jacques Curie, 1880 ; l'horloge à quartz, Marrison, 1927
  // ---- les véhicules et l'aéronautique
  ["moteur-a-quatre-temps", "Le moteur à quatre temps : admission, compression, détente, échappement", "thermique", "Tle", ["thermique-gaz-parfait", "combustion", "travail-chaleur"]],
  //   objet · bac pro maintenance des véhicules ; bac pro 1re « moteurs thermiques » · Beau de Rochas, 1862 ; Otto, 1876 ; Diesel, 1897
  ["courbes-de-couple-et-de-puissance", "Les courbes de couple et de puissance d'un moteur, et ce que fait la boîte de vitesses", "energie", "Tle", ["couple-et-puissance-en-rotation", "transmissions-mecaniques"]],
  //   instrument · bac pro maintenance des véhicules et des matériels
  ["adherence", "L'adhérence : ce qui permet de freiner, d'accélérer et de tourner", "forces", "Tle", ["frottement-solide-ou-fluide", "mouvement-circulaire"]],
  //   loi · bac pro maintenance des véhicules, conduite routière
  ["atmosphere-standard-et-altimetrie", "L'atmosphère standard : la pression donne l'altitude", "fluides", "Tle", ["pression-altitude", "barometre"]],
  //   instrument · bac pro aéronautique, aviation générale · Pascal et Périer au puy de Dôme, 1648
  ["tube-de-pitot", "Le tube de Pitot : mesurer la vitesse d'un avion par une pression", "fluides", "Tle", ["bernoulli", "effet-venturi"]],
  //   instrument · bac pro aéronautique · Henri Pitot, 1732
  ["finesse-et-decrochage", "Finesse, incidence, décrochage : la polaire d'une aile", "fluides", "Tle", ["trainee-et-portance"]],
  //   loi · bac pro aéronautique, brevet d'initiation aéronautique · Eiffel et sa soufflerie, 1909-1912
  ["centrage-d-un-aeronef", "Le centrage : où doit tomber le centre de gravité d'un avion", "forces", "Tle", ["centre-de-gravite-et-basculement", "moment-d-une-force"]],
  //   opération · bac pro aéronautique
  ["propulsion-par-reaction", "Hélice, turboréacteur : jeter de l'air vers l'arrière pour avancer", "forces", "Tle", ["quantite-de-mouvement", "action-reaction"]],
  //   loi · bac pro aéronautique · Whittle, 1930 ; von Ohain, 1939
  ["nombre-de-mach", "Le nombre de Mach : voler plus vite que le son", "ondes", "Tle", ["vitesse-du-son", "effet-doppler"]],
  //   objet · bac pro aéronautique · Ernst Mach, 1887 ; Chuck Yeager, 1947
  // ---- le chaud, le froid et le bâtiment
  ["conductivite-thermique", "La conductivité thermique : ce qui fait d'un matériau un isolant", "thermique", "1re", ["conduction-convection-rayonnement", "grandeur-quotient"]],
  //   objet · bac pro 1re « minimiser les transferts thermiques » ; STI2D Tle ; STD2A · Fourier, Théorie analytique de la chaleur, 1822
  ["point-de-rosee", "Le point de rosée : quand l'air ne peut plus garder sa vapeur d'eau", "thermique", "Tle", ["changement-d-etat-eau", "pression-de-l-air"]],
  //   objet · enseignements techniques du bâtiment et du génie climatique
  ["circuit-frigorifique", "Le circuit du froid : évaporer pour prendre la chaleur, comprimer pour la rendre", "thermique", "Tle", ["energie-changement-d-etat", "premier-principe"]],
  //   loi · bac pro technicien du froid ; STL Tle « pompe à chaleur, machine frigorifique » · Perkins, 1834 ; Carré, 1859
  ["evaporateur", "L'évaporateur : bouillir à −20 °C pour prendre la chaleur du frigo", "thermique", "Tle", ["circuit-frigorifique", "energie-changement-d-etat"]],
  //   objet · demandé par Jérôme le 31 décembre 2026, pour ouvrir le frigo : une carte par organe
  ["compresseur-et-condenseur", "Le compresseur et le condenseur : serrer la vapeur pour qu'elle rende sa chaleur à la cuisine", "thermique", "Tle", ["circuit-frigorifique", "energie-changement-d-etat"]],
  //   objet · demandé par Jérôme le 31 décembre 2026, pour ouvrir le frigo : une carte par organe
  ["detendeur", "Le détendeur : un passage étroit, la pression tombe, une part du liquide bout et refroidit le reste", "thermique", "Tle", ["circuit-frigorifique", "energie-changement-d-etat"]],
  //   objet · demandé par Jérôme le 31 décembre 2026, pour ouvrir le frigo : une carte par organe
  ["coefficient-de-performance", "Le coefficient de performance : une pompe à chaleur rend plus de chaleur qu'elle ne consomme d'électricité", "thermique", "Tle", ["circuit-frigorifique", "rendement-energetique"]],
  //   objet · STL Tle « coefficient de performance »
  ["chaudiere-a-condensation", "La chaudière à condensation : reprendre la chaleur cachée dans la vapeur des fumées", "thermique", "Tle", ["pouvoir-calorifique", "energie-changement-d-etat", "combustion-equation"]],
  //   instrument · STL Tle « chaudière, pouvoir calorifique » ; bac pro systèmes énergétiques et climatiques
  ["autocuiseur", "La cocotte-minute et l'autoclave : sous pression, l'eau bout plus chaud", "thermique", "1re", ["paliers-changement-d-etat", "pression-force-surface"]],
  //   loi · STHR ; bac pro cuisine ; bac pro hygiène, propreté, stérilisation · Denis Papin, 1679
  ["chauffer-par-induction-et-micro-ondes", "Chauffer sans flamme : la plaque à induction et le four à micro-ondes", "magnetisme", "Tle", ["induction", "effet-joule", "spectre-electromagnetique"]],
  //   instrument · STHR, bac pro cuisine · Percy Spencer, 1945
  ["soudage-a-l-arc", "Souder à l'arc : un plasma à plusieurs milliers de degrés, et la zone que la chaleur abîme", "thermique", "Tle", ["effet-joule", "paliers-changement-d-etat", "puissance-energie-electrique"]],
  //   instrument · bac pro technicien en chaudronnerie industrielle, métallerie · l'arc de Davy, vers 1808 ; Bénardos, 1881
  ["beton-arme", "Le béton armé : le béton pour la compression, l'acier pour la traction", "materiaux", "Tle", ["contrainte-deformation", "dilatation"]],
  //   objet · bac pro gros œuvre, travaux publics · Monier, 1867 ; Hennebique, 1892
  ["familles-de-materiaux", "Métaux, céramiques, polymères, composites : les grandes familles de matériaux", "materiaux", "1re", ["proprietes-des-materiaux", "masse-volumique"]],
  //   objet · STI2D 1re et STD2A 1re « familles de matériaux, propriétés »
  ["materiaux-composites", "Les composites : des fibres dans une matrice", "materiaux", "Tle", ["familles-de-materiaux", "contrainte-deformation"]],
  //   objet · STI2D ; STD2A « matériaux composites » ; bac pro plastiques et composites, aéronautique (structure)
  ["cycle-de-vie-d-un-materiau", "Le cycle de vie d'un matériau : extraire, fabriquer, utiliser, recycler", "materiaux", "1re", ["familles-de-materiaux", "ressources-energie"]],
  //   loi · STI2D 1re « cycle de vie d'un matériau » ; STD2A « choisir un matériau en respectant l'environnement »
  // ---- l'image, le son, l'information
  ["ondes-longitudinales-et-transversales", "Onde longitudinale, onde transversale : dans quel sens ça vibre", "ondes", "1re", ["onde-propagation"]],
  //   objet · STI2D 1re « ondes longitudinales et transversales »
  ["chambre-noire", "La chambre noire : un trou suffit pour faire une image", "optique", "1re", ["lumiere-droite", "theoreme-thales"]],
  //   instrument · STL 1re « chambre noire et sténopé » · Ibn al-Haytham, vers 1021 ; Niépce, 1827
  ["appareil-photographique", "L'appareil photo : ouverture, temps de pose, sensibilité, profondeur de champ", "optique", "1re", ["construire-une-image", "grandissement"]],
  //   instrument · STL 1re « appareil photographique numérique » ; STD2A ; bac pro photographie · Daguerre, 1839
  ["vergence-et-lentilles-divergentes", "La vergence en dioptries, les lentilles divergentes, les lentilles accolées", "optique", "1re", ["lentille-convergente", "construire-une-image"]],
  //   objet · ST2S 1re ; bac pro 1re, groupement 4 « produire une image, voir des objets nettement »
  ["defauts-de-l-oeil", "Myope, hypermétrope, presbyte : le défaut, et le verre qui le corrige", "optique", "1re", ["oeil-modele-reduit", "vergence-et-lentilles-divergentes"]],
  //   instrument · ST2S 1re « défauts de la vision » ; bac pro optique lunetterie · Franklin et les verres à double foyer, 1784
  ["temperature-de-couleur", "Température de couleur et rendu des couleurs : une lumière chaude ou froide", "optique", "Tle", ["loi-de-wien", "choisir-une-source-lumineuse"]],
  //   objet · STD2A « température de couleur, indice de rendu des couleurs » ; photographie, audiovisuel
  ["luminescence", "Fluorescence, phosphorescence : rendre la lumière autrement qu'on l'a reçue", "moderne", "Tle", ["niveaux-d-energie", "photon"]],
  //   loi · STD2A « luminescence » · Stokes, 1852
  ["imagerie-scientifique-des-oeuvres", "Voir sous la peinture : l'ultraviolet, l'infrarouge et les rayons X au service des œuvres d'art", "optique", "Tle", ["spectre-electromagnetique", "luminescence"]],
  //   instrument · STD2A « produire des images de l'invisible »
  ["cristaux-liquides", "Les cristaux liquides : un écran qui tord la lumière", "optique", "Tle", ["spectre-electromagnetique", "image-numerique"]],
  //   objet · STL Tle « afficheurs à cristaux liquides » ; STD2A « matériaux innovants » · Reinitzer, 1888
  ["loupe-et-microscope", "La loupe et le microscope : voir petit, jusqu'à la limite de résolution", "optique", "Tle", ["relation-de-conjugaison", "grossissement", "diffraction"]],
  //   instrument · STL Tle « loupe, microscope, résolution » · Leeuwenhoek, années 1670 ; Abbe, 1873
  ["miroirs-et-telescope", "Miroirs sphériques et télescope : faire une image par réflexion", "optique", "Tle", ["reflexion", "lunette-astronomique"]],
  //   instrument · STL Tle « miroir sphérique convergent, télescope » · Newton, 1668
  ["microscope-a-force-atomique", "Le microscope à force atomique : toucher les atomes du bout d'une pointe", "moderne", "Tle", ["atomes-et-molecules", "loi-de-hooke"]],
  //   instrument · STL Tle « microscope à force atomique » · Binnig, Quate et Gerber, 1986
  ["echographie", "L'échographie : un écho ultrasonore à chaque frontière entre deux tissus", "ondes", "Tle", ["echo-sonar", "celerite"]],
  //   instrument · STL Tle « réflexion, transmission d'une onde acoustique, échographie » ; ST2S · Ian Donald, 1958
  ["imagerie-medicale", "Voir dans le corps : rayons X, échographie, scintigraphie, IRM", "moderne", "Tle", ["spectre-electromagnetique", "echographie", "activite-radioprotection"]],
  //   instrument · ST2S Tle « analyser et diagnostiquer » · Röntgen, 1895 ; le scanner de Hounsfield, 1971
  ["audition", "L'oreille : ce qu'elle entend, ce qui l'abîme, ce qui la compense", "ondes", "1re", ["domaine-audible", "niveau-sonore-decibels"]],
  //   objet · ST2S 1re « les ondes sonores dans le processus de l'audition » ; enseignement scientifique de 1re, 4.3
  ["debit-sanguin-et-tension-arterielle", "Le sang dans les vaisseaux : débit du cœur, vitesse, tension artérielle", "fluides", "1re", ["pression-profondeur", "grandeur-quotient"]],
  //   objet · ST2S 1re « propriétés des fluides, pression sanguine » · Harvey, 1628 ; Riva-Rocci, 1896
  ["chaine-de-transmission", "La chaîne de transmission : émetteur, canal, récepteur, et le débit binaire", "signal", "Tle", ["signaux-information", "numeration-binaire-hexadecimale"]],
  //   objet · STL Tle « chaîne de transmission, débit binaire » ; bac pro Tle « transmettre l'information »
  ["propagation-libre-ou-guidee", "Par les airs, par le câble, par la fibre : la propagation libre ou guidée", "signal", "Tle", ["spectre-electromagnetique", "fibre-optique"]],
  //   objet · bac pro Tle « transmission par propagation libre ou guidée » ; STI2D Tle
  ["onde-porteuse", "L'onde porteuse : décaler un signal en fréquence pour le faire voyager", "signal", "Tle", ["timbre-spectre", "spectre-electromagnetique"]],
  //   opération · STI2D Tle « transposition fréquentielle » · Fessenden, 1906 : la première voix à la radio
  ["chaine-du-son", "Du micro à l'enceinte : niveaux, décibels, saturation", "signal", "Tle", ["niveau-sonore-decibels", "numerisation-du-son", "haut-parleur-et-microphone"]],
  //   instrument · bac pro systèmes numériques (audiovisuel), métiers du son
  ["ultraviolets-et-peau", "Les ultraviolets et la peau : UVA, UVB, indice de protection", "optique", "1re", ["spectre-electromagnetique"]],
  //   objet · bac pro esthétique cosmétique parfumerie ; ST2S · Ritter découvre l'ultraviolet, 1801

  // ======== V4 — DE LA TERMINALE À LA LICENCE (bac + 1 à bac + 3) (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- bac + 1 : mécanique, optique, électricité, thermodynamique
  ["propagation-des-incertitudes", "Propager une incertitude par les dérivées partielles", "mesure", "U1", ["incertitude-composee", "derivees-partielles"]],
  //   opération · L1 « mesures et incertitudes » ; PCSI, MPSI · le Guide pour l'expression de l'incertitude de mesure, 1993
  ["analyse-dimensionnelle", "L'analyse dimensionnelle : trouver la forme d'une loi sans la démontrer", "mesure", "U1", ["grandeur-quotient", "regles-puissances"]],
  //   instrument · L1, PCSI « analyse dimensionnelle » · Rayleigh ; Buckingham, 1914 ; G. I. Taylor et l'énergie de la bombe, 1950
  ["coordonnees-cylindriques-et-spheriques", "Coordonnées cylindriques et sphériques : choisir le repère qui épouse le problème", "mouvement", "U1", ["coordonnees-polaires", "latitude-longitude"]],
  //   instrument · PCSI, MPSI, L1 « cinématique du point »
  ["oscillateur-harmonique", "L'oscillateur harmonique : le modèle de tout ce qui oscille près d'un équilibre", "ondes", "U1", ["periode-masse-ressort", "energie-potentielle-stabilite", "oscillateur-amorti-edo"]],
  //   loi · PCSI, MPSI, L1 « oscillateur harmonique » · Hooke, 1678
  ["chocs", "Les chocs, élastiques ou non : ce qui se conserve, ce qui se perd", "forces", "U1", ["quantite-de-mouvement", "conservation-energie"]],
  //   loi · L1 « systèmes de deux points, collisions » · Huygens, Wallis et Wren, 1668-1669
  ["mouvement-a-force-centrale", "Le mouvement à force centrale : loi des aires, énergie potentielle effective", "gravitation", "U1", ["theoreme-moment-cinetique", "kepler-demontre"]],
  //   loi · PCSI, MPSI, L1 « mouvements à force centrale » · Newton, Principia, 1687
  ["atmosphere-isotherme", "L'atmosphère isotherme : la pression décroît en exponentielle avec l'altitude", "fluides", "U1", ["pression-altitude", "facteur-de-boltzmann"]],
  //   loi · PCSI, L1 « statique des fluides » · Laplace, 1805 : la formule barométrique
  ["fonctions-d-etat", "Variables d'état, fonctions d'état : ce qui ne dépend pas du chemin", "thermique", "U1", ["energie-interne", "derivees-partielles"]],
  //   objet · PCSI, MPSI, L1 « description d'un système thermodynamique » · Clausius, 1850
  ["gaz-reels", "Les gaz réels : l'équation de van der Waals, et pourquoi un gaz se liquéfie", "thermique", "U1", ["thermique-gaz-parfait", "van-der-waals"]],
  //   loi · L1-L2 « gaz réels » · van der Waals, 1873 ; Andrews et le point critique, 1869
  ["principe-de-fermat", "Le principe de Fermat : la lumière prend le chemin le plus rapide", "optique", "U1", ["loi-de-snell-descartes", "chemin-optique"]],
  //   loi · L1 « optique géométrique » · Fermat, 1657-1662
  ["conditions-de-gauss", "Stigmatisme, aplanétisme, conditions de Gauss : quand une lentille donne une image nette", "optique", "U1", ["relation-de-conjugaison", "miroirs-et-telescope"]],
  //   loi · PCSI, MPSI, L1 « systèmes centrés » · Gauss, Dioptrische Untersuchungen, 1841
  ["conducteurs-en-equilibre", "Conducteurs en équilibre, condensateurs, énergie électrostatique", "electricite", "U1", ["theoreme-de-gauss", "condensateur"]],
  //   loi · L1-L2 « électrostatique des conducteurs » · la bouteille de Leyde, 1745
  ["induction-propre-et-mutuelle", "Auto-induction, induction mutuelle, énergie magnétique", "magnetisme", "U1", ["loi-de-faraday", "bobine-inductance"]],
  //   loi · PCSI, MPSI, L1-L2 « induction » · Henry, 1832
  // ---- bac + 2 : ondes, électromagnétisme, thermodynamique, premiers pas quantiques
  ["ajustement-d-un-modele", "Ajuster un modèle à des mesures : moindres carrés, χ², résidus", "mesure", "U2", ["regression", "propagation-des-incertitudes"]],
  //   instrument · L2 « traitement des données expérimentales » · Gauss, 1809 ; Pearson et le χ², 1900
  ["probleme-a-deux-corps", "Le problème à deux corps : la masse réduite", "gravitation", "U2", ["mouvement-a-force-centrale", "centre-de-masse"]],
  //   loi · L2 « mécanique du point et des systèmes » · Newton, 1687
  ["theoreme-du-viriel", "Le théorème du viriel : peser un amas de galaxies", "gravitation", "U2", ["probleme-a-deux-corps", "energie-potentielle-stabilite"]],
  //   loi · L2-L3 « mécanique », astrophysique · Clausius, 1870 ; Zwicky et la masse manquante, 1933
  ["force-de-coriolis", "La Terre tourne : la force de Coriolis, le pendule de Foucault", "forces", "U2", ["forces-d-inertie", "rotation-revolution"]],
  //   loi · PCSI, MP, L2 « référentiels non galiléens » · Coriolis, 1835 ; Foucault, 1851
  ["dynamique-du-solide", "Le mouvement d'un solide : théorèmes de König, roulement sans glissement", "forces", "U2", ["moment-d-inertie", "centre-de-masse", "theoreme-moment-cinetique"]],
  //   loi · MP, PSI, L2 « mécanique du solide » · König, 1751 ; Euler, 1760
  ["equation-d-euler", "Le fluide parfait : l'équation d'Euler, et Bernoulli démontré", "fluides", "U2", ["derivee-particulaire", "bernoulli"]],
  //   loi · PC, PSI, L2-L3 « dynamique des fluides parfaits » · Euler, 1757
  ["corde-vibrante-et-modes-propres", "La corde vibrante : ses modes propres, et la querelle qui inventa les séries de Fourier", "ondes", "U2", ["equation-de-d-alembert", "onde-stationnaire", "serie-fourier"]],
  //   loi · PC, MP, L2 « ondes mécaniques » · d'Alembert, 1747 ; Daniel Bernoulli, 1753
  ["ondes-acoustiques", "Les ondes sonores dans un fluide : l'équation, l'impédance, l'intensité", "ondes", "U2", ["equation-de-d-alembert", "loi-de-laplace-adiabatique"]],
  //   loi · PC, L2-L3 « ondes acoustiques » · Newton trouve une vitesse trop faible ; Laplace corrige, 1816
  ["paquet-d-ondes", "Le paquet d'ondes : une onde localisée s'étale", "ondes", "U2", ["dispersion-vitesse-de-groupe", "serie-fourier"]],
  //   objet · PC, MP, L2 « dispersion, paquet d'ondes »
  ["principe-de-huygens-fresnel", "Le principe de Huygens-Fresnel : chaque point de l'onde émet à son tour", "optique", "U2", ["diffraction", "chemin-optique"]],
  //   loi · L2-L3 « diffraction » · Huygens, 1690 ; Fresnel, 1818 ; la tache de Poisson
  ["diffraction-de-fraunhofer", "La diffraction à l'infini : la figure est le spectre de l'ouverture", "optique", "U2", ["principe-de-huygens-fresnel", "fentes-de-young", "serie-fourier"]],
  //   loi · PC, L2-L3 « diffraction de Fraunhofer » · Fraunhofer, 1821
  ["pouvoir-de-resolution", "Le pouvoir de résolution : la diffraction borne ce qu'on peut séparer", "optique", "U2", ["diffraction-de-fraunhofer", "loupe-et-microscope"]],
  //   loi · L2-L3 « limite de résolution des instruments » · Rayleigh, 1879 ; Abbe, 1873
  ["aberrations", "Les aberrations : pourquoi une lentille réelle ne donne pas une image parfaite", "optique", "U2", ["conditions-de-gauss", "dispersion-spectre"]],
  //   objet · L2-L3 « optique instrumentale » · Dollond et l'achromat, 1758 ; Seidel, 1857
  ["equation-de-poisson", "Les équations de Poisson et de Laplace : le potentiel sans calculer le champ", "electricite", "U2", ["potentiel-electrique", "theoreme-de-gauss", "divergence-et-rotationnel"]],
  //   loi · MP, PC, L2 « électrostatique locale » · Laplace, 1782 ; Poisson, 1813
  ["potentiels-thermodynamiques", "Énergie libre, enthalpie libre : quel potentiel est minimal à l'équilibre", "thermique", "U2", ["entropie-second-principe", "fonctions-d-etat"]],
  //   objet · PC, L2-L3 « potentiels thermodynamiques » · Gibbs, 1876 ; Helmholtz, 1882
  ["detentes-de-joule", "Les détentes de Joule-Gay-Lussac et de Joule-Thomson : refroidir un gaz en le détendant", "thermique", "U2", ["enthalpie-physique", "gaz-reels"]],
  //   loi · PCSI-PC, L2 « détentes » · Joule et Thomson, 1852 ; Linde liquéfie l'air, 1895
  ["formule-de-clapeyron", "La formule de Clapeyron : la pente de la frontière entre deux phases", "thermique", "U2", ["diagramme-de-phases", "potentiels-thermodynamiques"]],
  //   loi · PC, L2-L3 « transitions de phase » · Clapeyron, 1834
  ["distribution-de-maxwell", "La distribution des vitesses de Maxwell : toutes les molécules ne vont pas à la même allure", "thermique", "U2", ["theorie-cinetique", "facteur-de-boltzmann", "loi-normale"]],
  //   loi · L2-L3 « théorie cinétique » · Maxwell, 1860 ; vérifiée par Stern, 1920
  ["effet-compton", "L'effet Compton : un photon heurte un électron comme une bille", "moderne", "U2", ["photon", "energie-relativiste", "quantite-de-mouvement"]],
  //   loi · L2 « introduction à la physique quantique » · Compton, 1923
  ["experience-de-franck-et-hertz", "L'expérience de Franck et Hertz : les niveaux d'énergie, vus avec des électrons", "moderne", "U2", ["niveaux-d-energie", "modele-de-bohr"]],
  //   instrument · L2 « introduction à la physique quantique » · Franck et Hertz, 1914
  ["effet-doppler-relativiste", "L'effet Doppler relativiste : le décalage vers le rouge", "moderne", "U2", ["effet-doppler", "dilatation-du-temps"]],
  //   loi · L2 « relativité restreinte » · Ives et Stilwell, 1938
  ["diffusion-de-rutherford", "La diffusion de Rutherford : découvrir le noyau en lui lançant des particules", "moderne", "U2", ["mouvement-a-force-centrale", "loi-de-coulomb"]],
  //   loi · L2-L3 « mécanique, physique atomique » · Geiger et Marsden, 1909 ; Rutherford, 1911
  ["diode-et-transistor-en-circuit", "La diode et le transistor en circuit : redresser, commuter, amplifier", "signal", "U2", ["caracteristique-dipole", "redressement-filtrage", "amplificateur"]],
  //   objet · L2 « électronique analogique » · Bardeen, Brattain et Shockley, 1947
  ["oscillateurs-electroniques", "Les oscillateurs électroniques : une boucle qui s'entretient toute seule", "signal", "U2", ["amplificateur-operationnel", "circuit-rlc", "stabilite-boucle-fermee"]],
  //   objet · PSI, L2-L3 « oscillateurs » · Barkhausen, 1921 ; le pont de Wien de Hewlett, 1939
  // ---- bac + 3 : la licence
  ["espace-des-phases", "L'espace des phases et le théorème de Liouville : le fluide des états ne se comprime pas", "forces", "U3", ["hamiltonien"]],
  //   loi · L3 « mécanique analytique » · Liouville, 1838
  ["gyroscope", "La toupie et le gyroscope : pourquoi ça ne tombe pas", "forces", "U3", ["dynamique-du-solide", "theoreme-moment-cinetique"]],
  //   loi · L3 « mécanique du solide » · Foucault, 1852
  ["tenseur-des-contraintes", "Le tenseur des contraintes : ce que la matière se transmet à travers une surface", "materiaux", "U3", ["contrainte-deformation", "theoreme-spectral-svd"]],
  //   objet · L3 « mécanique des milieux continus » · Cauchy, 1822
  ["ondes-elastiques", "Les ondes dans un solide : ondes P, ondes S, et ce que les séismes disent de la Terre", "ondes", "U3", ["tenseur-des-contraintes", "equation-de-d-alembert"]],
  //   loi · L3 « milieux continus, ondes » · Poisson, 1829 ; Oldham et le noyau terrestre, 1906
  ["couche-limite", "La couche limite : près d'une paroi, la viscosité reprend ses droits", "fluides", "U3", ["navier-stokes", "nombre-de-reynolds"]],
  //   objet · L3 « mécanique des fluides » · Prandtl, 1904
  ["ecoulements-potentiels", "Les écoulements potentiels : le paradoxe de d'Alembert, et la portance par la circulation", "fluides", "U3", ["equation-d-euler", "divergence-et-rotationnel"]],
  //   loi · L3 « mécanique des fluides » · d'Alembert, 1752 ; Kutta, 1902 ; Joukovski, 1906
  ["ensemble-microcanonique", "Micro-états et macro-états : le postulat fondamental, S = k ln Ω", "thermique", "U3", ["entropie-statistique", "denombrement"]],
  //   loi · L3 « physique statistique » · Boltzmann, 1877
  ["fonction-de-partition", "L'ensemble canonique : la fonction de partition contient toute la thermodynamique", "thermique", "U3", ["facteur-de-boltzmann", "ensemble-microcanonique"]],
  //   instrument · L3 « physique statistique » · Gibbs, 1902
  ["equipartition-et-capacites-thermiques", "L'équipartition, et son échec : la capacité thermique des solides, de Dulong et Petit à Debye", "thermique", "U3", ["fonction-de-partition", "oscillateur-quantique"]],
  //   loi · L3 « physique statistique » · Dulong et Petit, 1819 ; Einstein, 1907 ; Debye, 1912
  ["statistiques-quantiques", "Fermions et bosons : les statistiques de Fermi-Dirac et de Bose-Einstein", "thermique", "U3", ["fonction-de-partition", "spin"]],
  //   loi · L3 « physique statistique » · Bose et Einstein, 1924 ; Fermi et Dirac, 1926
  ["gaz-d-electrons", "Le gaz d'électrons d'un métal : l'énergie de Fermi", "moderne", "U3", ["statistiques-quantiques", "modele-de-drude"]],
  //   objet · L3 « physique statistique, physique du solide » · Sommerfeld, 1927
  ["loi-de-planck", "La loi de Planck : le rayonnement du corps noir, et la naissance des quanta", "thermique", "U3", ["corps-noir", "statistiques-quantiques"]],
  //   loi · L3 « physique statistique » · Planck, 14 décembre 1900
  ["condensation-de-bose-einstein", "La condensation de Bose-Einstein : des atomes qui marchent tous au même pas", "moderne", "U3", ["statistiques-quantiques"]],
  //   loi · L3 « physique statistique » · prédite en 1925, observée en 1995 par Cornell, Wieman et Ketterle
  ["mouvement-brownien", "Le mouvement brownien : la preuve que les atomes existent", "thermique", "U3", ["marche-au-hasard", "diffusion-fick"]],
  //   loi · L3 « physique statistique, phénomènes de transport » · Brown, 1827 ; Einstein, 1905 ; Perrin, 1908
  ["modele-d-ising", "Le modèle d'Ising : des aimants minuscules qui s'alignent, et la transition de phase", "thermique", "U3", ["fonction-de-partition", "moment-magnetique"]],
  //   objet · L3 « physique statistique, transitions de phase » · Ising, 1925 ; Onsager, 1944
  ["milieux-dielectriques", "Les milieux diélectriques : polarisation et permittivité", "electricite", "U3", ["dipole-electrostatique", "equations-de-maxwell"]],
  //   objet · L3 « électromagnétisme dans la matière » · Faraday, 1837 ; Clausius et Mossotti
  ["milieux-magnetiques", "Les milieux magnétiques : dia, para, ferro", "magnetisme", "U3", ["moment-magnetique", "cycle-d-hysteresis"]],
  //   objet · L3 « électromagnétisme dans la matière » · Pierre Curie, 1895 ; Langevin, 1905 ; Weiss, 1907
  ["ondes-dans-les-milieux", "L'onde dans la matière : indice, dispersion, absorption ; le plasma et le métal", "magnetisme", "U3", ["equations-de-maxwell", "dispersion-vitesse-de-groupe"]],
  //   loi · PC, L3 « ondes électromagnétiques dans les milieux » · Drude et Lorentz, vers 1900
  ["coefficients-de-fresnel", "Réflexion et réfraction : les coefficients de Fresnel, l'angle de Brewster", "optique", "U3", ["polarisation", "loi-de-snell-descartes", "reflexion-transmission-impedance"]],
  //   loi · L3 « optique électromagnétique » · Brewster, 1815 ; Fresnel, 1823
  ["guides-d-onde", "Guides d'onde et cavités : la fréquence de coupure", "magnetisme", "U3", ["ligne-de-transmission", "onde-stationnaire", "equations-de-maxwell"]],
  //   objet · PC, L3 « propagation guidée » · Rayleigh, 1897
  ["potentiels-retardes", "Potentiels, jauges, potentiels retardés : le champ met du temps à arriver", "magnetisme", "U3", ["equations-de-maxwell", "equation-de-poisson"]],
  //   loi · L3 « électromagnétisme » · Lorenz, 1867 ; Liénard et Wiechert, 1898-1900
  ["electromagnetisme-covariant", "L'électromagnétisme relativiste : le champ électrique et le champ magnétique ne font qu'un", "moderne", "U3", ["transformation-de-lorentz", "equations-de-maxwell"]],
  //   loi · L3 « relativité et électromagnétisme » · Einstein, 1905 ; Minkowski, 1908
  ["quadrivecteurs", "Les quadrivecteurs : énergie et impulsion dans un même objet", "moderne", "U3", ["energie-relativiste", "transformation-de-lorentz"]],
  //   instrument · L3 « relativité restreinte » · Minkowski, 1908
  ["collisions-relativistes", "Collisions et désintégrations relativistes : l'énergie de seuil", "moderne", "U3", ["quadrivecteurs", "chocs"]],
  //   opération · L3 « relativité restreinte, physique des particules » · l'antiproton, Chamberlain et Segrè, 1955
  ["principe-d-equivalence", "Le principe d'équivalence : tomber, c'est ne rien peser", "moderne", "U3", ["relativite-generale-apercu", "forces-d-inertie"]],
  //   loi · L3 « introduction à la relativité générale » · Eötvös, 1889 ; Einstein, 1907
  ["interferometre-de-fabry-perot", "L'interféromètre de Fabry-Perot : des interférences à ondes multiples", "optique", "U3", ["lames-minces", "laser"]],
  //   instrument · L3 « optique ondulatoire » · Fabry et Perot, 1897
  ["optique-de-fourier", "L'optique de Fourier : filtrer une image dans le plan de son spectre", "optique", "U3", ["diffraction-de-fraunhofer", "transformee-fourier"]],
  //   instrument · L3 « optique de Fourier » · Abbe, 1873 ; Zernike et le contraste de phase, Nobel 1953
  ["holographie", "L'holographie : enregistrer la phase de la lumière", "optique", "U3", ["interferometre", "laser"]],
  //   instrument · L3 « optique cohérente » · Gabor, 1948, Nobel 1971
  ["birefringence", "La biréfringence : un cristal qui dédouble l'image", "optique", "U3", ["polarisation", "ondes-dans-les-milieux"]],
  //   loi · L3 « optique des milieux anisotropes » · Bartholin et le spath d'Islande, 1669
  ["systemes-lineaires-invariants", "Le système linéaire invariant : réponse impulsionnelle et convolution", "signal", "U3", ["fonction-de-transfert", "analyse-spectrale", "convolution"]],
  //   loi · L3 « traitement du signal »
  ["postulats-de-la-mecanique-quantique", "Les postulats : états, observables, mesure", "moderne", "U3", ["notation-de-dirac", "valeurs-propres", "espace-de-hilbert"]],
  //   loi · L3 « mécanique quantique » · Dirac, 1930 ; von Neumann, 1932
  ["commutateurs", "Les commutateurs : deux mesures qui ne s'accordent pas, et l'incertitude en général", "moderne", "U3", ["heisenberg", "postulats-de-la-mecanique-quantique"]],
  //   loi · L3 « mécanique quantique » · Robertson, 1929
  ["theoreme-d-ehrenfest", "L'évolution dans le temps, et le théorème d'Ehrenfest : la mécanique classique en moyenne", "moderne", "U3", ["equation-de-schrodinger", "postulats-de-la-mecanique-quantique"]],
  //   loi · L3 « mécanique quantique » · Ehrenfest, 1927
  ["moment-cinetique-quantique", "Le moment cinétique quantique : il ne prend que certaines valeurs", "moderne", "U3", ["spin", "commutateurs"]],
  //   objet · L3 « mécanique quantique »
  ["atome-d-hydrogene", "L'atome d'hydrogène résolu : d'où viennent les orbitales", "moderne", "U3", ["moment-cinetique-quantique", "modele-de-bohr", "orbitales-atomiques"]],
  //   loi · L3 « mécanique quantique » · Schrödinger, 1926
  ["systeme-a-deux-niveaux", "Le système à deux niveaux : oscillations de Rabi, résonance magnétique, qubit", "moderne", "U3", ["notation-de-dirac", "spin"]],
  //   objet · L3 « mécanique quantique » · Rabi, 1938
  ["particules-identiques", "Les particules identiques et le principe de Pauli", "moderne", "U3", ["spin", "superposition-intrication"]],
  //   loi · L3 « mécanique quantique » · Pauli, 1925
  ["perturbations", "La théorie des perturbations : partir d'un problème qu'on sait résoudre", "moderne", "U3", ["postulats-de-la-mecanique-quantique", "atome-d-hydrogene"]],
  //   opération · L3 « mécanique quantique » · Schrödinger, 1926 ; l'effet Stark
  ["inegalites-de-bell", "Les inégalités de Bell : la nature n'a pas de variables cachées locales", "moderne", "U3", ["superposition-intrication", "systeme-a-deux-niveaux"]],
  //   loi · L3 « mécanique quantique » · Bell, 1964 ; Aspect, 1982 ; Nobel 2022
  ["structure-du-noyau", "Le noyau : la formule de la goutte liquide, la vallée de stabilité", "moderne", "U3", ["energie-de-liaison", "stabilite-des-noyaux"]],
  //   loi · L3 « physique nucléaire » · von Weizsäcker, 1935
  ["section-efficace", "La section efficace : la cible qu'un noyau offre à un projectile", "moderne", "U3", ["diffusion-de-rutherford", "activite-radioprotection"]],
  //   objet · L3 « physique nucléaire et subatomique »
  ["modele-standard", "Quarks, leptons, bosons : le modèle standard", "moderne", "U3", ["spin", "quadrivecteurs"]],
  //   objet · L3 « physique subatomique » · Gell-Mann et Zweig, 1964 ; le boson de Higgs, 2012
  ["reseau-reciproque", "Le réseau réciproque et les zones de Brillouin", "moderne", "U3", ["loi-de-bragg", "transformee-fourier"]],
  //   objet · L3 « physique du solide » · Laue, 1912 ; Brillouin, 1930
  ["phonons", "Les phonons : les vibrations d'un cristal comptées en quanta", "moderne", "U3", ["oscillateurs-couples", "oscillateur-quantique", "reseau-cristallin"]],
  //   objet · L3 « physique du solide » · Born et von Kármán, 1912 ; Debye, 1912
  ["theoreme-de-bloch", "Le théorème de Bloch : un électron dans un cristal parfait circule sans heurt", "moderne", "U3", ["equation-de-schrodinger", "reseau-reciproque"]],
  //   loi · L3 « physique du solide » · Bloch, 1928
  ["supraconductivite", "La supraconductivité : une résistance exactement nulle", "moderne", "U3", ["gaz-d-electrons", "phonons"]],
  //   loi · L3 « physique du solide » · Kamerlingh Onnes, 1911 ; Bardeen, Cooper et Schrieffer, 1957
  ["structure-des-etoiles", "Les étoiles : l'équilibre entre le poids et la pression, le diagramme de Hertzsprung-Russell", "gravitation", "U3", ["couleur-des-etoiles", "theoreme-du-viriel", "fusion"]],
  //   objet · L3 « astrophysique » · Hertzsprung, 1911 ; Russell, 1913 ; Bethe, 1939
  ["expansion-de-l-univers", "L'expansion de l'Univers : les galaxies s'éloignent d'autant plus vite qu'elles sont loin", "gravitation", "U3", ["effet-doppler-relativiste", "relativite-generale-apercu"]],
  //   loi · L3 « astrophysique, cosmologie » · Lemaître, 1927 ; Hubble, 1929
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

  // ======== V3 — LE LYCÉE GÉNÉRAL, COMPLÉTÉ (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- la seconde et la première (programmes de 2019)
  ["composition-d-un-melange", "La composition d'un mélange : en masse, en volume, en pourcentage", "matiere", "2de", ["pourcentage", "composition-de-l-air", "corps-pur-melange"]],
  //   objet · 2de « composition massique d'un mélange, composition volumique de l'air »
  ["formule-d-un-solide-ionique", "Écrire la formule d'un solide ionique : autant de charges plus que de charges moins", "liaison", "2de", ["regle-de-l-octet-ions", "liaison-ionique"]],
  //   loi · 2de « électroneutralité, formules de composés ioniques »
  ["polarite-des-molecules", "La polarité : quand les charges d'une molécule ne sont pas réparties également", "liaison", "1re", ["electronegativite", "geometrie-des-molecules"]],
  //   objet · 1re « polarisation d'une liaison, polarité d'une entité » · Debye, 1912
  ["solubilite-miscibilite", "Qui se ressemble se dissout : solubilité et miscibilité", "liaison", "1re", ["polarite-des-molecules", "cohesion-interactions", "solubilite-saturation"]],
  //   loi · 1re « solubilité, miscibilité de deux liquides »
  ["equation-de-dissolution", "Dissoudre un solide ionique : l'équation, et la concentration de chaque ion", "quantites", "1re", ["liaison-ionique", "concentration-molaire", "solvatation"]],
  //   opération · 1re « équation de dissolution, concentration des ions »
  ["nomenclature-organique", "Nommer une molécule organique : le nom dit la chaîne et la famille", "organique", "1re", ["alcanes", "groupes-caracteristiques"]],
  //   instrument · 1re « lien entre le nom et la formule semi-développée » · congrès de Genève, 1892
  ["montage-a-reflux", "Chauffer sans rien perdre : le montage à reflux", "organique", "1re", ["etapes-d-une-synthese", "changement-d-etat-eau"]],
  //   instrument · 2de et 1re « montage à reflux »
  // ---- la terminale (programme de 2019), l'enseignement scientifique de terminale (2023)
  ["titre-massique-et-densite", "Titre massique et densité : lire l'étiquette d'une solution du commerce", "quantites", "Tle", ["concentration-en-masse", "masse-volumique-chimie", "pourcentage"]],
  //   objet · Tle « titre massique et densité d'une solution »
  ["vitesse-volumique", "La vitesse volumique d'une réaction : la pente de la courbe de concentration", "cinetique", "Tle", ["suivi-cinetique", "nombre-derive"]],
  //   objet · Tle « vitesses volumiques de disparition et d'apparition »
  ["radioactivite-et-medecine", "Radioactivité et médecine : tracer, imager, soigner", "noyau", "Tle", ["activite-radioprotection", "demi-vie"]],
  //   instrument · Tle « applications dans le domaine médical » ; ST2S · Hevesy et les traceurs, 1913 ; Irène et Frédéric Joliot-Curie, 1934
  ["indicateur-colore-et-virage", "Choisir un indicateur coloré : sa zone de virage doit encadrer l'équivalence", "acides-bases", "Tle", ["titrage-ph-metrique", "diagramme-de-predominance", "indicateur-colore"]],
  //   instrument · Tle « indicateurs colorés »
  ["acides-alpha-amines", "Les acides α-aminés : une molécule à la fois acide et base", "acides-bases", "Tle", ["amines-amides", "diagramme-de-predominance"]],
  //   objet · Tle « acides alpha-aminés » ; ST2S
  ["squelettes-insatures-et-cycliques", "Chaînes insaturées et cycles : des doubles liaisons et des anneaux de carbone", "organique", "Tle", ["alcanes", "liaison-double-triple"]],
  //   objet · Tle « squelettes carbonés insaturés, cycliques » · Kekulé et le benzène, 1865
  ["protection-de-fonction", "Protéger une fonction le temps d'une étape, puis la libérer", "organique", "Tle", ["categories-de-reactions", "groupes-caracteristiques"]],
  //   opération · Tle « protection, déprotection »
  ["optimisation-d-une-synthese", "Optimiser une synthèse : aller plus vite, pousser le rendement", "organique", "Tle", ["rendement", "deplacer-un-equilibre", "catalyseur"]],
  //   opération · Tle « optimisation de la vitesse de formation et du rendement »
  ["empreinte-carbone", "L'empreinte carbone : compter le dioxyde de carbone par unité d'énergie", "reactions", "Tle", ["combustion-equation", "cycle-du-carbone", "proportions-reaction"]],
  //   opération · enseignement scientifique de Tle, 2.3 « masse de CO₂ produite par unité d'énergie dégagée »

  // ======== V3 — LA PHYSIQUE APPLIQUÉE DES VOIES PROFESSIONNELLE ET TECHNOLOGIQUE (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- le laboratoire et la sécurité (STL, STI2D, bac pro)
  ["fiche-de-donnees-de-securite", "Lire une étiquette et une fiche de données de sécurité : pictogrammes, mentions H et P, stockage, déchets", "matiere", "1re", ["pictogrammes-de-danger"]],
  //   instrument · STL 1re « sécurité et environnement » ; STI2D 1re « règlement CLP » ; bac pro et CAP, module sécurité
  ["triangle-du-feu", "Le triangle du feu : combustible, comburant, chaleur ; les limites d'explosivité", "reactions", "1re", ["combustion", "combustion-incomplete"]],
  //   loi · STI2D 1re « protection contre les risques des combustions » ; métiers de la sécurité · Lavoisier, 1777 : la combustion est une réaction avec l'oxygène
  ["recristallisation", "Recristalliser et contrôler la pureté : le point de fusion, la plaque de chromatographie", "organique", "1re", ["etapes-d-une-synthese", "chromatographie", "solubilite-saturation"]],
  //   opération · STL 1re « recristallisation, contrôles de pureté »
  ["produit-ionique-de-l-eau", "L'autoprotolyse de l'eau : pourquoi le pH neutre vaut 7 à 25 °C", "acides-bases", "1re", ["ph", "ions-h-ho"]],
  //   loi · ST2S 1re « autoprotolyse de l'eau, produit ionique » ; Tle spécialité « Ke » · Sørensen invente le pH, 1909
  ["relation-de-henderson", "pH = pKa + log([base]/[acide]) : la relation qui règle un tampon", "acides-bases", "Tle", ["constante-d-acidite", "ph-logarithme"]],
  //   loi · STL Tle « relation de Henderson-Hasselbalch » ; le tampon du sang en ST2S · Henderson, 1908 ; Hasselbalch, 1916
  ["electrosynthese", "L'électrosynthèse et le rendement faradique : compter les électrons utiles", "oxydoreduction", "Tle", ["electrolyse", "capacite-d-une-pile"]],
  //   opération · STL Tle « électrolyse, électrosynthèse, rendement faradique » · Faraday, 1834 : les lois de l'électrolyse
  ["saponification", "La saponification : faire du savon avec une graisse et de la soude", "organique", "Tle", ["esters", "savon-amphiphile"]],
  //   opération · STL Tle « hydrolyse, saponification » ; bac pro Tle, groupement 5 · Chevreul, 1823
  ["accumulateurs", "Stocker l'électricité dans la chimie : du plomb au lithium, la capacité en ampères-heures", "oxydoreduction", "Tle", ["pile-chimie", "capacite-d-une-pile"]],
  //   objet · bac pro Tle « stocker l'énergie à l'aide d'un système électrochimique » ; STI2D Tle « piles et accumulateurs » · Planté, 1859 ; le lithium-ion, Nobel 2019
  ["pile-a-combustible", "La pile à combustible : de l'hydrogène et de l'air, de l'électricité et de l'eau", "oxydoreduction", "Tle", ["pile-pont-salin", "electrolyse-de-l-eau"]],
  //   objet · STI2D Tle « piles à combustible » · Grove, 1839
  ["passivation-et-traitements-de-surface", "Passivation, galvanisation, anodisation : protéger un métal par sa surface", "oxydoreduction", "Tle", ["corrosion", "anode-sacrificielle", "electrolyse"]],
  //   opération · bac pro Tle « protéger les métaux contre la corrosion » ; STD2A « traitement de surface » ; bac pro traitements des matériaux
  // ---- les matériaux et les procédés des métiers
  ["acier-fonte-et-traitements-thermiques", "Acier, fonte, trempe et revenu : ce que le carbone et la chaleur font au fer", "solide", "Tle", ["etat-cristallin", "paliers-changement-d-etat"]],
  //   loi · enseignement professionnel de la chaudronnerie, de l'usinage, de la fonderie · Réaumur, L'Art de convertir le fer forgé en acier, 1722
  ["verres-et-ceramiques", "Verres et céramiques : des matériaux nés du feu", "solide", "1re", ["etat-cristallin", "paliers-changement-d-etat"]],
  //   objet · STD2A « matériaux minéraux : verres, céramiques » ; bac pro verrerie scientifique
  ["mise-en-forme-des-plastiques", "Injecter, extruder, thermoformer : mettre en forme un plastique", "organique", "Tle", ["polymeres", "paliers-changement-d-etat"]],
  //   opération · bac pro plastiques et composites · Hyatt, 1872 : la première presse à injecter
  ["identifier-les-plastiques", "Reconnaître et trier les plastiques : la densité, la flamme, le code de recyclage", "organique", "Tle", ["polymeres", "masse-volumique-chimie"]],
  //   instrument · bac pro Tle « synthétiser et identifier les matières plastiques recyclables » ; STD2A
  ["pigments-et-peintures", "Pigments, colorants, liants : de quoi est faite une peinture", "matiere", "1re", ["solubilite-saturation", "corps-pur-melange"]],
  //   objet · STD2A « constituants d'une peinture : pigments, solvants, formulation » · le bleu de Prusse, 1706 ; la mauvéine de Perkin, 1856
  ["fluides-frigorigenes", "Les fluides frigorigènes : la couche d'ozone d'abord, le climat ensuite", "reactions", "Tle", ["ozone", "effet-de-serre"]],
  //   objet · bac pro technicien du froid et du conditionnement de l'air · Molina et Rowland, 1974 ; le protocole de Montréal, 1987
  ["dosage-air-carburant", "Le dosage air-carburant : la richesse, la sonde lambda, le pot catalytique", "reactions", "Tle", ["combustion-incomplete", "proportions-reaction", "catalyseur"]],
  //   opération · bac pro maintenance des véhicules
  // ---- la santé, la beauté, l'alimentation, la terre
  ["glucides", "Les glucides : sucres simples, sucres complexes, et l'hydrolyse qui les sépare", "organique", "1re", ["groupes-caracteristiques", "isomeres"]],
  //   objet · ST2S 1re « glucides ; classification, isomérie, hydrolyse » · Emil Fischer, Nobel 1902
  ["lipides", "Les lipides : acides gras, triglycérides, saturés ou non", "organique", "1re", ["groupes-caracteristiques", "liaison-double-triple"]],
  //   objet · ST2S 1re « lipides : acides gras, triglycérides » · Chevreul, 1823
  ["proteines", "Des acides aminés aux protéines : la liaison peptidique", "organique", "Tle", ["acides-alpha-amines", "amines-amides"]],
  //   objet · ST2S « acides alpha-aminés, protéines, liaison peptidique » · Fischer synthétise un dipeptide, 1901
  ["valeur-energetique-des-aliments", "Les calories de l'assiette : l'énergie des glucides, des lipides et des protéines", "thermochimie", "1re", ["energie-de-combustion", "glucides", "lipides"]],
  //   opération · ST2S 1re « valeur énergétique des aliments » ; STHR · le calorimètre à glace de Lavoisier et Laplace, 1783 ; Atwater, années 1890
  ["emulsions", "Émulsions, mousses, gels : mélanger ce qui ne se mélange pas", "liaison", "1re", ["savon-amphiphile", "solubilite-miscibilite"]],
  //   objet · ST2S Tle ; bac pro esthétique cosmétique ; cuisine
  ["antiseptiques-et-desinfectants", "Antiseptiques et désinfectants : des oxydants contre les microbes", "oxydoreduction", "1re", ["oxydant-reducteur", "dilution"]],
  //   objet · ST2S 1re « propriétés oxydantes et action antiseptique » ; bac pro ASSP, hygiène · l'eau de Javel de Berthollet, 1789 ; Semmelweis, 1847
  ["medicament", "Un médicament : le principe actif, les excipients, la forme", "organique", "Tle", ["groupes-caracteristiques", "solubilite-miscibilite"]],
  //   objet · ST2S Tle « faire des choix autonomes et responsables » · l'aspirine, Hoffmann, 1897
  ["chimie-du-cheveu", "Le cheveu : la kératine, les ponts disulfure, la permanente et la coloration", "oxydoreduction", "Tle", ["oxydant-reducteur", "ph"]],
  //   objet · bac pro métiers de la coiffure (groupement 5)
  ["potabilite-de-l-eau", "Une eau potable : les critères chimiques, les nitrates, les pollutions", "analyse", "1re", ["concentration-en-masse", "ph"]],
  //   objet · ST2S 1re « critères chimiques de potabilité d'une eau » ; bac pro gestion des pollutions
  ["engrais", "Les engrais : azote, phosphore, potassium, ce que la plante prend au sol", "reactions", "1re", ["formule-brute", "pourcentage"]],
  //   objet · ST2S 1re « engrais N, P, K » ; STAV · Liebig, 1840 ; Haber et Bosch, 1909-1913
  ["chimie-des-sols", "Le sol : son pH, ses argiles, ses échanges d'ions", "acides-bases", "Tle", ["ph", "engrais"]],
  //   objet · STAV ; bac pro agricoles
  ["cuisson-des-aliments", "Cuire : la réaction de Maillard, la caramélisation, la coagulation", "reactions", "1re", ["facteurs-cinetiques", "glucides"]],
  //   loi · STHR ; bac pro cuisine, boulangerie · Louis-Camille Maillard, 1912
  ["conservation-des-aliments", "Conserver : le froid, la chaleur, le sel, le sucre, le vide", "cinetique", "1re", ["facteurs-cinetiques", "paliers-changement-d-etat"]],
  //   loi · STHR ; bac pro bio-industries de transformation · Appert, 1810 ; Pasteur, 1865
  ["fermentations", "Fermenter : des microbes transforment le sucre", "reactions", "1re", ["glucides", "equation-de-reaction"]],
  //   loi · STHR ; STAV ; bac pro boulangerie, bio-industries · Pasteur, 1857
  ["methanisation", "La méthanisation : du fumier au biogaz", "reactions", "Tle", ["fermentations", "combustion-equation"]],
  //   objet · STAV ; bac pro agricoles ; bac pro gestion des pollutions · Volta découvre le gaz des marais, 1776

  // ======== V4 — DE LA TERMINALE À LA LICENCE (bac + 1 à bac + 3) (catalogue de claude.ai du 24/12/2026, à la demande de Jérôme) ========
  // ---- bac + 1 : atomes, solutions, cinétique, premières synthèses
  ["hybridation", "L'hybridation : sp, sp², sp³, des orbitales taillées pour la géométrie", "liaison", "U1", ["orbitales-atomiques", "geometrie-des-molecules"]],
  //   instrument · L1 « liaison chimique » · Pauling, 1931
  ["effets-electroniques", "Effets inductif et mésomère : comment un groupe pousse ou tire les électrons", "organique", "U1", ["electronegativite", "nucleophile-electrophile"]],
  //   loi · PCSI, L1-L2 « réactivité en chimie organique » · Ingold, années 1920-1930
  ["loi-de-hess", "La loi de Hess : additionner des réactions, additionner leurs chaleurs", "thermochimie", "U1", ["enthalpie-de-reaction", "energie-de-liaison-chimique"]],
  //   loi · PCSI, L1 « thermochimie » · Hess, 1840
  ["cycle-de-born-haber", "Le cycle de Born-Haber : l'énergie qui tient un cristal ionique", "solide", "U1", ["cristaux-ioniques-covalents", "loi-de-hess"]],
  //   loi · L1-L2 « chimie du solide » · Born et Haber, 1919
  ["structures-cristallines-types", "Sel gemme, chlorure de césium, blende, fluorine : les sites entre les billes", "solide", "U1", ["empilements-compacts", "cristaux-ioniques-covalents"]],
  //   objet · PCSI, L1-L2 « cristallographie » · W. H. et W. L. Bragg, 1913
  ["ordre-d-une-reaction", "Trouver l'ordre d'une réaction : méthode intégrale, méthode différentielle, dégénérescence de l'ordre", "cinetique", "U1", ["loi-de-vitesse", "temps-de-demi-reaction"]],
  //   opération · PCSI, L1 « cinétique formelle » · Wilhelmy, 1850 ; van 't Hoff, 1884
  ["reactions-composees", "Réactions opposées, parallèles, successives", "cinetique", "U1", ["loi-de-vitesse", "ordre-d-une-reaction"]],
  //   loi · PCSI, L1-L2 « cinétique formelle »
  ["calcul-de-ph", "Calculer un pH : chercher la réaction prépondérante", "acides-bases", "U1", ["constante-d-acidite", "diagramme-de-predominance"]],
  //   opération · PCSI, L1 « équilibres acido-basiques »
  ["titrages-potentiometriques", "Les titrages potentiométriques : suivre un dosage avec une électrode", "oxydoreduction", "U1", ["potentiel-nernst", "titrage-ph-metrique"]],
  //   instrument · PCSI, L1-L2 « oxydoréduction »
  // ---- bac + 2
  ["chimie-de-coordination", "Les complexes : géométries, isomérie, règle des 18 électrons", "liaison", "U2", ["complexes", "stereodescripteurs"]],
  //   objet · PC, L2-L3 « chimie de coordination » · Alfred Werner, 1893, Nobel 1913
  ["acides-et-bases-de-lewis", "Acides et bases de Lewis ; durs et mous", "acides-bases", "U2", ["schema-de-lewis", "nucleophile-electrophile"]],
  //   loi · L2 « chimie inorganique » · Lewis, 1923 ; Pearson, 1963
  ["chimie-des-elements", "La chimie descriptive par blocs : alcalins, halogènes, métaux de transition", "atome", "U2", ["periodicite-expliquee", "nombre-d-oxydation"]],
  //   objet · L2 « chimie inorganique descriptive » · Mendeleïev, 1869
  ["troisieme-principe", "Le troisième principe : l'entropie a un zéro", "thermochimie", "U2", ["entropie-de-reaction"]],
  //   loi · PC, L2 « thermodynamique chimique » · Nernst, 1906
  ["regle-des-phases", "La règle des phases de Gibbs : combien de paramètres on peut choisir", "thermochimie", "U2", ["melanges-binaires", "potentiel-chimique"]],
  //   loi · PC, L2 « équilibres entre phases » · Gibbs, 1876
  ["solutions-ideales", "Solutions idéales : les lois de Raoult et de Henry", "thermochimie", "U2", ["potentiel-chimique", "melanges-binaires"]],
  //   loi · PC, L2 « thermodynamique des mélanges » · Henry, 1803 ; Raoult, 1887
  ["cryoscopie", "Abaisser le point de fusion, élever le point d'ébullition : le sel sur la route", "thermochimie", "U2", ["solutions-ideales", "pression-osmotique"]],
  //   loi · L2 « propriétés colligatives » · Raoult, 1882
  ["diagrammes-solide-liquide", "Les diagrammes binaires solide-liquide : eutectique, composés définis", "solide", "U2", ["melanges-binaires", "alliages"]],
  //   instrument · PC, PSI, L2 « diagrammes binaires » · Roozeboom, vers 1900
  ["corrosion-electrochimique", "La corrosion vue par l'électrochimie : potentiel mixte, passivation", "oxydoreduction", "U2", ["diagramme-potentiel-ph", "courbes-courant-potentiel", "corrosion"]],
  //   loi · PC, PSI, L2-L3 « électrochimie » · Evans, années 1920 ; Pourbaix, 1945
  ["reactions-en-chaine", "Les réactions en chaîne : amorçage, propagation, rupture", "cinetique", "U2", ["mecanisme-reactionnel", "etat-quasi-stationnaire"]],
  //   loi · PC, L2-L3 « mécanismes en séquence fermée » · Bodenstein, 1913 ; Semenov, Nobel 1956
  ["substitution-electrophile-aromatique", "Nitrer, halogéner, alkyler le benzène : la substitution électrophile aromatique", "organique", "U2", ["aromaticite", "nucleophile-electrophile", "effets-electroniques"]],
  //   loi · PC, L2 « composés aromatiques » · Friedel et Crafts, 1877
  ["reaction-de-wittig", "Créer une double liaison C=C : la réaction de Wittig", "organique", "U2", ["carbonyle-organomagnesiens"]],
  //   opération · PC, L2-L3 « création de liaisons carbone-carbone » · Wittig, 1954, Nobel 1979
  ["reductions-en-chimie-organique", "Réduire : les hydrures, l'hydrogénation catalytique", "organique", "U2", ["oxydation-des-alcools", "carbonyle-organomagnesiens"]],
  //   opération · PC, L2 « oxydoréduction en chimie organique » · Sabatier, Nobel 1912 ; Brown, Nobel 1979
  // ---- bac + 3 : la licence
  ["symetrie-moleculaire", "La symétrie des molécules : groupes ponctuels et tables de caractères", "liaison", "U3", ["geometrie-des-molecules", "groupe", "orbitales-moleculaires"]],
  //   instrument · L3 « théorie des groupes appliquée à la chimie » · Schoenflies, 1891
  ["chimie-quantique", "Born-Oppenheimer, méthode variationnelle, combinaison linéaire d'orbitales : calculer une molécule", "liaison", "U3", ["orbitales-moleculaires", "equation-de-schrodinger"]],
  //   loi · L3 « chimie quantique » · Born et Oppenheimer, 1927 ; Heitler et London, 1927
  ["modelisation-moleculaire", "Calculer une molécule à l'ordinateur : Hartree-Fock et la fonctionnelle de la densité", "liaison", "U3", ["chimie-quantique"]],
  //   instrument · L3 « chimie théorique » · Kohn et Pople, Nobel 1998
  ["champ-cristallin", "Le champ cristallin : pourquoi les complexes sont colorés et magnétiques", "liaison", "U3", ["chimie-de-coordination", "orbitales-atomiques", "conjugaison-couleur"]],
  //   loi · L3 « chimie inorganique » · Bethe, 1929 ; van Vleck, 1932
  ["theorie-de-debye-huckel", "Les ions se gênent : la théorie de Debye-Hückel", "thermochimie", "U3", ["activite-chimique", "potentiel-nernst"]],
  //   loi · L3 « thermodynamique des solutions » · Debye et Hückel, 1923
  ["theorie-de-l-etat-de-transition", "Le complexe activé : la théorie de l'état de transition", "cinetique", "U3", ["arrhenius", "enthalpie-libre"]],
  //   loi · L3 « cinétique chimique » · Eyring, Evans et Polanyi, 1935
  ["adsorption-et-catalyse-heterogene", "Adsorption et catalyse hétérogène : l'isotherme de Langmuir", "cinetique", "U3", ["catalyseur", "equilibre-chimique"]],
  //   loi · L3 « cinétique, chimie des surfaces » · Langmuir, 1916-1918, Nobel 1932 ; Ertl, Nobel 2007
  ["photochimie", "La photochimie : une réaction déclenchée par un photon", "cinetique", "U3", ["niveaux-d-energie", "activations-de-reaction"]],
  //   loi · L3 « photochimie » · Grotthuss, 1817 ; Stark et Einstein, 1908-1912
  ["spectroscopie-de-rotation-vibration", "Les molécules tournent et vibrent : spectres micro-onde, infrarouge, Raman", "analyse", "U3", ["spectroscopie-infrarouge", "liaison-ressort", "symetrie-moleculaire"]],
  //   loi · L3 « spectroscopie moléculaire » · Raman, 1928
  ["theorie-de-la-chromatographie", "La théorie de la chromatographie : plateaux théoriques, équation de van Deemter", "analyse", "U3", ["chromatographies-instrumentales"]],
  //   loi · L3 « chimie analytique » · Martin et Synge, 1941, Nobel 1952 ; van Deemter, 1956
  ["methodes-electrochimiques-d-analyse", "Voltampérométrie, électrodes sélectives : doser avec un courant ou un potentiel", "analyse", "U3", ["courbes-courant-potentiel", "potentiel-nernst"]],
  //   instrument · L3 « chimie analytique » · Heyrovský et la polarographie, 1922, Nobel 1959
  ["reactions-pericycliques", "Les réactions péricycliques : les règles de Woodward et Hoffmann", "organique", "U3", ["diels-alder", "orbitales-frontieres"]],
  //   loi · L3 « chimie organique » · Woodward et Hoffmann, 1965 ; Fukui et Hoffmann, Nobel 1981
  ["couplages-croises", "Les couplages croisés au palladium : Heck, Negishi, Suzuki", "organique", "U3", ["catalyse-organometallique"]],
  //   opération · L3 « chimie organométallique » · Nobel 2010
  ["heterocycles", "Les hétérocycles : des cycles où un atome n'est pas du carbone", "organique", "U3", ["aromaticite", "amines-amides"]],
  //   objet · L3 « chimie organique »
  ["retrosynthese", "La rétrosynthèse : penser la molécule à l'envers", "organique", "U3", ["strategie-de-synthese", "reaction-de-wittig"]],
  //   instrument · L3 « synthèse organique » · Corey, Nobel 1990
  ["chimie-du-vivant", "Sucres, peptides, acides nucléiques : la chimie du vivant", "organique", "U3", ["glucides", "proteines", "stereodescripteurs"]],
  //   objet · L3 « chimie bio-organique » · Fischer ; Watson, Crick et Franklin, 1953 ; Merrifield, Nobel 1984
  ["masses-molaires-des-polymeres", "Les polymères en nombres : masses molaires moyennes, dispersité", "organique", "U3", ["polymerisation"]],
  //   objet · L3 « chimie des polymères » · Staudinger, 1920, Nobel 1953
  ["semi-conducteurs-et-chimie-du-solide", "Du défaut au composant : la chimie des semi-conducteurs", "solide", "U3", ["bandes-d-energie", "defauts-dislocations"]],
  //   objet · L3 « chimie du solide » · le procédé Czochralski, 1916
  ["procede-sol-gel", "Le procédé sol-gel : fabriquer un verre ou une céramique à froid", "solide", "U3", ["verres-et-ceramiques", "polymerisation"]],
  //   opération · L3 « chimie des matériaux » ; STL Tle « chimie verte, procédé sol-gel » · Ebelmen, 1846
];
