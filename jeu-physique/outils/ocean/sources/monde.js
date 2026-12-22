// Le monde de la carte en mode test : archipels, places des îles, îles déjà en ligne, ponts et routes.
const r1 = (v) => Math.round(v * 10) / 10;

// Petits outils de dessin pour les figures des cartes (viewBox 320 × 200).
const F = {
  car(x, y, cols, rows, c, cls = "f", jeu = 4) {
    let s = "";
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = typeof cls === "function" ? cls(i, j) : cls;
      s += `<rect class="${k}" x="${x + i * c}" y="${y + j * c}" width="${c - jeu}" height="${c - jeu}" rx="3"/>`;
    }
    return s;
  },
  fl(x1, y1, x2, y2, noir) {
    const a = Math.atan2(y2 - y1, x2 - x1), t = 16, l = 9;
    const bx = x2 - t * Math.cos(a), by = y2 - t * Math.sin(a), px = -Math.sin(a) * l, py = Math.cos(a) * l;
    return `<path class="${noir ? "e" : "a"}" d="M${x1} ${y1}L${r1(bx)} ${r1(by)}"/>` +
      `<path class="${noir ? "n" : "h"}" d="M${x2} ${y2}L${r1(bx + px)} ${r1(by + py)}L${r1(bx - px)} ${r1(by - py)}Z"/>`;
  },
  ronds(pts, r, cls) { return pts.map(([x, y]) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`).join(""); },
  barres(vals, x0, pas, larg, base, cls = "f") {
    return vals.map((v, i) => `<rect class="${cls}" x="${x0 + i * pas}" y="${r1(base - v)}" width="${larg}" height="${r1(v)}"/>`).join("");
  },
  onde(x1, y1, x2, y2, n, amp, couleur) {
    const dx = (x2 - x1) / n, dy = (y2 - y1) / n, L = Math.hypot(dx, dy), nx = -dy / L * amp, ny = dx / L * amp;
    let d = `M${x1} ${y1}`;
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? -1 : 1;
      d += `Q${r1(x1 + (i + .5) * dx + s * nx)} ${r1(y1 + (i + .5) * dy + s * ny)} ${r1(x1 + (i + 1) * dx)} ${r1(y1 + (i + 1) * dy)}`;
    }
    return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="5" stroke-linecap="round"/>`;
  },
};

const ARCHIPELS = {
  nombres:   { nom: "Les Nombres", k: "#e08a1a", boite: [30, 50, 400, 340], champ: "maths" },
  formes:    { nom: "Les Formes", k: "#b8612a", boite: [440, 50, 675, 340], champ: "maths" },
  mouvement: { nom: "Le Mouvement", k: "#1f9d6b", boite: [720, 50, 1210, 190], champ: "physique" },
  souffle:   { nom: "Le Souffle et la Braise", k: "#5a8ea6", boite: [720, 200, 965, 340], champ: "physique" },
  etincelle: { nom: "L'Étincelle", k: "#b98900", boite: [980, 200, 1250, 340], champ: "physique" },   // élargie le 19/12/2026 pour l'île des charges
  inconnue:  { nom: "L'Inconnue", k: "#d1495b", boite: [30, 358, 400, 498], champ: "maths" },
  hasard:    { nom: "Le Hasard", k: "#c2408c", boite: [440, 358, 675, 498], champ: "maths" },
  ondes:     { nom: "Les Ondes et la Lumière", k: "#2b78c5", boite: [720, 358, 1210, 498], champ: "physique" },
  courbes:   { nom: "Les Courbes", k: "#5b6ee1", boite: [30, 516, 580, 656], champ: "maths" },
  matiere:   { nom: "La Matière", k: "#0e9aa7", boite: [600, 516, 1090, 656], champ: "chimie" },
  reactions: { nom: "Les Réactions", k: "#8e3fb5", boite: [600, 674, 1250, 814], champ: "chimie" },
  // L'OCÉAN DES NOTIONS APPLIQUÉES (22 décembre 2026, MER-INTERIEURE-PRO-TECHNO.md, décision de Jérôme : deux océans). Son
  // premier archipel, l'électricité du métier (OCEAN-APPLIQUE-COURANT.md). La mer « appliquee » tient lieu d'océan en
  // attendant le nommage : ses archipels deviendront sans doute ses mers. La boîte est au sud de tout le reste.
  courant:   { nom: "Le Courant", k: "#c8551f", boite: [30, 2000, 520, 2140], champ: "physique", mer: "appliquee" },
};

