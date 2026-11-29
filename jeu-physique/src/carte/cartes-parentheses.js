/*
  LES CARTES DE L'ÎLE « LES PARENTHÈSES »
  =======================================
  Décision de Jérôme du 27 novembre 2026 : une carte à collectionner par compétence
  validée, rangée dans un album comme celles du Chimiodex. Ébauche validée le 29 novembre.

  Onze cartes, une par étape de l'île. Chacune a deux faces.
    Le recto : la famille du geste (« Développer »), le numéro de l'étape, son pictogramme,
               son titre sur la carte du jeu, et le nom du geste (« la distributivité »).
    Le verso : la règle écrite, une FIGURE D'AIRE qui la montre, et une phrase qui dit ce
               que la figure montre. Toute l'île tient la même image : un champ, ses
               clôtures, et son aire comptée de deux façons.

  QUI GAGNE UNE CARTE ? Celui dont l'étape est dorée, donc dont l'appli de la famille a
  validé la compétence. La carte ne tient AUCUN second compte : cartesGagnees() relit ce que
  dit l'hôte, par etapesDorees() (voir parentheses.js). Rien n'est rangé dans le carnet du
  jeu. Sans l'appli autour, il n'y a donc pas de carte gagnée.

  COMMENT UNE FORMULE EST-ELLE ÉCRITE ? En maths, les lettres s'écrivent en italique et le
  reste droit : « k(a + b) ». Ici, une formule est une simple suite de caractères, et la
  fonction morceauxDeMaths() la découpe en morceaux, italiques ou non. L'écran les pose un
  par un, comme du texte : aucune balise n'est fabriquée à partir de ces phrases.
  Deux petits codes, dans les textes de ce fichier :
    {quand}  : des mots entre accolades restent droits (ce ne sont pas des lettres de calcul) ;
    $ka$     : dans une phrase, un bout entre dollars est une formule.

  Les figures, elles, sont des dessins (du SVG, un dessin décrit par du texte). Elles sont
  fabriquées ici, par le programme, à partir de nombres et des textes de ce fichier.

  Logique pure : rien ici ne touche à l'écran ni au réseau. Vérifié par cartes-parentheses.test.js.
*/
import { EPISODE } from "./episodes.js";
import { ETAPES_DES_PARENTHESES, etapesDorees } from "./parentheses.js";

// ---- Les couleurs des figures ------------------------------------------------------------
// Celles de la carte imprimée : elles ne suivent pas le thème, comme les cartes du Chimiodex.
const ENCRE = "#141210";
const GRIS = "#6b6156";
const BLANC = "#fffdf7";
const ILE = "#d1495b";         // le rouge de l'île : le côté partagé, la clôture qui compte
const ILE_TEXTE = "#a12c3d";   // le même rouge, assez sombre pour être lu
const ROSE = "#f3aab2";
const JAUNE = "#f9d976";
const BLEU = "#a9cdea";
const VERT = "#bfe0bd";

// La taille du cadre dans lequel toutes les figures sont tracées.
export const LARGEUR_DE_LA_FIGURE = 640;
export const HAUTEUR_DE_LA_FIGURE = 390;

// ---- Écrire des maths --------------------------------------------------------------------

/**
  Découpe une formule en morceaux, italiques ou non.
  Reçoit : une suite de caractères, par exemple "k(a + b) = ka + kb" ou "{quand} A = 0".
  Renvoie : une liste de { texte, italique }. Les lettres sont en italique ; les chiffres,
            les signes et les mots entre accolades restent droits. Les accolades ne sont
            pas rendues. Deux morceaux voisins de même style sont réunis.
*/
export function morceauxDeMaths(formule) {
  const morceaux = [];
  const ajouter = (texte, italique) => {
    if (texte === "") return;
    const dernier = morceaux[morceaux.length - 1];
    if (dernier && dernier.italique === italique) dernier.texte += texte;
    else morceaux.push({ texte, italique });
  };
  // On coupe d'abord aux accolades : un bout sur deux est un mot à laisser droit.
  for (const bout of formule.split(/(\{[^}]*\})/)) {
    if (bout.startsWith("{")) { ajouter(bout.slice(1, -1), false); continue; }
    // Puis on sépare les suites de lettres de tout le reste.
    for (const part of bout.split(/([a-zA-Z]+)/)) ajouter(part, /^[a-zA-Z]+$/.test(part));
  }
  return morceaux;
}

