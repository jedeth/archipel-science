/*
  LA SORTE DE CHAQUE BRIQUE
  =========================
  Phase 0 de CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md (§ 2.1) : chaque notion de la carte devient
  une brique de construction, et une brique a une SORTE, comme une boîte de Lego a des
  briques, des plaques, des axes et des capteurs.

    objet        une chose qu'on manipule : le nombre, le vecteur, la molécule, la fonction, la table ;
    operation    un geste qui transforme un objet en un autre : additionner, dériver, trier, factoriser ;
    loi          une relation entre des objets, un théorème, un phénomène : F = kx, Pythagore, l'effet Doppler ;
    instrument   ce qui produit une valeur LUE, avec ses conditions expérimentales : la balance, le
                 baromètre, le titrage, la RMN. Les expériences historiques décisives (les hémisphères
                 de Magdebourg, l'électrolyse de l'eau, la plaque de Becquerel) sont rangées ici aussi :
                 elles produisent une lecture qui tranche. Voir les décisions en bas du fichier.

  Ce fichier est VOLONTAIREMENT à part : il ne modifie ni maths.js, ni physique.js, ni chimie.js,
  ni informatique.js, ni talons.js (décision de Jérôme du 11/12/2026 : une table à part plutôt
  qu'une sixième case dans chaque ligne). notions.js lit cette table et donne à chaque notion
  son champ `sorte` ; `sorteDeLaNotion(cle)` rend la même chose.

  Proposé le 10 décembre 2026 par Claude (claude.ai), validé par Jérôme le 11 décembre (voir les
  décisions en bas du fichier) ; les sortes des 157 talons ajoutées le même jour. Une notion
  ajoutée à la carte doit recevoir sa sorte ici : le contrôle de la carte (controler() dans
  notions.js) et sortes.test.js le rappellent. Logique pure, rien ne touche à l'écran.
*/

// Les quatre sortes permises, dans l'ordre où on les présente.
export const SORTES = ["objet", "operation", "loi", "instrument"];

