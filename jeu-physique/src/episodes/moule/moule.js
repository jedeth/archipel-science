/*
  LE MOULE — LES RÈGLES D'UNE ÉTAPE ÉCRITE EN DONNÉES
  ===================================================
  Depuis le 6 décembre 2026 au soir, une figure peut être un ATELIER (src/ateliers) : un
  corps qu'on lance du doigt dans un moteur physique. Un défi « atelier » est réussi quand
  l'objectif de l'atelier est atteint.

  Les cinq premières étapes de l'île « Les parts du gâteau » ont été codées à la main, écran
  par écran. Pour ouvrir les cent autres étapes du primaire (4 décembre 2026), on a gardé le
  même déroulé, mais on l'a rendu GÉNÉRIQUE : une étape n'est plus un programme, c'est une
  fiche de données, rangée dans contenus/<île>.js. Les écrans de ce dossier la jouent.
  Depuis le 6 décembre 2026, le même moule joue aussi les étapes du collège qui ont leur
  fiche (FICHES_DU_COLLEGE, ci-dessous) : même déroulé, ton pour un élève de 11 à 15 ans.
  Depuis le 8 décembre 2026, il joue aussi les étapes du lycée qui ont leur fiche
  (FICHES_DU_LYCEE) : toutes à l'atelier, sur décision de Jérôme.

  LE DÉROULÉ, le même que sur les parts (voir MOULE.md, à la racine du dépôt) :
    1. la scène      : une situation, une question, un PARI ; puis un à trois GESTES qui
                       montrent la réponse, pas à pas ;
    2. « À toi »     : trois défis. Le troisième est un piège. Un défi raté se rejoue ;
    3. la trouvaille : la règle de la carte, et deux ou trois idées à garder ;
    4. la carte      : celle de l'océan, gagnée ;
    5. la porte      : la question de l'étape suivante.

  CE FICHIER NE DESSINE RIEN. Il range ce qui se calcule sans écran :
    - quelles étapes sont jouées par le moule (ETAPES_DU_MOULE) ;
    - quelle étape suit une étape, parmi celles qui se jouent (etapeSuivante) ;
    - si une réponse à un défi est juste (jugerLeDefi) ;
    - si une fiche est bien écrite (controlerLEtape), ce que vérifie contenus.test.js.
*/
import { CARTES } from "../../ocean/cartes.js";
import { controlerLAtelier } from "../../ateliers/atelier.js";

// Les cartes « dès le primaire » : chacune fait jouer son étape.
const DU_PRIMAIRE = CARTES.filter((carte) => carte.niveau === "P");

// Les étapes du primaire qui ont leur épisode à elles, codé à la main.
export const SUR_MESURE = ["air1", "parts1", "parts2", "parts3", "parts4", "parts5"];

