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
    - un lien entre deux épisodes : la liste LIENS (écrits à la main, les premières îles), et
      depuis le 12 décembre 2026 LIENS_DEDUITS (les îles de l'océan, déduits de la carte des
      notions : liens-de-l-ocean.js) ; TOUS_LES_LIENS les réunit ;
    - la place des îles : les DISPOSITIONS, en bas du fichier.

  LA CARTE A PLUSIEURS RÉGIONS (2 décembre 2026). Toutes les îles ne tiennent plus sur une
  seule image : la carte se range en régions, et l'écran n'en montre qu'une à la fois.
  « Les premières îles » sont celles d'avant ; « Les Nombres » est le premier archipel de
  l'océan (voir src/ocean) à être dessiné en entier. Une île dit sa région par le champ
  « region » ; sans ce champ, elle est dans la première. La liste REGIONS donne l'ordre
  des onglets de l'écran. Pour ajouter un archipel : ses îles ici, une ligne dans REGIONS,
  deux dispositions en bas du fichier.
  « Les Formes » a suivi le même jour, avec trois îles. La quatrième île de cet archipel,
  « La mesure », était déjà sur la carte : elle reste avec les premières îles.

  DOUZE RÉGIONS DE PLUS (4 décembre 2026). Les vingt-deux îles de l'océan qui n'avaient
  pas de dessin sont arrivées ensemble (iles-de-l-ocean.js), rangées par archipel. Une
  région nouvelle ne porte que les îles nouvelles de son archipel : « Le Mouvement » montre
  la chute, pousser et le ciel, mais « Le ressort », du même archipel, reste avec les
  premières îles, là où les enfants l'ont toujours trouvé. Ces régions n'ont pas de
  disposition écrite à la main : rangerLaRegion(), en bas du fichier, les calcule.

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
import { ILES_DE_L_OCEAN } from "./iles-de-l-ocean.js";
import { deduireLesLiens } from "./liens-de-l-ocean.js";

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
    // plage, longe un étang (on y plonge un caillou pendu à un peson, on y fait flotter un tronc) et monte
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
  // ---- L'ARCHIPEL « LES NOMBRES » (2 décembre 2026) ------------------------------------
  // Six îles, une par ligne de lignes-des-nombres.js. Elles ont la couleur de leur
  // archipel dans l'océan, un orangé, et chacune sa silhouette : on doit les reconnaître
  // de loin, sans lire leur nom. Leurs étapes sont toutes « en construction ».
  {
    // LES PARTS DU GÂTEAU : une île ronde. Le sentier fait le tour d'un gâteau posé au
    // milieu, et un chemin de traverse referme l'anneau : huit étapes, huit parts.
    cle: "parts",
    region: "nombres",
    nom: "Les parts du gâteau",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("parts"),
    chemin: "*dd*dd*DD*DD*GG*GG*gg*GG*DGD*",
    traverses: [
      { depuis: "parts8", pas: "gg" },    // la dernière part rejoint la première
    ],
    sol: "herbe",
    graine: 41,
    arbres: ["arbre"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [{ dessin: "gateau", ancre: [2, -2], cases: [[1, -3], [2, -3], [3, -3], [1, -2], [2, -2], [3, -2], [1, -1], [2, -1], [3, -1]] }],
  },
  {
    // SOUS ZÉRO : une île de glace, toute en longueur. Le sentier descend tout droit,
    // comme la graduation d'un thermomètre. Un igloo, un grand thermomètre, un trou d'eau.
    cle: "zero",
    region: "nombres",
    nom: "Sous zéro",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("zero"),
    chemin: "*DGDG*DGDG*DGDG*DGDG*DGDG*DGDG*DGDG*DGDG*",
    sol: "banquise",
    graine: 43,
    arbres: ["conifere", "rocher"],
    bosquet: 0.16,
    collines: 0.14,
    etang: [[9, 6], [10, 7]],
    nenuphars: false,                     // de l'eau glacée : rien n'y pousse
    reperes: [
      { dessin: "igloo", ancre: [4, 1], cases: [[4, 1]] },
      { dessin: "thermometre", ancre: [7, 9], cases: [[7, 9]] },
    ],
  },
  {
    // LA MÊME RECETTE : une prairie. Le sentier dessine un grand S entre le moulin, qui donne
    // la farine, et la cabane où l'on cuisine.
    cle: "recette",
    region: "nombres",
    nom: "La même recette",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("recette"),
    chemin: "*ddd*ddd*ggg*ggg*ddd*ddd*ggg*ggg*",
    sol: "prairie",
    graine: 47,
    arbres: ["arbre", "saule"],
    bosquet: 0.3,
    collines: 0.12,
    reperes: [
      { dessin: "moulin", ancre: [-2, -3], cases: [[-2, -3], [-1, -3], [-2, -2], [-1, -2]] },
      { dessin: "cabane", ancre: [-4, -9], cases: [[-4, -9]] },
    ],
  },
  {
    // LES BRIQUES : une île pavée. Le sentier monte en escalier, une marche par étape,
    // jusqu'à une tour de briques. En bas, deux phares : ceux de la septième étape.
    cle: "briques",
    region: "nombres",
    nom: "Les briques",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("briques"),
    chemin: "*dd*gg*dd*gg*dd*gg*dd*Ggg*",
    traverses: [
      { depuis: "briques8", pas: "g" },   // vers le pied de la tour
    ],
    sol: "pave",
    graine: 53,
    arbres: ["arbre", "rocher"],
    bosquet: 0.22,
    collines: 0.16,
    reperes: [
      { dessin: "tour", ancre: [-8, -8], cases: [[-8, -8]] },
      { dessin: "phare", ancre: [2, -1], cases: [[2, -1]] },
      { dessin: "phare", ancre: [-1, 2], cases: [[-1, 2]] },
    ],
  },
  {
    // GÉANTS ET MINUSCULES : les lacets du sentier raccourcissent à chaque virage, du
    // très grand au très petit. Un arbre géant en bas, un observatoire sur la colline.
    // La neuvième étape (14 décembre 2026, du nano au giga) prolonge le dernier lacet de
    // deux pas : elle attend au pied de la colline, sous l'observatoire.
    cle: "geants",
    region: "nombres",
    nom: "Géants et minuscules",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("geants"),
    chemin: "*dddd*gggg*ddd*ggg*dd*gg*ddg*gg*dd*Dd*",
    sol: "herbe",
    graine: 59,
    arbres: ["conifere", "arbre", "rocher"],
    bosquet: 0.3,
    collines: 0.14,
    montagne: { centre: [-12, -13], sommet: 4, rayon: 1 },
    reperes: [
      { dessin: "sequoia", ancre: [-1, 1], cases: [[-1, 1]] },
      { dessin: "observatoire", ancre: [-12, -13], cases: [[-12, -13]] },
    ],
  },
  {
    // LE CÔTÉ DU CARRÉ : une île de sable. Le sentier s'enroule en spirale carrée et finit au
    // centre. Un bassin carré, dont on cherche le côté, et une corde tendue en triangle.
    // La neuvième étape (la seconde, 11 décembre 2026) part de la sixième, hors de la spirale :
    // il n'y avait plus de place au centre.
    cle: "racine",
    region: "nombres",
    nom: "Le côté du carré",
    couleur: "#c8740c",
    couleurDuTexte: "#96560a",
    episodes: episodesDe("racine"),
    chemin: "*dd*DD*DD*GG*GG*(gg*dd*)DD*",
    sol: "sable",
    graine: 61,
    arbres: ["palmier"],
    bosquet: 0.3,
    collines: 0.1,
    etang: [[3, 4], [4, 4], [3, 5], [4, 5]],
    nenuphars: false,                     // un bassin taillé au carré, sans une feuille
    reperes: [{ dessin: "piquets", ancre: [6, -1], cases: [[6, -1], [5, -1], [6, -2], [5, -2], [6, 0], [7, -1], [7, 0]] }],
  },
  // ---- L'ARCHIPEL « LES FORMES » (2 décembre 2026) -------------------------------------
  // Trois îles, une par ligne de lignes-des-formes.js, couleur de terre cuite (quatre depuis le
  // 14 décembre 2026 : « La maquette »). Leurs étapes
  // sont toutes « en construction ». La quatrième île de l'archipel, « La mesure »,
  // est plus haut dans ce fichier : elle est restée dans la région des premières îles.
  {
    // RÈGLE ET COMPAS : une prairie. Le sentier dessine un compas ouvert : il monte jusqu'à
    // la charnière, puis redescend. Entre les deux jambes, une place ronde, où un grand
    // compas vient de tracer une rosace. La treizième étape (14 décembre 2026, les cas
    // d'égalité des triangles) descend encore de deux pas, au bout de la seconde jambe. Les
    // quatorzième à seizième (la nuit du 14 décembre 2026, la géométrie de 5e) remontent dans le
    // creux de la boucle, deux pas chacune : l'île ne s'agrandit pas.
    cle: "compas",
    region: "formes",
    nom: "Règle et compas",
    couleur: "#a9522a",          // la terre cuite de l'archipel, plus sombre que l'orangé des Nombres
    couleurDuTexte: "#7d3a1c",
    episodes: episodesDe("compas"),
    chemin: "*dgd*dgdg*dgd*dgd*dgd*DGD*DGD*DGD*DGDG*DGD*GG*GG*gg*dd*dgd*",
    sol: "prairie",
    graine: 84,
    arbres: ["arbre"],
    bosquet: 0.25,
    collines: 0.1,
    // La place couvre neuf cases. Son ancre est la case de devant : dessinée la dernière
    // des neuf, la place n'est recouverte par aucune.
    reperes: [{ dessin: "compas", ancre: [2, -2], cases: [[0, -4], [1, -4], [2, -4], [0, -3], [1, -3], [2, -3], [0, -2], [1, -2], [2, -2]] }],
  },
  {
    // LE PLEIN ET LE CREUX : une île de sable. Le sentier fait un U, comme un récipient, et
    // un bassin le remplit. En haut, un verre droit et un cône de même fond et de même
    // hauteur : il faut trois cônes pour remplir le verre.
    cle: "plein",
    region: "formes",
    nom: "Le plein et le creux",
    couleur: "#a9522a",
    couleurDuTexte: "#7d3a1c",
    episodes: episodesDe("plein"),
    chemin: "*DGDG*DGDG*Dd*Dd*Dd*Dd*gdgd*gdgd*",
    sol: "sable",
    graine: 71,
    arbres: ["palmier"],
    bosquet: 0.2,
    collines: 0.1,
    etang: [[2, -1], [3, 0], [4, 1], [3, -1], [4, 0], [5, 1], [3, -2], [4, -1], [5, 0]],
    nenuphars: false,                     // un bassin, pas une mare
    reperes: [
      { dessin: "cylindre", ancre: [1, -2], cases: [[1, -2]] },
      { dessin: "cone", ancre: [2, -3], cases: [[2, -3]] },
    ],
  },
  {
    // LA CARTE AU TRÉSOR : une île à plage et à palmiers. Le sentier serpente comme le
    // pointillé d'une carte et finit devant une croix rouge. Une rose des vents donne le nord.
    cle: "tresor",
    region: "formes",
    nom: "La carte au trésor",
    couleur: "#a9522a",
    couleurDuTexte: "#7d3a1c",
    episodes: episodesDe("tresor"),
    chemin: "*Dd*Dd*Dd*DGDG*Gg*Gg*Gg*DGDG*Dd*GGD*GGD*Dd*",
    sol: "herbe",
    plage: true,
    graine: 73,
    arbres: ["palmier"],
    bosquet: 0.3,
    collines: 0.1,
    reperes: [
      { dessin: "croix", ancre: [6, 2], cases: [[6, 2], [7, 2], [6, 3], [7, 3]] },
      { dessin: "rose", ancre: [5, -3], cases: [[5, -3]] },
    ],
  },
  {
    // LA MAQUETTE (14 décembre 2026) : l'espace, le seul thème du programme de maths du cycle 4
    // qui n'avait pas d'île. Une prairie où l'on a posé des solides en grand : une pyramide
    // derrière le sentier, un cône et un cylindre sur le côté. Le sentier monte en trois pas,
    // fait un coude, et redescend : une arête de boîte pliée.
    cle: "maquette",
    region: "formes",
    nom: "La maquette",
    couleur: "#a9522a",
    couleurDuTexte: "#7d3a1c",
    episodes: episodesDe("maquette"),
    chemin: "*Dd*Dd*DGDG*Gg*Gg*",
    sol: "prairie",
    graine: 97,
    arbres: ["arbre"],
    bosquet: 0.25,
    collines: 0.1,
    // Aucun repère ne cache une case du sentier : tous sont derrière lui ou sur son côté.
    reperes: [
      { dessin: "pyramide", ancre: [0, -2], cases: [[-1, -3], [0, -3], [-1, -2], [0, -2]] },
      { dessin: "cone", ancre: [5, -2], cases: [[5, -2]] },
      { dessin: "cylindre", ancre: [6, 0], cases: [[6, 0]] },
    ],
  },
  // Les vingt-deux îles posées le 4 décembre 2026 (iles-de-l-ocean.js). On leur ajoute
  // ici la liste de leurs étapes, comme aux autres.
  ...ILES_DE_L_OCEAN.map((description) => ({ ...description, episodes: episodesDe(description.cle) })),
  // Deux îlots dans la brume : les lignes qui ne sont pas encore codées. Pas d'épisode.
  { cle: "brume1", nom: "", brume: true, episodes: [], chemin: "DDG", sol: "brume", graine: 21, arbres: ["rocher"], bosquet: 0, collines: 0.5 },
  { cle: "brume2", nom: "", brume: true, episodes: [], chemin: "GDD", sol: "brume", graine: 22, arbres: ["rocher"], bosquet: 0, collines: 0.5 },
];

