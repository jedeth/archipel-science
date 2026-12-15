/*
  ÎLE « LE CIEL » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  =================================================================
  Quatre étapes du primaire, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    ciel1 « L'ombre du bâton »            : mesurer la Terre avec une ombre ;
    ciel2 « Le croissant »                : reconnaître les phases de la Lune ;
    ciel3 « La Terre penchée »            : expliquer les saisons ;
    ciel4 « Le petit pois et le ballon »  : se représenter les tailles et les distances.
  Et quatre étapes du collège (7 décembre 2026). Les deux premières se jouent dans l'ATELIER
  du monde d'un astre (ATELIER.md § 3 quater : une Terre ronde qui attire en 1/d², un canon) ;
  les marées ont leur film, la lumière ses dessins :
    ciel5 « Le canon sur la montagne »    : comprendre une orbite comme une chute ;
    ciel6 « La pomme et la Lune »         : comprendre la gravitation universelle ;
    ciel7 « La mer qui monte »            : expliquer les marées ;
    ciel8 « Les lunes en retard »         : savoir que la lumière met du temps à venir.
  Les étapes 9 à 11 sont du lycée : pas de fiche. Et une douzième, du collège (14 décembre 2026,
  pour le parcours de 4e), dans l'atelier de l'optique (ATELIER.md § 3 septies, mode « annees ») :
    ciel12 « Une année de chemin »        : l'année-lumière, une distance.
    ciel13 « L'ombre de la Lune »         : les éclipses (la nuit du 14 décembre 2026, pour la 5e).
    ciel14 « Un tour, un jour »           : rotation et révolution (15 décembre 2026, au matin, pour la 6e).

  Le fil de l'île : le ciel se comprend avec des objets de tous les jours. Un bâton, une
  balle et une lampe de poche, un ballon et un petit pois. On regarde les ombres et la Lune,
  JAMAIS le Soleil.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// La Terre vue de loin : un morceau de sa surface ronde, les deux bâtons, les rayons du Soleil.
// Le bâton du nord est tourné de 7,2° par rapport à celui du sud (le dessin est juste).
//   angle : true pour colorier l'angle entre le bâton du nord et le rayon qui passe par sa pointe.
function terreDeLoin(angle, alt) {
  return {
    type: "dessin",
    vue: [320, 220],
    alt,
    svg: `
      <path class="q" d="M20 176.8A600 600 0 0 1 300 200.9L300 212L20 212Z"/>
      <line class="d" x1="40" y1="26" x2="40" y2="174"/>
      <line class="d" x1="110" y1="26" x2="110" y2="98"/>
      <line class="d" x1="194" y1="26" x2="194" y2="175"/>
      <line class="d" x1="270" y1="26" x2="270" y2="190"/>
      ${angle ? '<polygon class="rouge" opacity="0.7" points="194,105.3 185.2,174.7 194,175.9"/>' : ""}
      <line class="t epais" x1="110" y1="170" x2="110" y2="100"/>
      <line class="t epais" x1="185.2" y1="174.7" x2="194" y2="105.3"/>
      <line class="t t-rouge epais" x1="186" y1="176.4" x2="195" y2="177.6"/>
      <text class="petit doux" x="124" y="18">les rayons du Soleil</text>
      <text class="petit" x="100" y="198" text-anchor="middle">ville du sud</text>
      <text class="petit" x="208" y="202" text-anchor="middle">ville du nord</text>
      ${angle ? '<text class="gras rouge" x="202" y="146">7,2°</text>' : ""}`,
  };
}

// Une Lune : sa partie éclairée en jaune, le reste en gris.
//   k    : la part visible du côté éclairé. −0,75 : un fin croissant ; 0 : un demi-disque ;
//          1 : la pleine Lune ; null : rien d'éclairé (la nouvelle Lune).
//   cote : 1 si la lumière vient de la droite, −1 si elle vient de la gauche.
//   fond : false pour ne pas dessiner la partie sombre (sur un ciel de nuit, on ne la voit pas).
function lune(cx, cy, r, k, cote = 1, fond = true) {
  const sombre = fond ? `<circle class="gris" cx="${cx}" cy="${cy}" r="${r}"/>` : "";
  if (k === null) return sombre;
  if (k >= 1) return `<circle class="jaune" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const dehors = cote > 0 ? 1 : 0;
  const bord = `M${cx} ${cy - r}A${r} ${r} 0 0 ${dehors} ${cx} ${cy + r}`;
  if (k === 0) return sombre + `<path class="jaune" d="${bord}Z"/>`;
  const dedans = k > 0 ? dehors : 1 - dehors;
  const rx = Math.round(Math.abs(k) * r * 10) / 10;
  return sombre + `<path class="jaune" d="${bord}A${rx} ${r} 0 0 ${dedans} ${cx} ${cy - r}Z"/>`;
}

// La Terre penchée, vue de côté : son axe incliné de 23°, sa moitié dans la nuit, et « nous »
// (un point rouge dans la moitié nord, à midi).
//   cote : 1 si le Soleil est à droite de la Terre (juin), −1 s'il est à gauche (décembre).
function terrePenchee(cx, cy, cote) {
  const nuit = cote > 0 ? 0 : 1;
  const [nx, ny] = cote > 0 ? [cx + 27.4, cy - 12.2] : [cx - 10.3, cy - 28.2];
  return `
      <circle class="eau" cx="${cx}" cy="${cy}" r="30"/>
      <path class="e" opacity="0.3" d="M${cx} ${cy - 30}A30 30 0 0 ${nuit} ${cx} ${cy + 30}Z"/>
      <line class="t fin" x1="${cx - 27.6}" y1="${cy - 11.7}" x2="${cx + 27.6}" y2="${cy + 11.7}"/>
      <line class="t" x1="${cx - 16.4}" y1="${cy + 38.7}" x2="${cx + 16.4}" y2="${cy - 38.7}"/>
      <circle class="rouge" cx="${nx}" cy="${ny}" r="4"/>
      <text class="petit" x="${cx + 20}" y="${cy - 38}">Nord</text>`;
}

// Le Soleil au milieu, la Terre en juin à gauche et, si on le demande, en décembre à droite.
function saisons(decembre, alt) {
  return {
    type: "dessin",
    vue: [340, 180],
    alt,
    svg: `
      <circle class="jaune" cx="170" cy="88" r="18"/>
      <text class="petit" x="170" y="122" text-anchor="middle">Soleil</text>
      ${terrePenchee(58, 88, 1)}
      <text class="petit rouge" x="93" y="73">nous</text>
      <text class="gras" x="58" y="150" text-anchor="middle">juin</text>
      <text class="petit" x="58" y="166" text-anchor="middle">l'été chez nous</text>
      ${decembre ? terrePenchee(282, 88, -1) + `
      <text class="petit rouge" x="264" y="56" text-anchor="end">nous</text>
      <text class="gras" x="282" y="150" text-anchor="middle">décembre</text>
      <text class="petit" x="282" y="166" text-anchor="middle">l'hiver chez nous</text>` : ""}`,
  };
}

// L'atelier du monde d'un astre (ciel5, ciel6) : la Terre au milieu attire en 1/d², pas de
// bords. Voir src/ateliers/atelier.js. « astre » : la Terre ; « corps » : le premier est
// celui qu'on suit ; « tir » : le canon ; « compteur » : "pesanteur".
function autourDeLaTerre({ astre, corps, cibles = [], tir, reglages, trace, compteur, objectif, alt }) {
  const figure = { type: "atelier", monde: "astre", vue: [320, 280], astre, corps, cibles, alt };
  for (const [cle, valeur] of Object.entries({ tir, reglages, trace, compteur, objectif })) if (valeur !== undefined) figure[cle] = valeur;
  return figure;
}
// La Terre du canon : 64 pixels de rayon, une pesanteur de surface qui fait une orbite basse
// en 6 secondes. La montagne a 16 pixels : le boulet part à 80 pixels du centre.
const TERRE = { x: 160, y: 150, r: 64, g: 99, nom: "la Terre" };
const BOULET = { id: "boulet", forme: "disque", x: 160, y: 70, r: 6, classe: "e", nom: "le boulet" };
// La vitesse d'orbite à 80 pixels du centre vaut 71,2 pixels par seconde : on la fait valoir
// 7,9 km/s, la vraie vitesse d'orbite basse, et toutes les autres suivent cette échelle.
const PX_PAR_KMS = Math.sqrt((TERRE.g * TERRE.r * TERRE.r) / 80) / 7.9;
const kms = (v) => Math.round(v * PX_PAR_KMS * 10) / 10;
const TIRS = [{ cle: "tir", nom: "Le tir", valeurs: [{ nom: "3 km/s", valeur: kms(3) }, { nom: "6 km/s", valeur: kms(6) }, { nom: "8 km/s", valeur: kms(8) }, { nom: "11 km/s", valeur: kms(11.2) }] }];
function canon({ vitesse, reglable = true, cibles = [], objectif, alt }) {
  return autourDeLaTerre({
    astre: TERRE, corps: [BOULET], cibles,
    tir: vitesse === undefined ? { corps: "boulet", dx: 1, dy: 0 } : { corps: "boulet", dx: 1, dy: 0, vitesse },
    reglages: reglable ? TIRS : undefined,
    trace: { chaque: 200 }, objectif, alt,
  });
}
// La pomme qu'on éloigne (ciel6) : une petite Terre en bas, la pomme retenue à 1, 2, 3 ou 4
// rayons du centre, le compteur qui dit la pesanteur.
const PETITE_TERRE = { x: 160, y: 232, r: 40, g: 99, nom: "la Terre" };
function pommeEloignee({ alt }) {
  return autourDeLaTerre({
    astre: PETITE_TERRE,
    corps: [{ id: "pomme", forme: "disque", x: 160, y: 186, r: 6, tenu: true, classe: "rouge", nom: "la pomme" }],
    reglages: [{ cle: "distance", corps: "pomme", nom: "Distance au centre", valeurs: [{ nom: "1 R", valeur: 1 }, { nom: "2 R", valeur: 2 }, { nom: "3 R", valeur: 3 }, { nom: "4 R", valeur: 4 }] }],
    compteur: "pesanteur", trace: { chaque: 500 }, alt,
  });
}

// Les marées (ciel7) : la Terre vue de dessus du pôle Nord, les deux bosses d'eau vers la Lune
// et à l'opposé, « nous » (un point rouge) sur la côte, et la Lune à droite. « heure » : la
// Terre a tourné de 15° par heure ; « soleil » : "aligne" (vives-eaux), "angle" (mortes-eaux)
// ou rien ; « fleches » : les trois forces de la Lune, sur l'eau proche, la Terre, l'eau loin.
function marees({ heure = 0, soleil = null, fleches = false, bosses = true, legende = "" } = {}) {
  const cx = 130, cy = 100, R = 34;
  const angle = -heure * 15;   // la Terre tourne dans le sens inverse des aiguilles, vue du pôle Nord
  const nous = `<g transform="rotate(${angle} ${cx} ${cy})"><circle class="rouge" cx="${cx + R - 2}" cy="${cy}" r="4"/><text class="petit rouge" x="${cx + R + 6}" y="${cy + 4}">nous</text></g>`;
  const eau = bosses ? `<ellipse class="eau" cx="${cx}" cy="${cy}" rx="${R + 16}" ry="${R + 4}"/>` : `<circle class="eau" cx="${cx}" cy="${cy}" r="${R + 4}"/>`;
  const sol = soleil === null ? "" : soleil === "aligne"
    ? `<circle class="jaune" cx="14" cy="${cy}" r="12"/><text class="petit" x="14" y="${cy + 26}" text-anchor="middle">Soleil</text>`
    : `<circle class="jaune" cx="${cx}" cy="16" r="12"/><text class="petit" x="${cx + 18}" y="20">Soleil</text>`;
  const forces = fleches ? `
      <path class="t t-bleu epais" d="M${cx + R + 20} ${cy - 50}h44M${cx + R + 56} ${cy - 56}l8 6-8 6"/>
      <text class="petit bleu" x="${cx + R + 20}" y="${cy - 56}">l'eau proche</text>
      <path class="t t-bleu epais" d="M${cx} ${cy - 50}h30M${cx + 22} ${cy - 56}l8 6-8 6"/>
      <text class="petit bleu" x="${cx - 4}" y="${cy - 56}" text-anchor="end">la Terre</text>
      <path class="t t-bleu epais" d="M${cx - R - 20} ${cy - 50}h18M${cx - R - 10} ${cy - 56}l8 6-8 6"/>
      <text class="petit bleu" x="${cx - R - 20}" y="${cy - 56}" text-anchor="end">l'eau loin</text>` : "";
  return `${sol}${eau}<circle class="vert" cx="${cx}" cy="${cy}" r="${R}"/>${nous}
      <circle class="gris" cx="292" cy="${cy}" r="11"/><text class="petit" x="292" y="${cy + 26}" text-anchor="middle">la Lune</text>${forces}
      <text class="gras" x="${cx}" y="178" text-anchor="middle">${legende}</text>`;
}
const HEURES = Array.from({ length: 25 }, (_, i) => i);
const FILM_DES_MAREES = {
  type: "film",
  vue: [320, 190],
  duree: 8000,
  boucle: true,
  images: HEURES.map((h) => marees({ heure: h, legende: (h % 12 === 0 ? "marée haute" : h % 12 === 6 ? "marée basse" : "") })),
  legendes: HEURES.map((h) => h + " h"),
  alt: "La Terre vue du pôle Nord tourne sous deux bosses d'eau, l'une vers la Lune, l'autre à l'opposé. Un point rouge, nous, fait le tour en 24 heures et passe dans une bosse toutes les 12 heures.",
};

// La lumière de Jupiter (ciel8) : le Soleil au centre, l'orbite de la Terre, la Terre proche
// ou loin de Jupiter, et le chemin de la lumière de Jupiter à la Terre.
function jupiter({ loin = false, chemins = false, alt }) {
  const sx = 120, sy = 100;
  const terre = (x, classe, nom) => `<circle class="${classe}" cx="${x}" cy="${sy}" r="7"/><text class="petit" x="${x}" y="${sy + 22}" text-anchor="middle">${nom}</text>`;
  return {
    type: "dessin", vue: [320, 180], alt,
    svg: `<circle class="d" cx="${sx}" cy="${sy}" r="52"/>
      <circle class="jaune" cx="${sx}" cy="${sy}" r="14"/><text class="petit" x="${sx}" y="${sy - 20}" text-anchor="middle">Soleil</text>
      <circle class="q" cx="296" cy="${sy}" r="13"/><circle class="c" cx="279" cy="${sy - 10}" r="3"/>
      <text class="petit" x="296" y="${sy + 28}" text-anchor="middle">Jupiter</text><text class="petit doux" x="270" y="${sy - 16}" text-anchor="end">Io</text>
      ${terre(sx + 52, loin ? "gris" : "eau", loin ? "" : "Terre, proche")}
      ${loin ? terre(sx - 52, "eau", "Terre, loin") : ""}
      ${chemins ? `<path class="t t-rouge" d="M283 ${sy - 10}L${sx + 59} ${sy - 10}"/><path class="t t-rouge fin" d="M${sx + 52} ${sy - 10}L${sx - 45} ${sy - 10}"/>
      <text class="petit rouge" x="${sx + 4}" y="${sy - 38}" text-anchor="middle">300 millions de km en plus</text>` : ""}`,
  };
}

// ---- ciel12 : l'année-lumière ------------------------------------------------------------------

// L'affiche du club d'astronomie : le ciel d'hiver, Orion et les trois étoiles de sa ceinture,
// dont la ligne prolongée vers le bas à gauche mène à Sirius, la plus brillante.
function affiche(alt) {
  const etoile = (x, y, r, classe = "c") => `<circle class="${classe}" cx="${x}" cy="${y}" r="${r}"/>`;
  return {
    type: "dessin",
    vue: [300, 200],
    alt,
    svg: `
      <rect class="e" x="12" y="8" width="276" height="184" rx="8"/>
      <text class="petit blanc" x="150" y="30" text-anchor="middle">Club d'astronomie : le ciel d'hiver</text>
      <line class="t t-bleu fin" x1="170" y1="97" x2="92" y2="126"/>
      ${etoile(162, 50, 5, "rouge")}${etoile(222, 54, 3.5)}
      ${etoile(178, 94, 3.5)}${etoile(194, 88, 3.5)}${etoile(210, 82, 3.5)}
      ${etoile(172, 136, 3.5)}${etoile(230, 130, 5, "eau")}
      <text class="petit blanc" x="252" y="96" text-anchor="middle">Orion</text>
      ${etoile(78, 130, 8)}
      <path class="t t-bleu" d="M78 114v-8M78 146v8M62 130h-8M94 130h8"/>
      <text class="gras blanc" x="150" y="180" text-anchor="middle">Sirius, à 8,6 années-lumière</text>`,
  };
}

// L'atelier de l'optique, mode « annees » : la règle des distances du ciel, de 10⁵ à 10²⁰ km,
// un curseur qu'on traîne (le voyage), un compteur. Voir ATELIER.md § 3 septies et
// src/ateliers/mondes/optique.js (« monde: "optique" »). Le voyage part de la Terre, au bout de
// la règle ; posé en x = 196, il s'accroche à Sirius.
const VOYAGE = { id: "v", forme: "disque", x: 44, y: 194, r: 10, classe: "p", nom: "le voyage" };
const MESSAGERS = { cle: "messager", nom: "Qui voyage" };
function regleDuCiel({ curseur = VOYAGE, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "optique", vue: [320, 280], optique: { mode: "annees" }, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// ciel13 « L'ombre de la Lune » (la nuit du 14 décembre 2026) : la scène, le tour de la Lune vu de
// dessus, et la même chose vue de côté. Les tailles et les distances ne sont pas à l'échelle.
const SCENE_DE_L_ECLIPSE = `<circle class="jaune" cx="22" cy="85" r="56"/>
      <path class="d" d="M74 62L200 78M74 108L200 92"/>
      <path class="e" d="M200 77L258 83V87L200 93Z" opacity="0.35"/>
      <circle class="gris" cx="200" cy="85" r="8"/>
      <circle class="eau" cx="280" cy="85" r="24"/>
      <circle class="e" cx="258" cy="85" r="3"/>
      <text class="petit doux" x="40" y="160" text-anchor="middle">Soleil</text>
      <text class="petit doux" x="200" y="64" text-anchor="middle">Lune</text>
      <text class="petit doux" x="280" y="128" text-anchor="middle">Terre</text>
      <text class="petit" x="228" y="110" text-anchor="middle">son ombre</text>`;
const TERRE_VUE_DE_DESSUS = [210, 95];
function imageDeLOrbite(k) {
  const [tx, ty] = TERRE_VUE_DE_DESSUS;
  const angle = [180, 90, 0, 270][k] * Math.PI / 180;
  const lx = Math.round(tx + 62 * Math.cos(angle));
  const ly = Math.round(ty + 62 * Math.sin(angle));
  const ombreDeLaLune = k === 0 ? `<path class="e" d="M${lx} ${ly - 8}L${tx - 18} ${ty - 3}V${ty + 3}L${lx} ${ly + 8}Z" opacity="0.4"/>` : "";
  const ombreDeLaTerre = `<path class="e" d="M${tx} ${ty - 18}L310 ${ty - 9}V${ty + 9}L${tx} ${ty + 18}Z" opacity="0.18"/>`;
  return `<circle class="jaune" cx="-6" cy="${ty}" r="44"/>
      <path class="t t-accent" d="M46 60H92M46 95H92M46 130H92M84 54l8 6-8 6M84 89l8 6-8 6M84 124l8 6-8 6"/>
      <circle class="d" cx="${tx}" cy="${ty}" r="62"/>
      ${ombreDeLaTerre}
      <circle class="eau" cx="${tx}" cy="${ty}" r="18"/>
      ${ombreDeLaLune}
      <circle class="${k === 2 ? "rouge" : "gris"}" cx="${lx}" cy="${ly}" r="8"/>
      <text class="petit doux" x="${tx}" y="${ty + 4}" text-anchor="middle">Terre</text>
      <text class="petit doux" x="30" y="180" text-anchor="middle">Soleil</text>`;
}
const L_ORBITE_DE_COTE = `<circle class="jaune" cx="4" cy="85" r="44"/>
      <path class="d" d="M52 85H310"/>
      <path class="t" d="M166 39L310 118"/>
      <path class="d" d="M52 34L186 43M52 54L186 57"/>
      <path class="e" d="M186 42L290 47V53L186 58Z" opacity="0.3"/>
      <circle class="gris" cx="186" cy="50" r="8"/>
      <circle class="eau" cx="250" cy="85" r="18"/>
      <path class="t t-rouge" d="M282 85A32 32 0 0 1 278 100"/>
      <text class="petit rouge" x="292" y="104">5°</text>
      <text class="petit doux" x="186" y="30" text-anchor="middle">Lune</text>
      <text class="petit doux" x="250" y="124" text-anchor="middle">Terre</text>
      <text class="petit" x="230" y="146" text-anchor="middle">l'ombre passe au-dessus</text>`;

// ciel14 « Un tour, un jour » (15 décembre 2026, au matin : la 6e) : le Soleil qui passe dans le ciel, la Terre vue
// au-dessus du pôle Nord qui tourne sur elle-même (le petit bonhomme rouge, c'est toi), et le tour du Soleil.
const LE_SOLEIL_QUI_PASSE = `<path class="t" d="M10 130H310"/>
      <path class="d" d="M40 130Q160 -10 280 130"/>
      <circle class="jaune" cx="76" cy="94" r="12"/>
      <circle class="jaune" cx="160" cy="60" r="14"/>
      <circle class="jaune" cx="244" cy="94" r="12"/>
      <text class="petit doux" x="62" y="70" text-anchor="middle">matin</text>
      <text class="petit doux" x="160" y="36" text-anchor="middle">midi</text>
      <text class="petit doux" x="258" y="70" text-anchor="middle">soir</text>
      <text class="petit gras" x="30" y="152" text-anchor="middle">est</text>
      <text class="petit gras" x="290" y="152" text-anchor="middle">ouest</text>
      <text class="petit doux" x="160" y="152" text-anchor="middle">sud</text>`;
const CENTRE_DE_LA_TERRE = [200, 92];
// Le bonhomme, à 6 h, à midi, à 18 h et à minuit : la Terre tourne dans le sens inverse des aiguilles d'une montre,
// vue au-dessus du pôle Nord ; le Soleil est à gauche.
function imageDeLaRotation(k) {
  const [cx, cy] = CENTRE_DE_LA_TERRE, r = 46;
  const phi = [90, 180, 270, 0][k] * Math.PI / 180;
  const bx = Math.round(cx + r * Math.cos(phi)), by = Math.round(cy - r * Math.sin(phi));
  // La flèche du sens de rotation, de 100° à 160°, et sa pointe.
  const a0 = 100 * Math.PI / 180, a1 = 160 * Math.PI / 180, R = 62;
  const [x0, y0] = [cx + R * Math.cos(a0), cy - R * Math.sin(a0)].map(Math.round);
  const [x1, y1] = [cx + R * Math.cos(a1), cy - R * Math.sin(a1)].map(Math.round);
  return `<circle class="jaune" cx="-10" cy="${cy}" r="44"/>
      <path class="t t-accent" d="M42 56H88M42 92H88M42 128H88M80 50l8 6-8 6M80 86l8 6-8 6M80 122l8 6-8 6"/>
      <circle class="eau" cx="${cx}" cy="${cy}" r="${r}"/>
      <path class="e" d="M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z" opacity="0.35"/>
      <circle class="e" cx="${cx}" cy="${cy}" r="3"/>
      <path class="t t-rouge" d="M${x0} ${y0}A${R} ${R} 0 0 0 ${x1} ${y1}"/>
      <path class="t t-rouge" d="M${x1} ${y1}l-2 -11M${x1} ${y1}l8 -7"/>
      <circle class="rouge" cx="${bx}" cy="${by}" r="7"/>
      <text class="petit doux" x="30" y="170" text-anchor="middle">Soleil</text>
      <text class="petit doux" x="${cx}" y="172" text-anchor="middle">vue au-dessus du pôle Nord</text>
      <text class="petit doux" x="284" y="96" text-anchor="middle">nuit</text>`;
}
const LE_TOUR_DU_SOLEIL = `<ellipse class="d" cx="150" cy="80" rx="122" ry="52"/>
      <circle class="jaune" cx="150" cy="80" r="22"/>
      <circle class="eau" cx="272" cy="80" r="13"/>
      <path class="t t-accent" d="M262 40Q240 30 214 30"/>
      <path class="t t-accent" d="M214 30l9 -6M214 30l9 6"/>
      <path class="t t-rouge" d="M262 62A20 20 0 0 1 286 66"/>
      <text class="petit rouge" x="296" y="52" text-anchor="middle">24 h</text>
      <text class="petit doux" x="150" y="122" text-anchor="middle">Soleil</text>
      <text class="petit" x="150" y="156" text-anchor="middle">un tour du Soleil : 365 jours et un quart</text>`;

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  ciel1: {
    accroche: [
      "Deux villes sont à 800 km l'une de l'autre, l'une au sud, l'autre au nord. Dans chacune, on plante un bâton bien droit.",
      "Un jour, à midi, le bâton du sud n'a aucune ombre : le Soleil est juste au-dessus de lui.",
      "Au même moment, le bâton du nord a une petite ombre.",
      "Pourquoi les deux bâtons n'ont-ils pas la même ombre ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 172],
      alt: "Deux bâtons plantés droit. À gauche, dans la ville du sud, les rayons du Soleil tombent tout droit : pas d'ombre. À droite, dans la ville du nord, ils arrivent un peu de biais : une petite ombre.",
      svg: `
        <text class="petit doux" x="160" y="14" text-anchor="middle">les rayons du Soleil</text>
        <line class="d" x1="48" y1="24" x2="48" y2="130"/>
        <line class="d" x1="80" y1="24" x2="80" y2="50"/>
        <line class="d" x1="112" y1="24" x2="112" y2="130"/>
        <line class="d" x1="204.6" y1="24" x2="218" y2="130"/>
        <line class="d" x1="236.7" y1="24" x2="250.1" y2="130"/>
        <line class="d" x1="268.6" y1="24" x2="282" y2="130"/>
        <line class="t epais" x1="20" y1="130" x2="140" y2="130"/>
        <line class="t epais" x1="180" y1="130" x2="300" y2="130"/>
        <rect class="p" x="77" y="50" width="6" height="80"/>
        <rect class="p" x="237" y="50" width="6" height="80"/>
        <line class="t t-rouge epais" x1="244" y1="130" x2="251" y2="130"/>
        <text class="gras" x="80" y="150" text-anchor="middle">ville du sud</text>
        <text class="petit doux" x="80" y="164" text-anchor="middle">pas d'ombre</text>
        <text class="gras" x="240" y="150" text-anchor="middle">ville du nord</text>
        <text class="petit rouge" x="240" y="164" text-anchor="middle">une petite ombre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le Soleil est plus près de la ville du sud" },
        { id: "b", texte: "La Terre est ronde : les bâtons ne pointent pas pareil" },
        { id: "c", texte: "Le Soleil brille moins fort dans la ville du nord" },
      ],
      bonne: "b",
      relectures: {
        a: "Le Soleil est si loin que 800 km de plus ou de moins ne changent rien : ses rayons arrivent tous dans la même direction. C'est la Terre qui est ronde : les deux bâtons ne pointent pas du même côté.",
        b: "Gagné. La Terre est ronde : « bien droit » ne veut pas dire la même direction dans les deux villes. Le bâton du sud vise le Soleil, celui du nord est un peu tourné.",
        c: "La lumière est aussi vive dans les deux villes. Une ombre ne dépend pas de la force de la lumière, mais de la direction d'où elle arrive par rapport au bâton.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la Terre de loin",
        figure: terreDeLoin(false, "Un morceau de la Terre ronde. Les rayons du Soleil arrivent tous dans la même direction. Le bâton du sud est dans leur direction. Celui du nord est un peu tourné : il a une ombre."),
        texte: "Les rayons du Soleil arrivent tous dans la même direction. Mais la Terre est ronde : le bâton du sud pointe droit vers le Soleil, celui du nord est un peu tourné. C'est pour cela qu'il a une ombre.",
      },
      {
        bouton: "Mesurer l'angle",
        figure: terreDeLoin(true, "Le même dessin. L'angle entre le bâton du nord et le rayon qui passe par sa pointe est colorié en rouge : il mesure 7,2 degrés."),
        texte: "Entre le bâton du nord et les rayons, on mesure un angle de 7,2°. Un tour complet fait 360°, et 360 ÷ 7,2 = 50. Cet angle est donc un cinquantième de tour.",
      },
      {
        bouton: "Faire le tour de la Terre",
        figure: {
          type: "dessin",
          vue: [300, 226],
          alt: "La Terre entière, un disque. Depuis son centre, une part très fine, de 7,2 degrés, rejoint les deux villes, écartées de 800 km. Il faut 50 parts pareilles pour faire le tour.",
          svg: `
            <circle class="q" cx="150" cy="126" r="88"/>
            <polygon class="rouge" points="150,126 150,38 161,38.7"/>
            <circle class="e" cx="150" cy="126" r="2.5"/>
            <text class="gras rouge" x="156" y="26" text-anchor="middle">800 km</text>
            <text class="petit rouge" x="162" y="112">7,2°</text>
            <text class="gras" x="150" y="160" text-anchor="middle">50 parts pareilles</text>
            <text class="petit doux" x="150" y="178" text-anchor="middle">pour faire le tour</text>`,
        },
        texte: "Vu du centre de la Terre, les deux villes sont écartées du même angle : un cinquantième de tour. Or elles sont à 800 km l'une de l'autre. Le tour entier vaut donc 50 × 800 = 40 000 km.",
      },
    ],
    aRefaire: "Un jour de soleil, plante un crayon dans de la pâte à modeler, sur une feuille posée dehors. Trace son ombre toutes les heures : elle tourne et change de longueur. Regarde l'ombre, jamais le Soleil : il abîme les yeux.",
    defis: [
      {
        type: "choix",
        consigne: "Un tour complet fait 360°. Quelle part du tour représente un angle de 36° ?",
        reponses: [
          { id: "a", texte: "Un dixième de tour" },
          { id: "b", texte: "Un sixième de tour" },
          { id: "c", texte: "Un trente-sixième de tour" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 36° tient 10 fois dans 360°. C'est un dixième de tour.",
          b: "Un sixième de tour, ce serait 60°, car 6 × 60 = 360. Cherche combien de fois 36 tient dans 360.",
          c: "36, c'est le nombre de degrés, pas le nombre de parts. Cherche combien de fois 36 tient dans 360.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur une petite planète, on refait l'expérience. L'ombre fait un angle de 36°, soit un dixième de tour. Les deux bâtons sont à 300 km l'un de l'autre. Combien mesure le tour de cette planète ?",
        attendu: 3000,
        unite: "km",
        reussi: "Oui : les 300 km sont un dixième du tour. Le tour entier vaut 10 × 300 = 3 000 km.",
        rate: "Les 300 km entre les bâtons sont une part du tour. Combien de parts pareilles faut-il pour le tour entier ?",
        indices: {
          "30": "Tu as divisé par 10. Mais les 300 km ne sont qu'une part : le tour entier est 10 fois plus long.",
          "10800": "Tu as multiplié par 36, le nombre de degrés. Ce qui compte, c'est le nombre de parts dans un tour : 10.",
        },
      },
      {
        type: "choix",
        consigne: "Sur une autre planète, les deux bâtons sont aussi à 800 km l'un de l'autre. Mais l'angle de l'ombre est deux fois plus grand que sur la Terre : 14,4°. Comment est cette planète ?",
        reponses: [
          { id: "a", texte: "Deux fois plus grande que la Terre" },
          { id: "b", texte: "De la même taille que la Terre" },
          { id: "c", texte: "Deux fois plus petite : son tour vaut 20 000 km" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est le piège. Un angle plus grand veut dire que le sol se courbe plus vite sous tes pas : la planète est plus petite. 14,4° tient 25 fois dans 360°, et 25 × 800 = 20 000 km.",
          b: "L'angle a changé, donc la planète aussi. 14,4° tient 25 fois dans un tour : son tour vaut 25 × 800 = 20 000 km, la moitié de celui de la Terre.",
          c: "Oui. 14,4° tient 25 fois dans 360°, et 25 × 800 = 20 000 km. Plus l'angle est grand pour une même distance, plus la planète est petite.",
        },
      },
    ],
    mots: [
      { mot: "Un cinquantième de tour", texte: "7,2° tient 50 fois dans un tour complet de 360°. Les deux villes sont donc séparées par un cinquantième du tour de la Terre." },
      { mot: "Le tour de la Terre", texte: "Les deux villes sont à 800 km l'une de l'autre : le tour de la Terre vaut 50 × 800 = 40 000 km. Une ombre et une distance suffisent pour le mesurer." },
      { mot: "Des rayons parallèles", texte: "Le Soleil est si loin que ses rayons arrivent tous dans la même direction. Si deux bâtons bien droits n'ont pas la même ombre, c'est que le sol est courbe." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel2: {
    accroche: [
      "Ce soir, la Lune est un fin croissant.",
      "Quatre soirs plus tard, c'est un demi-disque. Encore une semaine, et la voilà toute ronde.",
      "Que lui arrive-t-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 140],
      alt: "Trois Lunes dans un ciel de nuit : un fin croissant ce soir, un demi-disque quatre soirs après, un disque tout rond sept soirs plus tard.",
      svg: `
        <rect class="e" x="10" y="8" width="300" height="100" rx="10"/>
        ${lune(65, 58, 30, -0.75, 1, false)}
        ${lune(160, 58, 30, 0, 1, false)}
        ${lune(255, 58, 30, 1, 1, false)}
        <text x="65" y="128" text-anchor="middle">ce soir</text>
        <text x="160" y="128" text-anchor="middle">4 soirs après</text>
        <text x="255" y="128" text-anchor="middle">7 soirs de plus</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Elle reste ronde : on voit plus ou moins son côté éclairé" },
        { id: "b", texte: "L'ombre de la Terre cache un morceau de la Lune" },
        { id: "c", texte: "La Lune grandit puis rapetisse, comme un ballon" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La Lune reste une boule. Le Soleil en éclaire toujours une moitié, et nous voyons plus ou moins cette moitié selon les soirs.",
        b: "L'ombre de la Terre ne touche la Lune que rarement, pendant une éclipse. Les autres soirs, ce qui manque est simplement la partie de la Lune que le Soleil n'éclaire pas.",
        c: "On dirait bien qu'elle grandit. Mais la Lune est une boule de roche : elle garde toujours la même taille. Ce qui change, c'est la part éclairée que nous voyons.",
      },
    },
    gestes: [
      {
        bouton: "Éclairer une balle",
        figure: {
          type: "dessin",
          vue: [300, 140],
          alt: "Une lampe de poche éclaire une balle. La moitié de la balle tournée vers la lampe est éclairée, l'autre moitié est sombre.",
          svg: `
            <rect class="gris" x="20" y="58" width="50" height="24" rx="4"/>
            <polygon class="c" points="70,58 90,46 90,94 70,82"/>
            <line class="d" x1="98" y1="54" x2="172" y2="44"/>
            <line class="d" x1="98" y1="70" x2="172" y2="70"/>
            <line class="d" x1="98" y1="86" x2="172" y2="96"/>
            ${lune(218, 70, 34, 0, -1)}
            <text class="petit" x="212" y="126" text-anchor="end">côté éclairé</text>
            <text class="petit doux" x="224" y="126">côté sombre</text>`,
        },
        texte: "Dans une pièce sombre, une lampe de poche éclaire une balle. La moitié tournée vers la lampe est éclairée, l'autre reste dans le noir. Pour la Lune, c'est pareil : le Soleil en éclaire toujours une moitié.",
      },
      {
        bouton: "Faire tourner la Lune",
        figure: {
          type: "dessin",
          vue: [320, 236],
          alt: "Vue de dessus : la Lune à quatre endroits de son tour de la Terre, toujours à moitié éclairée, côté Soleil. En bas, ce qu'on voit de la Terre : rien, un demi-disque, un disque rond, un demi-disque.",
          svg: `
            <circle class="d" cx="140" cy="100" r="62"/>
            <circle class="jaune" cx="290" cy="100" r="18"/>
            <text class="petit" x="290" y="134" text-anchor="middle">Soleil</text>
            <circle class="bleu" cx="140" cy="100" r="13"/>
            <text class="petit" x="140" y="128" text-anchor="middle">Terre</text>
            ${lune(202, 100, 11, 0, 1)}
            ${lune(140, 38, 11, 0, 1)}
            ${lune(78, 100, 11, 0, 1)}
            ${lune(140, 162, 11, 0, 1)}
            <text class="gras" x="219" y="105">1</text>
            <text class="gras" x="157" y="36">2</text>
            <text class="gras" x="61" y="105" text-anchor="end">3</text>
            <text class="gras" x="157" y="174">4</text>
            <text class="petit doux" x="14" y="216">Vue de la Terre :</text>
            <text class="gras" x="116" y="217" text-anchor="end">1</text>
            ${lune(132, 212, 11, null)}
            <text class="gras" x="166" y="217" text-anchor="end">2</text>
            ${lune(182, 212, 11, 0, 1)}
            <text class="gras" x="216" y="217" text-anchor="end">3</text>
            ${lune(232, 212, 11, 1)}
            <text class="gras" x="266" y="217" text-anchor="end">4</text>
            ${lune(282, 212, 11, 0, -1)}`,
        },
        texte: "La Lune tourne autour de la Terre. En 1, sa moitié éclairée nous tourne le dos : on ne voit rien. En 2, on la voit de côté : un demi-disque. En 3, on la voit de face : la pleine Lune. Entre 1 et 2, on n'en voit qu'un croissant.",
      },
      {
        bouton: "Compter les jours",
        figure: {
          type: "tableau",
          entetes: ["Jour", "Ce qu'on voit"],
          lignes: [["0", "nouvelle Lune"], ["vers 7", "demi-disque"], ["vers 15", "pleine Lune"], ["vers 22", "demi-disque"], ["29 et demi", "nouvelle Lune"]],
          alt: "Un tableau : jour 0, nouvelle Lune ; vers le jour 7, demi-disque ; vers le jour 15, pleine Lune ; vers le jour 22, demi-disque ; au bout de 29 jours et demi, nouvelle Lune.",
        },
        texte: "D'une nouvelle Lune à la suivante, il s'écoule 29 jours et demi. La pleine Lune arrive au milieu, vers le quinzième jour. Puis la part éclairée diminue, et tout recommence.",
      },
    ],
    aRefaire: "Dans une pièce sombre, pose une lampe de poche allumée sur une table. Tiens une balle à bout de bras, un peu plus haut que ta tête, et tourne lentement sur toi-même. La balle passe du croissant au disque tout rond, comme la Lune.",
    defis: [
      {
        type: "ranger",
        consigne: "Range ces Lunes dans l'ordre où on les voit, en partant de la nouvelle Lune.",
        elements: [
          { id: "a", texte: "La pleine Lune, toute ronde" },
          { id: "b", texte: "Un fin croissant" },
          { id: "c", texte: "La nouvelle Lune, qu'on ne voit pas" },
          { id: "d", texte: "Un demi-disque" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : nouvelle Lune, croissant, demi-disque, pleine Lune. Ensuite la part éclairée diminue, jusqu'à la nouvelle Lune suivante.",
        rate: "Pas tout à fait. Pars de la Lune qu'on ne voit pas : chaque soir, la part éclairée grandit un peu, jusqu'à la Lune toute ronde.",
      },
      {
        type: "nombre",
        consigne: "Le cycle de la Lune dure 29 jours et demi. Combien de jours durent deux cycles, l'un après l'autre ?",
        attendu: 59,
        unite: "jours",
        reussi: "Oui : 29,5 + 29,5 = 59 jours. Les deux demi-journées font un jour entier.",
        rate: "Ajoute deux fois 29 jours et demi, sans oublier les deux demi-journées.",
        indices: {
          "58": "Tu as compté 29 jours par cycle. Il reste une demi-journée à chaque cycle : deux demi-journées en tout.",
          "60": "Tu as arrondi à 30 jours. Le cycle dure 29 jours et demi : un peu moins.",
        },
      },
      {
        type: "cocher",
        consigne: "Ce soir, tu vois un fin croissant de Lune. Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "La Lune est une boule, même quand on voit un croissant" },
          { id: "b", texte: "L'ombre de la Terre cache le reste de la Lune" },
          { id: "c", texte: "Le Soleil éclaire toujours une moitié de la Lune" },
          { id: "d", texte: "La Lune fabrique sa propre lumière" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. La Lune est toujours une boule à moitié éclairée par le Soleil. Elle ne fabrique pas de lumière, et l'ombre de la Terre n'y est pour rien.",
        rate: "Attention au piège. Repense à la balle et à la lampe : qui éclaire la balle, et quelle part de la balle est éclairée ?",
      },
    ],
    mots: [
      { mot: "Les phases de la Lune", texte: "Les formes que la Lune nous montre tour à tour : nouvelle Lune, croissant, demi-disque, pleine Lune. La Lune, elle, ne change pas de forme." },
      { mot: "La moitié éclairée", texte: "Le Soleil éclaire toujours une moitié de la Lune. De la Terre, on voit plus ou moins cette moitié, selon l'endroit où se trouve la Lune." },
      { mot: "Le cycle", texte: "D'une nouvelle Lune à la suivante, le cycle complet dure 29 jours et demi." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel3: {
    accroche: [
      "En juin, à midi, le Soleil monte haut dans le ciel et les journées sont longues.",
      "En décembre, il reste bas et la nuit tombe tôt.",
      "C'est pourtant le même Soleil.",
      "Pourquoi fait-il plus chaud en été qu'en hiver ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Une maison sur le sol. Dans le ciel, le Soleil de midi à deux hauteurs : très haut en juin, bas en décembre.",
      svg: `
        <line class="d" x1="150" y1="112" x2="188.6" y2="25.2"/>
        <line class="d" x1="150" y1="112" x2="239.3" y2="79.5"/>
        <line class="t epais" x1="16" y1="150" x2="304" y2="150"/>
        <rect class="c" x="132" y="126" width="36" height="24"/>
        <polygon class="p" points="126,126 150,108 174,126"/>
        <circle class="jaune" cx="188.6" cy="25.2" r="12"/>
        <circle class="jaune" cx="239.3" cy="79.5" r="12"/>
        <text class="gras" x="208" y="30">juin</text>
        <text class="gras" x="239" y="110" text-anchor="middle">décembre</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "La Terre est plus près du Soleil en été" },
        { id: "b", texte: "Le Soleil brille plus fort en été" },
        { id: "c", texte: "La Terre est penchée : en juin, le nord est mieux éclairé" },
      ],
      bonne: "c",
      relectures: {
        a: "Si c'était la distance, il ferait chaud partout sur la Terre en même temps. Or quand c'est l'été chez nous, c'est l'hiver dans la moitié sud. Ce qui compte, c'est de quel côté la Terre penche.",
        b: "Le Soleil brille de la même façon toute l'année. Ce qui change, c'est la façon dont la Terre se présente à lui : en juin, notre moitié penche vers le Soleil.",
        c: "Gagné. La Terre est penchée. En juin, la moitié nord penche vers le Soleil : il monte haut, les jours sont longs, il fait chaud.",
      },
    },
    gestes: [
      {
        bouton: "Regarder la Terre en juin",
        figure: saisons(false, "Le Soleil, et la Terre à sa gauche. L'axe de la Terre est penché : le pôle Nord penche vers le Soleil. Un point rouge, nous, est dans la moitié nord, bien éclairée."),
        texte: "La Terre tourne sur elle-même autour d'un axe, qui va du pôle Sud au pôle Nord. Cet axe est penché de 23°. En juin, le nord penche vers le Soleil : chez nous, le Soleil monte haut et les journées sont longues. C'est l'été.",
      },
      {
        bouton: "Avancer de six mois",
        figure: saisons(true, "La Terre en juin à gauche du Soleil, et en décembre à droite. Son axe penche du même côté sur les deux dessins. En décembre, le pôle Nord penche à l'opposé du Soleil."),
        texte: "En décembre, la Terre est passée de l'autre côté du Soleil. Son axe garde la même direction toute l'année. Cette fois, le nord penche à l'opposé du Soleil : le Soleil reste bas, les jours sont courts. C'est l'hiver.",
      },
      {
        bouton: "Regarder la moitié sud",
        figure: {
          type: "tableau",
          entetes: ["Mois", "Moitié nord", "Moitié sud"],
          lignes: [["Juin", "été", "hiver"], ["Décembre", "hiver", "été"]],
          alt: "Un tableau : en juin, c'est l'été dans la moitié nord et l'hiver dans la moitié sud. En décembre, c'est l'inverse.",
        },
        texte: "Dans la moitié sud de la Terre, tout est inversé. Quand le nord penche vers le Soleil, le sud penche à l'opposé. Là-bas, décembre est un mois d'été.",
      },
    ],
    aRefaire: "Dans une pièce sombre, une lampe de poche posée sur une table joue le Soleil. Dessine un point sur une balle : c'est le pôle Nord. Penche la balle, puis fais-lui faire le tour de la lampe en gardant le point tourné vers le même mur.",
    defis: [
      {
        type: "choix",
        consigne: "L'Argentine est dans la moitié sud de la Terre. À quel moment y est-ce l'été ?",
        reponses: [
          { id: "a", texte: "En juillet, comme chez nous" },
          { id: "b", texte: "En janvier" },
          { id: "c", texte: "Jamais : il y fait toujours froid" },
        ],
        bonne: "b",
        relectures: {
          a: "En juillet, c'est le nord qui penche vers le Soleil. Le sud penche à l'opposé : en Argentine, c'est alors l'hiver.",
          b: "Oui. Autour de décembre et janvier, c'est la moitié sud qui penche vers le Soleil : c'est l'été en Argentine.",
          c: "Chaque moitié de la Terre a son été. Celui du sud arrive quand le sud penche vers le Soleil, six mois après le nôtre.",
        },
      },
      {
        type: "nombre",
        consigne: "En juin, le nord de la Terre penche vers le Soleil. Dans combien de mois penchera-t-il de nouveau vers le Soleil ?",
        attendu: 12,
        unite: "mois",
        reussi: "Oui : il faut que la Terre fasse un tour complet autour du Soleil. Cela prend un an, donc 12 mois.",
        rate: "Suis le voyage de la Terre : où est-elle six mois plus tard, et où doit-elle revenir ?",
        indices: {
          "6": "Dans six mois, la Terre sera de l'autre côté du Soleil : le nord penchera à l'opposé, ce sera décembre. Il faut finir le tour.",
          "365": "C'est le bon nombre de jours. Mais la question demande des mois.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tout ce qui est vrai chez nous, en juin.",
        elements: [
          { id: "a", texte: "À midi, le Soleil monte haut dans le ciel" },
          { id: "b", texte: "La Terre est au plus près du Soleil" },
          { id: "c", texte: "Les journées sont longues" },
          { id: "d", texte: "Le nord de la Terre penche vers le Soleil" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. L'été vient de la Terre penchée, pas de la distance : en juin, la Terre n'est pas plus près du Soleil.",
        rate: "Attention au piège. Si la distance faisait l'été, ce serait l'été partout sur la Terre en même temps. Est-ce le cas ?",
      },
    ],
    mots: [
      { mot: "L'axe de la Terre", texte: "La ligne qui traverse la Terre du pôle Sud au pôle Nord. La Terre tourne autour de lui comme une toupie. Il est penché de 23°." },
      { mot: "Les saisons", texte: "En juin, le nord penche vers le Soleil : c'est l'été chez nous. En décembre, c'est l'inverse : c'est l'hiver." },
      { mot: "La même direction", texte: "L'axe ne se redresse jamais : il garde la même direction toute l'année. C'est la Terre qui change de place autour du Soleil." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel4: {
    accroche: [
      "Dans les livres, le Soleil et les planètes tiennent sur une page, serrés les uns contre les autres.",
      "Fabriquons une vraie maquette. Dans la cour, un ballon d'un mètre de large joue le Soleil. À la même échelle, la Terre est un petit pois.",
      "À quelle distance du ballon faut-il poser le petit pois ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 200],
      alt: "Un très gros ballon jaune, le Soleil, et à côté un point minuscule, le petit pois, la Terre. Leurs tailles sont à la même échelle.",
      svg: `
        <circle class="jaune" cx="110" cy="100" r="90"/>
        <text class="gras" x="110" y="98" text-anchor="middle">le ballon</text>
        <text class="petit" x="110" y="114" text-anchor="middle">1 mètre de large</text>
        <circle class="e" cx="262" cy="100" r="1"/>
        <line class="t fin" x1="262" y1="105" x2="262" y2="114"/>
        <text class="gras" x="262" y="130" text-anchor="middle">le petit pois</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Tout près : à 1 mètre du ballon" },
        { id: "b", texte: "À un peu plus de 100 mètres" },
        { id: "c", texte: "À 10 mètres, de l'autre côté de la cour" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est ce que montrent les dessins des livres. Mais ils rapprochent tout pour tenir sur la page. À la vraie échelle, le petit pois est à 107 mètres du ballon.",
        b: "Gagné. Il faut marcher 107 mètres : à peu près la longueur d'un terrain de football.",
        c: "C'est déjà loin, mais il faut aller dix fois plus loin encore. Le petit pois se pose à 107 mètres du ballon.",
      },
    },
    gestes: [
      {
        bouton: "Poser le petit pois",
        figure: { type: "droite", de: 0, a: 120, pas: 10, etiquettes: 2, marques: [{ x: 0, texte: "ballon", classe: "jaune" }, { x: 107, texte: "petit pois", classe: "rouge" }], alt: "Une droite graduée en mètres, de 0 à 120. Le ballon est à 0, le petit pois à 107." },
        texte: "Il faut marcher 107 mètres, à peu près la longueur d'un terrain de football. Entre le ballon et le petit pois, il n'y a presque rien : du vide.",
      },
      {
        bouton: "Poser Jupiter",
        figure: { type: "droite", de: 0, a: 600, pas: 50, etiquettes: 2, marques: [{ x: 0, texte: "Soleil", classe: "jaune" }, { x: 107, texte: "Terre", classe: "rouge" }, { x: 560, texte: "Jupiter" }], alt: "Une droite graduée en mètres, de 0 à 600. Le Soleil est à 0, la Terre à 107, Jupiter à 560." },
        texte: "Jupiter, la plus grosse des planètes, est un pamplemousse. Il se pose à 560 mètres du ballon, plus de cinq fois plus loin que le petit pois. Et entre eux, toujours du vide.",
      },
    ],
    aRefaire: "Dehors, avec un adulte, compte 107 grands pas en ligne droite : ses grands pas font à peu près un mètre. Retourne-toi : c'est la distance entre le ballon d'un mètre et son petit pois.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche tout ce qui est vrai dans la maquette.",
        elements: [
          { id: "a", texte: "Le pamplemousse est plus loin du ballon que le petit pois" },
          { id: "b", texte: "Le petit pois touche presque le ballon" },
          { id: "c", texte: "Entre le ballon et le petit pois, il y a surtout du vide" },
          { id: "d", texte: "Le petit pois est plus gros que le pamplemousse" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le petit pois est à 107 mètres du ballon, le pamplemousse à 560 mètres, et il n'y a presque rien entre eux.",
        rate: "Pas tout à fait. Rappelle-toi les deux distances : 107 mètres pour le petit pois, 560 mètres pour le pamplemousse.",
      },
      {
        type: "nombre",
        consigne: "On refait la maquette deux fois plus petite : le Soleil devient un ballon de 50 cm. À combien de mètres faut-il poser la Terre ?",
        attendu: 53.5,
        tolerance: 0.5,
        unite: "mètres",
        reussi: "Oui : 107 ÷ 2 = 53,5 mètres. Dans une maquette, les tailles et les distances rétrécissent ensemble.",
        rate: "Si le ballon est deux fois plus petit, que deviennent toutes les autres longueurs de la maquette ?",
        indices: {
          "214": "Tu as doublé la distance. La maquette est deux fois plus petite : toutes les longueurs sont divisées par 2.",
          "107": "Si le ballon rapetisse, toute la maquette rapetisse avec lui : les distances aussi.",
        },
      },
      {
        type: "choix",
        consigne: "Dans un livre, le Soleil est un disque d'un centimètre de large. Si le dessin gardait la bonne échelle, où serait la Terre ?",
        reponses: [
          { id: "a", texte: "À 2 centimètres du Soleil" },
          { id: "b", texte: "À une dizaine de centimètres" },
          { id: "c", texte: "À plus d'un mètre : en dehors du livre" },
        ],
        bonne: "c",
        relectures: {
          a: "C'est ce que font les dessins, mais ce n'est pas la bonne échelle. La Terre est 107 fois plus loin que le Soleil n'est large : pour un Soleil de 1 cm, cela fait 107 cm.",
          b: "Encore trop près. La distance vaut 107 fois la largeur du Soleil : 107 × 1 cm = 107 cm, plus d'un mètre.",
          c: "Oui : 107 × 1 cm = 107 cm. La Terre tomberait en dehors du livre, et elle serait un point trop petit pour être vu.",
        },
      },
    ],
    mots: [
      { mot: "L'échelle", texte: "Dans une maquette, tout est réduit de la même façon : les tailles et les distances. Ici, un mètre de maquette vaut la largeur du Soleil." },
      { mot: "Le petit pois et le pamplemousse", texte: "Si le Soleil était un ballon d'un mètre, la Terre serait un petit pois à 107 mètres et Jupiter un pamplemousse à 560 mètres." },
      { mot: "Du vide", texte: "Entre le Soleil et les planètes, il n'y a presque rien. Le système solaire est surtout fait de vide." },
    ],
  },
  // =====================================================================================
  // LE COLLÈGE
  // =====================================================================================
  ciel5: {
    accroche: [
      "Un canon au sommet d'une très haute montagne tire un boulet à l'horizontale. Il retombe un peu plus loin. Règle le tir, et tire.",
      "Plus fort, il retombe plus loin. Mais la Terre est ronde : sous le boulet, le sol s'arrondit et s'éloigne pendant qu'il tombe.",
      "Si tu tires si fort que le sol s'éloigne sous lui aussi vite qu'il tombe, où le boulet retombe-t-il ?",
    ],
    figure: canon({ alt: "La Terre, ronde, vue de loin. Au sommet d'une montagne, en haut, un canon pointe vers la droite. On règle le tir de 3 à 11 km/s, et le boulet laisse une trace." }),
    pari: {
      reponses: [
        { id: "a", texte: "Nulle part : il tombe sans arrêt et rate le sol, il tourne" },
        { id: "b", texte: "De l'autre côté de la Terre" },
        { id: "c", texte: "Il ne retombe plus : si vite, la pesanteur ne le tient plus" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le boulet tombe tout le temps, mais le sol se dérobe aussi vite : il fait le tour et revient au canon. C'est une orbite : une chute qui rate le sol.",
        b: "Tire à 6 km/s : il retombe loin, mais pas de l'autre côté. Tire à 8 km/s : le sol s'arrondit aussi vite qu'il tombe, il ne retombe nulle part, il fait le tour. Une orbite est une chute qui rate le sol.",
        c: "La pesanteur le tient toujours : regarde, il ne part pas tout droit, il tourne. Il tombe sans arrêt, et rate le sol sans arrêt. C'est ça, une orbite.",
      },
    },
    gestes: [
      {
        bouton: "Tirer de plus en plus fort",
        figure: canon({ alt: "Le même canon sur sa montagne, avec le réglage du tir et la trace du boulet." }),
        texte: "3 km/s : le boulet retombe au pied de la montagne. 6 km/s : plus loin, bien au-delà, et sa trace se courbe comme la Terre. 8 km/s : il ne retombe plus, il fait le tour et revient au canon. La maquette garde les proportions de la vraie Terre : 8 km/s, c'est 28 000 km/h.",
      },
      {
        bouton: "Tirer trop fort",
        figure: canon({ vitesse: kms(11.2), reglable: false, alt: "Le même canon, réglé à 11 km/s. Le boulet part, s'éloigne, et ne revient pas." }),
        texte: "À 11,2 km/s, le boulet s'éloigne, ralentit, mais la pesanteur, de plus en plus faible, ne le rattrape jamais : il s'en va pour de bon. C'est la vitesse de libération, celle des sondes qui partent vers Mars. Entre 8 et 11 km/s, il tourne sur un ovale, de plus en plus allongé.",
      },
      {
        bouton: "Regarder la Lune tomber",
        figure: null,
        texte: "La Station spatiale, à 400 km, tombe à 7,7 km/s et fait le tour en 90 minutes. La Lune, 60 fois plus loin du centre, tombe aussi : de 1,4 mm chaque seconde, et comme elle avance d'un kilomètre pendant ce temps, elle rate la Terre. Depuis quatre milliards d'années.",
      },
    ],
    aRefaire: "Attache une balle au bout d'une ficelle et fais-la tourner au-dessus de ta tête, dehors. Ta main tire sur la ficelle comme la Terre tire sur la Lune. Lâche la ficelle : la balle part tout droit, dans la direction où elle allait. Sans la force qui tire vers le centre, pas de tour.",
    defis: [
      {
        type: "atelier",
        consigne: "Règle le tir pour que le boulet fasse le tour de la Terre et passe dans la cible, derrière elle. Trop faible, il retombe avant ; trop fort, il passe trop loin.",
        figure: canon({
          cibles: [{ id: "arriere", x: 160, y: 230, r: 14, nom: "la cible" }],
          objectif: { corps: "boulet", cible: "arriere", mode: "passer" },
          alt: "Le canon sur sa montagne, en haut de la Terre. Une cible attend juste sous la Terre, de l'autre côté, sur le chemin d'une orbite basse.",
        }),
        reussi: "Oui, à 8 km/s. Le boulet tombe vers la Terre tout le long, et la Terre s'arrondit sous lui exactement aussi vite : il passe derrière elle sans la toucher, et reviendrait au canon.",
        rate: "Essaie les quatre tirs, avec « Recommencer » entre deux. À 6 km/s, le boulet retombe avant d'arriver derrière ; à 11, il s'éloigne trop. Il y a une vitesse juste entre les deux.",
      },
      {
        type: "nombre",
        consigne: "La Station spatiale internationale fait le tour de la Terre en 90 minutes. Combien de tours fait-elle en 24 heures ?",
        attendu: 16,
        unite: "tours",
        reussi: "Oui : 24 h font 1 440 min, et 1 440 ÷ 90 = 16. Seize levers de Soleil par jour pour les astronautes, qui tombent sans arrêt et ratent le sol seize fois.",
        rate: "Mets tout en minutes : 24 heures, c'est 24 × 60 minutes. Puis divise par 90.",
        indices: {
          "24": "Un tour par heure ? Non, un tour prend 90 minutes, une heure et demie. 1 440 minutes ÷ 90.",
          "8": "Tu as compté un tour toutes les 3 heures ? Un tour prend 90 minutes : 1 440 ÷ 90.",
          "15": "Presque : 1 440 ÷ 90 = 16 exactement.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans la Station spatiale, les astronautes flottent. Pourquoi ?",
        reponses: [
          { id: "a", texte: "À 400 km, il n'y a plus de pesanteur" },
          { id: "b", texte: "Ils tombent sans arrêt, avec la station, et ratent le sol" },
          { id: "c", texte: "La station va si vite que ça compense la pesanteur" },
        ],
        bonne: "b",
        relectures: {
          a: "À 400 km, la pesanteur vaut encore 90 % de celle du sol : un astronaute y pèserait 70 kg au lieu de 80. S'il flotte, c'est qu'il tombe, avec sa station, et que le sol se dérobe.",
          b: "Oui. La station et tout ce qu'elle contient tombent ensemble, à la même vitesse, en ratant le sol. Rien ne presse les astronautes sur le plancher : ils flottent. Comme toi dans un ascenseur dont on couperait le câble.",
          c: "Rien ne compense la pesanteur : elle agit à plein, et c'est elle qui fait tourner la station au lieu de la laisser filer tout droit. Les astronautes flottent parce qu'ils tombent avec elle.",
        },
      },
    ],
    mots: [
      { mot: "Une orbite est une chute qui rate le sol", texte: "Lancé assez vite à l'horizontale, un boulet tombe sans jamais toucher le sol : la Terre s'arrondit sous lui aussi vite qu'il tombe. Les satellites, la Station, la Lune tombent en permanence." },
      { mot: "8 km/s", texte: "La vitesse qu'il faut près du sol pour rater la Terre : 28 000 km/h, un tour en 90 minutes. À 11,2 km/s, on s'en va pour de bon : c'est la vitesse de libération." },
      { mot: "La Lune tombe", texte: "La Lune tombe depuis quatre milliards d'années. Elle rate la Terre à chaque fois." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel6: {
    accroche: [
      "Une pomme se détache et tombe : la Terre l'attire. Là-haut, la Lune tourne autour de la Terre, soixante fois plus loin du centre que la pomme.",
      "Newton se demande si c'est la même force qui tire les deux. Éloigne la pomme avec le réglage, et lis la pesanteur au compteur.",
      "À deux fois la distance du centre de la Terre, la pesanteur est-elle deux fois plus faible, quatre fois, ou la même ?",
    ],
    figure: pommeEloignee({ alt: "Une petite Terre en bas. Une pomme rouge est retenue au-dessus, à 1, 2, 3 ou 4 rayons du centre selon le réglage. Une flèche sur la pomme et un compteur disent la pesanteur, et on peut la lâcher." }),
    pari: {
      reponses: [
        { id: "a", texte: "Deux fois plus faible" },
        { id: "b", texte: "Quatre fois plus faible" },
        { id: "c", texte: "La même : la pesanteur ne dépend pas de la distance" },
      ],
      bonne: "b",
      relectures: {
        a: "Lis le compteur à 2 R : g ÷ 4, pas ÷ 2. Deux fois plus loin, quatre fois plus faible ; trois fois plus loin, neuf fois. La pesanteur baisse comme le carré de la distance.",
        b: "Gagné. À 2 R, g ÷ 4 ; à 3 R, g ÷ 9 ; à 4 R, g ÷ 16. La pesanteur baisse comme le carré de la distance au centre : c'est la loi en un sur d².",
        c: "Près du sol, on ne voit pas la différence : la tour Eiffel ne t'éloigne que de 300 m sur 6 371 km. Mais éloigne la pomme à 2 R : le compteur dit g ÷ 4. La pesanteur baisse avec la distance, et vite.",
      },
    },
    gestes: [
      {
        bouton: "Éloigner la pomme, puis la lâcher",
        figure: pommeEloignee({ alt: "La même petite Terre et la pomme réglable. Lâchée de loin, la pomme tombe lentement d'abord, puis de plus en plus vite en approchant." }),
        texte: "À 1 R, la pomme est au sol : pesanteur g. À 2 R : g ÷ 4. À 3 R : g ÷ 9. À 4 R : g ÷ 16, la flèche est seize fois plus courte. Lâche-la de là-haut : elle tombe à peine au début, puis de plus en plus vite en se rapprochant. Deux fois plus loin, quatre fois moins attirée.",
      },
      {
        bouton: "Aller jusqu'à la Lune",
        figure: { type: "droite", de: 0, a: 60, pas: 10, etiquettes: 1, marques: [{ x: 0, texte: "Terre", classe: "eau" }, { x: 1, texte: "pomme", classe: "rouge" }, { x: 60, texte: "Lune", classe: "gris" }], alt: "Une droite graduée en rayons de la Terre, de 0 à 60. La Terre est à 0, la pomme à 1, la Lune tout au bout, à 60." },
        texte: "La Lune est à 60 R du centre de la Terre. Sa pesanteur vaut donc g ÷ 3 600 : 2,7 mm/s² au lieu de 9,8 m/s². Avec ça, la Lune tombe de 1,4 mm par seconde vers la Terre : exactement ce qu'il faut pour courber son chemin en un tour de 27 jours. Newton l'a vérifié en 1687.",
      },
      {
        bouton: "Attirer tout ce qui existe",
        figure: null,
        texte: "Ce n'est pas une force de la Terre : tous les corps s'attirent, deux à deux. F = G × m₁ × m₂ ÷ d² : plus de masse, plus de force ; plus de distance, beaucoup moins. G est si petit que ton voisin ne t'attire pas assez pour le sentir. Mais la Terre est si grosse que tu tombes.",
      },
    ],
    aRefaire: "Sur le pèse-personne, lis ta masse : 40 kg, c'est la Terre qui t'attire avec 400 N, et toi qui l'attires avec les mêmes 400 N. Calcule ce que tu pèserais au sommet de l'Everest, 9 km plus loin du centre sur 6 371 : la différence ne se verrait même pas sur la balance.",
    defis: [
      {
        type: "nombre",
        consigne: "Au sol, la pesanteur vaut 9,8 m/s². À trois fois la distance du centre de la Terre, combien vaut-elle ? Arrondis au dixième.",
        attendu: 1.1,
        tolerance: 0.05,
        unite: "m/s²",
        reussi: "Oui : trois fois plus loin, 3 × 3 = 9 fois plus faible, 9,8 ÷ 9 = 1,09, environ 1,1 m/s². Une pomme y tomberait neuf fois moins vite au départ.",
        rate: "Trois fois plus loin, la pesanteur n'est pas trois fois plus faible : c'est le carré, 3 × 3 = 9. Divise 9,8 par 9.",
        indices: {
          "3.3": "Tu as divisé par 3. La loi est en un sur d² : trois fois plus loin, 3 × 3 = 9 fois plus faible.",
          "3.2": "Tu as divisé par 3. La loi est en un sur d² : trois fois plus loin, 3 × 3 = 9 fois plus faible.",
          "29.4": "Tu as multiplié par 3. Plus loin, la pesanteur est plus faible, pas plus forte : 9,8 ÷ 9.",
          "0.4": "Tu as divisé par 27 ? C'est le cube. La pesanteur baisse comme le carré de la distance : 3 × 3 = 9.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "La Lune tombe vers la Terre, sans arrêt" },
          { id: "b", texte: "La pomme attire la Terre aussi fort que la Terre attire la pomme" },
          { id: "c", texte: "Au-delà des nuages, la pesanteur s'arrête d'un coup" },
          { id: "d", texte: "À deux rayons du centre, la pesanteur est quatre fois plus faible" },
          { id: "e", texte: "La Lune flotte : la Terre ne l'attire pas" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. La pesanteur ne s'arrête jamais, elle faiblit comme le carré de la distance, et elle va dans les deux sens : la pomme tire la Terre, qui ne bouge pas parce qu'elle est bien plus lourde. La Lune tombe, et rate.",
        rate: "Deux phrases disent que la pesanteur s'arrête ou n'agit pas sur la Lune. Repense au compteur : à 4 R, la pesanteur est seize fois plus faible, pas nulle. Et à 60 R ?",
      },
      {
        type: "choix",
        consigne: "Le piège. On double la masse de la Lune, sans changer sa distance à la Terre. La force entre la Terre et la Lune…",
        reponses: [
          { id: "a", texte: "Est deux fois plus grande" },
          { id: "b", texte: "Est quatre fois plus grande" },
          { id: "c", texte: "Ne change pas : seule la distance compte" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. F = G × m₁ × m₂ ÷ d² : la masse de la Lune est multipliée par 2, la force aussi. Le carré, c'est pour la distance seulement.",
          b: "Le carré est sur la distance, pas sur les masses : doubler une masse double la force. Pour la quadrupler par la distance, il faudrait rapprocher la Lune deux fois.",
          c: "Les masses comptent autant que la distance : F = G × m₁ × m₂ ÷ d². Une Lune deux fois plus lourde est attirée deux fois plus fort. Et elle attire la Terre deux fois plus fort.",
        },
      },
    ],
    mots: [
      { mot: "Tout s'attire", texte: "Deux corps quelconques s'attirent avec la même force l'un vers l'autre : F = G × m₁ × m₂ ÷ d². G est minuscule : il faut une planète pour qu'on sente quelque chose." },
      { mot: "En un sur d²", texte: "Deux fois plus loin du centre, quatre fois plus faible ; soixante fois plus loin, 3 600 fois plus faible. La pesanteur ne s'arrête jamais, elle s'affaiblit." },
      { mot: "La pomme et la Lune", texte: "Pomme cherche Lune pour chute en commun. Même loi, même force en un sur d². Newton reçoit les candidatures depuis 1687 ; les planètes ont déjà répondu." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel7: {
    accroche: [
      "Sur la plage, la mer recouvre ton château de sable, se retire, puis revient : deux marées hautes par jour, toutes les 12 h 25.",
      "Aucun fleuve ne remplit l'océan si vite, et personne ne le vide. C'est la Lune qui tire sur l'eau. Mais elle ne passe au-dessus de toi qu'une fois par jour.",
      "Pourquoi deux marées hautes par jour, et pas une seule ?",
    ],
    figure: { type: "dessin", vue: [320, 190], alt: "La Terre vue du pôle Nord, entourée d'eau avec deux bosses, l'une vers la Lune, à droite, l'autre à l'opposé. Un point rouge, nous, sur la côte.", svg: marees({ legende: "deux bosses d'eau" }) },
    pari: {
      reponses: [
        { id: "a", texte: "Deux bosses, vers la Lune et à l'opposé, et la Terre tourne dessous" },
        { id: "b", texte: "Une seule bosse, vers la Lune, mais la Lune fait deux tours par jour" },
        { id: "c", texte: "Une bosse pour la Lune, et une pour le Soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'eau proche de la Lune est tirée plus fort que la Terre, et la Terre plus fort que l'eau lointaine : deux bosses, l'une devant, l'autre derrière. La Terre tourne dessous en 24 h et passe dans chacune.",
        b: "La Lune fait un tour en 27 jours, pas deux par jour. C'est la Terre qui tourne, en 24 h, sous deux bosses : l'une vers la Lune, l'autre à l'opposé, parce que la Terre est tirée plus fort que l'eau de l'autre côté.",
        c: "Le Soleil tire aussi, mais sa part est deux fois plus petite et il n'est pas forcément en face. Les deux marées du jour viennent de la Lune seule : deux bosses, l'une vers elle, l'autre à l'opposé.",
      },
    },
    gestes: [
      {
        bouton: "Tirer plus fort sur ce qui est près",
        figure: { type: "dessin", vue: [320, 190], alt: "La même Terre et ses deux bosses. Trois flèches bleues vers la Lune : longue sur l'eau proche, moyenne sur la Terre, courte sur l'eau lointaine.", svg: marees({ fleches: true, legende: "la Lune tire : fort, moins, encore moins" }) },
        texte: "La Lune attire en un sur d² : l'eau qui lui fait face est plus près, elle est tirée plus fort que la Terre ; l'eau de l'autre côté est plus loin, tirée moins fort que la Terre. L'eau proche s'avance, la Terre s'avance moins, l'eau lointaine reste en arrière : une bosse de chaque côté.",
      },
      {
        bouton: "Tourner sous les bosses",
        figure: FILM_DES_MAREES,
        texte: "Les bosses restent tournées vers la Lune. La Terre, elle, tourne dessous en 24 h : nous passons dans une bosse, marée haute, puis entre deux, marée basse, puis dans l'autre bosse. Deux marées hautes par jour. Et comme la Lune avance un peu sur son orbite, il faut 12 h 25 pour la rattraper, pas 12 h.",
      },
      {
        bouton: "Ajouter le Soleil",
        figure: { type: "dessin", vue: [320, 190], alt: "La Terre, la Lune à droite et le Soleil à gauche, tous les trois alignés : les bosses sont plus grosses.", svg: marees({ soleil: "aligne", legende: "alignés : grandes marées" }) },
        texte: "Le Soleil tire aussi sur l'océan, deux fois moins que la Lune. Nouvelle lune ou pleine lune : Soleil, Terre et Lune alignés tirent dans le même sens, les bosses grossissent : les vives-eaux, les grandes marées. Aux quartiers, ils tirent en travers : les marées sont faibles.",
      },
    ],
    aRefaire: "Cherche les horaires des marées d'un port, Saint-Malo par exemple, sur trois jours de suite. Note l'heure de chaque marée haute : d'une à la suivante, il y a 12 h 25, et chaque jour, la marée du matin est 50 minutes plus tard que la veille. Pendant ce temps, la Lune se lève 50 minutes plus tard, elle aussi.",
    defis: [
      {
        type: "nombre",
        consigne: "Marée haute à 6 h 00 ce matin. Vers quelle heure est la suivante ? Donne l'heure en heures, arrondie.",
        attendu: 18,
        unite: "h",
        reussi: "Oui : 6 h + 12 h 25 = 18 h 25, vers 18 h. La Terre a fait un demi-tour sous les bosses, plus un petit peu pour rattraper la Lune, qui a avancé.",
        rate: "Entre deux marées hautes, il s'écoule 12 h 25 : un demi-tour de la Terre sous les deux bosses, plus un petit rattrapage. Ajoute-les à 6 h.",
        indices: {
          "12": "12 h, c'est l'écart entre deux marées hautes, pas l'heure de la suivante. Ajoute-le à 6 h.",
          "30": "6 h + 24 h, ce serait demain matin : la bosse d'en face sera passée entre-temps. Entre deux marées hautes, 12 h 25.",
          "6": "Six heures plus tard, c'est la marée basse : nous sommes entre les deux bosses. La haute suivante est à 12 h 25 de la première.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "La Lune attire l'eau de l'océan" },
          { id: "b", texte: "Il y a une bosse d'eau du côté opposé à la Lune" },
          { id: "c", texte: "Les bosses tournent avec la Terre, en 24 h" },
          { id: "d", texte: "Les grandes marées ont lieu à la pleine lune et à la nouvelle lune" },
          { id: "e", texte: "Le Soleil ne joue aucun rôle dans les marées" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Les bosses restent tournées vers la Lune, c'est la Terre qui tourne dessous. Et le Soleil ajoute sa part, deux fois plus petite : grandes marées quand il est aligné avec la Lune.",
        rate: "Deux intrus. L'un fait tourner les bosses avec la Terre : regarde le film, elles restent vers la Lune. L'autre oublie le Soleil, qui tire aussi, moins fort.",
      },
      {
        type: "choix",
        consigne: "Le piège. La Lune est à la verticale de l'océan Indien, exactement à l'opposé de la Bretagne. En Bretagne, la mer est…",
        reponses: [
          { id: "a", texte: "Basse : toute l'eau est tirée vers la Lune, de l'autre côté" },
          { id: "b", texte: "Haute : c'est la bosse opposée à la Lune" },
          { id: "c", texte: "Entre les deux : la Lune est trop loin pour agir" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est l'idée qui vient en premier, et elle ne donnerait qu'une marée haute par jour. Or il y en a deux : à l'opposé de la Lune, la Terre est tirée plus fort que l'eau, qui reste en arrière et fait une bosse. Marée haute en Bretagne.",
          b: "Oui. À l'opposé de la Lune, l'eau est tirée moins fort que la Terre : elle reste en arrière et forme la deuxième bosse. Marée haute en Bretagne, en même temps que dans l'océan Indien.",
          c: "La Lune agit sur toute la Terre, de tous les côtés : c'est la différence entre près et loin qui fait les bosses. À l'opposé de la Lune, l'eau reste en arrière : marée haute.",
        },
      },
    ],
    mots: [
      { mot: "Deux bosses", texte: "La Lune tire l'eau proche plus que la Terre, et la Terre plus que l'eau lointaine. L'eau fait une bosse vers la Lune et une à l'opposé, et la Terre tourne dessous." },
      { mot: "12 h 25", texte: "Deux marées hautes par jour, séparées de 12 h 25 : un demi-tour de la Terre, plus de quoi rattraper la Lune, qui a avancé sur son orbite. Chaque jour, 50 minutes plus tard." },
      { mot: "Vives-eaux", texte: "Pleine lune ou nouvelle lune : Soleil, Terre et Lune alignés, les deux tirent ensemble, les marées sont grandes. Aux quartiers, ils tirent en travers : mortes-eaux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  ciel8: {
    accroche: [
      "Io, une lune de Jupiter, passe derrière la planète toutes les 42 h 28 min, réglée comme une horloge. En 1676, Rømer note l'heure de chaque passage.",
      "Quand la Terre s'éloigne de Jupiter, les passages prennent du retard ; quand elle s'en rapproche, ils reviennent en avance. D'un bout à l'autre, 22 minutes d'écart.",
      "L'horloge de Jupiter, elle, ne change pas. Qu'est-ce qui traîne en chemin ?",
    ],
    figure: jupiter({ loin: true, alt: "Le Soleil au centre, l'orbite de la Terre autour, et Jupiter loin à droite avec sa lune Io. La Terre est dessinée deux fois : du côté de Jupiter, et du côté opposé." }),
    pari: {
      reponses: [
        { id: "a", texte: "La lumière : elle met du temps à traverser la distance en plus" },
        { id: "b", texte: "Jupiter : elle ralentit quand la Terre s'éloigne" },
        { id: "c", texte: "Les horloges de 1676, trop peu précises" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On ne voit Io que quand sa lumière arrive. Terre loin de Jupiter, la lumière a tout le diamètre de l'orbite terrestre à traverser en plus, et ça lui prend du temps : 22 minutes, a mesuré Rømer. La lumière n'est pas instantanée.",
        b: "Jupiter et Io ne savent pas où est la Terre : leur horloge tourne pareil. Ce qui change, c'est le chemin de la lumière jusqu'à nous, plus long quand la Terre est loin. Et la lumière met du temps à le faire.",
        c: "Les horloges étaient bonnes, et le retard revient chaque année, toujours dans le même sens : en retard quand la Terre s'éloigne, en avance quand elle revient. C'est la lumière qui prend son temps.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer le retard",
        figure: jupiter({ loin: true, chemins: true, alt: "Le même dessin, avec le chemin de la lumière d'Io jusqu'à la Terre proche, puis jusqu'à la Terre lointaine : 300 millions de km de plus." }),
        texte: "Terre loin de Jupiter, la lumière d'Io fait 300 millions de km de plus, le diamètre de notre orbite, et arrive 22 minutes plus tard, a mesuré Rømer. Il en tire une vitesse : plus de 200 000 km/s. On sait aujourd'hui que le retard est de 16 min 40 s et la vitesse de 300 000 km/s.",
      },
      {
        bouton: "Compter en secondes et en années",
        figure: {
          type: "tableau",
          entetes: ["d'où vient la lumière", "distance", "temps de trajet"],
          lignes: [["la Lune", "384 000 km", "1,3 s"], ["le Soleil", "150 millions de km", "8 min 20 s"], ["Neptune", "4,5 milliards de km", "4 h"], ["l'étoile voisine", "40 000 milliards de km", "4 ans"]],
          alt: "Un tableau : la Lune, 384 000 km, 1,3 seconde ; le Soleil, 150 millions de km, 8 minutes 20 ; Neptune, 4 heures ; l'étoile voisine, 4 ans.",
        },
        texte: "À 300 000 km/s, la lumière de la Lune met 1,3 s, celle du Soleil 8 min 20 s, celle de Neptune 4 h. Pour l'étoile la plus proche, il faut compter en années : 4 ans. On dit qu'elle est à 4 années-lumière. Une année-lumière, c'est une distance : le chemin de la lumière en un an.",
      },
      {
        bouton: "Regarder dans le passé",
        figure: null,
        texte: "Ce que tu vois, c'est la lumière qui arrive, pas l'objet tel qu'il est maintenant. Le Soleil que tu vois est celui d'il y a 8 minutes. Véga, une étoile brillante de l'été, est celle d'il y a 25 ans. La galaxie d'Andromède, visible à l'œil nu par nuit noire, celle d'il y a 2,5 millions d'années.",
      },
    ],
    aRefaire: "Un soir d'été, sans nuages, trouve Véga : l'étoile la plus brillante presque au-dessus de ta tête, vers 23 h. Sa lumière est partie il y a 25 ans, quand tes parents étaient enfants. Cherche ensuite Andromède, une petite tache floue, dont la lumière est partie avant qu'il y ait des humains.",
    defis: [
      {
        type: "nombre",
        consigne: "La Lune est à 384 000 km. La lumière va à 300 000 km/s. Combien de temps met-elle pour venir de la Lune ? Arrondis au dixième de seconde.",
        attendu: 1.3,
        tolerance: 0.05,
        unite: "s",
        reussi: "Oui : 384 000 ÷ 300 000 = 1,28 s, environ 1,3 s. Quand on parle à un astronaute sur la Lune, chaque réponse arrive avec 2,6 s de retard, l'aller et le retour.",
        rate: "Le temps, c'est la distance divisée par la vitesse : 384 000 km ÷ 300 000 km/s.",
        indices: {
          "0.8": "Tu as divisé dans l'autre sens. Le temps, c'est la distance ÷ la vitesse : 384 000 ÷ 300 000.",
          "128": "Tu as oublié une virgule : 384 000 ÷ 300 000 = 1,28, pas 128.",
          "1": "Presque : 384 000 ÷ 300 000 = 1,28, arrondi au dixième, 1,3.",
        },
      },
      {
        type: "nombre",
        consigne: "Le Soleil est à 150 millions de km. Combien de minutes sa lumière met-elle pour nous arriver ? Arrondis à la minute.",
        attendu: 8,
        tolerance: 0.5,
        unite: "min",
        reussi: "Oui : 150 000 000 ÷ 300 000 = 500 s, soit 8 min 20 s, environ 8 minutes. Le Soleil que tu vois est celui d'il y a 8 minutes.",
        rate: "Divise d'abord la distance par la vitesse, 150 000 000 ÷ 300 000, pour avoir des secondes. Puis passe en minutes : ÷ 60.",
        indices: {
          "500": "500 secondes, c'est juste ! On demande des minutes : 500 ÷ 60.",
          "50": "150 ÷ 3 = 50, mais les unités : 150 millions ÷ 300 000 = 500 secondes, et 500 ÷ 60 ≈ 8 minutes.",
          "5": "500 secondes ÷ 60, c'est un peu plus de 8 minutes, pas 5.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Si le Soleil s'éteignait maintenant, à quel moment le verrions-nous s'éteindre ?",
        reponses: [
          { id: "a", texte: "Tout de suite : le ciel deviendrait noir d'un coup" },
          { id: "b", texte: "8 minutes plus tard" },
          { id: "c", texte: "1,3 seconde plus tard, comme pour la Lune" },
        ],
        bonne: "b",
        relectures: {
          a: "La dernière lumière partie du Soleil est encore en route : elle met 8 minutes à venir. Pendant 8 minutes, nous verrions un Soleil qui n'existe plus.",
          b: "Oui. Sa dernière lumière mettrait 8 min 20 s à nous arriver. Pendant ce temps, nous verrions encore briller un Soleil déjà éteint : regarder loin, c'est regarder dans le passé.",
          c: "1,3 s, c'est pour la Lune, 384 000 km. Le Soleil est 400 fois plus loin : 8 minutes. Nous le verrions encore briller pendant 8 minutes.",
        },
      },
    ],
    mots: [
      { mot: "300 000 km/s", texte: "La vitesse de la lumière : vite, mais pas instantané. 1,3 s de la Lune, 8 min du Soleil, 4 ans de l'étoile la plus proche. Rømer l'a compris en 1676 grâce aux lunes de Jupiter en retard." },
      { mot: "Regarder loin, c'est voir le passé", texte: "« Il y a bien longtemps, dans une galaxie lointaine, très lointaine » : le générique est de la physique. Andromède est à 2,5 millions d'années-lumière ; ce qu'on y voit ce soir est d'il y a bien longtemps." },
      { mot: "L'année-lumière", texte: "Une distance, pas un temps : le chemin de la lumière en un an, 9 500 milliards de km. L'étoile la plus proche est à 4 années-lumière ; le Soleil, à 8 minutes-lumière." },
    ],
  },
  // -------------------------------------------------------------------------------------
  ciel12: {
    accroche: [
      "Sur l'affiche du club d'astronomie, on lit : « Sirius, l'étoile la plus brillante de la nuit, à 8,6 années-lumière ».",
      "Ton cousin s'étonne : « 8,6 années ? Elle est toute jeune, cette étoile ! »",
      "Que mesure vraiment ce nombre ?",
    ],
    figure: affiche("L'affiche du club d'astronomie : Orion et les trois étoiles de sa ceinture ; leur ligne, prolongée vers le bas à gauche, mène à Sirius. En bas : « Sirius, à 8,6 années-lumière »."),
    pari: {
      reponses: [
        { id: "a", texte: "Son âge : Sirius brille depuis 8,6 ans" },
        { id: "b", texte: "Sa distance : le chemin de sa lumière en 8,6 ans" },
        { id: "c", texte: "Le temps qu'il faudrait à une fusée pour y aller" },
      ],
      bonne: "b",
      relectures: {
        a: "Sirius brille depuis bien plus longtemps : des millions d'années. Le nombre de l'affiche n'est pas un âge. C'est une distance : le chemin que sa lumière parcourt en 8,6 ans, à 300 000 km par seconde.",
        b: "Gagné. Une année-lumière est une distance : le chemin de la lumière en un an. Sirius est si loin que sa lumière, à 300 000 km par seconde, met 8,6 ans à nous arriver.",
        c: "Une fusée va bien moins vite que la lumière : à 11 km par seconde, il lui faudrait plus de 200 000 ans pour aller jusqu'à Sirius. Le nombre de l'affiche, c'est le chemin que la lumière fait en 8,6 ans.",
      },
    },
    gestes: [
      {
        bouton: "Compter le chemin d'une année",
        figure: {
          type: "tableau",
          entetes: ["durée", "chemin de la lumière"],
          lignes: [["1 seconde", "300 000 km"], ["1 minute", "18 millions de km"], ["1 heure", "1,08 milliard de km"], ["1 jour", "25,9 milliards de km"], ["1 an", "9 460 milliards de km"]],
          surligner: [[4, 1]],
          alt: "Un tableau. En 1 seconde, la lumière parcourt 300 000 km ; en 1 minute, 18 millions de km ; en 1 heure, 1,08 milliard ; en 1 jour, 25,9 milliards ; en 1 an, 9 460 milliards de km.",
        },
        texte: "À 300 000 km par seconde, la lumière fait 18 millions de km en une minute, 25,9 milliards en un jour. En un an, 365 jours, 9 460 milliards de km : 9,46 × 10¹² km. C'est une année-lumière, une longueur comme le kilomètre, en bien plus grand.",
      },
      {
        bouton: "Mesurer le ciel",
        figure: regleDuCiel({ alt: "Dans le ciel noir, une règle de 100 000 km à 10²⁰ km, en puissances de dix. Dessus, la Lune, le Soleil, Neptune, l'étoile voisine, Sirius, Andromède, et un trait doré : 1 année-lumière." }),
        texte: "Traîne le voyage le long de la règle. Sur le trait doré, la lumière met 365 jours, un an : 9,46 × 10¹² km, une année-lumière. L'étoile voisine du Soleil est à 4,2 années-lumière, Sirius à 8,6, la galaxie d'Andromède à 2,5 millions.",
      },
      {
        bouton: "Changer de voyageur",
        figure: regleDuCiel({ curseur: { ...VOYAGE, x: 196 }, reglages: [MESSAGERS], alt: "La même règle, le voyage posé sur Sirius, avec un réglage : la lumière, une fusée ou un avion fait le voyage." }),
        texte: "Change de voyageur : la distance ne bouge pas, le temps si. Jusqu'à Sirius, 8,6 années-lumière, la lumière met 8,6 ans ; une fusée à 11 km par seconde, 234 000 ans. L'année-lumière mesure le chemin, pas le voyage.",
      },
    ],
    aRefaire: "Un soir d'hiver sans nuages, trouve Orion et les trois étoiles alignées de sa ceinture. Prolonge leur ligne vers le bas et la gauche : la première étoile très brillante, c'est Sirius. La lumière qui entre dans ton œil est partie il y a 8,6 ans : elle a fait 8,6 années-lumière.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve jusqu'où va la lumière en un an : lâche le voyage là où elle met juste un an, et lis la distance.",
        figure: regleDuCiel({
          objectif: { corps: "v", mode: "arreter", mesure: { cle: "annees", min: 0.95, max: 1.05 } },
          alt: "La règle des distances du ciel, de la Terre à la galaxie d'Andromède, et le curseur du voyage.",
        }),
        reussi: "Oui : en un an, la lumière parcourt 9,46 × 10¹² km, presque dix mille milliards de kilomètres. Cette longueur a un nom : une année-lumière.",
        rate: "Lis la dernière ligne du compteur : le temps du voyage. Cherche où elle dit 365 jours, entre Neptune et l'étoile voisine.",
      },
      {
        type: "nombre",
        consigne: "L'étoile voisine du Soleil est à 4,0 × 10¹³ km. Une année-lumière vaut 9,46 × 10¹² km. À combien d'années-lumière est-elle ? Arrondis au dixième.",
        attendu: 4.2,
        tolerance: 0.05,
        unite: "années-lumière",
        reussi: "Oui : 4,0 × 10¹³ km, c'est 40 × 10¹² km, et 40 ÷ 9,46 ≈ 4,2. Sa lumière voyage 4,2 ans avant d'arriver ici.",
        rate: "Des kilomètres aux années-lumière, on divise par 9,46 × 10¹². Écris d'abord 4,0 × 10¹³ sous la forme 40 × 10¹².",
        // Les erreurs prévisibles, arrondies au dixième comme le demande la consigne, ou pas arrondies.
        indices: {
          "0.2": "Tu as divisé dans l'autre sens. On cherche combien de fois 9,46 × 10¹² km entrent dans 4,0 × 10¹³ km.",
          "0.24": "Tu as divisé dans l'autre sens. On cherche combien de fois 9,46 × 10¹² km entrent dans 4,0 × 10¹³ km.",
          "0.4": "Il manque une puissance de dix : 10¹³ ÷ 10¹² = 10. Multiplie ton résultat par 10.",
          "0.42": "Il manque une puissance de dix : 10¹³ ÷ 10¹² = 10. Multiplie ton résultat par 10.",
          "42.3": "Une puissance de dix de trop : 10¹³ ÷ 10¹² = 10, pas 100.",
          "42": "Une puissance de dix de trop : 10¹³ ÷ 10¹² = 10, pas 100.",
          "4": "Presque : 40 ÷ 9,46 ≈ 4,23. Arrondi au dixième, cela fait 4,2.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une sonde spatiale file à 30 km par seconde, dix mille fois moins vite que la lumière. Combien de temps lui faut-il pour parcourir une année-lumière ?",
        reponses: [
          { id: "a", texte: "Un an : une année-lumière, c'est un an de voyage" },
          { id: "b", texte: "Dix mille ans" },
          { id: "c", texte: "Un dix-millième d'année, moins d'une heure" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège : une année-lumière n'est pas une durée, c'est le chemin que la lumière fait en un an. La sonde, dix mille fois plus lente, met dix mille fois plus longtemps : dix mille ans.",
          b: "Oui. Une année-lumière, ce sont 9,46 × 10¹² km : la lumière les parcourt en un an, la sonde, dix mille fois plus lente, en dix mille ans. La distance est la même ; le temps dépend de qui voyage.",
          c: "Plus lent veut dire plus long, pas plus court : dix mille fois moins vite, c'est dix mille fois plus de temps. La sonde met dix mille ans pour une année-lumière, que la lumière parcourt en un an.",
        },
      },
    ],
    mots: [
      { mot: "L'année-lumière", texte: "Une distance, pas une durée : le chemin de la lumière en un an, à 300 000 km par seconde, soit 9,46 × 10¹² km." },
      { mot: "Les distances en temps de lumière", texte: "La Lune est à 1,3 seconde-lumière, le Soleil à 8,3 minutes-lumière, Neptune à 4,2 heures-lumière, l'étoile voisine à 4,2 années-lumière. Chaque fois, une distance." },
      { mot: "Changer d'unité", texte: "Des années-lumière aux kilomètres, on multiplie par 9,46 × 10¹² ; des kilomètres aux années-lumière, on divise. Comme des kilomètres aux mètres, avec un nombre plus grand." },
    ],
  },
  ciel13: {
    accroche: [
      "Le 12 août 2026, en Espagne, la Lune a caché tout le Soleil : la nuit est tombée d'un coup, avant l'heure, pendant près de deux minutes.",
      "Pourtant, la Lune est 400 fois moins large que le Soleil.",
      "Comment peut-elle le cacher tout entier ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "À gauche, le grand Soleil. Au milieu, la petite Lune ; derrière elle, son ombre, un cône étroit qui touche la Terre, à droite, en un petit point noir. Les tailles ne sont pas à l'échelle.",
      svg: SCENE_DE_L_ECLIPSE,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Elle est aussi bien plus près de nous" },
        { id: "b", texte: "La lumière du Soleil se courbe autour d'elle" },
        { id: "c", texte: "C'est l'ombre de la Terre qui cache le Soleil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le Soleil est 400 fois plus large que la Lune, mais aussi presque 400 fois plus loin. Vus d'ici, ils paraissent de la même taille : quand la Lune passe juste devant, elle le couvre tout entier.",
        b: "La lumière file en ligne droite, elle ne contourne pas la Lune. La Lune cache le Soleil parce qu'elle est presque 400 fois plus près de nous : vus d'ici, les deux paraissent de la même taille.",
        c: "L'ombre de la Terre ne peut pas tomber sur la Terre elle-même. Elle tombe parfois sur la Lune : c'est l'éclipse de Lune. Dans une éclipse de Soleil, c'est la Lune, passée devant, qui le cache.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner la Lune",
        figure: {
          type: "film",
          vue: [320, 190],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDeLOrbite),
          legendes: ["Nouvelle lune : son ombre sur la Terre", "Premier quartier : aucune ombre", "Pleine lune : dans l'ombre de la Terre", "Dernier quartier : aucune ombre"],
          alt: "Vue de dessus : la Lune fait le tour de la Terre, éclairée par le Soleil à gauche. Entre le Soleil et la Terre, son ombre touche la Terre ; derrière la Terre, elle entre dans son ombre et rougit.",
        },
        texte: "La Lune fait le tour de la Terre en un mois. À la nouvelle lune, elle passe entre le Soleil et la Terre : son ombre peut tomber sur nous, c'est l'éclipse de Soleil. À la pleine lune, elle passe derrière la Terre et peut entrer dans son ombre : l'éclipse de Lune.",
      },
      {
        bouton: "Comparer le Soleil et la Lune",
        figure: {
          type: "tableau",
          entetes: ["", "diamètre", "distance"],
          lignes: [["Soleil", "1 392 000 km", "150 millions de km"], ["Lune", "3 474 km", "384 400 km"], ["Soleil ÷ Lune", "environ 400", "environ 390"]],
          surligner: [[2, 1], [2, 2]],
          alt: "Un tableau. Le Soleil : 1 392 000 km de diamètre, à 150 millions de km. La Lune : 3 474 km de diamètre, à 384 400 km. Le Soleil est environ 400 fois plus large et 390 fois plus loin.",
        },
        texte: "Le Soleil est environ 400 fois plus large que la Lune, et environ 390 fois plus loin. Les deux rapports sont presque égaux : vus d'ici, le Soleil et la Lune paraissent de la même taille. Ton pouce, tendu devant ton œil, cache bien un immeuble au loin.",
      },
      {
        bouton: "Regarder de côté",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "Vue de côté : la ligne du Soleil à la Terre, et le chemin de la Lune, penché. La Lune, à la nouvelle lune, est au-dessus de la ligne : son ombre passe au-dessus de la Terre. La pente est exagérée.",
          svg: L_ORBITE_DE_COTE,
        },
        texte: "Vu de côté, le chemin de la Lune penche d'environ 5° sur la ligne du Soleil à la Terre (exagéré ici). Le plus souvent, à la nouvelle lune, la Lune passe un peu au-dessus ou au-dessous, et son ombre manque la Terre. D'où deux à cinq éclipses de Soleil par an, pas douze.",
      },
    ],
    aRefaire: "Dans une pièce sombre, une lampe de poche posée sur la table, c'est le Soleil ; une orange, la Terre ; une bille, la Lune. Fais tourner la bille autour de l'orange : quand son ombre tombe-t-elle sur l'orange ? Quand entre-t-elle dans l'ombre de l'orange ? Une vraie éclipse de Soleil, jamais à l'œil nu.",
    defis: [
      {
        type: "choix",
        consigne: "Ce soir, la Lune est pleine. Quelle éclipse peut avoir lieu cette nuit ?",
        reponses: [
          { id: "a", texte: "Une éclipse de Soleil" },
          { id: "b", texte: "Une éclipse de Lune" },
          { id: "c", texte: "Aucune : une éclipse a toujours lieu de jour" },
        ],
        bonne: "b",
        relectures: {
          a: "Une éclipse de Soleil a lieu à la nouvelle lune, quand la Lune passe entre le Soleil et la Terre. Pleine, la Lune est de l'autre côté de la Terre : elle peut entrer dans son ombre. C'est l'éclipse de Lune.",
          b: "Oui. Pleine, la Lune est derrière la Terre, à l'opposé du Soleil. Si les trois sont bien alignés, elle entre dans l'ombre de la Terre et devient rouge sombre : une éclipse de Lune, visible de toute la nuit.",
          c: "L'éclipse de Lune a lieu la nuit : la Lune pleine, derrière la Terre, entre dans son ombre. Toute la moitié de la Terre où il fait nuit peut la voir, et elle dure jusqu'à près de deux heures.",
        },
      },
      {
        type: "nombre",
        consigne: "La Lune, large de 3 474 km, cache tout juste le Soleil, 400 fois plus large. Le Soleil est donc 400 fois plus loin que la Lune, qui est à 384 400 km. À combien de millions de km est le Soleil ? Arrondis à l'unité.",
        attendu: 154,
        tolerance: 0.5,
        unite: "millions de km",
        reussi: "Oui : 384 400 × 400 = 153 760 000 km, environ 154 millions. La vraie distance est 150 millions : le Soleil est 390 fois plus loin, pas tout à fait 400. Le calcul tombe très près.",
        rate: "400 fois plus loin : multiplie 384 400 km par 400, puis compte les millions de ton résultat.",
        indices: {
          "961": "Tu as divisé : 384 400 ÷ 400. Le Soleil est plus loin que la Lune, il faut multiplier.",
          "153760000": "Juste, en kilomètres. La consigne demande des millions de km : combien de millions ?",
          "15": "Il manque un zéro. 384 400 × 400 : compte bien les chiffres.",
          "1538": "Un zéro de trop. 384 400 × 400 fait environ 150 millions, pas 1 500.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une éclipse de Soleil a lieu à la nouvelle lune, et il y a une nouvelle lune chaque mois. Y a-t-il donc une éclipse de Soleil chaque mois ?",
        reponses: [
          { id: "a", texte: "Oui, chaque mois, quelque part sur Terre" },
          { id: "b", texte: "Non : la Lune passe souvent à côté de l'alignement" },
          { id: "c", texte: "Non : seulement en été, quand le Soleil est haut" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Le chemin de la Lune penche d'environ 5° : à la plupart des nouvelles lunes, elle passe un peu au-dessus ou au-dessous de la ligne Soleil-Terre, et son ombre manque la Terre. Deux à cinq éclipses par an.",
          b: "Oui. Le chemin de la Lune penche d'environ 5° sur celui de la Terre. Le plus souvent, elle passe au-dessus ou au-dessous de l'alignement ; il faut une nouvelle lune juste sur la ligne : deux à cinq fois par an.",
          c: "Les saisons n'y sont pour rien : il y a des éclipses en hiver comme en été. Ce qui compte, c'est l'alignement exact. La Lune, sur un chemin penché de 5°, passe le plus souvent un peu à côté.",
        },
      },
    ],
    mots: [
      { mot: "L'éclipse de Soleil", texte: "La Lune passe entre le Soleil et la Terre et le cache. Toujours à la nouvelle lune, et vue seulement d'une bande étroite de la Terre, celle où tombe son ombre." },
      { mot: "L'éclipse de Lune", texte: "La Lune passe dans l'ombre de la Terre. Toujours à la pleine lune, vue de toute la moitié de la Terre où il fait nuit. La Lune devient rouge sombre." },
      { mot: "Jamais le Soleil à l'œil nu", texte: "Même presque tout caché, le Soleil brûle la rétine, sans douleur. Seulement avec des lunettes d'éclipse aux normes, ou par un trou d'épingle qui projette son image sur une feuille." },
    ],
  },
  ciel14: {
    accroche: [
      "Le Soleil se lève à l'est, monte jusqu'à midi, puis se couche à l'ouest. Le lendemain, il recommence.",
      "Pendant ce temps, tu n'as pas bougé de ta chaise.",
      "Qui a tourné, le Soleil ou toi ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 165],
      alt: "L'horizon. Le Soleil, dessiné trois fois sur un arc en pointillés : le matin à l'est, à gauche ; à midi, au plus haut, au sud ; le soir à l'ouest, à droite.",
      svg: LE_SOLEIL_QUI_PASSE,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le Soleil : il fait le tour de la Terre en un jour" },
        { id: "b", texte: "La Terre : elle tourne sur elle-même en un jour" },
        { id: "c", texte: "Personne : le Soleil s'éteint le soir" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est ce qu'on voit, et ce qu'on a cru pendant des siècles. Mais c'est la Terre qui tourne sur elle-même, en un jour. Tu es emporté avec elle : le Soleil semble passer dans le ciel, comme les arbres semblent filer quand tu roules.",
        b: "Gagné. La Terre tourne sur elle-même, autour de l'axe des pôles, en un jour. Tu tournes avec elle : vers le Soleil le matin, face à lui à midi, dos à lui la nuit. Le Soleil, lui, ne fait pas le tour de la Terre.",
        c: "Le Soleil brille sans arrêt. Le soir, c'est ta moitié de la Terre qui, en tournant, passe de son côté à l'autre : il fait nuit chez toi et jour de l'autre côté du monde.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner la Terre",
        figure: {
          type: "film",
          vue: [320, 180],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDeLaRotation),
          legendes: ["6 h : le Soleil se lève", "Midi : face au Soleil", "18 h : le Soleil se couche", "Minuit : dos au Soleil"],
          alt: "La Terre vue au-dessus du pôle Nord, éclairée par le Soleil à gauche, sa moitié droite dans la nuit. Un bonhomme rouge, sur son bord, fait le tour avec elle : matin, midi, soir, minuit.",
        },
        texte: "La Terre tourne sur elle-même, autour de l'axe des pôles, en 24 heures : c'est la rotation. La moitié tournée vers le Soleil est dans le jour, l'autre dans la nuit. Le bonhomme, c'est toi : le matin, tu arrives dans la lumière ; le soir, tu la quittes.",
      },
      {
        bouton: "Faire le tour du Soleil",
        figure: {
          type: "dessin",
          vue: [320, 170],
          alt: "Le Soleil au milieu d'un ovale en pointillés, le chemin de la Terre : un tour en 365 jours et un quart. Une petite flèche autour de la Terre : un tour sur elle-même en 24 h.",
          svg: LE_TOUR_DU_SOLEIL,
        },
        texte: "En même temps, la Terre fait le tour du Soleil : c'est la révolution. Un tour dure 365 jours et un quart, une année. Les quarts mis de côté font un jour entier tous les quatre ans : le 29 février des années bissextiles.",
      },
      {
        bouton: "Comparer les planètes",
        figure: {
          type: "tableau",
          entetes: ["planète", "un tour sur elle-même", "un tour du Soleil"],
          lignes: [["Terre", "24 h", "365 jours"], ["Mars", "24 h 37 min", "687 jours"], ["Jupiter", "9 h 56 min", "4 333 jours"], ["Vénus", "243 jours", "225 jours"]],
          surligner: [[3, 1], [3, 2]],
          alt: "Un tableau. La Terre : un tour sur elle-même en 24 h, un tour du Soleil en 365 jours. Mars : 24 h 37 min et 687 jours. Jupiter : 9 h 56 min et 4 333 jours. Vénus : 243 jours et 225 jours.",
        },
        texte: "Chaque planète a ses deux tours. Mars tourne presque comme nous, mais met 687 jours à faire le tour du Soleil. Jupiter tourne sur elle-même en moins de 10 heures. Vénus tourne si lentement qu'un tour sur elle-même dure plus longtemps que son année.",
      },
    ],
    aRefaire: "Dans une pièce sombre, une lampe de poche allumée, c'est le Soleil. Dessine au feutre un petit bonhomme sur une orange : c'est toi. Fais tourner l'orange sur elle-même : quand le bonhomme voit-il la lampe se lever, se coucher ? Puis fais-lui faire le tour de la lampe, en tournant toujours.",
    defis: [
      {
        type: "choix",
        consigne: "À Paris, il est midi : le Soleil est au plus haut. Au même instant, en Nouvelle-Zélande, presque de l'autre côté de la Terre, quelle heure est-il à peu près ?",
        reponses: [
          { id: "a", texte: "Midi aussi" },
          { id: "b", texte: "Minuit" },
          { id: "c", texte: "6 h du matin" },
        ],
        bonne: "b",
        relectures: {
          a: "Il ne peut pas être midi partout en même temps : une moitié de la Terre est dans le jour, l'autre dans la nuit. De l'autre côté de la Terre, on tourne le dos au Soleil : il est à peu près minuit.",
          b: "Oui. Paris fait face au Soleil ; la Nouvelle-Zélande, presque à l'opposé, lui tourne le dos. Il y est à peu près minuit. Douze heures plus tard, ce sera l'inverse.",
          c: "À 6 h, on arrive au bord du jour : c'est un quart de tour plus loin. Presque à l'opposé de Paris, c'est un demi-tour : la Nouvelle-Zélande tourne le dos au Soleil, il y est à peu près minuit.",
        },
      },
      {
        type: "nombre",
        consigne: "Mars fait le tour du Soleil en 687 jours. Combien d'années de la Terre, de 365 jours, cela fait-il ? Arrondis au dixième.",
        attendu: 1.9,
        tolerance: 0.05,
        unite: "années",
        reussi: "Oui : 687 ÷ 365 ≈ 1,88, soit 1,9 année. Presque deux de nos années : un enfant de 12 ans sur Terre en aurait à peine plus de 6 sur Mars.",
        rate: "Une année de Mars dure 687 jours, une année de la Terre 365. Combien de fois 365 dans 687 ? Divise, puis arrondis au dixième.",
        indices: {
          "322": "Tu as soustrait : 687 − 365 donne des jours, pas des années. Divise 687 par 365.",
          "0.5": "Tu as divisé dans l'autre sens. Une année de Mars dure plus longtemps qu'une des nôtres : divise 687 par 365.",
          "2": "C'est l'arrondi à l'unité. Au dixième : 687 ÷ 365 ≈ 1,88.",
          "250755": "Tu as multiplié. Pour savoir combien de fois 365 jours tiennent dans 687 jours, divise.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Le Soleil se lève à l'est et se couche à l'ouest. Dans quel sens la Terre tourne-t-elle sur elle-même ?",
        reponses: [
          { id: "a", texte: "D'est en ouest, comme le Soleil" },
          { id: "b", texte: "D'ouest en est, à l'inverse du Soleil" },
          { id: "c", texte: "Elle ne tourne pas : c'est le Soleil qui tourne" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Dans un train qui part vers l'est, les arbres semblent filer vers l'ouest. La Terre tourne d'ouest en est : c'est pour cela que le Soleil semble aller de l'est vers l'ouest.",
          b: "Oui. La Terre tourne d'ouest en est ; le Soleil semble donc aller dans l'autre sens, d'est en ouest, comme les arbres qui défilent à l'envers par la fenêtre du train.",
          c: "La Terre tourne bel et bien sur elle-même, en un jour. Le Soleil semble passer dans le ciel parce que nous tournons, d'ouest en est : il semble donc aller d'est en ouest.",
        },
      },
    ],
    mots: [
      { mot: "La rotation", texte: "Le tour de la Terre sur elle-même, autour de l'axe des pôles : un tour par jour, en 24 heures, d'ouest en est. Elle fait le jour et la nuit." },
      { mot: "La révolution", texte: "Le tour de la Terre autour du Soleil : un tour par an, en 365 jours et un quart. D'où une année bissextile, de 366 jours, tous les quatre ans." },
      { mot: "Par rapport à", texte: "Vu de la Terre, le Soleil passe dans le ciel. Vu du Soleil, c'est la Terre qui tourne. Un mouvement se décrit toujours par rapport à quelque chose." },
    ],
  },
};
