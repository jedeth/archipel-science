/*
  LA FABRIQUE DE L'OCÉAN
  ======================
  « L'océan des notions » est né comme une ébauche : une grande page où Jérôme a choisi
  les îles, leurs étapes et leurs cartes à collectionner. Les fichiers de cette ébauche sont
  rangés à côté, dans le dossier « sources ». Ils ne sont pas écrits pour le jeu : ce sont
  des scripts qui remplissent de grands tableaux (MATHS, PHYSIQUE, PRIMAIRE…).

  Ce programme les lit, garde ce qui sert au jeu, et écrit trois fichiers dans src/ocean :

    catalogue.js : les mers, les archipels, les îles et leurs étapes ;
    cartes.js    : le texte des cartes prêtes (titre, règle, phrase, niveau) ;
    figures.js   : le dessin de chaque carte, et les dégradés que ces dessins utilisent.

  Et un quatrième depuis le 26 décembre 2026, qui ne vient pas de l'ébauche :
    cartes-de-notion.js : les cartes des notions qu'on lit avant de pouvoir les jouer.

  POUR LE RELANCER (après une retouche dans « sources ») :

      cd jeu-physique
      node outils/ocean/fabriquer.mjs

  Un test (src/ocean/fabrique.test.js) refait le travail en mémoire et vérifie que les
  trois fichiers enregistrés sont bien ceux que la fabrique écrirait aujourd'hui.

  QUELLES ÎLES ? Celles qui ont au moins une carte prête (toutes celles du primaire, et
  celles du collège écrites au cran 2), celles qui sont déjà dans le jeu, et celles que la
  source marque « preparee » (une île du lycée sans carte encore : « La boîte noire », 11 décembre
  2026, puis « Le tambour », le 12 ; voir SECONDE.md). Précisément, « La boîte noire » le 11 décembre
  2026). Les autres îles de l'ébauche ne sont que comptées : sur l'écran, ce
  sont des îles « dans la brume ».
*/
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const SOURCES = join(ICI, "sources");
const SORTIE = join(ICI, "..", "..", "src", "ocean");