/**
  Découpe une phrase en texte courant et en formules.
  Reçoit : une phrase où chaque formule est entre dollars : "Son aire est $ka$ plus $kb$."
  Renvoie : une liste de { texte, formule }. Pour du texte courant, formule vaut null. Pour
            une formule, formule est la liste de ses morceaux (voir morceauxDeMaths) et
            texte la même formule écrite d'un trait.
*/
export function morceauxDePhrase(phrase) {
  return phrase.split(/\$([^$]+)\$/).map((bout, i) => {
    if (i % 2 === 0) return { texte: bout, formule: null };
    const formule = morceauxDeMaths(bout);
    return { texte: formule.map((m) => m.texte).join(""), formule };
  }).filter((morceau) => morceau.texte !== "");
}

// ---- Les outils de dessin des figures ----------------------------------------------------

// Dans un dessin, les trois signes qui ont un sens pour le navigateur sont remplacés par
// leur nom : un texte ne peut donc jamais ouvrir une balise.
const sur = (texte) => texte.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Une formule écrite dans un dessin : les lettres en italique.
const maths = (formule) => morceauxDeMaths(formule)
  .map((m) => (m.italique ? `<tspan font-style="italic">${sur(m.texte)}</tspan>` : sur(m.texte))).join("");

// Un rectangle : une parcelle. o.trait, o.epais et o.tirets changent son contour.
const rect = (x, y, l, h, fond, o = {}) =>
  `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${fond}" stroke="${o.trait ?? ENCRE}" stroke-width="${o.epais ?? 4}"`
  + (o.tirets ? ` stroke-dasharray="${o.tirets}"` : "") + ` stroke-linejoin="round"/>`;

// Un texte, centré sur le point (x, y) sauf si o.ancre dit autre chose. o.halo est une
// couleur : le texte est alors bordé de cette couleur, pour rester lisible sur des hachures.
const texte = (x, y, formule, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.taille ?? 30}" font-weight="${o.graisse ?? 700}" text-anchor="${o.ancre ?? "middle"}"`
  + ` dominant-baseline="central" fill="${o.encre ?? ENCRE}"` + (o.tourne ? ` transform="rotate(${o.tourne} ${x} ${y})"` : "")
  + (o.halo ? ` paint-order="stroke" stroke="${o.halo}" stroke-width="8" stroke-linejoin="round"` : "")
  + `>${maths(formule)}</text>`;

// Un trait droit.
const trait = (x1, y1, x2, y2, o = {}) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${o.trait ?? ENCRE}" stroke-width="${o.epais ?? 4}" stroke-linecap="round"`
  + (o.tirets ? ` stroke-dasharray="${o.tirets}"` : "") + `/>`;

// Une cote : un trait fin entre deux butées, et le nom de la longueur à côté.
// Horizontale si y1 = y2 (le nom au-dessus, ou en dessous avec o.bas), verticale sinon
// (le nom à gauche, ou à droite avec o.droite).
function cote(x1, y1, x2, y2, nom, o = {}) {
  const fin = { epais: 2.5, trait: GRIS };
  if (y1 === y2) {
    const yDuNom = o.bas ? y1 + 25 : y1 - 24;
    return trait(x1 + 3, y1, x2 - 3, y1, fin) + trait(x1 + 3, y1 - 7, x1 + 3, y1 + 7, fin) + trait(x2 - 3, y1 - 7, x2 - 3, y1 + 7, fin)
      + texte((x1 + x2) / 2, yDuNom, nom, { taille: o.taille ?? 28 });
  }
  const xDuNom = o.droite ? x1 + 26 : x1 - 26;
  return trait(x1, y1 + 3, x1, y2 - 3, fin) + trait(x1 - 7, y1 + 3, x1 + 7, y1 + 3, fin) + trait(x1 - 7, y2 - 3, x1 + 7, y2 - 3, fin)
    + (nom === "" ? "" : texte(xDuNom, (y1 + y2) / 2, nom, { taille: o.taille ?? 28 }));
}

// Une clôture : le trait épais qui coupe un champ en parcelles.
const cloture = (x1, y1, x2, y2) => trait(x1, y1, x2, y2, { epais: 7 });

