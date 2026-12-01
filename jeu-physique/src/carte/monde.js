/*
  LE MONDE DE LA CARTE
  ====================
  Ce fichier dit ce qu'il y a sur la carte de l'accueil : les îles, leurs sentiers, leurs
  décors, les liens entre les épisodes, et la place de chaque île sur l'écran.

  Une île par ligne d'épisodes. Les noms des îles sont des noms de choses (le ressort,
  l'eau…), comme le demande CARTE.md : le nom des disciplines ne s'y lit pas.

  Pour changer la carte, c'est ici qu'il faut venir :
    - le dessin d'un sentier : la ligne « chemin » d'une île (lettres expliquées dans
      geometrie.js, fonction lireLeChemin) ;
    - un lien entre deux épisodes : la liste LIENS ;
    - la place des îles : les deux DISPOSITIONS, en bas du fichier.

  CHOIX À VALIDER PAR JÉRÔME (22 novembre 2026)
    - les épisodes « suite » (3b, 5b, 6b, 7b) sont de courts embranchements ;
    - les chemins de traverse (« traverses ») ne mènent à aucun épisode : ils font des
      boucles et conduisent aux repères du décor. Rien dans les scénarios ne les impose ;
    - le décor de chaque île.

  L'ÎLE DU LABORATOIRE (26 novembre 2026) est celle du Chimiodex. Elle se dessine comme
  les autres, mais ses étapes ne sont pas des épisodes : voir laboratoire.js.
*/
import { cr, cle, decle, ecran, fabriquerLIle, cadreDeLIle, etatsDeLIle } from "./geometrie.js";
import { LIGNES } from "./episodes.js";
import { sansLesChantiers } from "./chantiers.js";

// Les noms des épisodes d'une ligne, dans l'ordre du sentier.
function episodesDe(ligne) {
  return LIGNES.find((l) => l.cle === ligne).episodes.map((e) => e.id);
}