// L'ordre compte : chaque fichier se sert de ce que les précédents ont défini.
const FICHIERS = [
  "monde.js", "iles-maths.js", "iles-physique.js", "iles-chimie.js",
  "large-1.js", "large-2.js", "large-3.js", "machines.js", "humour.js",
  "primaire-0.js", "primaire-1.js", "primaire-2.js", "primaire-3.js", "primaire-4.js",
  "primaire-5.js", "primaire-6.js", "primaire-7.js", "primaire-8.js", "primaire-9.js",
  "college-1.js", "college-2.js", "college-3.js", "college-4.js", "college-5.js", "college-6.js", "college-7.js", "college-8.js", "college-9.js", "college-10.js", "college-11.js", "college-12.js", "college-13.js", "college-14.js",
  "college-15.js",   // lot 15 (14 décembre 2026) : trois étapes neuves de 4e en maths, au bout de trois îles (geants9, des12, compas13)
  "college-16.js",   // lot 16 (14 décembre 2026) : trois étapes neuves de 4e en physique-chimie, tri12, ciel12 et chaud14
  "college-17.js",   // lot 17 (14 décembre 2026) : l'île neuve « La maquette », l'espace, six cartes (une du primaire, cinq du collège)
  "college-18.js",   // lot 18 (14 décembre 2026) : une étape neuve du collège en chimie, tri14, pour le talon « corps pur ou mélange »
  "college-19.js",   // lot 19 (14 décembre 2026, la nuit) : une étape neuve du collège en physique, chaud15, l'effet de serre
  "college-20.js",   // lot 20 (14 décembre 2026, la nuit) : trois étapes neuves du collège en géométrie, compas14 à compas16
  "college-21.js",   // lot 21 (14 décembre 2026, la nuit) : trois étapes neuves du collège en physique, ciel13, pousser12, rayon15
  "college-22.js",   // lot 22 (15 décembre 2026, au matin) : quatre étapes neuves de la 6e, parts9, parts10, briques9, geants11
  "college-23.js",   // lot 23 (15 décembre 2026, au matin) : trois étapes neuves de la 6e en physique-chimie, ciel14, tri15, chou12
  "college-24.js",   // lot 24 (15 décembre 2026, au matin) : les deux derniers manques de la 6e en physique-chimie, chaud16, tambour8
  "college-25.js",   // lot 25 (15 décembre 2026) : le dernier manque de l'audit de la 4e, balance12, la notion d'identité
  "college-26.js",   // lot 26 (15 décembre 2026) : les deux derniers manques de la 3e, sondage11 (l'histogramme), chou13 (les ions H⁺ et HO⁻)
  "lycee-1.js",   // les cartes du lycée (12 décembre 2026, CARTES-POKEMON.md) : « La boîte noire »
  "lycee-2.js",   // lot 2 (13 décembre 2026) : Les Ondes, Le tambour et Le rayon, et les deux cartes du collège du tambour
  "lycee-3.js",   // lot 3 (13 décembre 2026) : Les Nombres et L'Inconnue, sept cartes
  "lycee-4.js",   // lot 4 (14 décembre 2026) : La Matière et Les Réactions, douze cartes de la physique-chimie de seconde
  "lycee-5.js",   // lot 5 (9 décembre 2026) : Les Formes, Le Hasard, Le python, huit cartes (écrit avant le lot 4)
  "lycee-6.js",   // lot 6 (14 décembre 2026) : La chute, Le chaud et le froid, Le circuit, quatre cartes de la physique de seconde
  "lycee-7.js",   // lot 7 (14 décembre 2026) : six talons de seconde en maths reçoivent leur étape (La balance, Géants, Le sondage, Le robot, La carte au trésor)
  "lycee-8.js",   // lot 8 (14 décembre 2026) : quatre talons de physique-chimie de seconde, chute12, circuit14, tri13, carbone12
  "lycee-15.js",  // lot 15 (19 décembre 2026) : la fin de P5 et l'île des charges : chaud9, circuit11, charges1
  "lycee-14.js",  // lot 14 (19 décembre 2026) : la première, P3, l'algèbre et les probabilités : escaliers9, boule5, balance9, tresor8, tresor9, des7, des10
  "lycee-13.js",  // lot 13 (18 décembre 2026) : la première, P4b, mesurer et transformer : douzaine7, 8, 10, rouille6, 7, chou8, vite7
  "lycee-12.js",  // lot 12 (17 décembre 2026) : la première, P4a, la chimie, le bloc structure : tableau11, carbone2 à carbone5
  "lycee-11.js",  // lot 11 (17 décembre 2026) : la première, P2, la trigonométrie : roue2 à roue7, au moule de la brique
  "lycee-10.js",  // lot 10 (17 décembre 2026) : la première, P1, la dérivation : pente3 à pente6 et chute6, au moule de la brique
  "lycee-9.js",   // lot 9 (15 décembre 2026) : la carte de robot10, la dernière étape de l'océan jusqu'à la seconde sans carte
  "lycee-16.js",  // lot 16 (22 décembre 2026) : l'océan des notions appliquées, l'île « Le courant qui tourne » : alternatif1 à alternatif5
];

// Les quatre mers, du nord au sud de la carte. Elles étaient écrites dans le moteur de
// l'ébauche (moteur.js), qui n'est pas repris ici : on les redit.
const MERS = [
  { cle: "ecole", nom: "La mer d'école", sous: "du primaire au bac" },
  { cle: "barre", nom: "La barre du bac", sous: "terminale, maths expertes" },
  { cle: "large", nom: "Le grand large", sous: "bac + 1 à bac + 3" },
  { cle: "machines", nom: "La mer des machines", sous: "l'informatique, à tout âge" },
  // L'OCÉAN DES NOTIONS APPLIQUÉES (22 décembre 2026, MER-INTERIEURE-PRO-TECHNO.md : « deux océans, pas une mer », décision de
  // Jérôme ; noms provisoires). En attendant le nommage, il tient dans une seule « mer » ; ses archipels (le courant, le signal,
  // la commande…) deviendront sans doute ses mers. « ocean » dit à quel océan une mer appartient ; sans lui, le fondamental.
  { cle: "appliquee", nom: "L'océan des notions appliquées", sous: "le métier : le pro, la techno, le BTS", ocean: "applique" },
];