// LES ÉTAPES DU COLLÈGE (6 décembre 2026) : leur carte est écrite, mais une carte du collège
// ne fait pas jouer son étape toute seule. L'étape se joue dès que sa fiche est écrite ET
// qu'elle est inscrite ici. contenus.test.js vérifie les deux sens : chaque nom de cette
// liste a sa fiche, et aucune fiche du collège n'est écrite sans y être inscrite.
// Les trois premières (6 décembre 2026) sont les prototypes montrés à Jérôme : la forme des
// fiches du collège se décide dessus (MOULE.md, § 8). La troisième, « Un, trois, cinq,
// sept », essaie la figure animée (le « film »). Puis les six de « Pousser, tirer » (atelier
// vu de dessus) et les deux autres de « La chute » (atelier vu de côté, 7 décembre 2026).
// Puis, le 14 décembre 2026, trois étapes qui manquaient au parcours de maths de la seconde :
// sondage6 et sondage7 (à l'atelier du hasard), et roue1, la première étape de « La grande roue ».
// Le 14 décembre 2026, six étapes du collège qui manquaient au parcours de maths de seconde :
// python2 à python6 (des dessins de code, et deux modes neufs du monde du python, « condition »
// et « tortue ») et robot8 (des dessins seulement : le monde de la logique est gelé).
// Le 14 décembre 2026, les quatre étapes des Formes qui manquaient au parcours de maths de
// seconde : tresor4, tresor5 et tresor6 (« La carte au trésor »), et compas10 (« Règle et
// compas »), jouées dans l'atelier du repère.
// Le 14 décembre 2026, trois étapes neuves de 4e, ajoutées au bout de leur île avec leur carte :
// geants9 (les préfixes), des12 (l'événement contraire), compas13 (les cas d'égalité des triangles).
export const FICHES_DU_COLLEGE = ["des5", "des6", "chute4", "pousser2", "pousser3", "pousser5", "pousser6", "pousser8", "pousser10", "chute5", "chute7", "ciel5", "ciel6", "ciel7", "ciel8", "air6", "air7", "air8", "air9", "air10", "air11", "chaud5", "chaud6", "chaud7", "chaud8",
  "circuit4", "circuit5", "circuit6", "circuit7", "circuit8", "circuit9",
  "aimant6", "aimant7", "aimant8", "rayon6", "rayon7", "rayon8",
  "tri7", "tri8", "tri9", "tri10", "tri11", "coeur1", "coeur3",
  "parts6", "parts7", "parts8", "zero5", "zero6", "zero7",
  "recette4", "recette5", "recette6", "recette7", "recette8",
  "briques5", "briques6", "briques7", "briques8",
  "geants5", "geants6", "geants7", "geants8",
  "racine5", "racine6", "racine7", "racine8",
  "balance3", "balance4", "balance5", "balance6", "balance7",
  "sondage6", "sondage7", "roue1",
  "python2", "python3", "python4", "python5", "python6", "robot8",
  "tresor4", "tresor5", "tresor6", "compas10",
  "geants9", "des12", "compas13",
  // La nuit du 14 décembre 2026 : trois étapes neuves de géométrie de 5e, au bout de « Règle et compas ».
  "compas14", "compas15", "compas16",
  // La même nuit : trois étapes neuves de physique de 5e, au bout de leur île.
  "ciel13", "pousser12", "rayon15",
  // Le 15 décembre au matin : quatre étapes neuves de la 6e, au bout de leur île.
  "parts9", "parts10", "briques9", "geants11",
  "ciel14", "tri15", "chou12",   // la 6e en physique-chimie (15 décembre 2026, au matin)
  "chaud16", "tambour8",   // les deux derniers manques de la 6e en physique-chimie (15 décembre 2026, au matin)
  "balance12",   // la notion d'identité, le dernier manque de la 4e (15 décembre 2026)
  "sondage11", "chou13",   // les deux derniers manques de la 3e, l'histogramme et les ions (15 décembre 2026)
  // 14 décembre 2026 : les étapes des Formes qui manquaient au parcours de 4e.
  "compas7", "compas8", "compas9", "plein7", "plein9",
  // 14 décembre 2026 : trois étapes neuves de 4e en physique-chimie, au bout de leur île, pour le
  // parcours de 4e (src/parcours/quatrieme-physique-chimie.js) : les tests caractéristiques,
  // l'année-lumière (dans l'atelier de l'optique), les formes de l'énergie et leurs conversions.
  "tri12", "ciel12", "chaud14", "chaud15",
  // 14 décembre 2026 : les quatre dernières étapes du parcours de 4e en physique-chimie, chacune la
  // première de son île : tableau3 (« Le grand tableau »), rouille5 (« La rouille et la pile »),
  // tambour1 et tambour6 (« Le tambour »), en dessins, films et tableaux.
  "tableau3", "rouille5", "tambour1", "tambour6",
  // 14 décembre 2026 : les étapes du collège qui manquaient au parcours de physique-chimie de la
  // seconde : tableau1, tableau2, tableau4, tableau5 et tableau6 (« Le grand tableau »).
  "tableau1", "tableau2", "tableau4", "tableau5", "tableau6",
  // Puis les trois autres : douzaine1 (« La douzaine du chimiste »), vite2 (« Vite ou jamais ») et
  // carbone1 (« Les chaînes de carbone ») : le collège du parcours de seconde est complet.
  "douzaine1", "vite2", "carbone1",
  // 14 décembre 2026 : l'île neuve « La maquette », l'espace (le thème du cycle 4 qui n'avait pas
  // d'île) : ses cinq étapes du collège, en dessins, films et tableaux. Sa première, maquette1,
  // est du primaire : sa carte la fait jouer.
  "maquette2", "maquette3", "maquette4", "maquette5", "maquette6",
  // Le même jour, les étapes du collège hors des parcours, qui complètent le collège : rouille1 à 4, compas11, plein8.
  "rouille1", "rouille2", "rouille3", "rouille4", "compas11", "plein8",
  // Le même jour, l'île du chou rouge au collège : le pH, la dilution, la neutralisation, l'acide qui ronge.
  "chou3", "chou4", "chou5", "chou6",
  // Le même jour, la boule de neige au collège : la croissance et la décroissance exponentielles.
  "boule2", "boule3", "boule4",
  // Le même jour, la suite géométrique sur l'île des escaliers.
  "escaliers6",
  // Le même jour, « La pente » s'ouvre : ses deux étapes du collège (contenus/pente.js, fichier neuf).
  "pente1", "pente2",
  // Puis deux étapes du « Robot » qui manquaient, le tri et le binaire.
  "robot6", "robot7",
  // Et tresor3, la latitude et la longitude, entre le primaire et l'atelier du repère.
  "tresor3",
  // Et tri14, une étape neuve au bout du « Grand tri », pour le talon « corps pur ou mélange ».
  "tri14"];