// ---------------------------------------------------------------------------------------
// 1. Les îles
// ---------------------------------------------------------------------------------------
const DESCRIPTIONS = [
  {
    // LE RESSORT : une île de montagne. Le sentier part du bas et monte vers le sommet
    // enneigé. Une cabane près du départ, une tour à horloge près du pendule.
    cle: "ressort",
    nom: "Le ressort",
    couleur: "#1f9d6b",          // la couleur du cerne des pictogrammes
    couleurDuTexte: "#136f4b",   // la même, assez sombre pour écrire sur du blanc
    episodes: episodesDe("ressort"),
    chemin: "*ddd*ggg*(gg*)ddg*ddg*(dd*)ggd*(gg*)ddg*(dd*)",
    traverses: [
      { depuis: "ep1", pas: "GG" },       // vers la cabane
      { depuis: "ep2", pas: "ddggg" },    // une boucle par l'est, qui rejoint le sentier
      { depuis: "ep7a", pas: "gg" },      // vers le pied de la montagne
    ],
    sol: "herbe",
    graine: 11,
    arbres: ["conifere", "conifere", "arbre"],
    bosquet: 0.4,
    montagne: { centre: cr(1, -25), sommet: 6, rayon: 2 },
    reperes: [
      { dessin: "cabane", ancre: cr(-3, 1), cases: [cr(-3, 1)] },
      { dessin: "horloge", ancre: cr(-2, -12), cases: [cr(-2, -12)] },
    ],
  },
  {
    // LA MESURE : une île de sable. Une pyramide, des colonnes, un obélisque et son ombre.
    cle: "mesure",
    nom: "La mesure",
    couleur: "#c2702a",
    couleurDuTexte: "#964f14",
    episodes: episodesDe("mesure"),
    chemin: "*DDD*GGGG*GDD*DDD*GGD*",
    traverses: [
      { depuis: "m1", pas: "GG" },        // vers le pied de la pyramide
      { depuis: "m2", pas: "DDGGGGG" },   // une boucle par l'est, jusqu'à la quatrième étape
    ],
    sol: "sable",
    graine: 5,
    arbres: ["palmier"],
    collines: 0.12,
    bosquet: 0.3,
    reperes: [
      { dessin: "pyramide", ancre: cr(-3, 5), cases: [cr(-3, 3), cr(-2, 4), cr(-4, 4), cr(-3, 5)] },
      { dessin: "colonnes", ancre: cr(4, 10), cases: [cr(4, 10)] },
      { dessin: "obelisque", ancre: cr(5, 13), cases: [cr(5, 13)] },
    ],
  },
  {
    // LA VAGUE : une côte. Une plage tout autour, un phare au bout, une barque sur le sable.
    cle: "vague",
    nom: "La vague",
    couleur: "#2b78c5",
    couleurDuTexte: "#1e5c9e",
    episodes: episodesDe("vague"),
    chemin: "*GGG*DDD*DGG*GDD*DDG*",
    traverses: [
      { depuis: "v1", pas: "DDGGG" },     // une boucle par l'est, qui rejoint le sentier
      { depuis: "v6", pas: "Dd" },        // vers le phare
    ],
    sol: "herbe",
    graine: 8,
    plage: true,
    arbres: ["arbre", "palmier"],
    bosquet: 0.35,
    reperes: [
      { dessin: "phare", ancre: cr(4, 16), cases: [cr(4, 16)] },
      { dessin: "barque", ancre: cr(-4, 8), cases: [cr(-4, 8)] },
    ],
  },
  {
    // L'EAU : une prairie humide. Un étang et ses nénuphars, des saules, un puits.
    cle: "eau",
    nom: "L'eau",
    couleur: "#0e9aa7",
    couleurDuTexte: "#0a6b74",
    episodes: episodesDe("eau"),
    // Le sentier contourne l'étang par la droite, de C1 à C3, puis descend en zigzag vers C4 ;
    // un chemin de traverse en fait le tour par la gauche, de C1 à C3 (22/11, avec C3 et C4).
    // Un grand tour de l'étang ne tenait pas dans la largeur d'un téléphone.
    chemin: "*DDD*GGG*DGDG*",
    traverses: [
      { depuis: "c1", pas: "GGGDDD" },
    ],
    sol: "prairie",
    graine: 4,
    arbres: ["saule", "roseau"],
    bosquet: 0.45,
    etang: [cr(0, 2), cr(1, 3), cr(-1, 3), cr(0, 4)],
    reperes: [{ dessin: "puits", ancre: cr(3, -1), cases: [cr(3, -1)] }],
  },
  {
    // LE LABORATOIRE : l'île du Chimiodex (26 novembre 2026). Le sentier part du bas et
    // monte en lacets jusqu'à la serre. Dix-huit étapes : une par carte à gagner. Quatre
    // réactions qui ne débloquent aucune autre carte sont de courts embranchements : le
    // décollage, le démontage, le carburant de course et le gros coup. Une fusée près du
    // décollage, une usine près des engrais, une serre derrière la photosynthèse.
    // Le lien entre une étape, sa carte et son défi est dans laboratoire.js.
    cle: "labo",
    nom: "Le laboratoire",
    couleur: "#8e3fb5",
    couleurDuTexte: "#6f2d90",
    episodes: episodesDe("labo"),
    chemin: "*ddd*ggg*ddd*ggd*(gg*)ddg*ddg*(dd*)ggd*ggd*(gg*)ddg*ddg*(dd*)ggd*ddg*ggd*",
    sol: "herbe",
    graine: 17,
    arbres: ["arbre", "rocher"],
    bosquet: 0.3,
    collines: 0.18,
    // Ces repères sont donnés par leurs numéros de case [u, v], sans passer par cr().
    reperes: [
      { dessin: "fusee", ancre: [-8, -6], cases: [[-8, -6]] },
      { dessin: "usine", ancre: [-17, -17], cases: [[-17, -17], [-17, -18]] },
      { dessin: "serre", ancre: [-20, -21], cases: [[-20, -21], [-20, -22]] },
    ],
  },
  {
    // LES PARENTHÈSES : l'île du calcul algébrique. Dix étapes sur le sentier, la onzième
    // (la forme canonique, en prime) sur un embranchement qui part de la huitième. On entre
    // par le portique ; le nid du dragon est tout en haut.
    cle: "parentheses",
    nom: "Les parenthèses",
    couleur: "#d1495b",
    couleurDuTexte: "#a12c3d",
    // Les étapes sont dans l'ordre de la ligne. Arrivé à la huitième, on retient la place,
    // on monte jusqu'à la dixième, puis on revient poser la onzième sur son embranchement.
    episodes: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11"],
    chemin: "*ddd*ggg*ddd*ggg*ddg*ddg*ggd*(ddg*ddg*)gg*",
    traverses: [
      { depuis: "p1", pas: "DG" },        // vers le portique, par où l'on entre
      { depuis: "p10", pas: "gg" },       // vers le nid du dragon
    ],
    sol: "prairie",
    graine: 29,
    arbres: ["arbre", "conifere", "rocher"],
    bosquet: 0.32,
    collines: 0.16,
    reperes: [
      { dessin: "portique", ancre: [2, 2], cases: [[2, 2]] },
      { dessin: "nid", ancre: [-15, -15], cases: [[-15, -15]] },
    ],
  },
  {
    // LE POIDS DE L'AIR : l'île de la pression (1er décembre 2026). Le sentier part de la
    // plage, longe un étang (on y plonge la couronne, on y fait flotter la barque) et monte
    // vers la montagne où l'on porte l'instrument. Une manche à air à l'entrée, un ballon
    // captif près du sommet.
    cle: "air",
    nom: "Le poids de l'air",
    couleur: "#5661d1",
    couleurDuTexte: "#3a43a6",
    episodes: episodesDe("air"),
    chemin: "*ddd*ggg*ddd*ggd*ggd*ggd*ddd*ggg*ddg*ddg*ggd*",
    traverses: [
      { depuis: "air1", pas: "D" },       // vers la manche à air, à l'entrée de l'île
    ],
    sol: "prairie",
    graine: 37,
    plage: true,
    arbres: ["arbre", "conifere", "rocher"],
    bosquet: 0.3,
    collines: 0.14,
    montagne: { centre: cr(1, -39), sommet: 6, rayon: 2 },
    etang: [cr(-1, -11), cr(-2, -12), cr(-1, -13)],
    reperes: [
      { dessin: "manche", ancre: [2, 0], cases: [[2, 0]] },
      { dessin: "ballon", ancre: cr(4, -32), cases: [cr(4, -32)] },
    ],
  },
  // Deux îlots dans la brume : les lignes qui ne sont pas encore codées. Pas d'épisode.
  { cle: "brume1", nom: "", brume: true, episodes: [], chemin: "DDG", sol: "brume", graine: 21, arbres: ["rocher"], bosquet: 0, collines: 0.5 },
  { cle: "brume2", nom: "", brume: true, episodes: [], chemin: "GDD", sol: "brume", graine: 22, arbres: ["rocher"], bosquet: 0, collines: 0.5 },
];