// Une étiquette arrondie, pour nommer un côté par une expression entière.
const etiquette = (cx, cy, l, formule, o = {}) =>
  `<rect x="${cx - l / 2}" y="${cy - 23}" width="${l}" height="46" rx="23" fill="${BLANC}" stroke="${o.trait ?? ENCRE}" stroke-width="${o.epais ?? 3}"/>`
  + texte(cx, cy + 1, formule, { taille: 25 });

/*
  LES ONZE FIGURES. Chacune reçoit « hachures », une fonction qui couvre un rectangle de
  hachures : c'est la marque de « ce qu'on retire ». Avec "bis" en dernier, les hachures
  penchent de l'autre côté : là où deux rectangles hachurés se chevauchent, elles se
  croisent, et l'on voit ce qui est retiré deux fois. Chaque figure rend un morceau de SVG.

  Dans une même figure, une lettre garde TOUJOURS la même longueur, et un nom posé dans un
  rectangle est l'aire de CE rectangle : un essai le vérifie pour les cartes 2 et 6.
*/
const FIGURES = {
  // Un champ de côté k, coupé en deux parcelles a et b.
  p1: () => cote(120, 82, 300, 82, "a") + cote(300, 82, 560, 82, "b") + cote(90, 110, 90, 300, "k")
    + rect(120, 110, 180, 190, ROSE) + rect(300, 110, 260, 190, JAUNE) + cloture(300, 96, 300, 314)
    + texte(210, 205, "ka", { taille: 44 }) + texte(430, 205, "kb", { taille: 44 })
    + cote(120, 328, 560, 328, "a + b", { bas: true }),

  // Deux bandes : en haut on retire une somme, en bas on retire une différence.
  // Partout c = 520, a = 160 et b = 90.
  p2: (hachures) => texte(60, 38, "c − (a + b)", { ancre: "start", taille: 28 }) + cote(330, 58, 580, 58, "a + b")
    + rect(60, 72, 270, 62, VERT) + rect(330, 72, 160, 62, ROSE) + hachures(330, 72, 160, 62) + rect(490, 72, 90, 62, ROSE) + hachures(490, 72, 90, 62)
    + rect(330, 72, 160, 62, "none") + rect(490, 72, 90, 62, "none")
    + texte(195, 103, "c − a − b", { taille: 27 }) + texte(410, 103, "− a", { taille: 27 }) + texte(535, 103, "− b", { taille: 27 })
    + texte(580, 160, "{hachuré : ce qu'on retire}", { ancre: "end", taille: 20, graisse: 400, encre: GRIS })
    + texte(60, 216, "c − (a − b)", { ancre: "start", taille: 28 }) + cote(420, 236, 580, 236, "a")
    + rect(60, 250, 360, 62, VERT) + rect(420, 250, 90, 62, JAUNE) + rect(510, 250, 70, 62, ROSE) + hachures(510, 250, 70, 62) + rect(510, 250, 70, 62, "none")
    + texte(240, 281, "c − a", { taille: 27 }) + texte(465, 281, "+ b", { taille: 27 })
    + cote(60, 328, 510, 328, "c − a + b", { bas: true }),

  // Un champ coupé dans les deux sens : quatre parcelles.
  p3: () => cote(130, 66, 310, 66, "c") + cote(310, 66, 570, 66, "d") + cote(100, 92, 100, 182, "a") + cote(100, 182, 100, 332, "b")
    + rect(130, 92, 180, 90, ROSE) + rect(310, 92, 260, 90, JAUNE) + rect(130, 182, 180, 150, JAUNE) + rect(310, 182, 260, 150, BLEU)
    + cloture(310, 78, 310, 346) + cloture(116, 182, 584, 182)
    + texte(220, 137, "ac", { taille: 40 }) + texte(440, 137, "ad", { taille: 40 }) + texte(220, 257, "bc", { taille: 40 }) + texte(440, 257, "bd", { taille: 40 }),

  // Deux parcelles séparées, de même côté k, puis recollées le long de ce côté.
  p4: () => cote(110, 44, 270, 44, "a") + cote(370, 44, 570, 44, "b")
    + rect(110, 60, 160, 100, ROSE) + rect(370, 60, 200, 100, JAUNE)
    + trait(270, 60, 270, 160, { epais: 9, trait: ILE }) + trait(370, 60, 370, 160, { epais: 9, trait: ILE })
    + texte(190, 110, "ka", { taille: 38 }) + texte(470, 110, "kb", { taille: 38 })
    + texte(296, 110, "k", { encre: ILE_TEXTE }) + texte(344, 110, "k", { encre: ILE_TEXTE })
    + texte(320, 197, "=", { taille: 44 })
    + rect(140, 232, 160, 100, ROSE) + rect(300, 232, 200, 100, JAUNE) + trait(300, 232, 300, 332, { epais: 9, trait: ILE })
    + cote(112, 232, 112, 332, "k") + cote(140, 348, 500, 348, "a + b", { bas: true }),

  // Le carré de côté a + b : un carré, deux bandes, un coin.
  p5: () => cote(152, 55, 152, 145, "b") + cote(152, 145, 152, 335, "a")
    + rect(180, 145, 190, 190, ROSE) + rect(180, 55, 190, 90, JAUNE) + rect(370, 145, 90, 190, JAUNE) + rect(370, 55, 90, 90, BLEU)
    + texte(275, 240, "a²", { taille: 48 }) + texte(275, 100, "ab", { taille: 36 }) + texte(415, 240, "ab", { taille: 36 }) + texte(415, 100, "b²", { taille: 34 })
    + cote(180, 351, 370, 351, "a", { bas: true }) + cote(370, 351, 460, 351, "b", { bas: true }),

  // Le carré de côté a, dont on retire deux bandes ENTIÈRES, chacune de a sur b : l'une
  // debout à droite, l'autre couchée en bas. Chacune est hachurée dans son sens. Dans le
  // coin, où elles se chevauchent, les hachures se croisent : b² est retiré deux fois.
  // « ab » est posé au milieu de chaque bande entière, pas du morceau qui dépasse du coin.
  p6: (hachures) => cote(150, 54, 330, 54, "a − b") + cote(330, 54, 400, 54, "b")
    + rect(150, 70, 180, 180, VERT) + rect(330, 70, 70, 180, JAUNE) + rect(150, 250, 180, 70, JAUNE) + rect(330, 250, 70, 70, BLEU)
    + hachures(330, 70, 70, 250) + hachures(150, 250, 250, 70, "bis")
    + rect(330, 70, 70, 250, "none") + rect(150, 250, 250, 70, "none")
    + texte(240, 160, "(a − b)²", { taille: 34 }) + texte(365, 195, "ab", { taille: 30, halo: JAUNE }) + texte(275, 285, "ab", { taille: 30, halo: JAUNE })
    + texte(365, 285, "b²", { taille: 28, halo: BLEU })
    + cote(123, 70, 123, 320, "a") + cote(150, 338, 400, 338, "a", { bas: true })
    + texte(525, 150, "{hachuré :}", { taille: 20, graisse: 400, encre: GRIS }) + texte(525, 176, "{ce qu'on retire}", { taille: 20, graisse: 400, encre: GRIS })
    + trait(408, 285, 436, 285, { epais: 3, trait: ILE_TEXTE }) + texte(446, 285, "{retiré deux fois}", { ancre: "start", taille: 20, encre: ILE_TEXTE }),

  // Un carré au coin découpé, puis le morceau du bas recollé à droite : un rectangle.
  p7: () => cote(30, 80, 230, 80, "a")
    + rect(30, 96, 200, 120, ROSE) + rect(30, 216, 120, 80, JAUNE) + rect(150, 216, 80, 80, BLANC, { tirets: "8 7", epais: 3, trait: GRIS })
    + texte(190, 256, "b²", { taille: 26, encre: GRIS })
    + cote(30, 312, 150, 312, "a − b", { bas: true, taille: 24 }) + cote(150, 312, 230, 312, "b", { bas: true, taille: 24 })
    + texte(266, 196, "=", { taille: 44 })
    + cote(300, 120, 500, 120, "a") + cote(500, 120, 580, 120, "b")
    + rect(300, 136, 200, 120, ROSE) + rect(500, 136, 80, 120, JAUNE)
    + cote(300, 272, 580, 272, "a + b", { bas: true }) + cote(598, 136, 598, 256, "") + texte(621, 196, "a − b", { taille: 26, tourne: -90 }),

  // Les trois figures côte à côte, et sous chacune l'écriture qui la trahit.
  p8: (hachures) => `<g transform="translate(0 52)">`
    + rect(50, 64, 80, 80, ROSE) + rect(50, 24, 80, 40, JAUNE) + rect(130, 64, 40, 80, JAUNE) + rect(130, 24, 40, 40, BLEU)
    + rect(260, 24, 84, 84, VERT) + rect(344, 24, 36, 84, JAUNE) + rect(260, 108, 84, 36, JAUNE) + rect(344, 108, 36, 36, BLEU) + hachures(344, 24, 36, 120) + hachures(260, 108, 120, 36, "bis") + rect(344, 24, 36, 120, "none") + rect(260, 108, 120, 36, "none")
    + rect(470, 24, 120, 76, ROSE) + rect(470, 100, 76, 44, JAUNE) + rect(546, 100, 44, 44, BLANC, { tirets: "7 6", epais: 3, trait: GRIS })
    + [110, 320, 530].map((x, i) => texte(x, 186, ["a² + 2ab + b²", "a² − 2ab + b²", "a² − b²"][i], { taille: 25 })
      + texte(x, 226, "{c'est}", { taille: 20, graisse: 400, encre: GRIS })
      + texte(x, 268, ["(a + b)²", "(a − b)²", "(a + b)(a − b)"][i], { taille: 27, encre: ILE_TEXTE })).join("")
    + `</g>`,

  // Le côté partagé est une parenthèse entière : x + 1.
  p9: () => texte(85, 150, "C", { taille: 22, encre: GRIS }) + texte(270, 50, "P", { taille: 22, encre: GRIS }) + texte(490, 50, "Q", { taille: 22, encre: GRIS })
    + etiquette(85, 195, 118, "x + 1", { trait: ILE, epais: 5 }) + etiquette(270, 88, 124, "2x + 3") + etiquette(490, 88, 112, "x − 5")
    + rect(160, 122, 220, 146, ROSE) + rect(380, 122, 220, 146, JAUNE) + trait(160, 122, 160, 268, { epais: 9, trait: ILE })
    + texte(270, 195, "(x + 1)(2x + 3)", { taille: 23 }) + texte(490, 195, "(x + 1)(x − 5)", { taille: 23 })
    + cote(160, 286, 600, 286, "(2x + 3) + (x − 5) = 3x − 2", { bas: true, taille: 25 })
    + texte(380, 358, "{le champ entier :} (x + 1)(3x − 2)", { taille: 26, encre: ILE_TEXTE }),

  // Un champ, puis le même aplati dans un sens, puis dans l'autre : son aire est nulle.
  p10: () => `<g transform="translate(0 20)">`
    + cote(60, 104, 220, 104, "A") + cote(42, 120, 42, 240, "B")
    + rect(60, 120, 160, 120, ROSE)
    + rect(260, 120, 160, 120, "none", { tirets: "7 7", epais: 2.5, trait: GRIS }) + trait(260, 180, 420, 180, { epais: 8 })
    + rect(450, 120, 160, 120, "none", { tirets: "7 7", epais: 2.5, trait: GRIS }) + trait(530, 120, 530, 240, { epais: 8 })
    + texte(140, 180, "{aire}", { taille: 24, graisse: 400 })
    + texte(140, 276, "A × B ≠ 0", { taille: 27 }) + texte(340, 276, "B = 0", { taille: 27, encre: ILE_TEXTE }) + texte(530, 276, "A = 0", { taille: 27, encre: ILE_TEXTE })
    + texte(140, 310, "{le champ existe}", { taille: 21, graisse: 400, encre: GRIS }) + texte(340, 310, "{champ aplati}", { taille: 21, graisse: 400, encre: GRIS })
    + texte(530, 310, "{champ aplati}", { taille: 21, graisse: 400, encre: GRIS })
    + `</g>`,

  // La bande 2px coupée en deux borde le carré x² : il manque le coin p².
  p11: () => cote(40, 134, 190, 134, "x") + cote(190, 134, 280, 134, "2p")
    + rect(40, 150, 150, 150, ROSE) + rect(190, 150, 90, 150, JAUNE)
    + texte(115, 225, "x²", { taille: 42 }) + texte(235, 225, "2px", { taille: 27 })
    + texte(322, 225, "=", { taille: 44 })
    + rect(385, 150, 150, 150, ROSE) + rect(385, 105, 150, 45, JAUNE) + rect(535, 150, 45, 150, JAUNE) + rect(535, 105, 45, 45, BLANC, { tirets: "7 6", epais: 3, trait: ILE_TEXTE })
    + texte(460, 225, "x²", { taille: 42 }) + texte(460, 128, "px", { taille: 25 }) + texte(558, 225, "px", { taille: 23 }) + texte(558, 128, "p²", { taille: 20, encre: ILE_TEXTE })
    + texte(580, 80, "{le coin qui manque}", { taille: 21, graisse: 400, encre: ILE_TEXTE, ancre: "end" })
    + cote(385, 316, 535, 316, "x", { bas: true }) + cote(535, 316, 580, 316, "p", { bas: true }),
};

