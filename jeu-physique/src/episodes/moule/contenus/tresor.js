/*
  ÎLE « LA CARTE AU TRÉSOR » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ==============================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    tresor1 « Touché, coulé »                        : repérer une case par une lettre et un nombre ;
    tresor2 « Trois pas à l'est, deux au nord »      : lire et tracer un vecteur.

  Le fil de l'île : d'abord dire OÙ l'on est (une case, par sa colonne et sa ligne), ensuite
  dire COMMENT on se déplace (tant de pas vers l'est, tant vers le nord), d'où qu'on parte.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

const arrondi = (n) => Math.round(n * 10) / 10;

// Le quadrillage de la bataille navale : colonnes A à F, lignes 1 à 5 (la ligne 1 en haut).
//   colonne, ligne : une bande claire sur cette colonne, sur cette ligne ;
//   bateaux        : [{ ou: "D2", classe: "rouge" }] ;
//   coffre         : la case du coffre ("E3").
function bataille({ colonne = null, ligne = null, bateaux = [], coffre = null }, alt) {
  const X = (lettre) => 40 + 30 * "ABCDEF".indexOf(lettre);
  const Y = (nombre) => 28 + 30 * (nombre - 1);
  let svg = `<rect class="eau" x="40" y="28" width="180" height="150" opacity="0.45"/>`;
  if (colonne !== null) svg += `<rect class="q" x="${X(colonne)}" y="28" width="30" height="150"/>`;
  if (ligne !== null) svg += `<rect class="q" x="40" y="${Y(ligne)}" width="180" height="30"/>`;
  svg += `<path class="t fin" d="M40 28h180v150h-180ZM70 28v150M100 28v150M130 28v150M160 28v150M190 28v150M40 58h180M40 88h180M40 118h180M40 148h180"/>`;
  for (const lettre of "ABCDEF") svg += `<text class="gras${lettre === colonne ? " rouge" : ""}" x="${X(lettre) + 15}" y="20" text-anchor="middle">${lettre}</text>`;
  for (let nombre = 1; nombre <= 5; nombre += 1) svg += `<text class="gras${nombre === ligne ? " rouge" : ""}" x="26" y="${Y(nombre) + 19.5}" text-anchor="middle">${nombre}</text>`;
  for (const bateau of bateaux) {
    const x = X(bateau.ou[0]);
    const y = Y(Number(bateau.ou[1]));
    svg += `<path class="${bateau.classe}" d="M${x + 4} ${y + 18}h22l-5 8h-12Z"/><path class="${bateau.classe}" d="M${x + 16} ${y + 4}v12h-10Z"/>`;
  }
  if (coffre !== null) {
    const x = X(coffre[0]);
    const y = Y(Number(coffre[1]));
    svg += `<rect class="jaune" x="${x + 6}" y="${y + 9}" width="18" height="14" rx="2"/><path class="t" d="M${x + 6} ${y + 14}h18"/><circle class="e" cx="${x + 15}" cy="${y + 15.5}" r="1.8"/>`;
  }
  return { type: "dessin", vue: [236, 190], alt, svg };
}

// La carte quadrillée de l'île : l'est à droite, le nord en haut, un carreau pour un pas.
//   lieux   : [{ x, y, nom, arrivee, classe }] : un point plein (un départ, le nom dessous) ou un
//             simple nom (une arrivée, écrit au-dessus de la pointe qui y mène) ;
//   trajets : [{ points: [[x, y], …], couleur }] : un chemin pas à pas, une pointe au bout ;
//   fleches : [{ de, a, couleur, lettre }] : une flèche droite, avec sa lettre si on la donne ;
//   rose    : dessiner « nord » et « est » dans le coin en haut à gauche.
function carte({ colonnes, lignes, lieux = [], trajets = [], fleches = [], rose = false }, alt) {
  const pas = 30;
  const X = (x) => 22 + x * pas;
  const Y = (y) => 20 + (lignes - y) * pas;
  const TEINTES = { rouge: ["t t-rouge epais", "rouge", " rouge"], bleu: ["t t-bleu epais", "bleu", " bleu"], vert: ["t t-vert epais", "vert", " vert"], noir: ["t epais", "e", ""] };
  // Un trait qui finit en pointe : la pointe touche (x2, y2).
  const trait = (x1, y1, x2, y2, couleur, pointe = true) => {
    const [classeDuTrait, classeDeLaPointe] = TEINTES[couleur];
    const longueur = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / longueur;
    const uy = (y2 - y1) / longueur;
    if (!pointe) return `<line class="${classeDuTrait}" x1="${arrondi(x1)}" y1="${arrondi(y1)}" x2="${arrondi(x2)}" y2="${arrondi(y2)}"/>`;
    const bx = x2 - 10 * ux;
    const by = y2 - 10 * uy;
    return `<line class="${classeDuTrait}" x1="${arrondi(x1)}" y1="${arrondi(y1)}" x2="${arrondi(bx)}" y2="${arrondi(by)}"/>`
      + `<polygon class="${classeDeLaPointe}" points="${arrondi(x2)},${arrondi(y2)} ${arrondi(bx - 5 * uy)},${arrondi(by + 5 * ux)} ${arrondi(bx + 5 * uy)},${arrondi(by - 5 * ux)}"/>`;
  };
  let grille = "";
  for (let x = 0; x <= colonnes; x += 1) grille += `M${X(x)} ${Y(lignes)}V${Y(0)}`;
  for (let y = 0; y <= lignes; y += 1) grille += `M${X(0)} ${Y(y)}H${X(colonnes)}`;
  let svg = `<path class="t fin" opacity="0.3" d="${grille}"/>`;
  if (rose) {
    svg += trait(36, 62, 36, 38, "noir") + trait(36, 62, 60, 62, "noir")
      + `<text class="petit" x="36" y="33" text-anchor="middle">nord</text><text class="petit" x="64" y="65.5">est</text>`;
  }
  for (const trajet of trajets) {
    for (let rang = 1; rang < trajet.points.length; rang += 1) {
      const [x1, y1] = trajet.points[rang - 1];
      const [x2, y2] = trajet.points[rang];
      svg += trait(X(x1), Y(y1), X(x2), Y(y2), trajet.couleur, rang === trajet.points.length - 1);
    }
  }
  for (const fleche of fleches) {
    const [x1, y1] = [X(fleche.de[0]), Y(fleche.de[1])];
    const [x2, y2] = [X(fleche.a[0]), Y(fleche.a[1])];
    svg += trait(x1, y1, x2, y2, fleche.couleur);
    if (fleche.lettre) {
      // La lettre, posée à côté du milieu de la flèche, du côté gauche de sa marche.
      const longueur = Math.hypot(x2 - x1, y2 - y1);
      const mx = (x1 + x2) / 2 + (13 * (y2 - y1)) / longueur;
      const my = (y1 + y2) / 2 - (13 * (x2 - x1)) / longueur;
      svg += `<text class="gras${TEINTES[fleche.couleur][2]}" x="${arrondi(mx)}" y="${arrondi(my + 4.5)}" text-anchor="middle">${fleche.lettre}</text>`;
    }
  }
  for (const lieu of lieux) {
    svg += lieu.arrivee
      ? `<text class="gras${lieu.classe ? " " + lieu.classe : ""}" x="${X(lieu.x)}" y="${Y(lieu.y) - 9}" text-anchor="middle">${lieu.nom}</text>`
      : `<circle class="e" cx="${X(lieu.x)}" cy="${Y(lieu.y)}" r="4.5"/><text class="gras" x="${X(lieu.x)}" y="${Y(lieu.y) + 17}" text-anchor="middle">${lieu.nom}</text>`;
  }
  return { type: "dessin", vue: [44 + colonnes * pas, 46 + lignes * pas], alt, svg };
}

const PALMIER = { x: 1, y: 2, nom: "palmier" };
const ROCHER = { x: 3, y: 0, nom: "rocher" };
const TOI = { x: 4, y: 4, nom: "toi", arrivee: true, classe: "rouge" };
const AMIE = { x: 6, y: 2, nom: "ton amie", arrivee: true, classe: "bleu" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  tresor1: {
    accroche: [
      "Bataille navale ! Deux bateaux flottent sur le quadrillage : un rouge et un bleu.",
      "Ton adversaire annonce son tir : « D2 ! »",
      "Lequel des deux bateaux est touché ?",
    ],
    figure: bataille(
      { bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
      "Un quadrillage de bataille navale : six colonnes marquées A à F, cinq lignes numérotées 1 à 5 de haut en bas. Un bateau rouge et un bateau bleu occupent chacun une case.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Le bateau rouge" },
        { id: "b", texte: "Le bateau bleu" },
        { id: "c", texte: "Aucun : le tir tombe à l'eau" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On suit la colonne D, on s'arrête à la ligne 2 : c'est la case du bateau rouge. Touché !",
        b: "Le bateau bleu est sous la lettre B, en face du nombre 4 : sa case, c'est B4. Le tir D2 part de la lettre D et s'arrête à la ligne 2 : il touche le bateau rouge.",
        c: "Pars de la lettre D, tout en haut, et descends jusqu'en face du nombre 2. Il y a bien un bateau dans cette case : le rouge.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la colonne D",
        figure: bataille(
          { colonne: "D", bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne D est colorée de haut en bas : le bateau rouge est dedans, le bateau bleu est ailleurs.",
        ),
        texte: "La lettre désigne une colonne. D, c'est toute la bande qui descend sous la lettre D : cinq cases. La lettre seule ne suffit donc pas pour savoir où tombe le tir.",
      },
      {
        bouton: "Suivre la ligne 2",
        figure: bataille(
          { colonne: "D", ligne: 2, bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne D et la ligne 2 sont colorées. Elles se croisent sur une seule case, celle du bateau rouge.",
        ),
        texte: "Le nombre désigne une ligne. La ligne 2 traverse tout le quadrillage, et elle ne croise la colonne D que sur une case. C'est la case D2 : le bateau rouge y est. Touché !",
      },
      {
        bouton: "Nommer la case du bateau bleu",
        figure: bataille(
          { colonne: "B", ligne: 4, bateaux: [{ ou: "D2", classe: "rouge" }, { ou: "B4", classe: "bleu" }] },
          "Le même quadrillage. La colonne B et la ligne 4 sont colorées. Elles se croisent sur la case du bateau bleu.",
        ),
        texte: "Dans l'autre sens, maintenant. Le bateau bleu est sous la lettre B, en face du nombre 4. On dit la colonne, puis la ligne : il est en B4.",
      },
    ],
    aRefaire: "Sur une feuille, trace un quadrillage : des lettres en haut, des nombres sur le côté. Caches-y trois bateaux. Un ami fait pareil de son côté. Annoncez vos tirs chacun votre tour : « C4 ! »",
    defis: [
      {
        type: "choix",
        consigne: "Un coffre est caché dans une case du quadrillage. Comment s'appelle cette case ?",
        figure: bataille({ coffre: "E3" }, "Le quadrillage, colonnes A à F et lignes 1 à 5. Un coffre occupe une case : cinquième colonne, troisième ligne."),
        reponses: [
          { id: "a", texte: "C5" },
          { id: "b", texte: "E3" },
          { id: "c", texte: "F3" },
        ],
        bonne: "b",
        relectures: {
          a: "C5, c'est la colonne C et la ligne 5 : une case vide. Regarde la lettre tout en haut de la colonne du coffre, puis le nombre au bout de sa ligne.",
          b: "Oui : le coffre est sous la lettre E, en face du nombre 3. La colonne, puis la ligne : E3.",
          c: "La ligne est la bonne : 3. Mais remonte la colonne du coffre jusqu'à sa lettre : ce n'est pas F.",
        },
      },
      {
        type: "cocher",
        consigne: "Un bateau se cache quelque part dans la colonne B. Coche tous les tirs qui peuvent le toucher.",
        elements: [
          { id: "a", texte: "B1" },
          { id: "b", texte: "A2" },
          { id: "c", texte: "D2" },
          { id: "d", texte: "B5" },
          { id: "e", texte: "C3" },
        ],
        bonnes: ["a", "d"],
        reussi: "Oui : B1 et B5 tombent dans la colonne B. La lettre dit la colonne ; le nombre, lui, dit seulement à quelle hauteur.",
        rate: "Dans le nom d'une case, qu'est-ce qui désigne la colonne : la lettre ou le nombre ?",
      },
      {
        type: "nombre",
        consigne: "Un long bateau occupe, sur la ligne 3, toutes les cases de la colonne B à la colonne E. Combien de cases occupe-t-il ?",
        figure: bataille({}, "Le quadrillage vide : six colonnes marquées A à F, cinq lignes numérotées 1 à 5 de haut en bas."),
        attendu: 4,
        unite: "cases",
        reussi: "Oui : B3, C3, D3 et E3. Quatre cases, toutes sur la ligne 3.",
        rate: "Nomme une à une les cases du bateau, en avançant sur la ligne 3 : la première est B3. Combien de noms as-tu dits ?",
        indices: {
          "3": "3, c'est le numéro de la ligne, pas le nombre de cases. Nomme les cases une à une, de B3 jusqu'à E3, sans oublier la première.",
          "5": "Le bateau commence à la colonne B, pas à la colonne A : la case A3 reste vide.",
          "6": "Le bateau ne traverse pas tout le quadrillage : il va de la colonne B à la colonne E. Les cases A3 et F3 restent vides.",
        },
      },
    ],
    mots: [
      { mot: "Repérer une case", texte: "Une case se repère par une lettre et un nombre : la colonne, puis la ligne." },
      { mot: "D2", texte: "C'est la colonne D et la ligne 2. La lettre d'abord, le nombre ensuite." },
      { mot: "Le croisement", texte: "Une colonne et une ligne ne se croisent que sur une case. Voilà pourquoi il faut deux renseignements, et pas un seul." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tresor2: {
    accroche: [
      "Sur le parchemin du trésor, une seule consigne : « 3 pas vers l'est, 2 pas vers le nord. »",
      "Sur la carte, l'est est à droite et le nord en haut. Tu pars du palmier. Ton amie, elle, part du rocher.",
      "Arrivez-vous au même endroit ?",
    ],
    figure: carte(
      { colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER] },
      "Une carte quadrillée. Dans un coin, deux petites flèches : le nord vers le haut, l'est vers la droite. Un point marque le palmier, un autre le rocher, plus bas et plus à droite.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : même consigne, même arrivée" },
        { id: "b", texte: "Non, et son trajet est plus long que le mien" },
        { id: "c", texte: "Non, mais nos deux trajets sont pareils" },
      ],
      bonne: "c",
      relectures: {
        a: "La consigne dit comment se déplacer, pas d'où partir. Deux départs différents donnent deux arrivées différentes. Les deux trajets, eux, sont pareils.",
        b: "Deux arrivées, oui. Mais ton amie fait comme toi 3 pas vers l'est et 2 pas vers le nord : son trajet n'est ni plus long ni plus court que le tien.",
        c: "Gagné. Deux départs, donc deux arrivées. Mais le déplacement est le même : 3 pas vers l'est, 2 pas vers le nord.",
      },
    },
    gestes: [
      {
        bouton: "Partir du palmier",
        figure: carte(
          { colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI], trajets: [{ points: [[1, 2], [4, 2], [4, 4]], couleur: "rouge" }] },
          "La carte. Un chemin rouge part du palmier : 3 carreaux vers la droite, puis 2 carreaux vers le haut. Au bout, le mot « toi ».",
        ),
        texte: "Un pas, c'est un carreau. Du palmier, tu avances de 3 carreaux vers l'est, puis de 2 carreaux vers le nord. Te voilà arrivé.",
      },
      {
        bouton: "Partir du rocher",
        figure: carte(
          {
            colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI, AMIE],
            trajets: [{ points: [[1, 2], [4, 2], [4, 4]], couleur: "rouge" }, { points: [[3, 0], [6, 0], [6, 2]], couleur: "bleu" }],
          },
          "La carte. Le chemin rouge va du palmier au mot « toi ». Un chemin bleu part du rocher : 3 carreaux vers la droite, 2 vers le haut, jusqu'aux mots « ton amie ». Les deux chemins ont la même forme.",
        ),
        texte: "Ton amie suit la même consigne depuis le rocher : 3 carreaux vers l'est, 2 vers le nord. Elle arrive ailleurs. Pourtant, les deux chemins ont exactement la même forme.",
      },
      {
        bouton: "Tracer les flèches",
        figure: carte(
          {
            colonnes: 7, lignes: 5, rose: true, lieux: [PALMIER, ROCHER, TOI, AMIE],
            fleches: [{ de: [1, 2], a: [4, 4], couleur: "rouge" }, { de: [3, 0], a: [6, 2], couleur: "bleu" }],
          },
          "La carte. Une flèche rouge va tout droit du palmier au mot « toi », une flèche bleue du rocher aux mots « ton amie ». Les deux flèches ont la même direction et la même longueur.",
        ),
        texte: "On relie chaque départ à son arrivée. Les deux flèches sont pareilles : même direction, même longueur. Ce déplacement est un vecteur. On le note (3 ; 2) : 3 vers l'est, 2 vers le nord, d'où qu'on parte.",
      },
    ],
    aRefaire: "Dans une pièce carrelée ou dans la cour, choisis une consigne : 3 pas vers la fenêtre, puis 2 pas vers la porte. Suivez-la à deux, depuis deux endroits différents. Vos deux chemins se ressemblent-ils ?",
    defis: [
      {
        type: "choix",
        consigne: "Quel déplacement cette flèche montre-t-elle ? Un carreau compte pour un pas ; l'est est à droite, le nord en haut.",
        figure: carte(
          { colonnes: 7, lignes: 3, fleches: [{ de: [1, 1], a: [5, 2], couleur: "rouge" }] },
          "Une carte quadrillée. Une flèche rouge part d'un point et se termine 4 carreaux plus à droite et 1 carreau plus haut.",
        ),
        reponses: [
          { id: "a", texte: "(4 ; 1)" },
          { id: "b", texte: "(1 ; 4)" },
          { id: "c", texte: "(5 ; 2)" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : du départ de la flèche à sa pointe, 4 carreaux vers l'est et 1 carreau vers le nord. On note (4 ; 1).",
          b: "Les deux nombres sont les bons, mais dans le mauvais ordre : on écrit d'abord les pas vers l'est, ensuite les pas vers le nord.",
          c: "(5 ; 2), c'est la place de la pointe, comptée depuis le coin de la carte. Un déplacement se compte du départ de la flèche à sa pointe : 4 vers l'est, 1 vers le nord.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les flèches qui montrent le déplacement (2 ; 1) : 2 pas vers l'est, 1 pas vers le nord.",
        figure: carte(
          {
            colonnes: 7, lignes: 4,
            fleches: [
              { de: [0, 0], a: [2, 1], couleur: "rouge", lettre: "A" },
              { de: [3, 0], a: [4, 2], couleur: "bleu", lettre: "B" },
              { de: [5, 2], a: [7, 3], couleur: "vert", lettre: "C" },
              { de: [0, 2], a: [4, 4], couleur: "noir", lettre: "D" },
            ],
          },
          "Une carte quadrillée et quatre flèches. A : 2 carreaux à droite, 1 en haut. B : 1 à droite, 2 en haut. C : 2 à droite, 1 en haut, ailleurs sur la carte. D : 4 à droite, 2 en haut.",
        ),
        elements: [
          { id: "a", texte: "La flèche A" },
          { id: "b", texte: "La flèche B" },
          { id: "c", texte: "La flèche C" },
          { id: "d", texte: "La flèche D" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : A et C avancent de 2 vers l'est et de 1 vers le nord. Elles ne partent pas du même point, mais c'est le même vecteur. B fait (1 ; 2), et D fait (4 ; 2).",
        rate: "Pour chaque flèche, compte les carreaux du départ à la pointe : d'abord vers l'est, ensuite vers le nord. L'endroit d'où part la flèche ne compte pas.",
      },
      {
        type: "nombre",
        consigne: "La cabane est à 5 pas à l'est du puits. Deux amis partent, l'un du puits, l'autre de la cabane, avec la même consigne : (3 ; 2). À l'arrivée, combien de pas les séparent ?",
        figure: carte(
          { colonnes: 9, lignes: 3, lieux: [{ x: 1, y: 0, nom: "puits" }, { x: 6, y: 0, nom: "cabane" }] },
          "Une carte quadrillée. En bas, vers la gauche, le puits. Sur la même ligne, 5 carreaux plus à droite, la cabane.",
        ),
        attendu: 5,
        unite: "pas",
        reussi: "Oui : 5 pas, comme au départ. Les deux amis font le même déplacement, alors l'écart entre eux ne change pas.",
        rate: "Suis les deux trajets du doigt sur le quadrillage : 3 vers l'est, 2 vers le nord, depuis le puits, puis depuis la cabane. Compte ensuite les carreaux entre les deux arrivées.",
        indices: {
          "0": "0 pas, ce serait arriver au même endroit. Mais les deux amis ne partent pas du même point : même déplacement, deux arrivées.",
          "8": "8, c'est 5 + 3. Mais les deux amis avancent tous les deux de 3 pas vers l'est : l'écart entre eux ne grandit pas.",
          "3": "3, c'est le nombre de pas que chacun fait vers l'est. La question porte sur l'écart entre les deux amis, une fois arrivés.",
        },
      },
    ],
    mots: [
      { mot: "Vecteur", texte: "Un vecteur est un déplacement. Il dit de combien on avance et dans quelle direction. Il ne dit pas d'où l'on part." },
      { mot: "(3 ; 2)", texte: "3 vers l'est, 2 vers le nord. On écrit d'abord les pas vers l'est, ensuite les pas vers le nord." },
      { mot: "D'où qu'on parte", texte: "Le même vecteur peut se tracer partout sur la carte : la flèche change de place, mais elle garde sa direction et sa longueur." },
    ],
  },
};