/*
  Lit les fichiers de l'ébauche et rend ses grands tableaux.
  Les fichiers sont mis bout à bout dans une seule fonction, comme l'ébauche les mettait
  bout à bout dans une seule page. La dernière ligne rend ce qu'on veut garder.
*/
function lireLEbauche() {
  const code = FICHIERS.map((f) => readFileSync(join(SOURCES, f), "utf8")).join("\n");
  const rendre = "\nreturn { ARCHIPELS, POS, EXISTANTES, MATHS, PHYSIQUE, CHIMIE, EXPERTS, MATHS_LARGE, PHYS_LARGE, CHIM_LARGE, MACHINES, REGISTRES };";
  return new Function(code + rendre)();
}

/*
  Toutes les étapes de l'ébauche, pour la carte des notions (src/notions/etapes-en-brume.js) :
  { "pente1": { ile, titre, notion, niveau }, … }. Les six îles déjà dans le jeu n'y sont pas,
  leurs étapes sont dans src/carte/episodes.js.
*/
export function etapesDeLEbauche() {
  const e = lireLEbauche();
  const toutes = Object.assign({}, e.MATHS, e.PHYSIQUE, e.CHIMIE, e.EXPERTS, e.MATHS_LARGE, e.PHYS_LARGE, e.CHIM_LARGE, e.MACHINES);
  const etapes = {};
  for (const [cle, ile] of Object.entries(toutes)) {
    ile.etapes.forEach(([titre, notion, niveau], i) => { etapes[cle + (i + 1)] = { ile: cle, titre, notion, niveau }; });
  }
  return etapes;
}

// Les clés qu'une carte au moule de la brique peut porter en plus (voir fabriquer, plus bas).
// « volume » (18 décembre 2026, tranche « la chimie au propre ») : les molécules que le recto montre en
// volume, qu'on tourne au doigt (src/ocean/volume.js) ; une liste comme [{ alcane: 1 }].
export const CLES_DE_LA_BRIQUE = ["moule", "resume", "adresse", "formule", "image", "volume"];

/*
  LA TYPOGRAPHIE À LA FRANÇAISE (18 décembre 2026, PROCHAINE-TRANCHE.md § C). Avec une espace ordinaire
  avant « ; », le navigateur peut couper la ligne juste avant le signe, qui commence alors la ligne
  suivante (vu au verso de carbone4). À la fabrication, l'espace avant ; : ? ! et » devient une ESPACE
  FINE INSÉCABLE (U+202F), comme l'espace après «. Une espace insécable ordinaire (U+00A0) aussi : la
  fine est celle de la typographie française. Pour toutes les cartes, du primaire au lycée, et pour tous
  leurs textes, sauf la formule (du LaTeX, où « : » et « ; » ont leur sens) et la référence (une note).
*/
export const ESPACE_FINE = "\u202F";
export const CHAMPS_DE_TEXTE = ["titre", "competence", "regle", "phrase", "pastille", "pont", "resume", "adresse"];
/*
  UN NOMBRE ET SON UNITÉ NE SE SÉPARENT PAS (18 décembre 2026, PROCHAINE-TRANCHE.md de 15 h 30, § 0.5). Le
  recto de douzaine10 coupait « 25 / °C » en fin de ligne. L'espace (ordinaire ou fine) entre un nombre et une
  unité ou un symbole devient une ESPACE INSÉCABLE (U+00A0) : « 24 L », « 25 °C », « 120 MJ/kg », « 20 % ».
  Et l'espace qui groupe les chiffres par trois (« 1 000 », « 6 000 000 ») devient une espace fine insécable :
  la phrase de douzaine10 coupait « 1 / 000 ». L'unité doit être un mot entier : « 2 m » oui, « 2 minutes » non.
*/
export const UNITES = ["°C", "°", "K", "mL", "cL", "dL", "L", "mg", "kg", "g", "t", "mmol", "mol", "kJ", "MJ", "J", "kWh", "Wh", "kW", "MW", "GW", "W",
  "mV", "kV", "V", "mA", "A", "Ω", "kHz", "Hz", "km", "cm", "mm", "µm", "nm", "m", "ms", "min", "s", "h", "hPa", "kPa", "Pa", "N", "bar", "dB", "eV", "Å", "%", "‰", "€"];