// Les îles, fabriquées une fois pour toutes au chargement du fichier.
export const ILES = DESCRIPTIONS.map(fabriquerLIle);

// Pour retrouver l'île d'un épisode : ILE_DE["ep4"] est l'île du ressort.
export const ILE_DE = {};
for (const ile of ILES) {
  for (const nom of Object.keys(ile.stations)) ILE_DE[nom] = ile;
}

// ---------------------------------------------------------------------------------------
// 2. Les liens entre les épisodes
// ---------------------------------------------------------------------------------------
/*
  Un lien relie deux épisodes de lignes différentes. Il « s'allume » quand les deux sont
  traversés ; la carte montre alors sa phrase, qui peut nommer une notion : le joueur a
  fait les deux trouvailles.

  D'où viennent ces liens :
    - les onze premiers, de CARTE.md (sections 5.1 et 5.2) ; le onzième, 7b – C4, est
      « O7 – C4 » dans CARTE.md : la liaison casse sous le doigt dans le 7b ;
    - les neuf suivants, de LIGNE-ONDES.md (section 8.1) ;
    - les trois suivants, de l'île du laboratoire (maquette du 25 novembre 2026) : le
      décollage avec C2, le CO₂ avec la liaison-ressort, l'électrolyse avec C1 ;
    - trois ponts de l'île des parenthèses, puis deux de l'île « Le poids de l'air »
      (LIGNE-AIR.md).
  N'y figurent que les liens entre deux épisodes déjà codés. Deux liens de LIGNE-ONDES.md
  sont laissés de côté : V5 – M4 (les coniques de la cuve, « à vérifier » dans le document)
  et V6 – O4 (Rømer : l'épisode V6, tel qu'il est codé, n'en parle pas).
*/
export const LIENS = [
  { entre: ["m1", "ep5b"], phrase: "L'énergie conservée est un Pythagore sur un cercle." },
  { entre: ["m2", "ep1"], phrase: "Force et allongement : une droite qui passe par l'origine." },
  { entre: ["m2", "c1"], phrase: "Volume de gaz et durée : deux droites." },
  { entre: ["m3", "ep6a"], phrase: "Les deux triangles semblables du pendule." },
  { entre: ["m4", "ep3a"], phrase: "Un carré caché : la durée au carré suit la masse." },
  { entre: ["m4", "ep6b"], phrase: "Un carré caché : la vitesse au carré suit la hauteur." },
  { entre: ["m5", "ep4"], phrase: "Le cosinus, ombre d'un point sur un cercle." },
  { entre: ["m6", "ep1"], phrase: "Le graphique qui se construit point par point." },
  { entre: ["m6", "ep2"], phrase: "Les courbes superposées, la corde pincée." },
  { entre: ["ep5a", "c2"], phrase: "L'énergie : défaire coûte, refaire rend." },
  { entre: ["ep7b", "c4"], phrase: "La liaison que le doigt étire, jusqu'à la casser." },
  { entre: ["v1", "ep3b"], phrase: "La formule de la période, avec une raideur augmentée." },
  { entre: ["v1", "ep5a"], phrase: "Les deux jauges d'énergie, d'une masse à l'autre." },
  { entre: ["v2", "ep3b"], phrase: "La formule trouvée par les unités." },
  { entre: ["v2", "ep2"], phrase: "La force de la secousse ne change rien à la durée." },
  { entre: ["v3", "ep2"], phrase: "Pincée fort ou doucement, la corde donne la même note." },
  { entre: ["v3", "m6"], phrase: "La corde vibrante, d'où est née la notion de fonction." },
  { entre: ["v3", "ep7a"], phrase: "La résonance, admise dans l'épisode de la liaison-ressort." },
  { entre: ["v5", "ep4"], phrase: "Les flèches tournantes." },
  { entre: ["v6", "m2"], phrase: "Les triangles semblables mesurent une longueur d'onde." },
  { entre: ["x6", "c2"], phrase: "Deux gaz, une étincelle, de l'eau : c'est la flamme qui pousse les fusées." },
  { entre: ["x7", "ep7a"], phrase: "Une liaison est un ressort : celles du CO₂ vibrent aussi sous l'infrarouge." },
  { entre: ["x9", "c1"], phrase: "La pile défait l'eau : deux volumes d'un gaz pour un de l'autre, comme l'écrit le bilan." },
  // Trois ponts entre l'île des parenthèses et les sciences.
  { entre: ["p1", "ep1"], phrase: "La force du ressort s'écrit k(L − L₀) : une parenthèse à ouvrir." },
  { entre: ["p5", "m1"], phrase: "Un grand carré découpé en morceaux : la même figure donne Pythagore et (a + b)²." },
  { entre: ["p11", "m4"], phrase: "La courbe du milieu est une parabole : sa forme canonique dit où est son sommet." },
  // Deux ponts de l'île « Le poids de l'air » (1er décembre 2026).
  { entre: ["air1", "v4"], phrase: "L'air qu'on ne voit pas : il porte le tic-tac de la montre, et il tient la carte sous le verre." },
  { entre: ["air2", "c3"], phrase: "La vapeur redevient de l'eau liquide : de la buée sous la casserole, presque du vide dans le bidon." },
];