const POS = {
  parts: [95, 118], zero: [215, 118], recette: [335, 118], briques: [95, 268], geants: [215, 268], racine: [335, 268],
  compas: [500, 118], mesure: [615, 118], plein: [500, 268], tresor: [615, 268], maquette: [557, 193],
  ressort: [785, 118], chute: [905, 118], pousser: [1025, 118], ciel: [1145, 118],
  air: [785, 268], chaud: [905, 268], circuit: [1030, 268], aimant: [1120, 268], charges: [1205, 268],
  parentheses: [95, 426], balance: [215, 426], robot: [335, 426],
  des: [500, 426], sondage: [615, 426],
  vague: [785, 426], rayon: [905, 426], grains: [1025, 426], tambour: [1145, 426],
  escaliers: [85, 584], pente: [195, 584], boule: [305, 584], roue: [415, 584], boite: [525, 584],
  eau: [665, 584], tri: [785, 584], tableau: [905, 584], coeur: [1025, 584],
  alternatif: [95, 2068], fer: [215, 2068], interrupteur: [335, 2068], plombs: [455, 2068],
  labo: [660, 742], douzaine: [768, 742], chou: [876, 742], rouille: [984, 742], carbone: [1092, 742], vite: [1200, 742],
};

// Les six îles déjà en ligne. Elles ne changent pas : elles sont là pour qu'on voie où les nouvelles s'accrochent.
const EXISTANTES = {
  ressort: { nom: "Le ressort", arch: "mouvement", k: "#1f9d6b", sym: "k", deja: true, sous: "Oscillations et énergie",
    idee: "Onze épisodes autour d'un ressort : sa loi, son rythme, son énergie, puis le pendule et la liaison chimique.",
    etapes: ["Le message codé", "Le lustre de Pise", "Le jeu de masses", "Peser un astronaute", "Les lunes de Jupiter", "Les deux jauges", "Le lanceur de billes", "L'horloge qui retarde", "Le clou de Galilée", "La liaison-ressort", "L'hydrogène lourd"] },
  eau: { nom: "L'eau", arch: "matiere", k: "#0e9aa7", sym: "H₂O", deja: true, sous: "La molécule d'eau",
    idee: "Quatre épisodes pour casser l'eau, la refaire, la voir changer d'état, et trouver sa formule.",
    etapes: ["Des bulles dans l'eau", "Deux gaz qui font de l'eau", "La buée sous la casserole", "L'enquête de l'eau"] },
  mesure: { nom: "La mesure", arch: "formes", k: "#c2702a", sym: "a²", deja: true, sous: "Pythagore, Thalès et la suite",
    idee: "Six épisodes de géométrie qui mesure : la diagonale, l'ombre, la preuve, les coniques, les cordes, et l'idée de fonction.",
    etapes: ["Le carré de la diagonale", "L'ombre de la pyramide", "La figure qui prouve", "Le cône coupé", "La table des cordes", "La machine à prévoir"] },
  vague: { nom: "La vague", arch: "ondes", k: "#2b78c5", sym: "λ", deja: true, sous: "Les ondes",
    idee: "Six épisodes, de deux horloges qui s'accordent jusqu'aux franges de la lumière.",
    etapes: ["Deux horloges qui s'accordent", "La file de ressorts", "La note de la corde", "Le son a besoin d'air", "Deux ondes au même endroit", "La lumière fait des franges"] },
  labo: { nom: "Le laboratoire", arch: "reactions", k: "#8e3fb5", sym: "H", deja: true, sous: "Les 18 cartes du Chimiodex",
    idee: "Dix-huit étapes : des molécules à assembler et des réactions à équilibrer, avec les cartes du Chimiodex.",
    etapes: ["Les jumeaux", "La braqueuse", "Le colosse", "Le parrain", "Le coup double", "Le décollage", "Le double pacte", "La gazinière", "Le démontage", "Mission Mars", "Le traître", "Le carburant de course", "Le triple verrou", "L'alliance", "Le gros coup", "Nourrir le monde", "Le carburant liquide", "La légendaire"] },
  parentheses: { nom: "Les parenthèses", arch: "inconnue", k: "#d1495b", sym: "( )", deja: true, sous: "Le calcul littéral",
    idee: "Onze étapes de calcul algébrique : développer, factoriser, reconnaître une identité, jusqu'à la forme canonique.",
    etapes: ["Le champ coupé en deux", "Le moins devant la porte", "Les quatre parcelles", "Le côté partagé", "Le carré qui grandit", "Le carré qui rétrécit", "Le coin découpé", "Les trois empreintes", "Les poupées russes", "Le zéro caché", "Le fond de la vallée"] },
};

