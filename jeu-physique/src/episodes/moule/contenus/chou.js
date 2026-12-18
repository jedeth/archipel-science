/*
  ÎLE « LE CHOU ROUGE » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  =======================================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chou1 « La potion qui change de couleur » : reconnaître un acide et une base ;
    chou2 « Le citron et le savon »           : trier acide, neutre et basique.
  Puis quatre étapes du collège (14 décembre 2026), en dessins, films et tableaux :
    chou3 « L'échelle de 0 à 14 »      : lire le pH ;
    chou4 « Diluer ne suffit pas »     : la dilution rapproche de 7, sans le franchir ;
    chou5 « Le duel »                  : un acide et une base se neutralisent ;
    chou6 « L'acide qui ronge »        : l'acide, les métaux et le calcaire.
  Et une étape de la 6e (15 décembre 2026, au matin), au bout de l'île, en dessins et tableau :
    chou12 « Les losanges rouges »     : les pictogrammes de danger ; ne jamais mélanger deux produits.
  Et une étape de la 3e (15 décembre 2026), au bout de l'île, en dessins et tableau, le dernier manque du
  parcours de 3e en physique-chimie :
    chou13 « Le compte des ions »      : les ions H⁺ et HO⁻ ; acide, neutre, basique ; H⁺ + HO⁻ donnent H₂O.
  Elle ne fait rien mélanger : le nuage de dichlore n'est qu'un dessin, et « à refaire » ne fait que
  lire des étiquettes, avec un adulte, sans rien ouvrir.
  Les nombres de la dilution (chou4) sont ceux de l'acide chlorhydrique, un acide fort, parti de
  pH 3 : 4, 5, 6, puis 6,8 et 6,98 (l'eau elle-même compte, sous 10⁻⁶ mol/L). Le vinaigre, un acide
  faible, monte moins vite : la fiche le dit sans chiffre. Les gaz et les métaux de chou6 sont ceux
  de la carte (le cuivre et l'or résistent à l'acide chlorhydrique).

  Le fil de l'île : le jus de chou rouge est violet, et sa couleur change selon ce qu'on y
  verse. Tout se lit sur une rangée de verres : rose du côté du citron, vert de l'autre.

  Sûreté : rien que de la cuisine (citron, vinaigre, eau, bicarbonate alimentaire), « avec
  un adulte » pour couper et chauffer, et on ne goûte rien. Le savon de l'étape 2 est celui
  du titre de la carte : il n'apparaît qu'à l'écran, pas dans l'expérience à refaire.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.

  Puis, le 18 décembre 2026, une étape de première (tranche P4b, PROCHAINE-TRANCHE.md de 14 h 15) :
    chou8 « Le couple » : l'acide, sa base conjuguée, le proton qu'ils s'échangent ; la burette du monde de
      la mole (src/ateliers/mondes/transformations.js, mode « couple ») verse la soude dose par dose.
*/

// Le liquide d'un verre, de la couleur demandée. « points » : les quatre coins du liquide.
// Le violet est la couleur de l'île. Le rose est un rouge éclairci, le bleu-vert un bleu
// recouvert d'un voile vert.
function liquide(teinte, points) {
  if (teinte === "rose") return `<polygon class="rouge" opacity="0.5" points="${points}"/>`;
  if (teinte === "bleuvert") return `<polygon class="bleu" points="${points}"/><polygon class="vert" opacity="0.55" points="${points}"/>`;
  const classe = teinte === "violet" ? "p" : teinte;      // "rouge", "bleu", "vert"
  return `<polygon class="${classe}" points="${points}"/>`;
}

// Une rangée de verres de jus. Chaque verre : { nom, teinte, sous }, « nom » écrit sous le
// verre (ce qu'on y verse) et « sous » en plus petit (la couleur, dite en toutes lettres
// pour qui distingue mal les couleurs).
function verres(liste, alt) {
  const largeur = liste.length > 4 ? 340 : 300;
  const pas = largeur / liste.length;
  const svg = liste.map((verre, rang) => {
    const x = pas / 2 + rang * pas;
    const nom = liste.length > 4 ? "gras petit" : "gras";
    return liquide(verre.teinte, `${x - 20.5},52 ${x + 20.5},52 ${x + 17},104 ${x - 17},104`)
      + `<path class="t" d="M${x - 22} 30L${x - 17} 104H${x + 17}L${x + 22} 30"/>`
      + `<text class="${nom}" x="${x}" y="122" text-anchor="middle">${verre.nom}</text>`
      + (verre.sous ? `<text class="petit doux" x="${x}" y="138" text-anchor="middle">${verre.sous}</text>` : "");
  }).join("");
  return { type: "dessin", vue: [largeur, 148], alt, svg };
}

// ---- Le collège (14 décembre 2026) : chou3 à chou6 ----------------------------------------
// L'échelle du papier pH, de 0 à 14 : quinze cases de couleur, leurs nombres dessous. Les couleurs
// suivent le papier du commerce, à peu près : rouge, jaune, vert à 7, bleu, puis violet.
// « marques » : [{ ph, texte, classe }], écrits au-dessus, avec un petit triangle sur la case.
// « fleches » : [{ de, a, classe }], tracées sous les nombres. « familles » : acide, neutre,
// basique écrits tout en bas.
const TEINTES_PH = ["rouge", "rouge", "rouge", "rouge", "jaune", "jaune", "jaune", "vert", "bleu", "bleu", "bleu", "p", "p", "p", "p"];
const PAS_PH = 280 / 15;
const centrePh = (ph) => (20 + PAS_PH * (ph + 0.5)).toFixed(1);
function echelle(alt, { marques = [], fleches = [], familles = false } = {}) {
  let svg = TEINTES_PH.map((teinte, ph) => `<rect class="${teinte}" x="${(20 + PAS_PH * ph).toFixed(1)}" y="46" width="${PAS_PH.toFixed(1)}" height="22"/>`).join("")
    + '<rect class="t" x="20" y="46" width="280" height="22"/>'
    + TEINTES_PH.map((_, ph) => `<text class="petit" x="${centrePh(ph)}" y="84" text-anchor="middle">${ph}</text>`).join("");
  for (const { ph, texte, classe } of marques) {
    const x = Number(centrePh(ph));
    svg += `<path class="e" d="M${x - 5} 34h10l-5 9Z"/><text class="gras${classe ? " " + classe : ""}" x="${x}" y="26" text-anchor="middle">${texte}</text>`;
  }
  for (const { de, a, classe } of fleches) {
    const x1 = Number(centrePh(de)), x2 = Number(centrePh(a)), sens = x2 > x1 ? 1 : -1;
    svg += `<path class="t t-${classe} epais" d="M${x1} 98H${x2 - sens * 6}"/><path class="${classe}" d="M${x2} 98l${-sens * 9}-5v10Z"/>`;
  }
  if (familles) {
    svg += `<text class="rouge" x="${centrePh(3)}" y="${fleches.length ? 122 : 106}" text-anchor="middle">acide</text>`
      + `<text class="vert" x="${centrePh(7)}" y="${fleches.length ? 122 : 106}" text-anchor="middle">neutre</text>`
      + `<text class="bleu" x="${centrePh(11)}" y="${fleches.length ? 122 : 106}" text-anchor="middle">basique</text>`;
  }
  const hauteur = familles && fleches.length ? 132 : fleches.length || familles ? 116 : 96;
  return { type: "dessin", vue: [320, hauteur], alt, svg };
}

// Quatre verres en rang, pour la dilution : le vinaigre, puis dilué 10, 100 et 1 000 fois.
// Une cuillère passe d'un verre au suivant (la flèche courbe).
const LA_DILUTION = {
  type: "dessin",
  vue: [320, 150],
  alt: "Quatre verres en rang : du vinaigre, puis, dans chaque verre suivant, une cuillère du précédent et dix cuillères d'eau. Dilué 10 fois, 100 fois, 1 000 fois.",
  svg: [["vinaigre", ""], ["10 fois", "dilué"], ["100 fois", "dilué"], ["1 000 fois", "dilué"]].map(([nom, avant], rang) => {
    const x = 46 + rang * 76;
    return `<path class="eau" d="M${x - 21} 62L${x - 17} 112H${x + 17}L${x + 21} 62Z"/><path class="t" d="M${x - 24} 40L${x - 17} 112H${x + 17}L${x + 24} 40"/>`
      + (avant ? `<text class="petit doux" x="${x}" y="128" text-anchor="middle">${avant}</text>` : "")
      + `<text class="gras petit" x="${x}" y="${avant ? 142 : 130}" text-anchor="middle">${nom}</text>`
      + (rang < 3 ? `<path class="t" d="M${x + 8} 32Q${x + 38} 8 ${x + 66} 30"/><path class="e" d="M${x + 70} 34l-9-1 5-6Z"/>` : "");
  }).join(""),
};

// Le verre du duel, au fil des gouttes : le jus de chou et son citron, le compte-gouttes au-dessus.
// « teinte » : rose, rosepale, violet, bleu ou vert.
const TEINTES_DU_DUEL = { rose: '<polygon class="rouge" opacity="0.55" points="POINTS"/>', rosepale: '<polygon class="rouge" opacity="0.25" points="POINTS"/><polygon class="p" opacity="0.35" points="POINTS"/>', violet: '<polygon class="p" points="POINTS"/>', bleu: '<polygon class="bleu" points="POINTS"/>', vert: '<polygon class="vert" points="POINTS"/>' };
function verreDuDuel(teinte, goutte) {
  return TEINTES_DU_DUEL[teinte].replaceAll("POINTS", "118,92 182,92 176,166 124,166")
    + '<path class="t" d="M114 64L124 166H176L186 64"/>'
    + '<rect class="c" x="143" y="8" width="14" height="30" rx="5"/><path class="t" d="M146 38L150 52L154 38"/>'
    + (goutte ? '<path class="bleu" d="M150 58q5 7 0 10q-5-3 0-10Z"/>' : "")
    + '<text class="petit" x="210" y="30">eau savonneuse</text>';
}
const LE_DUEL = [["rose", false], ["rose", true], ["rosepale", true], ["violet", true], ["bleu", true], ["vert", true]];
const LEGENDES_DU_DUEL = ["le citron seul : rose", "les premières gouttes", "le rose pâlit", "violet : à égalité", "une goutte de trop", "la base l'emporte : vert"];

