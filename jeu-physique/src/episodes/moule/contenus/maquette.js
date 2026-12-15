/*
  ÎLE « LA MAQUETTE » — LES FICHES DES ÉTAPES
  ===========================================
  L'île de l'espace (14 décembre 2026) : « Représenter l'espace » était le seul thème du programme
  de maths du cycle 4 sans île (repères annuels, BOEN n° 22 du 29 mai 2019). Six étapes :
    maquette1 « Le dé à plat »             : le patron du cube et du pavé (primaire) ;
    maquette2 « La boîte qui penche »      : la perspective cavalière d'un pavé (5e) ;
    maquette3 « La mouche dans la boîte »  : se repérer dans un pavé droit (4e) ;
    maquette4 « Le cornet déplié »         : le patron d'un cône et d'une pyramide (4e) ;
    maquette5 « Trancher le fromage »      : les sections planes (3e) ;
    maquette6 « Vu du ciel »               : les vues de face, de dessus, de côté (3e).

  Le fil de l'île : une boîte en carton qu'on déplie, qu'on dessine, qu'on tranche ; l'espace à
  trois dimensions sur une feuille qui n'en a que deux. Pas d'atelier : des dessins calculés.
  Toutes les perspectives sont cavalières, fuyantes à 45° réduites de moitié : une longueur p
  vers le fond avance de p × 0,354 vers la droite et monte d'autant (K, ci-dessous).

  Ce fichier ne contient que des données : des textes, des nombres, des listes, et quelques
  petites fonctions qui évitent de répéter un dessin. contenus.test.js relit chaque fiche.
*/

// Un nombre arrondi au dixième, pour les coordonnées d'un dessin.
const n = (valeur) => Math.round(valeur * 10) / 10;

// La perspective cavalière : 45°, coefficient de réduction 0,5.
const K = Math.SQRT1_2 / 2;