/*
  Les régions de la carte, dans l'ordre des onglets de l'écran.
    cle      : le mot que porte le champ « region » d'une île ;
    nom      : ce qu'on lit sur l'onglet ;
    archipel : la clé de l'archipel de l'océan que la région dessine, s'il y en a un.
*/
export const REGIONS = [
  { cle: "premieres", nom: "Les premières îles" },
  { cle: "nombres", nom: "Les Nombres", archipel: "nombres" },
  { cle: "formes", nom: "Les Formes", archipel: "formes" },
  // Les douze régions du 4 décembre 2026, dans l'ordre de l'océan : chacune porte les îles
  // de son archipel qui n'étaient pas encore sur la carte.
  { cle: "inconnue", nom: "L'Inconnue", archipel: "inconnue" },
  { cle: "hasard", nom: "Le Hasard", archipel: "hasard" },
  { cle: "courbes", nom: "Les Courbes", archipel: "courbes" },
  { cle: "mouvement", nom: "Le Mouvement", archipel: "mouvement" },
  { cle: "souffle", nom: "Le Souffle et la Braise", archipel: "souffle" },
  { cle: "etincelle", nom: "L'Étincelle", archipel: "etincelle" },
  { cle: "ondes", nom: "Les Ondes et la Lumière", archipel: "ondes" },
  { cle: "matiere", nom: "La Matière", archipel: "matiere" },
  { cle: "reactions", nom: "Les Réactions", archipel: "reactions" },
  { cle: "fil", nom: "Le Fil", archipel: "fil" },
  { cle: "machines", nom: "Les Machines", archipel: "machines" },
  // Une treizième région le 6 décembre 2026 : les quatre îles des Applications, sans étape du primaire.
  { cle: "applications", nom: "Les Applications", archipel: "applications" },
  { cle: "atelier", nom: "L'Atelier du code", archipel: "atelier" },
  // Le 22 décembre 2026, la première région de l'océan des notions appliquées : le Courant (OCEAN-APPLIQUE-COURANT.md).
  // Un enfant ne la voit pas tant qu'aucune de ses étapes ne lui est ouverte (regionsVisibles, chantiers.js).
  { cle: "courant", nom: "Le Courant", archipel: "courant" },
];