// LES ÉTAPES DU LYCÉE (8 décembre 2026) : comme celles du collège, une étape du lycée se joue
// dès que sa fiche est écrite ET qu'elle est inscrite ici. Jérôme a décidé ce jour-là que toutes
// les étapes du lycée se jouent dans un ATELIER (ATELIER.md). Les deux premières sont le
// prototype de « La boîte noire », dans le monde des fonctions (src/ateliers/mondes/fonctions.js) ;
// Jérôme a validé la forme et les sept autres ont suivi le soir même : l'île entière se joue.
// Le même jour, sept étapes de seconde d'autres îles ont suivi, dans deux mondes neufs : celui des
// réels (src/ateliers/mondes/reels.js : zero8, zero9, racine9, recette9) et celui de la logique
// (src/ateliers/mondes/logique.js : robot11, robot12) ; balance8 se joue dans le monde de la balance.
// Le 9 décembre, les huit étapes de seconde des cartes du lot 5 ont suivi, dans trois mondes neufs :
// celui du repère (src/ateliers/mondes/repere.js : tresor7, tresor11, tresor12, compas12), celui du
// hasard (hasard.js : des11, sondage9) et celui du python (python.js : python7, python12).
// contenus.test.js vérifie, comme pour le collège, que chaque nom a sa fiche et sa carte du lycée.
export const FICHES_DU_LYCEE = ["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9",
  "zero8", "zero9", "racine9", "recette9", "balance8", "robot11", "robot12",
  "tresor7", "tresor11", "tresor12", "compas12", "des11", "sondage9", "python7", "python12",
  // 14 décembre 2026 : la physique-chimie de seconde, après les cartes des lots 4 et 6.
  "circuit12",
  // Puis circuit13, avec le mode « caracteristique » de l'atelier du circuit (même jour).
  "circuit13",
  // Puis chute11, dans le monde neuf du mouvement (même jour).
  "chute11",
  // Puis chaud13, avec le mode « palier » de l'atelier de la matière (même jour).
  "chaud13",
  // Puis coeur9 et coeur10, avec les modes « fission » et « fusion » de l'atelier de la matière.
  "coeur9", "coeur10",
  // Puis le son, avec l'atelier du son, un monde neuf : la période, le retard, les décibels, le spectre, l'audible.
  "tambour2", "tambour3", "tambour4", "tambour5", "tambour7",
  // Puis la fin du rayon, avec quatre modes du lycée de l'atelier de l'optique.
  "rayon9", "rayon10", "rayon11", "rayon14",
  // Puis l'intérieur de l'atome, dans un atelier neuf, le monde de l'atome.
  "tableau7", "tableau8", "tableau9", "tableau10",
  // Puis la mole, dans un atelier neuf, le monde de la mole.
  "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine9",
  // Le même jour, six talons de maths de seconde reçoivent leur étape, dans un atelier neuf, le monde de l'ardoise.
  "balance10", "balance11", "geants10", "sondage10", "robot13", "tresor13",
  // Et quatre talons de physique-chimie de seconde, dans des modes neufs de quatre mondes : le mouvement (dix),
  // le circuit (etalonnage), la mole (dilution), l'atome (lewis).
  "chute12", "circuit14", "tri13", "carbone12",
  // 17 décembre 2026, la première, P1 : la dérivation, dans un monde neuf, le monde de la pente (PROCHAINE-TRANCHE.md de 14 h 10).
  "pente3", "pente4", "pente5", "pente6", "chute6",
  // 17 décembre 2026, la première, P2 : la trigonométrie, dans un monde neuf, le monde de la roue.
  "roue2", "roue3", "roue4", "roue5", "roue6", "roue7",
  // 18 décembre 2026, la première, P4a : la chimie, le bloc structure, dans le monde de l'atome (molecules.js).
  "tableau11", "carbone2", "carbone3", "carbone4", "carbone5",
  // 18 décembre 2026, la première, P4b : la chimie, mesurer et transformer, dans le monde de la mole (transformations.js).
  "douzaine7", "douzaine8", "douzaine10", "rouille6", "rouille7", "chou8", "vite7",
  // 19 décembre 2026, la première, P3 : l'algèbre et les probabilités, sept modes branchés sur cinq mondes (algebre-et-hasard.js).
  "escaliers9", "boule5", "balance9", "tresor8", "tresor9", "des7", "des10",
  // 19 décembre 2026, la première, P5 : chaud9 et circuit11 (travail-et-capteur.js), et charges1, sur l'île neuve des charges (monde du champ).
  "chaud9", "circuit11", "charges1",
  // 22 décembre 2026, OCEAN-APPLIQUE-COURANT.md : l'île « Le courant qui tourne », la première de l'océan des notions
  // appliquées, dans un monde neuf dérivé de la roue, le monde de la sinusoïde. Gelées pour les enfants (chantiers.js).
  "alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5"];

// Les étapes jouées par le moule : une par carte du primaire (sauf celles qui ont leur
// épisode à elles), et les étapes du collège et du lycée qui ont leur fiche.
export const ETAPES_DU_MOULE = [
  ...DU_PRIMAIRE.map((carte) => carte.etape).filter((nom) => !SUR_MESURE.includes(nom)),
  ...FICHES_DU_COLLEGE,
  ...FICHES_DU_LYCEE,
];

// Les étapes qui se jouent, par le moule ou par un épisode à elles.
const JOUABLES = new Set([...SUR_MESURE, ...ETAPES_DU_MOULE]);

/**
 * Dit si une étape est jouée par le moule.
 * Reçoit : nom, le nom d'une étape ("zero1").
 * Renvoie : true ou false.
 */
export function estDuMoule(nom) {
  return ETAPES_DU_MOULE.includes(nom);
}

