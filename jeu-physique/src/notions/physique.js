/*
  LES NOTIONS DE PHYSIQUE
  =======================
  Même forme que maths.js : [clé, nom, domaine, cycle, avant]. Les domaines sont ceux de
  vocabulaire.js (DOMAINES.physique). Une notion peut citer en « avant » une notion d'une
  autre discipline : c'est même le but (la proportionnalité avant la loi de Hooke).
*/
export const PHYSIQUE = [
  // ---- Le mouvement
  ["relativite-du-mouvement", "Qui bouge, au juste ? Le mouvement dépend de celui qui regarde", "mouvement", "C3"],
  ["vitesse-positions", "La vitesse, lue sur des positions successives : image par image", "mouvement", "C4", ["grandeur-quotient", "duree"]],
  ["vecteur-vitesse", "Le vecteur vitesse : la flèche de la vitesse, image par image", "mouvement", "2de", ["vitesse-positions", "vecteur-deplacement"]],
  ["chute-sans-air", "Sans air, tout tombe ensemble : le marteau et la plume", "mouvement", "C3"],
  ["chute-carre-du-temps", "La distance de chute grandit comme le carré du temps : un, trois, cinq, sept", "mouvement", "C4", ["vitesse-positions", "carres-parfaits"]],
  ["plan-incline-galilee", "Le plan incliné de Galilée : la pente qui ralentit le temps", "mouvement", "C4", ["chute-carre-du-temps"]],
  ["acceleration", "L'accélération : de plus en plus vite", "mouvement", "1re", ["vitesse-positions", "vecteur-deplacement"]],
  ["independance-des-mouvements", "Avancer n'empêche pas de tomber : le boulet et le mât", "mouvement", "C4", ["relativite-du-mouvement"]],
  ["trajectoire-parabolique", "La trajectoire parabolique : la courbe du jet d'eau", "mouvement", "Tle", ["independance-des-mouvements", "chute-carre-du-temps"]],
  ["chute-resistance-air", "La résistance de l'air et la vitesse limite", "mouvement", "Tle", ["acceleration", "frottements"]],
  ["mouvement-circulaire", "Le mouvement circulaire : tourner, c'est accélérer vers le centre", "mouvement", "Tle", ["acceleration"]],

  // ---- Les forces
  ["inertie", "L'inertie : sans force, le mouvement continue", "forces", "2de", ["relativite-du-mouvement"]],
  ["force-vecteur", "Représenter une force par une flèche, en ajouter deux", "forces", "C4", ["somme-vecteurs"]],
  ["variation-vitesse-force", "La flèche qui change : la variation du vecteur vitesse dit la force", "forces", "2de", ["vecteur-vitesse", "inertie", "force-vecteur"]],
  ["poids-masse", "Le poids et la masse, sur Terre et sur la Lune", "forces", "C4", ["proportionnalite"]],
  ["deuxieme-loi-newton", "La deuxième loi de Newton : plus lourd, plus dur à lancer", "forces", "Tle", ["acceleration", "force-vecteur"]],
  ["action-reaction", "L'action et la réaction : le skate et le mur", "forces", "C4", ["force-vecteur"]],
  ["actions-contact-distance", "Agir en touchant, agir sans toucher : actions de contact et à distance", "forces", "C4"],
  //   objet · cycle 4, 5e : sans le mot « force », que la 4e apporte. Ajoutée avec pousser12.
  ["frottements", "Les frottements", "forces", "C4", ["force-vecteur"]],
  ["levier", "Le levier : soulever le monde", "forces", "C3", ["proportionnalite"]],
  ["travail-force", "Le travail : gagner en force, perdre en distance", "forces", "1re", ["levier", "energie-mecanique"]],
  ["quantite-de-mouvement", "La quantité de mouvement : le carambolage", "forces", "Tle", ["deuxieme-loi-newton"]],
  ["loi-de-hooke", "La loi de Hooke : le ressort s'allonge en proportion", "forces", "1re", ["proportionnalite", "force-vecteur"]],
  ["elasticite-limite", "L'élasticité et sa limite", "forces", "1re", ["loi-de-hooke"]],
  ["forces-d-inertie", "Référentiels tournants, forces d'inertie, Coriolis : le manège qui dévie", "forces", "U1", ["mouvement-circulaire", "inertie"]],
  ["moment-d-inertie", "La toupie : solide en rotation, moment d'inertie, moment cinétique", "forces", "U1", ["energie-de-rotation"]],
  ["moindre-action", "Le principe de moindre action, les équations de Lagrange", "forces", "U3", ["deuxieme-loi-newton", "optimisation"]],
  ["theoreme-noether", "Une symétrie, une chose qui se conserve : le théorème de Noether", "forces", "U3", ["moindre-action", "groupe"]],
  ["hamiltonien", "Hamiltonien et espace des phases", "forces", "U3", ["moindre-action", "portrait-de-phase"]],

  // ---- L'énergie
  ["energie-mecanique", "Énergie cinétique, énergie de position, et leur somme", "energie", "C4", ["poids-masse"]],
  ["choc-transfert-energie", "Un choc qui transfère l'énergie : la petite balle qui s'envole", "energie", "C4", ["energie-mecanique"]],
  ["energie-de-rotation", "L'énergie de rotation : l'anneau ou le disque ?", "energie", "Tle", ["energie-mecanique", "mouvement-circulaire"]],
  ["conservation-energie", "L'énergie se conserve : rien ne se perd", "energie", "1re", ["energie-mecanique"]],
  ["energie-ressort", "L'énergie d'un ressort : les deux jauges", "energie", "1re", ["loi-de-hooke", "conservation-energie"]],
  ["puissance", "La puissance : de l'énergie par seconde", "energie", "C4", ["grandeur-quotient"]],
  ["formes-conversions-energie", "Les formes de l'énergie et leurs conversions : la chaîne d'énergie et son bilan", "energie", "C4", ["puissance", "energie-mecanique"]],
  ["ressources-energie", "Les ressources en énergie : renouvelables ou non, à l'échelle d'une vie", "energie", "C3"],
  //   objet · cycle 3, colonne « fin de sixième » : différencier les ressources (Soleil, vent, eau, bois, pétrole,
  //   charbon, uranium) selon leur caractère renouvelable ; leurs conséquences sur l'environnement. Ajoutée le
  //   15/12/2026 avec son étape (chaud16).
  //   loi · 4e (cycle 4, BO 2020) « Identifier les différentes formes d'énergie », « Identifier un dispositif de
  //   conversion d'énergie dont le fonctionnement s'accompagne d'une émission de dioxyde de carbone », « Établir un
  //   bilan énergétique pour un système simple » ; l'étape chaud14, le 14/12/2026.

  // ---- Les oscillations et les ondes
  ["periode-oscillation", "La période d'une oscillation : le lustre de Pise", "ondes", "C4", ["duree"]],
  ["isochronisme", "Tirer plus loin ne change pas la durée : l'isochronisme", "ondes", "2de", ["periode-oscillation"]],
  ["periode-masse-ressort", "Ce qui fixe la période d'un ressort : la masse et la raideur", "ondes", "1re", ["periode-oscillation", "loi-de-hooke"]],
  ["pendule-longueur", "La période du pendule dépend de sa longueur, pas de sa masse", "ondes", "1re", ["periode-oscillation", "poids-masse"]],
  ["pendule-horloge", "L'horloge qui retarde : le pendule et la pesanteur", "ondes", "1re", ["pendule-longueur"]],
  ["oscillateurs-couples", "Deux oscillateurs qui se parlent : les horloges de Huygens", "ondes", "U2", ["periode-oscillation"]],
  ["onde-propagation", "Une onde : une bosse qui voyage sans emporter la matière", "ondes", "2de", ["periode-oscillation"]],
  ["celerite", "Ce qui fixe la vitesse d'une onde : le milieu", "ondes", "2de", ["onde-propagation"]],
  ["onde-stationnaire", "La corde vibrante et ses modes : la note de la corde", "ondes", "Tle", ["onde-propagation", "harmoniques"]],
  ["son-milieu", "Le son a besoin d'air", "ondes", "C3", ["onde-propagation"]],
  ["signaux-information", "Des signaux pour transmettre une information : sonore, lumineux, électrique", "signal", "C3"],
  //   objet · cycle 3, colonne « fin de sixième » : identifier des signaux de natures différentes, citer des
  //   applications où un signal transmet une information. Ajoutée le 15/12/2026 avec son étape (tambour8).
  ["son-vibration", "Le son est une vibration : le riz qui saute sur le tambour", "ondes", "C4"],
  ["signal-periodique", "Un signal périodique : période et fréquence, le tic-tac", "ondes", "2de", ["periode-oscillation", "duree"]],
  ["mesure-vitesse-du-son", "Mesurer la vitesse du son : 340 mètres par seconde", "ondes", "2de", ["son-milieu", "grandeur-quotient"]],
  ["niveau-sonore-decibels", "Le niveau sonore en décibels : dix fois plus de puissance, dix de plus", "ondes", "2de", ["son-vibration"]],
  ["echo-sonar", "Le son rebondit : l'écho et le sonar", "ondes", "C4", ["son-milieu", "reflexion"]],
  ["domaine-audible", "De 20 à 20 000 hertz : ce que l'oreille entend, infrasons et ultrasons", "ondes", "2de", ["frequence-hauteur"]],
  ["timbre-spectre", "La même note, deux voix : le timbre et le spectre d'un son", "ondes", "2de", ["frequence-hauteur", "signal-periodique"]],
  ["vitesse-du-son", "La vitesse du son, et le calcul de Newton trop court de 16 %", "ondes", "Tle", ["celerite", "thermique-gaz-parfait"]],
  ["interferences", "Deux ondes au même endroit : fort ici, presque nul là", "ondes", "Tle", ["onde-propagation", "amplitude-periode-phase"]],
  ["fentes-de-young", "La lumière fait des franges : les fentes de Young", "ondes", "Tle", ["interferences", "lumiere-droite"]],
  ["diffraction", "La diffraction : la lumière qui déborde", "ondes", "Tle", ["interferences"]],
  ["effet-doppler", "L'effet Doppler : la sirène qui passe", "ondes", "Tle", ["onde-propagation", "amplitude-periode-phase"]],
  ["frequence-hauteur", "Fréquence et hauteur d'un son", "ondes", "2de", ["periode-oscillation"]],
  ["chemin-optique", "La lumière a une phase : modèle ondulatoire, chemin optique", "ondes", "U1", ["fentes-de-young"]],
  ["lames-minces", "La bulle de savon : les lames minces", "ondes", "U2", ["interferences"]],
  ["interferometre", "L'interféromètre de Michelson : le miroir qui mesure tout", "ondes", "U2", ["interferences"]],
  ["reseaux", "Réseaux et spectroscopie : le peigne à lumière", "ondes", "U2", ["diffraction", "spectres-de-raies"]],
  ["polarisation", "La polarisation : les lunettes de soleil", "ondes", "U2", ["ondes-electromagnetiques"]],
  ["laser", "Le laser : cohérence, émission stimulée", "ondes", "U2", ["niveaux-d-energie", "interferences"]],
  ["ondes-gravitationnelles", "Écouter l'espace : les ondes gravitationnelles", "ondes", "U3", ["interferometre", "relativite-generale-apercu"]],

  // ---- La gravitation et l'astronomie
  ["tour-de-la-terre", "Mesurer le tour de la Terre avec l'ombre d'un bâton", "gravitation", "C3", ["angle", "proportionnalite"]],
  ["phases-de-la-lune", "Les phases de la Lune", "gravitation", "C3"],
  ["eclipses", "Les éclipses : l'ombre de la Lune, l'ombre de la Terre", "gravitation", "C4", ["phases-de-la-lune", "lumiere-droite"]],
  //   objet · cycle 4, 5e (outil de Bordeaux, 2020). Ajoutée la nuit du 14/12/2026 avec son étape (ciel13).
  ["saisons", "Les saisons : la Terre penchée", "gravitation", "C3"],
  ["rotation-revolution", "Un jour, un an : la Terre tourne sur elle-même et autour du Soleil", "gravitation", "C3", ["lumiere-droite"]],
  //   loi · cycle 3, colonne « fin de sixième » : associer le jour à la rotation de la Terre autour de l'axe des
  //   pôles, l'année à sa révolution autour du Soleil. Ajoutée le 15/12/2026 avec son étape (ciel14).
  ["systeme-solaire-echelle", "Le système solaire à l'échelle : le petit pois et le ballon", "gravitation", "C3", ["echelle", "ordres-de-grandeur"]],
  ["orbite-chute", "Une orbite est une chute qui rate le sol : le canon sur la montagne", "gravitation", "C4", ["independance-des-mouvements"]],
  ["gravitation-universelle", "La gravitation universelle : la pomme et la Lune", "gravitation", "C4", ["poids-masse"]],
  ["marees", "Les marées", "gravitation", "C4", ["gravitation-universelle"]],
  ["vitesse-lumiere-finie", "La lumière met du temps à venir : les lunes en retard", "gravitation", "C4", ["vitesse-positions"]],
  ["annee-lumiere", "L'année-lumière : une distance, pas une durée", "gravitation", "C4", ["vitesse-de-la-lumiere", "ecriture-scientifique"]],
  //   objet · 4e (cycle 4, BO 2020) « Utiliser l'unité année-lumière comme unité de distance » (Bordeaux 2020, 4e :
  //   « du kilomètre à l'année-lumière ») ; l'étape ciel12, le 14/12/2026.
  ["orbites-ellipses", "Les orbites sont des ellipses", "gravitation", "Tle", ["gravitation-universelle", "coniques"]],
  ["troisieme-loi-kepler", "La troisième loi de Kepler : le carré et le cube", "gravitation", "Tle", ["orbites-ellipses", "regles-puissances"]],
  ["peser-un-astre", "Déduire une masse d'une orbite : peser la Terre", "gravitation", "Tle", ["troisieme-loi-kepler", "mouvement-circulaire"]],
  ["kepler-demontre", "Les lois de Kepler démontrées : forces centrales", "gravitation", "U1", ["troisieme-loi-kepler", "deuxieme-loi-newton"]],

  // ---- Les fluides
  ["pression-de-l-air", "L'air appuie dans tous les sens : le verre retourné", "fluides", "C3"],
  ["pression-ecrase", "La pression de l'air peut écraser : le bidon qui se froisse", "fluides", "C3", ["pression-de-l-air"]],
  ["hemispheres-de-magdebourg", "Les hémisphères de Magdebourg : seize chevaux", "fluides", "C3", ["pression-ecrase"]],
  ["poussee-d-archimede", "La poussée d'Archimède : Eurêka", "fluides", "C3"],
  ["masse-volumique", "La masse volumique : flotte ou coule", "fluides", "C3", ["grandeur-quotient"]],
  ["pression-force-surface", "Pression = force ÷ surface : le clou et la raquette", "fluides", "C4", ["force-vecteur", "grandeur-quotient"]],
  ["barometre", "Le baromètre : la colonne de dix mètres", "fluides", "C4", ["pression-de-l-air"]],
  ["pression-profondeur", "La pression dans un liquide grandit avec la profondeur", "fluides", "1re", ["pression-force-surface", "masse-volumique"]],
  ["transmission-pression", "Un liquide transmet la pression : le fond qui tombe", "fluides", "C4", ["pression-force-surface"]],
  ["loi-de-boyle", "Pression et volume d'un gaz : la seringue bouchée", "fluides", "1re", ["pression-force-surface", "fonction-carre-inverse"]],
  ["pression-altitude", "La pression baisse avec l'altitude", "fluides", "C4", ["pression-de-l-air"]],
  ["effet-venturi", "L'effet Venturi : le souffle qui aspire", "fluides", "Tle", ["pression-force-surface"]],
  ["conservation-du-debit", "Ce qui entre sort : la conservation du débit", "fluides", "Tle", ["grandeur-quotient"]],
  ["bernoulli", "Plus vite, moins de pression : la relation de Bernoulli", "fluides", "Tle", ["effet-venturi", "conservation-energie"]],
  ["viscosite", "Le miel et l'eau : la viscosité", "fluides", "U1", ["frottements"]],
  ["nombre-de-reynolds", "Le nombre qui décide : laminaire ou turbulent", "fluides", "U2", ["viscosite"]],
  ["navier-stokes", "L'équation de Navier-Stokes", "fluides", "U3", ["nombre-de-reynolds", "edp"]],
  ["portance", "Pourquoi l'avion tient : portance et circulation", "fluides", "U3", ["bernoulli", "joukovski"]],

  // ---- La chaleur et la température
  ["temperature", "Repérer une température : tiède, c'est combien ?", "thermique", "C2", ["nombres-negatifs"]],
  ["dilatation", "La dilatation : le rail trop long", "thermique", "C3", ["temperature"]],
  ["paliers-changement-d-etat", "L'eau qui refuse de chauffer : les paliers de changement d'état", "thermique", "C3", ["temperature", "etats-de-la-matiere"]],
  ["equilibre-thermique", "Le mélange : l'équilibre thermique", "thermique", "C3", ["temperature"]],
  ["energie-changement-d-etat", "Fondre coûte de l'énergie : l'énergie de changement d'état", "thermique", "2de", ["paliers-changement-d-etat", "proportionnalite"]],
  ["conduction-convection-rayonnement", "Conduction, convection, rayonnement : la cuillère brûlante", "thermique", "C4", ["equilibre-thermique"]],
  ["effet-de-serre", "L'effet de serre : les gaz qui tiennent chaud", "thermique", "C4", ["conduction-convection-rayonnement"]],
  //   loi · cycle 4 (BO 2020), 3e : « transfert d'énergie par rayonnement, absorption du rayonnement terrestre
  //   par les gaz à effet de serre ». Ajoutée le 14/12/2026 avec son étape (chaud15) ; bilan-radiatif la reprend au lycée.
  ["capacite-thermique", "La capacité thermique : le sable et la mer", "thermique", "1re", ["equilibre-thermique", "proportionnalite"]],
  ["agitation-thermique", "La température est une agitation : les grains qui gigotent", "thermique", "C4", ["etats-de-la-matiere"]],
  ["zero-absolu", "Le froid a un fond : le zéro absolu", "thermique", "C4", ["agitation-thermique"]],
  ["travail-chaleur", "Le travail devient chaleur : le fouet de Joule", "thermique", "1re", ["conservation-energie"]],
  ["thermique-gaz-parfait", "La loi des gaz parfaits : le ballon dans le congélateur", "thermique", "Tle", ["loi-de-boyle", "zero-absolu"]],
  ["premier-principe", "Le premier principe : rien ne se perd", "thermique", "Tle", ["travail-chaleur"]],
  ["irreversibilite", "Ce qui ne revient pas : le second principe", "thermique", "Tle", ["premier-principe"]],
  ["bilan-radiatif", "Le bilan radiatif et l'effet de serre : la couverture de la Terre", "thermique", "Tle", ["conduction-convection-rayonnement"]],
  ["moteur-thermique", "Moteurs thermiques et rendement de Carnot : la machine qui ne peut pas tout", "thermique", "U1", ["irreversibilite"]],
  ["pompe-a-chaleur", "Le frigo et la pompe à chaleur", "thermique", "U1", ["moteur-thermique"]],
  ["diagramme-de-phases", "Changements d'état et diagrammes de phases", "thermique", "U1", ["paliers-changement-d-etat", "premier-principe"]],
  ["entropie-statistique", "Compter les façons : S = k ln W", "thermique", "U1", ["irreversibilite", "denombrement", "logarithme"]],
  ["facteur-de-boltzmann", "Le prix de l'énergie : le facteur de Boltzmann", "thermique", "U1", ["entropie-statistique", "fonction-exponentielle"]],
  ["corps-noir", "La couleur du four : le rayonnement du corps noir", "thermique", "U2", ["bilan-radiatif", "photon"]],
  ["couleur-des-etoiles", "Température et couleur des étoiles", "thermique", "U3", ["corps-noir"]],

  // ---- L'électricité
  ["circuit-ferme", "La boucle : le circuit fermé", "electricite", "C3"],
  ["conducteurs-isolants", "Conducteurs et isolants : ça passe ou ça ne passe pas", "electricite", "C3", ["circuit-ferme"]],
  ["serie-derivation", "Série et dérivation : la guirlande de Noël", "electricite", "C3", ["circuit-ferme"]],
  ["intensite", "L'intensité du courant : le débit", "electricite", "C4", ["circuit-ferme", "grandeur-quotient"]],
  ["tension", "La tension : la hauteur de chute", "electricite", "C4", ["circuit-ferme"]],
  ["loi-d-ohm", "La résistance et la loi d'Ohm : le frein", "electricite", "C4", ["intensite", "tension", "fonction-lineaire"]],
  ["puissance-energie-electrique", "Puissance et énergie électriques : la facture", "electricite", "C4", ["tension", "intensite", "puissance"]],
  ["effet-joule", "L'effet Joule : le fil qui chauffe", "electricite", "C4", ["puissance-energie-electrique", "travail-chaleur"]],
  ["pile-deux-metaux", "Une pile : deux métaux et un acide, le citron", "electricite", "C4", ["circuit-ferme"]],
  ["loi-des-noeuds-mailles", "Ce qui entre ressort, ce qui monte descend : lois des nœuds et des mailles", "electricite", "2de", ["intensite", "tension", "serie-derivation"]],
  ["caracteristique-dipole", "La carte d'identité d'un dipôle : sa caractéristique tension-courant", "electricite", "2de", ["loi-d-ohm", "courbe-d-une-fonction"]],
  ["condensateur", "Le condensateur et sa décharge : le réservoir qui se vide", "electricite", "Tle", ["tension", "decroissance-exponentielle", "equation-y-prime-ay-b"]],
  ["pont-diviseur-capteur", "Le pont diviseur et les capteurs", "electricite", "1re", ["loi-d-ohm"]],
  ["electricite-statique", "L'électricité statique : le ballon et les cheveux", "electricite", "C3"],
  ["champ-electrique", "Le champ électrique : les lignes invisibles", "electricite", "1re", ["electricite-statique", "force-vecteur"]],
  // 19/12/2026 : un talon (talons.js) qui reçoit son étape, charges2, sur l'île des charges (PROCHAINE-TRANCHE.md, P5).
  ["loi-de-coulomb", "La loi de Coulomb : la gravitation des charges électriques", "electricite", "1re", ["electricite-statique", "gravitation-universelle"]],
  ["charge-champ-uniforme", "Une charge dans un champ uniforme : la particule dans le couloir", "electricite", "Tle", ["champ-electrique", "trajectoire-parabolique"]],
  // Trois talons des métiers, sortis le 22/12/2026 : leur étape est sur l'île « Le courant qui tourne » (alternatif2 à alternatif4).
  ["valeur-efficace", "La valeur efficace : les 230 V de la prise ne sont pas la crête", "electricite", "1re", ["signal-periodique", "tension", "effet-joule"]],
  //   loi · bac pro G2 1re, STI2D 1re, BTS élec · le multimètre mesure une efficace, l'oscilloscope montre la crête
  ["puissance-active-reactive", "Puissances active, réactive, apparente, et le facteur de puissance", "electricite", "Tle", ["valeur-efficace", "cosinus-sinus-triangle", "puissance-energie-electrique"]],
  //   loi · bac pro G1 G2 Tle, STI2D Tle, BTS élec et FED · pourquoi la facture compte les kVA
  ["representation-de-fresnel", "Le vecteur de Fresnel : une sinusoïde devient une flèche qui tourne", "electricite", "Tle", ["puissance-active-reactive", "vecteur-deplacement", "cercle-trigonometrique"]],
  //   opération · bac pro G2 maths Tle (groupement A), BTS élec · le pont vers les complexes de STI2D et de prépa
  ["potentiel-electrique", "La hauteur électrique : potentiel, énergie, condensateur", "electricite", "U1", ["champ-electrique", "gradient"]],
  ["theoreme-de-gauss", "La charge et son champ : le théorème de Gauss", "electricite", "U1", ["champ-electrique", "green-stokes"]],

  // ---- Le magnétisme
  ["champ-magnetique", "Le champ magnétique rendu visible : le dessin de la limaille", "magnetisme", "C3"],
  ["deux-poles", "Deux pôles, toujours : l'aimant cassé", "magnetisme", "C3", ["champ-magnetique"]],
  ["boussole", "La Terre est un aimant : la boussole", "magnetisme", "C3", ["deux-poles"]],
  ["electroaimant", "L'électroaimant : le clou qui attrape", "magnetisme", "C3", ["circuit-ferme", "champ-magnetique"]],
  ["oersted", "Un courant dévie une boussole : l'aiguille qui sursaute", "magnetisme", "C4", ["electroaimant", "boussole"]],
  ["moteur-electrique", "Le moteur électrique : ça tourne", "magnetisme", "C4", ["oersted"]],
  ["induction", "L'induction : bouger pour allumer", "magnetisme", "C4", ["oersted"]],
  ["transformateur", "Le transformateur : monter et descendre la tension", "magnetisme", "Tle", ["induction", "tension"]],
  ["ondes-electromagnetiques", "Les ondes électromagnétiques : l'étincelle à distance", "magnetisme", "Tle", ["induction", "onde-propagation"]],
  ["theoreme-d-ampere", "Le courant et sa boucle : le théorème d'Ampère", "magnetisme", "U1", ["champ-magnetique", "integrale-curviligne"]],
  ["force-de-laplace", "Le fil qui saute : la force de Laplace", "magnetisme", "U1", ["moteur-electrique"]],
  ["loi-de-faraday", "L'induction en équation : la loi de Faraday", "magnetisme", "U1", ["induction", "derivees-partielles"]],
  ["equations-de-maxwell", "Les quatre phrases : les équations de Maxwell", "magnetisme", "U2", ["theoreme-de-gauss", "theoreme-d-ampere", "loi-de-faraday"]],
  ["lumiere-sort-des-equations", "La lumière sort des équations : les ondes dans le vide", "magnetisme", "U2", ["equations-de-maxwell", "edp"]],
  ["vecteur-de-poynting", "L'énergie voyage : le vecteur de Poynting", "magnetisme", "U2", ["lumiere-sort-des-equations"]],
  ["rayonnement-dipole", "L'antenne : le rayonnement d'un dipôle", "magnetisme", "U3", ["lumiere-sort-des-equations"]],
  ["diffusion-ciel-bleu", "Pourquoi le ciel est bleu : la diffusion", "magnetisme", "U3", ["rayonnement-dipole"]],

  // ---- L'optique
  ["lumiere-droite", "La lumière va en ligne droite : le théâtre d'ombres", "optique", "C3"],
  ["sources-objets-diffusants", "Voir un objet : source primaire ou objet diffusant", "optique", "C4", ["lumiere-droite"]],
  //   objet · cycle 4, 5e : les conditions de visibilité. Ajoutée avec rayon15.
  ["reflexion", "La réflexion : le billard", "optique", "C3", ["lumiere-droite", "angle"]],
  ["refraction", "La réfraction : la paille cassée", "optique", "C3", ["lumiere-droite"]],
  ["dispersion-spectre", "La dispersion et le spectre : sept couleurs dans le blanc", "optique", "C3", ["refraction"]],
  ["synthese-additive", "Additionner des lumières colorées : rouge plus vert", "optique", "C3"],
  ["lentille-convergente", "La lentille convergente et son foyer : le verre qui rassemble", "optique", "C4", ["refraction"]],
  ["construire-une-image", "Construire une image : l'image à l'envers", "optique", "2de", ["lentille-convergente"]],
  ["oeil-modele-reduit", "L'œil : une lentille, un diaphragme, un écran", "optique", "2de", ["lentille-convergente", "construire-une-image"]],
  ["vitesse-de-la-lumiere", "La vitesse de la lumière : huit minutes de retard", "optique", "C4", ["vitesse-lumiere-finie", "ecriture-scientifique"]],
  ["loi-de-snell-descartes", "La loi de Snell-Descartes : la loi du verre", "optique", "2de", ["refraction", "cosinus-sinus-triangle"]],
  ["reflexion-totale", "La réflexion totale et la fibre optique : le rayon prisonnier", "optique", "2de", ["loi-de-snell-descartes"]],
  ["spectres-de-raies", "Les spectres de raies : le code-barres des étoiles", "optique", "2de", ["dispersion-spectre"]],
  ["lunette-astronomique", "La lunette astronomique", "optique", "Tle", ["construire-une-image"]],

  // ---- La physique moderne
  ["effet-photoelectrique", "L'effet photoélectrique : la couleur qui arrache", "moderne", "Tle", ["dispersion-spectre", "conservation-energie"]],
  ["photon", "Le photon : le grain de lumière", "moderne", "Tle", ["effet-photoelectrique", "frequence-hauteur"]],
  ["niveaux-d-energie", "Les niveaux d'énergie : l'escalier de l'atome", "moderne", "Tle", ["photon", "spectres-de-raies"]],
  ["dualite-onde-particule", "Onde et particule à la fois : un par un", "moderne", "Tle", ["photon", "fentes-de-young"]],
  ["cellule-photovoltaique", "La cellule photovoltaïque : le panneau sur le toit", "moderne", "Tle", ["effet-photoelectrique"]],
  ["vitesse-lumiere-invariante", "La même vitesse pour tout le monde", "moderne", "Tle", ["vitesse-de-la-lumiere", "relativite-du-mouvement"]],
  ["dilatation-du-temps", "L'horloge dans la fusée : la dilatation du temps", "moderne", "Tle", ["vitesse-lumiere-invariante"]],
  ["simultaneite", "En même temps, pour qui ? La relativité de la simultanéité", "moderne", "U2", ["vitesse-lumiere-invariante"]],
  ["contraction-des-longueurs", "La règle qui rétrécit", "moderne", "U2", ["dilatation-du-temps"]],
  ["transformation-de-lorentz", "Changer de point de vue : la transformation de Lorentz", "moderne", "U2", ["dilatation-du-temps", "contraction-des-longueurs"]],
  ["muons", "Les muons : la preuve qui tombe du ciel", "moderne", "U2", ["dilatation-du-temps", "demi-vie"]],
  ["energie-relativiste", "E = mc² : énergie et quantité de mouvement relativistes", "moderne", "U2", ["transformation-de-lorentz", "quantite-de-mouvement"]],
  ["espace-temps", "La carte de l'espace-temps : diagrammes, intervalle", "moderne", "U3", ["transformation-de-lorentz"]],
  ["paradoxe-des-jumeaux", "Les jumeaux : le paradoxe et sa solution", "moderne", "U3", ["espace-temps"]],
  ["relativite-generale-apercu", "L'heure du satellite : le GPS et un aperçu de la relativité générale", "moderne", "U3", ["dilatation-du-temps", "gravitation-universelle"]],
  ["longueur-d-onde-de-broglie", "La longueur d'onde de de Broglie", "moderne", "Tle", ["dualite-onde-particule"]],
  ["fonction-d-onde", "L'onde des chances : fonction d'onde, règle de Born", "moderne", "U2", ["longueur-d-onde-de-broglie", "lois-a-densite", "forme-algebrique"]],
  ["equation-de-schrodinger", "La loi de l'onde : l'équation de Schrödinger", "moderne", "U2", ["fonction-d-onde", "edp"]],
  ["puits-infini", "La particule dans la boîte : le puits infini", "moderne", "U2", ["equation-de-schrodinger", "onde-stationnaire"]],
  ["effet-tunnel", "Passer à travers le mur : l'effet tunnel", "moderne", "U2", ["equation-de-schrodinger"]],
  ["heisenberg", "On ne peut pas tout savoir : les inégalités de Heisenberg", "moderne", "U2", ["fonction-d-onde", "transformee-fourier"]],
  ["oscillateur-quantique", "Le ressort minuscule : l'oscillateur harmonique quantique", "moderne", "U3", ["puits-infini", "periode-masse-ressort"]],
  ["notation-de-dirac", "Les flèches d'état : notation de Dirac, opérateurs, mesure", "moderne", "U3", ["espace-de-hilbert", "fonction-d-onde"]],
  ["spin", "La toupie qui n'a que deux sens : le spin, Stern et Gerlach", "moderne", "U3", ["notation-de-dirac"]],
  ["superposition-intrication", "Le chat : superposition, intrication", "moderne", "U3", ["notation-de-dirac"]],
  ["reseau-cristallin", "L'ordre parfait : réseau cristallin, maille", "moderne", "U2", ["pavages"]],
  ["modele-de-drude", "Les électrons en liberté : le modèle de Drude", "moderne", "U2", ["loi-d-ohm", "reseau-cristallin"]],
  ["loi-de-bragg", "Le cristal sous les rayons : la loi de Bragg", "moderne", "U3", ["reseau-cristallin", "interferences"]],
  ["bandes-d-energie", "Les bandes : isolant, conducteur, semi-conducteur", "moderne", "U3", ["niveaux-d-energie", "reseau-cristallin"]],
  ["dopage-jonction", "Dopage, jonction, diode : la porte à sens unique", "moderne", "U3", ["bandes-d-energie"]],
  ["transistor", "Le robinet à électrons : le transistor", "moderne", "U3", ["dopage-jonction"]],
  ["led-cellule-solaire", "La lumière en courant : cellule solaire, LED", "moderne", "U3", ["dopage-jonction", "cellule-photovoltaique"]],

  // ---- Le signal
  ["filtre-rc", "Le filtre : circuit RC, passe-bas, passe-haut", "signal", "U1", ["condensateur", "fonction-periodique"]],
  ["decibels-bode", "L'échelle des décibels, le diagramme de Bode", "signal", "U1", ["echelle-logarithmique", "filtre-rc"]],
  ["amplificateur", "L'amplificateur linéaire intégré", "signal", "U1", ["filtre-rc"]],
  ["echantillonnage", "Découper sans perdre : échantillonnage, critère de Shannon", "signal", "U1", ["harmoniques", "numeriser"]],
  ["quantification", "Des marches à la place de la pente : la conversion analogique-numérique", "signal", "U1", ["echantillonnage", "binaire"]],
  ["analyse-spectrale", "Le spectre en direct", "signal", "U2", ["transformee-fourier", "echantillonnage"]],
  ["rapport-signal-bruit", "Le signal dans le bruit : moyennage", "signal", "U3", ["analyse-spectrale", "loi-des-grands-nombres"]],
  ["retroaction-stabilite", "La boucle : rétroaction, stabilité", "signal", "U3", ["boucle-de-retroaction", "stabilite-equilibre"]],
  ["pid", "Garder le cap : asservissement, correcteur PID", "signal", "U3", ["retroaction-stabilite"]],
  // ---- La mesure (le domaine créé pour les talons le 11/12/2026 ; ses deux premières notions jouées le 14/12/2026)
  ["variabilite-mesure", "Mesurer dix fois, trouver dix valeurs : moyenne, écart-type, histogramme", "mesure", "2de", ["moyenne", "dispersion"]],
  //   loi · 2de « variabilité d'une mesure, histogramme, moyenne, écart-type » ; talon jusqu'au 14 décembre 2026, son étape : chute12
  ["capteur-etalonnage", "Le capteur et sa courbe d'étalonnage : la résistance qui donne la température", "mesure", "2de", ["caracteristique-dipole", "loi-d-ohm"]],
  //   instrument · 2de « capteurs résistifs, courbe d'étalonnage, microcontrôleur » ; talon jusqu'au 14 décembre 2026, son étape : circuit14
];
