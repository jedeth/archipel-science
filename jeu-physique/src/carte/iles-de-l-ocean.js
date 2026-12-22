/*
  LES ÎLES DE L'OCÉAN POSÉES SUR LA CARTE LE 4 DÉCEMBRE 2026
  ==========================================================
  Vingt-deux îles, dans douze archipels. Ce sont celles de l'océan des notions (src/ocean)
  qui n'avaient pas encore de dessin. Elles arrivent toutes ensemble pour que les cartes
  « dès le primaire » puissent se gagner : chaque île en porte au moins une.
  SIX ÎLES DE PLUS LE 6 DÉCEMBRE 2026, sans aucune carte du primaire (La pente, La grande roue,
  Le grand tableau, La douzaine du chimiste, La rouille et la pile, Les chaînes de carbone) :
  une île peut s'ouvrir au collège, a décidé Jérôme, « ce jeu n'interdit pas des découvertes
  hors niveau ». Toutes leurs étapes sont en construction (voir chantiers.js).
  UNE ÎLE DE PLUS LE 11 DÉCEMBRE 2026, pour la seconde : La boîte noire (les fonctions), toutes
  ses étapes du lycée en construction. Le même jour, douze étapes du lycée s'ajoutent au bout du
  sentier de neuf îles (voir SECONDE.md). LE 12 DÉCEMBRE, la physique-chimie : l'île « Le tambour » (le
  son), et cinq étapes du lycée au bout de quatre îles (chute11, chaud13, circuit12, circuit13, rayon14).
  LE 14 DÉCEMBRE, trois étapes neuves du collège, pour le parcours de 4e, au bout de trois îles
  (tri12, ciel12, chaud14).

  Ce fichier ne contient que des descriptions, lues par monde.js qui fabrique les îles.
  Mêmes champs que les descriptions de monde.js, sauf « episodes » : monde.js l'ajoute,
  d'après les lignes de la carte (src/carte/iles/).

  Trois choses à savoir avant de retoucher une île :
    - « chemin » compte une étoile par étape de l'île, ni plus ni moins ;
    - une île ne doit pas dépasser 384 points de large (la largeur d'un téléphone), et deux
      étapes doivent rester à 40 points au moins l'une de l'autre : les essais de la carte
      (carte.test.js) le vérifient pour chaque région ;
    - la place des repères a été calculée pour qu'aucun ne cache une case du sentier. Si
      on en déplace un, il faut regarder l'île (essais/jouer_carte.py prend les photos).

  La place de ces îles sur l'écran n'est écrite nulle part : monde.js les range tout seul,
  l'une sous l'autre sur un téléphone, côte à côte sur un écran large (voir rangerLaRegion).

  Les couleurs sont celles des archipels de l'océan, un peu assombries pour le cerne des
  pictogrammes ; « couleurDuTexte » est la même, assez sombre pour écrire sur du blanc.
*/