// Trois béchers : l'acide et la base du laboratoire, puis leur mélange.
function becher(x, classe, haut, bas) {
  return `<rect class="${classe}" x="${x - 26}" y="58" width="52" height="44"/><path class="t" d="M${x - 28} 34V104H${x + 28}V34"/>`
    + `<text class="petit gras" x="${x}" y="122" text-anchor="middle">${haut}</text><text class="petit" x="${x}" y="136" text-anchor="middle">${bas}</text>`;
}
const LE_MELANGE = {
  type: "dessin",
  vue: [320, 146],
  alt: "Trois béchers. De l'acide chlorhydrique, pH 1, plus de la soude, pH 13, égale de l'eau salée, pH 7.",
  svg: becher(50, "rouge", "acide", "pH 1") + '<text class="gras" x="103" y="86" text-anchor="middle">+</text>'
    + becher(156, "bleu", "soude", "pH 13") + '<text class="gras" x="209" y="86" text-anchor="middle">=</text>'
    + becher(266, "vert", "eau salée", "pH 7"),
};

// Le vinaigre sur le bicarbonate : un verre plein de mousse, et le gaz qui s'échappe.
const LA_MOUSSE = {
  type: "dessin",
  vue: [300, 150],
  alt: "Un verre de vinaigre où l'on a versé du bicarbonate : une mousse déborde, et des bulles de dioxyde de carbone s'échappent au-dessus.",
  svg: '<polygon class="eau" points="112,90 188,90 182,140 118,140"/>'
    + [[118, 82, 9], [134, 76, 11], [152, 74, 12], [170, 77, 11], [185, 83, 9], [126, 94, 8], [146, 92, 9], [166, 93, 8], [181, 96, 7]].map(([x, y, r]) => `<circle class="c" cx="${x}" cy="${y}" r="${r}"/>`).join("")
    + '<path class="t" d="M108 60L118 140H182L192 60"/>'
    + [[140, 48], [160, 38], [150, 24], [172, 54]].map(([x, y]) => `<circle class="c" cx="${x}" cy="${y}" r="3.5"/>`).join("")
    + '<text class="petit" x="200" y="34">dioxyde</text><text class="petit" x="200" y="48">de carbone</text>',
};

// L'œuf dans le vinaigre, au fil de deux jours : la coquille se couvre de bulles, puis disparaît.
function bullesAutour(nombre) {
  return Array.from({ length: nombre }, (_, k) => {
    const angle = (2 * Math.PI * k) / nombre + 0.3;
    return `<circle class="c" cx="${(150 + 28 * Math.cos(angle)).toFixed(1)}" cy="${(116 + 36 * Math.sin(angle)).toFixed(1)}" r="2.6"/>`;
  }).join("");
}
function imageDeLOeuf(i) {
  const verre = '<polygon class="eau" points="102,52 198,52 191,166 109,166"/><path class="t" d="M98 28L109 166H191L202 28"/>';
  if (i === 0) return verre + '<ellipse class="c" cx="150" cy="116" rx="25" ry="33"/>' + bullesAutour(4);
  if (i === 1) return verre + '<ellipse class="c" cx="150" cy="116" rx="25" ry="33"/>' + bullesAutour(12) + '<circle class="c" cx="140" cy="66" r="2.5"/><circle class="c" cx="162" cy="60" r="2.5"/>';
  if (i === 2) return verre + '<ellipse class="c" cx="150" cy="116" rx="25" ry="33" opacity="0.5"/><ellipse class="d" cx="150" cy="116" rx="25" ry="33"/>' + bullesAutour(6);
  return verre + '<ellipse class="q" cx="150" cy="114" rx="28" ry="36"/><ellipse class="d" cx="150" cy="114" rx="28" ry="36"/><text class="petit" x="218" y="110">plus de</text><text class="petit" x="218" y="124">coquille</text>';
}
const LEGENDES_DE_L_OEUF = ["au début", "une heure plus tard", "un jour plus tard", "deux jours plus tard"];

// Deux bustes de pierre calcaire : l'un neuf, l'autre rongé par les pluies acides.
const LES_STATUES = {
  type: "dessin",
  vue: [300, 170],
  alt: "Deux bustes de pierre calcaire. Le premier, neuf, a des traits nets. Le second, sous la pluie depuis des années, a le visage arrondi et creusé, le nez effacé.",
  svg: '<circle class="gris" cx="80" cy="62" r="24"/><path class="gris" d="M101 52l11 13-10 3Z"/><path class="t" d="M101 52l11 13-10 3"/><rect class="gris" x="70" y="84" width="20" height="12"/><path class="gris" d="M44 132Q46 98 80 96Q114 98 116 132Z"/>'
    + '<path class="t" d="M30 132H130"/><text class="petit" x="80" y="150" text-anchor="middle">neuve</text>'
    + '<path class="gris" d="M206 40Q226 36 238 52Q244 66 236 78Q226 90 208 86Q196 80 194 64Q194 48 206 40Z"/><rect class="gris" x="208" y="84" width="18" height="12"/><path class="gris" d="M184 132Q188 102 216 98Q244 102 248 132Z"/>'
    + '<path class="t" d="M170 132H262"/><path class="d" d="M196 8l-6 18M220 6l-6 18M244 10l-6 18"/>'
    + '<text class="petit" x="216" y="150" text-anchor="middle">après des années</text><text class="petit" x="216" y="164" text-anchor="middle">de pluies acides</text>',
};

// chou12 « Les losanges rouges » (15 décembre 2026, au matin : la 6e) : deux bouteilles sous l'évier, les quatre
// pictogrammes de danger de la maison, et le nuage qu'on ne doit jamais fabriquer.
// Un losange de danger centré en (x, y), de demi-diagonale d, et son dessin noir.
function losangeDeDanger(x, y, d, dessin = "") {
  return `<path class="c t-rouge" stroke-width="${d > 20 ? 5 : 3}" d="M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z"/>${dessin}`;
}
const FLAMME = (x, y) => `<path class="e" d="M${x} ${y + 16}c-10 0-14-7-11-15c2-5 7-8 5-15c7 4 12 11 11 19c3-1 4-4 4-7c4 7 3 18-9 18Z"/>`;
const TETE_DE_MORT = (x, y) => `<path class="e" d="M${x} ${y - 15}c-9 0-15 6-15 13c0 5 3 8 6 10v6h18v-6c3-2 6-5 6-10c0-7-6-13-15-13Z"/>` +
  `<circle class="c" stroke-width="0" cx="${x - 5}" cy="${y - 2}" r="3.5"/><circle class="c" stroke-width="0" cx="${x + 5}" cy="${y - 2}" r="3.5"/>`;
const CORROSION = (x, y) => `<path class="e" d="M${x - 14} ${y - 10}l8 -8l4 4l-8 8Z"/><circle class="e" cx="${x - 3}" cy="${y + 1}" r="2"/><circle class="e" cx="${x}" cy="${y + 7}" r="2"/>` +
  `<path class="e" d="M${x - 16} ${y + 12}h10l3 -3l3 3h16v6h-32Z"/>`;
const POINT_D_EXCLAMATION = (x, y) => `<rect class="e" x="${x - 4}" y="${y - 16}" width="8" height="22" rx="3"/><circle class="e" cx="${x}" cy="${y + 13}" r="4.5"/>`;
const SOUS_L_EVIER = `<rect class="c" x="44" y="52" width="56" height="96" rx="10"/>
      <rect class="c" x="60" y="34" width="24" height="20" rx="3"/>
      <rect class="bleu" x="58" y="22" width="28" height="12" rx="3"/>
      ${losangeDeDanger(72, 104, 18)}
      <rect class="c" x="214" y="44" width="60" height="104" rx="8"/>
      <path class="c" d="M230 44V26h22l10 -8v26Z"/>
      ${losangeDeDanger(244, 100, 18)}
      <text class="gras rouge" x="158" y="104" text-anchor="middle">+ ?</text>
      <text class="petit doux" x="72" y="168" text-anchor="middle">eau de Javel</text>
      <text class="petit doux" x="244" y="168" text-anchor="middle">détartrant</text>`;
const LES_QUATRE_LOSANGES = [[44, FLAMME, "inflammable"], [122, TETE_DE_MORT, "toxique"], [200, CORROSION, "corrosif"], [278, POINT_D_EXCLAMATION, "irritant"]]
  .map(([x, dessin, nom]) => losangeDeDanger(x, 62, 34, dessin(x, 62)) + `<text class="petit gras" x="${x}" y="122" text-anchor="middle">${nom}</text>`).join("\n      ");
const LE_NUAGE_A_NE_JAMAIS_FAIRE = `<path class="c" d="M104 112h112l-14 40h-84Z"/>
      <path class="vert" d="M112 104c-22-4-18-36 6-32c2-22 38-24 44-6c12-16 44-8 38 12c22 2 22 30 0 26Z" opacity="0.55"/>
      <path class="t t-rouge" d="M60 60L100 92M260 60L220 92"/>
      <text class="petit" x="56" y="50" text-anchor="middle">eau de Javel</text>
      <text class="petit" x="264" y="50" text-anchor="middle">un acide</text>
      <text class="petit gras rouge" x="160" y="30" text-anchor="middle">un gaz toxique : le dichlore</text>
      <text class="petit doux" x="160" y="172" text-anchor="middle">jamais à la maison, jamais ailleurs</text>`;

// chou13 « Le compte des ions » (15 décembre 2026 : les ions H⁺ et HO⁻, en 3e). Un bécher vu de face : seize places
// en quinconce, les ions H⁺ en rouge, les HO⁻ en bleu, posés dans un ordre mêlé.
const ORDRE_DES_IONS = [5, 10, 0, 15, 2, 8, 13, 7, 3, 12, 1, 9, 14, 6, 11, 4];
function becherDIons(x, hPlus, hoMoins, nom, ph) {
  const places = [];
  for (let j = 0; j < 4; j += 1) for (let i = 0; i < 4; i += 1) places.push([x + 12 + i * 18 + (j % 2) * 8, 52 + j * 20]);
  const ions = [...Array(hPlus).fill("rouge"), ...Array(hoMoins).fill("bleu")];
  return `<path class="c" d="M${x} 36V122a8 8 0 0 0 8 8H${x + 76}a8 8 0 0 0 8-8V36"/>`
    + ions.map((classe, k) => { const [cx, cy] = places[ORDRE_DES_IONS[k]]; return `<circle class="${classe}" cx="${cx}" cy="${cy}" r="6"/>`; }).join("")
    + `<text class="gras" x="${x + 42}" y="150" text-anchor="middle">${nom}</text><text class="petit doux" x="${x + 42}" y="168" text-anchor="middle">pH ${ph}</text>`;
}
const LEGENDE_DES_IONS = `<circle class="rouge" cx="112" cy="16" r="6"/><text class="petit" x="122" y="20">H⁺</text><circle class="bleu" cx="182" cy="16" r="6"/><text class="petit" x="192" y="20">HO⁻</text>`;
const TROIS_BECHERS = LEGENDE_DES_IONS + becherDIons(12, 7, 1, "vinaigre", 3) + becherDIons(118, 3, 3, "eau pure", 7) + becherDIons(224, 1, 7, "savon", 10);
// L'échelle du pH, de 0 à 14 : l'acide en rouge, le basique en bleu ; 20 pixels par unité, de x = 20 à x = 300.
const xDuPh = (ph) => 20 + 20 * ph;
const L_ECHELLE_DE_LA_CUISINE = `<rect class="rouge" x="20" y="70" width="140" height="12"/><rect class="bleu" x="160" y="70" width="140" height="12"/>`
  + [0, 7, 14].map((ph) => `<text class="petit doux" x="${xDuPh(ph)}" y="100" text-anchor="middle">${ph}</text>`).join("")
  // Les étiquettes, sur une même ligne, de part et d'autre de leur trait : citron et savon à gauche, vinaigre et lessive à droite.
  + [["citron", 2, "end", -4], ["vinaigre", 3, "start", 4], ["eau", 7, "middle", 0], ["savon", 10, "end", -4], ["lessive", 12, "start", 4]].map(([nom, ph, ancre, decalage]) => `<path class="t" d="M${xDuPh(ph)} 56V70"/><text class="petit" x="${xDuPh(ph) + decalage}" y="${ancre === "middle" ? 50 : 62}" text-anchor="${ancre}">${nom}</text>`).join("")
  + `<text class="petit doux" x="90" y="120" text-anchor="middle">acide</text><text class="petit doux" x="230" y="120" text-anchor="middle">basique</text>`;