/**
 * Rend la clé de l'île d'une étape qui se joue.
 * Reçoit : nom, le nom d'une étape ("zero1").
 * Renvoie : la clé de son île ("zero"), ou null si l'étape n'a pas de carte, ou si sa
 *           carte ne fait pas encore jouer son étape (une carte du collège sans fiche).
 */
export function ileDeLEtape(nom) {
  if (!JOUABLES.has(nom)) return null;
  return CARTES.find((carte) => carte.etape === nom)?.ile ?? null;
}

/**
 * Rend l'étape qui suit une étape sur la même île, parmi celles qui se jouent.
 * Les étapes qui se jouent ne se suivent pas toujours : sur « Pousser, tirer », après
 * l'étape 1 vient la 7 (les étapes 2 à 6 sont du collège, sans fiche). On cherche donc la
 * carte jouable de numéro juste au-dessus. Depuis le 6 décembre 2026, elle peut être du
 * collège : sur « Les dés », après la 4 vient la 5.
 * Reçoit : nom, le nom d'une étape ("pousser1").
 * Renvoie : la carte de l'étape suivante, ou null s'il n'y en a plus sur cette île.
 */
export function etapeSuivante(nom) {
  const carte = CARTES.find((c) => c.etape === nom);
  if (carte === undefined || !JOUABLES.has(nom)) return null;
  const apres = CARTES.filter((c) => c.ile === carte.ile && c.numero > carte.numero && JOUABLES.has(c.etape));
  apres.sort((a, b) => a.numero - b.numero);
  return apres[0] ?? null;
}

// ---------------------------------------------------------------------------------------
// Juger une réponse
// ---------------------------------------------------------------------------------------

/**
 * Lit un nombre tapé par le joueur : « 2,5 », « -3 », « − 3 », « 1 000 ».
 * Reçoit : texte, ce qui est écrit dans la case.
 * Renvoie : le nombre, ou null si le texte n'est pas un nombre.
 */
export function lireLeNombre(texte) {
  const propre = String(texte).replace(/\s/g, "").replace(",", ".").replace(/[−–]/g, "-");
  if (!/^-?\d+(\.\d+)?$/.test(propre)) return null;
  return Number(propre);
}

/**
 * Écrit un nombre à la française : une virgule, et le vrai signe moins.
 * Reçoit : un nombre (−2.5).
 * Renvoie : le texte à afficher (« −2,5 »).
 */
export function ecrireLeNombre(nombre) {
  return String(nombre).replace("-", "−").replace(".", ",");
}

// Deux listes ont-elles les mêmes éléments, dans le même ordre ?
function memeListe(a, b) {
  return a.length === b.length && a.every((element, rang) => element === b[rang]);
}

/**
 * Juge la réponse du joueur à un défi.
 * Reçoit :
 *   defi    : un défi de la fiche (voir MOULE.md) ;
 *   reponse : pour « choix », l'id de la réponse touchée ; pour « nombre », le texte tapé ;
 *             pour « ranger », la liste des ids dans l'ordre touché ; pour « cocher », la
 *             liste des ids cochés.
 * Renvoie : { juste, texte } : le verdict, et la phrase à montrer au joueur.
 */
export function jugerLeDefi(defi, reponse) {
  if (defi.type === "choix") {
    return { juste: reponse === defi.bonne, texte: defi.relectures[reponse] };
  }
  if (defi.type === "nombre") {
    const nombre = lireLeNombre(reponse);
    if (nombre === null) return { juste: false, texte: "Écris ta réponse avec des chiffres." };
    const juste = Math.abs(nombre - defi.attendu) <= (defi.tolerance ?? 0) + 1e-9;
    if (juste) return { juste, texte: defi.reussi };
    // Une erreur attendue peut avoir sa phrase à elle : « Tu as ajouté au lieu d'enlever. »
    const indice = defi.indices?.[String(nombre)];
    return { juste, texte: indice ?? defi.rate };
  }
  if (defi.type === "ranger") {
    const juste = memeListe(reponse, defi.ordre);
    return { juste, texte: juste ? defi.reussi : defi.rate };
  }
  if (defi.type === "cocher") {
    const juste = memeListe([...reponse].sort(), [...defi.bonnes].sort());
    return { juste, texte: juste ? defi.reussi : defi.rate };
  }
  if (defi.type === "atelier") {
    // L'atelier lui-même dit si l'objectif est atteint ({ atteint: true }) ; sinon c'est le
    // joueur qui demande un coup de pouce.
    const juste = reponse?.atteint === true;
    return { juste, texte: juste ? defi.reussi : defi.rate };
  }
  throw new Error("Type de défi inconnu : " + defi.type);
}

// ---------------------------------------------------------------------------------------
// Contrôler une fiche
// ---------------------------------------------------------------------------------------
/*
  Une fiche mal écrite ne doit jamais arriver jusqu'au joueur : un défi sans bonne réponse,
  une relecture oubliée, un dessin qui déborde. controlerLEtape relit tout, et rend la liste
  de ce qui ne va pas. Une liste vide : la fiche est bonne.
*/