/*
  Rend les liens d'un épisode, vus depuis lui.
    nom       : l'épisode ;
    traverses : la liste des épisodes traversés.
  Chaque lien rendu dit : avec quel autre épisode, sa phrase, et s'il est allumé.
*/
export function liensDe(nom, traverses) {
  return LIENS.filter((lien) => lien.entre.includes(nom)).map((lien) => {
    const autre = lien.entre[0] === nom ? lien.entre[1] : lien.entre[0];
    return {
      autre,
      phrase: lien.phrase,
      allume: traverses.includes(nom) && traverses.includes(autre),
    };
  });
}

// Rend l'état de tous les épisodes : nom -> "traverse", "ouvert" ou "envue".
// Une étape en construction (voir chantiers.js) reste « en vue » : il n'y a rien à y jouer.
export function etatsDuJeu(traverses) {
  const etats = {};
  for (const ile of ILES) Object.assign(etats, etatsDeLIle(ile, traverses));
  return sansLesChantiers(etats);
}

// ---------------------------------------------------------------------------------------
// 3. La place des îles sur l'écran
// ---------------------------------------------------------------------------------------
/*
  Deux dispositions des mêmes îles :
    - « portrait » : pour un téléphone tenu droit. L'image est étroite et haute ; on la
      fait défiler de haut en bas.
    - « paysage » : pour un écran large. Les îles sont côte à côte.
  Dans chacune :
    largeur, hauteur : la taille de l'image, en points ;
    places     : le coin haut-gauche du cadre de chaque île ;
    etiquettes : le centre de la banderole qui porte le nom de l'île ;
    chimiodex  : le centre du bouton qui ouvre l'album des cartes, près du laboratoire ;
    cartes     : le centre du bouton qui ouvre les cartes de l'île « Les parenthèses » ;
    nuages     : [x, y, taille] ;      bateaux : [x, y].
*/
export const DISPOSITIONS = {
  portrait: {
    largeur: 384,
    hauteur: 3890,
    places: { brume1: [188, 10], brume2: [4, 60], vague: [48, 220], ressort: [36, 600], eau: [116, 1120], mesure: [24, 1380], labo: [48, 1800], parentheses: [60, 2570], air: [72, 3180] },
    etiquettes: { vague: [86, 566], ressort: [270, 1096], eau: [322, 1354], mesure: [250, 1748], labo: [262, 2472], parentheses: [236, 3112], air: [192, 3858] },
    chimiodex: [94, 2472],
    cartes: [84, 3112],
    nuages: [[70, 36, 1.0], [322, 208, 0.75], [352, 612, 0.7], [50, 1310, 0.8], [330, 1880, 0.8], [338, 3300, 0.75]],
    bateaux: [[366, 582], [40, 1200], [352, 2300], [346, 3700]],
  },
  paysage: {
    largeur: 1920,
    hauteur: 830,
    places: { mesure: [8, 402], ressort: [356, 236], eau: [56, 130], vague: [690, 376], brume1: [800, 66], brume2: [600, 40], labo: [1004, 84], parentheses: [1350, 190], air: [1652, 100] },
    etiquettes: { vague: [884, 746], ressort: [590, 768], eau: [270, 362], mesure: [96, 784], labo: [1150, 772], parentheses: [1482, 740], air: [1772, 786] },
    chimiodex: [1150, 808],
    cartes: [1482, 776],
    nuages: [[330, 100, 1.1], [560, 180, 0.8], [950, 340, 0.8], [1250, 60, 0.8]],
    bateaux: [[340, 780], [672, 292], [970, 774]],
  },
};

