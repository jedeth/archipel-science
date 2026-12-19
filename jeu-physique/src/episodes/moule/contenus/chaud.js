/*
  ÎLE « LE CHAUD ET LE FROID » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==============================================================================
  Quatre étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    chaud1 « Tiède, c'est combien ? »       : lire une température ;
    chaud2 « Le rail trop long »            : voir qu'un solide s'allonge en chauffant ;
    chaud3 « L'eau qui refuse de chauffer » : lire un palier de changement d'état ;
    chaud4 « Le mélange »                   : prévoir la température d'un mélange.
  Et quatre étapes du collège (9 décembre 2026), jouées dans l'ATELIER DE LA CHALEUR : un
  curseur qu'on traîne, un thermomètre qui mesure (ATELIER.md § 3 sexies) :
    chaud5 « La cuillère brûlante »    : conduction, convection, rayonnement (la barre chauffée) ;
    chaud6 « Le sable et la mer »      : la capacité thermique (les deux bacs sous le soleil) ;
    chaud7 « Les grains qui gigotent » : la température, c'est l'agitation (la boîte de molécules) ;
    chaud8 « Le froid a un fond »      : le zéro absolu et les kelvins (la même boîte, plus bas).
  Les étapes 9 à 13 sont du lycée : pas de fiche. Et une quatorzième, du collège (14 décembre
  2026, pour le parcours de 4e), en dessins : l'atelier de la chaleur ne suit pas l'énergie d'une
  forme à l'autre, et le circuit n'a que l'électricité :
    chaud14 « Le téléphone qui chauffe » : les formes de l'énergie et leurs conversions.
  Et une étape de la seconde (14 décembre 2026), dans l'ATELIER DE LA MATIÈRE (mode palier,
  mondes/matiere.js) : l'énergie qu'on fournit, ce qui fond ou se vaporise, le palier :
    chaud13 « Le prix du glaçon » : l'énergie d'un changement d'état, Q = m × L.
  Et une étape de la 6e (15 décembre 2026, au matin), au bout de l'île, en dessins, tableau et barres :
    chaud16 « Ce qui ne s'épuise pas » : les ressources en énergie, renouvelables ou non.

  Le fil de l'île : la main donne une impression, le thermomètre une mesure. Et la chaleur
  n'est pas la température : elle passe du chaud vers le froid, elle allonge les rails,
  elle fait fondre la glace sans faire monter le thermomètre.

  Sûreté : aucune flamme. L'eau chaude est celle du robinet, et toujours « avec un adulte ».

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuTravailEtDuCapteur } from "../../../ateliers/mondes/travail-et-capteur.js";

// Une flèche droite, du point (x1, y1) au point (x2, y2). La couleur vient de la classe.
function fleche(x1, y1, x2, y2, classe = "t-rouge") {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const aile = (ecart) => `${(x2 - 9 * Math.cos(angle + ecart)).toFixed(1)} ${(y2 - 9 * Math.sin(angle + ecart)).toFixed(1)}`;
  return `<path class="t ${classe} epais" d="M${x1} ${y1}L${x2} ${y2}M${aile(0.5)}L${x2} ${y2}L${aile(-0.5)}"/>`;
}

// Un thermomètre debout, de « de » à « a » degrés, avec ses marques.
function thermometre(de, a, pas, marques, alt, etiquettes) {
  return { type: "droite", verticale: true, de, a, pas, etiquettes, marques, alt };
}

// Deux rails vus de côté, posés bout à bout. « ecart » est la largeur de l'espace entre eux.
function rails(ecart, ete, alt) {
  const gauche = 160 - ecart / 2;
  const droite = 160 + ecart / 2;
  return {
    type: "dessin",
    vue: [320, 146],
    alt,
    svg: `<text class="gras" x="18" y="28">${ete ? "en été" : "en hiver"}</text>
      ${ete ? '<circle class="jaune" cx="284" cy="28" r="14"/>' : ""}
      <rect class="gris" x="40" y="98" width="24" height="10"/>
      <rect class="gris" x="104" y="98" width="24" height="10"/>
      <rect class="gris" x="192" y="98" width="24" height="10"/>
      <rect class="gris" x="256" y="98" width="24" height="10"/>
      <rect class="e" x="16" y="86" width="${gauche - 16}" height="12"/>
      <rect class="e" x="${droite}" y="86" width="${304 - droite}" height="12"/>
      <line class="t" x1="10" y1="109" x2="310" y2="109"/>
      <line class="t fin" x1="160" y1="62" x2="160" y2="80"/>
      <text class="petit doux" x="160" y="56" text-anchor="middle">l'espace</text>
      <text class="petit doux" x="84" y="132" text-anchor="middle">un rail</text>
      <text class="petit doux" x="236" y="132" text-anchor="middle">le rail suivant</text>`,
  };
}

// Le verre de glaçons et son thermomètre. « glacons » : une liste de [x, y, angle].
function verre(glacons, alt) {
  const cubes = glacons
    .map(([x, y, angle]) => `<rect class="c" x="-9" y="-9" width="18" height="18" rx="2" transform="translate(${x} ${y}) rotate(${angle})"/>`)
    .join("\n      ");
  return {
    type: "dessin",
    vue: [320, 186],
    alt,
    svg: `<path class="eau" d="M113 62H207L201 171H119Z"/>
      ${cubes}
      <path class="t epais" d="M112 44L119 172H201L208 44"/>
      <rect class="c" x="156" y="12" width="8" height="140" rx="4"/>
      <circle class="rouge" cx="160" cy="152" r="7"/>
      <text class="petit doux" x="56" y="84" text-anchor="middle">la cuisine :</text>
      <text class="petit doux" x="56" y="98" text-anchor="middle">20 °C</text>
      <text class="gras rouge" x="264" y="84" text-anchor="middle">0 °C</text>
      <text class="petit doux" x="264" y="100" text-anchor="middle">au thermomètre</text>`,
  };
}

// ---- L'atelier de la chaleur (chaud5 à chaud8) ------------------------------------------
// Un curseur qu'on traîne sur un axe, un thermomètre qui écrit les mesures, trois modes : voir
// ATELIER.md § 3 sexies et src/ateliers/atelier.js (« monde: "chaleur" »).
function thermometreAtelier({ vue = [320, 280], chaleur, corps, cibles = [], reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "chaleur", vue, chaleur, corps, cibles, alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// La barre chauffée (chaud5) : la sonde traînée le long d'une cuillère dont le bout trempe dans
// la soupe à 80 °C ; le temps passe dix fois plus vite. La sonde part du bout chaud.
const MATIERES = { cle: "matiere", nom: "La matière" };
function barre({ reglages, cibles, objectif, alt }) {
  return thermometreAtelier({ chaleur: { mode: "barre" }, corps: [{ id: "sonde", forme: "disque", x: 80, y: 131, r: 8, classe: "jaune", nom: "la sonde" }], reglages, cibles, objectif, alt });
}
const BOUT_DU_MANCHE = { id: "bout", x: 290, y: 131, r: 12, nom: "le bout" };
// Les deux bacs sous le soleil (chaud6) : un kilo de sable, et ce qu'on veut ; chacun reçoit 24 kJ au bout du jour.
const BACS = { cle: "bac", nom: "Dans le bac" };
const MASSES = { cle: "masse", nom: "Combien", valeurs: [{ nom: "1 kg", valeur: 1 }, { nom: "10 kg", valeur: 10 }, { nom: "100 kg", valeur: 100 }] };
function soleil({ reglages, cibles, objectif, alt }) {
  return thermometreAtelier({ chaleur: { mode: "soleil", chaleur: 24 }, corps: [{ id: "soleil", forme: "disque", x: 40, y: 96, r: 14, classe: "jaune", nom: "le soleil" }], reglages, cibles, objectif, alt });
}
const LE_SOIR = { id: "soir", x: 280, y: 96, r: 16, nom: "le soir" };
// La boîte de molécules (chaud7, chaud8) : la molette du thermomètre, de « min » à « max » °C.
// Où est la molette à une température donnée (l'axe va de y = 250 en bas à y = 30 en haut).
const yDeLaMolette = (celsius, min, max) => Math.round(250 - ((celsius - min) / (max - min)) * 220);
const MOLECULES = { cle: "molecules", nom: "Des molécules" };
const POLLEN = { cle: "pollen", nom: "Dans l'eau" };
function grains({ min = -50, max = 150, depart = 20, molecules, pollen, kelvin, reglages, cibles, objectif, alt }) {
  const chaleur = { mode: "grains", min, max, depart };
  if (molecules !== undefined) chaleur.molecules = molecules;
  if (pollen !== undefined) chaleur.pollen = pollen;
  if (kelvin !== undefined) chaleur.kelvin = kelvin;
  return thermometreAtelier({ chaleur, corps: [{ id: "molette", forme: "disque", x: 40, y: yDeLaMolette(depart, min, max), r: 9, classe: "p", nom: "la molette" }], reglages, cibles, objectif, alt });
}
// Le radiateur et le Soleil (chaud5) : la convection et le rayonnement, en un dessin.
const SANS_TOUCHER = {
  type: "dessin",
  vue: [320, 180],
  alt: "À gauche, un radiateur sous une fenêtre : l'air chaud monte au-dessus, l'air froid redescend plus loin, en boucle. À droite, le Soleil envoie ses rayons sur une joue, à travers le vide.",
  svg: `<rect class="gris" x="30" y="100" width="70" height="50" rx="4"/>
      <path class="t" d="M40 100V150M52 100V150M64 100V150M76 100V150M88 100V150"/>
      <text class="petit doux" x="65" y="170" text-anchor="middle">le radiateur</text>
      ${fleche(65, 94, 65, 40)}
      <path class="t t-rouge" d="M65 40Q110 20 130 60"/>
      ${fleche(130, 60, 130, 150, "t-bleu")}
      <path class="t t-bleu" d="M130 150Q100 170 100 150"/>
      <text class="petit rouge" x="82" y="68">air chaud</text>
      <text class="petit bleu" x="136" y="110">air froid</text>
      <text class="gras" x="95" y="22" text-anchor="middle">convection</text>
      <circle class="jaune" cx="270" cy="40" r="18"/>
      <path class="t t-rouge" d="M258 64L232 112M270 62L262 114M282 64L292 112"/>
      <path class="c" d="M232 118Q262 100 292 118L296 150Q262 170 228 150Z"/>
      <text class="petit doux" x="262" y="172" text-anchor="middle">ta joue</text>
      <text class="gras" x="262" y="92" text-anchor="middle">rayonnement</text>
      <text class="petit doux" x="200" y="40" text-anchor="end">le vide</text>`,
};

// Le verre plein de glaçons, puis le même quand la moitié a fondu.
const HUIT_GLACONS = [[132, 70, 10], [186, 72, -15], [130, 96, -20], [190, 98, 12], [134, 122, 15], [186, 124, -8], [136, 148, -12], [184, 150, 20]];
const QUATRE_GLACONS = [[132, 70, 10], [186, 72, -15], [136, 94, -20], [184, 96, 12]];

// La température du verre au fil du temps : une ligne plate à 0 °C, puis une montée.
function courbe(ajouts, alt) {
  return {
    type: "dessin",
    vue: [320, 176],
    alt,
    svg: `<path class="t" d="M50 20V152H308"/>
      <text class="petit doux" x="8" y="13">température</text>
      <text class="petit doux" x="308" y="168" text-anchor="end">temps</text>
      <line class="d" x1="50" y1="44" x2="308" y2="44"/>
      <text class="petit" x="44" y="48" text-anchor="end">20 °C</text>
      <text class="petit" x="44" y="124" text-anchor="end">0 °C</text>
      <path class="t t-rouge epais" d="M50 120H190Q215 50 304 47"/>
      ${ajouts}`,
  };
}

// ---- chaud14 : les formes de l'énergie et leurs conversions ---------------------------------

// Le téléphone tiède, après une heure de jeu : l'écran allumé, la batterie à 70 %, la chaleur.
function telephone(alt) {
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `
      <rect class="e" x="112" y="16" width="76" height="168" rx="12"/>
      <rect class="eau" x="120" y="32" width="60" height="132" rx="3"/>
      <rect class="c" x="130" y="52" width="34" height="16" rx="2"/>
      <rect class="vert" x="132" y="54" width="21" height="12"/>
      <rect class="e" x="164" y="57" width="3" height="6"/>
      <text class="gras" x="150" y="96" text-anchor="middle">70 %</text>
      <text class="petit doux" x="60" y="96" text-anchor="middle">après 1 h de jeu</text>
      <path class="t t-rouge" d="M208 132q8-10 0-20q-8-10 0-20M224 126q8-10 0-20q-8-10 0-20M240 132q8-10 0-20q-8-10 0-20"/>
      <text class="petit" x="224" y="150" text-anchor="middle">tiède</text>`,
  };
}
// Une boîte de la chaîne d'énergie : un rectangle, son nom dedans.
function maillon(x, largeur, nom, classe = "c") {
  return `<rect class="${classe}" x="${x}" y="70" width="${largeur}" height="40" rx="8"/><text class="gras" x="${x + largeur / 2}" y="95" text-anchor="middle">${nom}</text>`;
}
// La chaîne d'énergie du téléphone : la batterie (énergie chimique) donne de l'énergie électrique ;
// le téléphone la convertit en lumière, en son et en chaleur.
const CHAINE_DU_TELEPHONE = {
  type: "dessin",
  vue: [320, 200],
  alt: "Une chaîne d'énergie : la batterie, réservoir d'énergie chimique, donne de l'énergie électrique au téléphone, qui la convertit en lumière, en son et en chaleur.",
  svg: `
      ${maillon(8, 76, "batterie", "q")}
      <text class="petit doux" x="46" y="128" text-anchor="middle">chimique</text>
      ${fleche(88, 90, 134, 90, "t-accent")}
      <text class="petit" x="111" y="80" text-anchor="middle">électrique</text>
      ${maillon(138, 84, "téléphone")}
      ${fleche(226, 80, 254, 46, "t-accent")}
      ${fleche(226, 90, 254, 90, "t-accent")}
      ${fleche(226, 100, 254, 134, "t-rouge")}
      <text class="petit" x="258" y="46">lumière</text>
      <text class="petit" x="258" y="94">son</text>
      <text class="gras rouge" x="258" y="142">chaleur</text>
      <text class="petit doux" x="160" y="186" text-anchor="middle">utile : lumière et son ; perdue : chaleur</text>`,
};
// La voiture à essence : dans le moteur, l'essence brûle ; le mouvement, la chaleur, et le
// dioxyde de carbone qui sort du pot d'échappement.
const VOITURE = {
  type: "dessin",
  vue: [320, 190],
  alt: "Une voiture qui roule vers la droite. Au-dessus du moteur, de la chaleur monte ; derrière, le pot d'échappement rejette un nuage de dioxyde de carbone.",
  svg: `
      <path class="p" d="M92 120V96l26-30h80l30 30h30v24Z"/>
      <path class="c" d="M124 94l18-22h22v22Z"/>
      <path class="c" d="M172 72h22l20 22h-42Z"/>
      <circle class="e" cx="122" cy="124" r="16"/><circle class="c" cx="122" cy="124" r="6"/>
      <circle class="e" cx="226" cy="124" r="16"/><circle class="c" cx="226" cy="124" r="6"/>
      <path class="t epais" d="M92 114h-12"/>
      <circle class="gris" cx="66" cy="108" r="10"/><circle class="gris" cx="46" cy="98" r="13"/><circle class="gris" cx="26" cy="90" r="9"/>
      <text class="gras" x="46" y="103" text-anchor="middle">CO₂</text>
      ${fleche(264, 112, 304, 112, "t-accent")}
      <text class="petit" x="284" y="134" text-anchor="middle">mouvement</text>
      <path class="t t-rouge" d="M238 62q6-8 0-16q-6-8 0-16M254 62q6-8 0-16q-6-8 0-16"/>
      <text class="gras rouge" x="246" y="22" text-anchor="middle">chaleur</text>
      <line class="t epais" x1="16" y1="142" x2="304" y2="142"/>
      <text class="petit doux" x="160" y="172" text-anchor="middle">dans le moteur, l'essence brûle</text>`,
};

// Le palier de la seconde (chaud13) : le monde de la matière. Le curseur, l'énergie fournie, est la
// glissière du bas, à gauche (0 J).
function auPalier({ changement, reglages, objectif, alt }) {
  const matiere = changement === undefined ? { mode: "palier" } : { mode: "palier", changement };
  const figure = { type: "atelier", monde: "matiere", vue: [320, 280], matiere, corps: [{ id: "e", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "l'énergie" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const GRAMMES = { cle: "grammes", nom: "La masse" };

// L'effet de serre (chaud15) : le sol, le Soleil, l'infrarouge qui monte et des molécules de l'air.
// Une onde d'infrarouge, de (x ; y), sur n bosses de 20 : vers le haut (sens -1) ou vers le bas (sens 1).
function infrarouge(x, y, n, sens = -1) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += `q${i % 2 ? -8 : 8} ${10 * sens} 0 ${20 * sens}`;
  const bout = y + 20 * n * sens;
  return `<path class="t t-rouge epais" d="${d}"/><path class="rouge" d="M${x - 7} ${bout}L${x + 7} ${bout}L${x} ${bout + 10 * sens}Z"/>`;
}
// Une molécule de dioxyde de carbone : un carbone noir entre deux oxygènes.
function co2(x, y, classe = "c") {
  return `<circle class="${classe}" cx="${x - 13}" cy="${y}" r="8"/><circle class="${classe}" cx="${x + 13}" cy="${y}" r="8"/><circle class="e" cx="${x}" cy="${y}" r="8"/>`;
}
const SOL = `<rect class="gris" x="0" y="160" width="320" height="30"/>`;
const SOLEIL = `<circle class="jaune" cx="34" cy="30" r="20"/>`;
// Les deux Terres : sans les gaz à effet de serre, l'infrarouge du sol file tout droit ; avec, une
// part revient.
const LES_DEUX_TERRES = {
  type: "dessin",
  vue: [320, 200],
  alt: "Deux sols côte à côte. À gauche, l'infrarouge du sol file tout droit vers l'espace : −18 °C. À droite, une molécule de l'air l'attrape et en renvoie une part vers le sol : +15 °C.",
  svg: `
      <rect class="gris" x="0" y="150" width="154" height="24"/>
      <rect class="gris" x="166" y="150" width="154" height="24"/>
      <line class="d" x1="160" y1="8" x2="160" y2="196"/>
      ${infrarouge(78, 148, 6)}
      ${infrarouge(222, 148, 3)}
      ${co2(234, 74)}
      ${infrarouge(258, 88, 2, 1)}
      <text class="gras" x="78" y="194" text-anchor="middle">sans : −18 °C</text>
      <text class="gras rouge" x="242" y="194" text-anchor="middle">avec : +15 °C</text>`,
};
// Le film de la serre, en quatre temps : la lumière arrive, le sol rayonne, l'air attrape, une part revient.
function imageDeLaSerre(k) {
  return `
      ${SOL}${SOLEIL}
      ${fleche(48, 46, 96, 152, "t-accent")}${fleche(60, 38, 132, 152, "t-accent")}
      ${k >= 1 ? infrarouge(176, 158, 3) + infrarouge(286, 158, 6) : ""}
      ${co2(190, 72, k >= 2 ? "rouge" : "c")}${co2(258, 118)}
      ${k >= 3 ? infrarouge(214, 86, 3, 1) : ""}
      ${k >= 1 ? '<text class="petit rouge" x="230" y="182" text-anchor="middle">le sol chaud rayonne</text>' : '<text class="petit doux" x="230" y="182" text-anchor="middle">le sol reçoit la lumière</text>'}`;
}
// Cent cases pour l'air sec : 78 de diazote, 21 de dioxygène, une d'argon. Le dioxyde de carbone,
// 0,04 %, tient dans un petit carré rouge, le 25e d'une case.
function cent(i) {
  const x = 14 + 14 * (i % 10), y = 26 + 14 * Math.floor(i / 10);
  return `<rect class="${i < 78 ? "bleu" : i < 99 ? "vert" : "gris"}" x="${x}" y="${y}" width="12" height="12"/>`;
}
const L_AIR_EN_CENT_CASES = {
  type: "dessin",
  vue: [320, 190],
  alt: "Un carré de cent cases pour l'air sec : 78 cases bleues de diazote, 21 vertes de dioxygène, une grise d'argon. Dans un coin de la case grise, un minuscule carré rouge : le dioxyde de carbone, 0,04 %.",
  svg: `
      ${Array.from({ length: 100 }, (_, i) => cent(i)).join("")}
      <rect class="rouge" x="140.6" y="152.6" width="2.4" height="2.4"/>
      <rect class="bleu" x="166" y="34" width="12" height="12"/><text class="petit" x="184" y="45">diazote : 78 %</text>
      <rect class="vert" x="166" y="62" width="12" height="12"/><text class="petit" x="184" y="73">dioxygène : 21 %</text>
      <rect class="gris" x="166" y="90" width="12" height="12"/><text class="petit" x="184" y="101">argon : 0,9 %</text>
      <rect class="rouge" x="170" y="122" width="4" height="4"/><text class="petit rouge" x="184" y="129">dioxyde de carbone :</text>
      <text class="petit rouge" x="184" y="147">0,04 %</text>
      <text class="petit doux" x="160" y="184" text-anchor="middle">l'air sec, en cent cases</text>`,
};

// chaud16 « Ce qui ne s'épuise pas » (15 décembre 2026, au matin : la 6e) : cinq ressources en énergie, la chaîne
// énergétique d'un panneau solaire (avec maillon() et fleche(), plus haut), et le dioxyde de carbone de chaque kWh.
const CINQ_RESSOURCES = `<circle class="jaune" cx="34" cy="56" r="20"/>
      <path class="t epais" d="M96 92V54"/>
      <path class="c" d="M96 54L92 22H100Z"/>
      <path class="c" d="M96 54L68 68L72 74Z"/>
      <path class="c" d="M96 54L124 68L120 74Z"/>
      <path class="eau" d="M160 26c10 16 16 24 16 34a16 16 0 0 1 -32 0c0 -10 6 -18 16 -34Z"/>
      <rect class="gris" x="220" y="64" width="8" height="28"/>
      <circle class="vert" cx="224" cy="50" r="18"/>
      <rect class="gris" x="272" y="38" width="32" height="54" rx="5"/>
      <path class="t" d="M272 56h32M272 74h32"/>
      <text class="petit" x="34" y="114" text-anchor="middle">Soleil</text>
      <text class="petit" x="96" y="114" text-anchor="middle">vent</text>
      <text class="petit" x="160" y="114" text-anchor="middle">eau</text>
      <text class="petit" x="224" y="114" text-anchor="middle">bois</text>
      <text class="petit" x="288" y="114" text-anchor="middle">pétrole</text>`;
const CHAINE_DU_PANNEAU = `${maillon(8, 72, "Soleil", "jaune")}
      ${fleche(84, 90, 120, 90, "t-accent")}
      ${maillon(124, 86, "panneau")}
      ${fleche(214, 90, 246, 90, "t-accent")}
      ${maillon(250, 64, "lampe")}
      <text class="petit" x="102" y="134" text-anchor="middle">lumineuse</text>
      <text class="petit" x="230" y="134" text-anchor="middle">électrique</text>
      <text class="petit doux" x="160" y="172" text-anchor="middle">la lampe rend de la lumière, et un peu de chaleur</text>`;

// ---- Le travail qui chauffe (P5, 19 décembre 2026) ------------------------------------------------
// Le mode « travail » du monde de la matière (src/ateliers/mondes/travail-et-capteur.js) : le curseur compte les chutes du
// poids, de 0 à 20 ; il part au cran « cran ».
function auTravail(donnee, { cran = 0, reglages, objectif, alt }) {
  const { x, y } = departDuTravailEtDuCapteur(cran);
  const figure = { type: "atelier", monde: "matiere", vue: [320, 280], matiere: donnee, corps: [{ id: "c", forme: "disque", x, y, r: 11, classe: "p", nom: "les chutes" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  chaud1: {
    accroche: [
      "Un bol d'eau attend sur la table. Tu rentres d'une bataille de boules de neige et tu y trempes la main : « Elle est chaude ! »",
      "Ta sœur sort d'un bain bien chaud. Elle y trempe la main à son tour : « Elle est froide ! »",
      "Alors, l'eau du bol : chaude ou froide ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Un bol d'eau. À gauche, une main froide, en bleu, y trempe : « Chaude ! ». À droite, une main chaude, en rouge, y trempe aussi : « Froide ! ».",
      svg: `<ellipse class="eau" cx="160" cy="98" rx="52" ry="7"/>
      <rect class="bleu" x="-9" y="-32" width="18" height="64" rx="9" transform="translate(134 80) rotate(-25)"/>
      <rect class="rouge" x="-9" y="-32" width="18" height="64" rx="9" transform="translate(186 80) rotate(25)"/>
      <path class="c" d="M108 98Q160 110 212 98Q212 148 160 148Q108 148 108 98Z"/>
      <text class="petit bleu" x="52" y="62" text-anchor="middle">main froide</text>
      <text class="gras" x="52" y="82" text-anchor="middle">« Chaude ! »</text>
      <text class="petit rouge" x="268" y="62" text-anchor="middle">main chaude</text>
      <text class="gras" x="268" y="82" text-anchor="middle">« Froide ! »</text>
      <text class="petit doux" x="160" y="164" text-anchor="middle">le bol d'eau</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Chaude : c'est toi qui as raison" },
        { id: "b", texte: "Froide : c'est ta sœur qui a raison" },
        { id: "c", texte: "La main ne peut pas le dire" },
      ],
      bonne: "c",
      relectures: {
        a: "Pour ta main gelée, oui. Mais ta sœur sent le contraire, dans le même bol, au même moment. L'eau n'a pas changé entre vous deux. Il faut autre chose qu'une main pour trancher.",
        b: "Pour sa main sortie du bain, oui. Mais toi, tu sens le contraire, dans le même bol, au même moment. L'eau n'a pas changé entre vous deux. Il faut autre chose qu'une main pour trancher.",
        c: "Gagné. Chaque main compare l'eau à elle-même : la tienne sort de la neige, celle de ta sœur sort du bain. Pour trancher, il faut un instrument qui ne sort ni de l'une ni de l'autre.",
      },
    },
    gestes: [
      {
        bouton: "Plonger un thermomètre",
        figure: thermometre(0, 50, 5, [{ x: 30, texte: "l'eau du bol", classe: "rouge" }], "Un thermomètre debout, gradué de 0 à 50 degrés. L'eau du bol est à 30."),
        texte: "Le thermomètre indique 30 degrés, pour toi comme pour ta sœur. Chaud et froid sont des impressions : la main compare l'eau à elle-même. Le thermomètre, lui, mesure la température : un nombre, le même pour tout le monde.",
      },
      {
        bouton: "Voir les deux repères",
        figure: thermometre(
          0,
          100,
          5,
          [{ x: 0, texte: "la glace fond", classe: "bleu" }, { x: 30, texte: "l'eau du bol" }, { x: 100, texte: "l'eau bout", classe: "rouge" }],
          "Un thermomètre debout, gradué de 0 à 100 degrés. À 0, la glace fond. À 30, l'eau du bol. À 100, l'eau bout.",
          2,
        ),
        texte: "La température se mesure en degrés Celsius, qu'on écrit °C. Deux repères : 0 °C quand la glace fond, 100 °C quand l'eau bout. L'eau du bol, à 30 °C, est tiède : entre les deux, plus près de la glace qui fond que de l'eau qui bout.",
      },
    ],
    aRefaire: "Avec un thermomètre de cuisine ou de bain, mesure l'eau froide du robinet, puis l'air de ta chambre. Avant chaque mesure, trempe la main ou sens l'air, et parie sur le nombre.",
    defis: [
      {
        type: "nombre",
        consigne: "Ce thermomètre est accroché dans une chambre. Quelle température indique le point rouge ?",
        figure: thermometre(0, 40, 2, [{ x: 18, texte: "?", classe: "rouge" }], "Un thermomètre debout, de 0 à 40 degrés, avec un nombre écrit tous les 10 degrés et quatre graduations entre deux nombres. Un point rouge est posé une graduation sous le 20.", 5),
        attendu: 18,
        unite: "°C",
        reussi: "Oui. Entre 10 et 20, quatre graduations font cinq petits pas : chacun vaut 2 degrés. Une graduation sous le 20, c'est 18 °C.",
        rate: "Cherche d'abord combien de degrés vaut un petit pas : compte les pas entre 10 et 20.",
        indices: {
          "19": "Tu as compté 1 degré par graduation. Compte les petits pas entre 10 et 20 : il y en a cinq, donc chacun vaut 2 degrés.",
          "22": "Le bon écart, mais du mauvais côté : le point est sous le 20, pas au-dessus.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces quatre températures, de la plus froide à la plus chaude.",
        elements: [
          { id: "a", texte: "L'eau qui bout" },
          { id: "b", texte: "Un congélateur, à −18 °C" },
          { id: "c", texte: "La glace qui fond" },
          { id: "d", texte: "Une chambre, à 19 °C" },
        ],
        ordre: ["b", "c", "d", "a"],
        reussi: "Oui. −18 °C au congélateur, 0 °C pour la glace qui fond, 19 °C dans la chambre, 100 °C pour l'eau qui bout.",
        rate: "Sers-toi des deux repères : la glace fond à 0 °C, l'eau bout à 100 °C. Et sous zéro, il fait plus froid qu'à zéro.",
      },
      {
        type: "choix",
        consigne: "Le matin, pieds nus, tu marches sur le carrelage : il te semble froid. Puis sur le tapis : il te semble tiède. Les deux sont dans la même pièce depuis la veille. On pose un thermomètre sur chacun. Que lit-on ?",
        reponses: [
          { id: "a", texte: "Moins sur le carrelage que sur le tapis" },
          { id: "b", texte: "La même température sur les deux" },
          { id: "c", texte: "Plus sur le carrelage que sur le tapis" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est ce que disent tes pieds, mais ce n'est qu'une impression. Le carrelage et le tapis ont passé la nuit dans la même pièce. Que mesure le thermomètre ?",
          b: "Oui. Après une nuit dans la même pièce, ils sont à la même température. Le carrelage semble froid parce qu'il prend la chaleur de ton pied plus vite que le tapis. Le pied donne une impression, le thermomètre une mesure.",
          c: "Ni plus, ni moins. Le carrelage et le tapis ont passé la nuit dans la même pièce. Tes pieds donnent une impression : que mesure le thermomètre ?",
        },
      },
    ],
    mots: [
      { mot: "La température", texte: "Ce que mesure le thermomètre : un nombre, le même pour tout le monde." },
      { mot: "Le degré Celsius", texte: "L'unité de température, qu'on écrit °C. Deux repères : 0 °C quand la glace fond, 100 °C quand l'eau bout." },
      { mot: "Une impression", texte: "Ce que sent la peau. Chaud et froid sont des impressions : la même eau semble chaude à une main et froide à une autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud2: {
    accroche: [
      "Une voie ferrée, en hiver. Les rails d'acier sont posés bout à bout.",
      "Entre deux rails, on a laissé un petit espace, large comme un doigt.",
      "En plein été, quand le soleil chauffe la voie, que devient cet espace ?",
    ],
    figure: rails(16, false, "Deux rails vus de côté, posés bout à bout sur leurs traverses, en hiver. Entre les deux, un petit espace."),
    pari: {
      reponses: [
        { id: "a", texte: "Il se referme presque" },
        { id: "b", texte: "Il ne change pas : l'acier est trop dur pour bouger" },
        { id: "c", texte: "Il s'agrandit : les rails rétrécissent au soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En été, l'espace se referme presque. Reste à voir ce qui a bougé.",
        b: "L'acier est dur, et pourtant il bouge : très peu, sans bruit, sans que personne le pousse. Regarde la même voie en été.",
        c: "C'est l'inverse : au soleil, l'espace devient plus petit. Regarde la même voie en été.",
      },
    },
    gestes: [
      {
        bouton: "Passer à l'été",
        figure: rails(3, true, "Les mêmes rails en été, sous le soleil. Chacun s'est allongé : l'espace entre les deux est presque refermé."),
        texte: "L'espace s'est presque refermé. Personne n'a poussé les rails : en chauffant, chacun s'est allongé un tout petit peu. L'hiver, ils raccourcissent et l'espace se rouvre. Presque tous les matériaux s'allongent quand ils chauffent.",
      },
      {
        bouton: "Mesurer l'allongement",
        figure: {
          type: "tableau",
          entetes: ["Longueur d'acier", "Elle s'allonge de"],
          lignes: [["1 mètre", "un demi-millimètre"], ["100 mètres", "5 centimètres"]],
          surligner: [[1, 1]],
          alt: "Un tableau : un mètre d'acier s'allonge d'un demi-millimètre ; cent mètres d'acier s'allongent de 5 centimètres.",
        },
        texte: "Entre un jour de gel, à 0 °C, et un jour de grand soleil où le rail monte à 40 °C, un mètre d'acier s'allonge d'un demi-millimètre environ. C'est peu. Mais 100 mètres s'allongent de 5 centimètres. Sans espace, les rails se pousseraient et la voie se tordrait.",
      },
    ],
    aRefaire: "En passant sur un pont, cherche une fente en travers de la chaussée, souvent bordée de dents de métal qui s'emboîtent : c'est un espace laissé exprès, pour que le pont puisse s'allonger.",
    defis: [
      {
        type: "choix",
        consigne: "Un pont en acier a un espace à chaque bout, pour pouvoir s'allonger. Quand cet espace est-il le plus large ?",
        reponses: [
          { id: "a", texte: "En été, en plein soleil" },
          { id: "b", texte: "En hiver, par grand froid" },
          { id: "c", texte: "Il a toujours la même largeur" },
        ],
        bonne: "b",
        relectures: {
          a: "En été, le pont est chaud : il est plus long, et il prend sur l'espace. Cherche le moment où le pont est le plus court.",
          b: "Oui. Par grand froid, le pont est le plus court : il laisse le plus de place à chaque bout.",
          c: "Le pont change de longueur avec la chaleur, donc l'espace change aussi. Quand le pont est-il le plus court ?",
        },
      },
      {
        type: "nombre",
        consigne: "Entre l'hiver et l'été, 100 mètres d'acier s'allongent de 5 centimètres. De combien de centimètres grandit une tour en acier haute de 300 mètres ?",
        attendu: 15,
        unite: "cm",
        reussi: "Oui. 300 mètres, c'est trois fois 100 mètres : 3 × 5 = 15 centimètres. Et personne ne la voit bouger.",
        rate: "300 mètres, c'est combien de fois 100 mètres ? Chaque morceau de 100 mètres s'allonge de 5 centimètres.",
        indices: {
          "5": "5 centimètres, c'est pour 100 mètres seulement. La tour en fait 300 : chaque morceau de 100 mètres s'allonge.",
          "300": "300, c'est la hauteur de la tour, en mètres. On cherche de combien elle s'allonge, en centimètres.",
        },
      },
      {
        type: "choix",
        consigne: "Le couvercle en métal d'un bocal en verre est coincé. Un adulte passe le couvercle sous l'eau chaude. Le métal s'allonge plus que le verre. Qu'arrive-t-il au couvercle ?",
        reponses: [
          { id: "a", texte: "Il serre le bocal encore plus fort" },
          { id: "b", texte: "Rien : un si petit allongement ne compte pas" },
          { id: "c", texte: "Il devient un peu plus large et se desserre" },
        ],
        bonne: "c",
        relectures: {
          a: "Un couvercle qui chauffe s'allonge dans tous les sens : son tour grandit, il ne rétrécit pas. Que fait un anneau qui grandit autour d'un bocal ?",
          b: "C'est peu, mais ici cela suffit : un couvercle tient à presque rien. Le métal chauffe et son tour grandit. Que se passe-t-il alors ?",
          c: "Oui. Le couvercle chauffe, son tour grandit un tout petit peu, plus que le verre : il ne serre plus. C'est peu, mais cela suffit.",
        },
      },
    ],
    mots: [
      { mot: "La dilatation", texte: "Un matériau qui chauffe prend un peu plus de place : il s'allonge. Quand il refroidit, il raccourcit." },
      { mot: "Le joint de dilatation", texte: "L'espace qu'on laisse exprès entre deux rails ou deux morceaux de pont, pour qu'ils puissent s'allonger sans se pousser." },
      { mot: "Peu, mais pas rien", texte: "Un mètre d'acier s'allonge d'une fraction de millimètre. Cent mètres s'allongent de plusieurs centimètres." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud3: {
    accroche: [
      "Un verre rempli de glaçons, avec un peu d'eau, dans une cuisine où il fait 20 °C. On remue : le thermomètre plongé dedans indique 0 °C.",
      "On attend, en remuant de temps en temps. La moitié des glaçons a fondu.",
      "Qu'indique alors le thermomètre ?",
    ],
    figure: verre(HUIT_GLACONS, "Un verre rempli de glaçons et d'eau, avec un thermomètre plongé dedans. La cuisine est à 20 °C. Le thermomètre indique 0 °C."),
    pari: {
      reponses: [
        { id: "a", texte: "Environ 10 °C : la moitié du chemin" },
        { id: "b", texte: "Toujours 0 °C" },
        { id: "c", texte: "Presque 20 °C, comme la cuisine" },
      ],
      bonne: "b",
      relectures: {
        a: "L'idée est naturelle : la moitié de la glace a fondu, donc la moitié du chemin serait faite. Et pourtant le thermomètre n'a pas bougé. Regarde.",
        b: "Gagné. Le thermomètre n'a pas bougé d'un degré. Reste à comprendre où est passée la chaleur de la cuisine.",
        c: "La cuisine réchauffe bien le verre, tu as raison. Et pourtant le thermomètre n'a pas bougé. Regarde.",
      },
    },
    gestes: [
      {
        bouton: "Lire le thermomètre",
        figure: verre(QUATRE_GLACONS, "Le même verre, plus tard : il reste la moitié des glaçons, qui flottent. Le thermomètre indique toujours 0 °C."),
        texte: "Toujours 0 °C. Pendant tout ce temps, la cuisine a pourtant donné de la chaleur au verre. Cette chaleur n'a pas fait monter la température : elle a fait fondre la glace.",
      },
      {
        bouton: "Attendre le dernier glaçon",
        figure: courbe(
          `<line class="d" x1="190" y1="120" x2="190" y2="152"/>
      <text class="petit" x="190" y="168" text-anchor="middle">dernier glaçon</text>
      <text class="petit doux" x="120" y="108" text-anchor="middle">il reste de la glace</text>
      <text class="petit doux" x="262" y="98" text-anchor="middle">tout a fondu</text>`,
          "La température du verre au fil du temps. La ligne reste plate, à 0 °C, tant qu'il reste de la glace. Après le dernier glaçon, elle monte vers 20 °C.",
        ),
        texte: "Tant qu'il reste de la glace, le mélange reste à 0 °C : la ligne est plate. Quand le dernier glaçon a disparu, la chaleur n'a plus rien à faire fondre. Alors seulement la température monte, jusqu'à celle de la cuisine.",
      },
    ],
    aRefaire: "Remplis un verre de glaçons, ajoute un peu d'eau froide et remue. Plonge un thermomètre de cuisine et note la température toutes les dix minutes, en remuant avant chaque mesure. Continue un peu après le dernier glaçon.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche tous les mélanges qui sont à 0 °C.",
        elements: [
          { id: "a", texte: "De la glace pilée et de l'eau, bien remuées" },
          { id: "b", texte: "De l'eau froide du robinet, sans glace" },
          { id: "c", texte: "De la neige qui fond dans un seau, avec son eau" },
          { id: "d", texte: "Un verre dont les glaçons ont fondu depuis une heure" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Glace pilée ou neige, c'est de la glace : tant qu'il en reste dans l'eau, le mélange est à 0 °C. Sans glace, l'eau prend peu à peu la température de la pièce.",
        rate: "Cherche les mélanges où il reste de la glace. La neige, c'est aussi de la glace.",
      },
      {
        type: "choix",
        consigne: "Un verre de glaçons et d'eau se réchauffe dans une cuisine. Voici sa température au fil du temps. À quel moment le dernier glaçon a-t-il fini de fondre ?",
        figure: courbe(
          `<circle class="e" cx="120" cy="120" r="5"/>
      <text class="gras" x="120" y="108" text-anchor="middle">A</text>
      <circle class="e" cx="190" cy="120" r="5"/>
      <text class="gras" x="200" y="140">B</text>
      <circle class="e" cx="231" cy="67" r="5"/>
      <text class="gras" x="244" y="86">C</text>`,
          "La température d'un verre au fil du temps : une ligne plate à 0 °C, puis une montée vers 20 °C. Le point A est sur la ligne plate, le point B au coin où la montée commence, le point C sur la montée.",
        ),
        reponses: [
          { id: "a", texte: "Au point A" },
          { id: "b", texte: "Au point B" },
          { id: "c", texte: "Au point C" },
        ],
        bonne: "b",
        relectures: {
          a: "En A, la ligne est encore plate : le mélange est à 0 °C, il reste de la glace. Cherche l'endroit où la ligne cesse d'être plate.",
          b: "Oui. Jusqu'en B, la ligne est plate : il reste de la glace. À partir de B, la température monte : il n'y a plus rien à faire fondre.",
          c: "En C, la température monte déjà depuis un moment : la glace a disparu avant. Cherche l'endroit où la ligne cesse d'être plate.",
        },
      },
      {
        type: "choix",
        consigne: "Deux verres d'eau et de glaçons, remués depuis un bon moment. Dans le premier, il reste 3 glaçons. Dans le second, il en reste 12. Lequel est le plus froid ?",
        reponses: [
          { id: "a", texte: "Celui aux 12 glaçons : plus de glace, plus de froid" },
          { id: "b", texte: "Celui aux 3 glaçons" },
          { id: "c", texte: "Aucun : ils sont tous les deux à 0 °C" },
        ],
        bonne: "c",
        relectures: {
          a: "Plus de glace, c'est du froid pour plus longtemps, pas une eau plus froide. Tant qu'il reste de la glace, à quelle température est le mélange ?",
          b: "Moins de glaçons ne rend pas l'eau plus froide. Tant qu'il reste de la glace, à quelle température est le mélange ?",
          c: "Oui. Tant qu'il reste de la glace, le mélange est à 0 °C, avec 3 glaçons comme avec 12. Le verre aux 12 glaçons restera seulement froid plus longtemps.",
        },
      },
    ],
    mots: [
      { mot: "La fusion", texte: "Le passage de la glace à l'eau liquide. La glace fond à 0 °C." },
      { mot: "Le palier", texte: "Le moment où la température ne bouge plus alors que la chaleur arrive toujours. Sur la courbe, c'est une ligne plate." },
      { mot: "Chaleur et température", texte: "Ce n'est pas la même chose. Le verre reçoit de la chaleur tout le temps, mais sa température ne monte pas tant que la glace fond." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud4: {
    accroche: [
      "Deux verres de la même taille, remplis pareil. Dans l'un, de l'eau à 20 °C. Dans l'autre, de l'eau à 40 °C.",
      "On verse les deux dans un saladier, et on remue.",
      "Quelle température indique le thermomètre plongé dans le saladier ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 160],
      alt: "Deux verres de la même taille : à gauche de l'eau à 20 °C, à droite de l'eau à 40 °C. Deux flèches les mènent vers un saladier, au milieu, marqué d'un point d'interrogation.",
      svg: `<rect class="bleu" x="41" y="50" width="48" height="59" opacity="0.5"/>
      <path class="t" d="M40 34V110H90V34"/>
      <text class="gras bleu" x="65" y="130" text-anchor="middle">20 °C</text>
      <text class="petit doux" x="65" y="146" text-anchor="middle">eau froide</text>
      <rect class="rouge" x="231" y="50" width="48" height="59" opacity="0.5"/>
      <path class="t" d="M230 34V110H280V34"/>
      <text class="gras rouge" x="255" y="130" text-anchor="middle">40 °C</text>
      <text class="petit doux" x="255" y="146" text-anchor="middle">eau chaude</text>
      <path class="c" d="M112 70H208Q208 114 160 114Q112 114 112 70Z"/>
      <text class="gras" x="160" y="98" text-anchor="middle">?</text>
      <text class="petit doux" x="160" y="146" text-anchor="middle">le saladier</text>
      ${fleche(96, 36, 124, 60, "t-bleu")}
      ${fleche(224, 36, 196, 60, "t-rouge")}`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "60 °C : les deux s'ajoutent" },
        { id: "b", texte: "40 °C : c'est le chaud qui gagne" },
        { id: "c", texte: "30 °C : entre les deux" },
      ],
      bonne: "c",
      relectures: {
        a: "Les litres s'ajoutent, pas les degrés : deux eaux tièdes ne font pas une eau brûlante. Regarde ce que devient chacune.",
        b: "L'eau chaude ne gagne pas : elle donne de sa chaleur à l'eau froide, et elle se refroidit en la donnant. Regarde.",
        c: "Gagné. 30 °C, juste entre 20 et 40. Regarde comment les deux eaux y arrivent.",
      },
    },
    gestes: [
      {
        bouton: "Verser et remuer",
        figure: {
          type: "droite",
          verticale: true,
          de: 10,
          a: 50,
          pas: 5,
          marques: [{ x: 20, texte: "eau froide", classe: "bleu" }, { x: 30, texte: "le mélange" }, { x: 40, texte: "eau chaude", classe: "rouge" }],
          sauts: [{ de: 20, a: 30, texte: "+10" }, { de: 40, a: 30, texte: "−10" }],
          alt: "Un thermomètre debout, de 10 à 50 degrés. L'eau froide part de 20 et monte de 10. L'eau chaude part de 40 et descend de 10. Le mélange est à 30.",
        },
        texte: "Le thermomètre indique 30 °C. L'eau chaude s'est refroidie de 10 degrés, l'eau froide s'est réchauffée de 10 degrés : elles finissent à la même température. Comme il y avait autant de l'une que de l'autre, c'est pile au milieu.",
      },
      {
        bouton: "Suivre la chaleur",
        figure: null,
        texte: "La chaleur est passée de l'eau chaude vers l'eau froide, jamais dans l'autre sens. L'échange s'arrête quand tout est à la même température : il n'y a plus ni plus chaud ni plus froid.",
      },
    ],
    aRefaire: "Avec un adulte : remplis un verre d'eau froide et un verre pareil d'eau chaude du robinet. Mesure chacun avec un thermomètre de cuisine, puis parie sur le mélange. Verse les deux dans un saladier, remue et mesure.",
    defis: [
      {
        type: "nombre",
        consigne: "On mélange un verre d'eau à 10 °C et un verre de la même taille à 40 °C. Quelle est la température du mélange ?",
        attendu: 25,
        unite: "°C",
        reussi: "Oui. À parts égales, c'est pile au milieu. Entre 10 et 40, il y a 30 degrés d'écart : 15 de chaque côté. 10 + 15 = 25 °C.",
        rate: "À parts égales, le mélange finit pile au milieu. Quel nombre est à la même distance de 10 et de 40 ?",
        indices: {
          "50": "Tu as ajouté les deux températures. Mais le mélange ne peut pas être plus chaud que l'eau la plus chaude : cherche le milieu.",
          "30": "30, c'est l'écart entre 10 et 40. Le milieu est à la moitié de cet écart au-dessus de 10.",
        },
      },
      {
        type: "choix",
        consigne: "Cette fois, on mélange deux verres d'eau à 20 °C et un seul verre d'eau à 50 °C, tous de la même taille. Où finit la température du mélange ?",
        reponses: [
          { id: "a", texte: "Pile au milieu : 35 °C" },
          { id: "b", texte: "Plus près de 20 °C que de 50 °C" },
          { id: "c", texte: "Plus près de 50 °C que de 20 °C" },
        ],
        bonne: "b",
        relectures: {
          a: "Pile au milieu, c'est quand il y a autant d'eau chaude que d'eau froide. Ici, il y a deux fois plus d'eau froide. De quel côté cela tire-t-il ?",
          b: "Oui. Il y a deux fois plus d'eau froide : elle tire le mélange de son côté. Il finit à 30 °C, plus près de 20 que de 50.",
          c: "L'eau chaude ne compte pas plus que l'autre. Et ici, il y a deux fois plus d'eau froide. De quel côté cela tire-t-il ?",
        },
      },
      {
        type: "nombre",
        consigne: "On mélange un verre d'eau à 18 °C et un autre verre d'eau à 18 °C. Quelle est la température du mélange ?",
        attendu: 18,
        unite: "°C",
        reussi: "Oui. Les deux eaux sont déjà à la même température : aucune n'a de chaleur à donner à l'autre. Le mélange reste à 18 °C.",
        rate: "Y a-t-il ici une eau plus chaude que l'autre ? Sans plus chaud ni plus froid, rien ne change.",
        indices: {
          "36": "Les degrés ne s'ajoutent pas : deux eaux fraîches ne font pas une eau chaude. Y a-t-il ici une eau plus chaude que l'autre ?",
          "9": "Rien ne se partage ici : les deux eaux sont déjà à la même température. Aucune ne réchauffe ni ne refroidit l'autre.",
        },
      },
    ],
    mots: [
      { mot: "L'équilibre thermique", texte: "Le moment où tout est à la même température. La chaleur n'a plus de raison de passer de l'un à l'autre." },
      { mot: "Du chaud vers le froid", texte: "La chaleur passe toujours de ce qui est plus chaud vers ce qui est plus froid, jusqu'à l'égalité des températures." },
      { mot: "Pile au milieu", texte: "Quand on mélange autant d'eau chaude que d'eau froide, la température finit juste entre les deux : 20 °C et 40 °C donnent 30 °C." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud5: {
    accroche: [
      "Une cuillère en inox et une cuillère en bois trempent dans la même soupe brûlante, à 80 °C. Seul le bout de chaque manche dépasse.",
      "Cinq minutes plus tard, tu veux les sortir, et tu attrapes chaque manche à pleine main.",
      "Lequel te brûle ?",
    ],
    figure: barre({ alt: "Une barre d'inox vue de côté, dont le bout gauche trempe dans un bol de soupe à 80 °C. Une sonde, qu'on traîne le long de la barre, lit la température. Le temps passe en haut à droite." }),
    pari: {
      reponses: [
        { id: "a", texte: "Les deux : c'est la même soupe" },
        { id: "b", texte: "L'inox seulement" },
        { id: "c", texte: "Le bois seulement" },
      ],
      bonne: "b",
      relectures: {
        a: "Même soupe, oui, mais la chaleur ne monte pas pareil dans les deux manches. Dans l'inox, elle grimpe vite ; dans le bois, elle reste coincée près de la soupe. Regarde la sonde.",
        b: "Gagné. Le manche en inox brûle, celui en bois reste tiède. La chaleur a voyagé dans le métal, de proche en proche. Reste à voir comment, et à quelle vitesse.",
        c: "C'est l'inverse : le bois garde la chaleur près de la soupe, c'est l'inox qui la laisse grimper jusqu'à ta main. Regarde la sonde.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la chaleur dans l'inox",
        figure: barre({ alt: "La même barre d'inox et sa sonde. Le bout qui trempe est rouge, le reste bleuit peu à peu vers la droite : la chaleur avance avec le temps." }),
        texte: "Traîne la sonde le long de la cuillère : l'atelier fait passer le temps dix fois plus vite. La chaleur avance dans le métal de proche en proche, chaque grain de matière secouant son voisin : c'est la conduction. Au bout de cinq minutes, à 5 cm de la soupe, l'inox est déjà à près de 40 °C.",
      },
      {
        bouton: "Changer de matière",
        figure: barre({ reglages: [MATIERES], alt: "La même barre, avec un réglage : inox, cuivre ou bois. Le cuivre rougit sur toute sa longueur, le bois reste bleu presque jusqu'à la soupe." }),
        texte: "Le cuivre conduit encore mieux que l'inox : en cinq minutes, le manche entier est chaud. Le bois conduit très mal : à 2 cm de la soupe, il est à peine tiède. Les métaux sont de bons conducteurs ; le bois, la laine, le plastique et l'air immobile sont des isolants.",
      },
      {
        bouton: "Chauffer sans toucher",
        figure: SANS_TOUCHER,
        texte: "La chaleur a deux autres chemins. Au-dessus du radiateur, l'air chaud monte et l'air froid prend sa place : elle voyage avec l'air qui circule, c'est la convection. Et le Soleil chauffe ta joue à travers le vide de l'espace, sans rien toucher : c'est le rayonnement, de la lumière, visible ou non.",
      },
    ],
    aRefaire: "Avec un adulte : plonge une cuillère en inox et une cuillère en bois dans un bol d'eau chaude du robinet, le manche en l'air. Toutes les deux minutes, touche le bout de chaque manche. Lequel chauffe en premier, et de combien de minutes ?",
    defis: [
      {
        type: "atelier",
        consigne: "Une poêle a un manche qui ne doit jamais brûler la main. Choisis la matière qui garde le bout froid, puis amène la sonde au bout du manche.",
        figure: barre({
          reglages: [MATIERES], cibles: [BOUT_DU_MANCHE],
          objectif: { corps: "sonde", cible: "bout", mode: "passer", reglages: { matiere: 0.15 } },
          alt: "La barre chauffée, son réglage de matière, et une cible au bout droit du manche.",
        }),
        reussi: "Oui. Le bois est un isolant : la chaleur y avance si lentement que le bout du manche reste froid, même après dix minutes. Dans l'inox, il aurait fini par brûler ; dans le cuivre, en deux minutes.",
        rate: "Regarde la sonde au bout du manche avec chaque matière, en laissant passer quelques minutes : il en est une où elle ne monte presque pas.",
      },
      {
        type: "cocher",
        consigne: "Coche ce qui transporte la chaleur par conduction : de proche en proche, dans la matière, par contact.",
        elements: [
          { id: "a", texte: "Le manche de la casserole qui chauffe" },
          { id: "b", texte: "Le soleil sur ta peau" },
          { id: "c", texte: "Le carrelage froid sous tes pieds nus" },
          { id: "d", texte: "L'air chaud qui monte au-dessus d'un radiateur" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le manche et le carrelage touchent ce qu'ils chauffent ou refroidissent : conduction. Le soleil chauffe sans toucher : rayonnement. L'air qui monte emporte la chaleur avec lui : convection.",
        rate: "La conduction demande un contact : la chaleur passe de proche en proche dans la matière. Cherche ce qui touche.",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans le tiroir, depuis la veille, une cuillère en inox et une cuillère en bois. Tu les poses l'une après l'autre sur ta joue : l'inox semble froid, le bois non. Que dit un thermomètre ?",
        reponses: [
          { id: "a", texte: "L'inox est plus froid que le bois" },
          { id: "b", texte: "Les deux sont à la même température" },
          { id: "c", texte: "Le bois est plus froid, mais on ne le sent pas" },
        ],
        bonne: "b",
        relectures: {
          a: "Ta joue le croit, mais les deux ont passé la nuit dans le même tiroir. L'inox prend la chaleur de ta joue très vite, parce qu'il conduit bien : c'est ça que ta joue sent, pas une température.",
          b: "Oui. Même tiroir, même température. L'inox conduit bien : il pompe vite la chaleur de ta joue, et ta joue dit « froid ». La peau ne mesure pas la température, elle sent la chaleur qui part.",
          c: "Non : même tiroir, même température. Ce que ta joue sent, c'est la vitesse à laquelle sa chaleur s'en va, et l'inox la prend vite. Le bois, isolant, la laisse sur place.",
        },
      },
    ],
    mots: [
      { mot: "La conduction", texte: "La chaleur avance dans la matière de proche en proche, sans que rien ne bouge : le manche de la cuillère. Les métaux conduisent bien ; le bois, la laine et l'air immobile sont des isolants." },
      { mot: "La convection", texte: "Un liquide ou un gaz chaud monte et emporte sa chaleur avec lui, pendant que le froid descend : l'eau de la casserole, l'air au-dessus du radiateur." },
      { mot: "Le rayonnement", texte: "La chaleur voyage en lumière, visible ou non, sans rien toucher : le Soleil, la braise, le four à infrarouge. C'est ainsi qu'elle traverse le vide." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud6: {
    accroche: [
      "Midi, à la plage. Le sable te brûle les pieds : 50 °C. Tu cours te jeter dans la mer : 20 °C, fraîche.",
      "Pourtant le même soleil chauffe les deux depuis le matin, avec la même force.",
      "Pourquoi l'eau a-t-elle si peu chauffé ?",
    ],
    figure: soleil({ alt: "Un soleil qu'on traîne du matin au soir, au-dessus de deux bacs : un kilo de sable, un kilo d'eau. Un thermomètre à côté de chaque bac. En haut à droite, la chaleur reçue et les deux températures." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle renvoie le soleil : elle reçoit moins de chaleur" },
        { id: "b", texte: "Un kilo d'eau demande bien plus de chaleur qu'un kilo de sable" },
        { id: "c", texte: "Elle a chauffé autant, mais le chaud est parti au fond" },
      ],
      bonne: "b",
      relectures: {
        a: "L'eau renvoie un peu de lumière, le sable clair aussi. Ce n'est pas là que ça se joue : donne la même chaleur à un kilo de chaque, et regarde les thermomètres.",
        b: "Gagné. L'eau a une grande capacité thermique : pour la faire monter d'un degré, il faut cinq fois plus de chaleur que pour le sable. Et puis la mer est profonde, et lourde.",
        c: "Le fond de la mer est froid, c'est vrai, et ça compte un peu. Mais même un seau d'eau au soleil reste frais à côté du sable. Donne la même chaleur à un kilo de chaque, et regarde.",
      },
    },
    gestes: [
      {
        bouton: "Faire monter le soleil",
        figure: soleil({ alt: "Le soleil, les deux bacs et leurs thermomètres. Au soir, le sable est à 50 °C, l'eau à 25,7 °C." }),
        texte: "Traîne le soleil du matin au soir : chaque bac reçoit 24 kJ au bout du jour. Le kilo de sable monte de 30 °C ; le kilo d'eau, de moins de 6 °C. Élever un kilo d'eau d'un degré demande 4 185 J ; un kilo de sable, environ 800 J, cinq fois moins. C'est la capacité thermique.",
      },
      {
        bouton: "Changer ce qu'il y a dans le bac",
        figure: soleil({ reglages: [BACS, MASSES], alt: "Les mêmes bacs. À droite, deux réglages : eau, huile ou fer, et 1, 10 ou 100 kg." }),
        texte: "L'huile chauffe deux fois plus vite que l'eau, et le fer plus vite encore que le sable : 53 °C de plus au bout du jour. Mets 100 kg d'eau dans le bac : la même chaleur, partagée entre cent fois plus de kilos, la fait monter de 0,06 °C. La mer, elle, pèse mille milliards de milliards de kilos.",
      },
      {
        bouton: "Attendre la nuit",
        figure: {
          type: "tableau",
          entetes: ["", "À midi", "À minuit"],
          lignes: [["Le sable", "50 °C", "15 °C"], ["La mer", "20 °C", "19,5 °C"]],
          surligner: [[1, 2]],
          alt: "Un tableau : le sable passe de 50 °C à midi à 15 °C à minuit ; la mer, de 20 °C à 19,5 °C.",
        },
        texte: "La nuit, tout se renverse : le sable rend vite sa chaleur et tombe à 15 °C, la mer ne perd qu'un demi-degré. Un pays au bord de la mer a des étés moins chauds et des hivers moins froids qu'un pays au milieu des terres : la mer met des mois à se réchauffer, et des mois à se refroidir.",
      },
    ],
    aRefaire: "Un jour de soleil, pose côte à côte deux bols pareils : l'un avec de la terre ou du sable, l'autre avec autant d'eau. Après une heure, mesure chacun avec un thermomètre de cuisine, ou plonge un doigt dans chaque. Refais la mesure le soir, quand le soleil est parti.",
    defis: [
      {
        type: "nombre",
        consigne: "Il faut 4 185 J pour élever 1 kg d'eau de 1 °C. Combien de joules faut-il pour chauffer 2 kg d'eau de 10 °C ?",
        attendu: 83700,
        unite: "J",
        reussi: "Oui. 4 185 J par kilo et par degré : × 2 kilos, × 10 degrés, 83 700 J. Près de 84 kJ pour une casserole à peine tiède : une bouilloire de 2 000 W y met 42 secondes.",
        rate: "Compte par étapes : 4 185 J pour 1 kg et 1 °C. Multiplie par le nombre de kilos, puis par le nombre de degrés.",
        indices: {
          "41850": "C'est pour 1 kg seulement. Il y en a deux.",
          "8370": "C'est pour 1 °C seulement. Il en faut dix.",
          "4185": "C'est pour 1 kg et 1 °C. Multiplie par 2 kilos, puis par 10 degrés.",
        },
      },
      {
        type: "atelier",
        consigne: "Sous le même soleil, trouve ce qui chauffe encore plus vite que le sable. Choisis-le dans le bac de droite, puis amène le soleil jusqu'au soir.",
        figure: soleil({
          reglages: [BACS], cibles: [LE_SOIR],
          objectif: { corps: "soleil", cible: "soir", mode: "passer", reglages: { bac: 450 } },
          alt: "Les deux bacs sous le soleil, avec un seul réglage : ce qu'il y a dans le bac de droite. Une cible marque le soir, au bout du chemin du soleil.",
        }),
        reussi: "Oui. Le fer : 450 J par kilo et par degré, presque deux fois moins que le sable. Au bout du jour, le kilo de fer est à 73 °C, le sable à 50. Un toboggan en métal au soleil, ça brûle.",
        rate: "Regarde les deux thermomètres au bout du jour, avec chaque réglage : il en est un qui dépasse le sable.",
      },
      {
        type: "choix",
        consigne: "Le piège. Midi, à la plage : le sable est à 50 °C, la mer à 20 °C. Depuis le matin, un kilo de sable et un kilo d'eau de surface ont reçu la même lumière du soleil. Lequel a reçu le plus de chaleur ?",
        reponses: [
          { id: "a", texte: "Le sable : il est bien plus chaud" },
          { id: "b", texte: "Autant l'un que l'autre" },
          { id: "c", texte: "L'eau : elle en a pris plus, en silence" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus chaud ne veut pas dire plus de chaleur reçue. La même lumière, le même temps : la même chaleur. Le sable la montre tout de suite en degrés, c'est tout.",
          b: "Oui. Même soleil, même temps : même chaleur reçue. Le sable la transforme en degrés cinq fois plus vite que l'eau. Chaleur et température, ce n'est pas la même chose.",
          c: "Pas plus, pas moins : la même lumière pendant le même temps. L'eau range la chaleur reçue dans sa grande capacité thermique, et le thermomètre bouge à peine.",
        },
      },
    ],
    mots: [
      { mot: "La capacité thermique", texte: "La chaleur qu'il faut pour élever un kilo d'un degré. L'eau : 4 185 J. Le sable : environ 800 J. Le fer : 450 J. Plus elle est grande, plus c'est long à chauffer, et long à refroidir." },
      { mot: "Le joule", texte: "L'unité de la chaleur, et de toute énergie. Il en faut 4 185 pour chauffer un litre d'eau d'un degré : une bouilloire de 2 000 W les fournit en deux secondes." },
      { mot: "La mer qui tempère", texte: "La mer met des mois à se réchauffer et des mois à se refroidir : au bord de la mer, l'été est moins chaud et l'hiver moins froid qu'au milieu des terres." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud7: {
    accroche: [
      "Zoome dans une goutte d'eau, encore et encore, jusqu'à voir ses grains minuscules : les molécules. Elles ne tiennent pas en place.",
      "Chauffe la goutte. Refroidis-la. Regarde-les faire.",
      "Que mesure donc un thermomètre, au fond ?",
    ],
    figure: grains({ alt: "Un thermomètre de −50 à 150 °C, avec une molette qu'on traîne, et une boîte où des molécules d'eau s'agitent d'autant plus que la molette est haute. En haut à droite, température, vitesse, état." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le nombre de molécules dans la goutte" },
        { id: "b", texte: "La vitesse à laquelle les molécules s'agitent" },
        { id: "c", texte: "La chaleur rangée dans la goutte" },
      ],
      bonne: "b",
      relectures: {
        a: "Chauffer la goutte ne change pas son nombre de molécules, et pourtant le thermomètre monte. Regarde ce qu'elles font quand ça chauffe.",
        b: "Gagné. La température mesure l'agitation des molécules : plus elles bougent vite, plus c'est chaud. Reste à les voir faire.",
        c: "La chaleur reçue dépend aussi de la taille de la goutte et de ce qu'elle est : le sable et la mer te l'ont montré. Le thermomètre mesure autre chose. Regarde les molécules.",
      },
    },
    gestes: [
      {
        bouton: "Chauffer et refroidir",
        figure: grains({ alt: "La même boîte de molécules d'eau et sa molette. Sous 0 °C, elles sont rangées et vibrent sur place ; au-dessus de 100 °C, elles volent dans toute la boîte." }),
        texte: "Monte la molette : les molécules filent plus vite. Descends-la : elles ralentissent. Chauffer, c'est les secouer ; refroidir, les calmer. Sous 0 °C, elles se rangent et vibrent : de la glace. Au-dessus de 100 °C, elles s'envolent : de la vapeur. Entre les deux, elles se bousculent : de l'eau.",
      },
      {
        bouton: "Regarder l'air de la pièce",
        figure: grains({ reglages: [MOLECULES], alt: "La même boîte, avec un réglage : des molécules d'eau ou d'air. À 20 °C, l'air est un gaz : elles volent partout, à 502 m/s." }),
        texte: "Dans l'air de la pièce, à 20 °C, les molécules filent à 500 m/s, plus vite qu'un avion de ligne, et se cognent des milliards de fois par seconde. Tu ne les sens pas : minuscules, elles poussent de tous les côtés à la fois. L'atelier les montre bien plus grosses et plus lentes qu'elles ne sont.",
      },
      {
        bouton: "Lâcher un grain de pollen",
        figure: grains({ reglages: [POLLEN], alt: "La boîte de molécules d'eau, avec un réglage : rien, ou un grain de pollen, gros disque jaune bousculé par les molécules, qui danse d'autant plus que c'est chaud." }),
        texte: "Ajoute un grain de pollen, mille fois plus gros que les molécules : leurs chocs le font danser. En 1827, le botaniste Robert Brown voit cette danse au microscope sans la comprendre. En 1905, Einstein l'explique par les molécules, que personne n'avait jamais vues : il en calcule même le nombre.",
      },
    ],
    aRefaire: "Prépare un verre d'eau froide du robinet et, avec un adulte, un verre d'eau chaude. Laisse-les se calmer une minute, puis dépose une goutte de sirop ou d'encre dans chacun, sans remuer. Dans lequel la couleur se répand-elle le plus vite ? Ce sont les molécules qui la bousculent.",
    defis: [
      {
        type: "atelier",
        consigne: "Mets un grain de pollen dans l'eau, puis chauffe-la à 80 °C : regarde-le danser.",
        figure: grains({
          reglages: [POLLEN], cibles: [{ id: "quatreVingts", x: 40, y: yDeLaMolette(80, -50, 150), r: 10, nom: "80 °C" }],
          objectif: { corps: "molette", cible: "quatreVingts", mode: "passer", reglages: { pollen: 1 } },
          alt: "La boîte de molécules d'eau, le réglage du pollen, et une cible sur le thermomètre à 80 °C.",
        }),
        reussi: "Oui. À 80 °C, les molécules d'eau filent et le pollen est bousculé sans répit : plus c'est chaud, plus il danse. C'est leur agitation que le thermomètre mesure.",
        rate: "Choisis « du pollen », puis monte la molette jusqu'à la graduation 80 °C, entre le 50 et le 100.",
      },
      {
        type: "nombre",
        consigne: "Dans l'air à 20 °C, une molécule file à 500 m/s. Si rien ne l'arrêtait, combien de kilomètres ferait-elle en une minute ?",
        attendu: 30,
        unite: "km",
        reussi: "Oui. 500 m par seconde, 60 secondes : 30 000 m, soit 30 km. En vrai, elle se cogne des milliards de fois par seconde et ne va nulle part : elle gigote sur place.",
        rate: "500 mètres chaque seconde, pendant 60 secondes. Puis convertis les mètres en kilomètres.",
        indices: {
          "30000": "C'est en mètres. On demande des kilomètres : divise par 1 000.",
          "500": "C'est en une seconde. Une minute en compte 60.",
          "0.5": "500 m, c'est 0,5 km en une seconde. Et en une minute ?",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un verre d'eau est posé sur la table depuis une heure. Rien ne bouge, l'eau est parfaitement immobile. Et ses molécules ?",
        reponses: [
          { id: "a", texte: "Immobiles aussi : l'eau ne bouge pas" },
          { id: "b", texte: "Elles bougent, mais lentement, comme l'eau" },
          { id: "c", texte: "Elles filent à des centaines de mètres par seconde" },
        ],
        bonne: "c",
        relectures: {
          a: "L'eau semble immobile parce que les molécules partent dans tous les sens à la fois : leurs mouvements se compensent. Chacune, pourtant, file. Immobiles, elles ne le seraient que par un froid que tu verras à l'étape suivante.",
          b: "Pas lentement : à des centaines de mètres par seconde, dans tous les sens, en se cognant sans arrêt. L'eau a l'air immobile parce que tout se compense.",
          c: "Oui. À 20 °C, elles filent à plusieurs centaines de mètres par seconde, dans tous les sens, et se cognent sans arrêt. L'eau a l'air immobile parce que tout se compense. Immobiles, elles ne le seraient que par un froid que tu verras à l'étape suivante.",
        },
      },
    ],
    mots: [
      { mot: "La molécule", texte: "Le grain le plus petit d'un corps qui soit encore ce corps : une molécule d'eau, c'est encore de l'eau. Dans une goutte, il y en a mille milliards de milliards." },
      { mot: "L'agitation thermique", texte: "Les molécules bougent sans arrêt, dans tous les sens, même dans un verre d'eau immobile. Plus elles vont vite, plus c'est chaud : c'est cela, la température." },
      { mot: "Le mouvement brownien", texte: "La danse d'un grain de pollen bousculé par les molécules de l'eau, vue par Brown en 1827, expliquée par Einstein en 1905 : la première preuve que les molécules existent." },
    ],
  },

  // -------------------------------------------------------------------------------------
  chaud8: {
    accroche: [
      "Tu peux toujours chauffer plus : mille degrés dans un four de verrier, quinze millions au cœur du Soleil.",
      "Dans l'autre sens, refroidis, refroidis encore : les molécules se calment peu à peu.",
      "Peut-on descendre aussi bas qu'on veut ?",
    ],
    figure: grains({ min: -300, max: 100, molecules: 29, kelvin: 1, alt: "Le thermomètre, de −300 à 100 °C, sa molette, et la boîte de molécules d'air. Une marque rouge à −273 °C : le fond. En haut à droite, la température en °C et en kelvins, la vitesse, l'état." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : il y a toujours plus froid que froid" },
        { id: "b", texte: "Non : il y a un fond, là où plus rien ne bouge" },
        { id: "c", texte: "Non : la matière casse avant, vers −1 000 °C" },
      ],
      bonne: "b",
      relectures: {
        a: "Refroidir, c'est ralentir les molécules. Et ralentir, ça a une fin : l'arrêt. Descends la molette, et cherche le fond.",
        b: "Gagné. Quand les molécules ont perdu toute leur agitation, il n'y a plus rien à enlever : c'est le fond. Reste à savoir où il est.",
        c: "Il y a bien un fond, mais pas à −1 000 °C : la matière ne casse pas, elle s'arrête. Descends la molette, et cherche-le.",
      },
    },
    gestes: [
      {
        bouton: "Descendre la molette",
        figure: grains({ min: -300, max: 100, molecules: 29, kelvin: 1, alt: "Le même thermomètre et la boîte d'air. La molette bute sur la marque rouge, à −273,15 °C : les molécules sont figées." }),
        texte: "Descends : vers −194 °C, l'air devient liquide ; vers −213 °C, il gèle. Puis, à −273,15 °C, la molette bute : les molécules ont perdu toute leur agitation, il n'y a plus rien à ralentir. C'est le zéro absolu. Aucun thermomètre n'a jamais lu plus bas, et aucun ne le fera.",
      },
      {
        bouton: "Compter depuis le fond",
        figure: {
          type: "tableau",
          entetes: ["", "en °C", "en kelvins"],
          lignes: [["Le fond", "−273,15", "0"], ["L'azote liquide", "−196", "77"], ["La glace fond", "0", "273,15"], ["Ta chambre", "20", "293"], ["L'eau bout", "100", "373"]],
          surligner: [[0, 2]],
          alt: "Un tableau en °C et en kelvins : le fond, −273,15 °C et 0 K ; l'azote liquide, −196 °C et 77 K ; la glace fond, 0 °C et 273,15 K ; ta chambre, 20 °C et 293 K ; l'eau bout, 100 °C et 373 K.",
        },
        texte: "Les physiciens comptent les degrés depuis le fond : c'est l'échelle Kelvin. 0 K, c'est −273,15 °C ; la glace fond à 273,15 K ; ta chambre est à 293 K. Même taille de degré, autre point de départ : pour passer des °C aux kelvins, on ajoute 273,15. Et il n'y a pas de kelvins négatifs.",
      },
      {
        bouton: "Comparer deux agitations",
        figure: null,
        texte: "Entre 10 °C le matin et 20 °C l'après-midi, les molécules ne s'agitent pas deux fois plus : 283 K puis 293 K, c'est trois pour cent de plus. Deux fois plus d'agitation, c'est deux fois plus de kelvins : 566 K, soit 293 °C, un four. Les degrés Celsius trompent ; les kelvins disent vrai.",
      },
    ],
    aRefaire: "Mets un thermomètre de cuisine une heure au congélateur et lis-le : −18 °C, d'habitude. Convertis en kelvins, puis fais pareil avec l'air de ta chambre et l'eau froide du robinet. Le congélateur est-il « deux fois plus froid » que la chambre ?",
    defis: [
      {
        type: "nombre",
        consigne: "Il fait 27 °C dans la serre. Combien de kelvins ?",
        attendu: 300,
        tolerance: 1,
        unite: "K",
        reussi: "Oui. 27 + 273,15 = 300,15 K, qu'on arrondit à 300 K. Une chambre à 20 °C est à 293 K : les kelvins de la vie courante tournent autour de 300.",
        rate: "Les kelvins se comptent depuis le fond, à −273,15 °C. Pour passer des °C aux kelvins, ajoute 273,15.",
        indices: {
          "246": "Tu as soustrait. Le fond est en dessous de 0 °C : il faut ajouter 273,15.",
          "27": "27, ce sont les degrés Celsius. Ajoute 273,15 pour compter depuis le fond.",
        },
      },
      {
        type: "atelier",
        consigne: "Amène la molette au fond, 0 K. Regarde où elle bute.",
        figure: grains({
          min: -300, max: 100, molecules: 29, kelvin: 1,
          cibles: [{ id: "fond", x: 40, y: yDeLaMolette(-273.15, -300, 100), r: 10, nom: "0 K" }],
          objectif: { corps: "molette", cible: "fond", mode: "passer" },
          alt: "Le thermomètre de −300 à 100 °C, sa molette, la boîte d'air, et une cible sur la marque du fond, à −273,15 °C.",
        }),
        reussi: "Oui. La molette bute à −273,15 °C, et l'échelle continue en dessous pour rien : il n'y a plus d'agitation à enlever. Les laboratoires s'en approchent à un milliardième de degré, sans jamais l'atteindre.",
        rate: "Descends la molette tout en bas, jusqu'à ce qu'elle refuse d'aller plus loin : c'est là.",
      },
      {
        type: "choix",
        consigne: "Le piège. Ce matin il faisait 10 °C, cet après-midi 20 °C. Un copain dit : « Les molécules s'agitent deux fois plus. » Qu'en penses-tu ?",
        reponses: [
          { id: "a", texte: "Il a raison : 20, c'est le double de 10" },
          { id: "b", texte: "Non : à peine plus, 283 K puis 293 K" },
          { id: "c", texte: "Non : elles s'agitent pareil, seul l'air change" },
        ],
        bonne: "b",
        relectures: {
          a: "10 °C, ce n'est pas la moitié de l'agitation de 20 °C : le zéro des degrés Celsius n'est pas le zéro de l'agitation. Compte depuis le fond : 283 K et 293 K.",
          b: "Oui. Compté depuis le fond, 283 K puis 293 K : trois pour cent de plus. Le double de 283 K, ce serait 566 K, soit 293 °C : un four.",
          c: "L'air est le même, mais plus chaud, donc plus agité. Pas deux fois plus : 283 K puis 293 K, trois pour cent de plus.",
        },
      },
    ],
    mots: [
      { mot: "Le zéro absolu", texte: "−273,15 °C, le fond du froid, là où les molécules ont perdu toute leur agitation. Même Elsa, qui gèle Arendelle d'un geste, s'y arrête : libérée, délivrée, pas en dessous du plancher." },
      { mot: "Le kelvin", texte: "L'unité des physiciens, qui compte les degrés depuis le fond : 0 K = −273,15 °C, et la glace fond à 273,15 K. Un kelvin a la taille d'un degré Celsius." },
      { mot: "L'air liquide", texte: "Refroidi vers −194 °C, l'air devient un liquide bleu pâle. L'azote liquide, à −196 °C, sert à conserver des cellules, et à faire des glaces en dix secondes." },
    ],
  },
  // -------------------------------------------------------------------------------------
  chaud14: {
    accroche: [
      "Une heure de jeu sur ton téléphone : la batterie est passée de 100 % à 70 %.",
      "Et le téléphone est tiède dans ta main, lui qui n'a rien d'un radiateur.",
      "Où est passée l'énergie qui manque à la batterie ?",
    ],
    figure: telephone("Un téléphone allumé, sa batterie à 70 % après une heure de jeu. Sur le côté, des ondulations rouges : il est tiède."),
    pari: {
      reponses: [
        { id: "a", texte: "Elle est devenue lumière, son, et surtout chaleur" },
        { id: "b", texte: "Elle a disparu : le jeu l'a consommée" },
        { id: "c", texte: "Elle est encore dans le téléphone, prête à resservir" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le téléphone convertit l'énergie de sa batterie : un peu en lumière dans l'écran, un peu en son, et surtout en chaleur, dans ses circuits et dans la batterie elle-même. Rien n'a disparu : tout a changé de forme.",
        b: "« Consommer » trompe : l'énergie ne disparaît jamais, elle change de forme. Celle de la batterie est devenue lumière, son, et surtout chaleur : c'est elle qui tiédit le téléphone, puis ta main et l'air.",
        c: "Ce qui manque à la batterie en est bien sorti : en lumière, en son, et surtout en chaleur, qui file dans ta main et dans l'air. Elle n'y reviendra pas toute seule : il faudra recharger.",
      },
    },
    gestes: [
      {
        bouton: "Suivre l'énergie",
        figure: CHAINE_DU_TELEPHONE,
        texte: "Une chaîne d'énergie. La batterie stocke de l'énergie chimique et la donne sous forme électrique. Le téléphone, un convertisseur, la change en énergie lumineuse, en son et en énergie thermique. La lumière et le son te servent : l'énergie utile. La chaleur ne sert à rien : elle est perdue.",
      },
      {
        bouton: "Faire le bilan",
        figure: { type: "barres", barres: [{ nom: "reçue", valeur: 100, classe: "p" }, { nom: "utile", valeur: 30, classe: "vert" }, { nom: "perdue", valeur: 70, classe: "rouge" }], unite: "J", alt: "Trois barres : énergie reçue 100 J, énergie utile 30 J, énergie perdue 70 J. La première est aussi haute que les deux autres mises bout à bout." },
        texte: "Le bilan tombe juste : énergie reçue = énergie utile + énergie perdue. Un appareil qui reçoit 100 J et en rend 30 J d'utiles en perd 70 J, le plus souvent en chaleur. « Perdue » veut dire inutile, pas disparue.",
      },
      {
        bouton: "Brûler de l'essence",
        figure: VOITURE,
        texte: "Dans le moteur d'une voiture, l'essence brûle : son énergie chimique devient mouvement, et surtout chaleur. Le carbone de l'essence part dans l'air en dioxyde de carbone. Une chaudière à gaz, un barbecue au charbon aussi : brûler un combustible qui contient du carbone en rejette.",
      },
    ],
    aRefaire: "Frotte tes mains l'une contre l'autre, vite, pendant dix secondes : elles chauffent. L'énergie de mouvement de tes mains devient de la chaleur. Et ce mouvement, d'où vient-il ? De l'énergie chimique de ta nourriture, que tes muscles convertissent.",
    defis: [
      {
        type: "nombre",
        consigne: "Une ampoule à filament reçoit 60 J d'énergie électrique chaque seconde, et n'en rend que 3 J en lumière. Combien de joules part en chaleur, chaque seconde ?",
        attendu: 57,
        unite: "J",
        reussi: "Oui : 60 − 3 = 57 J. Sur 60 J reçus, 57 J partent en chaleur, 95 %. Une lampe à LED donne la même lumière en recevant bien moins d'énergie : elle en perd beaucoup moins.",
        rate: "Énergie reçue = énergie utile + énergie perdue. Ici, la lumière est l'énergie utile : la perdue, c'est le reste.",
        indices: {
          "63": "Tu as ajouté. L'énergie reçue est la somme des deux autres : la perdue, c'est 60 − 3.",
          "3": "3 J, c'est la lumière, l'énergie utile. On demande la chaleur, l'énergie perdue : 60 − 3.",
          "20": "Tu as divisé, 60 ÷ 3. Le bilan est une somme : énergie reçue = énergie utile + énergie perdue.",
          "60": "60 J, c'est toute l'énergie reçue. Une partie, 3 J, ressort en lumière : enlève-la.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les appareils qui rejettent du dioxyde de carbone quand ils fonctionnent.",
        elements: [
          { id: "a", texte: "Une voiture à essence" },
          { id: "b", texte: "Une éolienne" },
          { id: "c", texte: "Une chaudière à gaz" },
          { id: "d", texte: "Une lampe de poche à piles" },
          { id: "e", texte: "Un barbecue au charbon de bois" },
          { id: "f", texte: "Un panneau solaire" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : l'essence, le gaz et le charbon de bois contiennent du carbone ; en brûlant, il part dans l'air en dioxyde de carbone. L'éolienne, la lampe de poche et le panneau solaire convertissent l'énergie sans rien brûler.",
        rate: "Cherche ceux qui brûlent quelque chose : la combustion d'un combustible qui contient du carbone rejette du dioxyde de carbone.",
      },
      {
        type: "choix",
        consigne: "Le piège. Sur une route plate, tu roules vite à vélo, puis tu freines jusqu'à l'arrêt. Où est passée ton énergie de mouvement ?",
        reponses: [
          { id: "a", texte: "Nulle part : le freinage l'a fait disparaître" },
          { id: "b", texte: "Dans les freins et la roue, qui chauffent" },
          { id: "c", texte: "Elle reste dans le vélo, pour repartir" },
        ],
        bonne: "b",
        relectures: {
          a: "L'énergie ne disparaît jamais : elle change de forme. En frottant, les freins convertissent ton énergie de mouvement en chaleur. Après un long freinage, la jante ou le disque peuvent même devenir brûlants.",
          b: "Oui. En frottant, les freins convertissent ton énergie de mouvement en chaleur : les patins et la jante, ou le disque, chauffent, puis l'air autour. Rien n'a disparu, mais rien ne te fera repartir : de l'énergie perdue.",
          c: "Un vélo ordinaire ne la range nulle part : les freins la convertissent en chaleur, qui file dans l'air. Pour repartir, il faut pédaler : de l'énergie chimique, celle de ta nourriture, que tes muscles convertissent.",
        },
      },
    ],
    mots: [
      { mot: "Les formes de l'énergie", texte: "Chimique, électrique, lumineuse, thermique, de mouvement, de position, nucléaire : la même énergie, sous des formes différentes, qui passe de l'une à l'autre." },
      { mot: "La chaîne d'énergie", texte: "Un réservoir, comme la batterie ou le réservoir d'essence, puis des convertisseurs, comme le moteur ou l'écran, qui changent l'énergie de forme jusqu'à ce qu'elle serve." },
      { mot: "Le bilan", texte: "Énergie reçue = énergie utile + énergie perdue. La perdue n'a pas disparu : c'est souvent de la chaleur, qui file dans l'air et ne sert plus à rien." },
    ],
  },

  // ---- Étape 15 (collège, 3e) : l'effet de serre ----------------------------------------------
  chaud15: {
    accroche: [
      "La Terre reçoit la lumière du Soleil. Si elle n'avait pas d'air, le calcul dit qu'elle aurait en moyenne −18 °C : une boule de glace.",
      "Pourtant, la moyenne de la Terre est de +15 °C.",
      "Qu'est-ce qui la garde aussi chaude ?",
    ],
    figure: LES_DEUX_TERRES,
    pari: {
      reponses: [
        { id: "a", texte: "Des gaz de l'air, qui retiennent la chaleur du sol" },
        { id: "b", texte: "La chaleur du centre de la Terre, qui remonte" },
        { id: "c", texte: "La couche d'ozone, qui retient les rayons du Soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le sol chauffé par le Soleil rayonne à son tour, dans l'infrarouge, une lumière invisible. La vapeur d'eau, le dioxyde de carbone et le méthane de l'air en attrapent une partie et en renvoient vers le sol : c'est l'effet de serre.",
        b: "Elle remonte bien, mais des milliers de fois moins que ce qu'apporte le Soleil. Ce qui garde la Terre à +15 °C, ce sont des gaz de l'air qui attrapent l'infrarouge renvoyé par le sol et en relancent une part vers lui.",
        c: "La couche d'ozone arrête une partie des ultraviolets du Soleil : elle nous protège, elle ne nous chauffe pas. Ce qui garde la Terre à +15 °C, ce sont la vapeur d'eau, le dioxyde de carbone et le méthane, qui retiennent l'infrarouge du sol.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la lumière du Soleil",
        figure: {
          type: "film",
          vue: [320, 190],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDeLaSerre),
          legendes: ["La lumière traverse l'air", "Le sol chaud rayonne", "Une molécule attrape l'infrarouge", "Une part revient au sol"],
          alt: "Le Soleil éclaire le sol. Le sol chauffé envoie de l'infrarouge vers le ciel : une part file vers l'espace, une autre est attrapée par une molécule, qui en renvoie vers le sol.",
        },
        texte: "La lumière du Soleil traverse l'air et chauffe le sol. Le sol chaud rayonne à son tour, dans l'infrarouge, une lumière que l'œil ne voit pas. Certaines molécules de l'air l'attrapent, puis la relancent dans tous les sens : une part revient au sol, qui chauffe encore.",
      },
      {
        bouton: "Compter les molécules de l'air",
        figure: L_AIR_EN_CENT_CASES,
        texte: "Le diazote et le dioxygène, 99 % de l'air sec, laissent passer l'infrarouge. Ce sont des gaz rares qui l'attrapent : la vapeur d'eau, le dioxyde de carbone, 4 molécules sur 10 000, et le méthane, encore deux cents fois moins. Si peu, et pourtant ils changent tout.",
      },
      {
        bouton: "Remonter le temps du dioxyde de carbone",
        figure: {
          type: "barres",
          barres: [
            { nom: "1750", valeur: 280, classe: "gris" },
            { nom: "1900", valeur: 296, classe: "gris" },
            { nom: "1960", valeur: 317, classe: "p" },
            { nom: "2000", valeur: 370, classe: "p" },
            { nom: "2024", valeur: 425, classe: "rouge" },
          ],
          alt: "Cinq barres : les molécules de dioxyde de carbone sur un million de molécules d'air. 280 en 1750, 296 en 1900, 317 en 1960, 370 en 2000, 425 en 2024.",
        },
        texte: "Combien de molécules de dioxyde de carbone sur un million de molécules d'air ? Les bulles piégées dans la glace de l'Antarctique gardent l'air d'autrefois : 280 avant les usines. À Hawaï, on le mesure depuis 1958 : 317 en 1960, 425 en 2024. En cause : charbon, pétrole et gaz brûlés.",
      },
    ],
    aRefaire: "Pose un thermomètre de cuisine au soleil, derrière une fenêtre, et lis-le au bout de dix minutes. Recouvre-le d'un bocal retourné, et relis-le dix minutes plus tard : il fait plus chaud dessous. Une serre chauffe surtout parce que l'air chaud n'en sort pas ; l'air de la Terre, lui, retient l'infrarouge.",
    defis: [
      {
        type: "nombre",
        consigne: "Sans effet de serre, la Terre aurait en moyenne −18 °C ; avec, elle a +15 °C. De combien de degrés l'effet de serre la réchauffe-t-il ?",
        attendu: 33,
        unite: "°C",
        reussi: "Oui : de −18 °C à 0 °C, 18 degrés ; de 0 °C à +15 °C, encore 15. En tout, 15 − (−18) = 33 degrés. Sans eux, l'eau de la Terre serait presque toute gelée.",
        rate: "Compte les degrés sur un thermomètre : de −18 °C jusqu'à 0 °C, puis de 0 °C jusqu'à +15 °C.",
        indices: {
          "3": "Tu as fait 18 − 15. Mais −18 °C est sous zéro : de −18 à 0, il y a déjà 18 degrés, puis encore 15 de 0 à +15.",
          "-3": "Tu as ajouté −18 et 15. L'écart entre deux températures, c'est la plus haute moins la plus basse : 15 − (−18).",
          "-33": "Le bon nombre de degrés, mais l'effet de serre réchauffe : l'écart se compte positif, de −18 °C vers +15 °C.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les gaz de l'air qui attrapent l'infrarouge renvoyé par le sol.",
        elements: [
          { id: "a", texte: "Le diazote" },
          { id: "b", texte: "La vapeur d'eau" },
          { id: "c", texte: "Le dioxygène" },
          { id: "d", texte: "Le dioxyde de carbone" },
          { id: "e", texte: "L'argon" },
          { id: "f", texte: "Le méthane" },
        ],
        bonnes: ["b", "d", "f"],
        reussi: "Oui : la vapeur d'eau, le dioxyde de carbone et le méthane attrapent l'infrarouge. Le diazote, le dioxygène et l'argon, presque tout l'air, le laissent passer.",
        rate: "Les gaz les plus abondants de l'air, le diazote et le dioxygène, laissent passer l'infrarouge. Ce sont des gaz bien plus rares qui l'attrapent.",
      },
      {
        type: "choix",
        consigne: "Le piège. Si l'air n'avait plus du tout de gaz à effet de serre, que deviendrait la Terre ?",
        reponses: [
          { id: "a", texte: "Un monde plus agréable, sans réchauffement" },
          { id: "b", texte: "Une boule de glace, à −18 °C en moyenne" },
          { id: "c", texte: "Rien ne changerait : seul le Soleil compte" },
        ],
        bonne: "b",
        relectures: {
          a: "L'effet de serre n'est pas un ennemi : sans lui, la Terre aurait −18 °C en moyenne, et ses océans gèleraient. Ce qui inquiète, c'est qu'on le renforce : plus de dioxyde de carbone, plus d'infrarouge retenu, une Terre plus chaude.",
          b: "Oui. L'effet de serre naturel nous garde à +15 °C au lieu de −18 °C : il rend la Terre habitable. Ce qui inquiète, c'est qu'on le renforce en brûlant du charbon, du pétrole et du gaz : la Terre se réchauffe.",
          c: "Le Soleil apporte l'énergie, mais l'air décide de ce qu'on en garde. Sans les gaz qui retiennent l'infrarouge, la Terre aurait −18 °C en moyenne au lieu de +15 °C : une boule de glace.",
        },
      },
    ],
    mots: [
      { mot: "L'infrarouge", texte: "Une lumière que l'œil ne voit pas. Tout objet chaud en rayonne : le sol, ta main, un radiateur. Une caméra thermique la voit." },
      { mot: "L'effet de serre", texte: "La vapeur d'eau, le dioxyde de carbone et le méthane de l'air attrapent l'infrarouge du sol et en relancent une part vers lui : la Terre reste plus chaude." },
      { mot: "Le réchauffement climatique", texte: "En brûlant charbon, pétrole et gaz, on ajoute du dioxyde de carbone dans l'air : l'effet de serre se renforce, et la température moyenne de la Terre monte." },
    ],
  },

  // ---- Étape 13 (seconde) : l'énergie d'un changement d'état ---------------------------------
  chaud13: {
    accroche: [
      "Un glaçon de 20 g, à 0 °C, dans un bécher sur une plaque chauffante. Pour le fondre tout entier, la plaque doit lui fournir 6 680 J.",
      "Dans une casserole, 20 g d'eau bouillent à 100 °C.",
      "Pour vaporiser ces 20 g d'eau, combien faut-il d'énergie ?",
    ],
    figure: auPalier({ alt: "Un glaçon de 20 g dans un bécher, sur une plaque chauffante, avec un thermomètre. En bas, une glissière règle l'énergie fournie ; à droite, un graphique de la température en fonction de l'énergie." }),
    pari: {
      reponses: [
        { id: "a", texte: "Autant, 6 680 J : même masse, même prix" },
        { id: "b", texte: "Moins : l'eau est déjà chaude, elle part facilement" },
        { id: "c", texte: "Bien plus : près de sept fois plus" },
      ],
      bonne: "c",
      relectures: {
        a: "Même masse, mais pas le même changement d'état. Fondre la glace coûte 334 J par gramme ; vaporiser l'eau, 2 260 J par gramme : 45 200 J pour 20 g, près de sept fois plus.",
        b: "Déjà chaude, oui, mais elle ne part pas d'un coup : chaque gramme qui devient vapeur coûte 2 260 J, à 100 °C pile. Les 20 g demandent 45 200 J, près de sept fois ce qui fond le glaçon.",
        c: "Gagné : 45 200 J. Fondre coûte 334 J par gramme, vaporiser 2 260 J par gramme. Chaque changement d'état a son prix au gramme, et la température ne bouge pas pendant qu'on le paie.",
      },
    },
    gestes: [
      {
        bouton: "Fondre le glaçon",
        figure: auPalier({ alt: "Le glaçon sur la plaque. On fait glisser l'énergie fournie : le glaçon rapetisse, le thermomètre reste à 0 °C, puis monte quand tout a fondu." }),
        texte: "Joule après joule, le glaçon fond et le thermomètre reste à 0 °C. Le compteur dit ce que coûte un gramme fondu : toujours 334 J. Tout fond à 20 × 334 = 6 680 J, environ 6 700 J ; ensuite seulement, l'eau se réchauffe.",
      },
      {
        bouton: "Prendre deux glaçons",
        figure: auPalier({ reglages: [GRAMMES], alt: "Le même montage, avec un réglage de la masse : un glaçon de 20 g, ou deux, 40 g." }),
        texte: "Deux glaçons, 40 g : 10 000 J n'en fondent que 29,9 g. Il faut 40 × 334 = 13 360 J, le double. L'énergie d'un changement d'état est proportionnelle à la masse : Q = m × L, où L est l'énergie massique de changement d'état.",
      },
      {
        bouton: "Vaporiser l'eau",
        figure: auPalier({ changement: 2, reglages: [GRAMMES], alt: "De l'eau qui bout à 100 °C dans le bécher. La glissière va jusqu'à 50 000 J ; le niveau de l'eau baisse, la vapeur s'en va." }),
        texte: "L'eau bouillante reste à 100 °C tant qu'elle n'est pas toute partie : 2 260 J par gramme vaporisé, 45 200 J pour 20 g. Et dans l'autre sens, l'eau qui gèle rend ses 334 J par gramme, et la vapeur qui redevient liquide, ses 2 260 J.",
      },
    ],
    aRefaire: "Pèse quelques glaçons sur la balance de cuisine et calcule ce que coûte leur fonte : leur masse en grammes, fois 334 J. Mets-les dans un verre d'eau du robinet avec un thermomètre de cuisine : de combien l'eau refroidit-elle ? C'est elle qui paie la fonte.",
    defis: [
      {
        type: "atelier",
        consigne: "Fais fondre tout le glaçon de 20 g, mais sans que l'eau dépasse 5 °C.",
        figure: auPalier({
          objectif: { corps: "e", mode: "arreter", mesure: { cle: "temperature", min: 0.1, max: 5 } },
          alt: "Le glaçon de 20 g sur la plaque, la glissière de l'énergie à 0 J.",
        }),
        reussi: "Oui : il faut au moins 20 × 334 = 6 680 J. Au-delà, l'eau se réchauffe vite : 20 g d'eau ne demandent que 84 J par degré, quatre fois moins qu'un seul gramme de glace à fondre.",
        rate: "Le glaçon finit de fondre à 6 680 J : juste après, le thermomètre quitte enfin le 0 °C. Avance doucement autour de 7 000 J.",
      },
      {
        type: "nombre",
        consigne: "Une bouilloire de 2 000 W fournit 2 000 J par seconde. Si toute son énergie y passait, combien de secondes lui faudrait-il pour fondre 1 kg de glace à 0 °C ?",
        attendu: 167,
        unite: "s",
        reussi: "Oui : 1 kg, c'est 1 000 g, donc 1 000 × 334 = 334 000 J. À 2 000 J par seconde : 334 000 ÷ 2 000 = 167 s, un peu moins de trois minutes.",
        rate: "D'abord l'énergie : 1 kg, c'est 1 000 g, à 334 J chacun. Puis combien de secondes à 2 000 J par seconde.",
        indices: {
          "0.167": "Tu as pris 334 J pour tout le kilogramme. Mais c'est le prix d'un seul gramme : 1 kg en coûte 1 000 fois plus.",
          "334000": "334 000 J, c'est l'énergie. La bouilloire en fournit 2 000 par seconde : divise.",
          "6.68": "Tu as compté 20 g, la masse du glaçon de l'atelier. Ici, c'est 1 kg : 1 000 g.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ton congélateur transforme 1 kg d'eau à 0 °C en glace. Que devient l'énergie de cette eau ?",
        reponses: [
          { id: "a", texte: "Le froid du congélateur la détruit" },
          { id: "b", texte: "Il n'y en a pas : geler ne coûte rien" },
          { id: "c", texte: "Il la retire à l'eau, 334 kJ, et la rejette dehors" },
        ],
        bonne: "c",
        relectures: {
          a: "L'énergie ne se détruit pas : elle se déplace. Pour geler, l'eau doit rendre 334 J par gramme, 334 kJ pour le kilogramme. Le congélateur les lui prend et les rejette dans la cuisine, par l'arrière : c'est pour ça qu'il y est tiède.",
          b: "Le palier marche dans les deux sens : fondre coûte 334 J par gramme, geler les rend. Pour 1 kg, 334 kJ à retirer : le congélateur les pompe et les rejette dans la cuisine, par l'arrière.",
          c: "Oui. Geler rend les 334 J par gramme que fondre avait coûtés : 334 kJ pour 1 kg. Le congélateur les retire à l'eau et les rejette dans la cuisine, par l'arrière. Rien ne disparaît.",
        },
      },
    ],
    mots: [
      { mot: "Q = m × L", texte: "L'énergie d'un changement d'état : la masse fois l'énergie massique de changement d'état. Deux glaçons, le double." },
      { mot: "L'énergie massique de changement d'état", texte: "Ce que coûte un gramme : 334 J pour fondre la glace, 2 260 J pour vaporiser l'eau, près de sept fois plus. Geler ou condenser les rend." },
      { mot: "Le palier", texte: "Pendant un changement d'état, la température ne bouge pas : toute l'énergie sert à changer d'état." },
    ],
  },
  chaud16: {
    accroche: [
      "Pour chauffer, rouler, éclairer, on prend l'énergie quelque part : au Soleil, au vent, à l'eau, au bois, au pétrole.",
      "Le pétrole a mis des millions d'années à se former sous la terre. Une voiture en brûle un plein en une semaine.",
      "Une fois brûlé, quand reviendra-t-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 130],
      alt: "Cinq ressources en énergie, côte à côte : le Soleil, une éolienne pour le vent, une goutte pour l'eau, un arbre pour le bois, un baril de pétrole.",
      svg: CINQ_RESSOURCES,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Dans quelques années, comme un arbre qui repousse" },
        { id: "b", texte: "Dans des millions d'années : pour nous, il ne revient pas" },
        { id: "c", texte: "On s'en moque : il y en a sans fin sous la terre" },
      ],
      bonne: "b",
      relectures: {
        a: "Un arbre repousse en quelques dizaines d'années ; le pétrole, lui, met des millions d'années à se former, à partir de restes de plantes et d'animaux enfouis. À l'échelle d'une vie, ce qu'on brûle ne revient pas.",
        b: "Bien vu. Le pétrole se forme en millions d'années, à partir de restes de plantes et d'animaux enfouis. À l'échelle d'une vie humaine, c'est un stock : ce qu'on en brûle ne revient pas. On dit qu'il n'est pas renouvelable.",
        c: "Le pétrole qu'on peut extraire est en quantité limitée : un stock, formé en millions d'années. Chaque plein en retire un peu, qui ne reviendra pas de notre vivant. On dit qu'il n'est pas renouvelable.",
      },
    },
    gestes: [
      {
        bouton: "Trier les ressources",
        figure: {
          type: "tableau",
          entetes: ["ressource", "renouvelable ?", "pourquoi"],
          lignes: [["Soleil", "oui", "il brille chaque jour"], ["vent", "oui", "il revient sans cesse"], ["eau d'un barrage", "oui", "la pluie la remplit"], ["bois", "oui, si on replante", "des dizaines d'années"], ["pétrole, gaz, charbon", "non", "des millions d'années"], ["uranium", "non", "un minerai, un stock"]],
          surligner: [[4, 1], [5, 1]],
          alt: "Un tableau. Le Soleil, le vent, l'eau d'un barrage : renouvelables. Le bois : renouvelable si on replante. Le pétrole, le gaz, le charbon et l'uranium : non renouvelables, des stocks.",
        },
        texte: "Une ressource est renouvelable quand la nature la refait aussi vite qu'on l'utilise, à l'échelle d'une vie : le Soleil, le vent, l'eau qui retombe en pluie, le bois si l'on replante. Le pétrole, le gaz, le charbon et l'uranium sont des stocks : ce qu'on en prend ne revient pas.",
      },
      {
        bouton: "Suivre l'énergie",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Une chaîne énergétique : le Soleil envoie de l'énergie lumineuse au panneau solaire, qui donne de l'énergie électrique à une lampe. La lampe rend de la lumière, et un peu de chaleur.",
          svg: CHAINE_DU_PANNEAU,
        },
        texte: "Une chaîne énergétique suit l'énergie. Le panneau solaire convertit l'énergie lumineuse du Soleil en énergie électrique ; la lampe la convertit en lumière, et un peu en chaleur. Une éolienne convertit l'énergie du vent ; une centrale au charbon, l'énergie chimique du charbon.",
      },
      {
        bouton: "Peser le dioxyde de carbone",
        figure: {
          type: "barres",
          barres: [{ nom: "charbon", valeur: 820, classe: "rouge" }, { nom: "gaz", valeur: 490, classe: "rouge" }, { nom: "solaire", valeur: 48, classe: "vert" }, { nom: "barrage", valeur: 24, classe: "vert" }, { nom: "nucléaire", valeur: 12, classe: "vert" }, { nom: "éolien", valeur: 11, classe: "vert" }],
          unite: "g",
          alt: "Six barres : les grammes de dioxyde de carbone rejetés pour 1 kWh d'électricité. Charbon 820, gaz 490, solaire 48, barrage 24, nucléaire 12, éolien 11.",
        },
        texte: "Produire 1 kWh d'électricité, construction des centrales comprise, rejette du dioxyde de carbone, un gaz à effet de serre : beaucoup avec le charbon ou le gaz qu'on brûle, très peu avec le Soleil, l'eau, l'uranium ou le vent. Mais l'uranium laisse des déchets dangereux pour des milliers d'années.",
      },
    ],
    aRefaire: "Fais le tour de la maison avec une feuille et un crayon : pour chaque appareil qui consomme de l'énergie, note d'où elle vient (une prise, une pile, le gaz, le bois, le Soleil). Puis demande quel chauffage vous avez. Lesquelles de ces ressources sont renouvelables ?",
    defis: [
      {
        type: "choix",
        consigne: "Laquelle de ces ressources en énergie est renouvelable ?",
        reponses: [
          { id: "a", texte: "Le charbon" },
          { id: "b", texte: "Le vent" },
          { id: "c", texte: "Le gaz naturel" },
        ],
        bonne: "b",
        relectures: {
          a: "Le charbon s'est formé en millions d'années, à partir de forêts enfouies : c'est un stock, qui ne revient pas. Le vent, lui, souffle à nouveau chaque jour.",
          b: "Oui. Le vent souffle à nouveau chaque jour, chauffé par le Soleil : il ne s'épuise pas. Le charbon et le gaz sont des stocks formés en millions d'années.",
          c: "Le gaz naturel s'est formé sous terre en millions d'années : c'est un stock, qui ne revient pas. Le vent, lui, souffle à nouveau chaque jour.",
        },
      },
      {
        type: "nombre",
        consigne: "Une éolienne produit environ 6 millions de kWh d'électricité par an. Une famille en consomme environ 5 000 kWh par an. Combien de familles une éolienne peut-elle fournir ?",
        attendu: 1200,
        tolerance: 0.5,
        unite: "familles",
        reussi: "Oui : 6 000 000 ÷ 5 000 = 1 200 familles. Mais le vent ne souffle pas tout le temps : il faut d'autres ressources pour les jours sans vent.",
        rate: "Écris 6 millions en chiffres, 6 000 000, puis cherche combien de fois 5 000 y tiennent : divise.",
        indices: {
          "12": "Il manque deux zéros : 6 000 000 ÷ 5 000 = 1 200.",
          "120": "Il manque un zéro : 6 000 000 ÷ 5 000 = 1 200.",
          "1200000": "Tu as divisé 6 000 000 par 5, pas par 5 000.",
          "0.0008": "Tu as divisé dans l'autre sens : c'est la production qu'on partage entre les familles.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le bois qui brûle rejette du dioxyde de carbone, comme le pétrole. Est-il, lui aussi, une ressource non renouvelable ?",
        reponses: [
          { id: "a", texte: "Oui : il brûle et rejette du dioxyde de carbone, comme le pétrole" },
          { id: "b", texte: "Non : il est renouvelable si l'on replante autant qu'on coupe" },
          { id: "c", texte: "Non : le bois ne rejette rien en brûlant" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Renouvelable ne veut pas dire « sans fumée » : le bois repousse en quelques dizaines d'années, à l'échelle d'une vie. Il est renouvelable si l'on replante autant d'arbres qu'on en coupe.",
          b: "Oui. Le bois repousse en quelques dizaines d'années : il est renouvelable si l'on replante autant qu'on coupe. Il rejette pourtant du dioxyde de carbone en brûlant : renouvelable ne veut pas dire sans fumée.",
          c: "Le bois qui brûle rejette bien du dioxyde de carbone, et des fumées. Il est pourtant renouvelable, si l'on replante autant d'arbres qu'on en coupe : il repousse à l'échelle d'une vie.",
        },
      },
    ],
    mots: [
      { mot: "Renouvelable", texte: "Une ressource que la nature refait aussi vite qu'on l'utilise, à l'échelle d'une vie : le Soleil, le vent, l'eau, le bois qu'on replante." },
      { mot: "Un stock", texte: "Une ressource qui ne se refait pas, ou en millions d'années : le pétrole, le gaz, le charbon, l'uranium. Ce qu'on en prend ne revient pas." },
      { mot: "La chaîne énergétique", texte: "Le chemin de l'énergie, d'une forme à l'autre : du Soleil au panneau, en lumière ; du panneau à la lampe, en électricité." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 9 (première, P5, 19 décembre 2026) : le travail devient chaleur, mode « travail » du monde de la matière.
  chaud9: {
    accroche: [
      "Pas de plaque, pas de bouilloire : un poids qui descend fait tourner un fouet à palettes dans un bol d'eau bien isolé.",
      "À chaque chute, le poids de 10 kg tombe de 2 m, et le thermomètre monte un tout petit peu.",
      "D'où vient cette chaleur ?",
    ],
    figure: auTravail({ mode: "travail" }, { alt: "Un bol d'eau isolé et son fouet à palettes, une corde sur une poulie, un poids de 10 kg prêt à tomber de 2 m, un thermomètre. À droite, deux barres vides." }),
    pari: {
      reponses: [
        { id: "a", texte: "Du poids qui tombe : son travail devient chaleur" },
        { id: "b", texte: "De la pièce : l'eau prend la chaleur de l'air" },
        { id: "c", texte: "De nulle part : un frottement, ça ne compte pas" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le poids qui descend fournit un travail, W = m g h, qui fait tourner le fouet. L'eau freine les palettes, et ce travail s'y retrouve en énergie interne : sa température monte, sans aucune flamme.",
        b: "Le bol est isolé : rien de chaud ne le touche, la pièce ne lui donne rien. Ce qui entre, c'est le travail du poids, transmis par le fouet. C'est lui qui réchauffe l'eau.",
        c: "Le frottement de l'eau sur les palettes compte : c'est lui qui change le travail du poids en énergie interne de l'eau. Rien ne se perd : le mouvement freiné se retrouve en chaleur.",
      },
    },
    gestes: [
      {
        bouton: "Faire tomber le poids",
        figure: auTravail({ mode: "travail" }, { alt: "Le bol, le fouet et le poids ; le curseur compte les chutes, de 0 à 20. Le thermomètre monte à chaque chute." }),
        texte: "Avance le nombre de chutes. Chacune fournit le même travail, et l'eau gagne à chaque fois le même petit échauffement. Vingt chutes : à peine deux degrés. Il faut beaucoup de travail pour un peu de chaleur.",
      },
      {
        bouton: "Compter l'énergie",
        figure: auTravail({ mode: "travail" }, { cran: 20, alt: "Après vingt chutes : la barre du travail fourni et celle de la chaleur m c ΔT ont la même hauteur." }),
        texte: "Chaque chute fournit W = m g h = 10 × 9,8 × 2 = 196 J. Vingt chutes : 3 920 J. Chauffer 0,5 kg d'eau de 1 °C demande 0,5 × 4 180 = 2 090 J. L'eau gagne donc 3 920 ÷ 2 090 ≈ 1,9 °C. Les deux barres sont égales.",
      },
      {
        bouton: "Changer le bol",
        figure: auTravail({ mode: "travail", bol: 500 }, { reglages: [{ cle: "bol", nom: "Le bol" }, { cle: "poids", nom: "Le poids" }], alt: "Le même appareil, avec deux réglages : la masse d'eau (500 g, 250 g, 1 kg) et le poids (10, 5 ou 20 kg)." }),
        texte: "Deux fois plus d'eau, deux fois moins d'échauffement pour le même travail ; un poids deux fois plus lourd, deux fois plus. ΔU = W + Q : le bol est isolé, Q = 0, et tout le travail devient énergie interne.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Avec 250 g d'eau, fais monter la température d'au moins 3 °C.",
        figure: auTravail({ mode: "travail", bol: 500 }, { reglages: [{ cle: "bol", nom: "Le bol" }], objectif: { corps: "c", reglages: { bol: 250 }, mesure: { cle: "echauffement", min: 3 } }, alt: "Le bol, le fouet et le poids de 10 kg, avec le réglage de la masse d'eau ; il s'ouvre sur 500 g." }),
        reussi: "Oui : 3 °C pour 250 g d'eau, c'est 0,25 × 4 180 × 3 = 3 135 J, soit seize chutes de 196 J. Le même travail, dans deux fois moins d'eau, chauffe deux fois plus.",
        rate: "Choisis 250 g d'eau dans le réglage, puis avance le nombre de chutes jusqu'à ce que l'eau ait gagné 3 °C.",
      },
      {
        type: "nombre",
        consigne: "Dans une descente, un frein de vélo change 6 000 J de mouvement en chaleur dans un disque d'acier de 0,1 kg (c = 500 J/(kg·°C)). De combien de degrés le disque chauffe-t-il ?",
        attendu: 120,
        unite: "°C",
        reussi: "Oui : ΔT = W ÷ (m c) = 6 000 ÷ (0,1 × 500) = 120 °C. Voilà pourquoi un disque de frein peut brûler les doigts au bas d'un col.",
        rate: "L'énergie reçue vaut m c ΔT : ΔT = 6 000 ÷ (0,1 × 500).",
        indices: {
          "12": "Tu as divisé par 500 sans tenir compte de la masse : 0,1 × 500 = 50, et 6 000 ÷ 50.",
          "1200": "Tu as multiplié par 0,1 au lieu de diviser : m c = 0,1 × 500 = 50, et 6 000 ÷ 50.",
          "60000": "6 000 ÷ 0,1 oublie la capacité thermique de l'acier : il faut diviser par m c = 50.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On fouette l'eau d'un bol isolé, et sa température monte. Un élève dit : « On lui a donc donné de la chaleur. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : quand la température monte, c'est de la chaleur" },
          { id: "b", texte: "Non : on lui a donné du travail, qui a fait monter son énergie interne" },
          { id: "c", texte: "Non : sans flamme, sa température n'a pas pu monter" },
        ],
        bonne: "b",
        relectures: {
          a: "La chaleur est un transfert entre deux corps de températures différentes : ici, rien de chaud ne touche le bol, Q = 0. Ce qui entre, c'est un travail. ΔU = W : l'énergie interne monte, et la température avec.",
          b: "Oui. Le bol est isolé : Q = 0. Le fouet fournit un travail W, et ΔU = W + Q = W. Une température qui monte dit que l'énergie interne a grandi, pas par quel chemin elle est entrée.",
          c: "Elle a monté : c'est l'expérience de Joule. Un travail suffit, sans flamme. ΔU = W + Q, avec ici Q = 0 et W > 0.",
        },
      },
    ],
    mots: [
      { mot: "Travail et chaleur", texte: "Deux façons de transférer de l'énergie à un corps : par une force qui travaille (frotter, remuer, comprimer), ou par contact avec plus chaud." },
      { mot: "ΔU = W + Q", texte: "L'énergie interne varie de ce que le corps reçoit en travail et en chaleur. Rien ne se crée : le mouvement freiné se retrouve en énergie interne." },
      { mot: "L'échauffement", texte: "Pour élever de ΔT une masse m de capacité c, il faut m c ΔT, que l'énergie vienne d'une flamme ou d'un fouet." },
    ],
  },
};