// Les clés des notions, sorte par sorte. Exporté pour que l'essai vérifie qu'une clé n'est
// rangée qu'une fois (la table inverse, plus bas, garderait la dernière sans rien dire).
export const PAR_SORTE = {
  objet: [
    // ---- Maths : les nombres
    "entiers", "decimaux", "fraction-part", "fractions-egales", "fraction-quotient", "nombres-negatifs",
    "oppose-distance-zero", "notation-puissance", "puissances-de-dix", "ordres-de-grandeur",
    "exposants-negatifs", "ecriture-scientifique", "prefixes-unites", "triangle-3-4-5", "carres-parfaits",
    "racine-carree", "nombres-reels", "ensembles-de-nombres", "intervalles", "valeur-absolue",
    // ---- Maths : proportionnalité, arithmétique
    "coefficient-proportionnalite", "echelle", "taux-d-evolution", "grandeur-quotient",
    "fonction-lineaire", "multiples-diviseurs", "nombres-premiers", "pgcd", "ppcm", "congruences",
    // ---- Maths : calcul littéral, équations
    "expression-litterale", "identite", "forme-canonique", "inequations", "systeme-deux-equations",
    // ---- Maths : géométrie, grandeurs, repères
    "cercle-report-longueur", "mediatrice", "bissectrice", "angle", "pavages", "projete-orthogonal", "parallelogramme", "hauteurs-triangle",
    "triangles-semblables", "coniques", "perimetre-aire", "nombre-pi", "reperage-plan",
    "quatre-quadrants", "vecteur-deplacement", "latitude-longitude", "equation-droite",
    "coordonnees-vecteur", "equation-cartesienne-droite", "equation-cercle", "droites-plans-espace",
    "patron-cube-pave", "patron-pyramide-cone", "reperage-pave", // l'espace, le 14/12/2026 (l'île « La maquette »)
    // ---- Maths : fonctions, suites
    "notion-fonction", "courbe-d-une-fonction", "fonction-affine", "fonction-carre-inverse",
    "variations", "image-antecedent", "fonction-cube-racine", "parite-fonction",
    "croissance-explosive", "croissance-exponentielle", "temps-de-doublement",
    "decroissance-exponentielle", "fonction-exponentielle", "nombre-e", "logarithme",
    "echelle-logarithmique", "suite-arithmetique", "fibonacci", "suite-geometrique",
    "limite-suite", "suite-recurrence",
    // ---- Maths : analyse (lycée)
    "vitesse-instantanee", "tangente", "nombre-derive", "fonction-derivee", "convexite",
    "integrale-aire", "primitives", "equation-differentielle",
    // ---- Maths : trigonométrie
    "cosinus-sinus-triangle", "sinus-hauteur", "table-des-cordes", "radian",
    "cercle-trigonometrique", "valeurs-remarquables", "fonction-periodique",
    "amplitude-periode-phase", "corde-vibrante-fonction", // la corde vibrante : l'histoire d'une idée, rangée avec l'idée
    // ---- Maths : probabilités, statistiques
    "vocabulaire-hasard", "evenements-union-intersection", "probabilites-conditionnelles",
    "loi-binomiale", "esperance", "variance-ecart-type-aleatoire", "moyenne", "mediane", "dispersion", "histogramme",
    // ---- Maths : logique
    "implication-reciproque", "connecteurs-logiques", "quantificateurs", "ensembles",
    "injection-bijection", "denombrable", "relation-equivalence",
    // ---- Maths : algèbre (complexes, matrices, structures)
    "nombre-i", "forme-algebrique", "plan-complexe", "module-argument", "forme-exponentielle",
    "racines-de-l-unite", "mandelbrot", "matrice-adjacence", "matrice-inverse", "suites-de-matrices",
    "chaine-de-markov", "distribution-invariante", "groupe", "groupe-non-commutatif", "permutations",
    "morphismes", "z-sur-nz", "anneaux-corps", "espace-vectoriel", "base-dimension",
    "application-lineaire", "determinant", "valeurs-propres", "espace-euclidien",
    // ---- Maths : topologie
    "espace-metrique", "ouverts-fermes", "compacite", "connexite", "homeomorphisme", "courbure",
    // ---- Maths : analyse (supérieur)
    "limite-epsilon", "borne-superieure", "integrale-riemann", "series", "suites-de-fonctions",
    "fonction-deux-variables", "derivees-partielles", "gradient", "differentielle", "hessienne",
    "integrales-multiples", "integrale-curviligne", "portrait-de-phase", "stabilite-equilibre", "edp",
    "serie-fourier", "epicycles", "espace-de-hilbert", "integrale-lebesgue", "series-entieres",
    "fonctions-holomorphes", "transformations-conformes", "joukovski", "espace-probabilise",
    "lois-a-densite", "intervalle-de-confiance", "nombres-flottants", "conditionnement",
    // ---- Physique : mouvement, forces, énergie
    "vecteur-vitesse", "acceleration", "force-vecteur", "poids-masse", "travail-force",
    "quantite-de-mouvement", "moment-d-inertie", "hamiltonien", "energie-mecanique",
    "energie-de-rotation", "puissance",
    // ---- Physique : ondes
    "periode-oscillation", "onde-propagation", "celerite", "onde-stationnaire", "signal-periodique",
    "niveau-sonore-decibels", "domaine-audible", "timbre-spectre", "frequence-hauteur",
    "chemin-optique", "polarisation", "laser",
    // ---- Physique : gravitation, fluides, thermique
    "systeme-solaire-echelle", "annee-lumiere", "masse-volumique", "viscosite", "nombre-de-reynolds",
    "capacite-thermique", "pompe-a-chaleur", "diagramme-de-phases",
    // ---- Physique : électricité, magnétisme
    "intensite", "tension", "pile-deux-metaux", "condensateur", "champ-electrique",
    "potentiel-electrique", "champ-magnetique", "electroaimant", "moteur-electrique",
    "transformateur", "ondes-electromagnetiques", "vecteur-de-poynting",
    // ---- Physique : optique, moderne, signal
    "lentille-convergente", "oeil-modele-reduit", "vitesse-de-la-lumiere", "photon",
    "niveaux-d-energie", "cellule-photovoltaique", "espace-temps", "longueur-d-onde-de-broglie",
    "fonction-d-onde", "notation-de-dirac", "spin", "reseau-cristallin", "bandes-d-energie",
    "dopage-jonction", "transistor", "led-cellule-solaire", "filtre-rc", "decibels-bode",
    "amplificateur",
    // ---- Chimie : matière, atome, liaison
    "etats-de-la-matiere", "masse-volumique-chimie", "concentration-en-masse", "composition-de-l-air", "pictogrammes-de-danger",
    "numero-atomique", "classification-periodique", "familles-d-elements", "couches-electroniques",
    "isotopes", "electronegativite", "atomes-et-molecules", "nombres-quantiques",
    "orbitales-atomiques", "liaison-covalente", "formule-brute", "liaison-double-triple",
    "liaison-ionique", "orbitales-moleculaires", "mesomerie-huckel", "orbitales-frontieres",
    // ---- Chimie : réactions, quantités, acides-bases, oxydoréduction
    "equation-de-reaction", "reactions-industrielles", "reactif-limitant", "mole", "masse-molaire",
    "concentration-molaire", "volume-molaire", "ph", "ions-h-ho", "couple-acide-base", "acides-forts-faibles",
    "solution-tampon", "complexes", "pile-chimie", "pile-pont-salin",
    "capacite-d-une-pile", "batteries", "diagramme-potentiel-ph",
    // ---- Chimie : organique, noyau, cinétique, thermochimie, solide
    "alcanes", "isomeres", "groupes-caracteristiques",
    "esters", "savon-amphiphile", "polymeres", "rendement", "chiralite", "nucleophile-electrophile",
    "aromaticite", "alpha-beta-gamma", "energie-de-liaison", "fission", "fusion",
    "temps-de-demi-reaction", "catalyseur", "energie-d-activation", "energie-de-combustion",
    "equilibre-chimique", "quotient-de-reaction", "constante-d-equilibre", "enthalpie-de-reaction",
    "entropie-de-reaction", "enthalpie-libre", "potentiel-chimique", "melanges-binaires", "ellingham",
    "loi-de-vitesse", "mecanisme-reactionnel", "cristaux-ioniques-covalents", "alliages",
    "defauts-dislocations", "groupes-d-espace",
    // ---- Informatique : programmation, machine
    "variables", "complexite", "graphes", "listes", "dictionnaires", "modules-bibliotheques",
    "bit", "portes-logiques", "additionneur", "memoire-bascule", "processeur", "assembleur",
    "systeme-d-exploitation", "du-transistor-a-la-puce",
    // ---- Informatique : réseau, sécurité, web
    "reseau", "adresse-ip", "paquets", "dns", "tcp", "client-serveur-ports", "modele-en-couches",
    "reseau-local", "cables-sous-marins", "hameconnage", "cle-publique", "https-certificats",
    "html", "hypertexte", "css", "javascript", "page-adaptative", "formulaire",
    "client-et-serveur-web", "api-json", "sessions-cookies", "serveur", "http", "codes-de-reponse",
    "proxy-inverse", "conteneurs",
    // ---- Informatique : données, IA, robotique, gestion
    "table", "cle-primaire", "cle-etrangere", "index", "neurone", "reseau-de-neurones",
    "mots-en-vecteurs", "modeles-de-langage", "contacts-societes", "historique-des-echanges",
    "piste-prospect-client", "entonnoir", "service-apres-vente", "indicateurs", "stock",
    "prix-de-revient", "base-partagee-modules", "roles-et-droits", "marge-tableaux-de-bord",
    // ---- Talons (talons.js, 11/12/2026) : les talons des maths du lycée
    "vecteur-normal", "equation-de-plan", "variable-aleatoire", "coefficients-binomiaux",
    "suite-arithmetico-geometrique", "limite-fonction-asymptote", "valeur-moyenne",
    "loi-geometrique-exponentielle", "courbe-de-lorenz-gini", "matrice-transformation",
    // ---- Talons (talons.js, 11/12/2026) : les talons de physique-chimie du lycée
    "incertitude-type", "referentiel-galileen", "centre-de-masse", "repere-de-frenet",
    "champ-de-gravitation", "energies-stocks-flux", "alternateur", "longueur-d-onde",
    "gamme-musicale", "spectre-electromagnetique", "energie-interne", "corps-pur-melange",
    "schema-de-lewis", "liaison-hydrogene", "etat-cristallin", "taux-d-avancement-final",
    "constante-d-acidite", "diagramme-de-predominance", "amines-amides",
    // ---- Talons (talons.js, 11/12/2026) : les talons de la prépa
    "fonctions-hyperboliques", "fonctions-trigonometriques-reciproques", "comparaison-asymptotique",
    "polynomes", "covariance", "exponentielle-de-matrice", "isometries-rotations",
    "integrales-generalisees", "loi-de-poisson", "fonction-generatrice", "arqs",
    "bobine-inductance", "coordonnees-polaires", "enthalpie-physique", "moment-magnetique",
    "derivee-particulaire", "dipole-electrostatique", "activite-chimique", "conformations",
    "nombre-d-oxydation", "reacteurs-continus",
    // ---- Talons (talons.js, 16/12/2026) : les métiers et les sciences appliquées
    "reseau-triphase", "moteur-asynchrone", "air-humide", "machine-frigorifique", "vitesse-angulaire",
    "fibre-optique", "grandeur-sinusoidale", "decibels-signal", "fonction-de-transfert", "amplificateur-operationnel",
    "modulations-numeriques", "antenne", "fibre-optique-modes", "image-numerique", "fonctions-logiques-industrielles",
    "grafcet", "automate-programmable", "reseaux-industriels", "supervision-industrielle", "vanne-de-reglage",
    "echangeur-de-chaleur", "pompes-npsh-cavitation", "operations-unitaires", "tensioactifs-emulsions",
    "contrainte-deformation", "transmissions-mecaniques", "hydraulique-pneumatique",
  ],

  operation: [
    // ---- Maths : les nombres
    "addition-soustraction", "multiplication", "division-euclidienne", "partage-egal",
    "comparer-fractions", "fraction-droite-graduee", "fraction-d-une-quantite", "addition-fractions",
    "multiplication-fractions", "division-fractions", "comparer-relatifs", "addition-relatifs",
    "soustraction-relatifs", "doublement", "estimation", "encadrer-racine", "simplifier-racine",
    // ---- Maths : proportionnalité, arithmétique
    "proportionnalite", "produit-en-croix", "pourcentage", "evolutions-successives",
    "crible-eratosthene", "decomposition-facteurs-premiers", "parite-demonstration",
    "algorithme-euclide", "inverse-modulo", "rsa",
    // ---- Maths : calcul littéral, équations
    "factoriser", "reconnaitre-identite", "expressions-imbriquees", "nombre-inconnu",
    "equation-premier-degre", "inconnue-des-deux-cotes", "mise-en-equation", "systeme-graphique",
    // ---- Maths : géométrie, grandeurs, repères
    "symetrie-axiale", "symetrie-centrale", "translation-rotation", "demonstration-geometrique",
    "construire-racines", "conversions-volume", "somme-vecteurs", "produit-vecteur-reel",
    "perspective-cavaliere", "sections-planes", "vues-d-un-solide", // l'espace, le 14/12/2026 (l'île « La maquette »)
    "produit-scalaire",
    // ---- Maths : fonctions, suites, analyse
    "resolution-graphique", "tableau-de-signes", "modeliser-par-une-fonction", "regle-d-une-suite",
    "optimisation", "methode-euler", "dichotomie-numerique",
    // ---- Maths : probabilités, statistiques, logique
    "compter-les-cas", "arbres-probabilites", "simulation-aleatoire", "denombrement",
    "recueillir-donnees", "moyenne-ou-mediane", "lire-un-graphique", "raisonnement-absurde",
    "contraposee", "recurrence",
    // ---- Maths : algèbre, analyse (supérieur), numérique
    "conjugue", "operations-matrices", "produit-matrices", "systeme-matriciel", "pagerank",
    "pivot-de-gauss", "diagonalisation", "multiplicateurs-lagrange", "descente-de-gradient",
    "coefficients-fourier", "transformee-fourier", "compression", "tests-d-hypothese", "regression",
    "methode-newton", "integration-numerique", "runge-kutta", "interpolation",
    // ---- Physique
    "vitesse-positions", "peser-un-astre", "construire-une-image", "transformation-de-lorentz", "echantillonnage",
    "quantification", "analyse-spectrale", "rapport-signal-bruit", "pid",
    // ---- Chimie
    "decanter-filtrer", "proprietes-des-materiaux", "distillation", "acide-ou-basique", "compter-en-pesant",
    "equilibrer-une-equation", "enquete-formule-eau", "tableau-d-avancement", "demi-equations",
    "electrolyse", "mecanisme-fleche-courbe", "strategie-de-synthese", "distillation-fractionnee",
    "datation-carbone-14",
    // ---- Informatique : algorithmes, programmation, machine
    "suite-d-instructions", "boucles", "conditions", "dichotomie", "recherche-sequentielle", "tri",
    "diviser-pour-regner", "recursivite", "parcours-de-graphe", "dijkstra", "fonctions-programmation",
    "lire-une-erreur", "tests-logiciels", "relire-le-code-d-une-ia", "binaire", "numeriser",
    "ligne-de-commande",
    // ---- Informatique : réseau, sécurité, web, données
    "routage", "chiffrement-par-substitution", "analyse-des-frequences", "hachage",
    "chiffrement-symetrique", "preproduction-production", "deploiement-automatique", "restaurer",
    "requete", "jointure", "agregats", "sauvegarde-base", "modeliser",
    // ---- Informatique : IA, robotique, gestion
    "apprendre-par-l-exemple", "plus-proche-voisin", "ecrire-une-consigne", "predire-avec-une-droite",
    "reduire-l-erreur", "moteurs-duree-vitesse", "angles-et-boucles-robot", "suivre-la-ligne",
    "robot-communique", "apprentissage-embarque", "relances", "segmentation", "chemin-d-une-commande",
    "achats", "ventes-tva", "integration-des-outils", "changer-d-outil",
    // ---- Talons (talons.js, 11/12/2026) : les talons des maths du lycée
    "arrondir-chiffres-significatifs", "isoler-une-variable", "disjonction-des-cas",
    "integration-par-parties", "factoriser-un-polynome", "equation-diophantienne",
    // ---- Talons (talons.js, 11/12/2026) : les talons de physique-chimie du lycée
    "incertitude-composee", "comparer-a-la-reference", "dilution", "extraction-liquide-liquide",
    "etapes-d-une-synthese", "categories-de-reactions",
    // ---- Talons (talons.js, 11/12/2026) : les talons de la prépa
    "changement-de-variable", "variation-de-la-constante", "fractions-rationnelles",
    "changement-de-base", "integrales-a-parametre", "monte-carlo-incertitudes",
    "impedance-complexe", "stereodescripteurs", "etat-quasi-stationnaire", "oxydation-des-alcools",
    "protection-acetalisation", "diels-alder", "enolates-aldolisation", "esters-amides-peptides",
    // ---- Talons (talons.js, 16/12/2026) : les métiers et les sciences appliquées
    "representation-de-fresnel", "redressement-filtrage", "onduleur-hacheur", "traitement-de-l-eau", "ajustement-non-affine",
    "section-d-un-solide", "filtre-numerique", "modulation", "transmission-bande-de-base", "numeration-binaire-hexadecimale",
    "identification-d-un-procede", "analyse-des-risques-hazop-sil", "diagrammes-thermodynamiques", "extraction-industrielle",
    "filtration-separation-solides", "sechage-evaporation", "cristallisation", "broyage-melange", "echange-d-ions-membranes",
    "validation-de-methode", "titrages-complexometriques", "polymerisation", "activations-de-reaction",
    // ---- 18/12/2026, P4a : écrire une molécule en abrégé est un geste, pas une chose (PROCHAINE-TRANCHE.md, § 2.5)
    "formules-semi-developpee-topologique",
    // ---- 18/12/2026, P4b : titrer est un geste qu'on fait avec la burette, pas l'instrument lui-même (PROCHAINE-TRANCHE.md de 14 h 15)
    "titrage",
  ],

  loi: [
    // ---- Maths
    "regle-des-signes", "regles-puissances", "irrationalite-racine-2", "racine-d-une-somme",
    "criteres-divisibilite", "infinite-nombres-premiers", "criteres-par-congruences", "bezout",
    "theoreme-gauss", "petit-fermat", "distributivite", "moins-devant-parenthese",
    "double-distributivite", "identites-remarquables", "equation-produit-nul", "equation-x2-egal-a",
    "second-degre", "somme-produit-racines", "somme-angles-triangle", "inegalite-triangulaire", "cas-egalite-triangles", "angles-paralleles",
    "theoreme-pythagore", "triangle-rectangle-cercle", "theoreme-thales", "aire-triangle",
    "aire-disque", "volume-pave", "volume-cone-pyramide", "sphere", "effet-agrandissement",
    "milieu-distance-repere", "colinearite", "proprietes-logarithme", "somme-1-a-n",
    "somme-suite-geometrique", "signe-derivee", "regles-derivation", "theoreme-fondamental-analyse",
    "continuite-tvi", "equation-y-prime-ay-b", "cos2-sin2", "derivee-sin-cos", "equiprobabilite", "evenement-contraire",
    "frequences-stabilisation", "independance", "formule-de-bayes", "loi-des-grands-nombres",
    "demi-vie-hasard", "fluctuation-echantillonnage", "correlation-causalite",
    "echantillon-marge-erreur", "diagonale-cantor", "multiplier-c-est-tourner",
    "theoreme-fondamental-algebre", "puissances-matrice-adjacence", "sous-groupe-lagrange",
    "burnside", "galois", "noyau-image-rang", "theoreme-spectral-svd", "complet-point-fixe",
    "caracteristique-euler", "theorema-egregium", "bornes-atteintes", "rolle-accroissements-finis",
    "taylor", "convergence-absolue", "green-stokes", "oscillateur-amorti-edo", "cauchy-lipschitz",
    "lotka-volterra", "chaos-lorenz", "harmoniques", "parseval", "theoreme-cauchy", "residus",
    "theoreme-central-limite", "stabilite-schema",
    // ---- Physique : mouvement, forces, énergie
    "relativite-du-mouvement", "chute-sans-air", "chute-carre-du-temps", "plan-incline-galilee", // le plan incliné : une expérience fondatrice, rangée en loi, parce que c'est la loi qu'on retient
    "independance-des-mouvements", "trajectoire-parabolique", "chute-resistance-air",
    "mouvement-circulaire", "inertie", "variation-vitesse-force", "deuxieme-loi-newton",
    "action-reaction", "actions-contact-distance", "frottements", "levier", "loi-de-hooke", "elasticite-limite",
    "forces-d-inertie", "moindre-action", "theoreme-noether", "choc-transfert-energie",
    "conservation-energie", "energie-ressort", "formes-conversions-energie", "ressources-energie",
    // ---- Physique : ondes
    "isochronisme", "periode-masse-ressort", "pendule-longueur", "pendule-horloge",
    "oscillateurs-couples", "son-milieu", "signaux-information", "son-vibration", "echo-sonar", "vitesse-du-son",
    "interferences", "diffraction", "effet-doppler", "lames-minces", "ondes-gravitationnelles",
    // ---- Physique : gravitation, fluides
    "phases-de-la-lune", "eclipses", "saisons", "rotation-revolution", "orbite-chute", "gravitation-universelle", "marees",
    "vitesse-lumiere-finie", "orbites-ellipses", "troisieme-loi-kepler", "kepler-demontre",
    "pression-de-l-air", "pression-ecrase", "poussee-d-archimede", "pression-force-surface",
    "pression-profondeur", "transmission-pression", "loi-de-boyle", "pression-altitude",
    "effet-venturi", "conservation-du-debit", "bernoulli", "navier-stokes", "portance",
    // ---- Physique : thermique
    "dilatation", "paliers-changement-d-etat", "equilibre-thermique", "energie-changement-d-etat",
    "conduction-convection-rayonnement", "agitation-thermique", "zero-absolu", "travail-chaleur",
    "thermique-gaz-parfait", "premier-principe", "irreversibilite", "bilan-radiatif",
    "moteur-thermique", "entropie-statistique", "facteur-de-boltzmann", "corps-noir",
    "couleur-des-etoiles",
    // ---- Physique : électricité, magnétisme
    "circuit-ferme", "conducteurs-isolants", "serie-derivation", "loi-d-ohm",
    "puissance-energie-electrique", "effet-joule", "loi-des-noeuds-mailles", "electricite-statique",
    "charge-champ-uniforme", "theoreme-de-gauss", "deux-poles", "oersted", "induction",
    "theoreme-d-ampere", "force-de-laplace", "loi-de-faraday", "equations-de-maxwell",
    "lumiere-sort-des-equations", "rayonnement-dipole", "diffusion-ciel-bleu",
    // ---- Physique : optique, moderne, signal
    "lumiere-droite", "sources-objets-diffusants", "reflexion", "refraction", "dispersion-spectre", "synthese-additive",
    "loi-de-snell-descartes", "reflexion-totale", "effet-photoelectrique", "dualite-onde-particule",
    "vitesse-lumiere-invariante", "dilatation-du-temps", "simultaneite", "contraction-des-longueurs",
    "energie-relativiste", "paradoxe-des-jumeaux", "relativite-generale-apercu",
    "equation-de-schrodinger", "puits-infini", "effet-tunnel", "heisenberg", "oscillateur-quantique",
    "superposition-intrication", "modele-de-drude", "loi-de-bragg", "retroaction-stabilite",
    // ---- Chimie
    "conservation-masse-etat", "dissolution", "solubilite-saturation", "conservation-de-la-masse",
    "changement-d-etat-eau", "atome-presque-vide", "elements-predits", "regle-de-l-octet-ions",
    "regles-de-remplissage", "periodicite-expliquee", "liaison-ressort", "geometrie-des-molecules",
    "conjugaison-couleur", "combustion", "combustion-equation", "photosynthese-bilan",
    "proportions-reaction", "beer-lambert", "dilution-ph", "neutralisation", "acide-attaque-metal",
    "ph-logarithme", "precipitation", "metal-chasse-metal", "classement-des-metaux", "corrosion",
    "potentiel-nernst", "carbone-quatre-liaisons", "substitutions", "eliminations-additions",
    "carbonyle-organomagnesiens", "demi-vie", "nucleosynthese", "stabilite-des-noyaux",
    "facteurs-cinetiques", "reaction-exo-endothermique", "deplacer-un-equilibre", "arrhenius",
    "catalyse-enzymes", "reactions-oscillantes", "empilements-compacts",
    // ---- Informatique
    "problemes-np", "congruences-intuition", "mot-de-passe", "sauvegardes-3-2-1", "accessibilite",
    "transactions", "erreurs-biais", "cout-de-l-ia", "erreurs-de-mesure", "boucle-de-retroaction",
    "rgpd", "partie-double",
    // ---- Talons (talons.js, 11/12/2026) : les talons des maths du lycée
    "operations-sur-inegalites", "moyenne-ponderee", "determinant-deux-vecteurs", "al-kashi",
    "signe-du-trinome", "derivees-de-reference", "derivee-produit-quotient",
    "proprietes-exponentielle", "probabilites-totales", "theoreme-des-gendarmes",
    "suite-monotone-bornee", "croissances-comparees", "somme-variables-aleatoires",
    "bienayme-tchebychev", "formules-d-addition",
    // ---- Talons (talons.js, 11/12/2026) : les talons de physique-chimie du lycée
    "variabilite-mesure", "loi-de-coulomb", "theoreme-energie-cinetique", "rendement-energetique",
    "generateur-reel", "transport-haute-tension", "relation-de-conjugaison",
    "synthese-soustractive", "loi-de-wien", "loi-de-stefan-boltzmann", "resistance-thermique",
    "loi-de-newton-refroidissement", "rechauffement-climatique", "heliocentrisme",
    "couleur-complementaire", "cohesion-interactions", "solvatation", "energie-de-liaison-chimique",
    "chimie-verte", "loi-de-decroissance-radioactive", "cycle-du-carbone", "ozone",
    // ---- Talons (talons.js, 11/12/2026) : les talons de la prépa
    "bolzano-weierstrass", "continuite-uniforme-heine", "inegalite-de-jensen",
    "formule-de-stirling", "familles-sommables", "theoreme-chinois", "indicatrice-d-euler",
    "cayley-hamilton", "normes-equivalentes", "convergence-dominee", "modele-de-thevenin",
    "circuit-rlc", "resonance", "frottement-solide-coulomb", "energie-potentielle-stabilite",
    "force-de-lorentz-cyclotron", "theoreme-moment-cinetique", "vitesse-de-liberation",
    "theorie-cinetique", "entropie-second-principe", "loi-de-laplace-adiabatique",
    "courants-de-foucault", "modele-de-bohr", "coherence-temporelle", "diffusion-fick",
    "marche-au-hasard", "diffusion-thermique", "effet-hall", "equation-de-d-alembert",
    "dispersion-vitesse-de-groupe", "effet-de-peau", "reflexion-transmission-impedance",
    "van-der-waals", "controle-cinetique-thermodynamique", "relation-de-van-t-hoff",
    "pression-osmotique", "catalyse-organometallique",
    // ---- Talons (talons.js, 16/12/2026) : les métiers et les sciences appliquées
    "valeur-efficace", "puissance-active-reactive", "harmoniques-reseau", "loi-de-lenz", "point-de-fonctionnement",
    "cycle-d-hysteresis", "regulation-tor-pid", "regime-transitoire", "pouvoir-calorifique", "effet-de-serre",
    "conductance-thermique-paroi", "perte-de-charge", "tension-superficielle", "moment-d-une-force", "moteur-charge",
    "attenuation-acoustique", "reverberation", "irradiance", "chaine-energetique", "eolienne-betz", "anode-sacrificielle",
    "ciment-et-beton", "combustion-incomplete", "valorisation-des-dechets", "lineariser-combiner-sinusoides",
    "interets-composes", "systeme-premier-ordre", "systeme-second-ordre", "analogies-electrique-thermique-mecanique",
    "gabarit-de-filtre", "bruit-et-densite-spectrale", "codes-correcteurs", "ligne-de-transmission", "compatibilite-electromagnetique",
    "boucle-de-regulation", "actions-p-i-d", "stabilite-boucle-fermee", "compromis-stabilite-precision-rapidite",
    "regulations-complexes", "surete-de-fonctionnement", "bilan-matiere", "bilan-energie-procede", "loi-de-poiseuille",
    "loi-de-jurin", "diagramme-de-clapeyron", "rectification-azeotrope", "station-d-epuration", "cycle-de-l-azote",
    "colloides-stabilite", "rheologie", "mouillage-young-dupre", "transition-vitreuse-polymeres", "stereochimie-industrielle",
    "nanomateriaux-cycle-de-vie", "module-d-young", "traction-flexion-torsion", "flambement", "fatigue-des-materiaux",
    "lubrification-tribologie", "maintenance-preventive-predictive",
    // ---- 18/12/2026, P4b : oxydant et réducteur, c'est la règle d'un échange d'électrons (PROCHAINE-TRANCHE.md de 14 h 15)
    "oxydant-reducteur",
  ],

  instrument: [
    // ---- Maths : mesurer
    "unites-longueur", "duree",
    // ---- Physique : mesurer, et les expériences qui tranchent
    "mesure-vitesse-du-son", "tour-de-la-terre", "hemispheres-de-magdebourg", // trois expériences historiques
    "barometre", "temperature", "caracteristique-dipole", "pont-diviseur-capteur", "boussole",
    "fentes-de-young", // une expérience historique
    "spectres-de-raies", "lunette-astronomique", "interferometre", "reseaux", "muons", // les muons : une expérience historique
    // ---- Chimie : mesurer, séparer pour voir, et les expériences qui tranchent
    "chromatographie", "test-de-flamme", "electrolyse-de-l-eau", "synthese-de-l-eau", // l'électrolyse et la synthèse de l'eau : des expériences historiques
    "dosage-par-la-couleur", "indicateur-colore", "titrage-ph-metrique",
    "suivi-cinetique", "activite-radioprotection", "decouverte-radioactivite", // la découverte de la radioactivité : une expérience historique
    "spectroscopie-infrarouge", "rmn", "spectrometrie-de-masse", "enquete-structurale",
    "diffraction-rayons-x", "irm", "courbes-courant-potentiel",
    "tests-chimiques", // un talon de physique-chimie du lycée jusqu'au 14/12/2026 : il a reçu son étape (tri12)
    // ---- Informatique : le robot qui mesure, le serveur qu'on surveille
    "capteur-ultrasons", "odometrie", "supervision",
    // ---- Talons (talons.js, 11/12/2026) : les talons de physique-chimie du lycée
    // triangulation-meridien et age-de-la-terre : des expériences historiques (décision 1, en bas)
    "capteur-etalonnage", "triangulation-meridien", "age-de-la-terre", "conductimetrie",
    // ---- Talons (talons.js, 11/12/2026) : les talons de la prépa
    "calorimetrie", "pouvoir-rotatoire",
    // ---- Talons (talons.js, 16/12/2026) : les métiers et les sciences appliquées
    "protection-electrique", "chaine-de-mesure", "thermometres", "photometrie", "durete-de-l-eau", "convertisseurs-can-cna",
    "composants-optoelectroniques", "colorimetrie", "capteurs-industriels", "pont-de-wheatstone-jauge",
    "thermocouple-sonde-platine", "mesure-de-pression-niveau", "debitmetres", "analyseurs-industriels",
    "diagramme-d-ostwald", "qualite-de-l-eau", "cartes-de-controle", "spectroscopie-uv-visible", "absorption-emission-atomiques",
    "chromatographies-instrumentales", "essais-mecaniques", "vibrations-des-machines", "thermographie-infrarouge",
    "controles-non-destructifs",
  ],
};