export const ILES_DE_L_OCEAN = [
  {
    // LA BALANCE : un sentier qui penche d'un côté puis de l'autre, comme un fléau qui cherche
    // son équilibre. Un portique en bas, des colonnes en haut.
    cle: "balance",
    region: "inconnue",
    nom: "La balance",
    couleur: "#d1495b",
    couleurDuTexte: "#a12c3d",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*gg*DDDD*",   // balance12 (15 décembre 2026, la 4e) : l'île gagne 24 de haut
    sol: "herbe",
    graine: 101,
    arbres: ["arbre"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "portique", ancre: [3, -2], cases: [[3, -2]] },
      { dessin: "colonnes", ancre: [-11, -11], cases: [[-11, -11]] },
    ],
  },
  {
    // LE ROBOT : une île pavée, au sentier en lignes droites et en demi-tours, comme un
    // programme qu'on suit pas à pas. Une usine et une tour.
    cle: "robot",
    region: "inconnue",
    nom: "Le robot",
    couleur: "#d1495b",
    couleurDuTexte: "#a12c3d",
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*GGD*GGD*GGD*",
    sol: "pave",
    graine: 103,
    arbres: ["arbre", "rocher"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [0, -5], cases: [[0, -5], [0, -6]] },
      { dessin: "tour", ancre: [5, 7], cases: [[5, 7]] },
    ],
  },
  {
    // LES DÉS : deux rangées de cinq étapes, comme deux lancers posés sur la table.
    // Une cabane où l'on joue, un puits. La onzième étape (la seconde, 11 décembre 2026) part
    // de la sixième, au bout de la première rangée : l'île ne devait pas s'élargir. La
    // douzième (le collège, 14 décembre 2026) suit la onzième de deux pas, vers le puits.
    cle: "des",
    region: "hasard",
    nom: "Les dés",
    couleur: "#b03a7f",
    couleurDuTexte: "#862b60",
    chemin: "*Dd*Dd*Dd*Dd*DGDG*(Gg*Gg*Gg*Gg*)DGG*GG*",
    sol: "prairie",
    graine: 107,
    arbres: ["arbre", "saule"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "cabane", ancre: [-3, -3], cases: [[-3, -3]] },
      { dessin: "puits", ancre: [9, 2], cases: [[9, 2]] },
    ],
  },
  {
    // LE SONDAGE : un sentier en grands lacets, qui va d'un village à l'autre poser ses
    // questions. Des colonnes sur la place, une tour.
    cle: "sondage",
    region: "hasard",
    nom: "Le sondage",
    couleur: "#b03a7f",
    couleurDuTexte: "#862b60",
    chemin: "*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*ddd*DDD*",   // sondage11 (15 décembre 2026, la 3e) : l'île ne grandit pas
    sol: "herbe",
    graine: 109,
    arbres: ["arbre", "conifere"],
    bosquet: 0.35,
    collines: 0.12,
    reperes: [
      { dessin: "colonnes", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "tour", ancre: [-12, -15], cases: [[-12, -15]] },
    ],
  },
  {
    // LES ESCALIERS : un sentier en lacets réguliers qui monte, marche après marche, vers une
    // colline. Une pyramide à degrés attend en bas.
    cle: "escaliers",
    region: "courbes",
    nom: "Les escaliers",
    couleur: "#5262cf",
    couleurDuTexte: "#3b47a3",
    chemin: "*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*",
    sol: "herbe",
    graine: 113,
    arbres: ["conifere", "rocher"],
    bosquet: 0.3,
    collines: 0.14,
    montagne: { centre: [-14, -16], sommet: 4, rayon: 1 },
    reperes: [
      { dessin: "pyramide", ancre: [-14, -12], cases: [[-15, -13], [-14, -13], [-15, -12], [-14, -12]] },
    ],
  },
  {
    // LA PENTE : une île sans étape du primaire (6 décembre 2026). Un sentier qui monte en
    // lacets de plus en plus raides, comme une courbe qui se redresse. Une horloge pour le
    // compteur, une tour pour voir la pente.
    cle: "pente",
    region: "courbes",
    nom: "La pente",
    couleur: "#5262cf",
    couleurDuTexte: "#3b47a3",
    chemin: "*ddd*ggg*ddd*ggd*ggd*ggd*ddd*ggg*ddg*ddg*",
    sol: "herbe",
    graine: 201,
    arbres: ["arbre", "conifere"],
    bosquet: 0.25,
    collines: 0.14,
    reperes: [
      { dessin: "horloge", ancre: [3, -3], cases: [[3, -3]] },
      { dessin: "tour", ancre: [-19, -20], cases: [[-19, -20]] },
    ],
  },
  {
    // LA BOULE DE NEIGE : une île blanche. Les lacets raccourcissent en montant vers le sommet,
    // d'où la boule dévale en grossissant. Un igloo en bas.
    cle: "boule",
    region: "courbes",
    nom: "La boule de neige",
    couleur: "#5262cf",
    couleurDuTexte: "#3b47a3",
    chemin: "*dddd*gggg*dddd*ggg*ddd*ggg*dd*gg*dd*",
    sol: "neige",
    graine: 127,
    arbres: ["conifere", "rocher"],
    bosquet: 0.25,
    collines: 0.12,
    montagne: { centre: [-16, -18], sommet: 5, rayon: 1 },
    reperes: [
      { dessin: "igloo", ancre: [0, 3], cases: [[0, 3]] },
    ],
  },
  {
    // LA GRANDE ROUE : une île sans étape du primaire (6 décembre 2026). Le sentier va et
    // vient comme une nacelle qui monte et descend. Une rose des vents pour le cercle, un
    // ballon pour la hauteur.
    cle: "roue",
    region: "courbes",
    nom: "La grande roue",
    couleur: "#5262cf",
    couleurDuTexte: "#3b47a3",
    chemin: "*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*",
    sol: "prairie",
    graine: 203,
    arbres: ["arbre"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "rose", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "ballon", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LA BOÎTE NOIRE : une île de la seconde (11 décembre 2026), sans étape du primaire ni du
    // collège. Le sentier entre et sort en lacets inégaux, comme des nombres qui passent dans la
    // machine. Une usine pour la machine, une tour d'où l'on voit la courbe entière.
    cle: "boite",
    region: "courbes",
    nom: "La boîte noire",
    couleur: "#5262cf",
    couleurDuTexte: "#3b47a3",
    chemin: "*ddd*ggg*dd*gg*ddd*ggg*dd*gg*",
    sol: "prairie",
    graine: 211,
    arbres: ["arbre", "conifere"],
    bosquet: 0.25,
    collines: 0.12,
    reperes: [
      { dessin: "usine", ancre: [2, -2], cases: [[2, -2], [2, -3]] },
      { dessin: "tour", ancre: [-12, -12], cases: [[-12, -12]] },
    ],
  },
  {
    // LA CHUTE : la seule île dont le sentier descend. On part du pied de la tour, tout en
    // haut, et l'on tombe de lacet en lacet. Une horloge compte le temps en bas.
    cle: "chute",
    region: "mouvement",
    nom: "La chute",
    couleur: "#1f9d6b",
    couleurDuTexte: "#136f4b",
    chemin: "*DD*GG*DD*GG*DD*GG*DD*GG*DD*GG*DD*",
    sol: "herbe",
    graine: 131,
    arbres: ["arbre", "rocher"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "tour", ancre: [-3, -3], cases: [[-3, -3]] },
      { dessin: "horloge", ancre: [8, 11], cases: [[8, 11]] },
    ],
  },
  {
    // POUSSER, TIRER : une île à plage. Un moulin que le vent pousse, une barque qu'on tire
    // sur le sable.
    cle: "pousser",
    region: "mouvement",
    nom: "Pousser, tirer",
    couleur: "#1f9d6b",
    couleurDuTexte: "#136f4b",
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*Dd*Dd*",
    sol: "prairie",
    plage: true,
    graine: 137,
    arbres: ["arbre"],
    bosquet: 0.25,
    collines: 0.08,
    reperes: [
      { dessin: "moulin", ancre: [0, -6], cases: [[0, -6], [1, -6], [0, -5], [1, -5]] },
      { dessin: "barque", ancre: [9, 0], cases: [[9, 0]] },
    ],
  },
  {
    // LE CIEL : un long sentier qui monte vers un observatoire, sur la colline. Une fusée
    // attend son départ en bas.
    cle: "ciel",
    region: "mouvement",
    nom: "Le ciel",
    couleur: "#1f9d6b",
    couleurDuTexte: "#136f4b",
    chemin: "*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*DGGG*",   // ciel14 (15 décembre 2026, la 6e) : trouvé par le calcul, l'île ne grandit pas
    sol: "herbe",
    graine: 139,
    arbres: ["conifere"],
    bosquet: 0.3,
    collines: 0.12,
    montagne: { centre: [-17, -19], sommet: 4, rayon: 1 },
    reperes: [
      { dessin: "fusee", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "observatoire", ancre: [-17, -19], cases: [[-17, -19]] },
    ],
  },
  {
    // LE CHAUD ET LE FROID : une île de sable, sous le soleil. Une serre où il fait encore plus
    // chaud, et un grand thermomètre.
    cle: "chaud",
    region: "souffle",
    nom: "Le chaud et le froid",
    couleur: "#4d7f96",
    couleurDuTexte: "#386177",
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*Dd*Dd*Dd*DGDG*Gg*Gg*",   // chaud16 (15 décembre 2026, la 6e) : trouvé par le calcul, l'île ne grandit pas
    sol: "sable",
    graine: 149,
    arbres: ["palmier", "rocher"],
    bosquet: 0.25,
    collines: 0.08,
    reperes: [
      { dessin: "serre", ancre: [0, -5], cases: [[0, -5], [0, -6]] },
      { dessin: "thermometre", ancre: [5, 7], cases: [[5, 7]] },
    ],
  },
  {
    // LE CIRCUIT : le sentier monte, tourne et redescend, comme le courant qui fait le tour
    // d'un circuit. Une usine d'un côté, un phare qui s'allume de l'autre.
    cle: "circuit",
    region: "etincelle",
    nom: "Le circuit",
    couleur: "#a87c00",
    couleurDuTexte: "#7d5c00",
    chemin: "*dgd*dgdg*dgd*dgd*dgd*DGD*DGD*DGD*DGDG*DGD*GDG*GDG*GDG*",
    sol: "pave",
    graine: 151,
    arbres: ["arbre", "rocher"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [3, 0], cases: [[3, 0], [3, -1]] },
      { dessin: "phare", ancre: [7, -3], cases: [[7, -3]] },
    ],
  },
  {
    // L'AIMANT : une île de rochers et de sapins. Une rose des vents montre le nord, un
    // obélisque sert de repère.
    cle: "aimant",
    region: "etincelle",
    nom: "L'aimant",
    couleur: "#a87c00",
    couleurDuTexte: "#7d5c00",
    chemin: "*ddd*ggg*ddd*ggd*ggd*ggd*ddd*ggg*ddg*",   // dix étoiles depuis le 19/12/2026 : deux étapes sont parties sur l'île des charges
    sol: "herbe",
    graine: 157,
    arbres: ["conifere", "rocher"],
    bosquet: 0.3,
    collines: 0.12,
    reperes: [
      { dessin: "rose", ancre: [3, -3], cases: [[3, -3]] },
      // L'obélisque suit le bout du sentier, raccourci le 19/12/2026 (il était en [-19, -20]).
      { dessin: "obelisque", ancre: [-15, -15], cases: [[-15, -15]] },
    ],
  },
  {
    // LES CHARGES (19 décembre 2026, PROCHAINE-TRANCHE.md, P5) : la troisième île de L'Étincelle, l'électrostatique. Une petite
    // île de roche, trois étapes ; une tour comme un générateur d'étincelles.
    cle: "charges",
    region: "etincelle",
    nom: "Les charges",
    couleur: "#a87c00",
    couleurDuTexte: "#7d5c00",
    chemin: "*ddd*ggd*",
    sol: "roche",
    graine: 163,
    arbres: ["rocher", "conifere"],
    bosquet: 0.15,
    collines: 0.1,
    reperes: [],
  },
  {
    // LE COURANT QUI TOURNE (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md) : la première île de l'océan des notions appliquées,
    // seule dans la région du Courant pour l'instant. Une île pavée, comme un atelier ; cinq étapes en zigzag, comme une vague.
    cle: "alternatif",
    region: "courant",
    nom: "Le courant qui tourne",
    couleur: "#b84a17",
    couleurDuTexte: "#8f3a12",
    chemin: "*ddd*ggg*ddd*ggd*",
    sol: "pave",
    graine: 171,
    arbres: ["rocher"],
    bosquet: 0.12,
    collines: 0.08,
    reperes: [],
  },
  {
    // LE RAYON : une île de sable clair. Un phare lance sa lumière au large, un observatoire
    // la recueille.
    cle: "rayon",
    region: "ondes",
    nom: "Le rayon",
    couleur: "#2b78c5",
    couleurDuTexte: "#1e5c9e",
    chemin: "*Dd*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*Dd*Dd*Dd*gdgd*",   // rayon15 (la nuit du 14 décembre 2026) remonte au-dessus de rayon14 : l'île garde sa largeur
    sol: "sable",
    plage: true,
    graine: 163,
    arbres: ["palmier"],
    bosquet: 0.25,
    collines: 0.08,
    reperes: [
      { dessin: "phare", ancre: [1, -7], cases: [[1, -7]] },
      { dessin: "observatoire", ancre: [5, 6], cases: [[5, 6]] },
    ],
  },
  {
    // LE TAMBOUR : une île de la seconde (12 décembre 2026), le son. Une plage, parce que le bruit
    // des vagues est le premier son qu'on écoute. Le sentier monte, tourne et redescend vers la
    // mer, comme un son qui part et dont l'écho revient. Une cabane où l'on répète, une tour qui porte la cloche.
    cle: "tambour",
    region: "ondes",
    nom: "Le tambour",
    couleur: "#2b78c5",
    couleurDuTexte: "#1e5c9e",
    chemin: "*Dd*Dd*DGDG*Gg*Gg*Gg*DDGD*",   // tambour8 (15 décembre 2026, la 6e)
    sol: "sable",
    plage: true,
    graine: 223,
    arbres: ["palmier", "rocher"],
    bosquet: 0.25,
    collines: 0.08,
    reperes: [
      { dessin: "cabane", ancre: [-3, -2], cases: [[-3, -2]] },
      { dessin: "tour", ancre: [6, -4], cases: [[6, -4]] },
    ],
  },
  {
    // LE GRAND TRI : une prairie humide. Une mare à filtrer, un puits, une serre où l'on range
    // ce qu'on a séparé.
    cle: "tri",
    region: "matiere",
    nom: "Le grand tri",
    couleur: "#0e9aa7",
    couleurDuTexte: "#0a6b74",
    chemin: "*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*ddd*DDDD*",   // tri15 (15 décembre 2026, la 6e)
    sol: "prairie",
    graine: 167,
    arbres: ["saule", "roseau"],
    bosquet: 0.3,
    collines: 0.08,
    etang: [[-1, -9], [0, -9], [-1, -8], [0, -8]],
    reperes: [
      { dessin: "puits", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "serre", ancre: [-15, -20], cases: [[-15, -20], [-15, -21]] },
    ],
  },
  {
    // LE GRAND TABLEAU : une île sans étape du primaire (6 décembre 2026). Une île pavée au
    // sentier en créneaux réguliers, comme les lignes et les colonnes d'un tableau. Une usine
    // pour les éléments qu'on fabrique, des colonnes pour les familles.
    cle: "tableau",
    region: "matiere",
    nom: "Le grand tableau",
    couleur: "#0e9aa7",
    couleurDuTexte: "#0a6b74",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*gg*",
    sol: "pave",
    graine: 205,
    arbres: ["arbre", "rocher"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [3, -1], cases: [[3, -1], [3, -2]] },
      { dessin: "colonnes", ancre: [-13, -13], cases: [[-13, -13]] },
    ],
  },
  {
    // LE CŒUR DE L'ATOME : le sentier fait le tour d'un anneau, puis entre au centre : la
    // dernière étape est au cœur. Une tour de guet à l'entrée.
    cle: "coeur",
    region: "matiere",
    nom: "Le cœur de l'atome",
    couleur: "#0e9aa7",
    couleurDuTexte: "#0a6b74",
    chemin: "*dgdg*dd*dd*DD*DD*GG*GG*gg*dd*",
    sol: "roche",
    graine: 173,
    arbres: ["rocher", "conifere"],
    bosquet: 0.2,
    collines: 0.1,
    reperes: [
      { dessin: "tour", ancre: [5, -5], cases: [[5, -5]] },
    ],
  },
  {
    // LA DOUZAINE DU CHIMISTE : une île sans étape du primaire (6 décembre 2026). Une île de
    // sable au sentier en petits lacets, dix pesées. Un puits pour les litres, une cabane
    // pour la balance.
    cle: "douzaine",
    region: "reactions",
    nom: "La douzaine du chimiste",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*",
    sol: "sable",
    graine: 207,
    arbres: ["palmier", "rocher"],
    bosquet: 0.2,
    collines: 0.06,
    reperes: [
      { dessin: "puits", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "cabane", ancre: [-11, -13], cases: [[-11, -13]] },
    ],
  },
  {
    // LE CHOU ROUGE : un potager. Une serre pour les choux, une cabane de jardinier.
    cle: "chou",
    region: "reactions",
    nom: "Le chou rouge",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*gg*DDDD*GDGD*",   // chou12 (15 décembre 2026, la 6e), puis chou13 (la 3e) : l'île ne grandit pas
    sol: "prairie",
    graine: 179,
    arbres: ["arbre", "saule"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "serre", ancre: [3, -1], cases: [[3, -1], [3, -2]] },
      { dessin: "cabane", ancre: [-13, -13], cases: [[-13, -13]] },
    ],
  },
  {
    // LA ROUILLE ET LA PILE : une île sans étape du primaire (6 décembre 2026). Une île de
    // roche, deux rangées de cinq comme les deux lames d'une pile. Un phare qu'elle allume,
    // une barque qui rouille.
    cle: "rouille",
    region: "reactions",
    nom: "La rouille et la pile",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    chemin: "*Dd*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*Gg*",
    sol: "roche",
    graine: 209,
    arbres: ["rocher", "arbre"],
    bosquet: 0.2,
    collines: 0.12,
    reperes: [
      { dessin: "phare", ancre: [-3, -3], cases: [[-3, -3]] },
      { dessin: "barque", ancre: [9, 2], cases: [[9, 2]] },
    ],
  },
  {
    // LES CHAÎNES DE CARBONE : une île sans étape du primaire (6 décembre 2026). Un sentier
    // en zigzag, comme une chaîne de carbones écrite à la main. Un séquoia pour le carbone
    // vivant, une cabane pour le constructeur.
    cle: "carbone",
    region: "reactions",
    nom: "Les chaînes de carbone",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*Dd*Dd*",
    sol: "prairie",
    graine: 211,
    arbres: ["arbre", "saule"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "sequoia", ancre: [0, -6], cases: [[0, -6]] },
      { dessin: "cabane", ancre: [9, 0], cases: [[9, 0]] },
    ],
  },
  {
    // VITE OU JAMAIS : une horloge qui compte, une fusée qui part d'un coup.
    cle: "vite",
    region: "reactions",
    nom: "Vite ou jamais",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    chemin: "*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*ddd*",
    sol: "herbe",
    graine: 181,
    arbres: ["arbre", "rocher"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "horloge", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "fusee", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LA LETTRE EN MORCEAUX : une île à plage. La lettre part de la cabane, prend la barque,
    // et le phare guide son voyage.
    cle: "paquet",
    region: "fil",
    nom: "La lettre en morceaux",
    couleur: "#2f77e0",
    couleurDuTexte: "#1f58ad",
    chemin: "*ddd*ggg*ddd*ggd*ggd*ddd*ggg*ddg*ddg*",
    sol: "herbe",
    plage: true,
    graine: 191,
    arbres: ["arbre", "palmier"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "cabane", ancre: [3, -4], cases: [[3, -4]] },
      { dessin: "barque", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "phare", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LE CADENAS : une île pavée, fermée comme un fort. Une tour garde l'entrée, des colonnes
    // la sortie.
    cle: "cadenas",
    region: "fil",
    nom: "Le cadenas",
    couleur: "#2f77e0",
    couleurDuTexte: "#1f58ad",
    chemin: "*DGDG*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*",
    sol: "pave",
    graine: 193,
    arbres: ["rocher", "conifere"],
    bosquet: 0.2,
    collines: 0.1,
    reperes: [
      { dessin: "tour", ancre: [2, -4], cases: [[2, -4]] },
      { dessin: "colonnes", ancre: [7, 9], cases: [[7, 9]] },
    ],
  },
  {
    // LA MACHINE TOUTE NUE : une île pavée. Une usine, et l'horloge qui donne le rythme.
    cle: "machine",
    region: "machines",
    nom: "La machine toute nue",
    couleur: "#7b6fa3",
    couleurDuTexte: "#5a5080",
    chemin: "*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*ddd*",
    sol: "pave",
    graine: 197,
    arbres: ["rocher", "arbre"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [0, 3], cases: [[0, 3], [0, 2]] },
      { dessin: "horloge", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LA CUISINE DU RESTAURANT : une île sans étape du primaire (6 décembre 2026). Un sentier en
    // allers-retours, comme un service qui n'en finit pas. Une usine pour la machine, une horloge pour la nuit.
    cle: "serveur",
    region: "machines",
    nom: "La cuisine du restaurant",
    couleur: "#7b6fa3",
    couleurDuTexte: "#5a5080",
    chemin: "*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*ddd*",
    sol: "pave",
    graine: 221,
    arbres: ["arbre", "rocher"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [0, 3], cases: [[0, 3], [0, 2]] },
      { dessin: "horloge", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LA VITRINE : première île de la région « Les Applications » (6 décembre 2026), sans étape du
    // primaire. Un sentier qui tourne autour d'une cabane : la boutique, sa vitrine, son arrière-boutique.
    cle: "site",
    region: "applications",
    nom: "La vitrine",
    couleur: "#e76f51",
    couleurDuTexte: "#b5441f",
    chemin: "*ddd*ggg*ddd*ggd*ggd*ddd*ggg*ddg*ddg*",
    sol: "herbe",
    graine: 223,
    arbres: ["arbre", "saule"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "cabane", ancre: [3, -4], cases: [[3, -4]] },
      { dessin: "barque", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "phare", ancre: [-15, -18], cases: [[-15, -18]] },
    ],
  },
  {
    // LE GRAND CLASSEUR : une île sans étape du primaire (6 décembre 2026). Deux rangées de cinq,
    // comme les lignes d'un tableau. Un puits pour les données, une serre pour les faire pousser.
    cle: "donnees",
    region: "applications",
    nom: "Le grand classeur",
    couleur: "#e76f51",
    couleurDuTexte: "#b5441f",
    chemin: "*Dd*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*Gg*",
    sol: "prairie",
    graine: 225,
    arbres: ["arbre"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "puits", ancre: [9, 2], cases: [[9, 2]] },
      { dessin: "cabane", ancre: [-3, -3], cases: [[-3, -3]] },
    ],
  },
  {
    // LE CARNET DE CLIENTS : une île sans étape du primaire (6 décembre 2026). Un sentier en
    // créneaux, comme des fiches rangées. Une tour pour voir venir les clients, des colonnes pour l'accueil.
    cle: "crm",
    region: "applications",
    nom: "Le carnet de clients",
    couleur: "#e76f51",
    couleurDuTexte: "#b5441f",
    chemin: "*DGDG*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*",
    sol: "sable",
    graine: 227,
    arbres: ["palmier", "rocher"],
    bosquet: 0.2,
    collines: 0.06,
    reperes: [
      { dessin: "tour", ancre: [2, -4], cases: [[2, -4]] },
      { dessin: "colonnes", ancre: [7, 9], cases: [[7, 9]] },
    ],
  },
  {
    // LA COLONNE VERTÉBRALE : une île sans étape du primaire (6 décembre 2026). Un sentier droit avec
    // des demi-tours, comme une commande qui passe de service en service. Une usine, une tour.
    cle: "erp",
    region: "applications",
    nom: "La colonne vertébrale",
    couleur: "#e76f51",
    couleurDuTexte: "#b5441f",
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*",
    sol: "pave",
    graine: 229,
    arbres: ["arbre", "rocher"],
    bosquet: 0.2,
    collines: 0.08,
    reperes: [
      { dessin: "usine", ancre: [0, -5], cases: [[0, -5], [0, -6]] },
      { dessin: "tour", ancre: [5, 7], cases: [[5, 7]] },
    ],
  },
  {
    // LE PYTHON : une île touffue, où le sentier ondule comme un serpent. Une mare, un arbre
    // géant, une cabane où l'on écrit ses programmes.
    cle: "python",
    region: "atelier",
    nom: "Le python",
    couleur: "#278f5c",
    couleurDuTexte: "#1b6b44",
    chemin: "*ddd*ggg*ddd*ggd*ggd*ggd*ddd*ggg*ddg*ddg*ggd*",
    sol: "prairie",
    graine: 199,
    arbres: ["palmier", "saule", "arbre"],
    bosquet: 0.45,
    collines: 0.1,
    etang: [[-1, 2], [0, 2], [-1, 3], [0, 3]],
    reperes: [
      { dessin: "sequoia", ancre: [3, -3], cases: [[3, -3]] },
      { dessin: "cabane", ancre: [-17, -19], cases: [[-17, -19]] },
    ],
  },
  {
    // LE PLUS COURT CHEMIN : une île sans étape du primaire (6 décembre 2026). Un sentier qui cherche
    // sa route entre des bosquets. Un séquoia pour se repérer, une cabane au bout du chemin.
    cle: "chemin",
    region: "atelier",
    nom: "Le plus court chemin",
    couleur: "#278f5c",
    couleurDuTexte: "#1b6b44",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*",
    sol: "herbe",
    graine: 231,
    arbres: ["arbre", "conifere"],
    bosquet: 0.35,
    collines: 0.12,
    reperes: [
      { dessin: "sequoia", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "cabane", ancre: [-11, -13], cases: [[-11, -13]] },
    ],
  },
  {
    // LE ROBOT QUI SORT DE L'ÉCRAN : une piste pavée, en zigzag. Un portique marque le départ,
    // une tour l'arrivée.
    cle: "mbot",
    region: "atelier",
    nom: "Le robot qui sort de l'écran",
    couleur: "#278f5c",
    couleurDuTexte: "#1b6b44",
    chemin: "*dd*gg*dd*gg*dd*gg*dd*gg*dd*",
    sol: "pave",
    graine: 211,
    arbres: ["arbre"],
    bosquet: 0.2,
    collines: 0.06,
    reperes: [
      { dessin: "portique", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "tour", ancre: [-11, -13], cases: [[-11, -13]] },
    ],
  },
  {
    // LE PERROQUET SAVANT : une île sans étape du primaire (6 décembre 2026). Onze lacets réguliers,
    // comme les couches d'un réseau. Une fusée pour ce qui décolle, un observatoire pour ce qu'on vérifie.
    cle: "ia",
    region: "atelier",
    nom: "Le perroquet savant",
    couleur: "#278f5c",
    couleurDuTexte: "#1b6b44",
    chemin: "*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*ddd*ggg*",
    sol: "prairie",
    graine: 233,
    arbres: ["palmier", "saule", "arbre"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "fusee", ancre: [0, 3], cases: [[0, 3]] },
      { dessin: "observatoire", ancre: [-17, -19], cases: [[-17, -19]] },
    ],
  },
];