const UNE_UNITE = new RegExp("(\\d)[ \\u00A0\\u202F](?=(?:" + UNITES.join("|") + ")(?![\\p{L}\\p{N}]))", "gu");
export function aLaFrancaise(texte) {
  return texte.replace(/[   ]+([;:?!»])/gu, ESPACE_FINE + "$1").replace(/«[   ]+/gu, "«" + ESPACE_FINE)
    .replace(UNE_UNITE, "$1 ")
    .replace(/(\d)[  ](?=\d{3}(?!\d))/gu, "$1" + ESPACE_FINE);
}

/*
  LES CARTES DE NOTION (26 décembre 2026, V3-ARCHITECTURE.md § 10). Une notion qui n'a pas encore d'étape
  peut avoir sa carte de résumé, qu'on lit. Elle est attachée à la CLÉ DE LA NOTION : ni étape, ni numéro.
  Ses sources sont des fichiers de données (JSON), pas des morceaux de l'ébauche.
    - « validee » : false tant que Jérôme ne l'a pas relue ; un enfant ne la voit pas ;
    - « illustration » : la clé de son dessin, ou null ; sans dessin, le recto montre la formule, ou le signe
      de la nature. LA CARTE NOMME SON DESSIN, ELLE NE LE PORTE PAS (V3-ARCHITECTURE.md § 4.1) : les dessins
      sont dans dessins-de-notion-<lot>.json, et la fabrique les écrit dans LEUR fichier, dessins-de-notion.js,
      que le jeu ne charge qu'à la demande (31 décembre 2026 : près de 1 Mo, jamais avec les textes) ;
    - une pastille dont « verifiee » n'est pas true N'ENTRE PAS dans le jeu : personne ne peut la voir.
  Le jour où une étape est construite pour la notion, on retire sa carte d'ici (carte-de-notion.test.js y oblige).
*/
// Les lots, dans l'ordre où les cartes entrent dans le jeu. Chaque lot a deux fichiers :
// cartes-de-notion-<lot>.json (les textes) et dessins-de-notion-<lot>.json (clé → l'intérieur du SVG).
export const LOTS_DES_CARTES_DE_NOTION = [
  "seconde-2026",
  "premiere-maths-1", "premiere-maths-2", "premiere-physique-1", "premiere-physique-2", "premiere-chimie-1",
  "premiere-metiers-1", "premiere-metiers-2", "premiere-metiers-3", "premiere-metiers-4",
  "terminale-maths-1", "terminale-maths-2", "terminale-maths-3", "maths-expertes-1",
  "terminale-physique-1", "terminale-physique-2", "terminale-physique-3", "terminale-physique-4", "terminale-physique-5", "terminale-physique-6",
  "terminale-chimie-1", "terminale-chimie-2", "terminale-chimie-3",
];
const SOURCES_DES_CARTES_DE_NOTION = LOTS_DES_CARTES_DE_NOTION.map((lot) => `cartes-de-notion-${lot}.json`);
/** Les cartes d'un lot, telles que sa source les écrit. */
export function cartesDeNotionDuLot(lot) {
  return JSON.parse(readFileSync(join(SOURCES, `cartes-de-notion-${lot}.json`), "utf8")).cartes;
}
/** Les cartes de notion telles que les sources les écrivent, avant la typographie. */
export function cartesDeNotionDesSources() {
  return SOURCES_DES_CARTES_DE_NOTION.flatMap((f) => JSON.parse(readFileSync(join(SOURCES, f), "utf8")).cartes);
}
/** Les dessins des cartes de notion : { clé → l'intérieur du SVG }, tous lots réunis, dans l'ordre des lots. */
export function dessinsDeNotionDesSources() {
  const dessins = {};
  for (const lot of LOTS_DES_CARTES_DE_NOTION) {
    for (const [cle, dessin] of Object.entries(JSON.parse(readFileSync(join(SOURCES, `dessins-de-notion-${lot}.json`), "utf8")))) {
      if (cle in dessins) throw new Error(`deux dessins pour « ${cle} » (lot ${lot})`);
      dessins[cle] = dessin;
    }
  }
  return dessins;
}
/** Une carte de notion telle que le jeu la lit. Reçoit : la carte des sources. */
/** Les dessins qui se jouent : notion → { lot, jeu } ou { lot, maille }, comme la source les donne. */
export function jeuxDeNotionDesSources() {
  return JSON.parse(readFileSync(join(SOURCES, "jeux-de-notion.json"), "utf8"));
}