/*
  Calcule où tombe chaque chose dans une disposition.
  Rend :
    origines : pour chaque île, la place de sa case (0, 0) sur l'image ;
    cadres   : pour chaque île, [gauche, haut, droite, bas] sur l'image ;
    stations : pour chaque épisode, { x, y } : le centre de son pictogramme ;
    nid      : { x, y } : le centre de la case où est posé le nid du dragon.
*/
export function placerLeMonde(nomDeLaDisposition) {
  const disposition = DISPOSITIONS[nomDeLaDisposition];
  const origines = {};
  const cadres = {};
  const stations = {};
  for (const ile of ILES) {
    const [px, py] = disposition.places[ile.cle];
    const [gauche, haut, droite, bas] = cadreDeLIle(ile);
    origines[ile.cle] = [px - gauche, py - haut];
    cadres[ile.cle] = [px, py, px + droite - gauche, py + bas - haut];
    for (const [nom, [u, v]] of Object.entries(ile.stations)) {
      const [x, y] = ecran(u, v, 1);
      // Le pictogramme est 25 points au-dessus de la case de l'étape.
      stations[nom] = { x: x + origines[ile.cle][0], y: y + origines[ile.cle][1] - 25 };
    }
  }
  // Le nid du dragon : le repère « nid » de l'île qui en a un. Contrairement aux étapes,
  // sa case n'est pas sur le sentier : on lit sa vraie hauteur.
  let nid = null;
  for (const ile of ILES) {
    const repere = (ile.reperes ?? []).find((r) => r.dessin === "nid");
    if (repere === undefined) continue;
    const [u, v] = repere.ancre;
    const [x, y] = ecran(u, v, ile.haut.get(cle(u, v)));
    nid = { x: x + origines[ile.cle][0], y: y + origines[ile.cle][1] };
  }
  return { ...disposition, origines, cadres, stations, nid };
}

// Rend la place, sur l'image, de la case du sentier qui précède une étape : c'est là que
// se tient le pion. Pour la première étape d'une île, le pion se tient sur l'étape.
export function placeDuPion(nom, monde) {
  const ile = ILE_DE[nom];
  const [u, v] = ile.stations[nom];
  const avant = ile.parent.get(cle(u, v));
  const [pu, pv] = avant === null ? [u, v] : decle(avant);
  const [x, y] = ecran(pu, pv, 1);
  return { x: x + monde.origines[ile.cle][0], y: y + monde.origines[ile.cle][1] };
}