const texte = (x, y, mot, classe = "petit", ancre = "middle") => `<text class="${classe}" x="${n(x)}" y="${n(y)}" text-anchor="${ancre}">${mot}</text>`;
const ligne = (x1, y1, x2, y2, classe = "t") => `<line class="${classe}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
const poly = (points, classe) => `<polygon class="${classe}" points="${points.map(([x, y]) => n(x) + "," + n(y)).join(" ")}"/>`;

// ---- Les patrons à carreaux ----------------------------------------------------------------
// Les points d'un dé sur une face de côté c dont le coin haut-gauche est (x, y).
const POINTS = {
  1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]],
  5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .25], [.75, .25], [.25, .5], [.75, .5], [.25, .75], [.75, .75]],
};
const pointsDuDe = (x, y, c, nombre) => POINTS[nombre].map(([a, b]) => `<circle class="e" cx="${n(x + a * c)}" cy="${n(y + b * c)}" r="${n(c * .09)}"/>`).join("");

// Un patron : des cases [colonne, rangée, contenu, classe] de côté c, à partir de (x, y).
// Le contenu est un nombre de points de dé, ou un mot écrit au milieu.
function patron(cases, x, y, c, classe = "c") {
  return cases.map(([col, rang, contenu, cl]) => {
    const cx = x + col * c, cy = y + rang * c;
    let dedans = "";
    if (typeof contenu === "number") dedans = pointsDuDe(cx, cy, c, contenu);
    else if (contenu) dedans = texte(cx + c / 2, cy + c / 2 + 4.5, contenu, "gras");
    return `<rect class="${cl ?? classe}" x="${n(cx)}" y="${n(cy)}" width="${c}" height="${c}"/>` + dedans;
  }).join("");
}

// Les formes de patrons, en [colonne, rangée].
const CROIX = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]];
const ESCALIER = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]];
const EN_LIGNE = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]];
const BLOC = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]];
const TROIS_TROIS = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]];
const forme = (cases, x, y, c, classe = "c") => patron(cases.map(([a, b]) => [a, b, null]), x, y, c, classe);

// ---- Les pavés en perspective ---------------------------------------------------------------
// Un pavé droit : (x, y) est le coin bas-gauche de la face de devant, L sa largeur, H sa hauteur,
// P sa profondeur EN VRAI (dessinée P × K en biais). Les trois arêtes cachées en pointillés.
function pave(x, y, L, H, P, { devant = "q", dessus = "c", cote = "gris", cachees = true } = {}) {
  const d = P * K;
  return poly([[x, y], [x + L, y], [x + L, y - H], [x, y - H]], devant)
    + poly([[x, y - H], [x + L, y - H], [x + L + d, y - H - d], [x + d, y - H - d]], dessus)
    + poly([[x + L, y], [x + L + d, y - d], [x + L + d, y - H - d], [x + L, y - H]], cote)
    + (cachees ? ligne(x + d, y - d, x + d, y - H - d, "d") + ligne(x + d, y - d, x + L + d, y - d, "d") + ligne(x + d, y - d, x, y, "d") : "");
}
// Le même pavé en fil de fer : les arêtes vues en trait, les cachées en pointillés.
function paveEnFil(x, y, L, H, P) {
  const d = P * K;
  return ligne(x + d, y - d, x + d, y - H - d, "d") + ligne(x + d, y - d, x + L + d, y - d, "d") + ligne(x + d, y - d, x, y, "d")
    + `<polyline class="t" points="${[[x, y], [x + L, y], [x + L, y - H], [x, y - H], [x, y]].map(([a, b]) => n(a) + "," + n(b)).join(" ")}"/>`
    + ligne(x, y - H, x + d, y - H - d) + ligne(x + L, y - H, x + L + d, y - H - d) + ligne(x + L, y, x + L + d, y - d)
    + ligne(x + d, y - H - d, x + L + d, y - H - d) + ligne(x + L + d, y - H - d, x + L + d, y - d);
}
// Un petit cube plein, pour les empilements.
const cube = (x, y, c) => pave(x, y, c, c, c, { cachees: false });

// ---- La boîte de la mouche : 5 cm de long, 4 de large, 3 de haut, à 30 points par centimètre ----
const O = [60, 180], U = 30;
// Le point de coordonnées (x ; y ; z) : x en long, y en large (vers le fond), z en haut.
const enBoite = (x, y, z) => [O[0] + U * x + U * K * y, O[1] - U * z - U * K * y];
const BOITE = paveEnFil(O[0], O[1], 5 * U, 3 * U, 4 * U);
const MOUCHE = (() => {
  const [x, y] = enBoite(3, 1, 2);
  return `<ellipse class="c" cx="${n(x - 6)}" cy="${n(y - 6)}" rx="6" ry="3.5"/><ellipse class="c" cx="${n(x + 6)}" cy="${n(y - 6)}" rx="6" ry="3.5"/><circle class="e" cx="${n(x)}" cy="${n(y)}" r="5"/>`;
})();
// Le trajet du coin O jusqu'à la mouche, en trois marches : 3 en long, 1 en large, 2 en haut.
const MARCHES = [enBoite(0, 0, 0), enBoite(3, 0, 0), enBoite(3, 1, 0), enBoite(3, 1, 2)];
const marche = (i) => ligne(...MARCHES[i], ...MARCHES[i + 1], "t t-accent epais");
const LE_COIN_O = `<circle class="e" cx="${O[0]}" cy="${O[1]}" r="3.5"/>` + texte(O[0] - 10, O[1] + 14, "O", "gras");

// ---- Le cornet : 3 cm de rayon, 12 cm de bord, à 10 points par centimètre ----
const R_CORNET = 30, BORD = 120, H_CORNET = Math.sqrt(BORD * BORD - R_CORNET * R_CORNET);   // la hauteur, ≈ 116

// Un cône debout ou la pointe en bas : (cx, yBase) le centre de son rond, h sa hauteur (négative : la pointe en haut).
function cone(cx, yBase, rx, h, classe = "q") {
  const ry = rx * .3, pointe = yBase + h;
  if (h > 0) {   // la pointe en bas : on voit l'ouverture entière
    return poly([[cx - rx, yBase], [cx + rx, yBase], [cx, pointe]], classe) + `<ellipse class="c" cx="${cx}" cy="${yBase}" rx="${rx}" ry="${n(ry)}"/>`;
  }
  return `<path class="${classe}" d="M${cx - rx} ${yBase}L${cx} ${n(pointe)}L${cx + rx} ${yBase}A${rx} ${n(ry)} 0 0 1 ${cx - rx} ${yBase}Z"/>`
    + `<path class="d" d="M${cx - rx} ${yBase}A${rx} ${n(ry)} 0 0 1 ${cx + rx} ${yBase}"/>`;
}
// Un cylindre debout : (cx, yHaut) le centre du rond du haut, h sa hauteur.
function cylindre(cx, yHaut, rx, h, classe = "c") {
  const ry = n(rx * .3);
  return `<path class="${classe}" d="M${cx - rx} ${yHaut}V${yHaut + h}A${rx} ${ry} 0 0 0 ${cx + rx} ${yHaut + h}V${yHaut}Z"/>`
    + `<ellipse class="${classe}" cx="${cx}" cy="${yHaut}" rx="${rx}" ry="${ry}"/>`;
}

// ---- La boule tranchée : 5 cm de rayon, à 15 points par centimètre ----
const BOULE = [110, 110], R_BOULE = 75;
function bouleCoupee(d) {   // coupée à d cm au-dessus de son centre
  const y = BOULE[1] - 15 * d, r = 15 * Math.sqrt(25 - d * d);
  return `<circle class="c" cx="${BOULE[0]}" cy="${BOULE[1]}" r="${R_BOULE}"/>`
    + poly([[20, y + 10], [175, y + 10], [205, y - 10], [50, y - 10]], "d")
    + `<ellipse class="p" cx="${BOULE[0]}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * .22)}"/>`
    + `<circle class="p" cx="262" cy="110" r="${n(r * .7)}"/>` + texte(262, 114, "rayon " + (Math.sqrt(25 - d * d)) + " cm", "gras")
    + texte(262, 190, "vue d'en haut");
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  maquette1: {
    accroche: [
      "Un dé en carton, c'est six faces carrées collées par leurs arêtes.",
      "Coupe-le le long de quelques arêtes, sans rien détacher : il s'étale à plat, d'un seul morceau. Voici ce carton déplié, le 1 au bout de la rangée.",
      "Sur un dé, le 6 est en face du 1. Sur le carton, où est-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Une croix de six carrés : une rangée de quatre, le 1 au bout à gauche, puis A, B et C ; D au-dessus de A, E en dessous.",
      svg: patron([[0, 1, 1], [1, 1, "A"], [2, 1, "B"], [3, 1, "C"], [1, 0, "D"], [1, 2, "E"]], 40, 25, 40)
        + texte(260, 90, "où est le 6 ?", "gras"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "En A, juste à côté du 1" },
        { id: "b", texte: "En B, un carré plus loin dans la rangée" },
        { id: "c", texte: "En D, en haut de la croix" },
      ],
      bonne: "b",
      relectures: {
        a: "A touche le 1 par une arête : une fois plié, il sera à côté du 1, pas en face. Deux faces opposées ne se touchent jamais sur le carton. Le 6 est en B.",
        b: "Gagné. Plie la rangée de quatre autour du dé : le 1 et B tombent face à face, séparés par A. Le 6 est en B.",
        c: "D se replie vers le haut, au-dessus de A : il sera à côté du 1, pas en face. Dans une rangée de quatre, les faces opposées sont séparées par un carré : le 6 est en B.",
      },
    },
    gestes: [
      {
        bouton: "Replier le carton",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "À gauche, le dé replié : A devant, D dessus, B à droite ; le 1 est caché à gauche. À droite, le carton à plat, le 1 et B en couleur.",
          svg: pave(50, 150, 80, 80, 80) + texte(90, 115, "A", "gras") + texte(n(90 + 40 * K), n(70 - 40 * K + 4), "D", "gras")
            + poly([[130, 150], [130 + 80 * K, 150 - 80 * K], [130 + 80 * K, 70 - 80 * K], [130, 70]], "p") + texte(n(130 + 40 * K), n(110 - 40 * K + 4), "B", "gras")
            + texte(90, 166, "le 1 est caché à gauche")
            + patron([[0, 1, 1, "p"], [1, 1, "A"], [2, 1, "B", "p"], [3, 1, "C"], [1, 0, "D"], [1, 2, "E"]], 205, 40, 24),
        },
        texte: "Plie le carton : A devant, D dessus, E dessous, C derrière. Le 1 part à gauche, B à droite : face à face. Les autres couples sont A et C, D et E. Sur un dé, chaque couple fait 7.",
      },
      {
        bouton: "Essayer d'autres cartons",
        figure: {
          type: "dessin",
          vue: [320, 100],
          alt: "Quatre cartons de six carrés. La croix et deux rangées de trois décalées se plient en cube. Six carrés en ligne, ou un bloc de quatre carrés en carré, ne se plient pas.",
          svg: forme(CROIX, 2, 10, 15) + forme(TROIS_TROIS, 72, 17.5, 15) + forme(EN_LIGNE, 157, 25, 15, "gris") + forme(BLOC, 257, 17.5, 15, "gris")
            + texte(32, 82, "oui", "gras") + texte(109.5, 82, "oui", "gras") + texte(202, 82, "non", "gras") + texte(287, 82, "non", "gras"),
        },
        texte: "Le cube a onze patrons, tous de six carrés. Mais six carrés collés ne se plient pas toujours : en ligne, deux carrés tombent l'un sur l'autre ; un bloc de quatre carrés en carré non plus, car trois faces seulement se rejoignent à un coin.",
      },
      {
        bouton: "Déplier une boîte de céréales",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Une boîte de céréales dépliée : six rectangles, trois paires de rectangles égaux, chaque paire de sa couleur. À côté, la boîte repliée, dans les mêmes couleurs.",
          svg: `<rect class="eau" x="10" y="35" width="20" height="60"/><rect class="q" x="30" y="35" width="40" height="60"/><rect class="eau" x="70" y="35" width="20" height="60"/><rect class="q" x="90" y="35" width="40" height="60"/>`
            + `<rect class="jaune" x="30" y="15" width="40" height="20"/><rect class="jaune" x="30" y="95" width="40" height="20"/>`
            + pave(185, 125, 60, 90, 30, { devant: "q", dessus: "jaune", cote: "eau", cachees: false })
            + texte(70, 138, "le patron") + texte(220, 142, "la boîte"),
        },
        texte: "Un pavé se déplie pareil, en six rectangles : trois paires de rectangles égaux. Le devant et le dos, les deux côtés, le haut et le fond. Une boîte de céréales dépliée le montre.",
      },
    ],
    aRefaire: "Dessine une croix de six carrés de 5 cm sur du carton fin, ajoute de petits rabats pour la colle, découpe aux ciseaux et plie le long des traits. Avant de coller, dessine les points du dé sur le carton à plat, pour que les faces opposées fassent 7.",
    defis: [
      {
        type: "choix",
        consigne: "Sur ce carton, quelle face sera en face de E, une fois le cube replié ?",
        figure: {
          type: "dessin",
          vue: [320, 130],
          alt: "Six carrés : une rangée de quatre, A, B, C et D ; E au-dessus de A, au bout gauche ; F en dessous de D, au bout droit.",
          svg: patron([[0, 1, "A"], [1, 1, "B"], [2, 1, "C"], [3, 1, "D"], [0, 0, "E"], [3, 2, "F"]], 92, 13, 34),
        },
        reponses: [
          { id: "a", texte: "A, collée à E" },
          { id: "b", texte: "F, en bas, à l'autre bout" },
          { id: "c", texte: "C, deux carrés plus loin que A" },
        ],
        bonne: "b",
        relectures: {
          a: "A touche E par une arête : ils seront voisins, pas face à face. E se replie en couvercle au-dessus de la rangée ; le fond, c'est F.",
          b: "Oui. La rangée A, B, C, D fait le tour du cube ; E se replie en couvercle, F en fond. Le couvercle et le fond sont face à face.",
          c: "C est en face de A : dans la rangée de quatre, les faces opposées sont séparées par un carré. E, lui, devient le couvercle, et le fond est F.",
        },
      },
      {
        type: "nombre",
        consigne: "Le patron d'un cube de 5 cm d'arête : quelle surface de carton faut-il, sans les rabats, en centimètres carrés ?",
        attendu: 150,
        unite: "cm²",
        reussi: "Oui : six carrés de 5 cm sur 5 cm, 6 × 25 = 150 cm². Le patron a exactement l'aire de toutes les faces du cube.",
        rate: "Le patron, ce sont les six faces du cube posées à plat. Calcule l'aire d'une face, puis multiplie par 6.",
        indices: {
          "25": "25 cm², c'est une seule face, 5 × 5. Le patron en a six.",
          "125": "125 cm³, c'est le volume du cube, ce qu'il contient. Le carton, c'est la surface des six faces : 6 × 5 × 5.",
          "100": "Tu as compté quatre faces. Un cube en a six : n'oublie pas le dessus et le dessous.",
          "30": "30, c'est 6 × 5 : tu as multiplié par la longueur de l'arête. Une face est un carré d'aire 5 × 5 = 25 cm².",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège. Coche les cartons qui se replient en cube.",
        figure: {
          type: "dessin",
          vue: [320, 110],
          alt: "Quatre cartons de six carrés : a, une croix ; b, six carrés en ligne ; c, un escalier de deux, deux et deux carrés ; d, un bloc de quatre carrés en carré et deux de plus.",
          svg: forme(CROIX, 14, 18, 13) + forme(EN_LIGNE, 82, 31, 13) + forme(ESCALIER, 178, 18, 13) + forme(BLOC, 254, 24, 13)
            + texte(40, 90, "a", "gras") + texte(121, 90, "b", "gras") + texte(204, 90, "c", "gras") + texte(280, 90, "d", "gras"),
        },
        elements: [
          { id: "a", texte: "a, la croix" },
          { id: "b", texte: "b, six carrés en ligne" },
          { id: "c", texte: "c, l'escalier" },
          { id: "d", texte: "d, le bloc de quatre et deux de plus" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : la croix et l'escalier sont deux des onze patrons du cube. L'escalier surprend, mais plie-le : chaque marche devient une face. Six en ligne ou un bloc de quatre ne ferment jamais.",
        rate: "Six carrés en ligne font le tour deux fois ; un bloc de quatre carrés en carré ne se plie pas. Et l'escalier ? Imagine-le plié, marche après marche.",
      },
    ],
    mots: [
      { mot: "Le patron", texte: "La boîte dépliée à plat, d'un seul morceau : on la découpe le long de quelques arêtes, sans rien détacher." },
      { mot: "Les faces opposées", texte: "Sur le patron, deux faces opposées ne se touchent jamais. Dans une rangée de quatre, elles sont séparées par un carré." },
      { mot: "Onze pour un cube", texte: "Le cube a onze patrons, tous de six carrés. Six carrés en ligne ou un bloc de quatre carrés en carré ne se replient jamais en cube." },
    ],
  },

  // -------------------------------------------------------------------------------------
  maquette2: {
    accroche: [
      "Tu dois dessiner une boîte à chaussures, comme tu la vois, posée sur la table.",
      "La face de devant, c'est facile : un rectangle. Mais la boîte s'enfonce vers le fond, et ta feuille, elle, est plate.",
      "Les arêtes qui partent vers le fond, comment les tracer ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 190],
      alt: "Un rectangle, la face de devant de la boîte, et un point d'interrogation à chacun de ses coins du haut et en bas à droite.",
      svg: `<rect class="q" x="60" y="80" width="150" height="60"/>` + texte(60, 72, "?", "gras") + texte(210, 72, "?", "gras") + texte(222, 144, "?", "gras", "start")
        + texte(135, 162, "la face de devant"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Chacune dans sa direction, en éventail" },
        { id: "b", texte: "Toutes parallèles, dans la même direction" },
        { id: "c", texte: "Toutes droites vers le haut" },
      ],
      bonne: "b",
      relectures: {
        a: "En éventail, c'est la perspective des peintres, où tout file vers un point. Au collège, on dessine en perspective cavalière : les arêtes qui s'enfoncent sont toutes parallèles.",
        b: "Gagné. Dans la boîte, ces arêtes sont parallèles : sur le dessin aussi. On les trace dans la même direction, souvent à 45°, et plus courtes : c'est la perspective cavalière.",
        c: "Vers le haut, on dessinerait une boîte plus haute, pas plus profonde. Les arêtes qui s'enfoncent partent en biais, toutes parallèles : c'est la perspective cavalière.",
      },
    },
    gestes: [
      {
        bouton: "Tracer les fuyantes",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "La boîte de 30 cm sur 20 cm sur 12 cm en perspective cavalière : la face de devant en vrai, les arêtes vers le fond toutes parallèles, à 45°, de moitié.",
          svg: pave(50, 170, 150, 60, 100, { cachees: false }) + ligne(50, 110, 50 + 100 * K, 110 - 100 * K, "t t-accent epais")
            + ligne(200, 110, 200 + 100 * K, 110 - 100 * K, "t t-accent epais") + ligne(200, 170, 200 + 100 * K, 170 - 100 * K, "t t-accent epais")
            + texte(125, 188, "30 cm") + texte(27, 144, "12 cm") + texte(238, 160, "20 cm en vrai", "petit", "start") + texte(238, 174, "10 cm dessinés", "petit", "start"),
        },
        texte: "La face de devant garde sa vraie forme et sa vraie taille. Les arêtes qui s'enfoncent, les fuyantes, partent toutes dans la même direction, ici à 45°, et réduites de moitié : 20 cm de profondeur se dessinent comme 10 cm.",
      },
      {
        bouton: "Montrer les arêtes cachées",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "La même boîte, avec en pointillés les trois arêtes qu'on ne voit pas : elles partent du coin du fond, en bas à gauche.",
          svg: pave(50, 170, 150, 60, 100) + texte(135, 190, "en pointillés : les arêtes cachées"),
        },
        texte: "Trois arêtes se cachent derrière la boîte : on les trace en pointillés. Sans elles, on ne sait plus si on voit la boîte par-dessus ou par-dessous.",
      },
      {
        bouton: "Mesurer le dessin",
        figure: {
          type: "tableau",
          entetes: ["arête", "en vrai", "dessin au 1/5"],
          lignes: [["longueur", "30 cm", "6 cm"], ["hauteur", "12 cm", "2,4 cm"], ["profondeur", "20 cm", "2 cm, en biais"]],
          surligner: [[2, 2]],
          alt: "Un tableau. Au 1/5 : la longueur de 30 cm se dessine 6 cm, la hauteur de 12 cm, 2,4 cm, et la profondeur de 20 cm, 2 cm seulement, en biais.",
        },
        texte: "Au 1/5, la longueur et la hauteur se dessinent en vrai, à l'échelle : 6 cm et 2,4 cm. La profondeur, 20 cm, devrait faire 4 cm ; sur la fuyante, on en prend la moitié, 2 cm.",
      },
    ],
    aRefaire: "Pose une boîte à chaussures sur la table et dessine-la sur du papier quadrillé : la face de devant en vrai, en comptant les carreaux, puis les fuyantes en suivant les diagonales des carreaux. Ajoute les arêtes cachées en pointillés.",
    defis: [
      {
        type: "choix",
        consigne: "Un cube dessiné en perspective cavalière : quelles faces gardent leur vraie forme, un carré ?",
        reponses: [
          { id: "a", texte: "Celle de devant et celle de derrière" },
          { id: "b", texte: "Les six" },
          { id: "c", texte: "Seulement celle du dessus" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les faces de devant et de derrière sont face à toi : elles restent des carrés. Les quatre autres s'enfoncent vers le fond : sur le dessin, ce sont des parallélogrammes.",
          b: "Sur le dessin, les faces du dessus et des côtés sont penchées : des parallélogrammes, plus des carrés. Seules celles de devant et de derrière restent carrées.",
          c: "Le dessus s'enfonce vers le fond : sur le dessin, c'est un parallélogramme écrasé. Ce sont les faces de devant et de derrière qui restent carrées.",
        },
      },
      {
        type: "nombre",
        consigne: "Un cube de 4 cm d'arête, dessiné en perspective cavalière, fuyantes réduites de moitié. Combien mesure une fuyante sur le dessin, en centimètres ?",
        attendu: 2,
        unite: "cm",
        reussi: "Oui : 4 cm de profondeur, réduits de moitié, font 2 cm sur le dessin. Les arêtes de la face de devant, elles, mesurent bien 4 cm.",
        rate: "Une fuyante est une arête qui s'enfonce vers le fond. Elle mesure 4 cm en vrai ; sur le dessin, on la réduit de moitié.",
        indices: {
          "4": "4 cm, c'est la vraie longueur. Sur le dessin, une fuyante est réduite de moitié.",
          "8": "Tu as doublé. Réduire de moitié, c'est diviser par 2 : 4 ÷ 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège. Coche ce qui est vrai sur le dessin d'un pavé en perspective cavalière.",
        elements: [
          { id: "a", texte: "Les fuyantes sont parallèles entre elles" },
          { id: "b", texte: "Les arêtes cachées sont en pointillés" },
          { id: "c", texte: "Tous les angles droits restent droits" },
          { id: "d", texte: "La face de devant a ses vraies dimensions" },
          { id: "e", texte: "Les fuyantes gardent leur vraie longueur" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Les fuyantes sont parallèles, mais raccourcies ; la face de devant est en vrai ; et les angles des faces penchées ne sont plus droits sur le dessin, alors qu'ils le sont sur la boîte.",
        rate: "Regarde une face penchée sur le dessin, le dessus par exemple : ses angles sont-ils encore droits ? Et ses côtés qui s'enfoncent ont-ils leur vraie longueur ?",
      },
    ],
    mots: [
      { mot: "La perspective cavalière", texte: "Une façon de dessiner un solide sur une feuille : la face de devant en vraie grandeur, les autres de biais." },
      { mot: "Les fuyantes", texte: "Les arêtes qui s'enfoncent vers le fond : toutes parallèles, souvent à 45°, et raccourcies, souvent de moitié." },
      { mot: "Les arêtes cachées", texte: "Celles qu'on ne verrait pas : en pointillés. Elles disent de quel côté on regarde la boîte." },
    ],
  },

  // -------------------------------------------------------------------------------------
  maquette3: {
    accroche: [
      "Une mouche s'est posée dans une boîte en verre de 5 cm de long, 4 cm de large et 3 cm de haut.",
      "Sur la carte au trésor, deux nombres suffisaient pour dire où était une case.",
      "Pour dire où est la mouche, depuis un coin du fond, combien de nombres te faut-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 210],
      alt: "Une boîte en verre de 5 cm sur 4 cm sur 3 cm, en perspective, le coin O en bas à gauche devant. Une mouche vole à l'intérieur.",
      svg: BOITE + MOUCHE + LE_COIN_O + texte(135, 196, "5 cm") + texte(40, 138, "3 cm") + texte(250, 172, "4 cm", "petit", "start"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Deux, comme sur une carte" },
        { id: "b", texte: "Trois : en long, en large, en haut" },
        { id: "c", texte: "Un seul : sa distance au coin" },
      ],
      bonne: "b",
      relectures: {
        a: "Deux nombres disent au-dessus de quel point du fond est la mouche, mais pas à quelle hauteur elle vole : au fond, ou au plafond ? Il en faut un troisième.",
        b: "Gagné. Trois nombres : l'abscisse en long, l'ordonnée en large, l'altitude en haut. C'est le repérage dans un pavé droit.",
        c: "La distance au coin ne suffit pas : toutes les places à la même distance du coin forment un morceau de boule. Il faut trois nombres : en long, en large, en haut.",
      },
    },
    gestes: [
      {
        bouton: "Aller jusqu'à la mouche",
        figure: {
          type: "film", vue: [320, 210], duree: 4000,
          images: [
            BOITE + LE_COIN_O + MOUCHE,
            BOITE + LE_COIN_O + MOUCHE + marche(0),
            BOITE + LE_COIN_O + MOUCHE + marche(0) + marche(1),
            BOITE + LE_COIN_O + marche(0) + marche(1) + marche(2) + MOUCHE + texte(135, 204, "la mouche : (3 ; 1 ; 2)", "gras"),
          ],
          legendes: ["le coin O", "3 cm en long", "puis 1 cm en large", "puis 2 cm en haut"],
          alt: "Depuis le coin O, un trait de couleur avance de 3 cm en long, puis de 1 cm vers le fond, puis monte de 2 cm jusqu'à la mouche.",
        },
        texte: "Depuis le coin O, la mouche se rejoint en trois marches : 3 cm en long, puis 1 cm en large, puis 2 cm vers le haut. Ses coordonnées sont (3 ; 1 ; 2), toujours dans cet ordre : abscisse, ordonnée, altitude.",
      },
      {
        bouton: "Nommer les coins",
        figure: {
          type: "dessin",
          vue: [320, 210],
          alt: "La boîte et quelques coins avec leurs coordonnées : O (0 ; 0 ; 0), (5 ; 0 ; 0), (0 ; 0 ; 3), (5 ; 4 ; 0) et le coin opposé à O, (5 ; 4 ; 3).",
          svg: BOITE + LE_COIN_O + texte(60, 206, "(0 ; 0 ; 0)") + texte(210, 206, "(5 ; 0 ; 0)") + texte(40, 76, "(0 ; 0 ; 3)")
            + texte(enBoite(5, 4, 0)[0] + 5, enBoite(5, 4, 0)[1] + 4, "(5 ; 4 ; 0)", "petit", "start") + texte(enBoite(5, 4, 3)[0], enBoite(5, 4, 3)[1] - 8, "(5 ; 4 ; 3)", "gras"),
        },
        texte: "Chaque coin de la boîte a ses coordonnées. Le coin opposé à O est (5 ; 4 ; 3) : la longueur, la largeur, la hauteur. Tous les points du fond ont l'altitude 0, ceux du couvercle l'altitude 3.",
      },
    ],
    aRefaire: "Prends une boîte à chaussures et choisis un coin du fond comme origine. Suspends un bouchon à un fil, ou pose-le sur un petit tas de livres dedans, puis mesure à la règle sa place en long, en large et en haut. Donne tes trois nombres à quelqu'un : retrouve-t-il la place ?",
    defis: [
      {
        type: "choix",
        consigne: "Le point A est posé sur le couvercle de la boîte. Quelles sont ses coordonnées ?",
        figure: {
          type: "dessin",
          vue: [320, 210],
          alt: "La boîte de 5 sur 4 sur 3, graduée de 1 en 1 sur ses arêtes du haut. Le point A est sur le couvercle, à 1 en long et 2 vers le fond.",
          svg: BOITE + LE_COIN_O
            + [1, 2, 3, 4].map((k) => ligne(...enBoite(k, 0, 3), enBoite(k, 0, 3)[0], enBoite(k, 0, 3)[1] + 5, "t fin")).join("")
            + [1, 2, 3].map((k) => ligne(...enBoite(0, k, 3), enBoite(0, k, 3)[0] - 5, enBoite(0, k, 3)[1], "t fin")).join("")
            + ligne(...enBoite(0, 2, 3), ...enBoite(1, 2, 3), "d") + ligne(...enBoite(1, 0, 3), ...enBoite(1, 2, 3), "d")
            + `<circle class="e" cx="${n(enBoite(1, 2, 3)[0])}" cy="${n(enBoite(1, 2, 3)[1])}" r="4"/>` + texte(enBoite(1, 2, 3)[0] + 4, enBoite(1, 2, 3)[1] - 7, "A", "gras", "start"),
        },
        reponses: [
          { id: "a", texte: "(1 ; 2 ; 3)" },
          { id: "b", texte: "(1 ; 3 ; 2)" },
          { id: "c", texte: "(3 ; 2 ; 1)" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 1 en long, 2 en large, et l'altitude du couvercle, 3. Dans cet ordre : abscisse, ordonnée, altitude.",
          b: "Tu as échangé la largeur et la hauteur. A est sur le couvercle : son altitude est 3, le dernier nombre. Ses coordonnées sont (1 ; 2 ; 3).",
          c: "Tu as lu les nombres à l'envers. L'ordre est toujours le même : en long, en large, en haut. A est en (1 ; 2 ; 3).",
        },
      },
      {
        type: "nombre",
        consigne: "La mouche est en (3 ; 1 ; 2). Elle monte tout droit jusqu'au couvercle de la boîte, haute de 3 cm. De combien de centimètres s'élève-t-elle ?",
        attendu: 1,
        unite: "cm",
        reussi: "Oui : elle part de l'altitude 2 et arrive à l'altitude 3, celle du couvercle : 3 − 2 = 1 cm. Ses deux autres coordonnées ne changent pas : elle arrive en (3 ; 1 ; 3).",
        rate: "Monter tout droit ne change que le troisième nombre, l'altitude. De combien passe-t-il, de 2 à la hauteur du couvercle ?",
        indices: {
          "3": "3, c'est l'altitude du couvercle, pas la montée : la mouche partait déjà de l'altitude 2.",
          "5": "Tu as ajouté 2 et 3. Elle part de l'altitude 2 et arrive à 3 : la montée est 3 − 2.",
          "2": "2 est son altitude de départ. Elle monte jusqu'à 3 : de combien s'élève-t-elle ?",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une mouche est en (2 ; 3 ; 1), une autre en (3 ; 2 ; 1). Sont-elles au même endroit ?",
        reponses: [
          { id: "a", texte: "Oui : ce sont les mêmes nombres" },
          { id: "b", texte: "Non : l'ordre des nombres compte" },
          { id: "c", texte: "Oui : elles sont à la même altitude" },
        ],
        bonne: "b",
        relectures: {
          a: "Les mêmes nombres, mais pas dans le même ordre : la première est à 2 en long et 3 en large, la seconde à 3 en long et 2 en large. Deux places différentes.",
          b: "Oui. La même altitude, 1, mais la longueur et la largeur sont échangées : 2 en long et 3 en large pour l'une, 3 en long et 2 en large pour l'autre.",
          c: "La même altitude, 1, les met à la même hauteur, pas au même endroit : l'une est à 2 en long, l'autre à 3. L'ordre des nombres compte.",
        },
      },
    ],
    mots: [
      { mot: "Abscisse, ordonnée, altitude", texte: "Trois nombres situent un point dans un pavé droit : en long, en large, en haut, toujours dans cet ordre, depuis un coin choisi, l'origine." },
      { mot: "L'altitude", texte: "Le troisième nombre, la hauteur au-dessus du fond. Tous les points du fond ont l'altitude 0." },
      { mot: "L'ordre compte", texte: "(2 ; 3 ; 1) et (3 ; 2 ; 1) ne sont pas le même point : la longueur et la largeur y sont échangées." },
    ],
  },

  // -------------------------------------------------------------------------------------
  maquette4: {
    accroche: [
      "Un cornet de glace en carton : une ouverture de 3 cm de rayon, un bord de 12 cm de la pointe à l'ouverture.",
      "Tu le coupes le long d'un trait droit, de l'ouverture jusqu'à la pointe, et tu l'aplatis sur la table.",
      "Quelle forme obtiens-tu ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 190],
      alt: "Un cornet, pointe en bas, son ouverture ronde de 3 cm de rayon en haut, son bord de 12 cm. Un trait rouge en pointillés va de l'ouverture à la pointe.",
      svg: cone(110, 40, R_CORNET, H_CORNET) + ligne(110, 40, 140, 40) + ligne(140, 40, 110, 40 + H_CORNET, "d t-rouge epais")
        + texte(125, 24, "3 cm") + texte(132, 110, "12 cm", "petit", "start") + texte(250, 105, "à plat ?", "gras"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un triangle, comme de profil" },
        { id: "b", texte: "Une part de disque, comme une part de pizza" },
        { id: "c", texte: "Un disque entier" },
      ],
      bonne: "b",
      relectures: {
        a: "De profil, le cornet ressemble à un triangle. Mais son ouverture est ronde : à plat, le bord devient un arc de cercle. Le cornet déplié est une part de disque.",
        b: "Gagné. Tout le bord de l'ouverture est à 12 cm de la pointe : à plat, il dessine un arc de cercle de rayon 12 cm. Le cornet déplié est une part de disque.",
        c: "Un disque entier ne se referme pas en cornet : il faut en retirer une part pour que les deux bords se rejoignent. Le cornet déplié est une part de disque, de rayon 12 cm.",
      },
    },
    gestes: [
      {
        bouton: "Déplier le cornet",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Un quart de disque de rayon 12 cm, son arc en couleur, et le rond de l'ouverture, de rayon 3 cm, posé contre l'arc. À droite, le cornet replié.",
          svg: `<path class="q" d="M60 170L60 50A120 120 0 0 1 180 170Z"/><path class="t t-accent epais" d="M60 50A120 120 0 0 1 180 170"/>`
            + `<circle class="c" cx="${n(60 + 150 * Math.SQRT1_2)}" cy="${n(170 - 150 * Math.SQRT1_2)}" r="30"/>` + texte(60 + 150 * Math.SQRT1_2, 174 - 150 * Math.SQRT1_2, "3 cm")
            + texte(52, 114, "12 cm", "petit", "end") + texte(176, 116, "arc : 18,8 cm", "petit", "start")
            + cone(272, 70, 15, 58) + texte(272, 150, "replié"),
        },
        texte: "Chaque point du bord est à 12 cm de la pointe : à plat, il dessine un arc de cercle de rayon 12 cm. L'arc a la longueur du tour de l'ouverture : 2 × π × 3 ≈ 18,8 cm. Le rond de l'ouverture complète le patron.",
      },
      {
        bouton: "Calculer la part",
        figure: {
          type: "tableau",
          entetes: ["", "le disque entier", "le cornet déplié"],
          lignes: [["rayon", "12 cm", "12 cm"], ["tour ou arc", "≈ 75,4 cm", "≈ 18,8 cm"], ["angle", "360°", "90°"]],
          surligner: [[2, 2]],
          alt: "Un tableau. Le disque de rayon 12 cm a un tour d'environ 75,4 cm et un angle de 360°. Le cornet déplié a un arc d'environ 18,8 cm, le quart, et un angle de 90°.",
        },
        texte: "Le disque entier de rayon 12 cm a un tour de 2 × π × 12 ≈ 75,4 cm. L'arc du cornet n'en fait que 18,8 cm : le quart, car 3 est le quart de 12. La part est un quart de disque : 360° ÷ 4 = 90°.",
      },
      {
        bouton: "Déplier une pyramide",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "À gauche, le patron d'une pyramide à base carrée : un carré, et un triangle sur chacun de ses quatre côtés. À droite, la pyramide repliée, ses arêtes cachées en pointillés.",
          svg: `<rect class="c" x="75" y="80" width="50" height="50"/>` + poly([[75, 80], [125, 80], [100, 35]], "q") + poly([[75, 130], [125, 130], [100, 175]], "q")
            + poly([[75, 80], [75, 130], [30, 105]], "q") + poly([[125, 80], [125, 130], [170, 105]], "q")
            + poly([[220, 160], [280, 160], [250 + 30 * K, 80]], "q") + poly([[280, 160], [280 + 60 * K, 160 - 60 * K], [250 + 30 * K, 80]], "c")
            + ligne(220, 160, 220 + 60 * K, 160 - 60 * K, "d") + ligne(220 + 60 * K, 160 - 60 * K, 280 + 60 * K, 160 - 60 * K, "d") + ligne(220 + 60 * K, 160 - 60 * K, 250 + 30 * K, 80, "d")
            + texte(100, 194, "le patron") + texte(258, 194, "la pyramide"),
        },
        texte: "Une pyramide à base carrée se déplie en un carré et quatre triangles, un par côté de la base. Repliés, les quatre triangles montent vers le même sommet. Une pyramide à base triangulaire : un triangle, et trois autour.",
      },
    ],
    aRefaire: "Trace au compas un cercle de 12 cm de rayon sur une feuille, et découpe aux ciseaux un quart du disque. Roule-le pour que ses deux bords droits se rejoignent, sans qu'ils se chevauchent, et fixe-les avec du ruban adhésif. Mesure l'ouverture du cornet : son rayon fait-il 3 cm ?",
    defis: [
      {
        type: "nombre",
        consigne: "Le patron d'une pyramide à base carrée : combien de faces, en tout ?",
        attendu: 5,
        reussi: "Oui : la base carrée, et quatre triangles, un par côté de la base. Cinq faces.",
        rate: "Compte la base, puis un triangle sur chacun de ses côtés.",
        indices: {
          "4": "Tu as compté les quatre triangles. N'oublie pas la base carrée, sur laquelle la pyramide est posée.",
          "6": "Six faces, c'est le cube. La pyramide à base carrée a sa base et un triangle par côté.",
          "8": "8, c'est le nombre d'arêtes : quatre autour de la base, quatre qui montent au sommet. Les faces sont la base et les quatre triangles.",
        },
      },
      {
        type: "choix",
        consigne: "Un cornet a une ouverture de 5 cm de rayon et un bord de 10 cm. Déplié, quelle part de disque donne-t-il ?",
        reponses: [
          { id: "a", texte: "Un quart de disque" },
          { id: "b", texte: "Un demi-disque" },
          { id: "c", texte: "Un tiers de disque" },
        ],
        bonne: "b",
        relectures: {
          a: "Le quart, c'était pour 3 cm de rayon et 12 cm de bord. Ici, 5 est la moitié de 10 : l'arc fait la moitié du tour du grand disque. Un demi-disque.",
          b: "Oui : le rayon de l'ouverture, 5 cm, est la moitié du bord, 10 cm. L'arc fait la moitié du tour du disque de rayon 10 cm : un demi-disque, un angle de 180°.",
          c: "Pour un tiers, il faudrait que le rayon soit le tiers du bord. Ici, 5 est la moitié de 10 : la part est un demi-disque.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Le cornet de la scène, 3 cm de rayon et 12 cm de bord : quelle est la longueur de l'arc de sa part de disque, en centimètres, au dixième près ?",
        attendu: 18.8,
        tolerance: 0.1,
        unite: "cm",
        reussi: "Oui : l'arc a la longueur du tour de l'ouverture, 2 × π × 3 ≈ 18,8 cm. Le rayon de 12 cm donne la courbure de l'arc, pas sa longueur.",
        rate: "L'arc, une fois roulé, devient le bord rond de l'ouverture. Sa longueur est donc le tour d'un cercle de 3 cm de rayon.",
        indices: {
          "75.4": "75,4 cm, c'est le tour du disque entier de rayon 12 cm. L'arc n'en est qu'une part : il a la longueur du tour de l'ouverture, 2 × π × 3.",
          "9.4": "Tu as calculé π × 3 : c'est la moitié du tour. Le tour d'un cercle est 2 × π × rayon.",
          "28.3": "π × 3 × 3, c'est l'aire du rond de l'ouverture. L'arc est une longueur : 2 × π × 3.",
        },
      },
    ],
    mots: [
      { mot: "Le patron d'un cône", texte: "Un disque pour la base, et une part de disque pour le reste. Le rayon de la part est le bord du cône, de la pointe à l'ouverture." },
      { mot: "L'arc et le tour", texte: "L'arc de la part a la longueur du tour de la base, 2 × π × r : c'est lui qui se referme en rond." },
      { mot: "Le patron d'une pyramide", texte: "Sa base, et un triangle par côté de la base. Repliés, tous les triangles se rejoignent au même sommet." },
    ],
  },

  // -------------------------------------------------------------------------------------
  maquette5: {
    accroche: [
      "Sur la planche : un pavé de fromage, une bûche ronde, et une boule de mozzarella.",
      "Un coup de couteau bien droit dans chacun, et tu regardes la face coupée.",
      "Lequel donne toujours un disque, quel que soit le coup de couteau ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 190],
      alt: "Sur une planche : un pavé, une bûche ronde couchée et une boule.",
      svg: `<rect class="gris" x="10" y="150" width="300" height="12"/>` + pave(18, 150, 72, 64, 60, { cachees: false })
        + `<path class="c" d="M127 96H205A11 27 0 0 1 205 150H127Z"/><ellipse class="c" cx="127" cy="123" rx="11" ry="27"/>`
        + `<circle class="c" cx="264" cy="108" r="42"/>`
        + texte(62, 180, "le pavé") + texte(166, 180, "la bûche") + texte(264, 180, "la boule"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le pavé" },
        { id: "b", texte: "La bûche ronde" },
        { id: "c", texte: "La boule" },
      ],
      bonne: "c",
      relectures: {
        a: "Un pavé coupé bien droit donne un rectangle, et coupé en biais près d'un coin, un triangle : jamais un disque. Seule la boule donne toujours un disque.",
        b: "La bûche coupée en rondelles donne bien des disques. Mais coupée dans sa longueur, elle donne un rectangle. Seule la boule donne toujours un disque.",
        c: "Gagné. Où que passe le couteau, la face coupée d'une boule est un disque : grand près du centre, petit près du bord.",
      },
    },
    gestes: [
      {
        bouton: "Couper la bûche de deux façons",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Deux bûches debout. La première coupée à l'horizontale : la tranche est un disque. La seconde coupée en long, par son axe : la tranche est un rectangle.",
          svg: cylindre(90, 40, 40, 110) + `<ellipse class="p" cx="90" cy="95" rx="40" ry="12"/>`
            + cylindre(230, 40, 40, 110) + `<rect class="p" x="190" y="40" width="80" height="110"/>` + `<ellipse class="c" cx="230" cy="40" rx="40" ry="12"/>`
            + texte(90, 180, "en rondelle : un disque") + texte(230, 180, "en long : un rectangle"),
        },
        texte: "Une bûche ronde, c'est un cylindre. Coupé parallèlement à sa base, il donne un disque, de la taille de la base. Coupé en long, par son axe, il donne un rectangle : la hauteur sur le diamètre.",
      },
      {
        bouton: "Couper la boule",
        figure: {
          type: "film", vue: [320, 200], duree: 4500,
          images: [bouleCoupee(0), bouleCoupee(3), bouleCoupee(4)],
          legendes: ["à 0 cm du centre", "à 3 cm du centre", "à 4 cm du centre"],
          alt: "Une boule de 5 cm de rayon, tranchée de plus en plus haut. À droite, la tranche vue d'en haut : un disque de rayon 5 cm, puis 4 cm, puis 3 cm.",
        },
        texte: "Une boule de 5 cm de rayon, coupée par son centre, donne un disque de 5 cm de rayon. Coupée à 3 cm du centre, un disque de 4 cm : Pythagore, 3² + 4² = 5². Plus la coupe s'éloigne du centre, plus le disque est petit.",
      },
      {
        bouton: "Couper le pavé",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Deux pavés. Le premier coupé parallèlement à sa face de devant : la tranche est un rectangle. Le second, un coin coupé en biais : la tranche est un triangle.",
          svg: pave(20, 150, 100, 70, 80) + poly([[20 + 40 * K, 150 - 40 * K], [120 + 40 * K, 150 - 40 * K], [120 + 40 * K, 80 - 40 * K], [20 + 40 * K, 80 - 40 * K]], "p")
            + pave(180, 150, 100, 70, 80) + poly([[245, 80], [280, 105], [280 + 35 * K, 80 - 35 * K]], "rouge")
            + texte(85, 180, "un rectangle") + texte(245, 180, "un triangle"),
        },
        texte: "Un pavé coupé parallèlement à une face donne un rectangle de la taille de cette face. Un coup de biais près d'un coin enlève une petite pyramide : la tranche est un triangle.",
      },
    ],
    aRefaire: "Fais un pavé, un rouleau et une boule en pâte à modeler, et tranche-les avec un couteau en plastique ou un fil bien tendu : droit, puis en biais. Dessine chaque face coupée. Arrives-tu à tirer un triangle du pavé ? Et autre chose qu'un rond de la boule ?",
    defis: [
      {
        type: "choix",
        consigne: "Un cylindre debout est coupé par un plan vertical qui passe par son axe. Quelle est la section ?",
        reponses: [
          { id: "a", texte: "Un disque" },
          { id: "b", texte: "Un rectangle" },
          { id: "c", texte: "Un triangle" },
        ],
        bonne: "b",
        relectures: {
          a: "Le disque, c'est une coupe parallèle à la base, à l'horizontale. Coupé à la verticale par son axe, le cylindre donne un rectangle : sa hauteur sur son diamètre.",
          b: "Oui : un rectangle, haut comme le cylindre et large comme son diamètre.",
          c: "Le triangle, c'est le cône coupé par son axe. Le cylindre garde la même largeur de bas en haut : sa section par l'axe est un rectangle.",
        },
      },
      {
        type: "nombre",
        consigne: "Une boule de 13 cm de rayon est coupée par un plan à 5 cm de son centre. Quel est le rayon du disque obtenu, en centimètres ?",
        attendu: 12,
        unite: "cm",
        reussi: "Oui : le centre de la boule, le centre du disque et un point du bord forment un triangle rectangle. 13² − 5² = 169 − 25 = 144, et √144 = 12 cm.",
        rate: "Le rayon de la boule, 13 cm, est l'hypoténuse d'un triangle rectangle dont un côté est la distance au centre, 5 cm. L'autre côté est le rayon cherché : Pythagore.",
        indices: {
          "13": "13 cm, c'est le rayon de la boule : on l'obtient en coupant par le centre. Ici, la coupe est à 5 cm du centre, le disque est plus petit.",
          "8": "13 − 5 = 8 : on ne soustrait pas les longueurs, mais leurs carrés. 13² − 5² = 144, puis la racine carrée.",
          "144": "144, c'est le carré du rayon. Il reste à prendre sa racine carrée.",
          "18": "13 + 5 = 18 : plus grand que la boule elle-même. Le disque est plus petit que 13 cm : Pythagore, 13² − 5².",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège. Coche les sections qu'on peut obtenir en coupant un cube par un plan.",
        elements: [
          { id: "a", texte: "Un carré" },
          { id: "b", texte: "Un rectangle qui n'est pas un carré" },
          { id: "c", texte: "Un triangle" },
          { id: "d", texte: "Un disque" },
          { id: "e", texte: "Un hexagone, six côtés" },
        ],
        bonnes: ["a", "b", "c", "e"],
        reussi: "Oui. Le carré, parallèlement à une face ; le rectangle, par deux arêtes opposées ; le triangle, près d'un coin ; l'hexagone, par le milieu de six arêtes. Jamais un disque : le cube n'a pas de bord rond.",
        rate: "Un plan qui coupe un cube donne toujours une figure aux côtés droits. Pense aussi aux coupes en biais : par deux arêtes opposées, près d'un coin, en plein milieu.",
      },
    ],
    mots: [
      { mot: "La section", texte: "La face qu'on obtient en coupant un solide par un plan : une figure plane." },
      { mot: "Cylindre et pavé", texte: "Coupés parallèlement à la base ou à une face, ils donnent la même figure que cette face : un disque pour le cylindre, un rectangle pour le pavé." },
      { mot: "La boule", texte: "Toujours un disque. Coupée à une distance d de son centre, une boule de rayon R donne un disque de rayon r, avec r² + d² = R²." },
    ],
  },

  // -------------------------------------------------------------------------------------
  maquette6: {
    accroche: [
      "Un drone photographie un objet posé dans la cour, juste au-dessus de lui : sur la photo, un rond.",
      "Ton ami, au sol, le regarde de face : il voit un triangle.",
      "Quel est cet objet ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Deux photos. À gauche, vu d'en haut : un rond. À droite, vu de face : un triangle.",
      svg: `<rect class="c" x="20" y="25" width="120" height="105"/><circle class="q" cx="80" cy="77" r="35"/>`
        + `<rect class="c" x="180" y="25" width="120" height="105"/>` + poly([[210, 115], [240, 40], [270, 115]], "q")
        + texte(80, 152, "vu d'en haut") + texte(240, 152, "vu de face"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un cylindre" },
        { id: "b", texte: "Un cône" },
        { id: "c", texte: "Une pyramide à base carrée" },
      ],
      bonne: "b",
      relectures: {
        a: "Le cylindre donne bien un rond vu d'en haut. Mais de face, il montre un rectangle, pas un triangle. Le rond d'en haut et le triangle de face, c'est le cône.",
        b: "Gagné. Un cône debout : de face, un triangle ; d'en haut, un rond, avec sa pointe au milieu.",
        c: "La pyramide donne bien un triangle de face. Mais vue d'en haut, elle montre un carré, pas un rond. Le rond d'en haut et le triangle de face, c'est le cône.",
      },
    },
    gestes: [
      {
        bouton: "Faire le tour du cône",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Un cône debout, et ses trois vues : de face, un triangle ; de dessus, un rond avec sa pointe au milieu ; de côté, le même triangle.",
          svg: cone(60, 150, 34, -100, "c") + poly([[115, 150], [140, 60], [165, 150]], "q")
            + `<circle class="q" cx="210" cy="110" r="28"/><circle class="e" cx="210" cy="110" r="3"/>` + poly([[255, 150], [280, 60], [305, 150]], "q")
            + texte(60, 176, "le cône") + texte(140, 176, "de face") + texte(210, 176, "de dessus") + texte(280, 176, "de côté"),
        },
        texte: "Regardé bien en face, de dessus ou de côté, un solide donne trois dessins à plat : ses vues. Le cône debout : un triangle de face et de côté, un rond de dessus, avec la pointe au milieu.",
      },
      {
        bouton: "Comparer les solides",
        figure: {
          type: "tableau",
          entetes: ["solide", "de face", "de dessus"],
          lignes: [["cylindre debout", "rectangle", "disque"], ["cône debout", "triangle", "disque"], ["pyramide", "triangle", "carré"], ["pavé", "rectangle", "rectangle"], ["boule", "disque", "disque"]],
          surligner: [[1, 1], [1, 2]],
          alt: "Un tableau des vues de face et de dessus : cylindre, rectangle et disque ; cône, triangle et disque ; pyramide, triangle et carré ; pavé, deux rectangles ; boule, deux disques.",
        },
        texte: "Deux solides peuvent avoir la même vue de face : le cône et la pyramide montrent un triangle. C'est la vue de dessus qui les sépare : un disque pour l'un, un carré pour l'autre. Il faut souvent deux vues.",
      },
      {
        bouton: "Empiler des cubes",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Quatre cubes : trois en rangée et un posé sur le premier. De face, un L ; de dessus, trois carrés en ligne ; de côté, deux carrés l'un sur l'autre.",
          svg: cube(12, 150, 40) + cube(52, 150, 40) + cube(92, 150, 40) + cube(12, 110, 40)
            + patron([[0, 1, null], [1, 1, null], [2, 1, null], [0, 0, null]], 166, 118, 16, "q")
            + patron([[0, 0, null], [1, 0, null], [2, 0, null]], 226, 134, 16, "q")
            + patron([[0, 0, null], [0, 1, null]], 290, 118, 16, "q")
            + texte(76, 176, "l'empilement") + texte(190, 176, "de face") + texte(250, 176, "dessus") + texte(298, 176, "côté"),
        },
        texte: "Avec des cubes empilés, trois en rangée et un posé sur le premier : de face, un L ; de dessus, trois carrés en ligne, car le cube du haut cache celui du dessous ; de côté, deux carrés l'un sur l'autre.",
      },
    ],
    aRefaire: "Pose un verre, un entonnoir et un rouleau d'essuie-tout sur la table. Regarde-les à hauteur d'œil, puis bien au-dessus, et dessine chaque vue. Montre seulement tes dessins à quelqu'un : retrouve-t-il les objets ?",
    defis: [
      {
        type: "choix",
        consigne: "Vu de face, un rectangle ; vu de dessus, un disque. Quel solide ?",
        reponses: [
          { id: "a", texte: "Un cylindre debout" },
          { id: "b", texte: "Un cône debout" },
          { id: "c", texte: "Une boule" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : le cylindre debout montre un rectangle de face, haut comme lui et large comme son diamètre, et un disque de dessus.",
          b: "Le cône montre un disque de dessus, mais un triangle de face, car il se resserre jusqu'à sa pointe. Un rectangle de face, c'est le cylindre.",
          c: "La boule montre un disque de partout, de face aussi. Un rectangle de face et un disque de dessus, c'est le cylindre debout.",
        },
      },
      {
        type: "nombre",
        consigne: "Un empilement de cubes : de face, deux colonnes, celle de gauche haute de deux cubes, celle de droite d'un seul ; de dessus, un carré de quatre cubes. Combien de cubes, au moins ?",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "Deux vues. De face : à gauche une colonne de deux carrés, à droite un seul carré. De dessus : quatre carrés en carré.",
          svg: patron([[0, 0, null], [0, 1, null], [1, 1, null]], 70, 55, 26, "q") + patron([[0, 0, null], [1, 0, null], [0, 1, null], [1, 1, null]], 200, 55, 26, "q")
            + texte(96, 140, "de face") + texte(226, 140, "de dessus"),
        },
        attendu: 5,
        reussi: "Oui : quatre cubes au sol, pour les quatre carrés vus de dessus, et un cinquième sur l'un des deux cubes de gauche, pour la colonne de deux vue de face.",
        rate: "La vue de dessus dit combien de piles il y a ; la vue de face, la hauteur la plus grande à gauche et à droite. Combien de piles de gauche doivent monter à deux ?",
        indices: {
          "4": "Quatre cubes ne montent nulle part à deux étages. Or, de face, la colonne de gauche a deux cubes de haut.",
          "6": "6, c'est le plus possible, si les deux piles de gauche montent à deux. Mais une seule suffit pour la vue de face : au moins 5.",
          "3": "3, ce sont les carrés de la vue de face. Mais de dessus, on voit quatre piles : il y a au moins un cube dans chacune.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Deux solides ont la même vue de face, un carré, et la même vue de dessus, un carré. Sont-ils forcément le même solide ?",
        reponses: [
          { id: "a", texte: "Oui : c'est forcément un cube" },
          { id: "b", texte: "Non : ce peut être un cylindre couché" },
          { id: "c", texte: "Non : ce peut être une pyramide" },
        ],
        bonne: "b",
        relectures: {
          a: "Un cylindre couché, aussi long que large, montre un carré de face et un carré de dessus. Seule la vue de côté le trahit : un disque.",
          b: "Oui. Un cylindre couché, aussi long que son diamètre, montre un carré de face et de dessus, comme le cube. De côté, il montre un disque : il fallait la troisième vue.",
          c: "La pyramide montre bien un carré de dessus, mais un triangle de face. Le piège, c'est le cylindre couché : un carré de face et de dessus, un disque de côté.",
        },
      },
    ],
    mots: [
      { mot: "Les vues", texte: "Ce qu'on voit d'un solide en le regardant bien en face : de face, de dessus, de côté. Chacune est une figure plane." },
      { mot: "Deux vues au moins", texte: "Une seule vue ne suffit pas : le cône et la pyramide ont la même vue de face, un triangle." },
      { mot: "La troisième vue", texte: "Parfois deux ne suffisent pas : le cube et le cylindre couché montrent un carré de face et de dessus. De côté, le cylindre montre un disque." },
    ],
  },
};