export function fabriquerUneCarteDeNotion(c) {
  const carte = { notion: c.notion, ileProposee: c.ileProposee };
  for (const cle of ["titre", "competence", "regle", "resume", "adresse"]) carte[cle] = aLaFrancaise(c[cle]);
  carte.formule = c.formule ?? null;
  carte.illustration = c.illustration ?? null;
  carte.pastille = c.pastille?.verifiee === true ? { texte: aLaFrancaise(c.pastille.texte), source: c.pastille.source } : null;
  carte.validee = c.validee === true;
  return carte;
}

// Écrit une valeur comme on l'écrirait dans un programme : JSON.stringify sait le faire.
const ecrire = (valeur) => JSON.stringify(valeur);

/*
  Fabrique le contenu des cinq fichiers.
  Renvoie : { "catalogue.js": "…", "cartes.js": "…", "figures.js": "…", "cartes-de-notion.js": "…", "dessins-de-notion.js": "…",
            "jeux-de-notion.js": "…", "mailles-de-notion.js": "…" }
*/
export function fabriquer() {
  const e = lireLEbauche();
  const toutes = Object.assign({}, e.EXISTANTES, e.MATHS, e.PHYSIQUE, e.CHIMIE, e.EXPERTS, e.MATHS_LARGE, e.PHYS_LARGE, e.CHIM_LARGE, e.MACHINES);

  // ---- Les cartes prêtes : celles dont le titre est celui d'une étape de niveau « P » (toutes les cartes
  // du primaire sont au cran 2), et celles d'un autre niveau que leur fichier a marquées de ce niveau
  // (« n » : college-1.js et college-2.js, depuis le 4 décembre 2026). Les autres cartes de l'ébauche restent au cran 1 :
  // on ne les montre pas.
  const iles = [];      // les îles gardées
  const cartes = [];    // le texte des cartes
  const figures = [];   // [clé de la carte, dessin]
  const brume = {};     // archipel → nombre d'îles qu'on ne garde pas
  for (const [cle, ile] of Object.entries(toutes)) {
    const pretes = [];
    if (!ile.deja) {
      ile.etapes.forEach(([titre, , niveau], i) => {
        const carte = (ile.cartes ?? []).find((c) => c.t === titre);
        if (carte === undefined) return;
        if (niveau !== "P" && carte.n !== niveau) return;
        pretes.push([i + 1, carte, niveau]);
      });
    }
    if (!ile.deja && pretes.length === 0 && !ile.preparee) {
      brume[ile.arch] = (brume[ile.arch] ?? 0) + 1;
      continue;
    }
    const [x, y] = e.POS[cle];
    iles.push({
      cle,
      nom: ile.nom,
      archipel: ile.arch,
      symbole: ile.sym,
      couleur: ile.k ?? e.ARCHIPELS[ile.arch].k,
      place: [x, y],
      sous: ile.sous,
      idee: ile.idee,
      // Une île déjà dans le jeu a ses étapes dans le jeu (carte/episodes.js) : on ne les redit pas.
      jeu: ile.deja ? null : ile.jeu,
      famille: ile.deja ? null : ile.fais[0],
      etapes: ile.deja ? null : ile.etapes.map(([titre, notion, niveau]) => ({ titre, notion, niveau })),
    });
    for (const [numero, c, niveau] of pretes) {
      const nom = cle + numero;   // le nom de l'étape, comme dans le jeu : « air1 », « parts3 »
      const carte = { etape: nom, ile: cle, numero, niveau, titre: c.t, competence: c.c, forme: c.v, regle: c.r, phrase: c.p };
      if (c.ref) carte.ref = c.ref;   // la référence de culture populaire de la phrase, s'il y en a une (college-2.js, 5 décembre 2026)
      if (c.pastille) carte.pastille = c.pastille;   // les deux lignes de plus des cartes du lycée (lycee-1.js, 12 décembre 2026) :
      if (c.pont) carte.pont = c.pont;               // l'anecdote d'histoire datée, et le lien interdisciplinaire, mot pour mot une route
      // LE MOULE DE LA BRIQUE (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 10, tranche M2). Cinq clés
      // de plus, toutes facultatives. « moule: "brique" » dit que la carte sort au nouveau moule
      // (A6, les tenons sur les bords) ; sans elle, la carte garde l'ancien. Une brique porte un
      // résumé (160 signes au plus) et une adresse, là où elle sert aujourd'hui (140 signes) ;
      // elle peut porter une formule (en LaTeX) et une image (sa clé dans CREDITS-IMAGES.md).
      for (const cle of CLES_DE_LA_BRIQUE) if (c[cle]) carte[cle] = c[cle];
      for (const cle of CHAMPS_DE_TEXTE) if (typeof carte[cle] === "string") carte[cle] = aLaFrancaise(carte[cle]);
      cartes.push(carte);
      figures.push([nom, c.f]);
    }
  }

  // ---- Les archipels, dans l'ordre de l'ébauche. La boîte dit où l'archipel se tient sur la grande carte.
  const archipels = Object.entries(e.ARCHIPELS).map(([cle, a]) => ({
    cle, nom: a.nom, couleur: a.k, mer: a.mer ?? "ecole", champ: a.champ, boite: a.boite,
    iles: iles.filter((i) => i.archipel === cle).map((i) => i.cle),
    brume: brume[cle] ?? 0,
  }));

  // ---- Les formes d'humour qui servent : la rubrique du verso et la couleur de sa case.
  const formes = {};
  for (const c of cartes) formes[c.forme] = { nom: e.REGISTRES[c.forme].nom, rubrique: e.REGISTRES[c.forme].rubrique, fond: e.REGISTRES[c.forme].fond };

  const entete = (quoi) =>
    `/*\n  ${quoi}\n\n  FICHIER FABRIQUÉ : ne pas le retoucher à la main. Il est écrit par\n  outils/ocean/fabriquer.mjs à partir de l'ébauche rangée dans outils/ocean/sources.\n  Pour changer quelque chose : corriger la source, puis relancer la fabrique.\n*/\n`;
  const liste = (nom, lignes) => `export const ${nom} = [\n${lignes.map((l) => "  " + ecrire(l) + ",\n").join("")}];\n`;

  const catalogue =
    entete("LE CATALOGUE DE L'OCÉAN : les mers, les archipels, les îles et leurs étapes.") +
    "\n// Les quatre mers, du nord au sud.\n" + liste("MERS", MERS) +
    "\n// Les archipels. « iles » : les îles gardées ; « brume » : le nombre d'îles pas encore préparées.\n" + liste("ARCHIPELS", archipels) +
    "\n// Les îles. Niveau d'une étape : P primaire, C collège, L lycée, X terminale experte, U1 à U3 après le bac.\n" + liste("ILES", iles);

  const textes =
    entete("LES CARTES DE L'OCÉAN : ce que chaque carte dit. Son dessin est dans figures.js.") +
    "\n// Une carte par étape prête : toutes celles du primaire (niveau « P »), et celles du collège déjà écrites\n// (niveau « C », les Nombres depuis le 4 décembre 2026, les Formes depuis le 5), et celles du lycée (niveau « L », La boîte noire depuis le 12).\n// « forme » : la forme d'humour de sa phrase (voir FORMES). « pastille » et « pont » : les deux lignes de plus des cartes du lycée.\n// « ref » : l'univers de culture populaire que la phrase convoque, quand elle en convoque un.\n// « moule », « resume », « adresse », « formule », « image » : les clés du moule de la brique (16 décembre 2026).\n" + liste("CARTES", cartes) +
    "\n// Les formes d'humour : le titre de la case du verso, et sa couleur.\n" +
    `export const FORMES = {\n${Object.entries(formes).map(([k, v]) => `  ${k}: ${ecrire(v)},\n`).join("")}};\n`;

  const dessins =
    entete("LES DESSINS DES CARTES DE L'OCÉAN. Chaque dessin tient dans un cadre de 320 sur 200.") +
    "\n// Les dégradés (papier, ciel, métal, reflets…) que les dessins appellent par leur nom : url(#p-papier).\n" +
    `export const DEGRADES = ${ecrire(readFileSync(join(SOURCES, "degrades.svg"), "utf8").split("\n").map((l) => l.trim()).join(""))};\n` +
    "\n// Le dessin de chaque carte, rangé sous le nom de son étape.\n" +
    `export const FIGURES = {\n${figures.map(([k, f]) => `  ${k}: ${ecrire(f)},\n`).join("")}};\n`;

  const deNotion =
    "/*\n  LES CARTES DE NOTION : ce qu'on lit d'une notion avant de pouvoir la jouer.\n\n  FICHIER FABRIQUÉ : ne pas le retoucher à la main. Il est écrit par\n  outils/ocean/fabriquer.mjs à partir des fichiers cartes-de-notion-….json de outils/ocean/sources.\n  Pour changer quelque chose : corriger la source, puis relancer la fabrique.\n*/\n" +
    "\n// Une carte par notion, sans étape ni numéro. « validee » : relue par Jérôme ; sinon elle est « en relecture ».\n" +
    liste("CARTES_DE_NOTION", cartesDeNotionDesSources().map(fabriquerUneCarteDeNotion));

  // Les dessins des cartes de notion, À PART de leurs textes : le jeu ne les charge qu'à la demande
  // (ocean/dessins-de-notion.svelte.js). Les dégradés y sont redits : une carte de notion peut s'afficher
  // sur un écran qui n'a pas chargé figures.js.
  const dessinsDeNotion =
    "/*\n  LES DESSINS DES CARTES DE NOTION. Chaque dessin tient dans un cadre de 320 sur 200.\n\n  FICHIER FABRIQUÉ : ne pas le retoucher à la main. Il est écrit par\n  outils/ocean/fabriquer.mjs à partir des fichiers dessins-de-notion-….json de outils/ocean/sources.\n  Pour changer quelque chose : corriger la source, puis relancer la fabrique.\n\n  Jamais importé avec les textes : il pèse près de 1 Mo. Voir ocean/dessins-de-notion.svelte.js.\n*/\n" +
    "\n// Les dégradés que les dessins appellent par leur nom, les mêmes que ceux de figures.js.\n" +
    `export const DEGRADES = ${ecrire(readFileSync(join(SOURCES, "degrades.svg"), "utf8").split("\n").map((l) => l.trim()).join(""))};\n` +
    "\n// Le dessin de chaque carte, rangé sous la clé que la carte nomme (« illustration »).\n" +
    `export const DESSINS_DE_NOTION = {\n${Object.entries(dessinsDeNotionDesSources()).map(([k, d]) => `  ${ecrire(k)}: ${ecrire(d)},\n`).join("")}};\n`;

  // Les dessins qui se jouent (31 décembre 2026) : la table « notion → son jeu » est petite, le jeu la lit
  // d'office ; les figures de l'espace à faire tourner pèsent, et ne se chargent qu'avec leur famille.
  const jeux = jeuxDeNotionDesSources();
  const jeuxDeNotion =
    "/*\n  LES DESSINS QUI SE JOUENT : quelle carte de notion a un jeu, et lequel.\n\n  FICHIER FABRIQUÉ : ne pas le retoucher à la main. Il est écrit par\n  outils/ocean/fabriquer.mjs à partir de outils/ocean/sources/jeux-de-notion.json.\n*/\n" +
    "\n// notion → le nom de son jeu (ocean/jeux/index.js dit dans quelle famille le trouver) ; « maille » : une figure qu'on tourne.\n" +
    `export const JEUX_DE_NOTION = {\n${Object.entries(jeux).map(([k, j]) => `  ${ecrire(k)}: ${ecrire(j.maille ? "maille" : j.jeu)},\n`).join("")}};\n`;
  const maillesDeNotion =
    "/*\n  LES FIGURES QU'ON TOURNE : une maille de cristal, un cube coupé, un globe, une scène de l'espace.\n\n  FICHIER FABRIQUÉ : ne pas le retoucher à la main. Il est écrit par\n  outils/ocean/fabriquer.mjs à partir de outils/ocean/sources/jeux-de-notion.json.\n*/\n" +
    `\nexport const MAILLES_DE_NOTION = {\n${Object.entries(jeux).filter(([, j]) => j.maille).map(([k, j]) => `  ${ecrire(k)}: ${ecrire(j.maille)},\n`).join("")}};\n`;

  return { "catalogue.js": catalogue, "cartes.js": textes, "figures.js": dessins, "cartes-de-notion.js": deNotion, "dessins-de-notion.js": dessinsDeNotion, "jeux-de-notion.js": jeuxDeNotion, "mailles-de-notion.js": maillesDeNotion };
}

// Lancé comme un programme (et non lu par le test) : on écrit les fichiers.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [nom, contenu] of Object.entries(fabriquer())) {
    writeFileSync(join(SORTIE, nom), contenu);
    console.log(nom, ":", contenu.length, "caractères");
  }
}