// Les îles, fabriquées une fois pour toutes au chargement du fichier. Une île qui ne dit
// pas sa région est dans la première.
export const ILES = DESCRIPTIONS.map((description) => fabriquerLIle({ region: REGIONS[0].cle, ...description }));

// Rend les îles d'une région, dans l'ordre du fichier.
export function ilesDeLaRegion(region) {
  return ILES.filter((ile) => ile.region === region);
}

// Rend la première étape d'une région : celle où l'on arrive en ouvrant son onglet.
export function premiereEtapeDeLaRegion(region) {
  return ilesDeLaRegion(region).find((ile) => ile.episodes.length > 0).episodes[0];
}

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
// Les liens déduits de la carte des notions, pour les îles de l'océan (12 décembre 2026 : voir
// liens-de-l-ocean.js), et tous les liens ensemble. C'est TOUS_LES_LIENS que la carte dessine.
export const LIENS_DEDUITS = deduireLesLiens(LIENS);
export const TOUS_LES_LIENS = [...LIENS, ...LIENS_DEDUITS];

export function liensDe(nom, traverses) {
  return TOUS_LES_LIENS.filter((lien) => lien.entre.includes(nom)).map((lien) => {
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
  Chaque région a deux dispositions de ses îles :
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
  « chimiodex » et « cartes » n'existent que dans la région qui porte ces deux îles.
  On lit donc : DISPOSITIONS.nombres.portrait.places.parts.
*/
export const DISPOSITIONS = {
  // ---- Les premières îles : les sept lignes du jeu d'avant l'océan ----
  premieres: {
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
  },
  // ---- L'archipel « Les Nombres » : six îles ----
  // Sur un téléphone, elles se suivent de haut en bas, dans l'ordre de l'archipel.
  // Sur un écran large, cinq colonnes : la première porte deux îles, l'une sous l'autre.
  nombres: {
    portrait: {
      largeur: 384,
      // Recalculée le 11 décembre 2026 : « Sous zéro », « La même recette » et « Le côté du carré »
      // ont reçu leurs étapes de seconde, et grandi.
      hauteur: 2700,
      places: { parts: [36, 44], zero: [84, 362], recette: [48, 956], briques: [72, 1454], geants: [60, 1856], racine: [24, 2378] },
      etiquettes: { parts: [192, 318], zero: [192, 912], recette: [192, 1410], briques: [192, 1812], geants: [192, 2334], racine: [192, 2664] },
      nuages: [[60, 40, 0.8], [330, 416, 0.75], [44, 1000, 0.8], [338, 1510, 0.75], [40, 1920, 0.8], [340, 2420, 0.7]],
      bateaux: [[352, 326], [40, 800], [350, 1380], [36, 1760], [352, 2300]],
    },
    paysage: {
      largeur: 1500,
      hauteur: 710,
      places: { parts: [24, 30], racine: [12, 334], zero: [372, 110], recette: [620, 120], briques: [940, 150], geants: [1212, 80] },
      etiquettes: { parts: [180, 304], racine: [180, 620], zero: [480, 660], recette: [764, 574], briques: [1060, 508], geants: [1344, 558] },
      nuages: [[440, 50, 1.0], [860, 70, 0.8], [1140, 40, 0.8]],
      bateaux: [[610, 600], [930, 590], [1200, 620]],
    },
  },
  // ---- L'archipel « Les Formes » : quatre îles ----
  // Sur un téléphone, elles se suivent de haut en bas. Sur un écran large, côte à côte.
  // « La maquette », la quatrième, le 14 décembre 2026 : sous « La carte au trésor » sur un
  // téléphone, à sa droite sur un écran large, posée sur la même ligne de base qu'elle.
  formes: {
    portrait: {
      largeur: 384,
      // Recalculée le 11 décembre 2026 : « Règle et compas » et « La carte au trésor » ont reçu
      // leurs étapes de seconde, et grandi.
      hauteur: 1464,
      places: { compas: [24, 44], plein: [24, 458], tresor: [36, 788], maquette: [48, 1178] },
      etiquettes: { compas: [192, 414], plein: [192, 744], tresor: [192, 1134], maquette: [192, 1428] },
      nuages: [[60, 40, 0.8], [336, 448, 0.75], [44, 794, 0.8], [336, 1174, 0.75]],
      bateaux: [[352, 418], [36, 748], [352, 1138], [36, 1432]],
    },
    paysage: {
      largeur: 1460,
      hauteur: 470,
      places: { compas: [24, 44], plein: [384, 128], tresor: [752, 68], maquette: [1136, 164] },
      etiquettes: { compas: [192, 414], plein: [552, 414], tresor: [908, 414], maquette: [1280, 414] },
      nuages: [[470, 60, 1.0], [900, 50, 0.8], [1290, 70, 0.8]],
      bateaux: [[372, 440], [738, 436], [1110, 440]],
    },
  },
};

/*
  Range toute seule les îles d'une région qui n'a pas de disposition écrite à la main.
  Reçoit : region, la clé d'une région de REGIONS.
  Renvoie : { portrait, paysage }, deux dispositions faites comme celles du dessus.

  Sur un téléphone (« portrait »), les îles se suivent de haut en bas, chacune au milieu de
  la largeur, son nom dessous. Sur un écran large (« paysage »), elles sont côte à côte,
  posées sur la même ligne de base, et l'image garde à peu près la forme des autres
  (un peu plus de deux fois plus large que haute) : la mer occupe la place qui reste.

  Les mesures viennent des dispositions écrites à la main : 44 points au-dessus de la
  première île, le nom 22 points sous l'île, 44 points entre un nom et l'île suivante.
*/
function rangerLaRegion(region) {
  const iles = ilesDeLaRegion(region);
  // La taille de chaque île, et la largeur de la banderole de son nom (voir dessin.js).
  const tailles = iles.map((ile) => {
    const [gauche, haut, droite, bas] = cadreDeLIle(ile);
    return { cle: ile.cle, largeur: droite - gauche, hauteur: bas - haut, banderole: ile.nom.length * 8.6 + 26 };
  });

  // ---- Le téléphone : une colonne ----
  const portrait = { largeur: 384, hauteur: 0, places: {}, etiquettes: {}, nuages: [], bateaux: [] };
  let y = 44;
  tailles.forEach((taille, rang) => {
    portrait.places[taille.cle] = [Math.round((384 - taille.largeur) / 2), y];
    const yDuNom = y + taille.hauteur + 22;
    portrait.etiquettes[taille.cle] = [192, yDuNom];
    // Un nuage dans un coin du haut de l'île, un bateau à côté du nom : à gauche, puis à
    // droite, en alternant. Pas de bateau si le nom prend toute la largeur.
    const aDroite = rang % 2 === 1;
    portrait.nuages.push([aDroite ? 336 : 52, y - 4, aDroite ? 0.75 : 0.8]);
    if (taille.banderole < 230) portrait.bateaux.push([aDroite ? 36 : 352, yDuNom + 4]);
    y = yDuNom + 44;
  });
  portrait.hauteur = y - 8;

  // ---- L'écran large : une rangée ----
  // Chaque île a sa colonne, assez large pour elle et pour son nom.
  const ECART = 48;
  const colonnes = tailles.map((taille) => Math.max(taille.largeur, Math.ceil(taille.banderole) + 16));
  const rangee = colonnes.reduce((somme, largeur) => somme + largeur, 0) + ECART * (colonnes.length - 1);
  const plusHaute = Math.max(...tailles.map((taille) => taille.hauteur));
  const hauteur = 44 + plusHaute + 22 + 44;
  const largeur = Math.max(1100, rangee + 2 * ECART, Math.round(hauteur * 2.3));
  const paysage = { largeur, hauteur, places: {}, etiquettes: {}, nuages: [], bateaux: [] };
  let x = Math.round((largeur - rangee) / 2);
  const debut = x;
  tailles.forEach((taille, rang) => {
    const milieu = x + colonnes[rang] / 2;
    paysage.places[taille.cle] = [Math.round(milieu - taille.largeur / 2), 44 + plusHaute - taille.hauteur];
    paysage.etiquettes[taille.cle] = [Math.round(milieu), 44 + plusHaute + 22];
    x += colonnes[rang] + ECART;
  });
  // La mer de chaque côté de la rangée : deux nuages et deux bateaux, s'il y a la place.
  if (debut >= 220) {
    paysage.nuages.push([Math.round(debut / 2), 70, 1.0], [largeur - Math.round(debut / 2), 110, 0.8]);
    paysage.bateaux.push([Math.round(debut / 2) + 20, hauteur - 70], [largeur - Math.round(debut / 2) - 30, hauteur - 120]);
  }
  return { portrait, paysage };
}

// Les régions sans disposition écrite à la main : on les range ici, une fois pour toutes.
for (const uneRegion of REGIONS) {
  if (!(uneRegion.cle in DISPOSITIONS)) DISPOSITIONS[uneRegion.cle] = rangerLaRegion(uneRegion.cle);
}

/*
  Calcule où tombe chaque chose dans une disposition.
  Reçoit :
    nomDeLaDisposition : "portrait" ou "paysage" ;
    region             : la clé de la région à montrer (voir REGIONS). Sans elle : la première.
  Rend la disposition choisie, et en plus :
    region   : la clé de la région ;
    iles     : les îles de cette région, et elles seules ;
    origines : pour chaque île, la place de sa case (0, 0) sur l'image ;
    cadres   : pour chaque île, [gauche, haut, droite, bas] sur l'image ;
    stations : pour chaque épisode, { x, y } : le centre de son pictogramme ;
    nid      : { x, y } : le centre de la case où est posé le nid du dragon, ou null si
               aucune île de la région n'a de nid ;
    chimiodex, cartes : la place des deux boutons, ou null si la région ne les porte pas.
  Une étape d'une autre région n'a donc pas de place ici : « stations » ne la connaît pas.
*/
export function placerLeMonde(nomDeLaDisposition, region = REGIONS[0].cle) {
  const disposition = DISPOSITIONS[region][nomDeLaDisposition];
  const iles = ilesDeLaRegion(region);
  const origines = {};
  const cadres = {};
  const stations = {};
  for (const ile of iles) {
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
  for (const ile of iles) {
    const repere = (ile.reperes ?? []).find((r) => r.dessin === "nid");
    if (repere === undefined) continue;
    const [u, v] = repere.ancre;
    const [x, y] = ecran(u, v, ile.haut.get(cle(u, v)));
    nid = { x: x + origines[ile.cle][0], y: y + origines[ile.cle][1] };
  }
  return { chimiodex: null, cartes: null, ...disposition, region, iles, origines, cadres, stations, nid };
}

// Rend la place, sur l'image, de la case du sentier qui précède une étape : c'est là que
// se tient le pion. Pour la première étape d'une île, le pion se tient sur l'étape.
// Rend null si l'étape est dans une autre région que celle du monde : le pion n'y est pas.
export function placeDuPion(nom, monde) {
  const ile = ILE_DE[nom];
  if (ile.region !== monde.region) return null;
  const [u, v] = ile.stations[nom];
  const avant = ile.parent.get(cle(u, v));
  const [pu, pv] = avant === null ? [u, v] : decle(avant);
  const [x, y] = ecran(pu, pv, 1);
  return { x: x + monde.origines[ile.cle][0], y: y + monde.origines[ile.cle][1] };
}