// Les longueurs à ne pas dépasser, en caractères : au-delà, l'écran d'un téléphone déborde.
export const LONGUEURS = {
  phrase: 170,        // une phrase d'accroche
  reponse: 70,        // le texte d'un bouton de réponse
  relecture: 260,     // ce que le jeu répond à une réponse
  bouton: 42,         // le bouton d'un geste
  geste: 300,         // le texte d'un geste
  consigne: 240,      // la consigne d'un défi
  mot: 42,            // le titre d'une idée de la trouvaille
  idee: 220,          // le texte d'une idée
  alt: 200,           // la description d'un dessin
};

// Ce qu'un dessin libre a le droit de contenir (voir Figure.svelte, qui leur donne leurs couleurs).
const BALISES = ["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan"];
const ATTRIBUTS = ["class", "d", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "points", "transform", "text-anchor", "opacity", "font-size", "stroke-width", "dx", "dy"];
// Les classes d'une forme : son trait et son remplissage (voir MOULE.md).
export const CLASSES = ["t", "d", "p", "q", "e", "c", "rouge", "bleu", "vert", "jaune", "gris", "eau", "t-rouge", "t-bleu", "t-vert", "t-accent", "epais", "fin"];
// Les classes d'un texte : sa graisse, sa taille, sa couleur.
export const CLASSES_DE_TEXTE = ["gras", "petit", "doux", "rouge", "bleu", "vert", "blanc"];

// Dit si une valeur est un texte non vide d'au plus « max » caractères.
function estUnTexte(valeur, max) {
  return typeof valeur === "string" && valeur.trim().length > 0 && valeur.length <= max;
}

// Les signes qu'on n'écrit pas dans le jeu : tirets longs et flèches.
const SIGNES_INTERDITS = /[—–→←⇒]/;

/**
 * Contrôle le dessin libre d'une figure : ses balises, ses attributs, ses classes.
 * Reçoit : svg, le texte du dessin.
 * Renvoie : la liste des erreurs (vide si tout va bien).
 */