// La neutralisation : un ion H⁺ et un ion HO⁻ donnent une molécule d'eau.
const H_PLUS_HO_MOINS = `<circle class="rouge" cx="40" cy="60" r="12"/><text class="gras" x="40" y="96" text-anchor="middle">H⁺</text>
      <text class="gras" x="80" y="66" text-anchor="middle">+</text>
      <circle class="bleu" cx="120" cy="60" r="12"/><text class="gras" x="120" y="96" text-anchor="middle">HO⁻</text>
      <path class="t epais" d="M154 60H196M188 53l8 7-8 7"/>
      <circle class="eau" cx="250" cy="62" r="16"/><circle class="c" cx="232" cy="48" r="8"/><circle class="c" cx="268" cy="48" r="8"/>
      <text class="gras" x="250" y="100" text-anchor="middle">H₂O, de l'eau</text>
      <text class="petit doux" x="160" y="134" text-anchor="middle">un acide et une base : les ions s'assemblent en eau</text>`;

// L'atelier du couple (chou8, P4b) : le monde de la mole, mode « couple » ; la burette verse la soude, de 0 à 10 doses.
function potion(mole, alt, reglages, objectif) {
  const figure = { type: "atelier", monde: "mole", vue: [320, 280], mole, corps: [{ id: "b", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "la soude versée" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const ACIDE = { cle: "acide", nom: "L'acide" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chou1: {
    accroche: [
      "Avec un adulte, on a fait tremper des feuilles de chou rouge dans de l'eau chaude. On obtient un jus violet, qu'on verse dans trois verres.",
      "Dans le premier, on va presser un citron. Dans le deuxième, rien. Dans le troisième, on va verser du bicarbonate alimentaire, une poudre blanche.",
      "De quelle couleur seront les verres ?",
    ],
    figure: verres(
      [{ nom: "citron", teinte: "violet", sous: "violet" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "violet", sous: "violet" }],
      "Trois verres de jus violet. Sous le premier est écrit citron, sous le deuxième rien, sous le troisième bicarbonate.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Tous violets : c'est le chou qui donne la couleur" },
        { id: "b", texte: "Un violet jauni par le citron, pâli par la poudre blanche" },
        { id: "c", texte: "Rose avec le citron, vert avec le bicarbonate" },
      ],
      bonne: "c",
      relectures: {
        a: "Le chou donne bien le violet du départ. Mais ce violet n'est pas fixe : il vire au rose avec le citron et au vert avec le bicarbonate.",
        b: "On s'attend à un mélange de couleurs, comme en peinture. Ici, c'est autre chose : le jus change vraiment de couleur. Rose avec le citron, vert avec le bicarbonate, qui est pourtant blanc.",
        c: "Gagné. Rose avec le citron, vert avec le bicarbonate, et toujours violet dans le verre où l'on n'a rien versé.",
      },
    },
    gestes: [
      {
        bouton: "Presser le citron",
        figure: verres(
          [{ nom: "citron", teinte: "rose", sous: "rose" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "violet", sous: "violet" }],
          "Les trois verres. Le premier, celui du citron, est devenu rose. Les deux autres sont restés violets.",
        ),
        texte: "Le jus du premier verre vire au rose, d'un seul coup. Le citron est acide : c'est ce qui pique la langue quand on le goûte. Avec un acide, le jus de chou rouge devient rose.",
      },
      {
        bouton: "Verser le bicarbonate",
        figure: verres(
          [{ nom: "citron", teinte: "rose", sous: "rose" }, { nom: "rien", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "bleuvert", sous: "vert" }],
          "Les trois verres. Le premier est rose, le deuxième violet, et le troisième, celui du bicarbonate, est devenu vert.",
        ),
        texte: "Le troisième verre vire au vert, un vert qui tire sur le bleu. Pourtant la poudre est blanche. Le bicarbonate n'est pas acide du tout : c'est même le contraire.",
      },
      {
        bouton: "Comparer les trois verres",
        figure: {
          type: "tableau",
          entetes: ["On verse", "Le jus devient"],
          lignes: [["du citron", "rose"], ["rien", "violet"], ["du bicarbonate", "vert"]],
          alt: "Un tableau : avec du citron, le jus devient rose ; sans rien, il reste violet ; avec du bicarbonate, il devient vert.",
        },
        texte: "Le verre du milieu n'a pas bougé : tout seul, le jus reste violet. Sa couleur dépend de ce qu'on y verse, pas de la couleur de ce qu'on verse.",
      },
    ],
    aRefaire: "Avec un adulte : coupe trois feuilles de chou rouge, couvre-les d'eau très chaude et attends dix minutes. Garde le jus violet refroidi dans trois verres. Presse un citron dans le premier, verse du bicarbonate alimentaire dans le troisième. On regarde, on ne boit pas.",
    defis: [
      {
        type: "choix",
        consigne: "Tu presses un citron vert dans un verre de jus de chou rouge. Le citron vert pique la langue, comme le citron jaune. De quelle couleur devient le jus ?",
        reponses: [
          { id: "a", texte: "Vert, comme le citron vert" },
          { id: "b", texte: "Rose" },
          { id: "c", texte: "Il reste violet" },
        ],
        bonne: "b",
        relectures: {
          a: "Le jus ne prend pas la couleur du fruit. Le citron vert est acide, comme le jaune : avec lui, le jus devient rose.",
          b: "Oui. Le citron vert est acide, lui aussi : le jus de chou rouge devient rose.",
          c: "Le jus reste violet quand on n'y verse rien d'acide. Or le citron vert pique la langue : il est acide.",
        },
      },
      {
        type: "cocher",
        consigne: "On a versé quatre liquides de cuisine dans quatre verres de jus de chou rouge. Coche les verres qui ont reçu un acide.",
        figure: verres(
          [{ nom: "A", teinte: "rose", sous: "rose" }, { nom: "B", teinte: "violet", sous: "violet" }, { nom: "C", teinte: "vert", sous: "vert" }, { nom: "D", teinte: "rose", sous: "rose" }],
          "Quatre verres. Le verre A est rose, le verre B violet, le verre C vert, le verre D rose.",
        ),
        elements: [
          { id: "a", texte: "Le verre A" },
          { id: "b", texte: "Le verre B" },
          { id: "c", texte: "Le verre C" },
          { id: "d", texte: "Le verre D" },
        ],
        bonnes: ["a", "d"],
        reussi: "Oui. A et D sont roses : ils ont reçu un acide. B est resté violet, et C, devenu vert, a reçu le contraire d'un acide.",
        rate: "Regarde la couleur de chaque verre, et souviens-toi de celle que le citron a donnée au jus.",
      },
      {
        type: "choix",
        consigne: "Deux verres de jus de chou rouge. Dans l'un, on verse de l'eau. Dans l'autre, du vinaigre transparent, qui pique la langue. Les deux liquides n'ont aucune couleur. Que voit-on ?",
        figure: verres(
          [{ nom: "eau", teinte: "violet", sous: "?" }, { nom: "vinaigre", teinte: "violet", sous: "?" }],
          "Deux verres de jus violet. Sous le premier est écrit eau, sous le second vinaigre. Un point d'interrogation sous chacun.",
        ),
        reponses: [
          { id: "a", texte: "Les deux verres restent violets" },
          { id: "b", texte: "Seul le verre au vinaigre devient rose" },
          { id: "c", texte: "Les deux verres deviennent roses" },
        ],
        bonne: "b",
        relectures: {
          a: "Transparent ne veut pas dire sans effet. Le vinaigre est acide : il fait virer le jus au rose, même s'il n'a aucune couleur.",
          b: "Oui. Le vinaigre est acide : le jus devient rose. L'eau ne l'est pas : le jus reste violet. La couleur du liquide versé n'y est pour rien.",
          c: "L'eau n'est pas acide : avec elle, le jus reste violet, juste un peu plus clair. Seul le vinaigre le fait virer au rose.",
        },
      },
    ],
    mots: [
      { mot: "Un acide", texte: "Le citron et le vinaigre sont acides : ils piquent la langue. Avec un acide, le jus de chou rouge devient rose." },
      { mot: "Une base", texte: "Le contraire d'un acide. Le bicarbonate en est une. Avec une base, le jus de chou rouge devient vert." },
      { mot: "Violet tout seul", texte: "Quand on n'y verse ni acide ni base, le jus de chou rouge garde sa couleur : violet." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chou2: {
    accroche: [
      "Cinq verres de jus de chou rouge, tous violets. Dans chacun, on verse autre chose : du citron, du vinaigre, de l'eau, du bicarbonate, de l'eau savonneuse.",
      "Le citron pique la langue. Le savon, lui, pique les yeux.",
      "Le verre au savon prendra-t-il la même couleur que le verre au citron ?",
    ],
    figure: verres(
      [{ nom: "citron", teinte: "violet" }, { nom: "vinaigre", teinte: "violet" }, { nom: "eau", teinte: "violet" }, { nom: "bicarbonate", teinte: "violet" }, { nom: "savon", teinte: "violet" }],
      "Cinq verres de jus violet. Sous chacun, ce qu'on va y verser : citron, vinaigre, eau, bicarbonate, savon.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Non : avec le savon, le jus part de l'autre côté, vers le vert" },
        { id: "b", texte: "Oui : les deux piquent, le jus sera rose dans les deux verres" },
        { id: "c", texte: "Non : le savon est doux, le jus restera violet" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le citron tire le jus vers le rouge, le savon vers le vert : ils sont aux deux bouts de la rangée.",
        b: "Les deux piquent, mais pas pour la même raison. Le citron est acide : le jus rougit. Le savon est une base, le contraire d'un acide : le jus verdit.",
        c: "Le jus ne reste violet que dans l'eau. Le savon n'est pas acide, c'est vrai, mais il n'est pas sans effet : c'est une base, et le jus devient vert.",
      },
    },
    gestes: [
      {
        bouton: "Verser les cinq produits",
        figure: verres(
          [{ nom: "citron", teinte: "rouge", sous: "rouge" }, { nom: "vinaigre", teinte: "rose", sous: "rose" }, { nom: "eau", teinte: "violet", sous: "violet" }, { nom: "bicarbonate", teinte: "bleuvert", sous: "bleu-vert" }, { nom: "savon", teinte: "vert", sous: "vert" }],
          "Les cinq verres ont changé : rouge avec le citron, rose avec le vinaigre, violet avec l'eau, bleu-vert avec le bicarbonate, vert avec le savon.",
        ),
        texte: "Citron : rose vif, presque rouge. Vinaigre : rose. Eau : toujours violet. Bicarbonate : bleu-vert. Savon : vert. Le citron et le savon sont aux deux bouts de la rangée.",
      },
      {
        bouton: "Ranger en trois familles",
        figure: {
          type: "tableau",
          entetes: ["Famille", "Le jus devient", "Exemples"],
          lignes: [["acide", "rouge ou rose", "citron, vinaigre"], ["neutre", "violet", "eau"], ["basique", "bleu ou vert", "bicarbonate, savon"]],
          alt: "Un tableau en trois familles. Acide : rouge ou rose, citron et vinaigre. Neutre : violet, eau. Basique : bleu ou vert, bicarbonate et savon.",
        },
        texte: "D'un côté les acides : citron, vinaigre. De l'autre les bases : bicarbonate, savon. On dit qu'elles sont basiques. Au milieu, l'eau n'est ni l'un ni l'autre : elle est neutre, et le jus reste violet.",
      },
    ],
    aRefaire: "Avec un adulte, prépare du jus de chou rouge : feuilles coupées, eau très chaude, dix minutes. Verse le jus refroidi dans quatre verres et ajoute : citron, vinaigre, eau, bicarbonate alimentaire. Range les verres du plus rouge au plus bleu. On regarde, on ne goûte rien.",
    defis: [
      {
        type: "choix",
        consigne: "On verse de l'eau salée dans un verre de jus de chou rouge. Le jus reste violet. L'eau salée est-elle acide, neutre ou basique ?",
        reponses: [
          { id: "a", texte: "Acide" },
          { id: "b", texte: "Neutre" },
          { id: "c", texte: "Basique" },
        ],
        bonne: "b",
        relectures: {
          a: "Avec un acide, le jus deviendrait rouge ou rose. Ici, il n'a pas changé de couleur.",
          b: "Oui. Le jus est resté violet : l'eau salée n'est ni acide ni basique, elle est neutre.",
          c: "Avec une base, le jus deviendrait bleu ou vert. Ici, il n'a pas changé de couleur.",
        },
      },
      {
        type: "ranger",
        consigne: "Trois verres de jus de chou rouge ont reçu chacun un liquide. Range-les : d'abord celui qui a reçu un acide, puis celui qui a reçu un liquide neutre, puis celui qui a reçu une base.",
        elements: [
          { id: "a", texte: "Le verre devenu bleu" },
          { id: "b", texte: "Le verre resté violet" },
          { id: "c", texte: "Le verre devenu rouge" },
        ],
        ordre: ["c", "b", "a"],
        reussi: "Oui : rouge pour l'acide, violet pour le neutre, bleu pour la base. Le violet est toujours au milieu.",
        rate: "Pas tout à fait. Repense aux cinq verres : de quel côté était le citron, de quel côté le savon, et qui était au milieu ?",
      },
      {
        type: "choix",
        consigne: "La limonade est douce et sucrée. Pourtant, quand on en verse dans le jus de chou rouge, il devient rose. Dans quelle famille ranges-tu la limonade ?",
        reponses: [
          { id: "a", texte: "Neutre : elle est sucrée, elle ne pique pas comme le citron" },
          { id: "b", texte: "Acide : le jus est devenu rose" },
          { id: "c", texte: "Basique : elle fait des bulles, comme le savon" },
        ],
        bonne: "b",
        relectures: {
          a: "Le goût peut tromper : le sucre cache l'acide. C'est la couleur du jus qui décide, et il est devenu rose.",
          b: "Oui. Rose, donc acide. Le sucre cache le goût, mais pas la couleur : c'est le jus de chou rouge qui tranche.",
          c: "Les bulles ne disent rien de la famille. Avec une base, le jus serait devenu bleu ou vert. Il est rose : la limonade est acide.",
        },
      },
    ],
    mots: [
      { mot: "Un indicateur", texte: "Un produit qui change de couleur selon ce qu'on y verse. Le jus de chou rouge en est un." },
      { mot: "Acide, neutre, basique", texte: "Rouge ou rose : c'est un acide. Violet : c'est neutre. Bleu ou vert : c'est une base." },
      { mot: "Neutre", texte: "Ni acide ni basique. L'eau est neutre : le jus de chou rouge y reste violet." },
    ],
  },
  // ---- Étape 3 (collège, 14 décembre 2026) : l'échelle du pH ----------------------------------
  chou3: {
    accroche: [
      "Ton jus de chou rouge dit « acide » ou « basique », mais pas « un peu » ou « beaucoup ».",
      "Voici du papier pH : une bande qu'on trempe, qui prend une couleur, et sur la boîte une échelle de couleurs numérotées de 0 à 14.",
      "Sur cette échelle, où se range l'eau pure ?",
    ],
    figure: echelle("L'échelle de couleurs du papier pH : quinze cases numérotées de 0 à 14, du rouge au violet, en passant par le jaune, le vert et le bleu."),
    pari: {
      reponses: [
        { id: "a", texte: "À 0 : elle n'a rien d'acide, rien du tout" },
        { id: "b", texte: "À 14, tout au bout : c'est la plus pure" },
        { id: "c", texte: "À 7, pile au milieu" },
      ],
      bonne: "c",
      relectures: {
        a: "Le 0 n'est pas « rien » : c'est le bout le plus acide de l'échelle, plus acide que le citron. L'eau pure n'est ni acide ni basique : elle est au milieu, à 7.",
        b: "Le 14 est le bout le plus basique, plus que l'eau de Javel. L'eau pure n'est d'aucun des deux côtés : elle se range au milieu, à 7.",
        c: "Gagné. L'eau pure n'est ni acide ni basique : elle est neutre, à 7. Les acides sont au-dessous, les bases au-dessus.",
      },
    },
    gestes: [
      {
        bouton: "Tremper trois bandes",
        figure: echelle("L'échelle de 0 à 14. Le citron est marqué à 2, l'eau pure à 7, l'eau savonneuse à 10. Dessous : acide à gauche, neutre au milieu, basique à droite.", {
          marques: [{ ph: 2, texte: "citron", classe: "rouge" }, { ph: 7, texte: "eau" }, { ph: 10, texte: "savon", classe: "bleu" }],
          familles: true,
        }),
        texte: "Le citron rougit la bande : 2. L'eau pure la verdit : 7, au milieu. L'eau savonneuse la bleuit : 10. Sous 7, la solution est acide ; au-dessus, basique ; à 7, neutre. Plus on s'éloigne de 7, plus elle l'est.",
      },
      {
        bouton: "Mesurer toute la maison",
        figure: {
          type: "tableau",
          entetes: ["la solution", "son pH", "elle est"],
          lignes: [["le citron", "2", "acide"], ["le vinaigre", "3", "acide"], ["l'eau pure", "7", "neutre"], ["le bicarbonate", "8", "basique"], ["le savon", "10", "basique"], ["l'eau de Javel", "13", "basique"]],
          surligner: [[2, 1]],
          alt: "Un tableau. Citron : 2, acide. Vinaigre : 3, acide. Eau pure : 7, neutre. Bicarbonate : 8, basique. Savon : 10, basique. Eau de Javel : 13, basique.",
        },
        texte: "Le citron, 2, est plus acide que le vinaigre, 3 : plus le nombre est petit, plus la solution est acide. L'eau de Javel, 13, est très basique : elle attaque la peau, on ne la touche pas. Ton estomac, lui, est entre 1 et 3.",
      },
    ],
    aRefaire: "Si tu as du papier pH, trempe une bande dans du jus de citron, une autre dans du vinaigre, une autre dans de l'eau où tu as dissous une pincée de bicarbonate. Compare chaque bande à l'échelle de la boîte et note les trois nombres. Range-les du plus acide au plus basique.",
    defis: [
      {
        type: "ranger",
        consigne: "Range ces solutions de la plus acide à la plus basique.",
        elements: [
          { id: "a", texte: "l'eau de Javel" },
          { id: "b", texte: "le citron" },
          { id: "c", texte: "l'eau pure" },
          { id: "d", texte: "le bicarbonate" },
        ],
        ordre: ["b", "c", "d", "a"],
        reussi: "Oui : le citron, 2 ; l'eau pure, 7 ; le bicarbonate, 8 ; l'eau de Javel, 13. Le plus acide a le plus petit nombre.",
        rate: "Repense au tableau : la plus acide a le pH le plus petit, la plus basique le plus grand. Et l'eau pure est au milieu.",
      },
      {
        type: "nombre",
        consigne: "Sur l'échelle de 0 à 14, combien de nombres entiers désignent une solution acide ?",
        attendu: 7,
        unite: "nombres",
        reussi: "Oui : 0, 1, 2, 3, 4, 5 et 6, sept nombres. Le 7 est neutre ; de 8 à 14, sept nombres aussi, pour les bases.",
        rate: "Une solution est acide quand son pH est plus petit que 7. Compte les nombres entiers de 0 jusqu'à 6, un par un.",
        indices: {
          "6": "N'oublie pas le 0 : de 0 à 6, il y a un nombre de plus que tu ne crois.",
          "8": "Le 7 n'est pas acide : c'est l'eau pure, neutre. Arrête-toi à 6.",
          "7.5": "On compte des nombres entiers : 0, 1, 2, et ainsi de suite jusqu'à 6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Léo dit : « L'eau de Javel a un pH de 13, le vinaigre de 3. La Javel est la plus acide : son nombre est le plus grand. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : plus le pH est grand, plus c'est acide" },
          { id: "b", texte: "Non : plus le pH est petit, plus c'est acide" },
          { id: "c", texte: "Non : la Javel est neutre, elle sert à laver" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est l'inverse : les acides sont sous 7, et le plus acide a le plus petit nombre. L'eau de Javel, à 13, est tout au bout du côté basique.",
          b: "Oui. Le vinaigre, à 3, est acide ; l'eau de Javel, à 13, est très basique. Léo a lu l'échelle à l'envers.",
          c: "Laver ne dit rien de la famille : le savon lave et il est basique. L'eau de Javel, à 13, est très basique, loin du 7 de l'eau pure.",
        },
      },
    ],
    mots: [
      { mot: "Le pH", texte: "Un nombre de 0 à 14 qui dit si une solution est acide, neutre ou basique. Sous 7, acide ; 7, neutre ; au-dessus, basique. Søren Sørensen l'a inventé en 1909, pour la bière de Carlsberg." },
      { mot: "Le papier pH", texte: "Une bande qui change de couleur dans la solution. Comparée à l'échelle de la boîte, sa couleur donne le pH à une unité près." },
      { mot: "Le pH-mètre", texte: "Une sonde reliée à un écran, qu'on trempe dans la solution : il affiche le pH avec une décimale. C'est l'appareil du laboratoire." },
    ],
  },

  // ---- Étape 4 (collège, 14 décembre 2026) : la dilution ---------------------------------------
  chou4: {
    accroche: [
      "Un verre de vinaigre est acide : pH 3.",
      "Tu en verses une cuillère dans dix cuillères d'eau, puis une cuillère de ce mélange dans dix autres, et ainsi de suite, des dizaines de fois.",
      "Le mélange finira-t-il basique, comme l'eau savonneuse ?",
    ],
    figure: LA_DILUTION,
    pari: {
      reponses: [
        { id: "a", texte: "Oui : avec assez d'eau, il passe au-dessus de 7" },
        { id: "b", texte: "Non : l'acide est toujours là, le pH ne bouge pas" },
        { id: "c", texte: "Non : il s'approche de 7, sans le dépasser" },
      ],
      bonne: "c",
      relectures: {
        a: "L'eau pure est à 7 : en ajouter, c'est tirer le mélange vers 7, jamais au-delà. Pour passer du côté basique, il faudrait verser une base, comme le savon.",
        b: "L'acide est toujours là, mais dans beaucoup plus d'eau : il est moins concentré, et le pH monte. À force, il s'approche de celui de l'eau, 7.",
        c: "Gagné. Chaque dilution fait monter le pH, mais l'eau qu'on ajoute est à 7 : le mélange s'en approche sans jamais le dépasser. Il reste acide, de justesse.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer à chaque verre",
        figure: {
          type: "tableau",
          entetes: ["l'acide, dilué", "son pH"],
          lignes: [["pas dilué", "3"], ["10 fois", "4"], ["100 fois", "5"], ["1 000 fois", "6"], ["10 000 fois", "6,8"], ["100 000 fois", "6,98"]],
          surligner: [[5, 1]],
          alt: "Un tableau. L'acide pas dilué : pH 3. Dilué 10 fois : 4. 100 fois : 5. 1 000 fois : 6. 10 000 fois : 6,8. 100 000 fois : 6,98.",
        },
        texte: "Au laboratoire, avec l'acide chlorhydrique, parti lui aussi de pH 3 : 4, 5, 6, une unité de plus à chaque dilution par dix. Puis 6,8 ; puis 6,98 : il ralentit devant 7, sans le passer. Le vinaigre fait de même, en montant moins vite.",
      },
      {
        bouton: "Du côté des bases",
        figure: echelle("L'échelle de 0 à 14. Une flèche rouge part de 3 et s'arrête juste avant 7 ; une flèche bleue part de 12 et s'arrête juste après 7, où est marquée l'eau pure.", {
          marques: [{ ph: 7, texte: "eau pure" }],
          fleches: [{ de: 3, a: 6.6, classe: "rouge" }, { de: 12, a: 7.4, classe: "bleu" }],
          familles: true,
        }),
        texte: "Une base fait le chemin inverse : la soude du laboratoire, pH 12, diluée dix fois, passe à 11, puis 10, et descend vers 7. Les deux camps s'approchent de l'eau pure, chacun de son côté, sans traverser. Pour changer de camp, il faut l'autre camp.",
      },
    ],
    aRefaire: "Avec un adulte, prépare du jus de chou rouge, comme à l'étape 1. Dans un verre, un peu de jus et une cuillère de vinaigre : rose. Verse une cuillère de ce mélange dans dix cuillères de jus, puis recommence trois fois. La couleur va-t-elle jusqu'au vert ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une solution d'acide chlorhydrique a un pH de 2. On la dilue 100 fois. Quel est son nouveau pH ?",
        attendu: 4,
        reussi: "Oui : 100 fois, c'est deux fois 10 fois, donc deux unités de plus, de 2 à 4. Elle est encore loin de 7.",
        rate: "Chaque dilution par dix fait monter le pH d'une unité. Combien de fois faut-il diluer par dix pour diluer 100 fois ?",
        indices: {
          "3": "Diluer 100 fois, c'est diluer 10 fois, puis encore 10 fois : deux unités, pas une.",
          "102": "On ne gagne pas une unité par fois : une unité par dilution par dix.",
          "1": "Diluer rapproche de 7 : le pH monte, il ne descend pas.",
          "0": "Diluer rapproche de 7 : le pH monte, il ne descend pas.",
        },
      },
      {
        type: "choix",
        consigne: "La soude du laboratoire, de pH 12, est diluée 1 000 fois. Que devient son pH ?",
        reponses: [
          { id: "a", texte: "15 : il monte encore" },
          { id: "b", texte: "9 : il descend vers 7" },
          { id: "c", texte: "5 : elle devient acide" },
        ],
        bonne: "b",
        relectures: {
          a: "L'eau qu'on ajoute est à 7 : elle tire la soude vers 7, donc vers le bas. 1 000 fois, c'est trois dilutions par dix : trois unités de moins, de 12 à 9.",
          b: "Oui : trois dilutions par dix, trois unités de moins, de 12 à 9. Elle reste basique, plus près de 7.",
          c: "De l'eau ne rend pas une base acide : elle la rapproche de 7 sans le franchir. Trois dilutions par dix, trois unités : de 12 à 9.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un acide est dilué un million de fois : il n'en reste presque plus dans l'eau. Le mélange est maintenant :",
        reponses: [
          { id: "a", texte: "Basique : il a fini par passer au-dessus de 7" },
          { id: "b", texte: "Toujours aussi acide : l'acide n'est pas parti" },
          { id: "c", texte: "Encore un peu acide, juste sous 7" },
        ],
        bonne: "c",
        relectures: {
          a: "L'eau ajoutée est à 7 : elle ne peut pas emmener le mélange plus loin qu'elle. Il s'approche de 7 par le côté acide, et y reste.",
          b: "L'acide est là, mais noyé dans un million de fois plus d'eau : il est très peu concentré, et le pH est monté tout près de 7.",
          c: "Oui. Il est tout près de 7, mais toujours du côté acide : de justesse. Pour passer de l'autre côté, il faudrait une base.",
        },
      },
    ],
    mots: [
      { mot: "Diluer", texte: "Ajouter de l'eau : le même acide, dans plus de liquide. Dilué dix fois, l'acide chlorhydrique gagne une unité de pH." },
      { mot: "La concentration", texte: "La quantité d'acide dans chaque litre de solution. Diluer la fait baisser, et le pH monte vers 7." },
      { mot: "Changer de camp", texte: "De l'eau rapproche de 7 sans le franchir, d'un côté comme de l'autre. Pour rendre basique un acide, il faut verser une base." },
    ],
  },

  // ---- Étape 5 (collège, 14 décembre 2026) : la neutralisation ---------------------------------
  chou5: {
    accroche: [
      "Dans un verre de jus de chou rouge, un peu de jus de citron : il est rose.",
      "Avec un compte-gouttes, tu y ajoutes de l'eau savonneuse, une base, goutte après goutte, en remuant.",
      "Que va faire la couleur ?",
    ],
    figure: { type: "dessin", vue: [320, 176], alt: "Un verre de jus de chou rouge, rose à cause du citron. Au-dessus, un compte-gouttes plein d'eau savonneuse.", svg: verreDuDuel("rose", false) },
    pari: {
      reponses: [
        { id: "a", texte: "Elle passe par le violet, puis va vers le vert" },
        { id: "b", texte: "Elle reste rose : le citron était là le premier" },
        { id: "c", texte: "Elle devient verte d'un coup, dès la première goutte" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Chaque goutte de base annule un peu d'acide. Au violet, il n'y a plus ni l'un ni l'autre en trop : c'est neutre. Les gouttes suivantes sont de la base en trop : le vert.",
        b: "Le citron n'a pas de priorité. Chaque goutte de base annule un peu d'acide : le rose pâlit, passe au violet quand les deux s'annulent, puis au vert quand la base est en trop.",
        c: "Une goutte de base n'annule qu'un peu d'acide : il en reste, et le jus reste rose. Il faut beaucoup de gouttes pour arriver au violet, puis quelques-unes de plus pour le vert.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter goutte à goutte",
        figure: {
          type: "film",
          vue: [320, 176],
          duree: 4800,
          images: LE_DUEL.map(([teinte, goutte]) => verreDuDuel(teinte, goutte)),
          legendes: LEGENDES_DU_DUEL,
          alt: "Le verre au fil des gouttes : rose, puis rose pâle, puis violet, puis bleu, puis vert.",
        },
        texte: "Le rose pâlit, goutte après goutte. Puis vient le violet : l'acide et la base se sont annulés, le mélange est neutre. Une goutte de trop, et la base l'emporte : bleu, puis vert. Le violet ne dure qu'une goutte ou deux.",
      },
      {
        bouton: "Au laboratoire",
        figure: LE_MELANGE,
        texte: "L'acide chlorhydrique et la soude attaquent la peau. Versés l'un dans l'autre dans les bonnes proportions, ils ne laissent que de l'eau et du sel de table dissous : de l'eau salée, à pH 7. Les deux camps ont disparu.",
      },
      {
        bouton: "Avec du bicarbonate",
        figure: LA_MOUSSE,
        texte: "Le bicarbonate annule aussi un acide, et fabrique en plus un gaz, le dioxyde de carbone : c'est la mousse du vinaigre sur le bicarbonate. Un comprimé contre les brûlures d'estomac fait de même avec l'acide de ton estomac.",
      },
    ],
    aRefaire: "Avec un adulte, prépare du jus de chou rouge, comme à l'étape 1. Ajoute une cuillère de vinaigre dans un verre de jus : rose. Puis du bicarbonate, une pincée à la fois, en remuant, au-dessus de l'évier : ça mousse. Arrête-toi quand le jus est violet. Combien de pincées ? Et avec une de plus ?",
    defis: [
      {
        type: "choix",
        consigne: "Après le duel, le jus est redevenu violet. Que contient maintenant le verre ?",
        reponses: [
          { id: "a", texte: "L'acide et la base, chacun dans son coin" },
          { id: "b", texte: "De l'eau et un sel : le mélange est neutre" },
          { id: "c", texte: "De l'eau pure, rien d'autre" },
        ],
        bonne: "b",
        relectures: {
          a: "S'ils étaient restés chacun dans son coin, rien n'aurait changé de couleur. Ils se sont annulés : il reste de l'eau et un sel.",
          b: "Oui. L'acide et la base se sont annulés : il reste de l'eau et un sel, dissous. Le mélange est neutre, et le jus violet le dit.",
          c: "Il y a de l'eau, mais pas seulement : l'acide et la base, en s'annulant, laissent aussi un sel, dissous dans l'eau. Avec l'acide chlorhydrique et la soude, c'est le sel de table.",
        },
      },
      {
        type: "nombre",
        consigne: "Il faut 15 mL d'une base pour neutraliser 10 mL d'un acide. Combien de millilitres de cette base faut-il pour neutraliser 40 mL du même acide ?",
        attendu: 60,
        unite: "mL",
        reussi: "Oui : 40 mL, c'est 4 fois 10 mL ; il faut 4 fois 15 mL, soit 60 mL. Les bonnes proportions ne changent pas.",
        rate: "Les proportions restent les mêmes. Combien de fois 10 mL dans 40 mL ?",
        indices: {
          "45": "Tu as ajouté 30 mL à 15 mL. Avec 4 fois plus d'acide, il faut 4 fois plus de base.",
          "40": "Il ne faut pas autant de base que d'acide : ici, 15 mL de base pour 10 mL d'acide.",
          "15": "15 mL suffisent pour 10 mL d'acide. Ici il y a 40 mL d'acide : quatre fois plus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans 10 mL de cet acide, on verse 60 mL de la base, au lieu de 15 mL. Le mélange est :",
        reponses: [
          { id: "a", texte: "Neutre : l'acide et la base se sont rencontrés" },
          { id: "b", texte: "Acide : l'acide était là le premier" },
          { id: "c", texte: "Basique : il y a de la base en trop" },
        ],
        bonne: "c",
        relectures: {
          a: "Se rencontrer ne suffit pas : il faut les bonnes proportions. 15 mL de base annulent tout l'acide ; les 45 mL de plus restent, et le mélange est basique.",
          b: "Qui arrive le premier ne compte pas. 15 mL de base annulent tout l'acide ; les 45 mL de plus n'ont plus rien à annuler : le mélange est basique.",
          c: "Oui. 15 mL suffisaient à annuler l'acide ; les 45 mL de plus restent de la base. Trop d'un côté, et le mélange reste de ce côté.",
        },
      },
    ],
    mots: [
      { mot: "La neutralisation", texte: "Un acide et une base qui s'annulent : il reste de l'eau et un sel. Dans les bonnes proportions, le mélange est neutre, à pH 7." },
      { mot: "Un sel", texte: "Ce que laissent l'acide et la base, avec l'eau. Le sel de table en est un, né de l'acide chlorhydrique et de la soude." },
      { mot: "Le dioxyde de carbone", texte: "Le gaz de la mousse, quand un acide rencontre le bicarbonate ou le calcaire. C'est aussi celui des boissons gazeuses." },
    ],
  },

  // ---- Étape 6 (collège, 14 décembre 2026) : l'acide qui ronge ---------------------------------
  chou6: {
    accroche: [
      "Un œuf cru, oublié dans un verre de vinaigre blanc.",
      "Tout de suite, de petites bulles couvrent sa coquille. Deux jours plus tard, la coquille a disparu : il reste un œuf mou, tenu par une peau fine.",
      "D'où viennent les bulles ?",
    ],
    figure: { type: "dessin", vue: [300, 180], alt: "Un œuf cru dans un verre de vinaigre ; quelques petites bulles sur sa coquille.", svg: imageDeLOeuf(0) },
    pari: {
      reponses: [
        { id: "a", texte: "De l'air qui était dans l'œuf, et qui sort" },
        { id: "b", texte: "D'un gaz qui naît quand le vinaigre ronge la coquille" },
        { id: "c", texte: "Du vinaigre qui se met à bouillir" },
      ],
      bonne: "b",
      relectures: {
        a: "L'œuf a bien une petite poche d'air, mais elle ne suffirait pas à deux jours de bulles. Le gaz vient de la coquille elle-même : rongée par l'acide, elle en libère.",
        b: "Gagné. La coquille est en calcaire. L'acide du vinaigre la ronge, et le calcaire, en disparaissant, libère un gaz : du dioxyde de carbone.",
        c: "Le verre reste à la température de la cuisine : rien ne bout. Les bulles naissent sur la coquille, que l'acide ronge, et elles sont faites d'un gaz que le calcaire libère.",
      },
    },
    gestes: [
      {
        bouton: "Regarder deux jours",
        figure: {
          type: "film",
          vue: [300, 180],
          duree: 4000,
          images: LEGENDES_DE_L_OEUF.map((_, i) => imageDeLOeuf(i)),
          legendes: LEGENDES_DE_L_OEUF,
          alt: "L'œuf dans le vinaigre au fil de deux jours : les bulles se multiplient sur la coquille, la coquille pâlit, puis disparaît ; l'œuf, sans coquille, a un peu gonflé.",
        },
        texte: "La coquille est en calcaire, comme la craie. L'acide la ronge, et le calcaire libère un gaz, le dioxyde de carbone : celui des boissons gazeuses. En deux jours, plus de coquille. L'œuf, tenu par sa peau, a même un peu gonflé.",
      },
      {
        bouton: "Essayer d'autres solides",
        figure: {
          type: "tableau",
          entetes: ["le solide", "dans l'acide", "le gaz"],
          lignes: [["la craie", "ça mousse", "dioxyde de carbone"], ["un coquillage", "ça mousse", "dioxyde de carbone"], ["le zinc", "ça mousse", "dihydrogène"], ["le fer", "bulles, lentement", "dihydrogène"], ["le cuivre", "rien", "aucun"], ["l'or", "rien", "aucun"]],
          alt: "Un tableau, dans l'acide chlorhydrique. Craie, coquillage : ça mousse, dioxyde de carbone. Zinc : ça mousse, dihydrogène. Fer : lentement, dihydrogène. Cuivre, or : rien.",
        },
        texte: "Au laboratoire, dans l'acide chlorhydrique : la craie et le coquillage moussent, en donnant du dioxyde de carbone. Le zinc et le fer donnent un autre gaz, le dihydrogène, qui détone près d'une flamme. Le cuivre et l'or ne bougent pas.",
      },
      {
        bouton: "Les statues sous la pluie",
        figure: LES_STATUES,
        texte: "La pluie, chargée des fumées des usines et des moteurs, est parfois acide. Sur les statues de calcaire ou de marbre, elle fait ce que le vinaigre fait à l'œuf, en bien plus lent : année après année, les visages s'effacent.",
      },
    ],
    aRefaire: "Pose un œuf cru dans un verre et couvre-le de vinaigre blanc : regarde les bulles. Change le vinaigre au bout d'un jour. Après deux jours, sors l'œuf avec une cuillère et rince-le : que reste-t-il ? Recommence avec un morceau de craie : mousse-t-il ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche ce qui mousse dans l'acide en libérant du dioxyde de carbone.",
        elements: [
          { id: "a", texte: "Un morceau de craie" },
          { id: "b", texte: "Une bague en or" },
          { id: "c", texte: "Une coquille d'œuf" },
          { id: "d", texte: "Un clou en fer" },
          { id: "e", texte: "Un coquillage" },
          { id: "f", texte: "Un fil de cuivre" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : la craie, la coquille et le coquillage sont en calcaire, qui libère du dioxyde de carbone. Le fer fait des bulles aussi, mais de dihydrogène ; l'or et le cuivre, rien.",
        rate: "Cherche ce qui est en calcaire. Un métal qui mousse donne un autre gaz, et certains métaux ne bougent pas.",
      },
      {
        type: "nombre",
        consigne: "Un œuf pèse 60 g. Sa coquille fait le dixième de sa masse. Combien de grammes de coquille le vinaigre doit-il ronger ?",
        attendu: 6,
        unite: "g",
        reussi: "Oui : 60 ÷ 10 = 6 g de calcaire. Tout ce calcaire part en dioxyde de carbone et en ions dissous dans le vinaigre.",
        rate: "Le dixième d'une masse, c'est cette masse divisée par 10.",
        indices: {
          "50": "Tu as retiré 10 g. Le dixième de 60 g, c'est 60 divisé par 10.",
          "600": "Tu as multiplié par 10. Le dixième, c'est diviser par 10.",
          "54": "54 g, c'est ce qui reste sans la coquille. La coquille, c'est le dixième : 60 ÷ 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une bague en or tombe dans de l'acide chlorhydrique. Va-t-elle se couvrir de bulles ?",
        reponses: [
          { id: "a", texte: "Oui : un acide ronge tous les métaux" },
          { id: "b", texte: "Oui : du dioxyde de carbone, comme la coquille" },
          { id: "c", texte: "Non : l'or résiste à cet acide" },
        ],
        bonne: "c",
        relectures: {
          a: "Pas tous : le zinc et le fer, oui, mais le cuivre et l'or résistent à l'acide chlorhydrique. La bague ressort intacte.",
          b: "Le dioxyde de carbone vient du calcaire, pas des métaux. Et l'or ne réagit pas du tout avec cet acide : aucune bulle.",
          c: "Oui. L'or, comme le cuivre, résiste à l'acide chlorhydrique : la bague ressort intacte. C'est une des raisons pour lesquelles l'or traverse les siècles.",
        },
      },
    ],
    mots: [
      { mot: "Le calcaire", texte: "La matière de la craie, des coquilles et du marbre. Un acide le ronge, et il libère du dioxyde de carbone." },
      { mot: "Le dihydrogène", texte: "Le gaz qui sort quand un acide attaque le zinc ou le fer. Il se reconnaît à la petite détonation qu'il fait près d'une flamme." },
      { mot: "Les pluies acides", texte: "Une pluie rendue acide par les fumées des usines et des moteurs. Elle ronge lentement le calcaire des statues et des façades." },
    ],
  },
  chou12: {
    accroche: [
      "Sous l'évier, deux bouteilles : de l'eau de Javel et un détartrant pour les toilettes. Sur chacune, un losange au bord rouge.",
      "Pour que ça nettoie plus fort, ton grand frère veut verser les deux ensemble dans la cuvette.",
      "Que lui dis-tu ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 180],
      alt: "Deux bouteilles, chacune avec un petit losange au bord rouge sur l'étiquette : à gauche, l'eau de Javel ; à droite, le détartrant. Entre les deux, un « + ? » rouge.",
      svg: SOUS_L_EVIER,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Bonne idée : deux produits, deux fois plus propre" },
        { id: "b", texte: "Surtout pas : le mélange dégage un gaz toxique" },
        { id: "c", texte: "Aucun danger : ce sont des produits de la maison" },
      ],
      bonne: "b",
      relectures: {
        a: "Surtout pas. L'eau de Javel et un détartrant, qui est un acide, réagissent ensemble : il se forme un gaz toxique, le dichlore, qui brûle la gorge et les poumons. On ne mélange jamais deux produits ménagers.",
        b: "Bien vu. L'eau de Javel et un acide, comme un détartrant, réagissent : un gaz toxique se forme, le dichlore. C'est écrit sur l'étiquette : ne pas mélanger avec d'autres produits. Un produit à la fois, et on aère.",
        c: "Les produits de la maison peuvent être dangereux : le losange rouge le dit. Mélangés, l'eau de Javel et un détartrant dégagent un gaz toxique, le dichlore. On ne mélange jamais deux produits ménagers.",
      },
    },
    gestes: [
      {
        bouton: "Lire les losanges",
        figure: {
          type: "dessin",
          vue: [320, 140],
          alt: "Quatre losanges au bord rouge, chacun avec un dessin noir : une flamme, inflammable ; une tête de mort, toxique ; un liquide qui ronge une surface, corrosif ; un point d'exclamation, irritant.",
          svg: LES_QUATRE_LOSANGES,
        },
        texte: "Un losange au bord rouge, un dessin noir : c'est un pictogramme de danger, le même dans presque tous les pays. La flamme : le produit prend feu. La tête de mort : un poison. Le liquide qui ronge : il brûle la peau et les yeux. Le point d'exclamation : il irrite ou rend malade.",
      },
      {
        bouton: "Ranger le placard",
        figure: {
          type: "tableau",
          entetes: ["produit", "pictogramme", "danger"],
          lignes: [["Javel concentrée", "corrosif", "brûle peau et yeux"], ["déboucheur", "corrosif", "ronge la peau"], ["alcool à brûler", "flamme", "prend feu"], ["colle forte", "exclamation", "irrite les yeux"]],
          surligner: [[0, 1], [1, 1]],
          alt: "Un tableau. Javel concentrée et déboucheur : corrosifs, ils brûlent la peau et les yeux. Alcool à brûler : la flamme, il prend feu. Colle forte : le point d'exclamation, elle irrite les yeux.",
        },
        texte: "Chaque produit reste dans sa bouteille d'origine, bien fermée, rangée en hauteur, loin des petits. On lit l'étiquette avant d'ouvrir : le losange dit le danger, les phrases disent quoi faire. Des gants pour les corrosifs, loin d'une flamme pour l'alcool, et on se lave les mains après.",
      },
      {
        bouton: "Comprendre le mélange",
        figure: {
          type: "dessin",
          vue: [320, 180],
          alt: "Deux flèches, l'eau de Javel d'un côté, un acide de l'autre, se rejoignent dans une cuvette. Au-dessus, un nuage vert : un gaz toxique, le dichlore. Dessous : jamais à la maison, jamais ailleurs.",
          svg: LE_NUAGE_A_NE_JAMAIS_FAIRE,
        },
        texte: "L'eau de Javel et un acide, détartrant ou vinaigre, réagissent ensemble : un gaz nouveau apparaît, le dichlore, jaune-vert, qui irrite et brûle les poumons. C'est une transformation chimique, dangereuse. D'où la règle : un seul produit à la fois, et la fenêtre ouverte.",
      },
    ],
    aRefaire: "Avec un adulte, sans rien ouvrir : lis les étiquettes des produits ménagers rangés sous l'évier ou dans le placard. Combien de losanges rouges trouves-tu ? Recopie chaque dessin sur une feuille, et écris à côté le danger qu'il annonce. Vérifiez ensemble que tout est rangé hors de portée des petits.",
    defis: [
      {
        type: "choix",
        consigne: "Sur une bombe de laque pour les cheveux, un losange au bord rouge montre une flamme noire. Que veut-il dire ?",
        reponses: [
          { id: "a", texte: "Le produit est chaud : attention en le touchant" },
          { id: "b", texte: "Il peut prendre feu : loin des flammes" },
          { id: "c", texte: "Il sert à allumer un feu" },
        ],
        bonne: "b",
        relectures: {
          a: "La flamme ne dit pas que le produit est chaud : elle dit qu'il peut prendre feu. On l'éloigne des flammes, des bougies, des plaques de cuisson.",
          b: "Oui. La flamme annonce un produit inflammable : il prend feu facilement. Loin des bougies, des allumettes et des plaques de cuisson.",
          c: "Le pictogramme ne dit pas à quoi sert le produit, mais quel danger il présente. La flamme : il peut prendre feu. On le garde loin de toute flamme.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur l'étiquette d'un nettoyant pour le sol : « un bouchon de 20 mL pour 5 L d'eau ». Combien de mL de produit faut-il pour un seau de 15 L ?",
        attendu: 60,
        tolerance: 0.5,
        unite: "mL",
        reussi: "Oui : 15 L, c'est 3 fois 5 L, donc 3 bouchons, 3 × 20 = 60 mL. Mettre plus ne lave pas mieux : cela gaspille, et cela pollue l'eau.",
        rate: "Le produit et l'eau vont ensemble : 20 mL pour 5 L. Combien de fois 5 L dans 15 L ? Autant de bouchons.",
        indices: {
          "300": "Tu as multiplié 20 par 15 : mais un bouchon de 20 mL va dans 5 L, pas dans 1 L. 15 L, c'est 3 fois 5 L.",
          "20": "C'est la dose pour 5 L. Le seau contient 15 L, trois fois plus.",
          "4": "C'est la dose pour 1 L : 20 ÷ 5 = 4 mL. Le seau en contient 15.",
          "100": "Tu as multiplié 20 par 5. Le seau contient 15 L : combien de fois 5 L ?",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour en emporter moins, ton frère a versé un peu de détartrant dans une petite bouteille d'eau vide, bien rincée. Bonne idée ?",
        reponses: [
          { id: "a", texte: "Oui : c'est le même produit, dans une bouteille propre" },
          { id: "b", texte: "Non : sans son étiquette, on peut le boire par erreur" },
          { id: "c", texte: "Oui, si on écrit le nom au feutre" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Dans une bouteille d'eau, le détartrant ressemble à de l'eau : quelqu'un peut le boire. Et l'étiquette, avec ses losanges et ses conseils, est restée sur l'autre bouteille.",
          b: "Oui. Un produit reste toujours dans sa bouteille d'origine, avec son étiquette et son bouchon de sécurité. Dans une bouteille d'eau, un petit le boirait sans se méfier.",
          c: "Un mot au feutre ne suffit pas : la forme de la bouteille dit « à boire », et un petit ne sait pas lire. Le produit reste dans sa bouteille d'origine, avec son étiquette et son bouchon de sécurité.",
        },
      },
    ],
    mots: [
      { mot: "Un pictogramme de danger", texte: "Un losange au bord rouge et un dessin noir : il dit le danger d'un produit, le même dans presque tous les pays, sans un mot." },
      { mot: "Corrosif", texte: "Qui ronge : la peau, les yeux, certains métaux. L'eau de Javel concentrée, les déboucheurs, beaucoup de détartrants." },
      { mot: "Ne jamais mélanger", texte: "Deux produits ménagers mélangés peuvent réagir : une transformation chimique, parfois un gaz toxique. Un produit à la fois, et on aère." },
    ],
  },
  chou13: {
    accroche: [
      "Le citron et le vinaigre sont acides, le savon et la lessive basiques : le jus de chou et le papier pH le disent.",
      "Dans l'eau de chacun nagent des particules chargées, trop petites pour être vues : des ions. Deux d'entre eux comptent ici, H⁺ et HO⁻.",
      "Qu'est-ce qui rend une solution acide ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 130],
      alt: "L'échelle du pH, de 0 à 14 : à gauche, en rouge, l'acide, avec le citron à 2 et le vinaigre à 3 ; l'eau à 7 ; à droite, en bleu, le basique, avec le savon à 10 et la lessive à 12.",
      svg: L_ECHELLE_DE_LA_CUISINE,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Elle a plus d'ions H⁺ que d'ions HO⁻" },
        { id: "b", texte: "Elle n'a que des ions HO⁻" },
        { id: "c", texte: "Elle n'a aucun ion" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une solution acide contient plus d'ions H⁺ que d'ions HO⁻. Plus il y a de H⁺ en trop, plus le pH est bas. Une solution basique, c'est l'inverse : plus de HO⁻.",
        b: "C'est l'inverse : les ions HO⁻ en trop font une solution basique, comme le savon. Une solution acide contient plus d'ions H⁺ que d'ions HO⁻.",
        c: "Sans ions, on serait dans de l'eau parfaitement pure, et encore : elle en a un peu, autant de H⁺ que de HO⁻. Une solution acide en a plus : plus de H⁺ que de HO⁻.",
      },
    },
    gestes: [
      {
        bouton: "Regarder dans les béchers",
        figure: {
          type: "dessin",
          vue: [320, 178],
          alt: "Trois béchers. Le vinaigre, pH 3 : sept ions H⁺ rouges, un ion HO⁻ bleu. L'eau pure, pH 7 : trois de chaque. Le savon, pH 10 : un ion H⁺, sept ions HO⁻.",
          svg: TROIS_BECHERS,
        },
        texte: "Un ion est un atome, ou un petit groupe d'atomes, qui porte une charge électrique : H⁺ est positif, HO⁻ négatif. Plus de H⁺ que de HO⁻ : la solution est acide. Autant de chaque : neutre, pH 7. Plus de HO⁻ : basique. Le dessin grossit beaucoup : un verre en contient des milliards.",
      },
      {
        bouton: "Verser une base dans un acide",
        figure: {
          type: "dessin",
          vue: [320, 146],
          alt: "Un ion H⁺ rouge plus un ion HO⁻ bleu donnent une molécule d'eau, H₂O.",
          svg: H_PLUS_HO_MOINS,
        },
        texte: "Quand on verse une solution basique dans une solution acide, chaque ion HO⁻ qui rencontre un ion H⁺ s'assemble avec lui en une molécule d'eau : H⁺ + HO⁻ donnent H₂O. Les H⁺ en trop diminuent, le pH remonte vers 7. C'est le duel de l'étape 5, la neutralisation, vu de près.",
      },
      {
        bouton: "Compter ce qui reste",
        figure: {
          type: "tableau",
          entetes: ["H⁺ en trop", "HO⁻ versés", "il reste", "la solution"],
          lignes: [["50", "20", "30 H⁺", "acide"], ["50", "50", "rien en trop", "neutre"], ["50", "70", "20 HO⁻", "basique"]],
          surligner: [[1, 2], [1, 3]],
          alt: "Un tableau. 50 ions H⁺ en trop : avec 20 HO⁻ versés, il reste 30 H⁺, acide ; avec 50, rien en trop, neutre ; avec 70, il reste 20 HO⁻, basique.",
        },
        texte: "Chaque HO⁻ versé fait disparaître un H⁺. Tant qu'il reste des H⁺ en trop, la solution reste acide ; à égalité, elle est neutre ; un HO⁻ de plus, et elle devient basique. C'est pourquoi le pH change si vite à la fin, quand il ne reste presque plus de H⁺ en trop.",
      },
    ],
    aRefaire: "Avec du papier pH, mesure le pH du vinaigre, de l'eau du robinet, puis d'un verre d'eau où tu as dissous une cuillère de bicarbonate. Pour chacun, écris quels ions sont les plus nombreux : H⁺, HO⁻, ou autant de chaque.",
    defis: [
      {
        type: "choix",
        consigne: "Une solution a un pH de 11. Que contient-elle ?",
        reponses: [
          { id: "a", texte: "Plus d'ions H⁺ que d'ions HO⁻" },
          { id: "b", texte: "Plus d'ions HO⁻ que d'ions H⁺" },
          { id: "c", texte: "Autant de chaque" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus de H⁺, ce serait un pH sous 7, acide. 11 est au-dessus de 7 : la solution est basique, elle contient plus d'ions HO⁻ que d'ions H⁺.",
          b: "Oui. pH 11, au-dessus de 7 : la solution est basique, les ions HO⁻ sont plus nombreux que les ions H⁺. C'est le cas de la lessive ou de l'eau de Javel.",
          c: "Autant de chaque, c'est une solution neutre, pH 7. À 11, elle est basique : plus d'ions HO⁻ que d'ions H⁺.",
        },
      },
      {
        type: "nombre",
        consigne: "Un verre de solution acide contient 50 ions H⁺ en trop (le compte est grossi). On y verse une solution basique qui apporte 30 ions HO⁻. Combien d'ions H⁺ restent en trop ?",
        attendu: 20,
        unite: "ions",
        reussi: "Oui : chaque HO⁻ fait disparaître un H⁺ en formant de l'eau, 50 − 30 = 20. Il reste des H⁺ en trop : la solution est encore acide, un peu moins.",
        rate: "Chaque ion HO⁻ versé s'assemble avec un ion H⁺ en une molécule d'eau : combien de H⁺ disparaissent ?",
        indices: {
          "80": "Les HO⁻ ne s'ajoutent pas aux H⁺ : ils les font disparaître, en formant de l'eau. 50 − 30.",
          "30": "30, ce sont les H⁺ qui ont disparu. Il en reste 50 − 30.",
          "0": "Pour faire disparaître les 50 H⁺, il faudrait 50 HO⁻. Avec 30, il en reste 50 − 30.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On ajoute beaucoup d'eau dans un verre de vinaigre. Finit-il par devenir neutre, puis basique ?",
        reponses: [
          { id: "a", texte: "Oui : à force d'eau, il passe au-dessus de 7" },
          { id: "b", texte: "Non : il reste plus de H⁺ que de HO⁻" },
          { id: "c", texte: "Non : son pH ne bouge pas du tout" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. L'eau ajoutée apporte autant de H⁺ que de HO⁻ : elle écarte les ions H⁺ du vinaigre, le pH remonte vers 7, mais il reste toujours plus de H⁺ que de HO⁻. Il ne passe jamais 7.",
          b: "Oui. L'eau écarte les ions H⁺ : moins par litre, le pH remonte vers 7. Mais l'eau apporte autant de H⁺ que de HO⁻ : il reste plus de H⁺ que de HO⁻, le pH ne passe jamais 7. C'est l'étape 4.",
          c: "Le pH bouge : l'eau écarte les ions H⁺, il y en a moins par litre, et le pH remonte vers 7. Sans jamais le passer : il reste plus de H⁺ que de HO⁻.",
        },
      },
    ],
    mots: [
      { mot: "Un ion", texte: "Un atome, ou un petit groupe d'atomes, qui porte une charge électrique : positive pour H⁺, négative pour HO⁻." },
      { mot: "Acide, neutre, basique", texte: "Plus de H⁺ que de HO⁻ : acide, pH sous 7. Autant de chaque : neutre, pH 7. Plus de HO⁻ : basique, pH au-dessus de 7." },
      { mot: "La neutralisation", texte: "Un ion H⁺ et un ion HO⁻ s'assemblent en eau : H⁺ + HO⁻ donnent H₂O. Les ions en trop d'un acide et d'une base se détruisent deux à deux." },
    ],
  },

  // ---- Étape 8 (première, P4b, 18 décembre 2026) : le couple acide-base -----------------------------
  chou8: {
    accroche: [
      "Le vinaigre doit son goût à l'acide éthanoïque, CH₃COOH. Dans l'eau, il peut lâcher un proton, un ion H⁺.",
      "Ce qu'il en reste, CH₃COO⁻, ne lâche plus rien : au contraire, il peut reprendre un proton.",
      "Comment appelle-t-on ce que devient un acide qui a cédé son proton ?",
    ],
    figure: potion({ mode: "couple" }, "Une burette de soude au-dessus d'un bécher de vinaigre ; dix molécules d'acide éthanoïque, chacune avec son proton H⁺."),
    pari: {
      reponses: [
        { id: "a", texte: "Sa base conjuguée" },
        { id: "b", texte: "Un acide plus faible" },
        { id: "c", texte: "Rien : il a disparu" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une base est une espèce qui peut capter un proton : CH₃COO⁻ le peut. C'est la base conjuguée de l'acide éthanoïque. Les deux forment le couple CH₃COOH / CH₃COO⁻.",
        b: "Ce qui reste ne cède plus de proton : il peut au contraire en capter un. C'est donc une base, la base conjuguée de l'acide. Acide et base forment un couple, CH₃COOH / CH₃COO⁻.",
        c: "Il n'a pas disparu : il a seulement perdu un proton. CH₃COO⁻ peut le reprendre ; c'est donc une base, la base conjuguée de l'acide éthanoïque.",
      },
    },
    gestes: [
      {
        bouton: "Verser la soude",
        figure: potion({ mode: "couple" }, "La burette de soude, le bécher, et les dix molécules d'acide ; on verse la soude de 0 à 10 doses."),
        texte: "La burette verse de la soude, dose par dose. Chaque dose d'ions HO⁻ arrache son proton à une molécule d'acide : CH₃COOH devient CH₃COO⁻, et le proton fait une molécule d'eau avec HO⁻. À cinq doses, autant d'acide que de base.",
      },
      {
        bouton: "Former des couples",
        figure: { type: "tableau", entetes: ["l'acide", "cède H⁺ et devient", "le couple"], lignes: [["CH₃COOH", "CH₃COO⁻", "CH₃COOH / CH₃COO⁻"], ["NH₄⁺", "NH₃", "NH₄⁺ / NH₃"], ["H₃O⁺", "H₂O", "H₃O⁺ / H₂O"], ["H₂O", "HO⁻", "H₂O / HO⁻"]], alt: "Un tableau de quatre couples : CH₃COOH et CH₃COO⁻, NH₄⁺ et NH₃, H₃O⁺ et H₂O, H₂O et HO⁻. L'eau est base dans le troisième, acide dans le quatrième." },
        texte: "Un couple s'écrit acide / base. L'acide a un H et une charge + de plus que sa base : c'est le proton H⁺. L'eau apparaît deux fois : base dans H₃O⁺ / H₂O, acide dans H₂O / HO⁻.",
      },
      {
        bouton: "Avec l'ion ammonium",
        figure: potion({ mode: "couple" }, "La burette, le bécher, les dix particules d'acide, et un réglage de l'acide : le vinaigre ou l'ion ammonium.", [ACIDE]),
        texte: "Choisis l'ion ammonium, NH₄⁺. Il cède lui aussi un proton, et devient l'ammoniac, NH₃ : sa base conjuguée. Un acide n'est pas forcément une molécule neutre : NH₄⁺ est un ion.",
      },
    ],
    aRefaire: "Avec un adulte, verse du jus de chou rouge dans du vinaigre : il rougit. Ajoute du bicarbonate, pincée par pincée : ça mousse, et la couleur tourne au violet. Le bicarbonate a capté les protons de l'acide : ici, c'est lui la base.",
    defis: [
      {
        type: "atelier",
        consigne: "Verse juste assez de soude pour qu'il y ait autant d'acide que de base.",
        figure: potion({ mode: "couple" }, "La burette de soude et les dix molécules d'acide éthanoïque ; la burette part pleine.", undefined, { corps: "b", mode: "arreter", mesure: { cle: "moitie", min: 1, max: 1 } }),
        reussi: "Oui : cinq doses. Cinq molécules d'acide éthanoïque, cinq ions éthanoate : le couple est à parts égales.",
        rate: "Chaque dose change un acide en sa base. Au départ, il y avait dix molécules d'acide.",
      },
      {
        type: "choix",
        consigne: "Quelle est la base conjuguée de l'acide méthanoïque, HCOOH ?",
        reponses: [
          { id: "a", texte: "HCOOH₂⁺" },
          { id: "b", texte: "HCOO⁻" },
          { id: "c", texte: "H⁺" },
        ],
        bonne: "b",
        relectures: {
          a: "HCOOH₂⁺ a un proton de plus : ce serait ce que devient l'acide s'il en captait un. Sa base conjuguée a un proton de moins : HCOO⁻.",
          b: "Oui. L'acide méthanoïque cède son proton H⁺ et devient HCOO⁻ : le couple HCOOH / HCOO⁻.",
          c: "H⁺ est le proton qui part, pas ce qui reste. Ce qui reste de l'acide, sa base conjuguée, c'est HCOO⁻.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « L'eau n'est ni un acide ni une base : elle est neutre. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : son pH vaut 7" },
          { id: "b", texte: "Faux : elle peut céder un proton, ou en capter un" },
          { id: "c", texte: "Faux : l'eau est toujours un acide" },
        ],
        bonne: "b",
        relectures: {
          a: "Neutre, son pH le dit ; mais l'eau peut céder un proton (elle devient HO⁻) ou en capter un (elle devient H₃O⁺). Elle est l'acide d'un couple et la base d'un autre.",
          b: "Oui. Face à une base, l'eau cède un proton : acide du couple H₂O / HO⁻. Face à un acide, elle en capte un : base du couple H₃O⁺ / H₂O.",
          c: "Pas toujours : face à un acide, l'eau capte un proton et devient H₃O⁺. Elle est acide face à une base, base face à un acide.",
        },
      },
    ],
    mots: [
      { mot: "Un acide", texte: "Une espèce qui peut céder un proton H⁺." },
      { mot: "Une base", texte: "Une espèce qui peut capter un proton H⁺." },
      { mot: "Un couple acide / base", texte: "Un acide et la base qu'il devient en cédant son proton : on l'écrit AH / A⁻." },
    ],
  },
};