// ---- Le catalogue de la V3 et de la V4 (24/12/2026) : les talons du lycée complété, de la physique appliquée et de
// la licence. Écrits à part pour ne rien déplacer dans les listes d'au-dessus ; l'essai vérifie toujours qu'une clé
// n'est rangée qu'une fois.
const SORTES_DU_CATALOGUE_V3_V4 = {
  objet: [
    "produit-cartesien", "ensemble-de-definition", "fonction-valeur-absolue", "extremums", "taux-d-accroissement", "norme-d-un-vecteur",
    "regions-du-plan", "barycentre", "loi-de-probabilite", "condition-necessaire-suffisante", "modes-de-generation-suite", "limite-intuitive-suite",
    "exponentielle-de-base-a", "epreuve-de-bernoulli", "jeu-equitable", "factorielle-permutations", "vecteurs-de-l-espace", "representation-parametrique",
    "sphere-dans-l-espace", "fonction-reciproque", "fonction-tangente", "marche-aleatoire", "densite-de-probabilite", "loi-uniforme",
    "fonction-de-repartition", "coefficient-de-correlation", "deciles-et-rapport-interdecile", "grandissement", "intensite-debit-de-charges", "retard-d-une-onde",
    "satellite-geostationnaire", "grossissement", "stockage-de-l-energie", "composition-d-un-melange", "polarite-des-molecules", "titre-massique-et-densite",
    "vitesse-volumique", "acides-alpha-amines", "squelettes-insatures-et-cycliques", "systeme-international", "justesse-et-fidelite", "valeur-moyenne-d-un-signal",
    "energie-massique-et-volumique", "hydroelectricite", "moteur-synchrone-et-pas-a-pas", "couplage-etoile-triangle", "schemas-de-liaison-a-la-terre", "laser-usages-et-securite",
    "moteur-a-quatre-temps", "nombre-de-mach", "conductivite-thermique", "point-de-rosee", "coefficient-de-performance", "beton-arme",
    "familles-de-materiaux", "materiaux-composites", "ondes-longitudinales-et-transversales", "vergence-et-lentilles-divergentes", "temperature-de-couleur", "cristaux-liquides",
    "audition", "debit-sanguin-et-tension-arterielle", "chaine-de-transmission", "propagation-libre-ou-guidee", "ultraviolets-et-peau", "accumulateurs",
    "pile-a-combustible", "verres-et-ceramiques", "pigments-et-peintures", "fluides-frigorigenes", "glucides", "lipides",
    "proteines", "emulsions", "antiseptiques-et-desinfectants", "medicament", "chimie-du-cheveu", "potabilite-de-l-eau",
    "engrais", "chimie-des-sols", "methanisation", "evaporateur", "compresseur-et-condenseur", "detendeur", "relation-d-ordre", "courbes-parametrees", "sous-espaces-et-somme-directe",
    "projecteurs-et-symetries", "variables-aleatoires-discretes", "fonction-gamma", "applications-lineaires-continues", "formes-lineaires-et-dualite", "formes-quadratiques",
    "geometrie-affine", "loi-normale", "couples-de-variables-aleatoires", "espaces-de-banach", "sous-varietes", "geodesiques",
    "tribus-et-mesures", "espaces-lp", "series-de-laurent", "distributions", "espaces-hermitiens", "groupes-quotients",
    "anneaux-principaux", "corps-finis", "esperance-conditionnelle", "fonctions-d-etat", "paquet-d-ondes", "aberrations",
    "potentiels-thermodynamiques", "diode-et-transistor-en-circuit", "oscillateurs-electroniques", "tenseur-des-contraintes", "couche-limite", "gaz-d-electrons",
    "modele-d-ising", "milieux-dielectriques", "milieux-magnetiques", "guides-d-onde", "moment-cinetique-quantique", "systeme-a-deux-niveaux",
    "section-efficace", "modele-standard", "reseau-reciproque", "phonons", "structure-des-etoiles", "structures-cristallines-types",
    "chimie-de-coordination", "chimie-des-elements", "heterocycles", "chimie-du-vivant", "masses-molaires-des-polymeres", "semi-conducteurs-et-chimie-du-solide",
  ],
  operation: [
    "encadrement-decimal", "comparaison-additive-multiplicative", "equation-quotient", "positions-relatives-droites", "longueur-d-une-courbe", "classes-et-frequences-cumulees",
    "negation-d-une-proposition", "sens-de-variation-suite", "position-relative-courbes", "inegalite-par-etude-de-fonction", "produit-scalaire-dans-l-espace", "intersections-dans-l-espace",
    "operations-sur-les-limites", "methode-de-heron", "aire-entre-deux-courbes", "volume-de-revolution", "algorithme-de-brouncker", "algorithme-de-briggs",
    "equations-dans-c", "bilan-de-puissance-d-un-circuit", "distance-a-l-horizon", "numerisation-du-son", "unites-d-energie", "equation-de-dissolution",
    "protection-de-fonction", "optimisation-d-une-synthese", "empreinte-carbone", "compensation-du-reactif", "section-des-cables", "descente-de-charges",
    "arrimage-et-chargement", "vitesse-de-coupe", "centrage-d-un-aeronef", "onde-porteuse", "recristallisation", "electrosynthese",
    "saponification", "passivation-et-traitements-de-surface", "mise-en-forme-des-plastiques", "dosage-air-carburant", "valeur-energetique-des-aliments", "image-directe-et-reciproque",
    "analyse-synthese", "suites-recurrentes", "primitives-des-fractions-rationnelles", "pgcd-de-polynomes", "gram-schmidt", "decompositions-de-matrices",
    "convolution", "separation-des-variables", "maximum-de-vraisemblance", "methodes-iteratives", "differences-finies", "propagation-des-incertitudes",
    "collisions-relativistes", "perturbations", "ordre-d-une-reaction", "calcul-de-ph", "reaction-de-wittig", "reductions-en-chimie-organique",
    "couplages-croises", "procede-sol-gel",
  ],
  loi: [
    "developpement-decimal-periodique", "inegalite-des-moyennes", "relation-de-chasles", "aire-par-le-sinus", "concours-des-droites-du-triangle", "faux-positifs-sensibilite",
    "somme-suite-arithmetique", "approximation-affine", "derivabilite-en-un-point", "exponentielle-et-suites-geometriques", "cercle-de-diametre-ab", "epreuves-independantes",
    "linearite-de-l-esperance", "konig-huygens", "plus-court-chemin-sur-la-sphere", "k-uplets-et-parties", "projete-orthogonal-sur-un-plan", "inegalite-de-bernoulli",
    "suites-adjacentes", "suite-recurrente-d-ordre-2", "modele-de-malthus", "equation-logistique", "proprietes-de-l-integrale", "inegalite-de-concentration",
    "absence-de-memoire", "forces-conservatives", "vision-des-couleurs", "equivalence-masse-energie", "puissance-solaire-et-latitude", "corde-vibrante",
    "mouvement-uniformement-accelere", "forcage-et-retroactions", "formule-d-un-solide-ionique", "solubilite-miscibilite", "convention-generateur-recepteur", "risques-electriques",
    "champ-d-une-bobine", "moteur-a-courant-continu", "equilibre-sous-trois-forces", "centre-de-gravite-et-basculement", "couple-et-puissance-en-rotation", "frottement-solide-ou-fluide",
    "trainee-et-portance", "distance-d-arret", "poutre-en-flexion", "stabilite-du-navire", "adherence", "finesse-et-decrochage",
    "propulsion-par-reaction", "circuit-frigorifique", "autocuiseur", "cycle-de-vie-d-un-materiau", "luminescence", "triangle-du-feu",
    "produit-ionique-de-l-eau", "relation-de-henderson", "acier-fonte-et-traitements-thermiques", "cuisson-des-aliments", "conservation-des-aliments", "fermentations",
    "binome-de-newton", "partie-entiere-et-densite", "suites-de-cauchy", "theoreme-de-la-bijection", "derivees-successives", "taylor-reste-integral",
    "sommes-de-riemann", "edo-lineaire-d-ordre-2", "systemes-lineaires-et-rang", "cauchy-schwarz", "signature-d-une-permutation", "independance-mutuelle",
    "criteres-de-convergence-des-series", "series-de-fonctions", "theoreme-de-dirichlet", "matrice-jacobienne", "systemes-differentiels-lineaires", "trigonalisation-et-polynome-minimal",
    "stone-weierstrass", "inversion-locale-et-fonctions-implicites", "fubini", "bases-hilbertiennes", "principe-du-maximum", "optimisation-convexe",
    "reduction-de-jordan", "theoremes-de-sylow", "residus-quadratiques", "axiome-du-choix", "convergences-de-variables-aleatoires", "loi-forte-des-grands-nombres",
    "oscillateur-harmonique", "chocs", "mouvement-a-force-centrale", "atmosphere-isotherme", "gaz-reels", "principe-de-fermat",
    "conditions-de-gauss", "conducteurs-en-equilibre", "induction-propre-et-mutuelle", "probleme-a-deux-corps", "theoreme-du-viriel", "force-de-coriolis",
    "dynamique-du-solide", "equation-d-euler", "corde-vibrante-et-modes-propres", "ondes-acoustiques", "principe-de-huygens-fresnel", "diffraction-de-fraunhofer",
    "pouvoir-de-resolution", "equation-de-poisson", "detentes-de-joule", "formule-de-clapeyron", "distribution-de-maxwell", "effet-compton",
    "effet-doppler-relativiste", "diffusion-de-rutherford", "espace-des-phases", "gyroscope", "ondes-elastiques", "ecoulements-potentiels",
    "ensemble-microcanonique", "equipartition-et-capacites-thermiques", "statistiques-quantiques", "loi-de-planck", "condensation-de-bose-einstein", "mouvement-brownien",
    "ondes-dans-les-milieux", "coefficients-de-fresnel", "potentiels-retardes", "electromagnetisme-covariant", "principe-d-equivalence", "birefringence",
    "systemes-lineaires-invariants", "postulats-de-la-mecanique-quantique", "commutateurs", "theoreme-d-ehrenfest", "atome-d-hydrogene", "particules-identiques",
    "inegalites-de-bell", "structure-du-noyau", "theoreme-de-bloch", "supraconductivite", "expansion-de-l-univers", "effets-electroniques",
    "loi-de-hess", "cycle-de-born-haber", "reactions-composees", "acides-et-bases-de-lewis", "troisieme-principe", "regle-des-phases",
    "solutions-ideales", "cryoscopie", "corrosion-electrochimique", "reactions-en-chaine", "substitution-electrophile-aromatique", "chimie-quantique",
    "champ-cristallin", "theorie-de-debye-huckel", "theorie-de-l-etat-de-transition", "adsorption-et-catalyse-heterogene", "photochimie", "spectroscopie-de-rotation-vibration",
    "theorie-de-la-chromatographie", "reactions-pericycliques",
  ],
  instrument: [
    "boite-a-moustaches", "tableau-croise", "ajustement-affine", "moyenne-d-echantillon", "toile-d-araignee", "methode-de-monte-carlo",
    "complexes-et-geometrie", "lignes-de-champ", "accelerateur-lineaire", "capteurs-capacitifs", "nomenclature-organique", "montage-a-reflux",
    "radioactivite-et-medecine", "indicateur-colore-et-virage", "conversion-photothermique", "caracteristique-d-un-panneau-solaire", "haut-parleur-et-microphone", "choisir-une-source-lumineuse",
    "metrologie-dimensionnelle", "quartz-et-piezoelectricite", "courbes-de-couple-et-de-puissance", "atmosphere-standard-et-altimetrie", "tube-de-pitot", "chaudiere-a-condensation",
    "chauffer-par-induction-et-micro-ondes", "soudage-a-l-arc", "chambre-noire", "appareil-photographique", "defauts-de-l-oeil", "imagerie-scientifique-des-oeuvres",
    "loupe-et-microscope", "miroirs-et-telescope", "microscope-a-force-atomique", "echographie", "imagerie-medicale", "chaine-du-son",
    "fiche-de-donnees-de-securite", "identifier-les-plastiques", "topographie", "sommes-et-produits", "matrice-d-une-application-lineaire", "transformee-de-laplace",
    "divergence-et-rotationnel", "regression-lineaire-multiple", "transformee-de-fourier-rapide", "analyse-dimensionnelle", "coordonnees-cylindriques-et-spheriques", "ajustement-d-un-modele",
    "experience-de-franck-et-hertz", "fonction-de-partition", "quadrivecteurs", "interferometre-de-fabry-perot", "optique-de-fourier", "holographie",
    "hybridation", "titrages-potentiometriques", "diagrammes-solide-liquide", "symetrie-moleculaire", "modelisation-moleculaire", "methodes-electrochimiques-d-analyse",
    "retrosynthese",
  ],
};
for (const [sorte, cles] of Object.entries(SORTES_DU_CATALOGUE_V3_V4)) PAR_SORTE[sorte].push(...cles);