export function controlerLeDessin(svg) {
  const erreurs = [];
  if (typeof svg !== "string" || svg.trim() === "") return ["dessin vide"];
  if (/<\s*(script|style|foreignObject|image|a|use)\b/i.test(svg)) erreurs.push("balise interdite");
  if (/\son[a-z]+\s*=/i.test(svg) || /javascript:/i.test(svg) || /href/i.test(svg)) erreurs.push("attribut interdit");
  // On relit les balises une à une, en tenant la pile de celles qui sont ouvertes.
  const pile = [];
  const motif = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z][a-zA-Z0-9:-]*="[^"<>]*")*)\s*(\/?)>/g;
  let trouve;
  let fin = 0;
  while ((trouve = motif.exec(svg)) !== null) {
    const entre = svg.slice(fin, trouve.index);
    if (entre.includes("<") || entre.includes(">")) erreurs.push("balise mal écrite près de « " + entre.trim().slice(0, 30) + " »");
    fin = motif.lastIndex;
    const [, ferme, balise, attributs, seule] = trouve;
    if (!BALISES.includes(balise)) erreurs.push("balise <" + balise + "> non permise");
    if (ferme) {
      if (pile.pop() !== balise) erreurs.push("balise </" + balise + "> qui ne ferme rien");
      continue;
    }
    for (const [, nom, valeur] of attributs.matchAll(/\s+([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g)) {
      if (!ATTRIBUTS.includes(nom)) erreurs.push("attribut « " + nom + " » non permis");
      if (nom === "class") {
        const permises = balise === "text" || balise === "tspan" ? CLASSES_DE_TEXTE : CLASSES;
        for (const classe of valeur.split(/\s+/).filter(Boolean)) {
          if (!permises.includes(classe)) erreurs.push("classe « " + classe + " » non permise sur <" + balise + ">");
        }
      }
    }
    if (!seule) pile.push(balise);
  }
  const reste = svg.slice(fin);
  if (reste.includes("<") || reste.includes(">")) erreurs.push("balise mal écrite à la fin");
  if (pile.length > 0) erreurs.push("balise <" + pile.at(-1) + "> jamais fermée");
  return erreurs;
}

/**
 * Contrôle une figure.
 * Reçoit : figure, une figure de la fiche, ou null (pas de figure).
 * Renvoie : la liste des erreurs (vide si tout va bien).
 */
export function controlerLaFigure(figure) {
  if (figure === null || figure === undefined) return [];
  const erreurs = [];
  const dire = (texte) => erreurs.push("figure " + figure.type + " : " + texte);
  if (!estUnTexte(figure.alt, LONGUEURS.alt)) dire("il manque « alt », la description du dessin en une phrase");
  if (figure.type === "dessin" || figure.type === "film") {
    const [largeur, hauteur] = figure.vue ?? [];
    if (!(largeur >= 200 && largeur <= 360 && hauteur >= 60 && hauteur <= 280)) dire("« vue » doit être [largeur de 200 à 360, hauteur de 60 à 280]");
    if (figure.type === "dessin") for (const erreur of controlerLeDessin(figure.svg)) dire(erreur);
  }
  if (figure.type === "film") {
    // Un film : de 2 à 80 images, chacune un dessin libre ; une légende courte par image, si on en donne.
    const images = figure.images;
    if (!Array.isArray(images) || images.length < 2 || images.length > 80) dire("« images » : de 2 à 80 dessins");
    else {
      images.forEach((svg, rang) => { for (const erreur of controlerLeDessin(svg)) dire("image " + (rang + 1) + " : " + erreur); });
      if (figure.legendes !== undefined) {
        if (!Array.isArray(figure.legendes) || figure.legendes.length !== images.length) dire("« legendes » : une par image");
        else for (const legende of figure.legendes) if (!estUnTexte(legende, 40)) dire("une légende est vide ou dépasse 40 caractères");
      }
    }
    if (figure.duree !== undefined && !(figure.duree >= 300 && figure.duree <= 30000)) dire("« duree » : de 300 à 30 000 millisecondes");
  } else if (figure.type === "dessin") {
    // déjà contrôlé ci-dessus
  } else if (figure.type === "atelier") {
    for (const erreur of controlerLAtelier(figure)) dire(erreur);
  } else if (figure.type === "droite") {
    if (!(figure.de < figure.a) || !(figure.pas > 0)) dire("il faut de < a et pas > 0");
    else if ((figure.a - figure.de) / figure.pas > 24) dire("trop de graduations (24 au plus)");
    for (const marque of figure.marques ?? []) {
      if (!(marque.x >= figure.de && marque.x <= figure.a)) dire("une marque est hors de la droite");
    }
    for (const saut of figure.sauts ?? []) {
      if (![saut.de, saut.a].every((x) => x >= figure.de && x <= figure.a)) dire("un saut sort de la droite");
    }
  } else if (figure.type === "grille") {
    const { colonnes, lignes } = figure;
    if (!(Number.isInteger(colonnes) && colonnes >= 1 && colonnes <= 16 && Number.isInteger(lignes) && lignes >= 1 && lignes <= 12)) {
      dire("colonnes de 1 à 16, lignes de 1 à 12");
    } else {
      // « de » : le coin en bas à gauche, [0, 0] si on ne dit rien ([-4, -3] pour quatre quadrants).
      const [x0, y0] = figure.de ?? [0, 0];
      const dedans = ([x, y]) => x >= x0 && x <= x0 + colonnes && y >= y0 && y <= y0 + lignes;
      for (const zone of figure.zones ?? []) {
        if (!(zone.largeur >= 1 && zone.hauteur >= 1 && dedans([zone.x, zone.y]) && dedans([zone.x + zone.largeur, zone.y + zone.hauteur]))) dire("une zone sort de la grille");
      }
      for (const polygone of figure.polygones ?? []) {
        if (!(Array.isArray(polygone.points) && polygone.points.length >= 3 && polygone.points.every(dedans))) dire("un polygone sort de la grille");
      }
      for (const segment of figure.segments ?? []) {
        if (!(Array.isArray(segment.de) && Array.isArray(segment.a) && dedans(segment.de) && dedans(segment.a))) dire("un segment sort de la grille");
      }
      for (const point of figure.points ?? []) {
        if (!dedans([point.x, point.y])) dire("un point sort de la grille");
      }
    }
    for (const chose of [...(figure.zones ?? []), ...(figure.polygones ?? []), ...(figure.segments ?? []), ...(figure.points ?? [])]) {
      if (chose.classe !== undefined && !CLASSES.includes(chose.classe)) dire("classe « " + chose.classe + " » inconnue");
    }
  } else if (figure.type === "tableau") {
    const lignes = figure.lignes;
    if (!Array.isArray(lignes) || lignes.length < 1 || lignes.length > 8) dire("de 1 à 8 lignes");
    else {
      const largeur = (figure.entetes ?? lignes[0]).length;
      if (largeur < 2 || largeur > 7) dire("de 2 à 7 colonnes");
      if (!lignes.every((ligne) => Array.isArray(ligne) && ligne.length === largeur)) dire("toutes les lignes doivent avoir le même nombre de cases");
      for (const texte of [...(figure.entetes ?? []), ...lignes.flat()]) {
        if (typeof texte !== "string" || texte.length > 22) dire("une case doit être un texte de 22 caractères au plus (« " + String(texte).slice(0, 30) + " »)");
      }
    }
  } else if (figure.type === "barres") {
    const barres = figure.barres;
    if (!Array.isArray(barres) || barres.length < 2 || barres.length > 8) dire("de 2 à 8 barres");
    else {
      for (const barre of barres) {
        if (!estUnTexte(barre.nom, 14) || !(barre.valeur >= 0)) dire("chaque barre a un nom (14 caractères au plus) et une valeur positive");
        if (barre.classe !== undefined && !CLASSES.includes(barre.classe)) dire("classe « " + barre.classe + " » inconnue");
      }
      if (!barres.some((barre) => barre.valeur > 0)) dire("toutes les barres sont à zéro");
    }
  } else {
    erreurs.push("type de figure inconnu : " + figure.type);
  }
  return erreurs;
}

// Contrôle une liste de réponses à toucher : des ids différents, des textes courts.
function controlerLesReponses(reponses, min, max, dire) {
  if (!Array.isArray(reponses) || reponses.length < min || reponses.length > max) {
    dire("il faut de " + min + " à " + max + " réponses");
    return [];
  }
  const ids = reponses.map((reponse) => reponse.id);
  if (new Set(ids).size !== ids.length) dire("deux réponses ont le même id");
  for (const reponse of reponses) {
    if (!estUnTexte(reponse.id, 12)) dire("une réponse n'a pas d'id");
    if (!estUnTexte(reponse.texte, LONGUEURS.reponse)) dire("réponse « " + reponse.id + " » : texte vide ou trop long (" + LONGUEURS.reponse + " caractères au plus)");
  }
  return ids;
}

// Contrôle une question à choix : une seule bonne réponse, et une relecture pour chacune.
function controlerUnChoix(question, dire) {
  const ids = controlerLesReponses(question.reponses, 2, 4, dire);
  if (!ids.includes(question.bonne)) dire("« bonne » doit être l'id d'une des réponses");
  for (const id of ids) {
    if (!estUnTexte(question.relectures?.[id], LONGUEURS.relecture)) dire("il manque la relecture de la réponse « " + id + " » (ou elle dépasse " + LONGUEURS.relecture + " caractères)");
  }
  for (const id of Object.keys(question.relectures ?? {})) {
    if (!ids.includes(id)) dire("une relecture parle d'une réponse « " + id + " » qui n'existe pas");
  }
}

/**
 * Contrôle un défi.
 * Reçoit : defi, un défi de la fiche ; rang, sa place (0, 1 ou 2), pour les messages.
 * Renvoie : la liste des erreurs (vide si tout va bien).
 */
export function controlerLeDefi(defi, rang) {
  const erreurs = [];
  const dire = (texte) => erreurs.push("défi " + (rang + 1) + " : " + texte);
  if (!estUnTexte(defi.consigne, LONGUEURS.consigne)) dire("consigne vide ou trop longue (" + LONGUEURS.consigne + " caractères au plus)");
  for (const erreur of controlerLaFigure(defi.figure)) dire(erreur);
  if (defi.type === "choix") {
    controlerUnChoix(defi, dire);
  } else if (defi.type === "nombre") {
    if (typeof defi.attendu !== "number" || !Number.isFinite(defi.attendu)) dire("« attendu » doit être un nombre");
    if (defi.tolerance !== undefined && !(defi.tolerance >= 0)) dire("« tolerance » doit être un nombre positif");
    if (defi.unite !== undefined && !estUnTexte(defi.unite, 16)) dire("« unite » trop longue");
    if (!estUnTexte(defi.reussi, LONGUEURS.relecture)) dire("il manque « reussi »");
    if (!estUnTexte(defi.rate, LONGUEURS.relecture)) dire("il manque « rate »");
    for (const [cle, texte] of Object.entries(defi.indices ?? {})) {
      const nombre = lireLeNombre(cle);
      if (nombre === null) dire("indice « " + cle + " » : la clé doit être un nombre");
      else if (Math.abs(nombre - defi.attendu) <= (defi.tolerance ?? 0) + 1e-9) dire("indice « " + cle + " » : c'est la bonne réponse");
      if (!estUnTexte(texte, LONGUEURS.relecture)) dire("indice « " + cle + " » : texte vide ou trop long");
    }
  } else if (defi.type === "ranger") {
    const ids = controlerLesReponses(defi.elements, 3, 5, dire);
    if (!Array.isArray(defi.ordre) || !memeListe([...defi.ordre].sort(), [...ids].sort())) dire("« ordre » doit reprendre tous les ids des éléments, une fois chacun");
    else if (memeListe(defi.ordre, ids)) dire("les éléments sont déjà affichés dans le bon ordre : mélange-les");
    if (!estUnTexte(defi.reussi, LONGUEURS.relecture)) dire("il manque « reussi »");
    if (!estUnTexte(defi.rate, LONGUEURS.relecture)) dire("il manque « rate »");
  } else if (defi.type === "atelier") {
    // Un défi qu'on joue : la figure est un atelier avec un objectif, et deux phrases.
    if (defi.figure?.type !== "atelier") dire("un défi « atelier » a pour figure un atelier");
    else if (defi.figure.objectif === undefined) dire("l'atelier du défi n'a pas d'objectif");
    if (!estUnTexte(defi.reussi, LONGUEURS.relecture)) dire("il manque « reussi »");
    if (!estUnTexte(defi.rate, LONGUEURS.relecture)) dire("il manque « rate » (le coup de pouce)");
  } else if (defi.type === "cocher") {
    const ids = controlerLesReponses(defi.elements, 3, 6, dire);
    const bonnes = defi.bonnes;
    if (!Array.isArray(bonnes) || bonnes.length < 1 || new Set(bonnes).size !== bonnes.length || !bonnes.every((id) => ids.includes(id))) dire("« bonnes » doit lister des ids des éléments");
    else if (bonnes.length === ids.length) dire("tout est à cocher : il faut au moins un intrus");
    if (!estUnTexte(defi.reussi, LONGUEURS.relecture)) dire("il manque « reussi »");
    if (!estUnTexte(defi.rate, LONGUEURS.relecture)) dire("il manque « rate »");
  } else {
    dire("type inconnu : " + defi.type);
  }
  // La calculatrice (17 décembre 2026, correctif B) : la fiche peut la proposer ou la retirer.
  if (defi.calculatrice !== undefined && typeof defi.calculatrice !== "boolean") dire("« calculatrice » doit valoir true ou false");
  return erreurs;
}

// Rend tous les textes d'une fiche, pour y chercher les signes interdits.
function tousLesTextes(valeur, textes = []) {
  if (typeof valeur === "string") textes.push(valeur);
  else if (Array.isArray(valeur)) valeur.forEach((element) => tousLesTextes(element, textes));
  else if (valeur !== null && typeof valeur === "object") {
    for (const [cle, element] of Object.entries(valeur)) {
      if (cle !== "svg" && cle !== "images") tousLesTextes(element, textes);   // le dessin et les images d'un film ont leur contrôle à eux
    }
  }
  return textes;
}

/**
 * Contrôle la fiche d'une étape.
 * Reçoit : etape, la fiche (voir MOULE.md).
 * Renvoie : la liste des erreurs, en français (vide si la fiche est bonne).
 */
export function controlerLEtape(etape) {
  const erreurs = [];
  if (etape === null || typeof etape !== "object") return ["la fiche manque"];

  // L'accroche : deux à quatre phrases, la dernière pose la question.
  const accroche = etape.accroche;
  if (!Array.isArray(accroche) || accroche.length < 2 || accroche.length > 4) erreurs.push("accroche : de 2 à 4 phrases");
  else {
    if (!accroche.every((phrase) => estUnTexte(phrase, LONGUEURS.phrase))) erreurs.push("accroche : une phrase est vide ou dépasse " + LONGUEURS.phrase + " caractères");
    if (typeof accroche.at(-1) === "string" && !accroche.at(-1).trim().endsWith("?")) erreurs.push("accroche : la dernière phrase doit être la question (elle finit par « ? »)");
  }
  for (const erreur of controlerLaFigure(etape.figure)) erreurs.push("scène : " + erreur);

  // Le pari : trois réponses, une seule bonne, une relecture pour chacune.
  if (etape.pari === null || typeof etape.pari !== "object") erreurs.push("il manque le pari");
  else {
    const dire = (texte) => erreurs.push("pari : " + texte);
    controlerUnChoix(etape.pari, dire);
    if (Array.isArray(etape.pari.reponses) && etape.pari.reponses.length !== 3) dire("un pari a trois réponses");
  }

  // Les gestes : un à trois, chacun avec son bouton et ce qu'il montre.
  const gestes = etape.gestes;
  // Quatre au plus depuis le 23/12/2026 (boite6, « Une fonction, deux visages » : PROCHAINE-TRANCHE.md partie D) ;
  // la règle de MOULE.md reste « un à trois » pour une fiche neuve.
  if (!Array.isArray(gestes) || gestes.length < 1 || gestes.length > 4) erreurs.push("gestes : de 1 à 4");
  else {
    gestes.forEach((geste, rang) => {
      const dire = (texte) => erreurs.push("geste " + (rang + 1) + " : " + texte);
      if (!estUnTexte(geste.bouton, LONGUEURS.bouton)) dire("bouton vide ou trop long (" + LONGUEURS.bouton + " caractères au plus)");
      if (!estUnTexte(geste.texte, LONGUEURS.geste)) dire("texte vide ou trop long (" + LONGUEURS.geste + " caractères au plus)");
      for (const erreur of controlerLaFigure(geste.figure)) dire(erreur);
    });
    if (!gestes.some((geste) => geste.figure)) erreurs.push("gestes : au moins un geste doit montrer une figure");
  }
  if (etape.aRefaire !== undefined && etape.aRefaire !== null && !estUnTexte(etape.aRefaire, 320)) erreurs.push("aRefaire : texte vide ou trop long");

  // Les défis : trois, le dernier est le piège. Quatre au plus, par exception (décidé par Jérôme le
  // 23/12/2026 : geants6 ajoute la puissance d'une puissance avant son piège).
  const defis = etape.defis;
  if (!Array.isArray(defis) || defis.length < 3 || defis.length > 4) erreurs.push("il faut trois défis (quatre au plus, par exception)");
  else defis.forEach((defi, rang) => erreurs.push(...controlerLeDefi(defi, rang)));

  // Les idées de la trouvaille.
  const mots = etape.mots;
  if (!Array.isArray(mots) || mots.length < 2 || mots.length > 3) erreurs.push("mots : 2 ou 3 idées");
  else {
    for (const idee of mots) {
      if (!estUnTexte(idee.mot, LONGUEURS.mot) || !estUnTexte(idee.texte, LONGUEURS.idee)) erreurs.push("mots : une idée a un titre ou un texte vide ou trop long");
    }
    if (new Set(mots.map((idee) => idee.mot)).size !== mots.length) erreurs.push("mots : deux idées ont le même titre");
  }

  // Dans tous les textes : ni tiret long, ni flèche, ni double espace.
  for (const texte of tousLesTextes(etape)) {
    if (SIGNES_INTERDITS.test(texte)) erreurs.push("signe interdit (tiret long ou flèche) dans « " + texte.slice(0, 50) + " »");
    if (/ {2,}/.test(texte)) erreurs.push("double espace dans « " + texte.slice(0, 50) + " »");
  }
  return erreurs;
}