// Les ponts : deux îles, et la phrase qui dit pourquoi elles se touchent.
const PONTS = [
  ["parts", "recette", "Une proportion, c'est une fraction cachée dans un tableau."],
  ["parts", "des", "Une probabilité est une fraction : une chance sur six, c'est 1/6."],
  ["parts", "zero", "Les deux vivent sur la même droite graduée : entre les entiers, puis à gauche du zéro."],
  ["parts", "briques", "Simplifier une fraction, c'est chercher Le plus grand carreau."],
  ["parts", "vague", "La note de la corde : la moitié de la corde chante la même note, plus haut. La musique est une affaire de fractions."],
  ["zero", "tresor", "Touché, coulé : pour viser à gauche et en bas, il faut des nombres négatifs."],
  ["zero", "balance", "Faire passer un nombre de l'autre côté de la balance, c'est ajouter son opposé."],
  ["zero", "geants", "Les minuscules s'écrivent avec des exposants passés sous zéro."],
  ["recette", "tresor", "Le nombre caché d'une recette, c'est la pente de la droite."],
  ["recette", "mesure", "L'ombre de la pyramide est un tableau de proportionnalité dressé dans le sable."],
  ["recette", "ressort", "Le message codé : le ressort s'allonge en proportion de ce qu'on y accroche."],
  ["recette", "circuit", "U = R × I : la résistance est encore un nombre caché."],
  ["recette", "douzaine", "Une équation de réaction est une recette pour douze, en beaucoup plus."],
  ["recette", "sondage", "Un pourcentage est une proportion ramenée à cent."],
  ["briques", "geants", "Casser un nombre jusqu'au bout fait apparaître des puissances : 72 = 2³ × 3²."],
  ["briques", "robot", "La passoire est un algorithme vieux de plus de deux mille ans."],
  ["geants", "boule", "Multiplier encore et encore par le même nombre : c'est le premier flocon de la boule de neige."],
  ["geants", "escaliers", "L'échiquier du roi est une suite : chaque case double la précédente."],
  ["geants", "ciel", "Les distances du ciel ne s'écrivent qu'avec des puissances de dix."],
  ["geants", "tableau", "L'atome est un minuscule : un dixième de milliardième de mètre."],
  ["geants", "douzaine", "Le paquet géant est le plus grand nombre de tout l'océan : 6,02 × 10²³."],
  ["geants", "plein", "Le géant ne tient pas debout : carrés et cubes ne grandissent pas au même rythme."],
  ["racine", "mesure", "Le 3-4-5 de la corde à nœuds, c'est déjà Le carré de la diagonale."],
  ["racine", "plein", "De l'aire au côté : la racine défait le carré."],
  ["racine", "balance", "Résoudre x² = 2 demande une racine, et donne deux solutions."],
  ["racine", "parentheses", "Le coin découpé, (a + b)(a − b), fait disparaître les racines d'un dénominateur."],
  ["racine", "tresor", "La distance entre deux points de la carte est une racine carrée."],
  ["parentheses", "balance", "Le zéro caché est déjà une équation : un produit nul, deux solutions."],
  ["parentheses", "plein", "Le champ coupé en deux est un calcul d'aire."],
  ["parentheses", "pente", "Le fond de la vallée, c'est l'endroit où la pente s'annule."],
  ["balance", "tresor", "Deux droites se croisent là où les deux équations sont vraies ensemble."],
  ["balance", "rouille", "Équilibrer une réaction, c'est tenir une balance à atomes et à charges."],
  ["balance", "circuit", "Chercher une résistance inconnue, c'est résoudre une équation."],
  ["robot", "des", "Mille lancers à la main, c'est long. Le robot en fait un million."],
  ["robot", "escaliers", "La recette du suivant est une boucle : répéter, répéter, répéter."],
  ["robot", "compas", "Démontrer, c'est enchaîner des « si… alors… » sans laisser de trou."],
  ["robot", "circuit", "Zéro et un : un interrupteur ouvert ou fermé est le premier bit."],
  ["compas", "mesure", "La photocopieuse agrandit les triangles : c'est le secret de L'ombre de la pyramide."],
  ["compas", "roue", "Tout angle se lit sur un cercle : la grande roue en fait un manège."],
  ["compas", "rayon", "Le billard de la lumière obéit à la symétrie du pliage."],
  ["compas", "tresor", "Glisser une figure, c'est lui appliquer un vecteur."],
  ["plein", "air", "Eurêka : la poussée dépend du volume, pas du poids."],
  ["plein", "tri", "Le verre à étages : une masse divisée par un volume."],
  ["plein", "pente", "La pizza en bandes annonce Les bandes sous la courbe."],
  ["plein", "mesure", "Le cône coupé : un solide de l'île, tranché de travers par une lampe."],
  ["tresor", "pente", "La pente du toit devient la pente d'une courbe."],
  ["tresor", "pousser", "Les flèches des forces sont des vecteurs : on les met bout à bout."],
  ["tresor", "chute", "Une vitesse est une flèche : une direction, un sens, une longueur."],
  ["tresor", "roue", "Les coordonnées de la nacelle sont le cosinus et le sinus."],
  ["des", "sondage", "Mille personnes pour un pays : un sondage est un lancer de dés bien organisé."],
  ["des", "coeur", "Mille dés : chaque noyau joue sa désintégration au hasard."],
  ["des", "chaud", "Les grains qui gigotent vont au hasard, et c'est ce hasard qui fait la température."],
  ["pente", "mesure", "La machine à prévoir fabrique une fonction. La pente dit comment elle change."],
  ["escaliers", "boule", "Toujours le même zoom, mais sans les marches : la suite devient une courbe."],
  ["escaliers", "pente", "La tortue imbattable s'approche sans fin d'une limite : c'est l'idée derrière la dérivée."],
  ["pente", "chute", "Le compteur de vitesse : la vitesse est la dérivée de la position."],
  ["pente", "pousser", "Le travail d'une force est une aire sous une courbe."],
  ["pente", "boule", "La courbe qui est sa propre pente : l'exponentielle est sa propre dérivée."],
  ["pente", "roue", "La pente de la vague est une autre vague, décalée d'un quart de tour."],
  ["pente", "vite", "Le chrono de la réaction : une vitesse de réaction est une dérivée."],
  ["boule", "coeur", "La moitié, toujours la moitié : la demi-vie est une exponentielle qui descend."],
  ["boule", "chou", "Le pH compte les zéros : c'est un logarithme."],
  ["boule", "vite", "La moitié du chemin suit la même courbe que La tasse qui refroidit."],
  ["boule", "circuit", "Le réservoir qui se vide suit lui aussi la courbe de La tasse qui refroidit."],
  ["boule", "vague", "La note de la corde : monter d'une octave, c'est doubler. L'oreille compte en logarithmes."],
  ["roue", "ressort", "Les lunes de Jupiter : un cercle vu de côté devient un va-et-vient."],
  ["roue", "vague", "La note de la corde est une vague qui revient : un sinus."],
  ["roue", "mesure", "La table des cordes est l'ancêtre de la table des sinus."],
  ["roue", "circuit", "Le courant de la prise est une grande roue qui fait cinquante tours par seconde."],
  ["ressort", "chute", "L'horloge qui retarde mesure g, le nombre de toutes les chutes."],
  ["ressort", "pousser", "Peser un astronaute : la masse, c'est ce qui résiste quand on pousse."],
  ["ressort", "ciel", "Les lunes en retard sont Les lunes de Jupiter : elles ont aussi servi à chronométrer la lumière."],
  ["chute", "pousser", "Tomber de plus en plus vite : c'est l'effet d'une force qui ne lâche pas."],
  ["chute", "ciel", "Le canon sur la montagne : une chute qui rate le sol."],
  ["chute", "air", "Le marteau et la plume : sans air, plus de frein."],
  ["pousser", "chaud", "Le fouet qui chauffe l'eau : le travail devient chaleur."],
  ["pousser", "air", "Le clou et la raquette : une pression est une force étalée."],
  ["pousser", "aimant", "Ça tourne : un fil parcouru par un courant, dans un champ, subit une force."],
  ["pousser", "circuit", "La facture compte des joules : la même énergie que celle des poulies."],
  ["pousser", "vite", "Le col à franchir : une réaction a besoin d'élan, comme une bille devant une bosse."],
  ["ciel", "mesure", "L'ombre du bâton mesure la Terre comme L'ombre de la pyramide. La table des cordes visait déjà la Lune."],
  ["ciel", "rayon", "Huit minutes de retard : regarder loin, c'est regarder le passé."],
  ["ciel", "coeur", "Poussières d'étoiles : les atomes sont nés dans les étoiles."],
  ["air", "eau", "La buée sous la casserole : la vapeur redevient eau, et le bidon se froisse."],
  ["air", "chaud", "La seringue bouchée et Le ballon dans le congélateur : deux moitiés de la même loi des gaz."],
  ["air", "tri", "Flotte ou coule se décide au Verre à étages."],
  ["air", "vague", "Le son a besoin d'air : sans air, pas de pression, pas de son."],
  ["chaud", "eau", "La buée sous la casserole : l'eau qui refuse de chauffer est en train de changer d'état."],
  ["chaud", "tri", "Solide, liquide, gaz : c'est l'agitation des grains qui décide."],
  ["chaud", "circuit", "Le fil qui chauffe : l'électricité devient chaleur."],
  ["chaud", "vite", "Chaud ou froid dans la main : une réaction prend ou rend de la chaleur."],
  ["chaud", "rayon", "La couverture de la Terre : la chaleur voyage aussi en lumière."],
  ["circuit", "aimant", "L'aiguille qui sursaute : un courant est aussi un aimant."],
  ["circuit", "rouille", "Le citron : une pile est une réaction qu'on force à passer par un fil."],
  ["circuit", "eau", "Des bulles dans l'eau : le courant casse l'eau en deux gaz."],
  ["circuit", "grains", "Le panneau sur le toit : des grains de lumière poussent le courant."],
  ["aimant", "rayon", "L'étincelle à distance : la lumière est une onde électrique et magnétique."],
  ["aimant", "vague", "Les ondes radio sont des vagues sans eau et sans air."],
  ["aimant", "tableau", "Qui tire le plus fort ? Ce sont des charges qui s'attirent."],
  ["rayon", "vague", "La lumière fait des franges : le rayon est aussi une vague."],
  ["rayon", "grains", "Le code-barres des étoiles s'explique par L'escalier de l'atome."],
  ["rayon", "tableau", "La flamme qui signe : chaque élément a ses couleurs."],
  ["grains", "ressort", "La liaison-ressort absorbe des grains d'infrarouge."],
  ["grains", "vague", "Un par un : des grains qui, à la longue, dessinent des franges."],
  ["grains", "coeur", "La masse qui manque : E = mc² vient de la même révolution."],
  ["tri", "eau", "L'enquête de l'eau : reconnaître une espèce, c'est déjà trier."],
  ["tri", "douzaine", "Sirop léger, sirop corsé : la concentration, avant de compter par paquets."],
  ["tri", "carbone", "Faire bouillir pour trier, en grand : c'est la colonne des raffineries."],
  ["tableau", "labo", "Les 18 cartes du laboratoire sont des habitants du tableau."],
  ["tableau", "ressort", "L'hydrogène lourd est un faux jumeau."],
  ["tableau", "coeur", "Les faux jumeaux ont le même numéro, pas le même noyau."],
  ["tableau", "eau", "Deux gaz qui font de l'eau : deux cases du tableau, une molécule."],
  ["labo", "douzaine", "Le laboratoire compte les atomes un par un. La douzaine les compte par paquets."],
  ["labo", "carbone", "Le carbone du laboratoire a quatre gants. Ici, il s'en sert pour faire des chaînes."],
  ["labo", "rouille", "La gazinière brûle du gaz : une combustion est un vol d'électrons par l'oxygène."],
  ["douzaine", "chou", "La goutte de trop : on dose un acide en comptant les paquets."],
  ["douzaine", "vite", "Le carnet de bord suit la réaction. Le chrono dit à quelle vitesse."],
  ["chou", "rouille", "L'acide qui ronge : l'attaque d'un métal est un vol d'électrons."],
  ["chou", "vite", "Le vinaigre résiste : un acide faible est un match nul."],
  ["rouille", "vite", "Forcer la main : l'électrolyse fait reculer une réaction."],
  ["rouille", "eau", "Des bulles dans l'eau : une pile à l'envers."],
  ["carbone", "vite", "L'odeur de banane est lente à venir : il lui faut un coup de pouce."],
  ["carbone", "ressort", "La liaison-ressort : chaque liaison vibre à son rythme, et c'est ainsi qu'on reconnaît une molécule."],
];