// La table inverse : clé → sorte. Le contrôle de la carte la lit ; un essai l'abîme le temps
// de vérifier qu'il voit une sorte qui manque.
export const SORTE_DE = Object.fromEntries(
  Object.entries(PAR_SORTE).flatMap(([sorte, cles]) => cles.map((cle) => [cle, sorte])),
);

// La sorte d'une notion. Reçoit : la clé. Renvoie : "objet", "operation", "loi" ou
// "instrument", ou undefined si la clé n'est pas classée.
export const sorteDeLaNotion = (cle) => SORTE_DE[cle];

/*
  « NATURE », LE MOT QU'ON LIT (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 10).
  Partout où un humain lit (l'écran, les commentaires, les documents), on dit désormais la
  NATURE d'une brique : « un objet », « une loi ». « Sorte » est L'ANCIEN NOM : il reste dans
  ce fichier et dans le code qui s'en sert déjà (SORTES, PAR_SORTE, SORTE_DE, sorteDeLaNotion,
  le champ `sorte` d'une notion), parce qu'on ne renomme jamais une clé ; on ajoute.
  Les noms ci-dessous sont les NOUVEAUX : le code écrit à partir d'aujourd'hui s'en sert.
  Ce sont des alias, pas des copies : NATURE_DE est la table SORTE_DE elle-même.
*/
// Les quatre natures permises, dans l'ordre où on les présente (l'ancien nom : SORTES).
export const NATURES = SORTES;
// La table clé → nature (l'ancien nom : SORTE_DE).
export const NATURE_DE = SORTE_DE;
// La nature d'une notion. Reçoit : la clé. Renvoie : "objet", "operation", "loi" ou
// "instrument", ou undefined si la clé n'est pas classée. (L'ancien nom : sorteDeLaNotion.)
export const natureDeLaNotion = (cle) => NATURE_DE[cle];

/*
  Les décisions de Jérôme, le 11 décembre 2026 (les quatre propositions de claude.ai acceptées) :

  1. Pas de cinquième sorte « expérience ». Les expériences historiques qui tranchent une question
     (Magdebourg, les fentes de Young, les muons, l'électrolyse de l'eau, la découverte de la
     radioactivité) restent rangées avec les instruments, parce qu'elles produisent une lecture ;
     on les marque « expérience » en commentaire. Le jour où les briques auront leur champ
     `experience` (CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md, § 2.1), c'est là qu'on le notera.

  2. Les phénomènes (l'effet Doppler, la diffraction, la corrosion, la dissolution) sont des lois :
     c'est la relation qu'on retient.

  3. Les méthodes de raisonnement (l'absurde, la contraposée, la récurrence) sont des opérations :
     un geste sur une proposition, comme dériver est un geste sur une fonction.

  4. Les 20 notions de gestion (informatique, l'île CRM) restent comme elles sont : on y reviendra
     quand on travaillera cette île.
*/
