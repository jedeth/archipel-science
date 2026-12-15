/*
  ÎLE « LE GRAND TRI » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ======================================================================
  Six étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    tri1 « Solide, liquide, gaz »         : reconnaître les trois états de la matière ;
    tri2 « Le glaçon ne pèse pas moins »  : vérifier que la masse ne change pas ;
    tri3 « Où est passé le sucre ? »      : comprendre ce que veut dire dissoudre ;
    tri4 « Le café et le filtre »         : séparer un liquide de ses morceaux ;
    tri5 « L'encre qui grimpe »           : séparer les colorants d'une encre ;
    tri6 « Le verre à étages »            : ranger des liquides par densité.
  Et cinq étapes du collège (10 décembre 2026), jouées dans l'ATELIER DE LA MATIÈRE, la
  paillasse (ATELIER.md § 3 septies, src/ateliers/mondes/matiere.js) :
    tri7  « Faire bouillir pour trier »   : la distillation (le bouton de la plaque) ;
    tri8  « Trop, c'est trop »            : la saturation et la solubilité (la cuillère) ;
    tri9  « Sirop léger, sirop corsé »    : la concentration en masse ;
    tri10 « La balance du percepteur »    : la conservation de la masse (Lavoisier) ;
    tri11 « L'air n'est pas un seul gaz » : la composition de l'air (la laine de fer qui rouille).
  Et une sixième, le 14 décembre 2026, pour le parcours de 4e, en dessins (simuler des tests de
  gaz croisés serait de la chimie incertaine) :
    tri12 « Démasquer un gaz »            : les tests caractéristiques (eau de chaux, bûchette,
                                            petite détonation, sulfate de cuivre anhydre).
  Et une étape de la seconde, le même jour, un talon qui reçoit son étape, dans le MONDE DE LA
  MOLE (src/ateliers/mondes/mole.js, mode dilution) :
    tri13 « Allonger le sirop »           : la dilution, la pipette et la fiole jaugée.
  Et une étape du collège, le même jour, pour le dernier talon du cycle 4, au bout de l'île, en dessins :
    tri14 « Pur ou mélangé ? »            : corps pur, mélange homogène ou hétérogène.
  Et une étape de la 6e (15 décembre 2026, au matin), au bout de l'île, en dessins et tableaux :
    tri15 « Ce que l'aimant attrape »     : trier les matériaux, et ce que la nature en fait.
  Au collège, une seule flamme, celle d'une plaque chauffante dessinée, puis celles des tests de
  tri12, dessinées au laboratoire ; à la maison, l'eau qui bout se fait avec un adulte, et aucun
  test de gaz : « à refaire » de tri12 n'est qu'un souffle sur un miroir.

  Le fil de l'île : la matière est faite de grains trop petits pour être vus. On ne les
  voit pas, mais la balance les compte, le filtre les arrête ou non, l'eau les emporte.
  Tout se passe dans une cuisine, avec de l'eau, du sucre, du sirop, de l'huile : aucun
  produit ménager, aucune flamme.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---- Les grains, vus de très près -------------------------------------------------------

// Des grains de matière : une liste de centres [x, y], dessinés en ronds de la même classe.
function grains(centres, classe = "p", rayon = 7) {
  return centres.map(([x, y]) => `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"/>`).join("");
}

// Seize grains rangés et serrés, en carré : un solide.
const RANGES = [34, 50, 66, 82].flatMap((y) => [21, 37, 53, 69].map((x) => [x, y]));
// Seize grains serrés mais en désordre, tassés au fond : un liquide.
const SERRES = [[9, 82], [25, 80], [41, 83], [57, 81], [73, 83], [16, 67], [32, 65], [48, 68], [65, 66], [81, 69], [10, 53], [26, 50], [42, 53], [58, 51], [74, 54], [34, 36]];
// Cinq grains éloignés : un gaz. Chacun a son petit trait de vitesse.
const ELOIGNES = [[14, 16], [70, 24], [40, 50], [78, 74], [18, 80]];
const VITESSES = `<path class="t fin" d="M24 22l8 5M61 19l-8-4M40 60v9M69 79l-8 5M27 75l8-4"/>`;
// Douze grains rangés, un peu moins serrés : le glaçon.
const GLACE = [44, 62, 80].flatMap((y) => [18, 36, 54, 72].map((x) => [x, y]));

// Une boîte vue de très près, posée en (x, y) : un cadre, son contenu, un nom dessous.
function boite(x, y, contenu, nom, sous = "") {
  return `<g transform="translate(${x} ${y})"><rect class="c" x="-3" y="0" width="96" height="94" rx="6"/>${contenu}</g>
      <text class="gras" x="${x + 45}" y="${y + 114}" text-anchor="middle">${nom}</text>
      ${sous === "" ? "" : `<text class="petit doux" x="${x + 45}" y="${y + 130}" text-anchor="middle">${sous}</text>`}`;
}

// Les trois boîtes côte à côte : [contenu, nom] pour chacune.
function troisBoites(boites, alt) {
  return {
    type: "dessin",
    vue: [320, 140],
    alt,
    svg: boites.map(([contenu, nom], rang) => boite(11 + rang * 104, 8, contenu, nom)).join(""),
  };
}

// ---- tri1 : le caillou et les deux seringues ----------------------------------------------

// Une seringue sans aiguille, debout, le bout bouché. « piston » : sa hauteur (60 : tiré, 95 : enfoncé).
function seringue(x, classe, piston) {
  return `<rect class="c" x="${x}" y="50" width="40" height="80" rx="3"/>
      <rect class="${classe}" x="${x + 2}" y="${piston}" width="36" height="${128 - piston}"/>
      <rect class="e" x="${x + 2}" y="${piston - 7}" width="36" height="7"/>
      <line class="t epais" x1="${x + 20}" y1="${piston - 7}" x2="${x + 20}" y2="${piston - 44}"/>
      <line class="t epais" x1="${x + 6}" y1="${piston - 44}" x2="${x + 34}" y2="${piston - 44}"/>
      <rect class="c" x="${x + 15}" y="130" width="10" height="9"/>
      <rect class="rouge" x="${x + 12}" y="139" width="16" height="6" rx="2"/>`;
}

// La table : le caillou, la seringue d'eau, la seringue d'air. « etats » : ce qu'on écrit sous chacun.
function table(pistonAir, etats, alt) {
  const avecEtats = etats.some((texte) => texte !== "");
  const sous = etats.map((texte, rang) => (texte === "" ? "" : `<text class="petit rouge" x="${[55, 150, 250][rang]}" y="183" text-anchor="middle">${texte}</text>`)).join("");
  return {
    type: "dessin",
    vue: [320, avecEtats ? 196 : 178],
    alt,
    svg: `<line class="t" x1="10" y1="146" x2="310" y2="146"/>
      <path class="gris" d="M28 146q-8-22 10-34q20-14 38 0q14 14 6 34Z"/>
      ${seringue(130, "eau", 60)}
      ${seringue(230, "c", pistonAir)}
      ${pistonAir > 60 ? '<path class="t t-rouge epais" d="M250 12v26M242 30l8 9 8-9"/>' : ""}
      <text class="gras" x="55" y="166" text-anchor="middle">le caillou</text>
      <text class="gras" x="150" y="166" text-anchor="middle">l'eau</text>
      <text class="gras" x="250" y="166" text-anchor="middle">l'air</text>
      ${sous}`,
  };
}

// ---- tri2 et tri3 : la balance de cuisine -------------------------------------------------

// La balance, ce qui est posé dessus, et ce qu'elle affiche.
function balance(dessus, affichage, alt) {
  return {
    type: "dessin",
    vue: [320, 190],
    alt,
    svg: `${dessus}
      <rect class="e" x="95" y="134" width="130" height="6" rx="2"/>
      <rect class="gris" x="85" y="140" width="150" height="38" rx="8"/>
      <rect class="c" x="122" y="149" width="76" height="20" rx="4"/>
      <text class="gras" x="160" y="164" text-anchor="middle">${affichage}</text>`,
  };
}

// Le bocal fermé, posé sur la balance.
const BOCAL = `<rect class="c" x="122" y="44" width="76" height="90" rx="8"/>
      <rect class="e" x="117" y="36" width="86" height="10" rx="3"/>
      <text class="doux" x="212" y="66">le bocal fermé</text>`;

// Le verre posé sur la balance, avec son eau.
const VERRE = `<path class="c" d="M128 52h64l-6 82h-52Z"/>
      <path class="eau" d="M131 84h58l-4 48h-50Z"/>`;

// ---- tri3 : le sucre dissous, vu de très près ---------------------------------------------

// Un liquide vu de très près : des grains d'eau serrés, en désordre, et quelques grains de sucre glissés entre eux.
function eauSucree() {
  const sucres = ["0,2", "1,7", "2,4", "3,9", "4,1", "2,10", "4,6"];
  let ronds = "";
  for (let ligne = 0; ligne < 5; ligne += 1) {
    const decale = ligne % 2 === 1;
    for (let colonne = 0; colonne < (decale ? 10 : 11); colonne += 1) {
      const x = 60 + colonne * 18 + (decale ? 9 : 0) + ((colonne * 7 + ligne * 13) % 5) - 2;
      const y = 24 + ligne * 18 + ((colonne * 11 + ligne * 5) % 5) - 2;
      ronds += `<circle class="${sucres.includes(ligne + "," + colonne) ? "rouge" : "eau"}" cx="${x}" cy="${y}" r="7.5"/>`;
    }
  }
  return ronds;
}

// ---- tri4 : le bocal d'eau boueuse, l'entonnoir et son filtre -------------------------------

// Un bocal d'eau boueuse posé en x. « repose » : la terre est tombée au fond.
function bocalBoueux(x, repose) {
  const morceaux = (centres) => grains(centres.map(([cx, cy]) => [x + cx, cy]), "e", 3);
  const dedans = repose
    ? `<rect class="eau" x="${x + 3}" y="72" width="64" height="62"/><rect class="e" x="${x + 3}" y="134" width="64" height="13" opacity="0.8"/>${morceaux([[20, 100], [48, 118], [38, 88]])}`
    : `<rect class="gris" x="${x + 3}" y="72" width="64" height="75"/>${morceaux([[15, 88], [40, 96], [55, 82], [25, 116], [50, 126], [13, 136], [36, 140], [30, 102], [58, 108]])}`;
  return `<rect class="c" x="${x}" y="50" width="70" height="100" rx="6"/>${dedans}`;
}

// L'entonnoir garni de son filtre, au-dessus d'un verre.
const ENTONNOIR = `<polygon class="c" points="186,44 274,44 238,100 222,100"/>
      <rect class="c" x="222" y="100" width="16" height="14"/>
      <polygon class="q" points="194,48 266,48 233,96 227,96"/>
      <rect class="c" x="196" y="122" width="68" height="50" rx="4"/>`;

// ---- tri5 : la bande de papier ------------------------------------------------------------

// Une bande de papier debout, posée en x. « taches » : des taches de couleur [classe, hauteur].
function bande(x, taches) {
  return `<rect class="c" x="${x}" y="14" width="44" height="150"/>`
    + taches.map(([classe, y]) => `<ellipse class="${classe}" cx="${x + 22}" cy="${y}" rx="14" ry="8"/>`).join("");
}

// La bande trempée dans son verre. « etiquettes » : les noms écrits à gauche, [texte, hauteur].
function bandeAuVerre(taches, etiquettes, alt, enPlus = "") {
  return {
    type: "dessin",
    vue: [300, 190],
    alt,
    svg: `<rect class="eau" x="122" y="150" width="116" height="20"/>
      ${bande(158, taches)}
      ${enPlus}
      <path class="t" d="M120 60v112h120v-112"/>
      ${etiquettes.map(([texte, y]) => `<text x="112" y="${y + 4}" text-anchor="end">${texte}</text>`).join("")}`,
  };
}

// ---- tri6 : le grand verre et ses étages ---------------------------------------------------

// Le grand verre. « etages » : les liquides déjà versés, parmi "sirop", "eau", "huile".
function grandVerre(etages, alt) {
  const couches = {
    sirop: `<rect class="rouge" x="102" y="118" width="86" height="36"/><text x="200" y="141">le sirop</text>`,
    eau: `<rect class="eau" x="102" y="64" width="86" height="54"/><text x="200" y="96">l'eau</text>`,
    huile: `<rect class="jaune" x="102" y="38" width="86" height="26"/><text x="200" y="56">l'huile</text>`,
  };
  return {
    type: "dessin",
    vue: [300, 176],
    alt,
    svg: `<path class="c" d="M100 20v136h90v-136"/>${etages.map((nom) => couches[nom]).join("")}`,
  };
}

// ---- tri14 : trois verres pareils, et ce qu'il reste d'une goutte ---------------------------
// Un verre posé en x (64 de large), son liquide et son nom dessous. « contenu » : "eau" (limpide),
// "huile" (l'huile flotte sur l'eau, deux couches).
function verreEn(x, contenu, nom) {
  const liquide = contenu === "huile"
    ? `<path class="jaune" d="M${x + 3} 84H${x + 61}L${x + 59.7} 100H${x + 4.3}Z"/><path class="eau" d="M${x + 4.3} 100H${x + 59.7}L${x + 57} 132H${x + 7}Z"/>`
    : `<path class="eau" d="M${x + 3} 84H${x + 61}L${x + 57} 132H${x + 7}Z"/>`;
  return `<path class="c" d="M${x} 52h64l-6 82h-52Z"/>${liquide}<text class="petit gras" x="${x + 32}" y="154" text-anchor="middle">${nom}</text>`;
}
const TROIS_VERRES = verreEn(20, "eau", "eau distillée") + verreEn(128, "eau", "eau du robinet") + verreEn(236, "eau", "eau salée");
// Trois gouttes séchées sur un miroir sombre : rien, un rond blanc, des cristaux.
const LES_GOUTTES_SECHEES = [[14, "rien", "eau distillée", ""], [122, "un rond blanc", "eau du robinet", '<circle class="c" cx="160" cy="46" r="16"/><circle class="e" cx="160" cy="46" r="12.5"/>'],
  [230, "des cristaux", "eau salée", [[256, 38], [266, 50], [276, 40], [284, 54], [262, 58], [272, 30], [252, 50]].map(([x, y]) => `<rect class="c" x="${x}" y="${y}" width="6" height="6"/>`).join("")]]
  .map(([x, reste, nom, trace]) => `<rect class="e" x="${x}" y="18" width="76" height="56" rx="8"/>${trace}<text class="gras" x="${x + 38}" y="96" text-anchor="middle">${reste}</text><text class="petit doux" x="${x + 38}" y="114" text-anchor="middle">${nom}</text>`).join("");

// ---- L'atelier de la matière (tri7 à tri11) ---------------------------------------------
// La paillasse : un curseur qu'on traîne (le bouton de la plaque, la cuillère, les jours), un
// compteur qui écrit les mesures : voir ATELIER.md § 3 septies et src/ateliers/mondes/matiere.js.
function paillasse({ matiere, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "matiere", vue: [320, 280], matiere, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const BOUTON_DE_PLAQUE = { id: "b", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "la plaque" };
const MELANGES = { cle: "melange", nom: "Dans le ballon" };
const CUILLERE = { id: "c", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "la cuillère" };
const SOLUTES = { cle: "solute", nom: "On verse" };
const EAUX = { cle: "eau", nom: "L'eau" };
const VOLUMES = { cle: "volume", nom: "L'eau" };
const GOULOTS = { cle: "ballon", nom: "Au goulot" };
const DEDANS = { cle: "dedans", nom: "Dans le tube" };

// ---- tri12 : démasquer un gaz -------------------------------------------------------------

// Un tube à essai debout, en x (36 de large), le fond arrondi en bas. « liquide » : la classe de
// ce qu'il contient, jusqu'à la hauteur « niveau » (null : un gaz, rien à dessiner).
function tube(x, liquide = null, niveau = 96) {
  const dedans = liquide === null ? "" : `<path class="${liquide}" d="M${x + 3} ${niveau}V146a15 15 0 0 0 30 0V${niveau}Z"/>`;
  return `<path class="c" d="M${x} 40V146a18 18 0 0 0 36 0V40"/>${dedans}`;
}
// Les deux tubes d'eau de chaux : le tien, où tu souffles avec une paille ; celui du voisin, où
// une poire pousse l'air de la salle. « trouble » : ton tube est devenu laiteux.
function deuxTubes(trouble, alt) {
  const bulles = '<circle class="c" cx="86" cy="130" r="3"/><circle class="c" cx="93" cy="114" r="3"/><circle class="c" cx="85" cy="104" r="2.5"/>';
  return {
    type: "dessin",
    vue: [300, 210],
    alt,
    svg: `
      ${tube(72, trouble ? "gris" : "eau")}
      <line class="t epais" x1="98" y1="10" x2="94" y2="150"/>
      ${trouble ? bulles : ""}
      ${tube(192, "eau")}
      <path class="t epais" d="M247 40Q214 34 212 62V150"/>
      <ellipse class="p" cx="263" cy="36" rx="16" ry="20"/>
      <text class="petit" x="90" y="196" text-anchor="middle">ton souffle</text>
      <text class="petit" x="210" y="196" text-anchor="middle">l'air de la salle</text>
      ${trouble ? '<text class="gras rouge" x="40" y="124" text-anchor="middle">laiteux</text><text class="gras" x="262" y="124" text-anchor="middle">limpide</text>' : ""}`,
  };
}
// Deux tests au laboratoire : la bûchette rallumée dans le tube de dioxygène ; la flamme
// approchée de l'ouverture du tube de dihydrogène, retourné, et sa petite détonation.
const DEUX_GAZ = {
  type: "dessin",
  vue: [300, 220],
  alt: "À gauche, une bûchette plongée dans un tube de dioxygène : sa pointe rougeoyante s'est rallumée. À droite, une flamme approchée d'un tube retourné de dihydrogène : « pop ! ».",
  svg: `
      ${tube(52)}
      <line class="t epais" x1="92" y1="4" x2="72" y2="104"/>
      <path class="jaune" d="M72 108q-10-14 0-32q10 18 0 32Z"/>
      <path class="c" d="M190 150V58a18 18 0 0 1 36 0V150"/>
      <line class="t epais" x1="266" y1="194" x2="222" y2="166"/>
      <path class="jaune" d="M220 168q-10-14 0-30q10 16 0 30Z"/>
      <path class="t t-rouge epais" d="M184 158l-12 8M234 158l12 8"/>
      <text class="gras rouge" x="262" y="138" text-anchor="middle">pop !</text>
      <text class="petit" x="70" y="206" text-anchor="middle">le dioxygène</text>
      <text class="petit" x="208" y="206" text-anchor="middle">le dihydrogène</text>`,
};
// La coupelle de sulfate de cuivre anhydre, une poudre blanche ; une goutte d'eau, et la tache bleue.
const COUPELLE = {
  type: "dessin",
  vue: [300, 190],
  alt: "Une coupelle de poudre blanche, le sulfate de cuivre anhydre. Un compte-gouttes y laisse tomber une goutte d'eau : là où elle tombe, la poudre est devenue bleue.",
  svg: `
      <path class="c" d="M60 130Q150 184 240 130Z"/>
      <path class="c" d="M84 131Q150 106 216 131Z"/>
      <ellipse class="bleu" cx="150" cy="123" rx="24" ry="6"/>
      <rect class="c" x="140" y="16" width="20" height="54" rx="4"/>
      <path class="t" d="M144 70L150 84L156 70"/>
      <path class="eau" d="M150 94q-6 9 0 14q6-5 0-14Z"/>
      <text class="petit" x="58" y="104" text-anchor="middle">blanche</text>
      <text class="petit bleu" x="246" y="104" text-anchor="middle">bleue avec l'eau</text>`,
};

// Allonger le sirop (tri13, 14 décembre 2026) : le monde de la mole, mode « dilution ». Le curseur prélève
// de 5 à 50 mL, par 5 mL : x = 40 + 240 × (V − 5) ÷ 45.
function fioleJaugee({ fiole, x = 40, reglages, objectif, alt }) {
  const mole = fiole === undefined ? { mode: "dilution" } : { mode: "dilution", fiole };
  const figure = { type: "atelier", monde: "mole", vue: [320, 280], mole, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom: "la pipette" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// tri15 « Ce que l'aimant attrape » (15 décembre 2026, au matin : la 6e) : le tapis du centre de tri sous l'aimant,
// la boucle qui teste un matériau, et rien d'autre : les deux autres gestes sont des tableaux.
const LE_TAPIS_DU_TRI = `<rect class="gris" x="10" y="122" width="300" height="14" rx="7"/>
      <path class="rouge" d="M128 78V40a32 32 0 0 1 64 0V78h-18V40a14 14 0 0 0-28 0V78Z"/>
      <rect class="gris" x="128" y="66" width="18" height="12"/>
      <rect class="gris" x="174" y="66" width="18" height="12"/>
      <rect class="gris" x="36" y="92" width="34" height="30" rx="3"/>
      <path class="t" d="M36 102H70M36 112H70"/>
      <rect class="c" x="100" y="84" width="22" height="38" rx="5"/>
      <circle class="gris" cx="232" cy="111" r="11"/>
      <rect class="bleu" x="270" y="76" width="22" height="46" rx="6"/>
      <text class="petit doux" x="53" y="156" text-anchor="middle">conserve</text>
      <text class="petit doux" x="111" y="156" text-anchor="middle">canette</text>
      <text class="petit doux" x="232" y="156" text-anchor="middle">papier d'alu</text>
      <text class="petit doux" x="284" y="66" text-anchor="middle">bouteille</text>
      <text class="petit" x="200" y="26">l'aimant</text>`;
const LA_BOUCLE_D_ESSAI = `<path class="t" d="M60 40H250V70M60 40V64M60 104V130H128M192 130H250V106"/>
      <rect class="c" x="44" y="64" width="32" height="40" rx="3"/>
      <text class="petit" x="60" y="89" text-anchor="middle">pile</text>
      <circle class="jaune" cx="250" cy="88" r="18"/>
      <path class="t" d="M238 76L262 100M262 76L238 100"/>
      <rect class="gris" x="124" y="123" width="72" height="14" rx="6"/>
      <text class="petit doux" x="160" y="114" text-anchor="middle">l'objet à tester</text>
      <text class="petit doux" x="160" y="160" text-anchor="middle">une cuillère en métal : la lampe s'allume</text>`;

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  tri1: {
    accroche: [
      "Sur la table : un caillou, une seringue pleine d'eau et une seringue pleine d'air. Les seringues n'ont pas d'aiguille, et leur bout est bouché.",
      "Tu serres le caillou dans ta main. Puis tu pousses fort sur le piston de chaque seringue.",
      "Lequel des trois se laisse tasser dans moins de place ?",
    ],
    figure: table(60, ["", "", ""], "Sur une table, un caillou et deux seringues debout, sans aiguille, le bout bouché. L'une est pleine d'eau, l'autre pleine d'air. Les deux pistons sont tirés."),
    pari: {
      reponses: [
        { id: "a", texte: "L'eau et l'air : ils sont mous tous les deux" },
        { id: "b", texte: "L'air seulement" },
        { id: "c", texte: "Aucun des trois : la matière ne se tasse pas" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau est molle sous le doigt parce qu'elle s'écarte et coule ailleurs. Enfermée dans la seringue, elle n'a nulle part où aller : le piston ne bouge pas. Seul l'air se laisse tasser.",
        b: "Gagné. Le piston de la seringue d'air s'enfonce. Celui de la seringue d'eau reste bloqué, et le caillou ne change pas.",
        c: "Presque : le caillou et l'eau ne se tassent pas. Mais l'air, lui, se laisse serrer dans moins de place. Tu le sens quand tu bouches une pompe à vélo avec le doigt et que tu pousses.",
      },
    },
    gestes: [
      {
        bouton: "Pousser sur la seringue d'air",
        figure: table(95, ["", "", "se tasse"], "Les mêmes objets. Le piston de la seringue d'air est enfoncé à moitié : l'air occupe deux fois moins de place."),
        texte: "Le piston s'enfonce : l'air se serre dans moins de place. Plus tu pousses, plus il résiste. Si tu lâches, le piston revient en arrière tout seul.",
      },
      {
        bouton: "Pousser sur la seringue d'eau",
        figure: table(95, ["ne bouge pas", "ne bouge pas", "se tasse"], "Les mêmes objets. Le piston de la seringue d'eau n'a pas bougé. Le caillou n'a pas changé. Seul l'air s'est tassé."),
        texte: "Tu as beau pousser, le piston ne bouge pas : l'eau ne se laisse pas tasser. Le caillou non plus. Pourquoi l'air, et pas eux ?",
      },
      {
        bouton: "Regarder de très, très près",
        figure: troisBoites(
          [[grains(RANGES, "gris"), "le caillou"], [grains(SERRES, "eau"), "l'eau"], [VITESSES + grains(ELOIGNES, "q"), "l'air"]],
          "Trois boîtes vues de très près. Le caillou : des grains serrés, rangés en lignes. L'eau : des grains serrés, en désordre. L'air : quelques grains éloignés, qui filent.",
        ),
        texte: "Toute matière est faite de grains bien trop petits pour être vus. Dans un solide comme le caillou, ils sont rangés et serrés. Dans un liquide comme l'eau, serrés aussi, mais ils glissent. Dans un gaz comme l'air, ils sont éloignés : il reste de la place pour les rapprocher.",
      },
    ],
    aRefaire: "Prends deux petites bouteilles en plastique. Remplis-en une d'eau à ras bord, laisse l'autre pleine d'air, et visse bien les bouchons. Serre-les dans tes mains : laquelle s'écrase un peu, laquelle reste dure ?",
    defis: [
      {
        type: "cocher",
        consigne: "Dans la cuisine, qu'est-ce qui est liquide ? Coche tout ce qui convient.",
        elements: [
          { id: "a", texte: "L'huile" },
          { id: "b", texte: "Une fourchette en métal" },
          { id: "c", texte: "Le vinaigre" },
          { id: "d", texte: "L'air d'un ballon" },
          { id: "e", texte: "Une cuillère en bois" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'huile et le vinaigre coulent et prennent la forme de leur bouteille : ce sont des liquides. La fourchette et la cuillère sont des solides, l'air est un gaz.",
        rate: "Pas tout à fait. Un liquide coule et prend la forme de ce qui le contient. Lesquels peux-tu verser dans un verre ?",
      },
      {
        type: "choix",
        consigne: "Trois matières vues de très, très près. Laquelle est un liquide ?",
        figure: troisBoites(
          [[VITESSES + grains(ELOIGNES), "A"], [grains(RANGES), "B"], [grains(SERRES), "C"]],
          "Trois boîtes de grains. A : quelques grains éloignés qui filent. B : des grains serrés, rangés en lignes. C : des grains serrés, en désordre, tassés au fond.",
        ),
        reponses: [{ id: "a", texte: "La boîte A" }, { id: "b", texte: "La boîte B" }, { id: "c", texte: "La boîte C" }],
        bonne: "c",
        relectures: {
          a: "Dans la boîte A, les grains sont éloignés et filent dans tous les sens : c'est un gaz. Cherche des grains serrés, mais en désordre.",
          b: "Dans la boîte B, les grains sont serrés et bien rangés, en lignes : c'est un solide. Dans un liquide, ils sont serrés mais ils glissent, sans rester en rang.",
          c: "Oui. Les grains sont serrés, mais pas rangés : ils glissent. C'est un liquide.",
        },
      },
      {
        type: "choix",
        consigne: "Le sable sec coule entre tes doigts et prend la forme du seau, comme l'eau. Alors, le sable est-il un liquide ?",
        reponses: [
          { id: "a", texte: "Oui : il coule et il prend la forme du seau" },
          { id: "b", texte: "Non : chaque grain de sable est un petit solide" },
          { id: "c", texte: "C'est un gaz : ses grains sont séparés" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le tas qui coule, pas le sable lui-même. Regarde un seul grain : il est dur et il garde sa forme. Le sable est un tas de tout petits solides.",
          b: "Oui. Chaque grain de sable est un caillou minuscule, dur, qui garde sa forme. Attention : un grain de sable n'est pas un grain de matière. Il en contient lui-même un nombre énorme.",
          c: "Les grains de sable se touchent et restent en tas : rien à voir avec un gaz, qui s'échappe partout. Regarde un seul grain : il est dur et il garde sa forme.",
        },
      },
    ],
    mots: [
      { mot: "Solide", texte: "Un des trois états de la matière. Un solide garde sa forme : ses grains sont rangés et serrés." },
      { mot: "Liquide", texte: "Un liquide coule et prend la forme de ce qui le contient : ses grains sont serrés, mais ils glissent." },
      { mot: "Gaz", texte: "Un gaz prend toute la place qu'on lui laisse, et on peut le tasser : ses grains sont éloignés, ils filent dans tous les sens." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri2: {
    accroche: [
      "Tu enfermes trois glaçons dans un bocal, tu visses le couvercle et tu poses le tout sur la balance : 250 g.",
      "Tu laisses le bocal sur la balance, sans l'ouvrir, jusqu'à ce que les glaçons aient complètement fondu.",
      "Que marque la balance maintenant ?",
    ],
    figure: balance(
      `${BOCAL}
      <rect class="c" x="130" y="108" width="24" height="24" rx="5"/>
      <rect class="c" x="161" y="106" width="24" height="24" rx="5" transform="rotate(8 173 118)"/>
      <rect class="c" x="145" y="81" width="24" height="24" rx="5" transform="rotate(-10 157 93)"/>
      <text class="doux" x="212" y="122">3 glaçons</text>`,
      "250 g",
      "Une balance de cuisine. Dessus, un bocal fermé par un couvercle, avec trois glaçons dedans. La balance affiche 250 grammes.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Moins de 250 g : l'eau est plus légère que la glace" },
        { id: "b", texte: "Plus de 250 g : l'eau pèse plus lourd que la glace" },
        { id: "c", texte: "Toujours 250 g" },
      ],
      bonne: "c",
      relectures: {
        a: "Un glaçon paraît plus lourd parce qu'il est dur. Mais en fondant, il ne perd rien : toute sa matière est encore dans le bocal. La balance marque toujours 250 g.",
        b: "L'eau coule et s'étale au fond du bocal, mais rien n'est entré : le couvercle est vissé. La balance marque toujours 250 g.",
        c: "Gagné. Rien n'est entré dans le bocal, rien n'en est sorti. La balance marque toujours 250 g.",
      },
    },
    gestes: [
      {
        bouton: "Attendre que tout ait fondu",
        figure: balance(
          `${BOCAL}
      <rect class="eau" x="125" y="112" width="70" height="19" rx="4"/>
      <text class="doux" x="212" y="126">de l'eau</text>`,
          "250 g",
          "La même balance. Dans le bocal fermé, plus de glaçons : un fond d'eau. La balance affiche toujours 250 grammes.",
        ),
        texte: "Plus de glaçons : rien que de l'eau au fond du bocal. La balance marque toujours 250 g. Pas un gramme de plus, pas un gramme de moins.",
      },
      {
        bouton: "Regarder de très, très près",
        figure: {
          type: "dessin",
          vue: [320, 152],
          alt: "Deux boîtes vues de très près. À gauche, dans le glaçon : douze grains rangés en lignes. À droite, dans l'eau : douze grains serrés, en désordre.",
          svg: `${boite(47, 6, grains(GLACE, "eau"), "dans le glaçon", "12 grains")}
      <path class="t t-accent epais" d="M150 53h20M162 45l9 8-9 8"/>
      ${boite(183, 6, grains(SERRES.slice(0, 12), "eau"), "dans l'eau", "12 grains")}`,
        },
        texte: "Dans le glaçon, les grains de l'eau étaient rangés. Dans l'eau liquide, ils glissent. Mais ce sont les mêmes grains : compte-les. Le bocal est fermé, aucun n'est entré, aucun n'est sorti. Voilà pourquoi la balance ne change pas.",
      },
    ],
    aRefaire: "Refais-le avec la balance de la cuisine : des glaçons dans un bocal fermé, une pesée avant, une pesée après. Si de la buée se pose sur le bocal froid, essuie-la avant de peser : cette eau vient de l'air de la pièce, pas du bocal.",
    defis: [
      {
        type: "choix",
        consigne: "Une tablette de chocolat de 100 g, dans son emballage fermé, est restée au soleil. Elle est toute fondue. Combien pèse-t-elle ?",
        reponses: [{ id: "a", texte: "Moins de 100 g" }, { id: "b", texte: "100 g" }, { id: "c", texte: "Plus de 100 g" }],
        bonne: "b",
        relectures: {
          a: "Le chocolat a coulé, mais il est resté dans l'emballage. Rien n'est sorti : il pèse toujours 100 g.",
          b: "Oui. Le chocolat est devenu liquide, mais rien ne s'est ajouté ni perdu : 100 g.",
          c: "Rien n'est entré dans l'emballage. Fondu ou dur, c'est le même chocolat : 100 g.",
        },
      },
      {
        type: "nombre",
        consigne: "Un bocal vide pèse 100 g avec son couvercle. Tu y enfermes 4 glaçons de 20 g chacun. Les glaçons fondent. Que marque la balance, en grammes ?",
        attendu: 180,
        unite: "g",
        reussi: "Oui : 4 glaçons de 20 g, cela fait 80 g de glace, puis 80 g d'eau. Avec le bocal : 100 + 80 = 180 g.",
        rate: "Calcule d'abord ce que pèsent les 4 glaçons ensemble. Fondus, ils pèsent autant. N'oublie pas le bocal.",
        indices: {
          "80": "80 g, c'est l'eau des glaçons fondus. La balance porte aussi le bocal et son couvercle.",
          "100": "100 g, c'est le bocal vide. L'eau des glaçons fondus est toujours dedans, et elle pèse autant que les glaçons.",
          "120": "Il y a 4 glaçons de 20 g dans le bocal, pas un seul.",
        },
      },
      {
        type: "cocher",
        consigne: "Une bouteille d'eau en plastique, bien fermée et pas tout à fait pleine, passe la nuit au congélateur. Le matin, elle est gonflée : la glace prend plus de place que l'eau. Coche ce qui a changé.",
        elements: [
          { id: "a", texte: "La place que prend l'eau" },
          { id: "b", texte: "Ce que marque la balance" },
          { id: "c", texte: "L'état de l'eau : liquide, puis solide" },
          { id: "d", texte: "Le nombre de grains dans la bouteille" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. L'eau est devenue solide et elle prend plus de place, parce que ses grains se sont rangés autrement. Mais ce sont les mêmes grains : la balance marque le même nombre.",
        rate: "Attention au piège : plus gros ne veut pas dire plus lourd. La bouteille est restée fermée. Des grains ont-ils pu entrer ou sortir ?",
      },
    ],
    mots: [
      { mot: "La masse", texte: "Ce que mesure la balance, en grammes ou en kilogrammes. Elle dit combien il y a de matière." },
      { mot: "Changer d'état", texte: "Passer de solide à liquide, comme le glaçon qui fond, ou de liquide à solide, comme l'eau qui gèle." },
      { mot: "La masse ne change pas", texte: "Quand un glaçon fond, aucun grain ne s'ajoute ni ne se perd. Sa masse reste exactement la même." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri3: {
    accroche: [
      "Un verre vide est posé sur la balance. Tu appuies sur le bouton « zéro » : la balance ne compte plus le verre.",
      "Tu verses de l'eau : 200 g. Tu y laisses tomber un morceau de sucre : 205 g.",
      "Tu remues, puis tu retires la cuillère : on ne voit plus le sucre du tout.",
      "Que marque la balance maintenant ?",
    ],
    figure: balance(
      `${VERRE}
      <rect class="c" x="152" y="116" width="15" height="15" rx="2"/>
      <text class="doux" x="204" y="100">200 g d'eau</text>
      <text class="doux" x="204" y="128">le sucre : 5 g</text>`,
      "205 g",
      "Une balance de cuisine. Dessus, un verre d'eau avec un morceau de sucre posé au fond. La balance affiche 205 grammes.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "205 g : le sucre est toujours dans le verre" },
        { id: "b", texte: "200 g : le sucre a disparu" },
        { id: "c", texte: "Entre les deux : le sucre fondu pèse moins" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On ne voit plus le sucre, mais il est toujours dans le verre, et la balance le compte : 205 g.",
        b: "Tes yeux ne voient plus le sucre, mais la balance, elle, le compte toujours : 205 g. Il n'a pas disparu, il s'est défait en grains trop petits pour être vus.",
        c: "Le sucre n'a rien perdu en se défaisant dans l'eau. Ses 5 g sont toujours là : la balance marque 205 g.",
      },
    },
    gestes: [
      {
        bouton: "Lire la balance",
        figure: balance(
          VERRE,
          "205 g",
          "La même balance. Dans le verre, l'eau est claire, on ne voit plus de sucre. La balance affiche toujours 205 grammes.",
        ),
        texte: "L'eau est redevenue claire, on ne voit plus un seul morceau. Pourtant la balance marque toujours 205 g : les 200 g d'eau, et les 5 g de sucre. Le sucre est encore dans le verre.",
      },
      {
        bouton: "Regarder de très, très près",
        figure: {
          type: "dessin",
          vue: [300, 150],
          alt: "L'eau sucrée vue de très près : beaucoup de grains d'eau, bleus, serrés et en désordre. Quelques grains de sucre, rouges, sont dispersés entre eux.",
          svg: `<rect class="c" x="34" y="4" width="232" height="114" rx="8"/>
      ${eauSucree()}
      <circle class="eau" cx="92" cy="136" r="6"/><text x="104" y="141">eau</text>
      <circle class="rouge" cx="170" cy="136" r="6"/><text x="182" y="141">sucre</text>`,
        },
        texte: "Le morceau s'est défait en grains bien trop petits pour être vus. Ils se sont glissés partout entre les grains de l'eau. Aucun n'est sorti du verre : voilà pourquoi la balance les compte encore.",
      },
      {
        bouton: "Choisir le bon mot",
        figure: null,
        texte: "On dit que le sucre s'est dissous dans l'eau. On ne dit pas qu'il a fondu. Fondre, c'est devenir liquide quand il fait assez chaud, comme un glaçon ou du beurre : pas besoin d'eau pour cela.",
      },
    ],
    aRefaire: "Avec la balance de la cuisine : pèse un verre d'eau, pèse à part une cuillerée de sel, et additionne. Verse le sel dans l'eau, remue jusqu'à ne plus le voir, et pèse encore. Compare avec ton addition.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans une casserole, 500 g d'eau froide. Tu y dissous 20 g de sel : on ne le voit plus. Combien pèse l'eau salée, en grammes ?",
        attendu: 520,
        unite: "g",
        reussi: "Oui : 500 + 20 = 520 g. Le sel ne se voit plus, mais il pèse toujours ses 20 g.",
        rate: "Le sel est-il sorti de la casserole ? Compte tout ce qu'elle contient.",
        indices: {
          "500": "500 g, c'est l'eau toute seule. Le sel ne se voit plus, mais il est toujours dans la casserole.",
          "480": "Tu as retiré le sel. Mais il est entré dans l'eau : il faut l'ajouter.",
        },
      },
      {
        type: "cocher",
        consigne: "Se dissoudre ou fondre ? Coche seulement ce qui se dissout.",
        elements: [
          { id: "a", texte: "Du sel dans l'eau des pâtes" },
          { id: "b", texte: "Un glaçon au soleil" },
          { id: "c", texte: "Du sucre dans une tisane" },
          { id: "d", texte: "Du beurre dans une poêle chaude" },
          { id: "e", texte: "De la neige dans la main" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le sel et le sucre se défont dans un liquide : ils se dissolvent. Le glaçon, le beurre et la neige deviennent liquides avec la chaleur, sans rien d'autre : ils fondent.",
        rate: "Pour se dissoudre, il faut un liquide dans lequel se défaire. Pour fondre, il suffit qu'il fasse assez chaud. Reprends chaque ligne avec cette question.",
      },
      {
        type: "choix",
        consigne: "Deux verres pareils, deux eaux bien claires. L'un contient 200 g d'eau. Dans l'autre, on a dissous 3 morceaux de sucre de 5 g dans 200 g d'eau. Sans goûter, comment retrouver le verre sucré ?",
        reponses: [
          { id: "a", texte: "Impossible : le sucre dissous n'existe plus" },
          { id: "b", texte: "En regardant bien : on finit par voir les grains" },
          { id: "c", texte: "En les pesant : le verre sucré pèse 15 g de plus" },
        ],
        bonne: "c",
        relectures: {
          a: "Le sucre dissous existe toujours, en grains trop petits pour être vus. Et il pèse toujours autant : un instrument de la cuisine peut le trouver.",
          b: "Même avec une loupe, on ne voit rien : les grains du sucre dissous sont bien trop petits. Mais ils pèsent toujours autant. Quel instrument peut les trouver ?",
          c: "Oui. 3 morceaux de 5 g font 15 g. Le verre sucré contient 215 g, l'autre 200 g. La balance voit ce que l'œil ne voit pas.",
        },
      },
    ],
    mots: [
      { mot: "Se dissoudre", texte: "Se défaire dans un liquide en grains trop petits pour être vus. Le sucre dissous dans l'eau n'a pas disparu : il est toujours là." },
      { mot: "Fondre", texte: "Passer de solide à liquide quand il fait assez chaud, comme le glaçon. Le sucre dans l'eau ne fond pas : on dit qu'il « se dissout »." },
      { mot: "La preuve par la balance", texte: "200 g d'eau et 5 g de sucre font 205 g, avant comme après avoir remué. Rien ne s'est perdu." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri4: {
    accroche: [
      "Tu as rempli un bocal dans une flaque : l'eau est marron, pleine de terre.",
      "Dans le placard, tu trouves un filtre à café en papier. Tu le poses dans un entonnoir, au-dessus d'un verre, et tu verses l'eau boueuse dedans.",
      "Qu'est-ce qui coule dans le verre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 186],
      alt: "À gauche, un bocal d'eau boueuse, pleine de petits morceaux de terre. À droite, un entonnoir garni d'un filtre à café, au-dessus d'un verre vide marqué d'un point d'interrogation.",
      svg: `${bocalBoueux(40, false)}
      <text class="gras" x="75" y="172" text-anchor="middle">l'eau boueuse</text>
      ${ENTONNOIR}
      <text class="gras" x="230" y="32" text-anchor="middle">le filtre à café</text>
      <text class="gras rouge" x="230" y="154" text-anchor="middle" font-size="22">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "De l'eau aussi boueuse : la terre passe avec l'eau" },
        { id: "b", texte: "De l'eau bien plus claire" },
        { id: "c", texte: "Rien : la boue bouche le filtre" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau passe, mais pas la terre : ses morceaux sont plus gros que les trous du papier. Ils restent dans le filtre, et l'eau du verre est bien plus claire.",
        b: "Gagné. L'eau traverse le papier, la terre reste dedans.",
        c: "Le filtre ralentit quand la terre s'entasse, mais l'eau trouve son chemin à travers le papier. Elle tombe goutte à goutte dans le verre, bien plus claire.",
      },
    },
    gestes: [
      {
        bouton: "Laisser reposer le bocal",
        figure: {
          type: "dessin",
          vue: [320, 186],
          alt: "Deux fois le même bocal. Avant : l'eau est trouble partout. Une heure après : la terre forme une couche sombre au fond, l'eau du dessus est plus claire.",
          svg: `${bocalBoueux(40, false)}
      <text class="gras" x="75" y="172" text-anchor="middle">avant</text>
      <path class="t t-accent epais" d="M122 100h24M138 92l9 8-9 8"/>
      ${bocalBoueux(160, true)}
      <text class="gras" x="195" y="172" text-anchor="middle">une heure après</text>
      <text class="doux" x="238" y="145">la terre</text>`,
        },
        texte: "Avant de filtrer, tu laisses le bocal tranquille. Une heure après, les plus gros morceaux de terre sont tombés au fond. L'eau du dessus est déjà plus claire, mais encore trouble.",
      },
      {
        bouton: "Verser dans le filtre",
        figure: {
          type: "dessin",
          vue: [320, 186],
          alt: "L'entonnoir et son filtre. Des morceaux de terre sont restés dans le filtre. Des gouttes tombent dans le verre, où l'eau est claire.",
          svg: `${ENTONNOIR}
      ${grains([[214, 60], [230, 68], [246, 58], [228, 84], [238, 76], [221, 73]], "e", 3.5)}
      <rect class="eau" x="199" y="146" width="62" height="23"/>
      <circle class="eau" cx="230" cy="120" r="3.5"/>
      <circle class="eau" cx="230" cy="134" r="3.5"/>
      <text class="gras" x="176" y="74" text-anchor="end">la terre reste</text>
      <text class="gras" x="186" y="162" text-anchor="end">l'eau passe</text>`,
        },
        texte: "Tu verses doucement l'eau du dessus dans le filtre. Elle traverse le papier et tombe goutte à goutte dans le verre, bien plus claire. La terre, elle, reste dans le filtre.",
      },
      {
        bouton: "Regarder le papier de très près",
        figure: {
          type: "dessin",
          vue: [300, 156],
          alt: "Le papier du filtre vu de très près : une barrière percée de trous. Les gros morceaux de terre restent dessus. Les petits grains d'eau passent par les trous.",
          svg: `<rect class="gris" x="20" y="74" width="38" height="8"/>
      <rect class="gris" x="72" y="74" width="46" height="8"/>
      <rect class="gris" x="132" y="74" width="46" height="8"/>
      <rect class="gris" x="192" y="74" width="46" height="8"/>
      <rect class="gris" x="252" y="74" width="28" height="8"/>
      ${grains([[95, 59], [155, 57], [216, 59]], "e", 13)}
      ${grains([[40, 52], [65, 42], [125, 36], [185, 36], [245, 46], [262, 62], [65, 78], [185, 78], [125, 100], [65, 104], [245, 98], [185, 112], [100, 118], [215, 120]], "eau", 5)}
      <text class="gras" x="150" y="20" text-anchor="middle">les morceaux restent dessus</text>
      <text class="gras" x="150" y="144" text-anchor="middle">l'eau passe par les trous</text>`,
        },
        texte: "Le papier est plein de trous minuscules. L'eau s'y faufile. Les morceaux de terre, plus gros que les trous, restent dessus. Attention : claire ne veut pas dire bonne à boire. Les microbes et ce qui est dissous passent aussi.",
      },
    ],
    aRefaire: "Avec un adulte : un peu de terre dans un verre d'eau, un filtre à café posé dans une passoire, au-dessus d'un bol. Laisse reposer, puis verse doucement. Compare l'eau du bol et celle du départ. Ne la bois pas.",
    defis: [
      {
        type: "cocher",
        consigne: "Lesquels de ces objets font le travail d'un filtre : laisser passer le liquide et garder les morceaux ?",
        elements: [
          { id: "a", texte: "Une passoire à pâtes" },
          { id: "b", texte: "Une cuillère à soupe" },
          { id: "c", texte: "Un sachet de thé" },
          { id: "d", texte: "Un bol" },
          { id: "e", texte: "Une épuisette" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Tous les trois ont des trous : l'eau passe, et les pâtes, les feuilles de thé ou le poisson restent. Seule la taille des trous change.",
        rate: "Cherche les objets qui ont des trous : assez grands pour l'eau, trop petits pour ce qu'on veut garder.",
      },
      {
        type: "ranger",
        consigne: "Tu veux de l'eau claire à partir d'un seau d'eau pleine de sable. Range les gestes dans le bon ordre.",
        elements: [
          { id: "a", texte: "Verser doucement l'eau du dessus dans un filtre" },
          { id: "b", texte: "Recueillir l'eau claire sous le filtre" },
          { id: "c", texte: "Laisser reposer le seau sans le remuer" },
        ],
        ordre: ["c", "a", "b"],
        reussi: "Oui : on laisse d'abord le sable tomber au fond, puis on filtre l'eau du dessus. Le filtre a moins de travail et se bouche moins vite.",
        rate: "Qu'est-ce qui épargne du travail au filtre ? Commence par ce qui ne demande que de la patience.",
      },
      {
        type: "choix",
        consigne: "Tu verses de l'eau salée, bien claire, dans un filtre à café. Le sel y est dissous : on ne le voit pas. L'eau qui coule dans le verre est-elle encore salée ?",
        reponses: [
          { id: "a", texte: "Non : le filtre a retenu le sel" },
          { id: "b", texte: "Oui : le sel dissous passe avec l'eau" },
          { id: "c", texte: "À moitié : le filtre en garde une partie" },
        ],
        bonne: "b",
        relectures: {
          a: "Un filtre n'arrête que les morceaux plus gros que ses trous. Le sel dissous est en grains bien trop petits : ils passent avec l'eau, qui reste salée.",
          b: "Oui. Dissous, le sel est en grains bien trop petits pour être arrêtés par les trous du papier. Il passe avec l'eau. Un filtre ne trie que les morceaux.",
          c: "Le papier ne garde rien du sel : dissous, ses grains sont bien plus petits que les trous. Tout le sel passe avec l'eau.",
        },
      },
    ],
    mots: [
      { mot: "Filtrer", texte: "Séparer un liquide des morceaux solides qu'il transporte. Le liquide traverse les trous du filtre, les morceaux restent." },
      { mot: "Décanter", texte: "Laisser reposer un mélange pour que les morceaux solides tombent au fond." },
      { mot: "Ce qu'un filtre ne trie pas", texte: "Ce qui est dissous, comme le sel ou le sucre, passe à travers le filtre avec l'eau." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri5: {
    accroche: [
      "Tu as une bande de papier découpée dans un filtre à café. À deux doigts du bas, tu fais un gros point avec un feutre noir, de ceux qui partent à l'eau.",
      "Tu trempes le bas de la bande dans un fond d'eau. Le point reste au-dessus de l'eau, qui se met à grimper dans le papier.",
      "Que verra-t-on sur la bande dix minutes plus tard ?",
    ],
    figure: bandeAuVerre(
      [],
      [["le point noir", 128]],
      "Une bande de papier debout dans un verre. Son bas trempe dans un fond d'eau. Un gros point noir est dessiné sur la bande, un peu au-dessus de l'eau.",
      `<circle class="e" cx="180" cy="128" r="7"/><text x="248" y="165">l'eau</text>`,
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Plusieurs couleurs, les unes au-dessus des autres" },
        { id: "b", texte: "Une longue traînée noire" },
        { id: "c", texte: "Le même point noir : l'eau ne change rien" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'eau emporte l'encre vers le haut, et le noir se sépare en plusieurs couleurs.",
        b: "L'eau emporte bien l'encre vers le haut. Mais la traînée n'est pas noire : elle se défait en plusieurs couleurs, étagées sur la bande.",
        c: "Cette encre part à l'eau : en montant, l'eau l'emporte avec elle. Et le point ne reste même pas noir : il se sépare en plusieurs couleurs.",
      },
    },
    gestes: [
      {
        bouton: "Laisser l'eau grimper",
        figure: bandeAuVerre(
          [],
          [["l'eau monte", 104]],
          "La même bande. Le papier est mouillé jusqu'au-dessus du point noir, qui commence à s'étirer vers le haut. Une flèche montre que l'eau monte.",
          `<rect class="eau" x="159" y="100" width="42" height="63" opacity="0.55"/>
      <ellipse class="e" cx="180" cy="121" rx="8" ry="12" opacity="0.8"/>
      <path class="t t-bleu epais" d="M218 140v-42M210 107l8-9 8 9"/>`,
        ),
        texte: "Le papier boit l'eau, qui monte toute seule. Quand elle atteint le point noir, elle emporte l'encre avec elle, vers le haut.",
      },
      {
        bouton: "Attendre dix minutes",
        figure: bandeAuVerre(
          [["jaune", 40], ["rouge", 72], ["bleu", 104]],
          [["du jaune", 40], ["du rouge", 72], ["du bleu", 104]],
          "La même bande, dix minutes après. Le point noir a disparu. Plus haut, trois taches étagées : une bleue, une rouge au-dessus, une jaune tout en haut.",
        ),
        texte: "Le point noir a disparu. Plus haut, des taches de couleur, chacune à sa hauteur : ici du bleu, du rouge et du jaune. L'encre noire était un mélange de plusieurs colorants. D'un feutre à l'autre, les couleurs changent.",
      },
      {
        bouton: "Comprendre pourquoi",
        figure: null,
        texte: "Tous les colorants sont partis du même point, au même moment. Mais chacun grimpe à sa vitesse : celui que l'eau emporte facilement monte loin, celui qui s'accroche au papier reste en arrière. Voilà comment ils se séparent.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux : découpe des bandes dans un filtre à café et essaie plusieurs feutres, un par bande. Le point doit rester au-dessus de l'eau. Un feutre permanent ne donne rien : son encre ne part pas à l'eau.",
    defis: [
      {
        type: "nombre",
        consigne: "Voici la bande d'un feutre vert, dix minutes après. Combien de colorants y avait-il dans son encre ?",
        figure: bandeAuVerre(
          [["jaune", 50], ["bleu", 96]],
          [],
          "Une bande de papier dans un verre. Deux taches de couleur ont grimpé : une jaune en haut, une bleue plus bas.",
        ),
        attendu: 2,
        unite: "colorants",
        reussi: "Oui, deux : un jaune et un bleu. Mélangés dans le feutre, ils donnaient du vert.",
        rate: "Compte les taches de couleur sur la bande : chacune est un colorant.",
        indices: {
          "1": "À l'œil, le feutre n'a qu'une couleur. Mais regarde la bande : combien de taches comptes-tu ?",
          "3": "Le vert n'est plus sur la bande : il s'est séparé. Compte seulement les taches que tu vois.",
        },
      },
      {
        type: "ranger",
        consigne: "Sur cette bande, trois colorants sont partis du même point, au même moment. Range-les du plus lent au plus rapide.",
        figure: bandeAuVerre(
          [["jaune", 40], ["bleu", 84], ["rouge", 118]],
          [["le jaune", 40], ["le bleu", 84], ["le rouge", 118]],
          "Une bande de papier dans un verre. Trois taches : la jaune tout en haut, la bleue au milieu, la rouge tout en bas.",
        ),
        elements: [{ id: "a", texte: "Le jaune" }, { id: "b", texte: "Le rouge" }, { id: "c", texte: "Le bleu" }],
        ordre: ["b", "c", "a"],
        reussi: "Oui. Le rouge a très peu monté : c'est le plus lent. Le jaune est allé le plus haut : c'est le plus rapide.",
        rate: "Ils ont tous grimpé pendant le même temps. Celui qui est allé le moins loin est le plus lent.",
      },
      {
        type: "choix",
        consigne: "Deux feutres noirs, de deux marques. Voici leurs bandes. Les deux encres sont-elles les mêmes ?",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Deux bandes de papier. Bande A : une tache jaune, une rouge, une bleue. Bande B : une tache rouge, à la même hauteur que celle de A, et une verte plus bas.",
          svg: `${bande(70, [["jaune", 40], ["rouge", 76], ["bleu", 112]])}
      ${bande(186, [["rouge", 76], ["vert", 124]])}
      <text class="gras" x="92" y="182" text-anchor="middle">feutre A</text>
      <text class="gras" x="208" y="182" text-anchor="middle">feutre B</text>`,
        },
        reponses: [
          { id: "a", texte: "Oui : noir, c'est noir" },
          { id: "b", texte: "Non : elles n'ont pas les mêmes colorants" },
          { id: "c", texte: "On ne peut pas le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "À l'œil, les deux traits sont du même noir. Mais regarde les bandes : l'une donne du jaune, du rouge et du bleu, l'autre du rouge et du vert. Ce ne sont pas les mêmes mélanges.",
          b: "Oui. L'encre A contient du jaune, du rouge et du bleu. L'encre B, du rouge et du vert. Deux noirs pareils à l'œil, deux mélanges différents.",
          c: "Les bandes le disent : l'une donne du jaune, du rouge et du bleu, l'autre du rouge et du vert. Les deux noirs ne sont pas faits des mêmes colorants.",
        },
      },
    ],
    mots: [
      { mot: "Colorant", texte: "Une matière qui donne sa couleur à une encre. Une encre en mélange souvent plusieurs." },
      { mot: "Chacun à sa vitesse", texte: "L'eau monte dans le papier et emporte les colorants. Chacun grimpe à sa vitesse : c'est ce qui les sépare." },
      { mot: "Chromatographie", texte: "Le nom savant de ce tri. Grâce à lui, on voit que le noir d'un feutre se sépare en plusieurs couleurs." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri6: {
    accroche: [
      "Trois petits verres : du sirop de grenadine, de l'eau, de l'huile.",
      "Tu vas les verser l'un après l'autre dans un grand verre, tout doucement, sans remuer.",
      "Que verra-t-on dans le grand verre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 180],
      alt: "Trois petits verres : du sirop rouge, de l'eau, de l'huile jaune. À droite, un grand verre vide, marqué d'un point d'interrogation.",
      svg: `<rect class="c" x="16" y="62" width="46" height="62" rx="4"/><rect class="rouge" x="19" y="84" width="40" height="37"/>
      <rect class="c" x="76" y="62" width="46" height="62" rx="4"/><rect class="eau" x="79" y="84" width="40" height="37"/>
      <rect class="c" x="136" y="62" width="46" height="62" rx="4"/><rect class="jaune" x="139" y="84" width="40" height="37"/>
      <text x="39" y="144" text-anchor="middle">le sirop</text>
      <text x="99" y="144" text-anchor="middle">l'eau</text>
      <text x="159" y="144" text-anchor="middle">l'huile</text>
      <path class="c" d="M222 26v126h72v-126"/>
      <text class="gras rouge" x="258" y="102" text-anchor="middle" font-size="26">?</text>
      <text class="gras" x="258" y="170" text-anchor="middle">le grand verre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un seul liquide rose : tout se mélange" },
        { id: "b", texte: "L'huile au fond : elle est plus épaisse que l'eau" },
        { id: "c", texte: "Trois étages : le sirop, l'eau, puis l'huile en haut" },
      ],
      bonne: "c",
      relectures: {
        a: "Si tu remuais, le sirop et l'eau se mélangeraient. Mais versés tout doucement, les liquides restent chacun à son étage : le sirop au fond, l'eau au milieu, l'huile en haut.",
        b: "L'huile coule lentement, alors on la croit lourde. Pourtant, à volume égal, elle pèse moins que l'eau : elle reste au-dessus. C'est le sirop qui va au fond.",
        c: "Gagné. Le sirop reste au fond, l'eau se pose dessus, et l'huile flotte tout en haut.",
      },
    },
    gestes: [
      {
        bouton: "Verser le sirop, puis l'eau",
        figure: grandVerre(["sirop", "eau"], "Le grand verre, avec deux étages : le sirop rouge au fond, l'eau posée dessus."),
        texte: "Le sirop d'abord. Puis l'eau, que tu fais couler tout doucement sur le dos d'une cuillère. Elle ne descend pas dans le sirop : elle se pose dessus. Deux étages.",
      },
      {
        bouton: "Verser l'huile",
        figure: grandVerre(["sirop", "eau", "huile"], "Le grand verre, avec trois étages : le sirop rouge au fond, l'eau au milieu, l'huile jaune tout en haut."),
        texte: "L'huile ne descend pas non plus : elle s'étale au-dessus de l'eau. Trois étages, et tu n'as rien rangé toi-même.",
      },
      {
        bouton: "Peser la même quantité de chacun",
        figure: {
          type: "barres",
          barres: [{ nom: "Le sirop", valeur: 130, classe: "rouge" }, { nom: "L'eau", valeur: 100, classe: "eau" }, { nom: "L'huile", valeur: 92, classe: "jaune" }],
          unite: "g",
          alt: "Trois barres : ce que pèsent 100 millilitres de chaque liquide. Le sirop : 130 grammes. L'eau : 100 grammes. L'huile : 92 grammes.",
        },
        texte: "Tu pèses 100 mL de chaque liquide, dans le même petit verre. Le sirop : environ 130 g. L'eau : 100 g. L'huile : environ 92 g. Dans le grand verre, ils se sont rangés dans cet ordre : le plus lourd au fond.",
      },
    ],
    aRefaire: "Avec un adulte, et seulement avec des liquides de la cuisine qui se mangent : un fond de sirop dans un verre, puis de l'eau versée tout doucement sur le dos d'une cuillère, puis un peu d'huile. Regarde de côté. Ne le bois pas.",
    defis: [
      {
        type: "choix",
        consigne: "On a pesé 100 mL de trois liquides qui ne se mélangent pas. Versés doucement dans un même verre, lequel se place tout en haut ?",
        figure: {
          type: "tableau",
          entetes: ["Liquide", "100 mL pèsent"],
          lignes: [["A", "115 g"], ["B", "88 g"], ["C", "100 g"]],
          alt: "Un tableau : 100 millilitres du liquide A pèsent 115 grammes, du liquide B 88 grammes, du liquide C 100 grammes.",
        },
        reponses: [{ id: "a", texte: "Le liquide A" }, { id: "b", texte: "Le liquide B" }, { id: "c", texte: "Le liquide C" }],
        bonne: "b",
        relectures: {
          a: "A est le plus lourd des trois, à volume égal : il va au fond. Tout en haut, on trouve le plus léger.",
          b: "Oui. À volume égal, B est le plus léger : il se place au-dessus des deux autres.",
          c: "C pèse moins que A, mais plus que B : il se place au milieu. Tout en haut, on trouve le plus léger.",
        },
      },
      {
        type: "ranger",
        consigne: "Voici à peu près ce que pèsent 100 mL de quatre liquides. Range-les du fond du verre jusqu'en haut.",
        elements: [
          { id: "a", texte: "L'huile : 92 g" },
          { id: "b", texte: "Le miel : 140 g" },
          { id: "c", texte: "L'eau : 100 g" },
          { id: "d", texte: "Le sirop : 130 g" },
        ],
        ordre: ["b", "d", "c", "a"],
        reussi: "Oui : le miel, le sirop, l'eau, puis l'huile. Du plus lourd au plus léger, à volume égal.",
        rate: "Le plus lourd pour 100 mL va au fond, le plus léger tout en haut. Compare les quatre nombres.",
      },
      {
        type: "choix",
        consigne: "Imagine un seau avec un seul verre d'eau au fond. On y verse une bouteille entière d'huile : il y a maintenant bien plus d'huile que d'eau. Qui est au fond du seau ?",
        reponses: [
          { id: "a", texte: "L'eau, comme dans le grand verre" },
          { id: "b", texte: "L'huile : il y en a beaucoup plus" },
          { id: "c", texte: "Les deux, mélangées" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Ce n'est pas la quantité versée qui compte. À volume égal, l'eau pèse plus que l'huile : même un tout petit peu d'eau reste sous beaucoup d'huile.",
          b: "Toute cette huile pèse plus lourd que le verre d'eau, c'est vrai. Mais ce qui compte, c'est le poids à volume égal : 100 mL d'huile pèsent moins que 100 mL d'eau. L'huile reste au-dessus.",
          c: "L'eau et l'huile ne se mélangent pas. Et c'est toujours le liquide le plus lourd à volume égal qui se retrouve au fond.",
        },
      },
    ],
    mots: [
      { mot: "Dense", texte: "Un liquide est plus dense qu'un autre s'il pèse plus lourd à volume égal. Le sirop est plus dense que l'eau, et l'eau plus dense que l'huile." },
      { mot: "Le verre à étages", texte: "Versés doucement, les liquides se rangent tout seuls : le plus dense va au fond, le moins dense reste en haut." },
      { mot: "À volume égal", texte: "Pour comparer deux liquides, on en pèse la même quantité, par exemple 100 mL. La quantité versée dans le verre ne change pas l'étage." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : la paillasse
  // =====================================================================================
  tri7: {
    accroche: [
      "De l'eau salée dans un ballon de verre. Aucun filtre n'arrête le sel : il est dissous, mêlé à l'eau grain à grain.",
      "Reste une idée : la faire bouillir, et refroidir la vapeur pour la rattraper en gouttes.",
      "La vapeur emporte-t-elle le sel avec elle ?",
    ],
    figure: paillasse({ matiere: { mode: "distillation" }, curseur: BOUTON_DE_PLAQUE, alt: "Un ballon d'eau salée sur une plaque chauffante, un thermomètre ; la vapeur file dans un tube refroidi vers un verre. En bas, le bouton de la plaque." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : la vapeur est salée" },
        { id: "b", texte: "Non : le sel reste au fond" },
        { id: "c", texte: "Un peu : la moitié du sel part" },
      ],
      bonne: "b",
      relectures: {
        a: "La vapeur ne garde que l'eau : le sel ne s'évapore pas, il reste au fond du ballon. Chauffe pour voir ce qui coule dans le verre.",
        b: "Gagné. Seule l'eau s'évapore ; le sel reste au fond, et ce qui coule dans le verre est de l'eau douce. Chauffe pour le voir.",
        c: "Pas même un peu : le sel ne s'évapore pas du tout. Tout le sel reste au fond, et l'eau du verre est douce. Chauffe pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Chauffer l'eau salée",
        figure: paillasse({ matiere: { mode: "distillation" }, curseur: BOUTON_DE_PLAQUE, alt: "La même paillasse. Quand la plaque chauffe fort, l'eau bout à 100 °C et des gouttes tombent dans le verre." }),
        texte: "Tourne le bouton : la température monte jusqu'à 100 °C et s'y arrête tant qu'il reste de l'eau. La vapeur file dans le réfrigérant, un tube refroidi, et retombe en gouttes dans le verre : de l'eau sans sel. Le sel, lui, ne s'évapore pas : il reste au fond du ballon.",
      },
      {
        bouton: "Distiller du vin",
        figure: paillasse({ matiere: { mode: "distillation" }, curseur: BOUTON_DE_PLAQUE, reglages: [MELANGES], alt: "La paillasse, avec un réglage : de l'eau salée ou du vin. Avec du vin, le thermomètre s'arrête d'abord à 78 °C." }),
        texte: "Avec du vin, le thermomètre s'arrête d'abord à 78 °C : c'est l'alcool qui bout, et ce qui coule dans le verre est presque de l'alcool pur. Quand il n'y en a plus, la température repart jusqu'au palier de l'eau. Chaque liquide pur bout à sa température : c'est la distillation.",
      },
    ],
    aRefaire: "Avec un adulte : fais bouillir un fond d'eau très salée dans une casserole, et tiens au-dessus un couvercle froid, penché, pour que les gouttes coulent dans un bol. Laisse-les refroidir et goûte-les : sont-elles salées ? Et ce qui reste dans la casserole ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec du vin, recueille au moins 10 mL d'un liquide qui contient plus de 85 % d'alcool.",
        figure: paillasse({
          matiere: { mode: "distillation" }, curseur: BOUTON_DE_PLAQUE, reglages: [MELANGES],
          objectif: { corps: "b", mode: "passer", reglages: { melange: 1 }, mesure: [{ cle: "recueilli", min: 10 }, { cle: "degre", min: 85 }] },
          alt: "La paillasse de distillation et son réglage de mélange.",
        }),
        reussi: "Oui : à 78 °C, l'alcool bout bien avant l'eau ; ce qui coule en premier est presque de l'alcool pur. C'est ainsi qu'on fabrique les alcools forts, et qu'on raffine le pétrole.",
        rate: "Choisis le vin, puis chauffe assez pour dépasser 78 °C, et laisse couler le temps qu'il faut.",
      },
      {
        type: "nombre",
        consigne: "L'eau de mer contient environ 35 g de sel par litre. On en distille 2 litres jusqu'à la dernière goutte. Combien de grammes de sel restent au fond ?",
        attendu: 70,
        unite: "g",
        reussi: "Oui : 2 × 35 = 70 g. Tout le sel reste au fond, et les deux litres d'eau sont passés dans le verre, douce. C'est ainsi qu'on dessale l'eau de mer.",
        rate: "Le sel ne part pas avec la vapeur : tout celui des deux litres reste au fond. Combien y en a-t-il dans deux litres ?",
        indices: {
          "35": "C'est le sel d'un seul litre. On en a distillé deux.",
          "0": "Le sel ne s'évapore pas : il reste au fond du ballon, tout entier.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. De l'eau bout déjà dans une casserole. On met le feu deux fois plus fort. Sa température…",
        reponses: [
          { id: "a", texte: "monte vers 200 °C" },
          { id: "b", texte: "reste à 100 °C : elle bout plus vite" },
          { id: "c", texte: "monte un peu, vers 110 °C" },
        ],
        bonne: "b",
        relectures: {
          a: "Tant qu'il reste de l'eau, elle ne dépasse pas 100 °C : la chaleur en plus sert à la faire bouillir plus vite, pas à la chauffer davantage.",
          b: "Oui. C'est un palier : toute la chaleur sert à transformer l'eau en vapeur. Plus de feu, plus de vapeur, mais toujours 100 °C.",
          c: "Même pas : l'eau qui bout reste à 100 °C, au niveau de la mer. La chaleur en plus fait plus de vapeur, c'est tout.",
        },
      },
    ],
    mots: [
      { mot: "La distillation", texte: "On chauffe un mélange : ce qui bout en premier part en vapeur, un tube froid la condense, on le recueille pur. Ce qui ne bout pas, comme le sel, reste au fond." },
      { mot: "Le palier", texte: "Un liquide pur bout à sa température, et n'en bouge plus tant qu'il en reste : l'eau à 100 °C, l'alcool à 78 °C." },
      { mot: "L'eau de mer douce", texte: "Distillée, l'eau de mer devient douce : c'est ainsi que les bateaux et certains pays sans rivière font leur eau à boire." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri8: {
    accroche: [
      "Une cuillère de sel dans un verre de 100 mL d'eau froide : elle disparaît. Une deuxième, une troisième…",
      "Tu remues, et le sel se cache à chaque fois dans l'eau.",
      "Peut-on continuer comme ça sans fin ?",
    ],
    figure: paillasse({ matiere: { mode: "saturation" }, curseur: { ...CUILLERE, nom: "le sel" }, alt: "Un bécher de 100 mL d'eau, une cuillère au-dessus. En bas, une glissière : les grammes de sel versés, de 0 à 60." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : l'eau fait toujours de la place" },
        { id: "b", texte: "Non : un jour, le sel reste au fond" },
        { id: "c", texte: "Non : l'eau finit par déborder" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau ne fait pas de la place sans limite : au-delà d'une certaine masse, le sel reste au fond, même en remuant. Verse pour trouver où.",
        b: "Gagné. Au-delà d'une certaine masse, le sel ne se dissout plus et tombe au fond. Verse pour trouver cette limite.",
        c: "Le sel dissous ne prend presque pas de place : l'eau ne déborde pas. Mais à un moment, il ne se dissout plus, et reste au fond. Verse pour voir.",
      },
    },
    gestes: [
      {
        bouton: "Verser le sel",
        figure: paillasse({ matiere: { mode: "saturation" }, curseur: { ...CUILLERE, nom: "le sel" }, alt: "Le bécher. Jusqu'à 36 grammes, tout disparaît ; au-delà, un tas blanc grandit au fond." }),
        texte: "Verse le sel deux grammes par deux grammes : jusqu'à 36 g, tout se dissout. Au-delà, le reste tombe au fond et y reste, même en remuant : la solution est saturée. Cette limite s'appelle la solubilité : 36 g de sel pour 100 mL d'eau, 360 g par litre.",
      },
      {
        bouton: "Essayer le sucre",
        figure: paillasse({ matiere: { mode: "saturation" }, curseur: CUILLERE, reglages: [SOLUTES], alt: "Le bécher, avec un réglage : du sel ou du sucre. Avec le sucre, 60 grammes disparaissent sans laisser de trace." }),
        texte: "Le sucre se dissout bien mieux : 60 g disparaissent sans peine, et il en faudrait 200 pour saturer 100 mL d'eau froide. Chaque solide a sa solubilité, et elle ne dit rien de la taille de ses grains.",
      },
      {
        bouton: "Chauffer l'eau",
        figure: paillasse({ matiere: { mode: "saturation" }, curseur: CUILLERE, reglages: [SOLUTES, EAUX], alt: "Le bécher, avec deux réglages : le sel ou le sucre, l'eau froide ou bouillante." }),
        texte: "Dans l'eau bouillante, le sucre se dissout plus de deux fois mieux : 480 g pour 100 mL. Le sel, presque pas : 39 g au lieu de 36. Presque tout se dissout mieux à chaud, mais pas pareil. Pour un gaz, c'est l'inverse : un soda froid garde mieux ses bulles.",
      },
    ],
    aRefaire: "Dans un verre de 100 mL d'eau froide, verse du sel cuillère à café par cuillère à café (environ 6 g chacune), en remuant bien à chaque fois. À la combien de cuillères le sel commence-t-il à rester au fond ?",
    defis: [
      {
        type: "atelier",
        consigne: "Prépare une eau salée saturée, avec le moins de sel possible au fond : un ou deux grammes, pas plus. Lâche la cuillère au bon endroit.",
        figure: paillasse({
          matiere: { mode: "saturation" }, curseur: CUILLERE, reglages: [SOLUTES, EAUX],
          objectif: { corps: "c", mode: "arreter", reglages: { solute: 1 }, mesure: { cle: "depot", min: 1, max: 2 } },
          alt: "Le bécher, la cuillère, et les réglages du soluté et de l'eau.",
        }),
        reussi: "Oui : un ou deux grammes au fond, c'est le signe que l'eau ne peut plus en prendre. Juste au-dessus de 36 g dans l'eau froide, de 39 g dans l'eau bouillante.",
        rate: "Garde le sel, et verse un tout petit peu plus que ce que l'eau peut dissoudre : 36 g dans l'eau froide.",
      },
      {
        type: "nombre",
        consigne: "Un litre d'eau froide dissout au plus 360 g de sel. Combien de grammes en dissout un demi-litre ?",
        attendu: 180,
        unite: "g",
        reussi: "Oui : deux fois moins d'eau, deux fois moins de sel, 180 g. La solubilité se donne pour un volume d'eau, et suit ce volume.",
        rate: "Un demi-litre, c'est la moitié d'un litre. Il dissout la moitié du sel.",
        indices: {
          "720": "Tu as multiplié par deux. Un demi-litre, c'est deux fois moins d'eau : deux fois moins de sel.",
          "360": "C'est pour un litre entier. Un demi-litre en dissout la moitié.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un verre d'eau salée saturée, avec du sel au fond. Tu y ajoutes un grand verre d'eau pure, et tu remues. Le sel du fond…",
        reponses: [
          { id: "a", texte: "reste au fond : c'est saturé pour toujours" },
          { id: "b", texte: "se dissout, au moins en partie" },
          { id: "c", texte: "grossit : l'eau en apporte" },
        ],
        bonne: "b",
        relectures: {
          a: "Saturé, c'est pour cette quantité d'eau. Avec plus d'eau, il y a de la place pour plus de sel : celui du fond se dissout.",
          b: "Oui. La limite dépend de la quantité d'eau : avec plus d'eau, la solution peut prendre plus de sel, et celui du fond se dissout.",
          c: "L'eau pure n'apporte pas de sel. Au contraire, elle offre de la place : le sel du fond se dissout.",
        },
      },
    ],
    mots: [
      { mot: "La solubilité", texte: "La masse qu'un liquide peut dissoudre au plus : 36 g de sel, 200 g de sucre, pour 100 mL d'eau froide. Elle dépend du solide et de la température." },
      { mot: "Saturée", texte: "Une solution qui ne peut plus rien dissoudre : ce qu'on ajoute reste au fond. La mer Morte est presque saturée en sel." },
      { mot: "Le chaud et le froid", texte: "Presque tous les solides se dissolvent mieux à chaud, le sucre beaucoup, le sel à peine. Les gaz, eux, restent mieux dans un liquide froid." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri9: {
    accroche: [
      "Deux verres de sirop : un petit, bien foncé, et un grand, tout pâle.",
      "Le grand contient peut-être plus de sucre ; le petit est sûrement plus sucré au goût.",
      "Quel nombre dit la force d'un sirop ?",
    ],
    figure: paillasse({ matiere: { mode: "concentration" }, curseur: { ...CUILLERE, nom: "le sucre" }, alt: "Un bécher d'un demi-litre d'eau, des morceaux de sucre à côté. En bas, une glissière : les grammes de sucre, de 0 à 100." }),
    pari: {
      reponses: [
        { id: "a", texte: "La masse de sucre dans le verre" },
        { id: "b", texte: "La masse de sucre dans chaque litre" },
        { id: "c", texte: "La taille du verre" },
      ],
      bonne: "b",
      relectures: {
        a: "Un grand verre pâle peut contenir plus de sucre qu'un petit verre foncé. Ce qui dit la force, c'est le sucre rapporté au volume : par litre.",
        b: "Gagné : les grammes de sucre par litre. C'est la concentration en masse. Sucre l'eau pour la calculer.",
        c: "La taille du verre ne dit rien du goût : un grand verre de sirop pur est très sucré. Ce qui compte, c'est le sucre par litre.",
      },
    },
    gestes: [
      {
        bouton: "Sucrer l'eau",
        figure: paillasse({ matiere: { mode: "concentration" }, curseur: { ...CUILLERE, nom: "le sucre" }, alt: "Le bécher. Plus il y a de sucre, plus l'eau se colore." }),
        texte: "Ajoute du sucre dans 0,5 L d'eau : 20 g, c'est 40 g/L. La concentration en masse, c'est la masse dissoute divisée par le volume de la solution : C = m ÷ V, en grammes par litre. Un soda en contient environ 100 g/L.",
      },
      {
        bouton: "Changer le volume",
        figure: paillasse({ matiere: { mode: "concentration" }, curseur: { ...CUILLERE, nom: "le sucre" }, reglages: [VOLUMES], alt: "Le bécher, avec un réglage : 0,25 L, 0,5 L ou 1 L d'eau." }),
        texte: "Les mêmes 25 g de sucre dans 0,25 L : 100 g/L ; dans 1 L : 25 g/L. Plus d'eau pour la même masse, la concentration baisse : c'est diluer. Deux verres du même sirop ont la même concentration, pas la même quantité de sucre.",
      },
    ],
    aRefaire: "Dissous un morceau de sucre (environ 5 g) dans un verre de 0,25 L d'eau, et deux morceaux dans un bol de 0,5 L. Goûte les deux : lequel est le plus sucré ? Calcule leurs deux concentrations pour vérifier.",
    defis: [
      {
        type: "atelier",
        consigne: "Prépare 0,25 L d'eau sucrée aussi sucrée qu'un soda : 100 g/L. Lâche la cuillère au bon endroit.",
        figure: paillasse({
          matiere: { mode: "concentration" }, curseur: { ...CUILLERE, nom: "le sucre" }, reglages: [VOLUMES],
          objectif: { corps: "c", mode: "arreter", reglages: { volume: 0.25 }, mesure: { cle: "concentration", min: 99, max: 101 } },
          alt: "Le bécher, la glissière du sucre et le réglage du volume.",
        }),
        reussi: "Oui : 25 g dans 0,25 L, c'est 25 ÷ 0,25 = 100 g/L. Un quart de litre de soda contient donc cinq morceaux de sucre.",
        rate: "Choisis 0,25 L. Pour 100 g par litre, il faut le quart de 100 g dans un quart de litre.",
      },
      {
        type: "nombre",
        consigne: "On dissout 20 g de sucre dans 0,5 L d'eau. Quelle est la concentration, en grammes par litre ?",
        attendu: 40,
        unite: "g/L",
        reussi: "Oui : 20 ÷ 0,5 = 40 g/L. Dans un litre entier de la même eau sucrée, il y aurait 40 g de sucre.",
        rate: "La concentration, c'est la masse divisée par le volume : 20 g divisés par 0,5 L.",
        indices: {
          "10": "Tu as multiplié 20 par 0,5. La concentration, c'est la masse divisée par le volume : 20 ÷ 0,5.",
          "20": "C'est la masse de sucre, pour un demi-litre. Pour un litre entier, il y en aurait deux fois plus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On verse la moitié d'un verre de sirop à 200 g/L dans un autre verre vide. La concentration dans ce deuxième verre…",
        reponses: [
          { id: "a", texte: "est de 100 g/L : on n'en a versé que la moitié" },
          { id: "b", texte: "est toujours de 200 g/L" },
          { id: "c", texte: "dépend de la taille du verre" },
        ],
        bonne: "b",
        relectures: {
          a: "Il y a deux fois moins de sucre, mais aussi deux fois moins de liquide : le rapport ne change pas. Toujours 200 g/L.",
          b: "Oui. Moitié moins de sucre dans moitié moins de liquide : la concentration ne bouge pas. Seule l'eau ajoutée la ferait baisser.",
          c: "Le verre ne change rien au sirop qu'on y verse : même sucre par litre, 200 g/L. Seule l'eau ajoutée dilue.",
        },
      },
    ],
    mots: [
      { mot: "La concentration en masse", texte: "La masse de ce qui est dissous divisée par le volume de la solution : C = m ÷ V, en grammes par litre." },
      { mot: "Diluer", texte: "Ajouter de l'eau : la masse dissoute ne change pas, le volume grandit, la concentration baisse." },
      { mot: "Même sirop, même concentration", texte: "Une goutte ou un seau du même sirop ont la même concentration : c'est la quantité de sucre qui change, pas sa force." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri10: {
    accroche: [
      "Sur la balance, un flacon de vinaigre ; fixé au goulot, un ballon de baudruche plein de poudre de bicarbonate.",
      "Tu fais tomber la poudre : ça mousse, ça pétille, et le ballon se gonfle.",
      "Que marque la balance à la fin ?",
    ],
    figure: paillasse({ matiere: { mode: "masse" }, curseur: { ...CUILLERE, nom: "le bicarbonate" }, alt: "Une balance de cuisine, un flacon de vinaigre dessus, un ballon au goulot. En bas, une glissière : les grammes de bicarbonate versés, de 0 à 5." }),
    pari: {
      reponses: [
        { id: "a", texte: "Moins : la poudre a disparu" },
        { id: "b", texte: "Pareil : rien ne s'est perdu" },
        { id: "c", texte: "Plus : il y a du gaz en plus" },
      ],
      bonne: "b",
      relectures: {
        a: "La poudre n'a pas disparu : elle s'est transformée, en partie en gaz, et ce gaz est dans le ballon. La balance ne bouge pas.",
        b: "Gagné : 265 g avant, 265 g après. La poudre s'est transformée, mais tous ses atomes sont encore là, dans le flacon et le ballon.",
        c: "Le gaz n'arrive pas de nulle part : il est fait des atomes de la poudre et du vinaigre. Rien en plus, rien en moins.",
      },
    },
    gestes: [
      {
        bouton: "Verser la poudre",
        figure: paillasse({ matiere: { mode: "masse" }, curseur: { ...CUILLERE, nom: "le bicarbonate" }, alt: "La balance. Quand la poudre tombe, la mousse monte et le ballon gonfle ; l'écran de la balance ne change pas." }),
        texte: "Traîne le bicarbonate : il réagit avec le vinaigre, un gaz se forme et gonfle le ballon ; 5 g de poudre en donnent 2,6 g. La balance, elle, reste à 265 g. Rien ne s'est créé, rien ne s'est perdu : les atomes ont seulement changé de partenaires.",
      },
      {
        bouton: "Enlever le ballon",
        figure: paillasse({ matiere: { mode: "masse" }, curseur: { ...CUILLERE, nom: "le bicarbonate" }, reglages: [GOULOTS], alt: "La balance, avec un réglage : un ballon au goulot, ou rien. Sans ballon, le gaz s'échappe et l'écran baisse." }),
        texte: "Sans ballon, le gaz s'échappe dans la pièce et la balance baisse de 2,6 g : on croirait que de la matière a disparu. Elle est seulement partie dans l'air. Lavoisier pesait tout, bocaux fermés, et l'a écrit en 1789 : rien ne se perd, rien ne se crée.",
      },
    ],
    aRefaire: "Dans une bouteille, un fond de vinaigre ; dans un ballon de baudruche, deux cuillères de bicarbonate. Fixe le ballon au goulot, pose le tout sur la balance de cuisine, note la masse, puis redresse le ballon. Note la masse quand plus rien ne pétille.",
    defis: [
      {
        type: "atelier",
        consigne: "Fais réagir tout le bicarbonate, sans que la balance perde le moindre gramme.",
        figure: paillasse({
          matiere: { mode: "masse" }, curseur: { ...CUILLERE, nom: "le bicarbonate" }, reglages: [GOULOTS],
          objectif: { corps: "c", mode: "passer", reglages: { ballon: 1 }, mesure: [{ cle: "gaz", min: 2.5 }, { cle: "balance", min: 264.95 }] },
          alt: "La balance, le flacon, la glissière du bicarbonate et le réglage du goulot.",
        }),
        reussi: "Oui : le ballon garde le gaz, et la balance reste à 265 g. C'est l'expérience de Lavoisier : dans un récipient fermé, la masse ne change pas.",
        rate: "Verse tout le bicarbonate, mais garde d'abord le gaz prisonnier : il faut le ballon au goulot.",
      },
      {
        type: "nombre",
        consigne: "On brûle 12 g de charbon, du carbone pur, avec 32 g de dioxygène. Il ne reste que du dioxyde de carbone. Combien en grammes ?",
        attendu: 44,
        unite: "g",
        reussi: "Oui : 12 + 32 = 44 g. Tout ce qui entre dans la transformation en ressort, sous une autre forme. Le charbon semblait disparaître : il est dans le gaz.",
        rate: "Rien ne se perd, rien ne se crée : la masse du gaz qui sort égale la masse de tout ce qui est entré.",
        indices: {
          "12": "Le carbone n'est pas seul : il s'est combiné au dioxygène. Additionne tout ce qui entre.",
          "20": "Tu as soustrait. Rien ne se perd : tout ce qui entre se retrouve à la sortie, 12 + 32.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une bougie posée sur une balance brûle pendant une heure. La balance baisse de plusieurs grammes. Que s'est-il passé ?",
        reponses: [
          { id: "a", texte: "La flamme a détruit de la cire" },
          { id: "b", texte: "La cire est devenue des gaz, partis dans l'air" },
          { id: "c", texte: "La bougie pèse moins quand elle est chaude" },
        ],
        bonne: "b",
        relectures: {
          a: "Rien ne se détruit : la cire s'est combinée au dioxygène de l'air, et elle est partie en dioxyde de carbone et en vapeur d'eau. Sous une cloche fermée, la balance ne bougerait pas.",
          b: "Oui : de la vapeur d'eau et du dioxyde de carbone, invisibles. En comptant le dioxygène consommé et les gaz produits, le compte y est. Sous un bocal fermé, la balance ne bougerait pas.",
          c: "La chaleur ne change pas la masse. La cire est partie dans l'air, transformée en gaz invisibles avec le dioxygène qu'elle a pris.",
        },
      },
    ],
    mots: [
      { mot: "La conservation de la masse", texte: "Dans une transformation chimique, les atomes changent de partenaires, mais aucun n'apparaît ni ne disparaît : la masse totale ne change pas." },
      { mot: "Lavoisier", texte: "Percepteur d'impôts avant d'être chimiste, il pesait tout, avant et après. En 1789, il écrit la règle : rien ne se perd, rien ne se crée, tout se transforme." },
      { mot: "La loi de Gamp", texte: "Chez Harry Potter aussi, la magie s'y plie : elle ne peut pas faire apparaître de la nourriture à partir de rien. Lavoisier aurait approuvé." },
    ],
  },

  // -------------------------------------------------------------------------------------
  tri11: {
    accroche: [
      "L'air a l'air d'une seule chose : invisible, sans odeur, partout pareil.",
      "Dans un tube retourné sur une cuve d'eau, on a coincé un peu de laine de fer mouillée, et on attend.",
      "Que va-t-il arriver à l'air du tube ?",
    ],
    figure: paillasse({ matiere: { mode: "air" }, curseur: { ...CUILLERE, nom: "les jours" }, alt: "Un tube retourné sur une cuve d'eau, de la laine de fer en haut, des molécules d'air dedans : bleues, rouges, une grise. En bas, une glissière : les jours, de 0 à 7." }),
    pari: {
      reponses: [
        { id: "a", texte: "Rien : l'air reste de l'air" },
        { id: "b", texte: "L'eau monte : la laine prend une partie de l'air" },
        { id: "c", texte: "L'air chasse l'eau hors du tube" },
      ],
      bonne: "b",
      relectures: {
        a: "Quelque chose se passe : la laine de fer rouille, et en rouillant elle prend un des gaz de l'air. L'eau monte prendre sa place. Laisse passer les jours.",
        b: "Gagné. En rouillant, la laine de fer prend un des gaz de l'air, et l'eau monte prendre sa place. Mais elle s'arrête bien avant le haut : laisse passer les jours.",
        c: "L'air ne pousse pas plus fort qu'avant. Au contraire, la laine de fer en prend une partie en rouillant, et l'eau monte. Laisse passer les jours.",
      },
    },
    gestes: [
      {
        bouton: "Laisser passer les jours",
        figure: paillasse({ matiere: { mode: "air" }, curseur: { ...CUILLERE, nom: "les jours" }, alt: "Le tube. Jour après jour, la laine de fer rougit, les molécules rouges disparaissent, l'eau monte jusqu'au trait d'un cinquième." }),
        texte: "Traîne les jours : la laine de fer rouille, et l'eau monte dans le tube. Au bout de quatre ou cinq jours, elle s'arrête au cinquième. La rouille a pris un seul gaz de l'air, le dioxygène ; les quatre cinquièmes restants ne bougent plus.",
      },
      {
        bouton: "Sans laine de fer",
        figure: paillasse({ matiere: { mode: "air" }, curseur: { ...CUILLERE, nom: "les jours" }, reglages: [DEDANS], alt: "Le tube, avec un réglage : de la laine de fer, ou rien. Sans laine de fer, l'eau ne monte pas." }),
        texte: "Sans laine de fer, l'eau ne monte pas : c'est bien la rouille qui prend le dioxygène. L'air est un mélange : environ 78 % de diazote, 21 % de dioxygène, 1 % d'argon, un peu de dioxyde de carbone et de vapeur d'eau. Seul le dioxygène sert à respirer et à brûler.",
      },
    ],
    aRefaire: "Coince un peu de laine de fer mouillée, sans savon, au fond d'un verre étroit ; retourne-le dans un bol d'eau et marque le niveau de l'eau dans le verre. Regarde-le chaque jour pendant une semaine : de combien est-il monté ?",
    defis: [
      {
        type: "atelier",
        consigne: "Fais monter l'eau d'un cinquième du tube, et lâche la glissière.",
        figure: paillasse({
          matiere: { mode: "air" }, curseur: { ...CUILLERE, nom: "les jours" }, reglages: [DEDANS],
          objectif: { corps: "c", mode: "arreter", reglages: { dedans: 1 }, mesure: { cle: "montee", min: 20 } },
          alt: "Le tube retourné, la glissière des jours et le réglage de ce qu'il y a dedans.",
        }),
        reussi: "Oui : en quatre jours, la laine de fer a pris presque tout le dioxygène, un cinquième de l'air, et l'eau a pris sa place. Le reste, surtout du diazote, ne réagit pas.",
        rate: "Il faut de la laine de fer dans le tube, et laisser passer assez de jours pour qu'elle rouille.",
      },
      {
        type: "nombre",
        consigne: "Une chambre contient 50 m³ d'air. Combien de mètres cubes de dioxygène, s'il fait 21 % de l'air ?",
        attendu: 10.5,
        tolerance: 0.05,
        unite: "m³",
        reussi: "Oui : 21 centièmes de 50, c'est 0,21 × 50 = 10,5 m³. Le reste, presque 40 m³, est surtout du diazote.",
        rate: "21 %, c'est 21 centièmes. Prends 21 centièmes de 50.",
        indices: {
          "21": "21, c'est le pourcentage. Pour 50 m³, prends 21 centièmes de 50.",
          "39": "C'est le diazote, ou presque : 78 % de 50 font 39. Le dioxygène n'en fait que 21 %.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans une chambre fermée toute une nuit, à deux, qu'est-ce qui devient gênant en premier ?",
        reponses: [
          { id: "a", texte: "Le manque de dioxygène" },
          { id: "b", texte: "Le dioxyde de carbone qu'on expire" },
          { id: "c", texte: "Le diazote, qui prend toute la place" },
        ],
        bonne: "b",
        relectures: {
          a: "Il y a tant de dioxygène dans une chambre qu'on n'en manque pas en une nuit. C'est le dioxyde de carbone qu'on expire qui s'accumule et donne mal à la tête bien avant.",
          b: "Oui. Le dioxygène baisse à peine ; le dioxyde de carbone, presque absent de l'air, monte vite et alourdit la tête. D'où l'air frais du matin, fenêtre ouverte.",
          c: "Le diazote ne bouge pas : on ne le respire que pour le rejeter. C'est le dioxyde de carbone expiré qui s'accumule et gêne en premier.",
        },
      },
    ],
    mots: [
      { mot: "L'air, un mélange", texte: "Environ 78 % de diazote, 21 % de dioxygène, 1 % d'argon, un peu de dioxyde de carbone et de vapeur d'eau." },
      { mot: "Le dioxygène", texte: "Le seul gaz de l'air qui sert à respirer et à brûler. La rouille le prend aussi, lentement : c'est une combustion sans flamme." },
      { mot: "Apollo 13", texte: "Dans Apollo 13, l'oxygène ne manquait pas : c'est le CO₂ des trois astronautes qui montait. Ils ont réparé le filtre avec du carton et du ruban adhésif." },
    ],
  },
  // -------------------------------------------------------------------------------------
  tri12: {
    accroche: [
      "Au laboratoire du collège, tu souffles avec une paille dans un tube d'eau de chaux, un liquide limpide comme de l'eau.",
      "Ton voisin y fait passer autant d'air de la salle avec une poire. Ton tube devient laiteux, le sien reste presque limpide.",
      "Qu'a donc ton souffle de plus que l'air de la salle ?",
    ],
    figure: deuxTubes(false, "Deux tubes d'eau de chaux limpide. Dans le premier, une paille : tu y souffles. Dans le second, le tuyau d'une poire pousse l'air de la salle."),
    pari: {
      reponses: [
        { id: "a", texte: "De la vapeur d'eau : ton souffle est humide" },
        { id: "b", texte: "De la chaleur : ton souffle est tiède" },
        { id: "c", texte: "Du dioxyde de carbone, rejeté par ton corps" },
      ],
      bonne: "c",
      relectures: {
        a: "Ton souffle est bien plus humide que l'air de la salle, mais l'eau de chaux ne réagit pas à l'eau : elle en est faite. Ce qui la trouble, c'est un gaz que ton corps rejette : le dioxyde de carbone.",
        b: "Ton souffle est tiède, mais il ne réchauffe presque pas le tube : ce n'est pas la chaleur. Ce qui trouble l'eau de chaux, c'est un gaz que ton corps rejette : le dioxyde de carbone, cent fois plus abondant dans ton souffle.",
        c: "Gagné. Ton corps tire son énergie de la nourriture avec le dioxygène, et rejette du dioxyde de carbone : environ 4 % de ton souffle, contre 0,04 % de l'air de la salle. L'eau de chaux se trouble avec lui.",
      },
    },
    gestes: [
      {
        bouton: "Comparer les deux tubes",
        figure: deuxTubes(true, "Les deux tubes : le tien est devenu laiteux, celui de l'air de la salle reste limpide."),
        texte: "L'eau de chaux se trouble avec le dioxyde de carbone : il y forme du calcaire en grains minuscules, le trouble blanc. Parmi les gaz de l'air, il est le seul à le faire. C'est un test caractéristique : une réaction qui se voit, et qui ne répond qu'à une espèce chimique.",
      },
      {
        bouton: "Rallumer une bûchette",
        figure: DEUX_GAZ,
        texte: "Une bûchette incandescente, éteinte mais encore rouge au bout, se rallume d'un coup dans un tube de dioxygène : c'est son test. Le dihydrogène, lui, fait une petite détonation quand on approche une flamme de l'ouverture du tube. Ces tests se font au laboratoire, jamais à la maison.",
      },
      {
        bouton: "Révéler l'eau",
        figure: COUPELLE,
        texte: "Le sulfate de cuivre anhydre est une poudre blanche. Une goutte d'eau, et il bleuit : c'est le test de l'eau. Chaque test a sa réponse : l'eau de chaux ne se trouble pas avec l'eau, et la poudre ne bleuit pas avec le dioxyde de carbone.",
      },
    ],
    aRefaire: "Souffle doucement sur un petit miroir froid : il se couvre de buée. Ton souffle contient aussi de la vapeur d'eau, qui s'y dépose en gouttes minuscules. Au collège, le sulfate de cuivre anhydre la révélerait en bleuissant. Les tests des gaz, eux, se font au laboratoire, jamais à la maison.",
    defis: [
      {
        type: "nombre",
        consigne: "Ton souffle contient environ 4 % de dioxyde de carbone, l'air de la salle 0,04 %. Combien de fois plus de dioxyde de carbone y a-t-il dans ton souffle ?",
        attendu: 100,
        unite: "fois plus",
        reussi: "Oui : 4 ÷ 0,04 = 100. Ton souffle contient cent fois plus de dioxyde de carbone que l'air de la salle : voilà pourquoi ton tube se trouble, et pas celui de ton voisin.",
        rate: "Cherche combien de fois 0,04 entre dans 4 : divise 4 par 0,04.",
        indices: {
          "10": "Compte les décimales : 0,04 × 10 = 0,4, pas 4. Il faut encore multiplier par 10.",
          "3.96": "Tu as fait une soustraction, 4 − 0,04. « Combien de fois plus », c'est une division : 4 ÷ 0,04.",
          "0.01": "Tu as divisé dans l'autre sens, 0,04 ÷ 4. C'est ton souffle qui en contient le plus : 4 ÷ 0,04.",
          "1000": "Une puissance de dix de trop : 0,04 × 1 000 = 40. Cherche le nombre qui donne 4.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les tests justes.",
        elements: [
          { id: "a", texte: "Une bûchette incandescente se rallume dans le dioxygène" },
          { id: "b", texte: "Le sulfate de cuivre anhydre bleuit avec le dihydrogène" },
          { id: "c", texte: "L'eau de chaux se trouble avec le dioxyde de carbone" },
          { id: "d", texte: "L'eau de chaux se trouble avec le dioxygène" },
          { id: "e", texte: "Le dihydrogène fait une petite détonation près d'une flamme" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : un gaz, un test. Le sulfate de cuivre anhydre bleuit avec l'eau, pas avec un gaz, et l'eau de chaux reste limpide dans le dioxygène.",
        rate: "Chaque test ne répond qu'à une espèce chimique. Lequel répond à l'eau, et non à un gaz ? Et l'eau de chaux, à quel gaz répond-elle ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Au laboratoire, ton professeur ouvre un flacon et y plonge une bûchette enflammée : elle s'éteint aussitôt. Que peux-tu en conclure ?",
        reponses: [
          { id: "a", texte: "Le flacon contient du dioxyde de carbone" },
          { id: "b", texte: "Il y manque du dioxygène, mais le gaz reste à démasquer" },
          { id: "c", texte: "Le flacon est vide : il n'y a plus rien dedans" },
        ],
        bonne: "b",
        relectures: {
          a: "Le dioxyde de carbone éteint bien une flamme, mais le diazote aussi, et l'argon : tout gaz sans assez de dioxygène. Une flamme qui s'éteint n'est pas un test caractéristique. Pour le dioxyde de carbone, il faut l'eau de chaux.",
          b: "Oui. Une flamme s'éteint dès qu'il manque du dioxygène : dans le diazote, l'argon ou le dioxyde de carbone. Ce n'est pas un test caractéristique. Pour savoir, on verse de l'eau de chaux dans le flacon : se trouble-t-elle ?",
          c: "Un flacon ouvert n'est jamais vide : il est plein d'un gaz invisible, trop pauvre en dioxygène pour la flamme. Lequel ? La flamme éteinte ne le dit pas : il faut un test, comme l'eau de chaux pour le dioxyde de carbone.",
        },
      },
    ],
    mots: [
      { mot: "Un test caractéristique", texte: "Une réaction qui se voit, et qui ne répond qu'à une espèce chimique : la bûchette qui se rallume, l'eau de chaux qui se trouble, la petite détonation, la poudre qui bleuit." },
      { mot: "La petite détonation", texte: "Le dihydrogène brûle d'un coup avec le dioxygène de l'air, en faisant « pop », et il ne reste que de l'eau. Un gaz qui brûle si bien ne s'approche d'une flamme qu'au laboratoire." },
      { mot: "Ton souffle", texte: "Moins de dioxygène que l'air que tu inspires, cent fois plus de dioxyde de carbone, et de la vapeur d'eau : tu rejettes ce que ton corps a fabriqué en tirant son énergie de la nourriture." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 13 — « Allonger le sirop » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  tri13: {
    accroche: [
      "Un sirop à 10 g/L, c'est trop sucré : il en faut 100 mL à 2 g/L.",
      "On a une pipette, et une fiole jaugée de 100 mL qu'on complète d'eau jusqu'au trait.",
      "Combien de sirop faut-il prélever ?",
    ],
    figure: fioleJaugee({ x: 280, alt: "Un flacon de sirop à 10 g/L, une pipette graduée pleine de 50 mL, et une fiole jaugée de 100 mL au sirop plus pâle ; des points comptent le sucre, les mêmes dans la pipette et dans la fiole." }),
    pari: {
      reponses: [
        { id: "a", texte: "20 mL, complétés à 100 mL" },
        { id: "b", texte: "50 mL, complétés à 100 mL" },
        { id: "c", texte: "2 mL, complétés à 100 mL" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Il faut diviser la concentration par 5 : le volume final doit être 5 fois le volume prélevé. 100 mL ÷ 5 = 20 mL. Le sucre des 20 mL se répartit dans les 100 mL : 2 g/L.",
        b: "Moitié sirop, moitié eau : la concentration n'est divisée que par 2, 5 g/L. Pour 2 g/L, il faut la diviser par 5 : 100 mL ÷ 5 = 20 mL de sirop.",
        c: "2 mL dans 100 mL, c'est diluer 50 fois : 0,2 g/L. Pour diviser par 5, il faut prélever 100 mL ÷ 5 = 20 mL.",
      },
    },
    gestes: [
      {
        bouton: "Prélever plus ou moins",
        figure: fioleJaugee({ x: 120, alt: "Le flacon, la pipette et la fiole ; on prélève 20 mL." }),
        texte: "Glisse la pipette : les points comptent le sucre, un par millilitre prélevé. Les mêmes points se retrouvent dans la fiole, plus écartés : la masse de sucre ne change pas, le volume grandit. La couleur pâlit d'autant.",
      },
      {
        bouton: "Changer de fiole",
        figure: fioleJaugee({ x: 120, reglages: [{ cle: "fiole", nom: "La fiole" }], alt: "Le même montage, avec un réglage de la fiole jaugée : 100 mL, 50 mL ou 200 mL." }),
        texte: "Dans une fiole de 50 mL, les mêmes 20 mL ne sont dilués que 2,5 fois : 4 g/L. Dans 200 mL, 10 fois : 1 g/L. Le facteur de dilution est le rapport des volumes, F = V fiole ÷ V prélevé, et C fille = C mère ÷ F.",
      },
      {
        bouton: "Le tableau des dilutions",
        figure: { type: "tableau", entetes: ["prélevé", "fiole", "facteur", "fille"], lignes: [["5 mL", "50 mL", "10", "1 g/L"], ["20 mL", "100 mL", "5", "2 g/L"], ["25 mL", "50 mL", "2", "5 g/L"], ["10 mL", "200 mL", "20", "0,5 g/L"]], alt: "Un tableau, la mère à 10 g/L. 5 mL dans 50 mL : facteur 10, 1 g/L. 20 mL dans 100 mL : facteur 5, 2 g/L. 25 mL dans 50 mL : facteur 2, 5 g/L. 10 mL dans 200 mL : facteur 20, 0,5 g/L." },
        texte: "La solution mère est à 10 g/L. Le facteur se lit sur les volumes, et la concentration fille s'en déduit : 10 g/L divisés par le facteur.",
      },
    ],
    aRefaire: "Mets une cuillère de sirop dans un verre, puis complète avec de l'eau jusqu'à dix cuillères en tout : le sirop est dilué dix fois. Dans un autre verre, mets une cuillère de sirop et dix cuillères d'eau. Compare les couleurs : lequel est le plus pâle, et pourquoi ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec la fiole de 50 mL, prépare un sirop à 4 g/L.",
        figure: fioleJaugee({ fiole: 50, objectif: { corps: "c", mode: "arreter", mesure: { cle: "fille", min: 4, max: 4 } }, alt: "Le flacon à 10 g/L, la pipette et une fiole de 50 mL ; on part de 5 mL." }),
        reussi: "Oui : 20 mL dans 50 mL, dilués 2,5 fois : 10 × 20 ÷ 50 = 4 g/L.",
        rate: "Il faut diviser 10 g/L par 2,5 : le volume prélevé est 50 mL ÷ 2,5.",
      },
      {
        type: "nombre",
        consigne: "On prélève 10 mL d'une solution à 8 g/L, et on complète à 100 mL. Quelle est la concentration de la solution fille, en g/L ?",
        attendu: 0.8,
        unite: "g/L",
        reussi: "Oui : le facteur vaut 100 ÷ 10 = 10, et 8 g/L ÷ 10 = 0,8 g/L.",
        rate: "Calcule le facteur de dilution, V fiole ÷ V prélevé, puis divise la concentration mère par ce facteur.",
        indices: {
          "80": "Tu as multiplié : la solution fille est moins concentrée que la mère.",
          "0.08": "Le facteur est 100 ÷ 10 = 10, pas 100 : 8 ÷ 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour diluer un sirop dix fois, Léo verse 10 mL de sirop, puis 100 mL d'eau. L'a-t-il dilué dix fois ?",
        reponses: [
          { id: "a", texte: "Oui : 100 ÷ 10 = 10" },
          { id: "b", texte: "Non : onze fois, le volume final est de 110 mL" },
          { id: "c", texte: "Non : cent fois" },
        ],
        bonne: "b",
        relectures: {
          a: "Le facteur se calcule avec le volume final, pas avec l'eau ajoutée : 10 mL de sirop et 100 mL d'eau font 110 mL. 110 ÷ 10 = 11 : dilué onze fois. Pour dix fois, on complète jusqu'à 100 mL en tout.",
          b: "Oui : le volume final est 110 mL, et 110 ÷ 10 = 11. Pour diluer dix fois, on verse les 10 mL dans la fiole et on complète jusqu'au trait de 100 mL : 90 mL d'eau seulement.",
          c: "Le facteur est le rapport des volumes : 110 mL ÷ 10 mL = 11. Dilué onze fois, pas cent. Pour dix fois, on complète jusqu'à 100 mL en tout.",
        },
      },
    ],
    mots: [
      { mot: "Diluer", texte: "Ajouter du solvant : la masse de soluté ne change pas, la concentration baisse." },
      { mot: "Le facteur de dilution", texte: "F = V fiole ÷ V prélevé = C mère ÷ C fille : combien de fois la solution est moins concentrée." },
      { mot: "La fiole jaugée", texte: "Un flacon à un seul trait, qui contient un volume précis quand on le remplit jusqu'au trait." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 14 — « Pur ou mélangé ? » (collège, 14 décembre 2026 : le dernier talon du cycle 4
  // reçoit son étape, au bout de l'île, après tri13 qui est de seconde)
  tri14: {
    accroche: [
      "Trois verres pareils sur la table, remplis d'un liquide limpide : de l'eau distillée, de l'eau du robinet, de l'eau salée.",
      "À l'œil, impossible de les distinguer.",
      "Lesquels contiennent autre chose que de l'eau ?",
    ],
    figure: { type: "dessin", vue: [320, 165], alt: "Trois verres pareils, remplis d'un liquide limpide : de l'eau distillée, de l'eau du robinet et de l'eau salée.", svg: TROIS_VERRES },
    pari: {
      reponses: [
        { id: "a", texte: "Aucun : ils sont limpides, ce n'est que de l'eau" },
        { id: "b", texte: "Seulement l'eau salée : on y a mis du sel" },
        { id: "c", texte: "L'eau du robinet et l'eau salée" },
      ],
      bonne: "c",
      relectures: {
        a: "Limpide ne veut pas dire pur : le sel dissous ne se voit plus, mais il est toujours là. Seule l'eau distillée ne contient que de l'eau.",
        b: "L'eau du robinet aussi contient autre chose que de l'eau : des sels dissous, du calcium, un peu de chlore. Personne n'y a rien mis devant toi, et pourtant c'est un mélange.",
        c: "Gagné. L'eau du robinet contient des sels dissous, l'eau salée aussi. Seule l'eau distillée ne contient que de l'eau : c'est un corps pur.",
      },
    },
    gestes: [
      {
        bouton: "Laisser sécher une goutte de chaque",
        figure: { type: "dessin", vue: [320, 124], alt: "Trois gouttes séchées sur un miroir sombre. L'eau distillée n'a rien laissé, l'eau du robinet un rond blanc, l'eau salée des petits cristaux.", svg: LES_GOUTTES_SECHEES },
        texte: "Une goutte de chaque sur un miroir, et on attend qu'elle sèche. L'eau distillée ne laisse rien. L'eau du robinet laisse un rond blanc, le calcaire. L'eau salée laisse des cristaux de sel. Ce qui reste n'était pas de l'eau.",
      },
      {
        bouton: "Verser de l'huile dans l'eau",
        figure: {
          type: "dessin",
          vue: [320, 165],
          alt: "Deux verres. Dans le premier, une couche d'huile jaune flotte sur l'eau : on voit deux parties. Dans le second, l'eau salée n'en montre qu'une.",
          svg: verreEn(56, "huile", "eau et huile") + verreEn(200, "eau", "eau salée") + '<text class="gras rouge" x="88" y="40" text-anchor="middle">hétérogène</text><text class="gras bleu" x="232" y="40" text-anchor="middle">homogène</text>',
        },
        texte: "L'huile ne se mélange pas à l'eau : elle flotte, et l'on voit deux couches. Un mélange où l'on distingue plusieurs parties à l'œil nu est hétérogène. L'eau salée, où l'on n'en voit qu'une, est un mélange homogène.",
      },
      {
        bouton: "Ranger ce qu'on a autour de soi",
        figure: {
          type: "tableau",
          entetes: ["ce qu'on regarde", "c'est"],
          lignes: [["l'eau distillée", "un corps pur"], ["le sucre en poudre", "un corps pur"], ["l'eau du robinet", "un mélange homogène"], ["l'air", "un mélange homogène"], ["l'eau boueuse", "un mélange hétérogène"], ["le jus avec sa pulpe", "un mélange hétérogène"]],
          surligner: [[3, 1]],
          alt: "Un tableau. L'eau distillée et le sucre en poudre : des corps purs. L'eau du robinet et l'air : des mélanges homogènes. L'eau boueuse et le jus avec sa pulpe : des mélanges hétérogènes.",
        },
        texte: "L'air est un mélange homogène : surtout du diazote et du dioxygène. Le sucre en poudre est un corps pur : une seule espèce chimique. « Pur » est ici un mot de chimiste : il ne veut dire ni propre, ni bon pour la santé.",
      },
    ],
    aRefaire: "Sur un miroir, pose une goutte d'eau du robinet, une goutte d'eau où tu as dissous du sel et, si tu en as, une goutte d'eau déminéralisée, celle du fer à repasser. Laisse sécher jusqu'au lendemain : que reste-t-il de chacune ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les mélanges.",
        elements: [
          { id: "a", texte: "L'air" },
          { id: "b", texte: "L'eau distillée" },
          { id: "c", texte: "L'eau du robinet" },
          { id: "d", texte: "Le sirop de menthe" },
          { id: "e", texte: "Le sucre en poudre" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui : l'air, l'eau du robinet et le sirop contiennent plusieurs espèces chimiques. L'eau distillée et le sucre n'en contiennent qu'une : des corps purs.",
        rate: "Un mélange contient plusieurs espèces chimiques, même quand on n'en voit qu'une. L'air ? L'eau du robinet ? Le sirop, de l'eau et du sucre ?",
      },
      {
        type: "nombre",
        consigne: "Tu laisses sécher 50 mL d'eau salée à 30 g de sel par litre. Quelle masse de sel reste-t-il, en grammes ?",
        attendu: 1.5,
        unite: "g",
        reussi: "Oui : 50 mL, c'est 0,05 L, et 30 × 0,05 = 1,5 g. L'eau est partie dans l'air, le sel est resté : c'était bien un mélange.",
        rate: "Il y a 30 g de sel dans un litre entier. Écris 50 mL en litres, puis multiplie par 30.",
        indices: {
          "1500": "50 mL, ce n'est pas 50 L : c'est 0,05 L. Multiplie 30 par 0,05.",
          "30": "30 g, c'est le sel d'un litre entier. Tu n'en as que 50 mL, soit 0,05 L.",
          "15": "50 mL, c'est 0,05 L, pas 0,5 L.",
          "0.6": "Tu as divisé 30 par 50. Il faut multiplier les 30 g par litre par le volume en litres : 0,05 L.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le lait est blanc partout pareil, à l'œil nu. Est-ce un corps pur ?",
        reponses: [
          { id: "a", texte: "Oui : il est homogène, donc pur" },
          { id: "b", texte: "Non : homogène ne veut pas dire pur" },
          { id: "c", texte: "Oui, si on n'y a rien ajouté" },
        ],
        bonne: "b",
        relectures: {
          a: "Homogène veut dire qu'on n'y voit qu'une seule partie, pas qu'il n'y a qu'une espèce. Le lait contient de l'eau, des graisses, du sucre, des protéines : un mélange.",
          b: "Oui. Homogène et pur sont deux questions différentes. Le lait est un mélange, homogène à l'œil nu ; au microscope, on y voit des gouttelettes de graisse.",
          c: "Même sans rien ajouter, le lait contient de l'eau, des graisses, du sucre et des protéines. Rien ajouté ne veut pas dire pur : c'est un mélange.",
        },
      },
    ],
    mots: [
      { mot: "Un corps pur", texte: "Une matière faite d'une seule espèce chimique : l'eau distillée, le sucre, le cuivre. Le mot ne parle pas de propreté." },
      { mot: "Un mélange homogène", texte: "Un mélange où l'on ne distingue, à l'œil nu, qu'une seule partie : l'eau salée, l'air, le sirop." },
      { mot: "Un mélange hétérogène", texte: "Un mélange où l'on voit plusieurs parties : l'eau et l'huile, l'eau boueuse, le jus avec sa pulpe." },
    ],
  },
  tri15: {
    accroche: [
      "Au centre de tri, les emballages du bac jaune défilent sur un tapis : boîtes de conserve, canettes, papier d'aluminium, bouteilles.",
      "Il faut sortir l'acier du tas, sans le prendre à la main.",
      "Comment fait-on ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 165],
      alt: "Un tapis roulant. Dessus : une boîte de conserve, une canette, une boule de papier d'aluminium, une bouteille. Au-dessus, un gros aimant rouge en fer à cheval.",
      svg: LE_TAPIS_DU_TRI,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un gros aimant au-dessus du tapis : il attrape l'acier" },
        { id: "b", texte: "Un aimant, mais il attrape tous les métaux" },
        { id: "c", texte: "On plonge tout dans l'eau : l'acier coule, le reste flotte" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Un aimant attire le fer et l'acier, qui est surtout du fer. Les boîtes de conserve sautent vers l'aimant ; les canettes en aluminium, le papier et le plastique restent sur le tapis.",
        b: "C'est l'idée courante, mais elle est fausse : l'aimant n'attire ni l'aluminium, ni le cuivre, ni l'or. Il attire le fer, l'acier, et deux métaux plus rares, le nickel et le cobalt. Il ne sort donc que l'acier du tas.",
        c: "L'aluminium coule aussi : il est presque trois fois plus lourd que l'eau, à volume égal. Seuls quelques plastiques flottent. Pour sortir l'acier, on se sert d'une propriété à lui : l'aimant l'attire.",
      },
    },
    gestes: [
      {
        bouton: "Passer l'aimant",
        figure: {
          type: "tableau",
          entetes: ["objet", "matériau", "l'aimant l'attire ?"],
          lignes: [["boîte de conserve", "acier", "oui"], ["canette", "aluminium", "non"], ["trombone", "acier", "oui"], ["papier d'aluminium", "aluminium", "non"], ["bouteille d'eau", "plastique", "non"]],
          surligner: [[0, 2], [2, 2]],
          alt: "Un tableau. La boîte de conserve, en acier : l'aimant l'attire. La canette, en aluminium : non. Le trombone, en acier : oui. Le papier d'aluminium : non. La bouteille d'eau, en plastique : non.",
        },
        texte: "L'aimant attire le fer et l'acier. Il n'attire ni l'aluminium, ni le cuivre, ni le plastique, ni le verre, ni le papier. Tous les métaux ne sont donc pas attirés : la canette et la boîte de conserve, toutes deux en métal, finissent dans deux tas.",
      },
      {
        bouton: "Tester le courant",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "Un circuit : une pile, des fils, une lampe, et un trou dans la boucle où l'on pose l'objet à tester. Une cuillère en métal ferme la boucle : la lampe s'allume.",
          svg: LA_BOUCLE_D_ESSAI,
        },
        texte: "On ouvre la boucle d'un circuit et on y pose l'objet. Une cuillère en métal : la lampe s'allume, le métal conduit le courant. Une règle en plastique, un verre, un crayon de bois : la lampe reste éteinte, ce sont des isolants. Les métaux conduisent aussi bien la chaleur.",
      },
      {
        bouton: "Laisser faire la nature",
        figure: {
          type: "tableau",
          entetes: ["déchet", "dans la nature"],
          lignes: [["journal", "quelques mois"], ["boîte de conserve", "environ 100 ans"], ["canette en alu", "200 à 500 ans"], ["bouteille plastique", "jusqu'à 1 000 ans"], ["bouteille en verre", "environ 4 000 ans"]],
          surligner: [[3, 1], [4, 1]],
          alt: "Un tableau : ce que dure un déchet dans la nature. Journal : quelques mois. Boîte de conserve : environ 100 ans. Canette : 200 à 500 ans. Plastique : jusqu'à 1 000 ans. Verre : environ 4 000 ans.",
        },
        texte: "Jeté dans la nature, un déchet ne disparaît pas tout de suite. Le papier se défait en quelques mois ; l'acier rouille en un siècle ; l'aluminium, le plastique et le verre restent des siècles. Ce sont des ordres de grandeur. D'où le tri : recyclés, ils redeviennent canettes, bouteilles, cartons.",
      },
    ],
    aRefaire: "Avec un aimant de frigo, passe le long des emballages vides du bac de tri : boîte de conserve, canette, papier d'aluminium, couvercle de bocal, bouteille. Fais deux tas : ce que l'aimant attire, et le reste. Tous les métaux sont-ils dans le même tas ?",
    defis: [
      {
        type: "choix",
        consigne: "Lequel de ces objets un aimant de frigo attire-t-il ?",
        reponses: [
          { id: "a", texte: "Une canette en aluminium" },
          { id: "b", texte: "Une bague en or" },
          { id: "c", texte: "Un clou en fer" },
        ],
        bonne: "c",
        relectures: {
          a: "L'aluminium est un métal, mais l'aimant ne l'attire pas. Il attire le fer et l'acier : le clou.",
          b: "L'or est un métal, mais l'aimant ne l'attire pas. Il attire le fer et l'acier : le clou.",
          c: "Oui. L'aimant attire le fer, et l'acier qui en est fait. Pas l'aluminium, pas l'or, pas le cuivre.",
        },
      },
      {
        type: "nombre",
        consigne: "Une canette vide en aluminium pèse environ 15 g. Combien de canettes faut-il recycler pour obtenir 1 kg d'aluminium ? Arrondis à l'unité.",
        attendu: 67,
        tolerance: 0.5,
        unite: "canettes",
        reussi: "Oui : 1 kg, c'est 1 000 g, et 1 000 ÷ 15 ≈ 66,7, soit 67 canettes. L'aluminium se refond sans s'abîmer : ces canettes peuvent redevenir des canettes, encore et encore.",
        rate: "Convertis d'abord : 1 kg, c'est 1 000 g. Puis cherche combien de fois 15 g tiennent dans 1 000 g.",
        indices: {
          "15000": "Tu as multiplié 15 par 1 000. Il faut chercher combien de fois 15 g tiennent dans 1 000 g : divise.",
          "66": "Presque : 1 000 ÷ 15 ≈ 66,7. Arrondi à l'unité, c'est 67.",
          "0.015": "Tu as divisé 15 par 1 000 : c'est l'inverse. Divise 1 000 g par 15 g.",
          "6.7": "Tu as compté 1 kg comme 100 g. 1 kg, c'est 1 000 g : 1 000 ÷ 15 ≈ 66,7.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une cuillère en métal et une cuillère en bois ont passé la nuit dans la même pièce. Au toucher, la cuillère en métal semble plus froide. Laquelle est vraiment la plus froide ?",
        reponses: [
          { id: "a", texte: "La cuillère en métal" },
          { id: "b", texte: "La cuillère en bois" },
          { id: "c", texte: "Aucune : elles sont à la même température" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est le piège. Les deux sont à la température de la pièce. Le métal conduit bien la chaleur : il emporte vite celle de tes doigts, et c'est ce que tu sens. Le bois l'emporte lentement.",
          b: "Les deux sont à la température de la pièce, après une nuit côte à côte. La cuillère en métal semble plus froide parce qu'elle conduit vite la chaleur de tes doigts.",
          c: "Oui. Après une nuit dans la même pièce, elles sont à la même température. Le métal semble plus froid parce qu'il conduit bien la chaleur : il emporte vite celle de ta main.",
        },
      },
    ],
    mots: [
      { mot: "Un matériau", texte: "Ce dont un objet est fait : acier, aluminium, verre, plastique, bois, papier. Un même objet, la canette, peut être fait d'acier ou d'aluminium." },
      { mot: "Conducteur, isolant", texte: "Un conducteur laisse passer le courant ou la chaleur : les métaux. Un isolant les arrête : le plastique, le verre, le bois." },
      { mot: "Recycler", texte: "Refaire un matériau neuf avec un déchet trié. L'acier et l'aluminium se refondent ; le verre aussi, sans fin ; le papier, quelques fois." },
    ],
  },
};
