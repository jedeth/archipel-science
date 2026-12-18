/*
  LES OBJETS DES EXPÉRIENCES À LA MAISON
  ======================================
  Le vocabulaire du catalogue du matériel (materiel.js) : chaque objet a une clé stable, un
  nom, et l'endroit de la maison où on le trouve d'habitude. L'endroit sert à faire la liste
  de ce qu'il faut préparer, rangée comme on fait ses courses.

  « magasin » veut dire : pas dans toutes les maisons, à acheter une fois (une pile plate,
  des ampoules de lampe de poche, un thermomètre de cuisine, une boussole).
*/
export const LIEUX = {
  cuisine: "Dans la cuisine",
  bureau: "Sur le bureau : papier, crayons, règle",
  jeux: "Dans la boîte à jeux",
  outils: "Dans le tiroir à outils",
  bain: "Dans la salle de bain",
  placard: "Dans le placard ou l'armoire",
  dehors: "Dehors",
  magasin: "À acheter une fois, si on ne l'a pas",
};

// clé : [nom, lieu]
export const OBJETS = {
  // ---- la cuisine
  "verre": ["des verres", "cuisine"],
  "bol": ["un bol", "cuisine"],
  "saladier": ["un saladier", "cuisine"],
  "film-alimentaire": ["du film alimentaire", "cuisine"],   // tambour1 (14 décembre 2026)
  "casserole": ["une casserole", "cuisine"],
  "cuillere": ["une cuillère", "cuisine"],
  "cuillere-en-bois": ["une cuillère en bois", "cuisine"],
  "congelateur": ["un congélateur", "cuisine"],
  "couvercle-rond": ["un couvercle rond", "cuisine"],
  "bocal": ["un bocal qui se ferme", "cuisine"],
  "bouteille-plastique": ["une petite bouteille en plastique vide, avec son bouchon", "cuisine"],
  "bouteille-un-litre": ["une bouteille de 1 litre", "cuisine"],
  "pots-de-yaourt": ["deux pots de yaourt vides", "cuisine"],
  "glacons": ["des glaçons", "cuisine"],
  "eau-chaude": ["de l'eau chaude du robinet", "cuisine"],
  "eau-tres-chaude": ["de l'eau très chaude", "cuisine"],
  "sel": ["du sel", "cuisine"],
  "sucre-en-morceaux": ["des morceaux de sucre", "cuisine"],
  "huile": ["un peu d'huile", "cuisine"],
  // P4b (18 décembre 2026) : le carnet de bord des collations, l'étiquette d'énergie, la cuillère en argent.
  "biscuits": ["un paquet de biscuits", "cuisine"],
  "papier-d-aluminium": ["du papier d'aluminium", "cuisine"],
  "cuillere-en-argent": ["une cuillère en argent noircie", "placard"],
  "sirop": ["un fond de sirop", "cuisine"],
  "citron": ["un citron", "cuisine"],
  "vinaigre": ["du vinaigre", "cuisine"],
  "bicarbonate": ["du bicarbonate alimentaire", "cuisine"],
  "chou-rouge": ["trois feuilles de chou rouge", "cuisine"],
  "haricots-secs": ["des haricots secs", "cuisine"],
  "gobelets": ["quatre gobelets", "cuisine"],
  "pates-crues": ["des pâtes crues", "cuisine"],
  "spaghettis": ["des spaghettis crus", "cuisine"],
  "riz-ou-lentilles": ["du riz ou des lentilles", "cuisine"],
  "terre": ["un peu de terre", "dehors"],
  "filtre-a-cafe": ["des filtres à café en papier", "cuisine"],
  "passoire": ["une passoire", "cuisine"],
  "balance-de-cuisine": ["la balance de la cuisine", "cuisine"],
  "thermometre-de-cuisine": ["un thermomètre de cuisine (ou de bain)", "magasin"],
  "recette": ["une recette écrite pour 4 personnes", "cuisine"],
  "ticket-de-caisse": ["un ticket de caisse avec un prix au kilo", "cuisine"],
  "brumisateur": ["un brumisateur ou un vaporisateur d'eau", "cuisine"],

  // ---- le bureau
  "feuille": ["des feuilles de papier", "bureau"],
  "feuille-a-carreaux": ["des feuilles à carreaux", "bureau"],
  "feuille-carree": ["une feuille carrée", "bureau"],
  "bande-de-papier": ["une longue bande de papier", "bureau"],
  "enveloppes": ["trois enveloppes", "bureau"],
  "crayon": ["un crayon", "bureau"],
  "feutres": ["des feutres de couleur", "bureau"],
  "craie": ["une craie", "bureau"],
  "regle": ["une règle graduée", "bureau"],
  "rapporteur": ["un rapporteur", "bureau"],   // compas15 (14 décembre 2026, la nuit)
  "equerre": ["une équerre", "bureau"],   // compas16
  "elastique": ["un élastique", "bureau"],   // compas14
  "regle-plate": ["une règle plate", "bureau"],
  "papier-calque": ["du papier calque (ou une feuille très fine)", "bureau"],   // compas8 (14 décembre 2026)
  "compas": ["un compas", "bureau"],
  "ciseaux": ["des ciseaux", "bureau"],
  "ruban-adhesif": ["du ruban adhésif", "bureau"],
  "calculatrice": ["une calculatrice", "bureau"],
  "ordinateur-avec-python": ["un ordinateur ou une calculatrice qui a Python", "bureau"],   // python12 (9 décembre 2026)
  "pate-a-modeler": ["de la pâte à modeler", "jeux"],
  "trombone": ["un trombone", "bureau"],
  "aimants-de-tableau": ["deux aimants de tableau ou de frigo", "bureau"],
  "gros-livre": ["un gros livre", "bureau"],
  "trois-crayons-ronds": ["trois crayons ronds", "bureau"],
  "chaise-a-roulettes": ["une chaise à roulettes", "bureau"],
  "boite": ["une boîte", "bureau"],
  "journal": ["un journal ou une publicité avec un graphique", "bureau"],
  "carte-de-randonnee": ["une carte de randonnée au 1/25 000", "bureau"],
  "loupe": ["une loupe", "magasin"],

  // ---- la boîte à jeux
  "de": ["un dé", "jeux"],
  "deux-des": ["deux dés", "jeux"],
  "jetons": ["des jetons ou des pions", "jeux"],
  "pieces-de-monnaie": ["des pièces de monnaie", "jeux"],
  "boutons": ["dix boutons, neuf d'une couleur et un d'une autre", "jeux"],
  "sac-opaque": ["un sac opaque", "jeux"],
  "balle": ["une balle", "jeux"],
  "bille": ["une bille", "jeux"],
  "balle-de-tennis": ["une balle de tennis", "jeux"],
  "ballon-de-basket": ["un ballon de basket", "jeux"],
  "telephone-qui-filme": ["un téléphone qui filme au ralenti", "jeux"],
  "telephone-barometre": ["un téléphone avec une application baromètre", "jeux"],
  "ballon-de-baudruche": ["un ballon de baudruche", "jeux"],
  "crayons-de-longueurs-differentes": ["cinq crayons de longueurs différentes", "bureau"],
  "petits-objets": ["dix petits objets pareils : cubes, cailloux, crayons", "jeux"],
  "objets-de-la-maison": ["des objets de la maison : cuillère, clé, bouchon, élastique", "cuisine"],
  "objets-a-faire-flotter": ["un bouchon, une pièce, une pomme, une cuillère, un glaçon, une gomme", "cuisine"],

  // ---- le tiroir à outils
  "ficelle": ["de la ficelle", "outils"],
  "corde": ["une corde", "outils"],
  "mousquetons-ou-poulies": ["deux mousquetons ou deux poulies de bricolage", "outils"],
  "sac-de-courses": ["un sac de courses rempli", "cuisine"],
  "pese-personne": ["un pèse-personne", "bain"],
  "ascenseur": ["un ascenseur", "dehors"],
  "fil": ["un fil", "outils"],
  "pile-plate": ["une pile plate de 4,5 V", "magasin"],
  "petite-pile": ["une petite pile", "magasin"],
  "ampoule-de-lampe-de-poche": ["une ampoule de lampe de poche sur son support", "magasin"],
  "deux-ampoules": ["deux ampoules de lampe de poche sur leurs supports", "magasin"],
  "fils-electriques": ["des fils électriques avec pinces", "magasin"],
  "multimetre": ["un multimètre (il mesure les volts, les ampères et les ohms)", "magasin"],
  "clou-galvanise": ["un clou galvanisé (recouvert de zinc)", "outils"],
  "chargeur-de-telephone": ["un chargeur de téléphone", "bureau"],
  "aimant-rond": ["un aimant rond puissant (néodyme)", "magasin"],
  "fil-de-cuivre": ["un fil de cuivre dénudé", "magasin"],
  "lampe-a-manivelle": ["une lampe de poche à manivelle, ou une dynamo de vélo", "magasin"],
  "laine-de-fer": ["un peu de laine de fer (paille de fer)", "outils"],
  "papier-de-couleur": ["une feuille de papier de couleur", "bureau"],
  "clou": ["un clou", "outils"],
  "lampe-de-poche": ["une lampe de poche", "outils"],
  "trois-lampes-de-poche": ["trois lampes de poche", "outils"],
  "boussole": ["une boussole", "magasin"],
  "miroir": ["un petit miroir", "bain"],
  "ventouses": ["deux ventouses", "bain"],
  "seringue": ["une seringue sans aiguille", "magasin"],
  "deux-seringues": ["deux seringues sans aiguille, une petite et une grosse", "magasin"],
  "tuyau-souple": ["un petit tuyau souple qui s'emboîte sur les seringues", "magasin"],
  "bassine": ["une bassine", "bain"],
  "pull-en-laine": ["un pull en laine", "placard"],
  "carreau-de-carrelage": ["un carreau de carrelage, ou une feuille carrée", "bain"],
  "ecran": ["un écran de télévision ou d'ordinateur", "placard"],
  "planche": ["une planche ou une étagère, posée sur un livre", "placard"],
  "tapis-et-table": ["un tapis et une table lisse", "placard"],
  "piece-sombre": ["une pièce qu'on peut rendre sombre", "placard"],
  "jeu-de-societe": ["un jeu de société en cours", "jeux"],
  "jeu-de-cartes": ["un jeu de cartes", "jeux"],   // compas7 (14 décembre 2026)
  "vieux-cd": ["un vieux CD ou DVD", "jeux"],   // tableau6 (14 décembre 2026)
  "cure-dents": ["des cure-dents", "cuisine"],   // carbone1 (14 décembre 2026)
  "dominos": ["des dominos", "jeux"],   // coeur9 (14 décembre 2026)
  "orange": ["une orange", "cuisine"],   // tresor3 (14 décembre 2026)
  // Le son, au lycée (tambour2 à 5 et tambour7, 14 décembre 2026).
  "telephone-qui-analyse-le-son": ["un téléphone avec une application qui analyse le son", "jeux"],
  "telephone-sonometre": ["un téléphone avec une application de sonomètre", "jeux"],
  "aspirateur": ["un aspirateur", "placard"],
  "planchettes": ["deux planchettes de bois", "placard"],
  "metronome": ["un métronome, ou une application de métronome", "jeux"],
  "generateur-de-sons": ["un ordinateur ou un téléphone qui joue un son réglable", "bureau"],
  // La lumière, au lycée (rayon9, 14 décembre 2026).
  "boite-transparente": ["une boîte transparente à bords droits, ou un bocal", "cuisine"],
  // L'île « La maquette » (14 décembre 2026)
  "carton-fin": ["du carton fin, une boîte de céréales vide par exemple", "placard"],
  "colle": ["de la colle", "bureau"],
  "boite-a-chaussures": ["une boîte à chaussures vide", "placard"],
  "bouchon": ["un bouchon", "cuisine"],
  "entonnoir": ["un entonnoir", "cuisine"],
  "rouleau-d-essuie-tout": ["un rouleau d'essuie-tout", "cuisine"],
  "lait": ["un peu de lait", "cuisine"],
  // L'atome, au lycée (tableau8, 14 décembre 2026).
  "eau-minerale": ["une bouteille d'eau minérale, pour son étiquette", "cuisine"],
  // Le chou rouge, au collège (chou3 et chou6, 14 décembre 2026).
  "papier-ph": ["du papier pH (en pharmacie, ou au rayon aquarium d'une animalerie)", "magasin"],
  "oeuf": ["un œuf cru", "cuisine"],

  // ---- dehors
  "soleil": ["un jour de soleil", "dehors"],
  "pont": ["un pont à traverser", "dehors"],
  "voiture-ou-bus": ["un trajet en voiture ou en bus", "dehors"],
  "meteo": ["la météo d'un pays froid", "dehors"],
  "ascenseur-ou-congelateur": ["un ascenseur, un congélateur, une météo d'hiver", "dehors"],
  "cour-carrelee": ["une cour ou une pièce carrelée", "dehors"],
  "quelqu-un": ["quelqu'un pour jouer avec toi", "placard"],
  // La 6e en physique-chimie (tri15 et chou12, 15 décembre 2026).
  "emballages-du-tri": ["des emballages vides du bac de tri : boîte de conserve, canette, papier d'aluminium", "cuisine"],
  "produits-menagers": ["les produits ménagers de la maison, pour lire leurs étiquettes sans les ouvrir", "placard"],
};