/**
  Le dessin d'une figure d'aire.
  Reçoit : le nom d'une étape de l'île ("p5").
  Renvoie : un morceau de SVG, à poser dans un cadre large de LARGEUR_DE_LA_FIGURE et haut
            de HAUTEUR_DE_LA_FIGURE ; "" si ce n'est pas une étape de l'île.
  Les hachures sont un MOTIF que le dessin définit lui-même. Un motif se retrouve par son
  nom, et deux dessins de la même page ne doivent pas porter le même : chaque figure nomme
  donc le sien d'après son étape (« hachures-p6 »). Les hachures qui penchent de l'autre
  côté ont un second motif, « hachures-p6-bis ». Seuls les motifs utilisés sont définis.
*/
export function figureDe(etape) {
  if (!Object.hasOwn(FIGURES, etape)) return "";
  const nom = "hachures-" + etape;
  // Les deux motifs : le premier penche à droite, le second (« bis ») à gauche.
  const pentes = { [nom]: 45, [nom + "-bis"]: -45 };
  const utilises = new Set();
  const hachures = (x, y, l, h, sens = "") => {
    const motif = sens === "bis" ? nom + "-bis" : nom;
    utilises.add(motif);
    return `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="url(#${motif})" stroke="none"/>`;
  };
  const dessin = FIGURES[etape](hachures);
  const motifs = Object.keys(pentes).filter((motif) => utilises.has(motif))
    .map((motif) => `<pattern id="${motif}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(${pentes[motif]})">`
      + `<path d="M0 0V12" stroke="${ENCRE}" stroke-width="3.2" opacity=".55"/></pattern>`).join("");
  return (motifs === "" ? "" : `<defs>${motifs}</defs>`) + dessin;
}