// Les routes : une seule idée suivie d'île en île, à travers les disciplines.
const ROUTES = [
  { id: "carre", nom: "La route du carré", k: "#d1495b", idee: "Un carré, son aire, son côté : la même figure revient sept fois.",
    pas: [["plein", "L'aire d'un carré : côté fois côté."], ["racine", "Le chemin à l'envers : de l'aire au côté."], ["mesure", "Le carré de la diagonale : trois carrés sur un triangle."],
      ["parentheses", "Le carré qui grandit : (a + b)² se lit sur un dessin."], ["balance", "x² = 9 : deux solutions, une ou zéro."], ["tresor", "Distance sur la carte, équation du cercle."], ["roue", "Toujours un : cos² + sin² = 1."]] },
  { id: "recette", nom: "La route de la recette", k: "#e08a1a", idee: "Deux grandeurs qui avancent ensemble, liées par un nombre caché.",
    pas: [["parts", "Une fraction pour comparer deux quantités."], ["recette", "Le nombre caché entre deux lignes d'un tableau."], ["mesure", "L'ombre de la pyramide : le rapport des ombres."],
      ["tresor", "La pente du toit : le nombre caché devient un dessin."], ["ressort", "Le message codé : allongement et force."], ["circuit", "Le frein : tension et courant."], ["douzaine", "La recette exacte : les proportions d'une réaction."]] },
  { id: "neige", nom: "La route de la boule de neige", k: "#5b6ee1", idee: "Multiplier sans cesse par le même nombre : ça explose, ou ça s'éteint.",
    pas: [["geants", "L'échiquier du roi : doubler 63 fois."], ["escaliers", "Toujours le même zoom : la suite géométrique."], ["boule", "L'exponentielle et son remède, le logarithme."],
      ["coeur", "Mille dés : la demi-vie."], ["circuit", "Le réservoir qui se vide."], ["vite", "La moitié du chemin d'une réaction."], ["chou", "Dix fois plus à chaque marche : le pH."]] },
  { id: "energie", nom: "La route de l'énergie", k: "#1f9d6b", idee: "Une monnaie qui change de poche sans jamais se perdre.",
    pas: [["ressort", "Les deux jauges : le mouvement qui disparaît d'un côté reparaît de l'autre."], ["chute", "La hauteur devient vitesse."], ["pousser", "La corde et les poulies : le travail d'une force."],
      ["chaud", "Le fouet qui chauffe l'eau : le travail devient chaleur."], ["circuit", "La facture : l'énergie se compte et se paie."], ["vite", "Chaud ou froid dans la main : l'énergie cachée dans les liaisons."], ["coeur", "La masse qui manque : E = mc²."]] },
  { id: "grains", nom: "La route des grains", k: "#0e9aa7", idee: "Tout est fait de grains. On les devine, on les trie, on les range, on les compte.",
    pas: [["eau", "L'enquête de l'eau : personne ne voit un atome, et pourtant."], ["tri", "Solide, liquide, gaz : trois façons de ranger les mêmes grains."], ["air", "La pression : des grains qui cognent."],
      ["chaud", "La température : des grains qui gigotent."], ["tableau", "Une centaine de sortes de grains, rangées."], ["labo", "Les grains s'accrochent et se décrochent."], ["douzaine", "On les compte par paquets."], ["coeur", "Et dans le grain, un noyau."]] },
  { id: "lumiere", nom: "La route de la lumière", k: "#b98900", idee: "Une vague, un rayon, un messager des étoiles, un grain : quatre portraits de la même chose.",
    pas: [["vague", "La lumière fait des franges : c'est une onde."], ["rayon", "Elle va droit, rebondit, se casse, s'étale en couleurs."], ["ciel", "Les lunes en retard : elle met du temps à venir."],
      ["aimant", "L'étincelle à distance : elle est électrique et magnétique."], ["tableau", "La flamme qui signe : chaque atome a ses couleurs."], ["grains", "Et pour finir, elle arrive par grains."]] },
  { id: "pente", nom: "La route de la pente", k: "#8e3fb5", idee: "À quelle vitesse ça change ? La question qui mène de la recette aux planètes.",
    pas: [["recette", "Le lièvre et le chronomètre : une vitesse moyenne."], ["tresor", "La pente du toit."], ["pente", "Le zoom qui redresse : la vitesse à un instant."],
      ["chute", "De plus en plus vite : la vitesse change, elle aussi."], ["pousser", "Une force, c'est ce qui fait changer la vitesse."], ["ciel", "La pomme et la Lune : la même loi fait tourner les planètes."]] },
  { id: "hasard", nom: "La route du hasard", k: "#c2408c", idee: "On ne sait rien d'un seul. On sait presque tout de mille.",
    pas: [["parts", "Une chance sur six est une fraction."], ["des", "Mille lancers : les fréquences se calment."], ["sondage", "Mille personnes pour un pays."],
      ["robot", "Simuler un million de lancers en une seconde."], ["coeur", "Mille dés : la radioactivité joue aux dés."], ["chaud", "La température : le hasard de milliards de grains."]] },
];
