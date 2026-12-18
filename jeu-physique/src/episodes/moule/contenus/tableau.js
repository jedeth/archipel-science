/*
  ÎLE « LE GRAND TABLEAU » : LES FICHES DES ÉTAPES DU COLLÈGE ET DE LA SECONDE
  ============================================================================
  Les six étapes du collège, jouées par le moule (voir MOULE.md, à la racine du dépôt), écrites le
  14 décembre 2026 parce qu'elles manquaient au parcours de physique-chimie de la seconde (chapitre
  « L'atome, l'élément et le tableau ») ; la troisième aussi à celui de la 4e (« Atomes et
  molécules ») :
    tableau1 « Presque rien dedans » : la taille du noyau ;
    tableau2 « Le numéro de la maison » : le numéro atomique ;
    tableau3 « La réussite du chimiste » : comment le tableau a été rangé ;
    tableau4 « Les cases vides » : prévoir un élément inconnu ;
    tableau5 « Les cousins » : une famille d'éléments ;
    tableau6 « La flamme qui signe » : reconnaître un élément à la couleur de sa flamme.
  Puis, le même jour, les quatre étapes de la seconde, dans un atelier neuf, le monde de l'atome
  (src/ateliers/mondes/atome.js) :
    tableau7  « Les pelures de l'oignon »     : la configuration, les électrons de valence ;
    tableau8  « Huit, le nombre du bonheur »  : l'ion d'un atome, l'octet et le duet ;
    tableau9  « Le sel de table »             : la liaison ionique, la formule d'un solide ionique ;
    tableau10 « Les faux jumeaux »            : les isotopes, l'écriture ¹⁴₆C.
  Puis, le 17 décembre 2026 (PROCHAINE-TRANCHE.md de 20 h 15, P4a de la première), dans le même monde,
  mode « polarite » (src/ateliers/mondes/molecules.js) :
    tableau11 « Qui tire le plus fort ? »    : l'électronégativité, la liaison polarisée, δ+ et δ−.

  Le fil de l'île : quinze éléments sur des cartes, du lithium au chlore, chacun avec sa masse et
  ses manières. Rangés par masse croissante, les manières recommencent toutes les huit cartes :
  on va à la ligne, et les cousins tombent l'un sous l'autre. Les lignes sont les périodes, les
  colonnes les familles. Avant, l'atome lui-même (un noyau minuscule, son numéro) ; après, les cases
  vides, les familles, la couleur des flammes. Au lycée, l'intérieur de l'atome : les couches
  d'électrons, les ions, le sel, les isotopes.

  Aucune flamme dans « à refaire » : la couleur des éléments se regarde dans le reflet d'un CD.

  Les masses sont celles des tables, arrondies à l'unité (au demi pour le chlore, 35,45).
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Les quinze cartes, par masse croissante : [symbole, masse écrite].
const LIGNE_DU_LITHIUM = [["Li", "7"], ["Be", "9"], ["B", "11"], ["C", "12"], ["N", "14"], ["O", "16"], ["F", "19"], ["Ne", "20"]];
const LIGNE_DU_SODIUM = [["Na", "23"], ["Mg", "24"], ["Al", "27"], ["Si", "28"], ["P", "31"], ["S", "32"], ["Cl", "35,5"]];
// Les deux familles qu'on suit : le lithium et le sodium (en couleur de l'île), le fluor et le
// chlore (en jaune).
const COULEUR = { Li: "q", Na: "q", F: "jaune", Cl: "jaune" };

// Une carte posée sur la table : un rectangle blanc, le symbole en gras, la masse en petit.
// « x » et « y » sont le centre de la carte ; « tourne » l'incline de quelques degrés.
function carte([symbole, masse], x, y, tourne = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${tourne})"><rect class="${COULEUR[symbole] ?? "c"}" x="-22" y="-27" width="44" height="54" rx="4"/>`
    + `<text class="gras" x="0" y="-2" text-anchor="middle">${symbole}</text><text class="petit doux" x="0" y="17" text-anchor="middle">${masse}</text></g>`;
}
const trouver = (symbole) => [...LIGNE_DU_LITHIUM, ...LIGNE_DU_SODIUM].find(([s]) => s === symbole);

// La scène : neuf des quinze cartes, en vrac sur la table.
const EN_VRAC = [["Na", 40, 45, -8], ["O", 100, 62, 6], ["Li", 165, 40, -4], ["Cl", 230, 60, 10], ["C", 286, 44, -6],
  ["F", 58, 142, 5], ["Mg", 125, 150, -10], ["N", 195, 136, 4], ["S", 266, 148, -5]];
const SCENE = {
  type: "dessin",
  vue: [320, 200],
  alt: "Des cartes en vrac sur la table, chacune avec un symbole et une masse : Na 23, O 16, Li 7, Cl 35,5, C 12, F 19, Mg 24, N 14, S 32.",
  svg: EN_VRAC.map(([s, x, y, r]) => carte(trouver(s), x, y, r)).join(""),
};

// Geste 1 : les quinze cartes sur une seule ligne, par masse croissante. Deux crochets montrent
// que le sodium vient huit cartes après le lithium, le chlore huit cartes après le fluor.
const UNE_LIGNE = {
  type: "dessin",
  vue: [340, 130],
  alt: "Les quinze cartes sur une ligne, par masse : Li, Be, B, C, N, O, F, Ne, Na, Mg, Al, Si, P, S, Cl. Un crochet rouge va du lithium au sodium, un bleu du fluor au chlore : huit cartes plus loin.",
  svg: [...LIGNE_DU_LITHIUM, ...LIGNE_DU_SODIUM].map(([s], k) => `<rect class="${COULEUR[s] ?? "c"}" x="${5 + 22 * k}" y="40" width="20" height="30" rx="2"/><text class="gras petit" x="${15 + 22 * k}" y="59" text-anchor="middle">${s}</text>`).join("")
    + '<path class="t t-rouge epais" d="M15 76V84H191V76"/><text class="rouge" x="103" y="102" text-anchor="middle">8 cartes plus loin</text>'
    + '<path class="t t-bleu epais" d="M147 36V28H323V36"/><text class="bleu" x="235" y="20" text-anchor="middle">8 cartes plus loin</text>',
};

// Geste 2 : deux lignes de huit, le sodium sous le lithium.
const DEUX_LIGNES = {
  type: "dessin",
  vue: [340, 170],
  alt: "Deux lignes. En haut : Li 7, Be 9, B 11, C 12, N 14, O 16, F 19, Ne 20. En dessous : Na 23 sous Li, Mg 24, Al 27, Si 28, P 31, S 32, Cl 35,5 sous F. Les cousins sont en couleur.",
  svg: [LIGNE_DU_LITHIUM, LIGNE_DU_SODIUM].map((ligne, r) => ligne.map(([s, m], k) =>
    `<rect class="${COULEUR[s] ?? "c"}" x="${8 + 41 * k}" y="${14 + 48 * r}" width="38" height="44" rx="3"/><text class="gras" x="${27 + 41 * k}" y="${34 + 48 * r}" text-anchor="middle">${s}</text><text class="petit doux" x="${27 + 41 * k}" y="${51 + 48 * r}" text-anchor="middle">${m}</text>`).join("")).join("")
    + '<text x="10" y="134">les lignes : les périodes</text><text x="10" y="156">les colonnes : les familles</text>',
};

// Geste 3 : la silhouette du tableau d'aujourd'hui, 18 colonnes et 7 lignes, plus les deux
// lignes du bas, mises à part pour que le tableau tienne en largeur. Chaque case fait 16 points,
// tous les 17 points. Les colonnes de chaque ligne, de 1 à 18 :
const COLONNES = [[1, 18], [1, 2, ...range(13, 18)], [1, 2, ...range(13, 18)], range(1, 18), range(1, 18), [1, 2, ...range(4, 18)], [1, 2, ...range(4, 18)]];
function range(de, a) { return Array.from({ length: a - de + 1 }, (_, i) => de + i); }
// « classeDe(r, c) » donne la classe de la case de la ligne r (0 en haut) et de la colonne c
// (1 à 18) ; « textes » s'ajoute au dessin.
function silhouette(classeDe, textes) {
  let svg = "";
  COLONNES.forEach((colonnes, r) => {
    for (const c of colonnes) svg += `<rect class="${classeDe(r, c)}" x="${7 + 17 * (c - 1)}" y="${6 + 17 * r}" width="16" height="16"/>`;
  });
  // La case qui renvoie aux deux lignes du bas, dans la 6e et la 7e ligne, et ces deux lignes.
  for (const r of [5, 6]) svg += `<rect class="d" x="41" y="${6 + 17 * r}" width="16" height="16"/>`;
  for (const f of [0, 1]) for (let k = 0; k < 15; k++) svg += `<rect class="c" x="${41 + 17 * k}" y="${131 + 17 * f}" width="16" height="16"/>`;
  return svg + textes;
}
// Les quinze cartes (la 2e ligne, et la 3e sans l'argon, sa dernière case) en couleur ; le
// lithium et le sodium plus foncés.
function caseDesQuinzeCartes(r, c) {
  const nosCartes = r === 1 || (r === 2 && c !== 18);
  return nosCartes && c === 1 ? "p" : nosCartes ? "q" : "c";
}
const TABLEAU_D_AUJOURD_HUI = {
  type: "dessin",
  vue: [320, 190],
  alt: "La silhouette du tableau d'aujourd'hui : 18 colonnes, 7 lignes, et deux lignes à part en bas, 118 cases. La 2e et la 3e ligne, celles de tes quinze cartes, sont en couleur.",
  svg: silhouette(caseDesQuinzeCartes, '<text class="rouge" x="126" y="45" text-anchor="middle">tes quinze cartes</text><text x="160" y="182" text-anchor="middle">118 cases</text>'),
};

// ---- Étape 1 : la feuille d'or et l'atome presque vide ----------------------------------------
// Une pointe de flèche pleine, posée au bout d'un trait : « bout » est la pointe, « dx, dy » la
// direction du trait (pas forcément d'une longueur un).
function pointe([x, y], [dx, dy], classe = "e") {
  const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const bx = x - 10 * ux, by = y - 10 * uy;   // le milieu de la base, 10 points en arrière
  const r = (v) => Math.round(v * 10) / 10;
  return `<polygon class="${classe}" points="${r(x)},${r(y)} ${r(bx - 5 * uy)},${r(by + 5 * ux)} ${r(bx + 5 * uy)},${r(by - 5 * ux)}"/>`;
}
const FEUILLE_D_OR = {
  type: "dessin",
  vue: [300, 200],
  alt: "Des projectiles arrivent de la gauche sur une feuille d'or, debout au milieu. Presque tous la traversent tout droit ; l'un est un peu dévié ; un autre, en rouge, revient en arrière.",
  svg: '<rect class="jaune" x="146" y="28" width="10" height="148"/>'
    + [36, 60, 170].map((y) => `<path class="t" d="M20 ${y}H276"/>` + pointe([286, y], [1, 0])).join("")
    + '<path class="t" d="M20 144H151L276 156"/>' + pointe([286, 157], [125, 12])
    + '<path class="t t-rouge epais" d="M20 86H144Q100 90 48 106"/>' + pointe([38.4, 108.9], [-52, 16], "rouge")
    + '<text x="226" y="22" text-anchor="middle">presque tout passe</text><text class="petit rouge" x="12" y="126">un sur des milliers</text>'
    + '<text x="151" y="192" text-anchor="middle">la feuille d\'or</text>',
};
// L'atome grossi : un nuage d'électrons, et au centre un point minuscule, le noyau. L'atome fait
// 160 points de large ; à l'échelle, le noyau en ferait 0,0016. Le point dessiné en fait 1,6 :
// encore mille fois trop gros.
const ATOME_GROSSI = {
  type: "dessin",
  vue: [300, 200],
  alt: "Un atome grossi : un grand cercle pointillé, quelques électrons en bleu sur son bord, et au centre un point minuscule, le noyau, encore mille fois trop gros à cette échelle.",
  svg: '<circle class="d" cx="150" cy="95" r="80"/>'
    + [[80.7, 55], [214.7, 48], [225.2, 122.4], [110, 164.3]].map(([x, y]) => `<circle class="bleu" cx="${x}" cy="${y}" r="4"/>`).join("")
    + '<circle class="rouge" cx="150" cy="95" r="0.8"/><path class="t t-rouge" d="M150 99V112"/>'
    + '<text class="rouge" x="150" y="126" text-anchor="middle">le noyau</text><text class="petit" x="150" y="138" text-anchor="middle">encore mille fois</text><text class="petit" x="150" y="151" text-anchor="middle">trop gros</text>'
    + '<text class="bleu" x="12" y="22">des électrons</text>',
};
// La feuille d'or vue de tout près : des atomes en rangs (des cercles pointillés, un point au
// centre). Les projectiles filent dans le vide ; celui qui arrive droit sur un noyau revient.
const DANS_LA_FEUILLE = {
  type: "dessin",
  vue: [300, 180],
  alt: "La feuille d'or de très près : des atomes presque vides, un point au centre. Deux projectiles passent entre les noyaux ; un troisième, en rouge, arrive droit sur un noyau et revient.",
  svg: [130, 176, 222].map((x) => [36, 82, 128].map((y) => `<circle class="d" cx="${x}" cy="${y}" r="22"/><circle class="e" cx="${x}" cy="${y}" r="1.5"/>`).join("")).join("")
    + '<path class="t" d="M14 56H278"/>' + pointe([288, 56], [1, 0]) + '<path class="t" d="M14 108H278"/>' + pointe([288, 108], [1, 0])
    + '<path class="t t-rouge epais" d="M14 82H124Q92 88 44 98"/>' + pointe([34, 100], [-48, 10], "rouge")
    + '<text class="petit" x="150" y="170" text-anchor="middle">la feuille d\'or, vue de très près</text>',
};

// ---- Étape 2 : le noyau et son numéro ----------------------------------------------------
// Les places des grains d'un noyau de « total » grains autour de son centre : un au milieu, six
// autour, puis le reste en couronne, répartis à égale distance les uns des autres.
function places(total) {
  const reste = total - 7;
  return [[0, 0], ...Array.from({ length: 6 }, (_, k) => [15 * Math.cos((k * Math.PI) / 3), 15 * Math.sin((k * Math.PI) / 3)]),
    ...Array.from({ length: reste }, (_, k) => [27 * Math.cos((2 * k * Math.PI) / reste + 0.5), 27 * Math.sin((2 * k * Math.PI) / reste + 0.5)])];
}
// Un noyau de « protons » protons (rouges) et « neutrons » neutrons (gris), mêlés.
function noyau(cx, cy, protons, neutrons) {
  let svg = "", p = 0, nn = 0;
  const PLACES = places(protons + neutrons);
  for (let i = 0; i < protons + neutrons; i++) {
    const proton = (i % 2 === 0 && p < protons) || nn >= neutrons;
    if (proton) p++; else nn++;
    const [dx, dy] = PLACES[i];
    svg += `<circle class="${proton ? "rouge" : "gris"}" cx="${Math.round((cx + dx) * 10) / 10}" cy="${Math.round((cy + dy) * 10) / 10}" r="8"/>`;
  }
  return svg;
}
const ATOME_DE_CARBONE = {
  type: "dessin",
  vue: [300, 190],
  alt: "Un atome de carbone, pas à l'échelle : au centre, un noyau de 6 protons rouges et 6 neutrons gris ; autour, 6 électrons bleus sur un cercle pointillé.",
  svg: '<circle class="d" cx="150" cy="95" r="75"/>' + noyau(150, 95, 6, 6)
    + [30, 90, 150, 210, 270, 330].map((a) => `<circle class="bleu" cx="${Math.round(150 + 75 * Math.cos((a * Math.PI) / 180))}" cy="${Math.round(95 - 75 * Math.sin((a * Math.PI) / 180))}" r="5"/>`).join("")
    + '<text class="petit rouge" x="232" y="90">6 protons</text><text class="petit doux" x="232" y="110">6 neutrons</text><text class="petit bleu" x="12" y="30">6 électrons</text>'
    + '<text class="petit doux" x="288" y="182" text-anchor="end">pas à l\'échelle</text>',
};
const DEUX_CARBONES = {
  type: "dessin",
  vue: [300, 170],
  alt: "Deux noyaux côte à côte. À gauche, 6 protons et 6 neutrons ; à droite, 6 protons et 7 neutrons. Tous deux sont du carbone.",
  svg: noyau(80, 56, 6, 6) + noyau(220, 56, 6, 7)
    + '<text class="rouge" x="80" y="110" text-anchor="middle">6 protons</text><text class="doux" x="80" y="127" text-anchor="middle">6 neutrons</text>'
    + '<text class="rouge" x="220" y="110" text-anchor="middle">6 protons</text><text class="doux" x="220" y="127" text-anchor="middle">7 neutrons</text>'
    + '<text class="gras" x="150" y="156" text-anchor="middle">deux carbones</text>',
};

// ---- Étape 4 : les cases vides --------------------------------------------------------------
// Une case de la grille, à la colonne « col » (0 à 4) et à la ligne « lig » (0 ou 1) : le symbole
// et la masse ; sans symbole, une case vide en pointillé, marquée d'un « ? ».
function caseDeLaGrille(col, lig, symbole, masse, classe = "c") {
  const x = 20 + 56 * col, y = 16 + 64 * lig;
  if (!symbole) return `<rect class="d" x="${x}" y="${y}" width="52" height="56" rx="4"/><text class="rouge gras" x="${x + 26}" y="${y + 34}" text-anchor="middle">?</text>`;
  return `<rect class="${classe}" x="${x}" y="${y}" width="52" height="56" rx="4"/><text class="gras" x="${x + 26}" y="${y + 26}" text-anchor="middle">${symbole}</text><text class="petit doux" x="${x + 26}" y="${y + 45}" text-anchor="middle">${masse}</text>`;
}
const LIGNE_DE_L_ALUMINIUM = caseDeLaGrille(1, 0, "Al", "27") + caseDeLaGrille(2, 0, "Si", "28") + caseDeLaGrille(3, 0, "P", "31", "q") + caseDeLaGrille(4, 0, "S", "32");
const ARSENIC_MAL_PLACE = {
  type: "dessin",
  vue: [320, 170],
  alt: "En haut : Al 27, Si 28, P 31, S 32. En dessous : Zn 65, puis l'arsenic, As 75, posé juste après lui, sous l'aluminium, avec un point d'interrogation.",
  svg: LIGNE_DE_L_ALUMINIUM + caseDeLaGrille(0, 1, "Zn", "65") + caseDeLaGrille(1, 1, "As", "75", "q")
    + '<text class="rouge" x="160" y="162" text-anchor="middle">l\'arsenic, sous l\'aluminium ?</text>',
};
const DEUX_CASES_VIDES = {
  type: "dessin",
  vue: [320, 170],
  alt: "En haut : Al 27, Si 28, P 31, S 32. En dessous : Zn 65, deux cases vides marquées d'un point d'interrogation, puis As 75 sous le phosphore et Se 79 sous le soufre.",
  svg: LIGNE_DE_L_ALUMINIUM + caseDeLaGrille(0, 1, "Zn", "65") + caseDeLaGrille(1, 1) + caseDeLaGrille(2, 1) + caseDeLaGrille(3, 1, "As", "75", "q") + caseDeLaGrille(4, 1, "Se", "79")
    + '<text class="rouge" x="130" y="162" text-anchor="middle">deux cases vides</text>',
};
const CASES_REMPLIES = {
  type: "dessin",
  vue: [320, 170],
  alt: "La même grille, les cases vides remplies : sous l'aluminium, le gallium, Ga 69,7 ; sous le silicium, le germanium, Ge 72,6.",
  svg: LIGNE_DE_L_ALUMINIUM + caseDeLaGrille(0, 1, "Zn", "65") + caseDeLaGrille(1, 1, "Ga", "69,7", "jaune") + caseDeLaGrille(2, 1, "Ge", "72,6", "jaune") + caseDeLaGrille(3, 1, "As", "75", "q") + caseDeLaGrille(4, 1, "Se", "79")
    + '<text x="130" y="162" text-anchor="middle">1875 et 1886</text>',
};

// ---- Étape 5 : les cousins --------------------------------------------------------------------
// Un bol d'eau vu de côté, à la place « k » (0 à 3), avec ce qui s'y passe.
function bol(k, symbole, effet, legende) {
  const x = 16 + 76 * k;
  return `<rect class="eau" x="${x}" y="100" width="64" height="48"/><path class="t" d="M${x} 88V148H${x + 64}V88"/>`
    + `<text class="gras" x="${x + 32}" y="40" text-anchor="middle">${symbole}</text>` + effet(x + 32)
    + `<text class="petit" x="${x + 32}" y="168" text-anchor="middle">${legende}</text>`;
}
const grain = (x) => `<rect class="gris" x="${x - 5}" y="94" width="10" height="6"/>`;
const ALCALINS_DANS_L_EAU = {
  type: "dessin",
  vue: [320, 180],
  alt: "Quatre bols d'eau. Le lithium pétille de quelques bulles ; le sodium file en laissant une traînée ; le potassium s'enflamme ; le rubidium, un point d'interrogation.",
  svg: bol(0, "Li", (x) => grain(x) + `<circle class="c" cx="${x - 10}" cy="88" r="2.5"/><circle class="c" cx="${x + 9}" cy="86" r="2"/><circle class="c" cx="${x + 2}" cy="80" r="2"/>`, "il pétille")
    + bol(1, "Na", (x) => grain(x + 14) + `<path class="d" d="M${x - 26} 98H${x + 6}"/><circle class="c" cx="${x + 22}" cy="86" r="2.5"/><circle class="c" cx="${x + 8}" cy="84" r="2"/>`, "il file")
    + bol(2, "K", (x) => grain(x) + `<path class="t t-accent epais" d="M${x} 58C${x + 14} 72 ${x + 12} 88 ${x} 92C${x - 12} 88 ${x - 14} 72 ${x} 58Z"/>`, "il s'enflamme")
    + bol(3, "Rb", (x) => `<g transform="translate(${x} 80) scale(2.6)"><text class="rouge gras" x="0" y="4.6" text-anchor="middle">?</text></g>`, "?"),
};
const COLONNES_AUX_BORDS = {
  type: "dessin",
  vue: [320, 190],
  alt: "La silhouette du tableau. La première colonne, sous l'hydrogène, en couleur foncée : les alcalins. La dernière colonne en couleur claire : les gaz nobles. L'avant-dernière, celle du chlore, en jaune.",
  svg: silhouette((r, c) => (c === 1 && r > 0 ? "p" : c === 18 ? "q" : c === 17 ? "jaune" : "c"),
    '<text class="petit" x="12" y="182">à gauche, les alcalins ; à droite, les gaz nobles</text>'),
};

// ---- Étape 6 : la flamme qui signe ----------------------------------------------------------
// Une gerbe de feu d'artifice : deux couronnes de points de la même couleur.
function gerbe(cx, cy, classe) {
  let svg = "";
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    svg += `<circle class="${classe}" cx="${Math.round(cx + 30 * Math.cos(a))}" cy="${Math.round(cy + 30 * Math.sin(a))}" r="3.5"/>`;
    svg += `<circle class="${classe}" cx="${Math.round(cx + 16 * Math.cos(a + 0.26))}" cy="${Math.round(cy + 16 * Math.sin(a + 0.26))}" r="2.5"/>`;
  }
  return svg + `<path class="d" d="M${cx} ${cy + 36}V168"/>`;
}
const FEU_D_ARTIFICE = {
  type: "dessin",
  vue: [300, 180],
  alt: "Un feu d'artifice dans la nuit : trois gerbes, une rouge, une verte, une jaune, chacune au bout d'une traînée.",
  svg: '<rect class="e" x="0" y="0" width="300" height="180"/>' + gerbe(60, 70, "rouge") + gerbe(150, 50, "vert") + gerbe(240, 74, "jaune"),
};
// Une bande de lumière étalée, de x = 40 à x = 280 : le rouge à gauche, le bleu à droite.
const ARC_EN_CIEL = (y) => [["rouge", 40], ["jaune", 100], ["vert", 160], ["bleu", 220]].map(([c, x]) => `<rect class="${c}" x="${x}" y="${y}" width="60" height="30"/>`).join("");
const DEUX_SPECTRES = {
  type: "dessin",
  vue: [300, 140],
  alt: "Deux bandes. En haut, la lumière d'une lampe blanche étalée par un prisme : toutes les couleurs, du rouge au bleu. En bas, celle du sodium chauffé : du noir, et un seul trait jaune.",
  svg: ARC_EN_CIEL(30) + '<rect class="e" x="40" y="90" width="240" height="30"/><rect class="jaune" x="128" y="90" width="6" height="30"/>'
    + '<text x="40" y="22">une lampe blanche</text><text x="40" y="82">le sodium chauffé</text>',
};
const SPECTRE_DU_SOLEIL = {
  type: "dessin",
  vue: [300, 120],
  alt: "La lumière du Soleil étalée en couleurs, barrée de traits sombres. L'un, dans le rouge, est celui de l'hydrogène ; un autre, dans le jaune, celui du sodium.",
  svg: ARC_EN_CIEL(40) + [71, 131, 177, 191, 206, 237, 263].map((x) => `<path class="t epais" d="M${x} 36V74"/>`).join("")
    + '<text class="petit" x="71" y="30" text-anchor="middle">l\'hydrogène</text><text class="petit" x="132" y="88" text-anchor="middle">le sodium</text><text class="petit" x="222" y="88" text-anchor="middle">le fer, et d\'autres</text>',
};


// ---- La seconde (tableau7 à tableau10) : l'atelier de l'atome ----------------------------------
// La glissière du bas, x = 40 + 240 × s : pour Z, s = (Z − 1) ÷ 17 (le sodium, Z = 11, en 181).
function labo({ atome, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "atome", vue: [320, 280], atome, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const curseurZ = (x = 181) => ({ id: "z", forme: "disque", x, y: 256, r: 11, classe: "p", nom: "le numéro Z" });
const curseurDesIons = { id: "n", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "les ions négatifs" };
const curseurDesNeutrons = { id: "n", forme: "disque", x: 120, y: 256, r: 11, classe: "p", nom: "les neutrons" };
const CATION = { cle: "cation", nom: "L'ion positif" };
const ANION = { cle: "anion", nom: "L'ion négatif" };
const ELEMENT_DU_NOYAU = { cle: "protons", nom: "L'élément" };
// Une tranche du cristal de sel : les ions Na⁺, petits et rouges, et Cl⁻, grands et bleus, en damier.
const DAMIER_DE_SEL = {
  type: "dessin",
  vue: [320, 160],
  alt: "Une tranche du cristal de sel : des ions en damier, sept par ligne sur quatre lignes. Un petit ion sodium rouge alterne avec un grand ion chlorure bleu, dans les deux directions.",
  svg: Array.from({ length: 28 }, (_, k) => {
    const i = k % 7, j = Math.floor(k / 7), x = 52 + 36 * i, y = 26 + 36 * j;
    return (i + j) % 2 ? `<circle class="bleu" cx="${x}" cy="${y}" r="15"/><text class="petit blanc gras" x="${x}" y="${y + 4}" text-anchor="middle">Cl⁻</text>`
      : `<circle class="rouge" cx="${x}" cy="${y}" r="10"/><text class="petit blanc" x="${x}" y="${y + 4}" text-anchor="middle">+</text>`;
  }).join(""),
};

// ---- La première (tableau11) : la polarité d'une liaison --------------------------------------
// Le curseur choisit le second atome, de l'hydrogène au fluor (H, C, N, O, Cl, F : x = 40 + 48 × rang) ;
// le réglage « partenaire », le premier (H ou C). Les électronégativités sont celles de Pauling.
function laLiaison({ x = 232, partenaire, reglages, objectif, alt }) {
  const atome = partenaire === undefined ? { mode: "polarite" } : { mode: "polarite", partenaire };
  return labo({ atome, curseur: { id: "b", forme: "disque", x, y: 256, r: 11, classe: "p", nom: "l'autre atome" }, reglages, objectif, alt });
}

export const ETAPES = {
  // ---- Étape 1 (collège, seconde) : la taille du noyau -----------------------------------------
  tableau1: {
    accroche: [
      "On lance de minuscules projectiles, par milliers, sur une feuille d'or très fine.",
      "Presque tous la traversent tout droit, comme s'il n'y avait rien. Mais un sur des milliers rebondit et revient en arrière.",
      "De quoi est fait un atome d'or, pour laisser presque tout passer et en renvoyer quelques-uns ?",
    ],
    figure: FEUILLE_D_OR,
    pari: {
      reponses: [
        { id: "a", texte: "De petites billes pleines, serrées les unes contre les autres" },
        { id: "b", texte: "D'une matière molle, comme une éponge" },
        { id: "c", texte: "D'un tout petit cœur très dur, et de beaucoup de vide" },
      ],
      bonne: "c",
      relectures: {
        a: "Des billes pleines et serrées arrêteraient presque tout : rien ne traverserait. Or presque tout passe. L'atome est surtout du vide, avec au centre un noyau minuscule et dur, qui renvoie un projectile sur des milliers.",
        b: "Une éponge laisserait passer les projectiles, ou les freinerait tous un peu, mais n'en renverrait aucun en arrière. Pour qu'un sur des milliers revienne, il faut au milieu de beaucoup de vide un cœur minuscule, très lourd.",
        c: "Gagné. L'atome est presque vide : au centre, un noyau minuscule qui porte presque toute la masse, et des électrons loin autour. Les projectiles filent dans le vide ; les rares qui arrivent droit sur un noyau sont renvoyés.",
      },
    },
    gestes: [
      {
        bouton: "Grossir un atome",
        figure: ATOME_GROSSI,
        texte: "Le noyau est cent mille fois plus petit que l'atome entier. Si l'atome était grand comme un stade, le noyau serait une tête d'épingle au milieu du terrain. Les électrons tournent loin autour, et entre les deux : du vide.",
      },
      {
        bouton: "Peser le noyau",
        figure: { type: "barres", barres: [{ nom: "le noyau", valeur: 99.97, classe: "rouge" }, { nom: "les électrons", valeur: 0.03, classe: "bleu" }], unite: "%", alt: "La masse d'un atome de carbone, en deux barres : le noyau, 99,97 % ; les électrons, 0,03 %, une barre trop petite pour se voir." },
        texte: "Presque toute la masse de l'atome est dans le noyau. Dans un atome de carbone, les six électrons ne font que 0,03 % de la masse : la tête d'épingle pèse presque tout le stade.",
      },
      {
        bouton: "Regarder la feuille de tout près",
        figure: DANS_LA_FEUILLE,
        texte: "La feuille d'or, si fine soit-elle, empile beaucoup de couches d'atomes. Les projectiles filent pourtant dans le vide, entre les noyaux. Seul celui qui arrive droit sur un noyau est renvoyé. C'est ainsi que Rutherford a découvert le noyau, en 1911.",
      },
    ],
    aRefaire: "Dans une grande cour ou un parc, compte tes grands pas d'un bout à l'autre : c'est ton atome, grand comme un stade. Au milieu, pose un grain de sel : c'est le noyau, et il porte presque toute la masse. Le reste : quelques électrons, loin, et du vide.",
    defis: [
      {
        type: "nombre",
        consigne: "Le noyau est 100 000 fois plus petit que l'atome. On grossit un atome jusqu'à 100 m, la longueur d'un stade. Combien de millimètres mesure alors son noyau ?",
        attendu: 1,
        unite: "mm",
        reussi: "Oui : 100 m ÷ 100 000 = 0,001 m, soit 1 mm. Une tête d'épingle au milieu d'un stade, et tout le reste presque vide.",
        rate: "Divise la taille de l'atome grossi par 100 000, puis passe des mètres aux millimètres : 1 m = 1 000 mm.",
        indices: {
          "0.001": "C'est juste, mais en mètres. En millimètres : 0,001 m × 1 000.",
          "1000": "Tu as divisé 100 000 par 100. C'est l'atome qu'il faut diviser : 100 m ÷ 100 000, puis en millimètres.",
          "10000000": "Tu as multiplié. Le noyau est plus petit que l'atome : divise 100 m par 100 000.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche ce qui est vrai d'un atome.",
        elements: [
          { id: "a", texte: "Presque toute sa masse est dans le noyau" },
          { id: "b", texte: "Ses électrons sont serrés contre le noyau" },
          { id: "c", texte: "Il est presque entièrement vide" },
          { id: "d", texte: "Son noyau est presque aussi grand que lui" },
          { id: "e", texte: "Ses électrons tournent loin du noyau" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : un noyau minuscule qui porte presque toute la masse, des électrons loin autour, et du vide entre les deux. Une tête d'épingle au milieu d'un stade.",
        rate: "Pense au stade et à la tête d'épingle : où est la masse, où sont les électrons, et qu'y a-t-il entre les deux ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Si les atomes sont presque vides, pourquoi ta main ne traverse-t-elle pas la table ?",
        reponses: [
          { id: "a", texte: "Les atomes de la table, eux, sont pleins" },
          { id: "b", texte: "Les électrons de ta main et de la table se repoussent" },
          { id: "c", texte: "Elle la traverse, mais trop lentement pour le voir" },
        ],
        bonne: "b",
        relectures: {
          a: "Ceux de la table sont faits pareil : un noyau minuscule et beaucoup de vide. Ce qui t'arrête, ce sont les électrons : ceux de ta main et ceux de la table se repoussent, bien avant que deux noyaux se touchent.",
          b: "Oui. Les électrons portent tous la même charge électrique : ceux de ta main et ceux de la table se repoussent. Le vide est là, mais on ne peut pas y entrer : tu te cognes sans qu'aucun noyau en touche un autre.",
          c: "Rien ne traverse, même lentement : les électrons de ta main et ceux de la table se repoussent, de plus en plus fort à mesure qu'ils s'approchent. Le vide est là, mais fermé à clé.",
        },
      },
    ],
    mots: [
      { mot: "Le noyau", texte: "Le cœur de l'atome : cent mille fois plus petit que lui, il porte presque toute sa masse." },
      { mot: "Les électrons", texte: "De toutes petites particules, très légères, qui tournent loin autour du noyau. Ils ont tous la même charge électrique et se repoussent." },
      { mot: "L'atome", texte: "Un noyau, des électrons, et du vide entre les deux : si l'atome était un stade, le noyau serait une tête d'épingle au milieu du terrain." },
    ],
  },

  // ---- Étape 2 (collège, seconde) : le numéro atomique -----------------------------------------
  tableau2: {
    accroche: [
      "Sur le tableau, chaque élément a un numéro, de 1 à 118 : le carbone a le 6, l'azote le 7, l'oxygène le 8.",
      "Ce numéro n'est pas une simple place dans une liste : il compte des grains d'une même sorte, au fond du noyau. Le carbone en a six.",
      "Ajoute un septième de ces grains au noyau d'un atome de carbone : que devient l'atome ?",
    ],
    figure: { type: "tableau", entetes: ["numéro", "élément"], lignes: [["6", "carbone"], ["7", "azote"], ["8", "oxygène"]], alt: "Un tableau de trois lignes : 6, le carbone ; 7, l'azote ; 8, l'oxygène." },
    pari: {
      reponses: [
        { id: "a", texte: "De l'azote, un autre élément" },
        { id: "b", texte: "Toujours du carbone, juste un peu plus lourd" },
        { id: "c", texte: "Du carbone chargé d'électricité" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le numéro compte les protons du noyau, et il suffit à dire qui est l'atome : six protons, c'est du carbone ; sept, de l'azote. Un proton de plus, et c'est un autre élément.",
        b: "Un carbone plus lourd, c'est ce qu'on obtient avec un neutron de plus : le numéro ne bouge pas. Mais ici on ajoute un proton, et le numéro compte les protons : 7, c'est de l'azote, un autre élément.",
        c: "Une charge, c'est un électron gagné ou perdu, autour du noyau : l'élément reste le même. Ici, on touche au noyau lui-même : un proton de plus, le numéro passe à 7, et c'est de l'azote.",
      },
    },
    gestes: [
      {
        bouton: "Ouvrir le noyau",
        figure: ATOME_DE_CARBONE,
        texte: "Le noyau contient deux sortes de grains : des protons et des neutrons. Le numéro atomique, c'est le nombre de protons : 6 pour le carbone. Autour, il y a autant d'électrons que de protons : 6.",
      },
      {
        bouton: "Ajouter des protons",
        figure: { type: "tableau", entetes: ["protons", "élément", "symbole"], lignes: [["5", "bore", "B"], ["6", "carbone", "C"], ["7", "azote", "N"], ["8", "oxygène", "O"], ["26", "fer", "Fe"], ["79", "or", "Au"]], surligner: [[1, 1]], alt: "Un tableau : 5 protons, le bore, B ; 6, le carbone, C ; 7, l'azote, N ; 8, l'oxygène, O ; 26, le fer, Fe ; 79, l'or, Au." },
        texte: "Un proton de moins, c'est du bore ; un de plus, de l'azote ; deux de plus, de l'oxygène. Le numéro suffit à dire qui c'est : 26, le fer ; 79, l'or. Un seul proton sépare le carbone d'un crayon de l'azote de l'air qu'on respire.",
      },
      {
        bouton: "Ajouter un neutron",
        figure: DEUX_CARBONES,
        texte: "Les neutrons, eux, peuvent varier sans changer l'élément : avec 7 neutrons au lieu de 6, c'est toujours du carbone, juste un peu plus lourd. Seuls les protons font le numéro.",
      },
    ],
    aRefaire: "Avec des boutons pour les protons et des pâtes pour les neutrons, construis sur la table le noyau du carbone : 6 boutons, 6 pâtes. Ajoute une pâte : quel élément as-tu ? Enlève-la et ajoute un bouton : et maintenant ? Cherche les deux dans le tableau.",
    defis: [
      {
        type: "nombre",
        consigne: "Un atome a 8 protons, 8 neutrons et 8 électrons. Quel est son numéro atomique ?",
        attendu: 8,
        reussi: "Oui : 8, le nombre de protons. C'est de l'oxygène. Les neutrons et les électrons ne comptent pas dans le numéro.",
        rate: "Le numéro atomique compte une seule sorte de grains, celle qui dit qui est l'atome.",
        indices: {
          "16": "Tu as ajouté les protons et les neutrons. Le numéro ne compte que les protons.",
          "24": "Tu as tout compté. Le numéro ne compte que les protons du noyau.",
        },
      },
      {
        type: "choix",
        consigne: "Un noyau contient 79 protons et 118 neutrons. De quel élément s'agit-il ?",
        reponses: [
          { id: "a", texte: "L'élément numéro 197" },
          { id: "b", texte: "L'élément numéro 118" },
          { id: "c", texte: "L'or, numéro 79" },
        ],
        bonne: "c",
        relectures: {
          a: "197, c'est tous les grains du noyau, protons et neutrons ensemble. Le numéro ne compte que les protons : 79, c'est l'or. Et il n'y a pas d'élément 197 : le tableau s'arrête à 118.",
          b: "118, ce sont ses neutrons. Le numéro ne compte que les protons : 79, l'or.",
          c: "Oui : 79 protons, c'est l'or. Ses 118 neutrons n'y changent rien ; le numéro ne compte que les protons.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Un atome de sodium, numéro 11, perd un de ses électrons. Quel est maintenant son numéro atomique ?",
        attendu: 11,
        reussi: "Oui : toujours 11. Le numéro compte les protons du noyau, qui n'a pas bougé : c'est toujours du sodium. Avec 11 protons et 10 électrons, il porte une charge : c'est un ion, celui du sel de table.",
        rate: "Qu'a-t-il perdu, et où était-ce ? Le numéro compte les grains du noyau.",
        indices: {
          "10": "Il a perdu un électron, pas un proton. Le numéro compte les protons du noyau, qui n'a pas bougé.",
          "12": "Il a perdu un électron, il n'a rien gagné. Et le numéro compte les protons, pas les électrons.",
        },
      },
    ],
    mots: [
      { mot: "Le numéro atomique", texte: "Le nombre de protons du noyau. Il suffit à dire qui est l'atome : 6, le carbone ; 8, l'oxygène ; 79, l'or." },
      { mot: "Protons et neutrons", texte: "Les deux sortes de grains du noyau. Le nombre de protons fait l'élément ; les neutrons peuvent varier sans le changer." },
      { mot: "Les électrons", texte: "Autour du noyau, aussi nombreux que les protons dans un atome. En perdre ou en gagner ne change pas l'élément." },
    ],
  },

  // ---- Étape 3 (collège, 4e et seconde) : comment le tableau a été rangé ---------------------
  tableau3: {
    accroche: [
      "Tu reçois quinze cartes en vrac, une par élément, du lithium au chlore. Sur chacune, sa masse et ses manières.",
      "Le lithium et le sodium sont des métaux qui réagissent vivement avec l'eau. Le fluor et le chlore, des gaz qui attaquent les métaux.",
      "Tu les ranges en lignes, par masse croissante. Combien de cartes par ligne pour que les cousins tombent l'un sous l'autre ?",
    ],
    figure: SCENE,
    pari: {
      reponses: [
        { id: "a", texte: "Dix, pour faire des lignes bien rondes" },
        { id: "b", texte: "Huit" },
        { id: "c", texte: "Dix-huit, comme sur l'affiche de la classe" },
      ],
      bonne: "b",
      relectures: {
        a: "Dix, c'est rond pour compter, mais les éléments ne comptent pas en dizaines. Par masse, le sodium arrive huit cartes après le lithium, le chlore huit après le fluor : avec dix par ligne, les cousins ne tombent plus l'un sous l'autre.",
        b: "Gagné. Par masse croissante, le sodium arrive huit cartes après le lithium, et le chlore huit cartes après le fluor : les manières recommencent toutes les huit cartes. Huit par ligne, et chaque cousin tombe sous l'autre.",
        c: "L'affiche a 18 colonnes parce qu'elle range aussi le fer, le cuivre, l'or : dès la quatrième ligne, dix éléments de plus s'y glissent. Pour tes quinze cartes, huit suffisent : le sodium arrive huit cartes après le lithium.",
      },
    },
    gestes: [
      {
        bouton: "Ranger par masse",
        figure: UNE_LIGNE,
        texte: "Par masse croissante : Li 7, Be 9, B 11, C 12, N 14, O 16, F 19, Ne 20, puis Na 23. Le sodium, qui a les manières du lithium, arrive huit cartes plus loin. Le chlore, cousin du fluor, aussi. Les manières recommencent toutes les huit cartes.",
      },
      {
        bouton: "Aller à la ligne",
        figure: DEUX_LIGNES,
        texte: "Va à la ligne avant le sodium : il tombe sous le lithium, le chlore sous le fluor, le soufre sous l'oxygène. Les lignes s'appellent les périodes, les colonnes les familles. C'est ainsi que Mendeleïev a rangé, en 1869, les 63 éléments connus.",
      },
      {
        bouton: "Regarder le tableau d'aujourd'hui",
        figure: TABLEAU_D_AUJOURD_HUI,
        texte: "Aujourd'hui, chaque élément a un numéro, de 1 à 118, et on range par numéro plutôt que par masse : le lithium est le 3, le sodium le 11. Le tableau a 118 cases. Tes quinze cartes en occupent deux lignes ; dès la quatrième, dix éléments de plus s'intercalent.",
      },
    ],
    aRefaire: "Comme Mendeleïev, fais un jeu de cartes : découpe aux ciseaux quinze rectangles dans une feuille, écris sur chacun un élément, du lithium au chlore, avec sa masse. Mélange-les, puis étale-les comme une réussite, par masse, en allant à la ligne au sodium. Les cousins tombent-ils l'un sous l'autre ?",
    defis: [
      {
        type: "nombre",
        consigne: "Le lithium porte le numéro 3, le sodium le 11, juste en dessous. Le potassium, leur cousin, est encore en dessous, et la ligne du sodium compte huit cases. Quel est le numéro du potassium ?",
        attendu: 19,
        reussi: "Oui : 11 + 8 = 19. Le potassium ouvre la ligne suivante, sous le sodium. Et comme ses cousins, c'est un métal qui réagit vivement avec l'eau.",
        rate: "Du lithium au sodium, l'écart est de 8 : c'est la longueur de la ligne. Fais le même saut depuis le sodium.",
        indices: {
          "18": "18, c'est la dernière case de la ligne du sodium, celle de l'argon. Le potassium ouvre la ligne suivante, une case plus loin.",
          "14": "Tu as ajouté 3, le numéro du lithium. C'est l'écart entre deux cousins qui compte : 8.",
          "27": "Tu as ajouté 16, deux lignes. Le potassium est juste sous le sodium : une ligne, 8 cases.",
        },
      },
      {
        type: "choix",
        consigne: "Le carbone fait CH₄ et l'azote NH₃. Sous le carbone, le silicium fait SiH₄. Et le phosphore, sous l'azote : quelle molécule fait-il avec l'hydrogène ?",
        reponses: [
          { id: "a", texte: "PH₄, comme son voisin le silicium" },
          { id: "b", texte: "PH₃, comme l'azote au-dessus" },
          { id: "c", texte: "PH₂, un de moins que l'azote" },
        ],
        bonne: "b",
        relectures: {
          a: "Le silicium est son voisin de ligne, pas son cousin : les manières se lisent dans la colonne. Le phosphore est sous l'azote, qui fait NH₃ : il fait PH₃.",
          b: "Oui : PH₃. Une famille, ce sont les mêmes manières : le carbone et le silicium tiennent quatre hydrogènes, l'azote et le phosphore trois, l'oxygène et le soufre deux, H₂O et H₂S.",
          c: "Rien ne change en descendant d'une case : les cousins ont les mêmes manières. L'azote tient trois hydrogènes, NH₃ ; le phosphore, juste en dessous, aussi : PH₃.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Après le chlore viennent l'argon, 40, un gaz qui ne réagit presque avec rien, comme le néon, et le potassium, 39, un métal qui réagit vivement avec l'eau, comme le sodium. Où les ranges-tu ?",
        reponses: [
          { id: "a", texte: "L'argon sous le néon, le potassium sous le sodium" },
          { id: "b", texte: "Par masse : le potassium d'abord, sous le néon" },
          { id: "c", texte: "On les met de côté : ils cassent le rangement" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les manières comptent plus que les masses : l'argon va sous le néon, et le potassium ouvre la ligne suivante, sous le sodium. Les numéros le confirment : argon 18, potassium 19. Ranger par numéro règle tout.",
          b: "Par masse, le potassium tomberait sous le néon : un métal qui réagit avec l'eau dans la famille d'un gaz qui ne réagit presque avec rien. Les manières comptent plus que les masses : l'argon d'abord, puis le potassium.",
          c: "Une carte qui dérange ne se jette pas : c'est elle qui apprend quelque chose. Les manières comptent plus que les masses : l'argon sous le néon, le potassium sous le sodium. Leurs numéros, 18 et 19, sont dans cet ordre.",
        },
      },
    ],
    mots: [
      { mot: "La classification périodique", texte: "Le tableau des éléments, rangés par numéro. Les manières reviennent à intervalles réguliers : c'est ce que veut dire « périodique »." },
      { mot: "Une période", texte: "Une ligne du tableau. On va à la ligne quand les manières recommencent." },
      { mot: "Une famille", texte: "Une colonne du tableau : des éléments aux mêmes manières, comme le lithium, le sodium et le potassium, ou le fluor et le chlore." },
    ],
  },

  // ---- Étape 4 (collège, seconde) : prévoir un élément inconnu ---------------------------------
  tableau4: {
    accroche: [
      "Tu continues le rangement par masse. Après le zinc, 65, l'élément connu suivant est l'arsenic, 75, qui a les manières du phosphore.",
      "Posé juste après le zinc, il tomberait sous l'aluminium, dans une famille qui n'est pas la sienne.",
      "Que faire ?",
    ],
    figure: ARSENIC_MAL_PLACE,
    pari: {
      reponses: [
        { id: "a", texte: "Le poser sous l'aluminium : on range par masse" },
        { id: "b", texte: "Laisser deux cases vides, pour qu'il tombe sous le phosphore" },
        { id: "c", texte: "Le retirer du tableau : il ne rentre nulle part" },
      ],
      bonne: "b",
      relectures: {
        a: "Les masses donnent l'ordre, mais ce sont les manières qui font les colonnes. Sous l'aluminium, l'arsenic casserait sa famille. Mieux vaut laisser deux cases vides : il tombe alors sous le phosphore, son cousin.",
        b: "Gagné. Deux cases vides, et l'arsenic tombe sous le phosphore, son cousin. C'est ce qu'a fait Mendeleïev : là où la colonne ne tient pas, il laisse le trou, et il parie qu'un élément inconnu viendra le remplir.",
        c: "Un élément qui existe ne se jette pas : c'est le rangement qui doit s'adapter. Laisse deux cases vides après le zinc : l'arsenic tombe sous le phosphore, son cousin, et les trous attendent des éléments pas encore trouvés.",
      },
    },
    gestes: [
      {
        bouton: "Laisser les cases vides",
        figure: DEUX_CASES_VIDES,
        texte: "Deux cases vides après le zinc, et chacun retrouve sa famille : l'arsenic sous le phosphore, le sélénium sous le soufre. Mendeleïev fait ce pari : les trous sont des éléments que personne n'a encore trouvés.",
      },
      {
        bouton: "Décrire l'absent",
        figure: { type: "tableau", entetes: ["", "annoncé en 1871", "le gallium, 1875"], lignes: [["masse", "environ 68", "69,7"], ["densité", "5,9", "5,9"], ["il fond", "facilement", "à 30 °C"], ["son oxyde", "X₂O₃", "Ga₂O₃"]], alt: "Un tableau. Annoncé en 1871 : masse environ 68, densité 5,9, fond facilement, oxyde X₂O₃. Le gallium, trouvé en 1875 : masse 69,7, densité 5,9, fond à 30 °C, oxyde Ga₂O₃." },
        texte: "La case sous l'aluminium, Mendeleïev la décrit d'avance : une masse autour de 68, une densité de 5,9, un métal qui fond facilement. En 1875, on trouve le gallium : 69,7, et 5,9. Il fond à 30 °C, dans la main.",
      },
      {
        bouton: "Remplir les cases",
        figure: CASES_REMPLIES,
        texte: "En 1886, la case sous le silicium se remplit à son tour : le germanium, lui aussi tel qu'annoncé. C'est ce qui a convaincu tout le monde : un bon rangement prédit ce qu'on n'a pas encore vu.",
      },
    ],
    aRefaire: "Avec quelqu'un : reprends tes quinze cartes de la réussite du chimiste, rangées en deux lignes. Pendant que tu fermes les yeux, il en retourne une, face cachée. Devine sa masse d'après ses voisins, et ses manières d'après sa colonne. Puis retourne-la.",
    defis: [
      {
        type: "nombre",
        consigne: "Une case vide sous le silicium, 28, et au-dessus de l'étain, 119. Pour deviner la masse de l'absent, prends la moyenne de ces deux voisins de colonne. Quelle masse trouves-tu ?",
        attendu: 73.5,
        tolerance: 0.5,
        reussi: "Oui : (28 + 119) ÷ 2 = 73,5. Le germanium, trouvé dans cette case en 1886, a une masse de 72,6 : une case vide se devine à un ou deux près.",
        rate: "La moyenne de deux nombres : ajoute-les, puis divise par deux.",
        indices: {
          "147": "C'est la somme. La moyenne de deux nombres, c'est leur somme divisée par 2.",
          "91": "Tu as fait la différence, 119 − 28. La moyenne, c'est la somme divisée par 2.",
          "45.5": "Ça, c'est la moitié de la différence. La moyenne : (28 + 119) ÷ 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche ce qu'un bon rangement permet d'annoncer d'un élément que personne n'a encore trouvé.",
        elements: [
          { id: "a", texte: "Sa masse, à peu près" },
          { id: "b", texte: "Le nom de celui qui le trouvera" },
          { id: "c", texte: "Sa densité" },
          { id: "d", texte: "Avec quoi il réagit" },
          { id: "e", texte: "L'année où on le trouvera" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui : la masse et la densité se devinent d'après les voisins, les manières d'après la colonne. Le nom du découvreur et l'année, aucun tableau ne les prédit.",
        rate: "Ce que les voisins de ligne et de colonne peuvent dire de l'absent, c'est de la chimie : des nombres et des manières.",
      },
      {
        type: "choix",
        consigne: "Le piège. En 1875, le gallium est trouvé : sa masse est presque celle annoncée. Mais la première densité mesurée est bien plus faible que les 5,9 prévus. Que conclure ?",
        reponses: [
          { id: "a", texte: "Le rangement de Mendeleïev est faux" },
          { id: "b", texte: "Ce n'est pas l'élément de cette case" },
          { id: "c", texte: "Il faut refaire la mesure" },
        ],
        bonne: "c",
        relectures: {
          a: "Une seule mesure contre une prédiction qui tient déjà sur la masse et sur les manières : c'est la mesure qu'il faut vérifier d'abord. En recommençant, on a trouvé 5,9, la densité annoncée.",
          b: "Sa masse, ses manières, sa place : tout le met dans cette case. Une seule mesure ne tient pas, c'est elle qu'il faut refaire. En recommençant, on a trouvé 5,9, la densité annoncée.",
          c: "Oui. Le découvreur a d'abord cru que Mendeleïev s'était trompé ; en recommençant, il a trouvé 5,9, la densité annoncée. Une prédiction qui tient sur la masse et les manières vaut bien une seconde mesure.",
        },
      },
    ],
    mots: [
      { mot: "Une case vide", texte: "La place d'un élément qu'on n'a pas encore trouvé. Ses voisins de ligne et de colonne disent d'avance sa masse et ses manières." },
      { mot: "Le gallium", texte: "Trouvé en 1875 dans la case vide sous l'aluminium : masse 69,7, densité 5,9, comme annoncé. Il fond dans la main." },
      { mot: "Prédire", texte: "Un bon rangement annonce ce qu'on n'a pas encore vu. C'est ce qui a convaincu tout le monde que le tableau disait vrai." },
    ],
  },

  // ---- Étape 5 (collège, seconde) : une famille d'éléments --------------------------------------
  tableau5: {
    accroche: [
      "Un grain de lithium posé sur l'eau pétille doucement. Un grain de sodium file en crachant.",
      "Le potassium, juste sous le sodium dans le tableau, s'enflamme. Deux cases plus bas, le césium fait exploser le bocal.",
      "Et le rubidium, entre le potassium et le césium, que ferait-il dans l'eau ?",
    ],
    figure: ALCALINS_DANS_L_EAU,
    pari: {
      reponses: [
        { id: "a", texte: "Il s'enflammerait, plus vivement encore que le potassium" },
        { id: "b", texte: "On ne peut pas le savoir sans essayer" },
        { id: "c", texte: "Il pétillerait doucement, comme le lithium" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Dans une même colonne, les éléments réagissent de la même façon, de plus en plus fort en descendant. Le rubidium, entre le potassium et le césium, s'enflamme au contact de l'eau, plus vivement que le potassium.",
        b: "On peut le prévoir sans essayer : c'est tout l'intérêt du tableau. Dans une colonne, les manières sont les mêmes, de plus en plus fortes en descendant. Le rubidium, entre le potassium et le césium, s'enflamme dans l'eau.",
        c: "Le lithium est en haut de la colonne, le plus calme. En descendant, les manières restent les mêmes mais s'emballent : le rubidium, sous le potassium, s'enflamme dans l'eau, plus vivement encore.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la colonne",
        figure: { type: "tableau", entetes: ["l'élément", "dans l'eau"], lignes: [["lithium, Li", "il pétille"], ["sodium, Na", "il file en crachant"], ["potassium, K", "il s'enflamme"], ["rubidium, Rb", "plus vite encore"], ["césium, Cs", "il explose"]], alt: "Un tableau. Dans l'eau : le lithium pétille, le sodium file en crachant, le potassium s'enflamme, le rubidium plus vite encore, le césium explose." },
        texte: "La première colonne du tableau, ce sont les alcalins : des métaux mous, qu'on coupe au couteau, et avides d'eau. Tous réagissent avec elle de la même façon, de plus en plus fort en descendant. On les garde dans l'huile, loin de l'air humide.",
      },
      {
        bouton: "Passer à l'autre bout",
        figure: COLONNES_AUX_BORDS,
        texte: "La dernière colonne, ce sont les gaz nobles : hélium, néon, argon. Ils ne réagissent avec presque rien. L'hélium gonfle les ballons sans danger, l'argon protège le filament des vieilles ampoules. Les éléments d'une colonne forment une famille.",
      },
      {
        bouton: "Faire la famille du chlore",
        figure: { type: "tableau", entetes: ["l'élément", "chez toi, à 20 °C", "avec le sodium"], lignes: [["fluor, F", "un gaz", "NaF"], ["chlore, Cl", "un gaz", "NaCl"], ["brome, Br", "un liquide", "NaBr"], ["iode, I", "un solide", "NaI"]], alt: "Un tableau. Le fluor, un gaz, fait NaF avec le sodium ; le chlore, un gaz, NaCl ; le brome, un liquide, NaBr ; l'iode, un solide, NaI." },
        texte: "L'avant-dernière colonne, celle du chlore : le fluor, le chlore, le brome, l'iode. Gaz, liquide ou solide, ils ont les mêmes manières : ils attaquent les métaux, et avec le sodium chacun fait un sel, NaF, NaCl, NaBr, NaI.",
      },
    ],
    aRefaire: "Lis l'étiquette du sel de table : du chlorure de sodium. Puis, dans le placard ou au magasin, celle d'un sel de régime : du chlorure de potassium. Le cousin du sodium a pris sa place, et le goût reste salé, un peu amer. Sur une bouteille d'eau minérale, cherche les deux cousins.",
    defis: [
      {
        type: "nombre",
        consigne: "Trois gaz nobles : le néon porte le numéro 10, l'argon le 18, le krypton le 36. Le xénon est juste sous le krypton, et la ligne du krypton compte 18 cases. Quel est le numéro du xénon ?",
        attendu: 54,
        reussi: "Oui : 36 + 18 = 54. Le xénon est un gaz noble lui aussi : il ne réagit avec presque rien, comme toute sa famille.",
        rate: "Pour descendre d'une case dans une colonne, on ajoute la longueur de la ligne qu'on quitte.",
        indices: {
          "44": "Tu as ajouté 8, la longueur des petites lignes du haut. La ligne du krypton compte 18 cases : 36 + 18.",
          "72": "Tu as doublé 36. Pour descendre d'une case, on ajoute la longueur de la ligne : 36 + 18.",
          "26": "Tu as ajouté 8 à l'argon. Le xénon est sous le krypton : 36 + 18.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les éléments de la famille du sodium.",
        elements: [
          { id: "a", texte: "Le lithium" },
          { id: "b", texte: "Le chlore" },
          { id: "c", texte: "Le potassium" },
          { id: "d", texte: "Le néon" },
          { id: "e", texte: "Le césium" },
          { id: "f", texte: "Le magnésium" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : le lithium, le potassium et le césium, la première colonne, les alcalins. Le chlore est de l'avant-dernière, le néon de la dernière ; le magnésium, juste à côté du sodium, est un voisin de ligne, pas un cousin.",
        rate: "Une famille, c'est une colonne : cherche les métaux mous qui réagissent avec l'eau, comme le sodium.",
      },
      {
        type: "choix",
        consigne: "Le piège. À 20 °C, le chlore est un gaz, le brome un liquide, l'iode un solide. Sont-ils vraiment de la même famille ?",
        reponses: [
          { id: "a", texte: "Non : un gaz, un liquide et un solide n'ont rien de commun" },
          { id: "b", texte: "Oui : une famille partage des manières, pas un état" },
          { id: "c", texte: "Non : une famille a toujours le même état, comme les gaz nobles" },
        ],
        bonne: "b",
        relectures: {
          a: "L'état change en descendant la colonne, mais les manières restent : tous trois attaquent les métaux, et avec le sodium chacun fait un sel, NaCl, NaBr, NaI. Une famille se reconnaît à ce qu'elle fait.",
          b: "Oui. Gaz, liquide ou solide, ils attaquent les métaux et font avec le sodium des sels qui se ressemblent : NaCl, NaBr, NaI. Une famille se reconnaît à ses manières, pas à son état.",
          c: "Les gaz nobles sont tous des gaz, c'est vrai, mais ce n'est pas ça qui en fait une famille : c'est qu'ils ne réagissent avec presque rien. Le chlore, le brome et l'iode font tous un sel avec le sodium : une famille.",
        },
      },
    ],
    mots: [
      { mot: "Les alcalins", texte: "La première colonne : lithium, sodium, potassium… Des métaux mous, avides d'eau, de plus en plus violents en descendant." },
      { mot: "Les gaz nobles", texte: "La dernière colonne : hélium, néon, argon… Des gaz qui ne réagissent avec presque rien." },
      { mot: "Les halogènes", texte: "L'avant-dernière colonne : fluor, chlore, brome, iode. Ils attaquent les métaux et font avec eux des sels." },
    ],
  },

  // ---- Étape 6 (collège, seconde) : la couleur d'une flamme ------------------------------------
  tableau6: {
    accroche: [
      "Quand l'eau salée d'une casserole déborde sur la flamme bleue de la gazinière, la flamme devient jaune vif.",
      "Un feu d'artifice éclate en rouge, en vert, en jaune, sans une goutte de peinture.",
      "D'où viennent ces couleurs ?",
    ],
    figure: FEU_D_ARTIFICE,
    pari: {
      reponses: [
        { id: "a", texte: "Des éléments chauffés : chacun a sa couleur" },
        { id: "b", texte: "De la chaleur : plus c'est chaud, plus ça change" },
        { id: "c", texte: "De colorants ajoutés, comme dans les bonbons" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Chauffé dans une flamme, chaque élément émet des couleurs qui lui sont propres : le sodium du sel, du jaune ; le strontium, du rouge ; le cuivre, du vert ; le potassium, du violet. Les artificiers choisissent leurs couleurs dans le tableau.",
        b: "La chaleur fait rougir puis blanchir un fer chauffé, mais ici la même flamme devient jaune avec du sel et verte avec du cuivre, sans changer de chaleur. La couleur dépend de l'élément chauffé.",
        c: "Un colorant de bonbon brûlerait sans colorer la flamme. Ce sont des éléments, chauffés, qui émettent leur couleur : du strontium pour le rouge, du sodium pour le jaune, du cuivre pour le vert.",
      },
    },
    gestes: [
      {
        bouton: "Passer quatre sels dans la flamme",
        figure: { type: "tableau", entetes: ["l'élément", "on le trouve dans", "sa flamme"], lignes: [["sodium", "le sel de table", "jaune"], ["potassium", "le sel de régime", "violette"], ["cuivre", "les fils électriques", "verte"], ["strontium", "les feux d'artifice", "rouge"]], alt: "Un tableau. Le sodium, du sel de table, fait une flamme jaune ; le potassium, du sel de régime, violette ; le cuivre, des fils électriques, verte ; le strontium, des feux d'artifice, rouge." },
        texte: "Au laboratoire, on trempe un fil dans un sel et on le passe dans la flamme : le sodium la fait jaune, le potassium violette, le cuivre verte, le strontium rouge. Chaque élément signe de sa couleur : c'est le test de flamme.",
      },
      {
        bouton: "Étaler la lumière",
        figure: DEUX_SPECTRES,
        texte: "Passée dans un prisme, la lumière d'une lampe blanche s'étale en arc-en-ciel. Celle du sodium chauffé tient presque toute dans un trait jaune, toujours au même endroit. Chaque élément a ses traits, comme un code-barres : ils viennent de ses électrons.",
      },
      {
        bouton: "Lire la lumière du Soleil",
        figure: SPECTRE_DU_SOLEIL,
        texte: "La lumière du Soleil, étalée par un prisme, est barrée de traits sombres, aux places exactes des traits des éléments : l'hydrogène, le sodium, le fer. On lit ainsi de quoi sont faites des étoiles à des années-lumière, sans y aller.",
      },
    ],
    aRefaire: "Incline un vieux CD sous une lampe et regarde son reflet : la lumière s'y étale en couleurs. Compare une lampe à LED et, s'il y en a un, un tube fluorescent de garage : le tube donne des traits de couleur séparés, la signature de ce qui brille dedans. Jamais le Soleil.",
    defis: [
      {
        type: "nombre",
        consigne: "Une boîte de 24 feux de Bengale : chacun colore sa flamme avec un seul élément. Un tiers donnent du rouge, un quart du vert, les autres du jaune. Combien contiennent du sodium ?",
        attendu: 10,
        unite: "feux",
        reussi: "Oui : 24 ÷ 3 = 8 rouges, au strontium ; 24 ÷ 4 = 6 verts, au cuivre ; il reste 24 − 8 − 6 = 10 jaunes, au sodium.",
        rate: "Le jaune, c'est le sodium. Compte d'abord les rouges et les verts, puis ce qui reste.",
        indices: {
          "8": "8, ce sont les rouges, au strontium. Le sodium fait du jaune : ce qui reste après les rouges et les verts.",
          "6": "6, ce sont les verts, au cuivre. Le sodium fait du jaune : ce qui reste après les rouges et les verts.",
          "14": "14, ce sont les rouges et les verts ensemble. Le jaune, c'est le reste : 24 − 14.",
        },
      },
      {
        type: "choix",
        consigne: "Un sel inconnu colore la flamme en vert. Quel élément contient-il ?",
        reponses: [
          { id: "a", texte: "Du sodium" },
          { id: "b", texte: "Du strontium" },
          { id: "c", texte: "Du cuivre" },
        ],
        bonne: "c",
        relectures: {
          a: "Le sodium signe en jaune, celui de la gazinière quand l'eau salée déborde. Le vert, c'est le cuivre.",
          b: "Le strontium signe en rouge, celui des feux d'artifice. Le vert, c'est le cuivre.",
          c: "Oui : une flamme verte signe le cuivre. Le test de flamme dit ce qu'il y a dans un sel, sans rien dissoudre ni peser.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un sel de potassium devrait donner une flamme violette. Pourtant, on voit surtout du jaune. Pourquoi ?",
        reponses: [
          { id: "a", texte: "Le potassium donne du jaune, en fait" },
          { id: "b", texte: "La flamme était trop chaude" },
          { id: "c", texte: "Une trace de sodium suffit à cacher le violet" },
        ],
        bonne: "c",
        relectures: {
          a: "Le potassium signe bien en violet, mais d'un violet pâle. Le jaune vient d'une trace de sodium : presque tout en contient un peu, ne serait-ce que la sueur des doigts, et son jaune est très vif.",
          b: "La chaleur ne change pas la signature d'un élément. Le jaune vient d'une trace de sodium, presque partout, ne serait-ce que la sueur des doigts : son jaune très vif cache le violet pâle du potassium.",
          c: "Oui. Le jaune du sodium est très vif, et presque tout en contient une trace, ne serait-ce que la sueur des doigts. Pour voir le violet du potassium, les chimistes regardent à travers un verre bleu qui arrête le jaune.",
        },
      },
    ],
    mots: [
      { mot: "Le test de flamme", texte: "Chauffer un sel dans une flamme et regarder sa couleur : jaune pour le sodium, violette pour le potassium, verte pour le cuivre, rouge pour le strontium." },
      { mot: "Le spectre", texte: "La lumière étalée en couleurs, par un prisme. Un élément chauffé n'y laisse que quelques traits, toujours aux mêmes places : sa signature." },
      { mot: "La lumière des étoiles", texte: "Des traits sombres dans les couleurs d'une étoile disent les éléments qui s'y trouvent, lus à des années-lumière." },
    ],
  },

  // ---- Étape 7 (seconde) : la configuration électronique ---------------------------------------
  tableau7: {
    accroche: [
      "Le sodium a onze électrons autour de son noyau. Ils ne sont pas n'importe où : ils se rangent par couches, comme les pelures d'un oignon.",
      "La première couche en prend 2 au plus, la suivante 8.",
      "Combien de couches pour le sodium, et combien d'électrons sur la dernière ?",
    ],
    figure: labo({ atome: { mode: "couches" }, curseur: curseurZ(), alt: "Le noyau du sodium, +11, et ses électrons sur trois cercles : 2, puis 8, puis 1 seul. À droite, Na, et sa case allumée dans le tableau. En bas, la glissière du numéro Z." }),
    pari: {
      reponses: [
        { id: "a", texte: "Deux couches : 2 électrons, puis 9" },
        { id: "b", texte: "Trois couches : 2, 8, et 1 tout seul dehors" },
        { id: "c", texte: "Trois couches à peu près égales : 4, 4 et 3" },
      ],
      bonne: "b",
      relectures: {
        a: "La deuxième couche est pleine à 8 : le neuvième électron doit en commencer une troisième. Le sodium a trois couches : 2, 8, et 1 tout seul sur la dernière.",
        b: "Gagné. 2 sur la première, 8 sur la deuxième, et le onzième seul sur la troisième. C'est lui, l'électron de la dernière couche, qui fera toute la chimie du sodium.",
        c: "Les couches ne se partagent pas les électrons : chacune se remplit avant la suivante. 2 sur la première, 8 sur la deuxième, et le onzième seul sur la troisième.",
      },
    },
    gestes: [
      {
        bouton: "Remplir les couches",
        figure: labo({ atome: { mode: "couches" }, curseur: curseurZ(), alt: "L'atome dont on règle le numéro Z, de 1 à 18 ; ses électrons se rangent sur leurs couches, ceux de la dernière en couleur." }),
        texte: "Fais monter Z de 1 à 18. Les deux premiers électrons remplissent la première couche ; du lithium au néon, la deuxième, jusqu'à 8 ; du sodium à l'argon, la troisième. Ceux de la dernière couche, en couleur, sont les électrons de valence.",
      },
      {
        bouton: "Écrire la configuration",
        figure: { type: "tableau", entetes: ["l'atome", "par couche", "la configuration"], lignes: [["C, Z = 6", "2, 4", "1s² 2s² 2p²"], ["Na, Z = 11", "2, 8, 1", "1s² 2s² 2p⁶ 3s¹"], ["Cl, Z = 17", "2, 8, 7", "1s² 2s² 2p⁶ 3s² 3p⁵"]], alt: "Un tableau. Le carbone, Z = 6 : 2, 4, soit 1s² 2s² 2p². Le sodium, Z = 11 : 2, 8, 1, soit 1s² 2s² 2p⁶ 3s¹. Le chlore, Z = 17 : 2, 8, 7, soit 1s² 2s² 2p⁶ 3s² 3p⁵." },
        texte: "Au lycée, on écrit plus finement : la première couche, c'est 1s ; la deuxième, 2s puis 2p, 2 + 6 = 8 ; la troisième commence par 3s puis 3p. L'exposant compte les électrons : 1s² 2s² 2p⁶ 3s¹, c'est 2 + 2 + 6 + 1 = 11.",
      },
      {
        bouton: "Lire une colonne",
        figure: { type: "tableau", entetes: ["l'atome", "par couche", "de valence"], lignes: [["le lithium", "2, 1", "1"], ["le sodium", "2, 8, 1", "1"], ["le fluor", "2, 7", "7"], ["le chlore", "2, 8, 7", "7"]], alt: "Un tableau. Le lithium, 2, 1 : un électron de valence. Le sodium, 2, 8, 1 : un aussi. Le fluor, 2, 7 : sept. Le chlore, 2, 8, 7 : sept aussi." },
        texte: "Le lithium et le sodium ont chacun 1 électron de valence : ils sont dans la même colonne, et se ressemblent. Le fluor et le chlore en ont 7. La ligne du tableau dit le nombre de couches ; la colonne, le nombre d'électrons de valence.",
      },
    ],
    aRefaire: "Sur une feuille, dessine un point, le noyau, et trois cercles autour. Avec des haricots secs, range les 11 électrons du sodium : 2 sur le premier cercle, 8 sur le deuxième, ce qui reste sur le troisième. Recommence avec le chlore, 17, puis l'argon, 18. Lequel a son dernier cercle plein ?",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve l'atome qui a trois couches et 7 électrons sur la dernière.",
        figure: labo({
          atome: { mode: "couches" }, curseur: curseurZ(40),
          objectif: { corps: "z", mode: "arreter", mesure: { cle: "z", min: 17, max: 17 } },
          alt: "L'atome dont on règle le numéro Z ; il part de l'hydrogène, Z = 1.",
        }),
        reussi: "Oui : le chlore, Z = 17 : 2, 8, 7, soit 1s² 2s² 2p⁶ 3s² 3p⁵. Il est dans la colonne du fluor, 2, 7 : sept électrons de valence chacun.",
        rate: "Trois couches : Z est entre 11 et 18. Il en faut 7 sur la troisième : 2 + 8 + 7.",
      },
      {
        type: "nombre",
        consigne: "Le phosphore a 15 électrons. Combien en a-t-il sur sa dernière couche ?",
        attendu: 5,
        reussi: "Oui : 2 + 8 = 10 sur les deux premières, et 15 − 10 = 5 sur la troisième. 1s² 2s² 2p⁶ 3s² 3p³ : 3s² et 3p³, cinq électrons de valence.",
        rate: "Remplis dans l'ordre : 2 sur la première couche, 8 sur la deuxième, le reste sur la troisième.",
        indices: {
          "8": "8, c'est la deuxième couche, pleine. Après 2 + 8 = 10, combien en reste-t-il des 15 ?",
          "3": "C'est l'exposant de 3p³. Mais la troisième couche commence par 3s², deux électrons de plus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève écrit la configuration de l'azote, Z = 7 : 1s² 2s⁵. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : 2 + 5 = 7" },
          { id: "b", texte: "Faux : 2s n'en prend que 2 ; c'est 1s² 2s² 2p³" },
          { id: "c", texte: "Faux : c'est 1s⁷, la première couche d'abord" },
        ],
        bonne: "b",
        relectures: {
          a: "Le compte est bon, mais 2s ne prend que 2 électrons : les suivants vont en 2p. 1s² 2s² 2p³, c'est 2 + 2 + 3 = 7, et la deuxième couche, 2s et 2p, en porte 5.",
          b: "Oui. 1s et 2s prennent 2 électrons chacune, 2p en prend 6 : l'azote s'écrit 1s² 2s² 2p³. Sa deuxième couche, 2s et 2p, porte 5 électrons de valence.",
          c: "La première couche, 1s, est pleine à 2 : impossible d'y en mettre 7. 1s², puis 2s², puis 2p³ : la deuxième couche porte 5 électrons.",
        },
      },
    ],
    mots: [
      { mot: "Les couches", texte: "Les électrons se rangent autour du noyau : 2 au plus sur la première, 8 sur la deuxième, 8 sur la troisième jusqu'à l'argon." },
      { mot: "La configuration", texte: "L'écriture fine des couches : 1s, puis 2s et 2p, puis 3s et 3p. Le sodium : 1s² 2s² 2p⁶ 3s¹." },
      { mot: "Les électrons de valence", texte: "Ceux de la dernière couche. Ils font la chimie de l'atome ; dans une colonne du tableau, tous en ont autant." },
    ],
  },

  // ---- Étape 8 (seconde) : les ions, l'octet et le duet -----------------------------------------
  tableau8: {
    accroche: [
      "Le néon, l'argon : des gaz qui ne réagissent avec presque rien. Leur dernière couche est pleine, 8 électrons.",
      "Le sodium a 1 électron sur sa dernière couche ; le chlore, 7.",
      "Que fait chacun pour avoir, lui aussi, 8 électrons sur sa dernière couche ?",
    ],
    figure: labo({ atome: { mode: "ion" }, curseur: curseurZ(), alt: "Un atome de sodium qui a perdu son électron du dehors : il en reste 2, puis 8, et un rond vide s'éloigne. À droite, l'ion Na⁺, et le tableau, où le néon est cerclé de vert." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le sodium en gagne 7, le chlore en gagne 1" },
        { id: "b", texte: "Le sodium perd son électron, le chlore en gagne un" },
        { id: "c", texte: "Les deux en perdent : le sodium 1, le chlore 7" },
      ],
      bonne: "b",
      relectures: {
        a: "Pour le chlore, oui. Mais le sodium a plus simple : perdre son électron seul. Il lui reste alors 2, 8, comme le néon. Perdre 1 électron coûte bien moins que d'en gagner 7.",
        b: "Gagné. Le sodium perd 1 électron : 2, 8, comme le néon, et il devient l'ion Na⁺. Le chlore en gagne 1 : 2, 8, 8, comme l'argon, l'ion Cl⁻. Chacun prend le chemin le plus court.",
        c: "Le sodium, oui : il perd 1 électron et devient Na⁺. Le chlore, lui, est tout près de 8 : il en gagne 1 au lieu d'en perdre 7, et devient Cl⁻, avec 2, 8, 8, comme l'argon.",
      },
    },
    gestes: [
      {
        bouton: "Former les ions",
        figure: labo({ atome: { mode: "ion" }, curseur: curseurZ(), alt: "L'atome dont on règle le numéro Z : les électrons perdus s'éloignent, les électrons gagnés s'ajoutent en couleur ; à droite, l'ion formé." }),
        texte: "Promène Z. 1, 2 ou 3 électrons de valence : l'atome les perd. 5, 6 ou 7 : il en gagne 3, 2 ou 1, jusqu'à 8. Perdre des électrons, négatifs, rend l'ion positif : Na⁺, Mg²⁺ ; en gagner le rend négatif : Cl⁻, O²⁻.",
      },
      {
        bouton: "Compter les charges",
        figure: { type: "tableau", entetes: ["", "protons", "électrons", "charge"], lignes: [["l'atome Na", "11", "11", "0"], ["l'ion Na⁺", "11", "10", "+ 1"], ["l'atome O", "8", "8", "0"], ["l'ion O²⁻", "8", "10", "− 2"]], alt: "Un tableau. L'atome Na : 11 protons, 11 électrons, charge 0. L'ion Na⁺ : 11 et 10, charge + 1. L'atome O : 8 et 8, charge 0. L'ion O²⁻ : 8 protons, 10 électrons, charge − 2." },
        texte: "Un atome a autant d'électrons que de protons : il est neutre. L'ion Na⁺ garde ses 11 protons, mais n'a plus que 10 électrons : une charge positive en trop. L'ion O²⁻ a 10 électrons pour 8 protons : deux charges négatives. Le noyau ne change pas.",
      },
      {
        bouton: "Le duet, et ceux qui partagent",
        figure: labo({ atome: { mode: "ion" }, curseur: curseurZ(68), alt: "L'atome de lithium, 2, 1, qui perd son électron du dehors ; il lui reste 2 électrons, comme l'hélium, cerclé de vert." }),
        texte: "Le lithium perd son électron : il lui reste 2 électrons, comme l'hélium, dont l'unique couche est pleine à 2. Là, c'est la règle du duet. Le carbone, 2, 4, devrait perdre ou gagner 4 électrons : trop coûteux, il partage plutôt les siens.",
      },
    ],
    aRefaire: "Lis l'étiquette d'une bouteille d'eau minérale : elle donne la liste de ses ions, calcium Ca²⁺, magnésium Mg²⁺, sodium Na⁺, chlorure Cl⁻… Range-les en deux colonnes : charge positive, charge négative. Puis cherche dans un tableau périodique la colonne du calcium et celle du magnésium : la même ?",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve un atome qui devient un ion 2−.",
        figure: labo({
          atome: { mode: "ion" }, curseur: curseurZ(40),
          objectif: { corps: "z", mode: "arreter", mesure: { cle: "charge", min: -2, max: -2 } },
          alt: "L'atome dont on règle le numéro Z, et l'ion qu'il forme ; il part de l'hydrogène.",
        }),
        reussi: "Oui. L'oxygène, 2, 6, gagne 2 électrons : O²⁻, comme le néon. Le soufre, 2, 8, 6, aussi : S²⁻, comme l'argon. Même colonne, même sorte d'ion.",
        rate: "Un ion 2− a gagné deux électrons : il lui en manquait deux pour arriver à 8. Cherche 6 électrons sur la dernière couche.",
      },
      {
        type: "nombre",
        consigne: "L'atome d'aluminium a 13 électrons. Combien d'électrons a l'ion aluminium, Al³⁺ ?",
        attendu: 10,
        reussi: "Oui : Al³⁺ a perdu 3 électrons, 13 − 3 = 10. Il garde ses 13 protons : 3 charges positives en trop. Il lui reste 2, 8, comme le néon.",
        rate: "Le signe + dit que l'ion a perdu des électrons ; le 3 dit combien.",
        indices: {
          "16": "Al³⁺ est positif : il a perdu des électrons, il n'en a pas gagné. 13 − 3.",
          "13": "13, c'est l'atome, neutre. L'ion a perdu 3 électrons.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « Na⁺ porte une charge + : le sodium a gagné un proton. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : la charge + vient d'un proton de plus" },
          { id: "b", texte: "Faux : il a perdu un électron ; ses protons restent 11" },
          { id: "c", texte: "Faux : il a gagné un électron, qui est positif" },
        ],
        bonne: "b",
        relectures: {
          a: "Un proton de plus, et ce ne serait plus du sodium, mais du magnésium : le nombre de protons fait l'élément. Na⁺ a gardé ses 11 protons et perdu un électron, négatif : il reste une charge + en trop.",
          b: "Oui. Le noyau ne change pas : 11 protons, toujours du sodium. Il manque un électron, négatif : 11 charges + pour 10 charges −, il en reste une positive.",
          c: "L'électron est négatif. Pour devenir positif, l'atome en perd un : 11 protons pour 10 électrons, une charge + en trop.",
        },
      },
    ],
    mots: [
      { mot: "Un ion", texte: "Un atome qui a perdu ou gagné des électrons. Perdre le rend positif, Na⁺ ; gagner, négatif, Cl⁻." },
      { mot: "La règle de l'octet", texte: "Un atome perd ou gagne des électrons pour avoir 8 électrons sur sa dernière couche, comme le gaz noble le plus proche." },
      { mot: "La règle du duet", texte: "Pour les atomes proches de l'hélium, le lithium, le béryllium : 2 électrons, comme lui." },
    ],
  },

  // ---- Étape 9 (seconde) : le solide ionique ----------------------------------------------------
  tableau9: {
    accroche: [
      "Le sodium donne un électron, le chlore le prend : voici deux ions, Na⁺ et Cl⁻, de charges opposées.",
      "Ils s'attirent, et des milliards de milliards s'empilent en un grain de sel.",
      "Dans un grain de sel, combien d'ions Cl⁻ pour un ion Na⁺ ?",
    ],
    figure: labo({ atome: { mode: "cristal" }, curseur: curseurDesIons, alt: "Deux ions sodium, rouges, en haut ; un ion chlorure, bleu, en bas, relié à eux par des traits fins. Les charges ne s'annulent pas : « pas neutre ». La glissière ajoute des ions négatifs." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un pour un : le cristal est neutre" },
        { id: "b", texte: "Deux Cl⁻ pour un Na⁺, comme dans l'eau, H₂O" },
        { id: "c", texte: "Six : chaque Na⁺ est entouré de six Cl⁻" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une charge + pour une charge − : un Na⁺ pour un Cl⁻, et le grain de sel est neutre. Sa formule, NaCl, dit cette proportion, un pour un.",
        b: "Deux Cl⁻ apporteraient deux charges − pour une seule +. Le cristal est neutre : un Na⁺ pour un Cl⁻, et sa formule s'écrit NaCl.",
        c: "Chaque Na⁺ est bien entouré de six Cl⁻. Mais chaque Cl⁻ est aussi entouré de six Na⁺ : en tout, il y en a autant de chaque sorte. Un pour un : NaCl.",
      },
    },
    gestes: [
      {
        bouton: "Équilibrer les charges",
        figure: labo({ atome: { mode: "cristal" }, curseur: curseurDesIons, reglages: [CATION, ANION], alt: "Deux ions positifs et des ions négatifs qu'on ajoute un à un ; deux réglages choisissent l'ion positif, Na⁺, Mg²⁺ ou Al³⁺, et l'ion négatif, Cl⁻ ou O²⁻." }),
        texte: "Ajoute des ions négatifs jusqu'à ce que les charges s'annulent. Na⁺ et Cl⁻ : un pour un, NaCl. Choisis Mg²⁺ : il faut deux Cl⁻ par ion, MgCl₂. Un solide ionique est toujours neutre ; sa formule dit la proportion des ions, sans écrire leurs charges.",
      },
      {
        bouton: "Regarder le cristal",
        figure: DAMIER_DE_SEL,
        texte: "Dans le cristal, chaque Na⁺ est entouré de six Cl⁻, et chaque Cl⁻ de six Na⁺ : devant, derrière, dessus, dessous, à gauche, à droite. Ces attractions, partout, font la liaison ionique, si solide que le sel ne fond qu'à 801 °C.",
      },
      {
        bouton: "Compter un grain",
        figure: null,
        texte: "Les ions sont serrés à 0,28 milliardième de mètre. Un grain de sel de 1 mm de côté en aligne donc environ trois millions et demi par arête, et 45 milliards de milliards en tout, rangés en cubes. À la loupe, le grain est un petit cube.",
      },
    ],
    aRefaire: "Verse quelques grains de sel fin sur une feuille et regarde-les à la loupe, ou avec le zoom d'un téléphone : de petits cubes, souvent bien nets. Chacun reproduit, en grand, le rangement des ions. Compare avec des grains de sucre en poudre : ont-ils la même forme ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec l'ion aluminium, Al³⁺, et l'ion oxyde, O²⁻, rends le cristal neutre.",
        figure: labo({
          atome: { mode: "cristal" }, curseur: curseurDesIons, reglages: [CATION, ANION],
          objectif: { corps: "n", mode: "arreter", reglages: { cation: 3, anion: 2 }, mesure: { cle: "neutre", min: 1, max: 1 } },
          alt: "Deux ions positifs, des ions négatifs à ajouter, et les deux réglages ; l'atelier s'ouvre sur Na⁺ et Cl⁻.",
        }),
        reussi: "Oui : 2 Al³⁺ font + 6, 3 O²⁻ font − 6. La formule : Al₂O₃, l'alumine, dont sont faits le rubis et le saphir.",
        rate: "Choisis l'ion Al³⁺ et l'ion O²⁻, puis ajoute des ions négatifs jusqu'à lire « neutre ».",
      },
      {
        type: "nombre",
        consigne: "Le chlorure de calcium sale les routes en hiver. Il est fait d'ions calcium, Ca²⁺, et d'ions chlorure, Cl⁻. Combien d'ions Cl⁻ pour un ion Ca²⁺ ?",
        attendu: 2,
        reussi: "Oui : Ca²⁺ porte deux charges +, il faut deux Cl⁻ pour les compenser. La formule : CaCl₂.",
        rate: "Le cristal est neutre : autant de charges − que de charges +.",
        indices: {
          "1": "Un Cl⁻ n'apporte qu'une charge −, et Ca²⁺ en porte deux +.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève cherche, au microscope, « la molécule de sel » : un Na accroché à un Cl. La trouvera-t-il ?",
        reponses: [
          { id: "a", texte: "Oui : NaCl est une molécule, un Na et un Cl" },
          { id: "b", texte: "Non : il n'y a qu'un empilement d'ions, sans paires" },
          { id: "c", texte: "Non, mais elle existe : trop petite pour se voir" },
        ],
        bonne: "b",
        relectures: {
          a: "Le sel n'a pas de molécules. Chaque Na⁺ attire ses six voisins Cl⁻ autant les uns que les autres : aucun n'est « son » Cl. NaCl dit seulement la proportion, un pour un.",
          b: "Oui. Le cristal est un empilement d'ions, chacun attiré par ses six voisins de l'autre signe, sans préférence. NaCl n'est pas une molécule : la formule dit la proportion, un pour un.",
          c: "Même au plus fin, on ne trouverait pas de paire : chaque Na⁺ est attiré par ses six voisins Cl⁻, sans en préférer un. NaCl dit la proportion des ions, pas une molécule.",
        },
      },
    ],
    mots: [
      { mot: "Un solide ionique", texte: "Un empilement d'ions positifs et négatifs, qui s'attirent dans toutes les directions : le sel, NaCl." },
      { mot: "La liaison ionique", texte: "L'attraction entre ions de charges opposées. Elle est forte : le sel fond à 801 °C." },
      { mot: "La formule", texte: "La proportion des ions, avec le plus petit nombre de chaque sorte pour que tout soit neutre : NaCl, MgCl₂, Al₂O₃." },
    ],
  },

  // ---- Étape 10 (seconde) : les isotopes --------------------------------------------------------
  tableau10: {
    accroche: [
      "Deux atomes de carbone : 6 protons chacun, la même case du tableau, la même chimie.",
      "Pourtant l'un est un peu plus lourd que l'autre, et c'est lui qui sert à dater les momies.",
      "Qu'est-ce qui diffère dans leur noyau ?",
    ],
    figure: labo({ atome: { mode: "isotopes" }, curseur: curseurDesNeutrons, alt: "Le noyau du carbone 12 : six protons rouges et six neutrons gris, serrés. À droite, son écriture : C, avec 12 en haut à gauche et 6 en bas. En bas, la glissière du nombre de neutrons." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le plus lourd a un proton de plus" },
        { id: "b", texte: "Le plus lourd a des neutrons de plus" },
        { id: "c", texte: "Le plus lourd a des électrons de plus" },
      ],
      bonne: "b",
      relectures: {
        a: "Un proton de plus, et ce serait de l'azote : le nombre de protons fait l'élément. Le carbone 14 a toujours 6 protons, et 2 neutrons de plus que le carbone 12 : 8 au lieu de 6.",
        b: "Gagné. Le carbone 12 a 6 protons et 6 neutrons ; le carbone 14, 6 protons et 8 neutrons. Même élément, autre masse : ce sont des isotopes.",
        c: "Les électrons ne pèsent presque rien, et un atome neutre en a autant que de protons : 6 pour le carbone. La différence est dans le noyau : 2 neutrons de plus.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter des neutrons",
        figure: labo({ atome: { mode: "isotopes" }, curseur: curseurDesNeutrons, alt: "Le noyau du carbone, dont on règle le nombre de neutrons ; le compteur dit son nom, son nombre de masse, et s'il est stable." }),
        texte: "Règle les neutrons. Avec 6, le carbone 12, 98,9 % du carbone ; avec 7, le carbone 13, stable aussi ; avec 8, le carbone 14, radioactif : la moitié se défait en 5 730 ans. Toujours 6 protons, toujours du carbone.",
      },
      {
        bouton: "Lire l'écriture",
        figure: { type: "tableau", entetes: ["l'écriture", "protons, Z", "neutrons", "nucléons, A"], lignes: [["¹²₆C", "6", "6", "12"], ["¹⁴₆C", "6", "8", "14"], ["¹₁H", "1", "0", "1"], ["²₁H", "1", "1", "2"]], alt: "Un tableau. Carbone 12 : 6 protons, 6 neutrons, A = 12. Carbone 14 : 6 protons, 8 neutrons, A = 14. Hydrogène 1 : 1 proton, aucun neutron, A = 1. Hydrogène 2 : 1 proton, 1 neutron, A = 2." },
        texte: "En haut à gauche, le nombre de masse A : protons et neutrons ensemble, les nucléons. En bas, le numéro atomique Z. Les neutrons, c'est A − Z : ¹⁴₆C en a 14 − 6 = 8. Des isotopes ont le même Z, pas le même A.",
      },
      {
        bouton: "Changer d'élément",
        figure: labo({ atome: { mode: "isotopes" }, curseur: curseurDesNeutrons, reglages: [ELEMENT_DU_NOYAU], alt: "Le noyau dont on règle les neutrons, et un réglage de l'élément : le carbone, l'hydrogène, l'oxygène, le chlore." }),
        texte: "L'hydrogène a trois isotopes : sans neutron, avec un, le deutérium, avec deux, le tritium, radioactif. L'eau lourde est faite de deutérium : sa molécule pèse 20 au lieu de 18, et un glaçon d'eau lourde coule dans l'eau ordinaire.",
      },
    ],
    aRefaire: "Pose 12 pièces de 1 centime sur la balance de la cuisine : c'est ton noyau de carbone 12, 6 protons et 6 neutrons, qui pèsent presque autant. Note la masse. Ajoute 2 pièces, les 2 neutrons du carbone 14 : la balance voit la différence. Les protons, eux, n'ont pas changé : toujours du carbone.",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis l'oxygène, puis trouve son isotope stable le plus lourd.",
        figure: labo({
          atome: { mode: "isotopes" }, curseur: curseurDesNeutrons, reglages: [ELEMENT_DU_NOYAU],
          objectif: { corps: "n", mode: "arreter", reglages: { protons: 8 }, mesure: { cle: "masse", min: 18, max: 18 } },
          alt: "Le noyau dont on règle les neutrons, et le réglage de l'élément ; l'atelier s'ouvre sur le carbone 12.",
        }),
        reussi: "Oui : l'oxygène 18, 8 protons et 10 neutrons, 0,20 % de l'oxygène. Dans la glace des pôles, sa part raconte la température d'il y a des milliers d'années.",
        rate: "Choisis l'oxygène, puis monte les neutrons : le dernier « stable » avant les radioactifs.",
      },
      {
        type: "nombre",
        consigne: "Le chlore de la nature mélange deux isotopes : 3 atomes sur 4 sont du chlore 35, 1 sur 4 du chlore 37. Quel est leur nombre de masse moyen ?",
        attendu: 35.5,
        reussi: "Oui : (3 × 35 + 37) ÷ 4 = 142 ÷ 4 = 35,5. C'est pour cela que la carte du chlore porte 35,5 : un mélange de jumeaux.",
        rate: "Sur 4 atomes : 3 pèsent 35, 1 pèse 37. Additionne, puis partage en 4.",
        indices: {
          "36": "36, c'est le milieu de 35 et 37, comme s'ils étaient aussi nombreux. Mais le chlore 35 l'est trois fois plus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. ¹⁴₆C et ¹⁴₇N ont le même nombre de masse, 14. Un élève dit : « Ce sont deux isotopes. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : même A, ce sont des isotopes" },
          { id: "b", texte: "Faux : des isotopes ont le même Z ; ici, deux éléments" },
          { id: "c", texte: "Faux : des isotopes ont le même nombre d'électrons" },
        ],
        bonne: "b",
        relectures: {
          a: "Des isotopes ont le même nombre de protons Z, pas le même A. Ici, 6 protons d'un côté, du carbone ; 7 de l'autre, de l'azote : deux éléments qui pèsent pareil.",
          b: "Oui. Le carbone 14 a 6 protons, l'azote 14 en a 7 : deux éléments différents, qui pèsent pareil. Des isotopes ont le même Z, et des A différents.",
          c: "Ils n'ont pas le même nombre d'électrons, c'est vrai, mais c'est une conséquence. La règle porte sur le noyau : des isotopes ont le même nombre de protons Z, 6 ici d'un côté, 7 de l'autre.",
        },
      },
    ],
    mots: [
      { mot: "Des isotopes", texte: "Des atomes d'un même élément, même nombre de protons Z, mais pas le même nombre de neutrons." },
      { mot: "Le nombre de masse A", texte: "Le nombre de nucléons du noyau, protons et neutrons ensemble. Les neutrons : A − Z." },
      { mot: "L'écriture ¹⁴₆C", texte: "Le symbole de l'élément, avec A en haut à gauche et Z en bas : le carbone 14, 6 protons, 8 neutrons." },
    ],
  },

  // ---- La première : l'électronégativité (17 décembre 2026, P4a) -------------------------------
  tableau11: {
    accroche: [
      "Dans une liaison, deux atomes mettent deux électrons en commun.",
      "Mais un chlore et un hydrogène ne sont pas de même force.",
      "Les deux électrons restent-ils bien au milieu ?",
    ],
    figure: laLiaison({ alt: "Un hydrogène et un chlore liés ; le nuage de leurs électrons penche vers le chlore ; δ+ sur l'hydrogène, δ− sur le chlore." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, partagés c'est partagés" },
        { id: "b", texte: "Non, plus près du chlore" },
        { id: "c", texte: "Non, plus près de l'hydrogène, le plus petit" },
      ],
      bonne: "b",
      relectures: {
        a: "Partagés, oui, mais pas à égalité. Le chlore attire les électrons plus fort que l'hydrogène : le nuage penche vers lui, le chlore porte un peu de charge négative, δ−.",
        b: "Gagné. Le chlore est plus électronégatif : il tire les deux électrons à lui. La liaison est polarisée : δ− sur le chlore, δ+ sur l'hydrogène.",
        c: "Ce n'est pas la taille qui décide, c'est l'électronégativité : 3,16 pour le chlore, 2,20 pour l'hydrogène. Le chlore tire plus fort ; les électrons vont vers lui.",
      },
    },
    gestes: [
      {
        bouton: "Changer l'autre atome",
        figure: laLiaison({ x: 40, alt: "L'atelier de la liaison : un hydrogène lié à un atome que le curseur choisit, de l'hydrogène au fluor." }),
        texte: "Glisse : l'hydrogène se lie au carbone, à l'azote, à l'oxygène, au chlore, au fluor. Sous chaque atome, son électronégativité (l'échelle de Pauling). Plus l'écart est grand, plus le nuage penche, plus les charges δ+ et δ− sont marquées.",
      },
      {
        bouton: "Le carbone au lieu de l'hydrogène",
        figure: laLiaison({ x: 40, reglages: [{ cle: "partenaire", nom: "Le premier atome" }], alt: "Le même atelier, avec un réglage : le premier atome est l'hydrogène ou le carbone." }),
        texte: "Le carbone et l'hydrogène ont presque la même électronégativité (2,55 et 2,20) : l'écart, 0,35, est trop petit pour qu'on dise la liaison C-H polarisée. C'est pour ça que les chaînes de carbone et d'hydrogène, comme l'huile, n'ont pas de pôles.",
      },
      {
        bouton: "Où monte l'électronégativité",
        figure: { type: "tableau", entetes: ["", "C", "N", "O", "F"], lignes: [["2ᵉ ligne", "2,55", "3,04", "3,44", "3,98"], ["3ᵉ ligne", "Si 1,90", "P 2,19", "S 2,58", "Cl 3,16"]], alt: "Un tableau des électronégativités. Deuxième ligne : C 2,55, N 3,04, O 3,44, F 3,98. Troisième ligne : Si 1,90, P 2,19, S 2,58, Cl 3,16." },
        texte: "Sur une ligne, elle croît vers la droite ; dans une colonne, elle croît vers le haut. Le fluor, en haut à droite (les gaz nobles mis à part), est le plus électronégatif de tous : 3,98.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Trouve l'atome qui, lié à l'hydrogène, donne la liaison la plus polarisée.",
        figure: laLiaison({ x: 40, objectif: { corps: "b", mode: "arreter", mesure: { cle: "ecart", min: 1.7, max: 1.8 } }, alt: "L'atelier de la liaison : un hydrogène et un autre atome, choisi par le curseur." }),
        reussi: "Oui : le fluor, 3,98 contre 2,20, un écart de 1,78. C'est l'atome le plus électronégatif ; aucune liaison avec l'hydrogène n'est plus polarisée que H-F.",
        rate: "Regarde l'écart écrit en haut : il faut le plus grand. Va vers l'atome le plus électronégatif du tableau.",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans le dihydrogène, H-H, de quel côté sont les électrons de la liaison ?",
        reponses: [
          { id: "a", texte: "Au milieu : la liaison n'est pas polarisée" },
          { id: "b", texte: "Du côté de l'hydrogène le plus électronégatif" },
          { id: "c", texte: "On ne peut pas savoir sans mesurer" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : deux atomes identiques, même électronégativité, écart nul. Aucun ne tire plus que l'autre : pas de δ+, pas de δ−. Il faut deux atomes différents pour polariser une liaison.",
          b: "Les deux hydrogènes sont identiques : ils ont exactement la même électronégativité. Aucun ne gagne ; les électrons restent au milieu.",
          c: "On le sait sans mesurer : deux atomes identiques ont la même électronégativité, l'écart est nul. La liaison n'est pas polarisée.",
        },
      },
      {
        type: "choix",
        consigne: "Le tableau tranche. Range le sodium, l'hydrogène, le chlore et l'oxygène du moins électronégatif au plus électronégatif.",
        reponses: [
          { id: "a", texte: "Na, H, Cl, O" },
          { id: "b", texte: "H, Na, O, Cl" },
          { id: "c", texte: "O, Cl, H, Na" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : Na 0,93, H 2,20, Cl 3,16, O 3,44. Le sodium, tout à gauche, tient mal ses électrons ; l'oxygène, en haut à droite, les tire le plus.",
          b: "Le sodium est tout à gauche du tableau : il est bien moins électronégatif que l'hydrogène (0,93 contre 2,20). Et l'oxygène, plus haut que le chlore, le dépasse (3,44 contre 3,16).",
          c: "C'est l'ordre à l'envers : du plus au moins électronégatif. On demandait du moins au plus.",
        },
      },
    ],
    mots: [
      { mot: "L'électronégativité", texte: "La force avec laquelle un atome attire les électrons d'une liaison. Elle croît vers la droite et vers le haut du tableau." },
      { mot: "La liaison polarisée", texte: "Une liaison entre deux atomes d'électronégativités assez différentes : les électrons y penchent d'un côté." },
      { mot: "δ+ et δ−", texte: "Les charges partielles : δ− sur l'atome le plus électronégatif, δ+ sur l'autre. Partielles, car aucun électron n'est arraché." },
    ],
  },
};