// ---- Les onze cartes ---------------------------------------------------------------------

/*
  Ce que chaque carte dit. Pour chacune :
    geste   : le nom de la compétence, en mots (« la distributivité ») ;
    famille : le verbe qui range les cartes par familles (« Développer ») ;
    regle   : la règle, une ou deux lignes de formule. Ou bien :
    mots    : une règle qui se dit en mots (la carte 8 n'a pas de formule à elle) ;
    dit     : ce que montre la figure.
  Le titre n'est pas répété ici : c'est celui de l'étape sur la carte du jeu (episodes.js).
*/
const TEXTES = {
  p1: { geste: "la distributivité", famille: "Développer",
    regle: ["k(a + b) = ka + kb"],
    dit: "Le champ entier mesure $k$ sur $a + b$. Son aire est aussi la somme des deux parcelles : $ka$ et $kb$." },
  p2: { geste: "le signe devant la parenthèse", famille: "Développer",
    regle: ["−(a + b) = −a − b", "−(a − b) = −a + b"],
    dit: "Retirer une somme, c'est retirer chaque terme. Retirer une différence, c'est retirer trop, puis rendre. Le moins change le signe de tous ceux qui sont dedans." },
  p3: { geste: "la double distributivité", famille: "Développer",
    regle: ["(a + b)(c + d)", "= ac + ad + bc + bd"],
    dit: "Chaque morceau de la largeur rencontre chaque morceau de la longueur : quatre parcelles, quatre produits." },
  p4: { geste: "le facteur commun", famille: "Factoriser",
    regle: ["ka + kb = k(a + b)"],
    dit: "Deux parcelles de même côté $k$ se recollent le long de ce côté. Le côté partagé passe devant la parenthèse." },
  p5: { geste: "le carré d'une somme", famille: "Identité",
    regle: ["(a + b)² = a² + 2ab + b²"],
    dit: "Le carré de côté $a + b$ contient le carré $a²$, deux bandes $ab$ et le petit coin $b²$." },
  p6: { geste: "le carré d'une différence", famille: "Identité",
    regle: ["(a − b)² = a² − 2ab + b²"],
    dit: "Du carré $a²$, on retire deux bandes $ab$. Elles se chevauchent dans le coin : $b²$ est retiré deux fois, il faut le rendre une fois." },
  p7: { geste: "la différence de deux carrés", famille: "Identité",
    regle: ["a² − b² = (a + b)(a − b)"],
    dit: "Le coin $b²$ découpé, le morceau du bas se recolle à droite. Il reste un rectangle de côtés $a + b$ et $a − b$." },
  p8: { geste: "reconnaître une identité", famille: "Reconnaître",
    mots: "Compte les termes, puis regarde les signes.",
    dit: "Trois termes, dont deux carrés et un double produit : un carré a grandi ou rétréci. Deux carrés séparés par un moins : c'est le coin découpé." },
  p9: { geste: "factoriser une expression composée", famille: "Factoriser",
    regle: ["CP + CQ = C(P + Q)", "A² − B² = (A + B)(A − B)"],
    dit: "Le côté partagé peut être une parenthèse entière. Traite-la comme une seule lettre, puis ouvre-la." },
  p10: { geste: "l'équation produit nul", famille: "Résoudre",
    regle: ["A × B = 0", "{quand} A = 0 {ou} B = 0"],
    dit: "Un champ n'a une aire nulle que s'il est aplati : l'un de ses deux côtés vaut zéro. On résout donc chaque facteur à part." },
  p11: { geste: "la forme canonique", famille: "Transformer",
    regle: ["x² + 2px = (x + p)² − p²"],
    dit: "La bande $2px$ se coupe en deux et borde le carré $x²$. Il manque le coin $p²$ pour finir le grand carré. Le fond de la vallée est alors en $x = −p$." },
};

/*
  Les onze cartes, dans l'ordre du sentier. Pour chacune :
    etape   : le nom de son étape sur la carte du jeu, "p5" ;
    numero  : sa place sur le sentier, de 1 à 11 ;
    titre   : le titre de l'étape, « Le carré qui grandit » ;
    geste   : le nom de la compétence, « le carré d'une somme » ;
    famille : « Identité » ;
    regle   : les lignes de la règle, chacune une liste de morceaux { texte, italique } ;
              une liste vide quand la règle se dit en mots ;
    mots    : la règle dite en mots, ou null ;
    dit     : ce que montre la figure, une liste de morceaux { texte, formule } ;
    pied    : la petite ligne du bas, « Les parenthèses · identité ».
  Le dessin de la figure n'est pas rangé ici : figureDe(carte.etape) le fabrique.
*/
export const CARTES_DES_PARENTHESES = ETAPES_DES_PARENTHESES.map(({ id }, i) => {
  const t = TEXTES[id];
  return {
    etape: id,
    numero: i + 1,
    titre: EPISODE[id].titre,
    geste: t.geste,
    famille: t.famille,
    regle: (t.regle ?? []).map(morceauxDeMaths),
    mots: t.mots ?? null,
    dit: morceauxDePhrase(t.dit),
    pied: "Les parenthèses · " + t.famille.toLowerCase(),
  };
});

// Le nombre de cartes de l'île : celui qu'on lit sur le bouton « Cartes 4 / 11 ».
export const NOMBRE_DE_CARTES = CARTES_DES_PARENTHESES.length;

/**
  La carte d'une étape.
  Reçoit : le nom d'une étape ("p5"), ou n'importe quoi d'autre.
  Renvoie : sa carte ; null si ce n'est pas une étape de l'île.
*/
export function carteDeLEtape(etape) {
  return CARTES_DES_PARENTHESES.find((carte) => carte.etape === etape) ?? null;
}

/**
  Les cartes gagnées : celles des étapes dorées. Seul l'hôte le dit, rien n'est compté ici.
  Reçoit : la dernière lecture de l'hôte ({ validees, comptes, creature }, voir lib/hote.js),
           ou null.
  Renvoie : la liste des noms d'étape dont la carte est gagnée, dans l'ordre du sentier :
            ["p1", "p2", "p5"]. Une liste vide sans lecture.
*/
export function cartesGagnees(lecture) {
  return etapesDorees(lecture);
}
