/*
  ÎLE « LE PYTHON » — LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  ==================================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    python1 « La recette » : des instructions, exécutées dans l'ordre où elles sont écrites.

  Cinq étapes du collège (14 décembre 2026), au moule : des feuilles de code, des boîtes, un
  écran, la tortue ; python3 et python4 manipulent aussi l'ATELIER DU PYTHON (modes
  « condition » et « tortue ») :
    python2 « La boîte à étiquette »             : la variable, l'affectation, le tableau de suivi ;
    python3 « Si… sinon »                        : if, elif, else ; la première question vraie gagne ;
    python4 « Recommencer »                      : for et range, while, l'indentation ;
    python5 « La recette qu'on nomme »           : def, l'appel, les paramètres, return ;
    python6 « Le message d'erreur est un ami »   : lire une erreur de bas en haut, corriger, relancer.

  Et deux étapes de la seconde (9 décembre 2026), jouées dans l'ATELIER DU PYTHON (des cases,
  une console, des barres, src/ateliers/mondes/python.js) :
    python7  « La liste »            : les indices qui partent de 0, len, append, la boucle for ;
    python12 « Le dé dans la machine » : randint, une simulation, la fluctuation.

  Le fil de l'île : programmer, c'est écrire une recette pour quelqu'un de très rapide, qui
  fait exactement ce qui est écrit. Ici, la recette est écrite à l'envers, et il la suit.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departEnPython, cheminDeLaTortue } from "../../../ateliers/mondes/python.js";

// L'ATELIER DU PYTHON : la liste, la boucle ou le dé (la seconde), la condition ou la tortue (le
// collège), et la glissière qui règle i, les tours, n, la vitesse ou le nombre de tours.
// « depart » : la valeur où le curseur part ; departEnPython (dans python.js) la place dans la vue.
function enPython(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departEnPython(donnee, depart);
  const nom = { liste: "l'indice i", boucle: "les tours", de: "les lancers n", condition: "la vitesse", tortue: "les tours n" }[donnee.mode];
  const figure = { type: "atelier", monde: "python", vue: [320, 280], python: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_LISTE = { cle: "liste", nom: "La liste" };
const L_EXECUTION = { cle: "execution", nom: "L'exécution" };

// Un programme, ligne par ligne, sur une feuille. Les réglages :
//   courante : le rang de la ligne en train d'être exécutée (un repère rouge la montre) ;
//   ecran    : les lignes déjà affichées à l'écran, dessiné à droite (null : pas d'écran).
function programme(lignes, alt, { courante = null, ecran = null } = {}) {
  const bas = 18 + lignes.length * 22;
  let svg = `<rect class="c" x="4" y="4" width="202" height="${bas - 4}" rx="5"/>`;
  lignes.forEach((ligne, rang) => {
    const y = 26 + rang * 22;
    if (rang === courante) svg += `<polygon class="rouge" points="9,${y - 9} 16,${y - 4.5} 9,${y}"/>`;
    svg += `<text class="petit doux" x="30" y="${y}" text-anchor="end">${rang + 1}</text>`;
    svg += `<text x="38" y="${y}">${ligne}</text>`;
  });
  // Sans écran, la feuille est centrée dans une vue de même largeur : le texte garde sa taille.
  if (ecran === null) return { type: "dessin", vue: [340, bas + 4], alt, svg: `<g transform="translate(65 0)">${svg}</g>` };
  svg += `<text class="petit doux" x="105" y="${bas + 13}" text-anchor="middle">les lignes écrites</text>`;
  svg += `<rect class="e" x="216" y="4" width="120" height="${bas - 4}" rx="5"/>`;
  ecran.forEach((ligne, rang) => {
    svg += `<text class="petit blanc" x="224" y="${26 + rang * 22}">${ligne}</text>`;
  });
  svg += `<text class="petit doux" x="276" y="${bas + 13}" text-anchor="middle">l'écran</text>`;
  return { type: "dessin", vue: [340, bas + 20], alt, svg };
}

// La recette de crêpe écrite à l'envers, et ce qu'elle affiche.
const CREPE = ['print("Mange la crêpe")', 'print("Cuis la crêpe")', 'print("Prépare la pâte")'];
const AFFICHE = ["Mange la crêpe", "Cuis la crêpe", "Prépare la pâte"];

// ---- Les dessins du collège (python2 à python6, 14 décembre 2026) -------------------------
// Tout le Python qu'ils montrent a été lancé avec python3 (3.10), et ce qu'ils affichent est
// recopié tel quel. Deux libertés, pour l'écran d'un téléphone : un message d'erreur trop long
// passe à la ligne, et « File » ne garde que le nom du fichier (Python y écrit le chemin entier,
// qui dépend de l'ordinateur). La tortue (le module turtle) a été rejouée par une tortue d'essai,
// la vraie demandant une fenêtre : mêmes règles, départ en (0 ; 0), le nez vers l'est.

// Un dessin avale les espaces du début d'une ligne : chaque niveau de quatre espaces devient un
// retrait de 22 pixels. Et les signes < et > s'écrivent &lt; et &gt; (le contrôle du moule
// refuse ces deux signes hors des balises).
const RETRAIT = 22;
const enClair = (texte) => texte.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const niveauDe = (ligne) => Math.floor((ligne.length - ligne.trimStart().length) / 4);
const arrondi = (v) => Math.round(v * 10) / 10;

/**
 * Une feuille de code, comme celle de python1, qui sait en plus décaler une ligne, griser les
 * lignes sautées et écrire une note au bout d'une ligne (True, False).
 * Reçoit : lignes ; { x, y (le coin), largeur, courante (le rang de la ligne exécutée : un repère
 *          rouge), sautees (les rangs des lignes que Python saute), notes ({ rang: [texte, classe] }) }.
 * Renvoie : { svg, bas } (bas : le bas de la feuille).
 */
function feuille(lignes, { x = 4, y = 4, largeur = 202, courante = null, sautees = [], notes = {} } = {}) {
  const bas = y + 14 + lignes.length * 22;
  let svg = `<rect class="c" x="${x}" y="${y}" width="${largeur}" height="${bas - y}" rx="5"/>`;
  lignes.forEach((ligne, rang) => {
    const ly = y + 22 + rang * 22;
    if (rang === courante) svg += `<polygon class="rouge" points="${x + 5},${ly - 9} ${x + 12},${ly - 4.5} ${x + 5},${ly}"/>`;
    svg += `<text class="petit doux" x="${x + 26}" y="${ly}" text-anchor="end">${rang + 1}</text>`;
    const eteinte = sautees.includes(rang) ? ` class="doux" opacity="0.5"` : "";
    svg += `<text${eteinte} x="${x + 34 + RETRAIT * niveauDe(ligne)}" y="${ly}">${enClair(ligne.trimStart())}</text>`;
    if (notes[rang]) svg += `<text class="gras petit ${notes[rang][1]}" x="${x + largeur - 8}" y="${ly}" text-anchor="end">${notes[rang][0]}</text>`;
  });
  return { svg, bas };
}

// Une feuille seule, centrée (un défi qui demande ce que le programme affiche : pas d'écran).
function feuilleSeule(lignes, alt, options = {}) {
  const { svg, bas } = feuille(lignes, { largeur: 222, ...options });
  return { type: "dessin", vue: [340, bas + 4], alt, svg: `<g transform="translate(55 0)">${svg}</g>` };
}

// L'écran noir, comme celui de python1 : les lignes affichées, en blanc.
function ecran(lignes, { x, y, largeur, hauteur }) {
  let svg = `<rect class="e" x="${x}" y="${y}" width="${largeur}" height="${hauteur}" rx="5"/>`;
  lignes.forEach((ligne, rang) => { svg += `<text class="petit blanc" x="${x + 8}" y="${y + 19 + rang * 17}">${enClair(ligne)}</text>`; });
  return svg;
}

/**
 * Une feuille et, à droite, l'écran (python4, python5) ; au-dessus de l'écran, les boîtes des
 * variables (python2). Une boîte : { nom, valeur (null : encore vide), jetee (la valeur qu'elle
 * vient de perdre, barrée) }.
 * Reçoit : lignes ; sortie (les lignes de l'écran) ; alt ; { courante, boites }.
 */
function feuilleEtEcran(lignes, sortie, alt, { courante = null, boites = [] } = {}) {
  const { svg: page, bas } = feuille(lignes, { courante });
  let svg = page, y = 4;
  for (const b of boites) {
    svg += `<rect class="q" x="216" y="${y}" width="120" height="40" rx="6"/>`;
    svg += `<rect class="c" x="222" y="${y + 10}" width="58" height="20" rx="3"/>`;
    svg += `<text class="petit gras" x="251" y="${y + 24}" text-anchor="middle">${b.nom}</text>`;
    if (b.jetee !== undefined && b.jetee !== null) {
      svg += `<text class="doux" x="296" y="${y + 25}" text-anchor="middle">${b.jetee}</text>`;
      svg += `<line class="t t-rouge" x1="288" y1="${y + 28}" x2="304" y2="${y + 14}"/>`;
    }
    svg += `<text class="gras" x="${b.jetee !== undefined && b.jetee !== null ? 322 : 308}" y="${y + 25}" text-anchor="middle">${b.valeur ?? "?"}</text>`;
    y += 48;
  }
  const hauteurEcran = Math.max(bas - y, 30 + 17 * Math.max(0, sortie.length - 1));
  svg += ecran(sortie, { x: 216, y, largeur: 120, hauteur: hauteurEcran });
  const fond = Math.max(bas, y + hauteurEcran);
  svg += `<text class="petit doux" x="105" y="${fond + 13}" text-anchor="middle">le programme</text>`;
  svg += `<text class="petit doux" x="276" y="${fond + 13}" text-anchor="middle">l'écran</text>`;
  return { type: "dessin", vue: [340, fond + 18], alt, svg };
}

/**
 * Une feuille large, avec ses notes au bout des lignes (True, False), et l'écran dessous (python3).
 * Reçoit : lignes ; sortie ; { sautees, notes } ; renvoie le svg et la hauteur de la vue.
 */
function feuilleLarge(lignes, sortie, options = {}) {
  const { svg: page, bas } = feuille(lignes, { largeur: 332, ...options });
  let svg = page + `<text class="petit doux" x="8" y="${bas + 15}">l'écran</text>`;
  svg += ecran(sortie, { x: 4, y: bas + 21, largeur: 332, hauteur: 30 + 17 * Math.max(0, sortie.length - 1) });
  return { svg, hauteur: bas + 21 + 30 + 17 * Math.max(0, sortie.length - 1) + 4 };
}

/**
 * La réponse de Python sous la feuille, sur fond blanc et en rouge, comme dans IDLE (python6).
 * Une ligne de la réponse : un texte, ou une liste de morceaux [texte, classe] (« gras » : le
 * morceau à lire). Les espaces du début d'une ligne y valent 5 pixels chacun ; « surligner » :
 * les rangs des lignes posées sur une bande jaune.
 * Reçoit : lignes (le programme) ; reponse ; alt ; { courante, surligner, chapeau (le rang de la
 *          ligne recopiée sous laquelle Python met son ^, au-dessous de la parenthèse de print) }.
 */
function feuilleEtReponse(lignes, reponse, alt, { courante = null, surligner = [], chapeau = null, rouge = true } = {}) {
  const { svg: page, bas } = feuille(lignes, { courante });
  const haut = bas + 21, hauteur = 14 + 16 * reponse.length;
  let svg = page + `<text class="petit doux" x="8" y="${bas + 15}">ce que Python répond</text>`;
  svg += `<rect class="c" x="4" y="${haut}" width="332" height="${hauteur}" rx="5"/>`;
  reponse.forEach((ligne, rang) => {
    const y = haut + 19 + 16 * rang;
    if (ligne === "") return;                                   // la ligne du ^ : il est écrit plus bas
    const morceaux = typeof ligne === "string" ? [[ligne, ""]] : ligne;
    const debut = morceaux[0][0], espaces = debut.length - debut.trimStart().length;
    if (surligner.includes(rang)) svg += `<rect class="jaune" x="8" y="${y - 12}" width="324" height="16" rx="3" opacity="0.45"/>`;
    const texte = morceaux.map(([t, classe], k) => {
      const propre = enClair(k === 0 ? t.trimStart() : t);
      return classe ? `<tspan class="${classe}">${propre}</tspan>` : propre;
    }).join("");
    svg += `<text class="petit${rouge ? " rouge" : ""}" x="${12 + 5 * espaces}" y="${y}">${texte}</text>`;
    // Le ^ de Python, sous la parenthèse ouverte de print( (« print » fait environ 21 pixels), sur
    // la ligne laissée vide juste dessous.
    if (chapeau === rang) svg += `<text class="petit gras rouge" x="${12 + 5 * espaces + 22.5}" y="${y + 16}" text-anchor="middle">^</text>`;
  });
  return { type: "dessin", vue: [340, haut + hauteur + 4], alt, svg };
}

/**
 * La fenêtre de la tortue, à droite d'une feuille. « traits » : des lignes brisées en pas de
 * tortue (y vers le haut) ; « cadre » : [xmin, xmax, ymin, ymax], la part du plan à montrer, la
 * même d'une image à l'autre ; « tortue » : { x, y, cap } (cap en degrés, 0 vers l'est), ou null.
 */
function fenetreDeTortue(traits, cadre, tortue, { x = 216, y = 4, largeur = 120, hauteur = 120 } = {}) {
  const [x0, x1, y0, y1] = cadre, marge = 12;
  const k = Math.min((largeur - 2 * marge) / (x1 - x0), (hauteur - 2 * marge) / (y1 - y0));
  const X = (v) => arrondi(x + largeur / 2 + k * (v - (x0 + x1) / 2)), Y = (v) => arrondi(y + hauteur / 2 - k * (v - (y0 + y1) / 2));
  let svg = `<rect class="c" x="${x}" y="${y}" width="${largeur}" height="${hauteur}" rx="5"/>`;
  svg += `<circle class="gris" cx="${X(0)}" cy="${Y(0)}" r="3.5"/>`;
  for (const t of traits) svg += `<polyline class="t" points="${t.map(([a, b]) => X(a) + "," + Y(b)).join(" ")}"/>`;
  if (tortue) {
    const a = (-tortue.cap * Math.PI) / 180, cx = X(tortue.x), cy = Y(tortue.y);
    const bout = (angle, r) => arrondi(cx + r * Math.cos(a + angle)) + "," + arrondi(cy + r * Math.sin(a + angle));
    svg += `<polygon class="p" points="${bout(0, 8)} ${bout(2.5, 5.5)} ${bout(-2.5, 5.5)}"/>`;
  }
  return svg;
}
// Une feuille et la fenêtre de la tortue à sa droite (python4, python5). « largeur » : celle de
// la feuille ; la fenêtre prend le reste. « legende » : ce qu'on écrit sous la fenêtre.
function feuilleEtTortue(lignes, traits, cadre, tortue, alt, { largeur = 202, legende = "la tortue" } = {}) {
  const { svg: page, bas } = feuille(lignes, { largeur });
  const hauteur = Math.max(bas - 4, 120), x = largeur + 14, fond = Math.max(bas, hauteur + 4);
  let svg = page + fenetreDeTortue(traits, cadre, tortue, { x, largeur: 336 - x, hauteur });
  svg += `<text class="petit doux" x="${4 + largeur / 2}" y="${fond + 13}" text-anchor="middle">le programme</text>`;
  svg += `<text class="petit doux" x="${(x + 336) / 2}" y="${fond + 13}" text-anchor="middle">${legende}</text>`;
  return { type: "dessin", vue: [340, fond + 18], alt, svg };
}

// L'étoile de python5 : cinq fois forward(taille), right(144), depuis (dx ; dy), le nez vers l'est.
// cheminDeLaTortue (dans python.js) fait tourner à gauche : tourner de −144, c'est right(144).
const etoile = (taille, dx = 0, dy = 0) => cheminDeLaTortue(5, -144, taille).points.map((p) => [arrondi(p.x + dx), arrondi(p.y + dy)]);
// L'escalier de python4, marche après marche : monter de 5, avancer de 5.
const escalier = (marches) => [[0, 0], ...Array.from({ length: marches }, (_, i) => [[5 * i, 5 * i + 5], [5 * i + 5, 5 * i + 5]]).flat()];

// Les programmes des fiches, recopiés de ceux qu'on a lancés.
const SCORE = ["score = 3", "score = 5", "print(score)"];
const PORTE = (porte) => [`porte = "${porte}"`, 'if porte == "ouverte":', `    print("J'entre")`, "else:", '    print("Je frappe")'];
const CARRE = ["from turtle import *", "for i in range(4):", "    forward(100)", "    left(90)"];
const ETOILE = ["from turtle import *", "def etoile(taille):", "    pendown()", "    for i in range(5):", "        forward(taille)", "        right(144)", "    penup()"];
const VITESSE_MAL_ECRITE = ["vitesse = 20", "print(vitese + 5)"];
const NAME_ERROR = [
  "Traceback (most recent call last):",
  '  File "programme.py", line 2, in <module>',
  "    print(vitese + 5)",
  "NameError: name 'vitese' is not defined.",
  "Did you mean: 'vitesse'?",
];

// python2 : le film du programme SCORE, ligne après ligne, avec la boîte et l'écran.
const IMAGES_DU_SCORE = [
  { courante: null, boites: [{ nom: "score", valeur: null }], sortie: [] },
  { courante: 0, boites: [{ nom: "score", valeur: 3 }], sortie: [] },
  { courante: 1, boites: [{ nom: "score", valeur: 5, jetee: 3 }], sortie: [] },
  { courante: 2, boites: [{ nom: "score", valeur: 5 }], sortie: ["5"] },
].map(({ courante, boites, sortie }) => feuilleEtEcran(SCORE, sortie, "", { courante, boites }));
const FILM_DU_SCORE = {
  type: "film",
  vue: IMAGES_DU_SCORE[0].vue,
  duree: 4000,
  images: IMAGES_DU_SCORE.map((image) => image.svg),
  legendes: ["Avant de lancer", "Ligne 1 : score = 3", "Ligne 2 : score = 5", "Ligne 3 : print(score)"],
  alt: "Le programme, ligne après ligne. Ligne 1 : la boîte score reçoit 3. Ligne 2 : elle reçoit 5, et le 3 est barré. Ligne 3 : l'écran affiche 5.",
};

// python3 : la porte, fermée puis ouverte ; la question, sa réponse, et la branche sautée en gris.
const PORTE_FERMEE = feuilleLarge(PORTE("fermée"), ["Je frappe"], { sautees: [2], notes: { 1: ["False", "rouge"] } });
const PORTE_OUVERTE = feuilleLarge(PORTE("ouverte"), ["J'entre"], { sautees: [3, 4], notes: { 1: ["True", "vert"] } });
const FILM_DE_LA_PORTE = {
  type: "film",
  vue: [340, PORTE_FERMEE.hauteur],
  duree: 3000,
  images: [PORTE_FERMEE.svg, PORTE_OUVERTE.svg],
  legendes: ["La porte est fermée", "La porte est ouverte"],
  alt: "Porte fermée : la question répond False, la ligne sous if est grisée, l'écran affiche Je frappe. Porte ouverte : True, le else est grisé, l'écran affiche J'entre.",
};
const LA_VITESSE_SEULE = { mode: "condition", branches: 1 };
const LES_TROIS_BRANCHES = { mode: "condition", branches: 2 };

// python4 : les deux feuilles côte à côte, le carré en huit lignes et en boucle.
function deuxFeuilles(gauche, droite, legendes, alt) {
  // Deux feuilles de 168 : « from turtle import * » y tient, même dans une police large.
  const a = feuille(gauche, { x: 4, largeur: 168 }), b = feuille(droite, { x: 180, largeur: 168 });
  const fond = Math.max(a.bas, b.bas);
  const svg = a.svg + b.svg
    + `<text class="petit doux" x="88" y="${fond + 13}" text-anchor="middle">${legendes[0]}</text>`
    + `<text class="petit doux" x="264" y="${b.bas + 13}" text-anchor="middle">${legendes[1]}</text>`;
  return { type: "dessin", vue: [352, fond + 18], alt, svg };
}
const CARRE_EN_HUIT = ["from turtle import *", ...Array.from({ length: 4 }, () => ["forward(100)", "left(90)"]).flat()];
const PILE = ["pile = 3", "while pile > 0:", '    print("Je lave")', "    pile = pile - 1", 'print("Fini")'];
const ESCALIER = ["from turtle import *", "for i in range(100):", "    left(90)", "    forward(5)", "    right(90)", "    forward(5)"];
const LE_VIRAGE = { cle: "virage", nom: "Le virage" };

// python5 : l'étoile, la recette nommée, ses appels.
const UNE_ETOILE = [-6, 46, -30, 20], DEUX_ETOILES = [-6, 86, -30, 20];
const AIRE = ["def aire_disque(r):", "    return 3.14 * r * r", "print(aire_disque(2))", "print(aire_disque(10))"];

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  python1: {
    accroche: [
      "Voici trois lignes écrites en Python, un langage que l'ordinateur comprend. Le mot print veut dire : « affiche à l'écran ».",
      "Celui qui les a écrites s'est emmêlé : sa recette de crêpe est à l'envers.",
      "On lance le tout. Qu'affiche l'ordinateur ?",
    ],
    figure: programme(CREPE, "Une feuille de trois lignes numérotées. Ligne 1 : print Mange la crêpe. Ligne 2 : print Cuis la crêpe. Ligne 3 : print Prépare la pâte. À droite, un écran noir, encore vide.", { ecran: [] }),
    pari: {
      reponses: [
        { id: "a", texte: "La pâte, la cuisson, puis « Mange » : il remet de l'ordre" },
        { id: "b", texte: "« Mange », la cuisson, puis la pâte : comme c'est écrit" },
        { id: "c", texte: "Rien : il voit que la recette est à l'envers" },
      ],
      bonne: "b",
      relectures: {
        a: "L'ordinateur ne sait pas ce qu'est une crêpe, ni qu'on la cuit avant de la manger. Il ne remet rien en ordre : il exécute les lignes comme elles sont écrites, de haut en bas.",
        b: "Gagné. L'ordinateur ne réfléchit pas à la recette : il exécute la première ligne, puis la deuxième, puis la troisième. Tant pis si la crêpe est mangée avant d'être cuite.",
        c: "Pour l'ordinateur, il n'y a aucune erreur : chaque ligne est bien écrite. Il ne sait pas qu'une crêpe se cuit avant de se manger. Il affiche donc les trois lignes, dans l'ordre où elles sont écrites.",
      },
    },
    gestes: [
      {
        bouton: "Lancer la ligne 1",
        figure: programme(CREPE, "La même feuille. Un repère rouge montre la ligne 1. Sur l'écran : Mange la crêpe.", { courante: 0, ecran: AFFICHE.slice(0, 1) }),
        texte: "L'ordinateur commence toujours par la ligne du haut. Il fait ce qu'elle dit : il affiche « Mange la crêpe ». Il ne regarde pas encore la suite.",
      },
      {
        bouton: "Lancer la ligne 2",
        figure: programme(CREPE, "Le repère rouge est descendu sur la ligne 2. Sur l'écran, deux lignes : Mange la crêpe, puis Cuis la crêpe.", { courante: 1, ecran: AFFICHE.slice(0, 2) }),
        texte: "Il descend d'une ligne, et d'une seule : « Cuis la crêpe ». Il ne saute rien, il ne revient pas en arrière.",
      },
      {
        bouton: "Lancer la ligne 3",
        figure: programme(CREPE, "Le repère rouge est sur la ligne 3. Sur l'écran, trois lignes : Mange la crêpe, Cuis la crêpe, Prépare la pâte.", { courante: 2, ecran: AFFICHE }),
        texte: "Dernière ligne : « Prépare la pâte ». Il n'y a plus rien dessous : il s'arrête. La recette était écrite à l'envers, il l'a suivie à l'envers. C'est à celui qui écrit de mettre les lignes dans le bon ordre.",
      },
    ],
    aRefaire: "Écris la recette d'un geste simple, comme remplir un verre d'eau : une instruction par ligne. Demande à quelqu'un de la suivre à la lettre, sans réfléchir. Puis échange deux lignes : que se passe-t-il ?",
    defis: [
      {
        type: "ranger",
        consigne: "Voici trois lignes d'une recette d'omelette, dans le désordre. Range-les de la première (tout en haut) à la dernière, pour que l'écran affiche les gestes dans le bon ordre.",
        elements: [
          { id: "a", texte: 'print("Bats les œufs")' },
          { id: "b", texte: 'print("Cuis l\'omelette")' },
          { id: "c", texte: 'print("Casse les œufs")' },
        ],
        ordre: ["c", "a", "b"],
        reussi: "Oui. Casser, battre, cuire : l'ordinateur affichera les lignes dans cet ordre, parce que tu les as écrites dans cet ordre.",
        rate: "Pense à ce qu'on fait vraiment dans la cuisine : quel geste vient en premier ? Sa ligne doit être tout en haut.",
      },
      {
        type: "nombre",
        consigne: "On lance ces quatre lignes. Combien de fois le mot Lapin s'affiche-t-il à l'écran ?",
        figure: programme(['print("Lapin")', 'print("Chapeau")', 'print("Lapin")', 'print("Lapin")'], "Une feuille de quatre lignes numérotées. Ligne 1 : print Lapin. Ligne 2 : print Chapeau. Ligne 3 : print Lapin. Ligne 4 : print Lapin."),
        attendu: 3,
        unite: "fois",
        reussi: "Oui, trois fois. L'ordinateur exécute chaque ligne, sans en sauter une, même s'il vient d'afficher le même mot.",
        rate: "Suis les lignes avec ton doigt, de haut en bas, comme le fait l'ordinateur. À chaque ligne, dis ce qui s'affiche.",
        indices: {
          "1": "L'ordinateur ne se dit pas « ce mot, je l'ai déjà affiché ». Une ligne écrite trois fois est exécutée trois fois.",
          "4": "Quatre lignes sont exécutées, c'est vrai. Mais l'une d'elles affiche un autre mot : relis-les une à une.",
          "2": "Recompte les lignes où Lapin est écrit. L'ordinateur n'en saute aucune, même quand deux lignes qui se suivent sont pareilles.",
        },
      },
      {
        type: "choix",
        consigne: "Tu veux que l'écran affiche Bonjour, puis Au revoir. Mais tu as écrit ces deux lignes, et l'écran affiche Au revoir en premier. Que faut-il faire ?",
        figure: programme(['print("Au revoir")', 'print("Bonjour")'], "Une feuille de deux lignes numérotées. Ligne 1 : print Au revoir. Ligne 2 : print Bonjour."),
        reponses: [
          { id: "a", texte: "Échanger les deux lignes" },
          { id: "b", texte: "Rien : l'ordinateur finira par comprendre ce que je veux" },
          { id: "c", texte: "Lancer les deux lignes une deuxième fois" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. L'ordinateur suit l'ordre des lignes, pas ton idée. Pour changer ce qu'il fait, il faut changer ce qui est écrit.",
          b: "L'ordinateur ne devine pas ce que tu veux : il ne connaît que ce qui est écrit. Il affichera Au revoir en premier, autant de fois que tu essaieras.",
          c: "Relancé, il refait exactement la même chose : la ligne 1, puis la ligne 2. Il affichera encore Au revoir en premier.",
        },
      },
    ],
    mots: [
      { mot: "Un programme", texte: "Une recette pour l'ordinateur : des instructions écrites l'une sous l'autre." },
      { mot: "Une instruction", texte: "Une ligne de la recette : un ordre que l'ordinateur exécute, c'est-à-dire qu'il fait ce qu'elle dit. En Python, l'instruction print affiche un texte à l'écran." },
      { mot: "Dans l'ordre", texte: "L'ordinateur exécute les instructions dans l'ordre, de haut en bas, sans en sauter une. Il ne devine pas ce que tu voulais dire." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python2: {
    accroche: [
      "En Python, score = 3 range le nombre 3 dans une boîte qui porte l'étiquette score.",
      "Ce programme y range 3, puis 5, puis demande d'afficher score.",
      "Qu'affiche l'écran, et où est passé le 3 ?",
    ],
    figure: feuilleEtEcran(SCORE, [], "Une feuille de trois lignes : score = 3, score = 5, print(score). À droite, une boîte à l'étiquette score, encore vide, et un écran noir, vide.", { boites: [{ nom: "score", valeur: null }] }),
    pari: {
      reponses: [
        { id: "a", texte: "Une erreur : score ne peut pas valoir 3 et 5 à la fois" },
        { id: "b", texte: "8 : les deux nombres s'ajoutent dans la boîte" },
        { id: "c", texte: "5 : le 5 a pris la place du 3, qui est perdu" },
      ],
      bonne: "c",
      relectures: {
        a: "En maths, score = 3 et score = 5 ne peuvent pas être vrais ensemble. Mais en Python, le signe = n'est pas une égalité : c'est un rangement. La ligne 2 range 5 à la place du 3, et l'écran affiche 5.",
        b: "Rien ne s'ajoute : score = 5 range 5 dans la boîte, à la place de ce qui s'y trouvait. Une boîte ne garde qu'une valeur, la dernière rangée. L'écran affiche 5.",
        c: "Gagné. La ligne 1 range 3 dans la boîte score, la ligne 2 y range 5 : le 3 est écrasé, perdu pour de bon. print(score) lit la boîte et affiche 5, la dernière valeur rangée.",
      },
    },
    gestes: [
      {
        bouton: "Ligne après ligne",
        figure: FILM_DU_SCORE,
        texte: "Fais avancer le film. Ligne 1 : la boîte score reçoit 3. Ligne 2 : elle reçoit 5, et le 3 est jeté. Ligne 3 : print lit la boîte, sans la vider, et affiche 5. Pour suivre un programme, on ouvre les boîtes ligne après ligne.",
      },
      {
        bouton: "vitesse = vitesse + 5",
        figure: {
          type: "tableau",
          entetes: ["Ligne", "Instruction", "vitesse"],
          lignes: [["1", "vitesse = 20", "20"], ["2", "vitesse = vitesse + 5", "25"], ["3", "print(vitesse)", "25"]],
          surligner: [[1, 2]],
          alt: "Un tableau de suivi. Ligne 1, vitesse = 20 : la boîte contient 20. Ligne 2, vitesse = vitesse + 5 : elle contient 25. Ligne 3, print(vitesse) : l'écran affiche 25.",
        },
        texte: "En maths, x = x + 5 est impossible. En Python, c'est un ordre : lis la boîte vitesse (20), ajoute 5, range le résultat dans vitesse (25). Python calcule d'abord à droite du signe =, puis range à gauche. Le tableau de suivi note chaque boîte après chaque ligne.",
      },
      {
        bouton: "Un nom qui dit tout",
        figure: null,
        texte: "v = 20 marche, mais dans un mois, que voulait dire v ? vitesse = 20 se relit tout seul. Un nom est fait de lettres, de chiffres et du tiret bas _, sans espace et sans chiffre au début : nb_vies, score2. Python refuse nb vies et 3vies.",
      },
    ],
    aRefaire: "Sur une feuille, écris : a = 4, puis b = a + 1, puis a = b * 2. Fais le tableau de suivi : une colonne par boîte, une ligne par instruction. Demande à quelqu'un de le remplir de son côté, sans regarder le tien. Trouvez-vous les mêmes valeurs à la fin ?",
    defis: [
      {
        type: "nombre",
        consigne: "Suis ce programme dans son tableau de suivi, une ligne après l'autre. Quel nombre print(points) affiche-t-il ?",
        figure: {
          type: "tableau",
          entetes: ["Ligne", "Instruction", "points"],
          lignes: [["1", "points = 10", "10"], ["2", "points = points + 5", "?"], ["3", "points = points * 2", "?"], ["4", "print(points)", "?"]],
          alt: "Un tableau de suivi à remplir. Ligne 1, points = 10 : 10. Ligne 2, points = points + 5. Ligne 3, points = points * 2. Ligne 4, print(points).",
        },
        attendu: 30,
        reussi: "Oui, 30. Ligne 2 : 10 + 5 = 15, rangé dans points. Ligne 3 : Python relit la boîte, 15, et range 15 × 2 = 30. Chaque ligne part de ce que la boîte contient à ce moment-là.",
        rate: "Remplis le tableau une ligne à la fois : avant de calculer, regarde ce que la boîte contient juste au-dessus.",
        indices: {
          "15": "Tu t'es arrêté à la ligne 2. La ligne 3 relit la boîte, qui contient 15, et range son double.",
          "20": "La ligne 3 ne relit pas le 10 du début : depuis la ligne 2, la boîte contient 15. Double-le.",
          "25": "Tu as doublé avant d'ajouter : 10 × 2 + 5. Python suit les lignes dans l'ordre : d'abord + 5, puis × 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les noms de variable que Python accepte.",
        elements: [
          { id: "a", texte: "nb_vies" },
          { id: "b", texte: "nb vies" },
          { id: "c", texte: "nb-vies" },
          { id: "d", texte: "score2" },
          { id: "e", texte: "3vies" },
        ],
        bonnes: ["a", "d"],
        reussi: "Oui. Des lettres, des chiffres, le tiret bas _, sans espace et sans chiffre au début. nb-vies se lit « nb moins vies », un calcul : Python refuse d'y ranger quoi que ce soit.",
        rate: "Dans chaque nom, cherche une espace, un tiret - ou un chiffre en premier : Python refuse ces trois-là.",
      },
      {
        type: "choix",
        consigne: "Le piège. Qu'affiche ce programme ?",
        figure: feuilleSeule(["x = 5", "y = x", "x = 7", "print(y)"], "Une feuille de quatre lignes : x = 5, y = x, x = 7, print(y)."),
        reponses: [
          { id: "a", texte: "5 : y a reçu la valeur de x à la ligne 2, une fois pour toutes" },
          { id: "b", texte: "7 : y = x attache y à x, et y suit x" },
          { id: "c", texte: "Une erreur : y ne peut pas valoir x, puis 5" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. y = x lit la boîte x, qui contient 5 à ce moment-là, et range 5 dans y. Changer x ensuite ne touche pas y : ce sont deux boîtes séparées. print(y) affiche 5.",
          b: "y = x n'attache pas y à x : Python lit x, qui vaut 5, et range ce 5 dans y. La ligne 3 change la boîte x, pas la boîte y. print(y) affiche 5.",
          c: "Le signe = range, il ne pose pas d'égalité. y = x range dans y ce que contient x, c'est-à-dire 5. Pas d'erreur : print(y) affiche 5.",
        },
      },
    ],
    mots: [
      { mot: "Une variable", texte: "Une boîte avec une étiquette, son nom. Elle garde une seule valeur, la dernière rangée. La lire ne la vide pas." },
      { mot: "L'affectation", texte: "Le signe = de Python : il calcule ce qui est à sa droite, puis le range dans la boîte de gauche. vitesse = vitesse + 5 n'est pas une égalité, c'est un rangement." },
      { mot: "Le tableau de suivi", texte: "Une colonne par boîte, une ligne par instruction : on y note ce que contient chaque boîte après chaque ligne. On suit ainsi un programme sans ordinateur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python3: {
    accroche: [
      "Le robot arrive devant une porte. Si elle est ouverte, il entre ; sinon, il frappe. En Python : if, puis else.",
      "Sous chacun, une ligne décalée vers la droite : ce que le robot fait dans ce cas-là.",
      "Ici, la porte est fermée. Qu'affiche le programme ?",
    ],
    figure: { type: "dessin", vue: [340, feuilleLarge(PORTE("fermée"), []).hauteur], alt: "Cinq lignes : porte vaut fermée ; if porte == ouverte, et dessous, décalé, print J'entre ; else, et dessous, décalé, print Je frappe. Dessous, un écran noir, vide.", svg: feuilleLarge(PORTE("fermée"), []).svg },
    pari: {
      reponses: [
        { id: "a", texte: "Je frappe : la porte n'est pas ouverte, c'est le cas du else" },
        { id: "b", texte: "J'entre, puis Je frappe : Python lit toutes les lignes" },
        { id: "c", texte: "Rien : la condition est fausse, Python s'arrête là" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. porte == \"ouverte\" est une question, et Python y répond False : faux. Il saute la ligne décalée sous if et exécute celle sous else : Je frappe. Une seule des deux branches s'exécute.",
        b: "Python lit tout, mais n'exécute pas tout : la ligne décalée sous if ne s'exécute que si la question répond True. Ici, porte == \"ouverte\" répond False : Python passe au else et affiche seulement Je frappe.",
        c: "Une condition fausse n'arrête pas le programme : elle l'envoie dans l'autre branche. Python saute la ligne sous if et exécute celle sous else : Je frappe.",
      },
    },
    gestes: [
      {
        bouton: "Ouvrir la porte",
        figure: FILM_DE_LA_PORTE,
        texte: "Fermée : la question porte == \"ouverte\" répond False, Python saute la branche du if et exécute celle du else. Ouverte : elle répond True, il affiche J'entre et saute le else. Le double == pose une question ; le simple = range une valeur.",
      },
      {
        bouton: "Freiner ou accélérer",
        figure: enPython(LA_VITESSE_SEULE, { depart: 60, alt: "Le programme dans une console : if vitesse > 50, Freiner ; else, Accélérer. Une glissière règle la vitesse ; True ou False s'écrit au bout de la question." }),
        texte: "« Si la vitesse dépasse 50, alors freiner, sinon accélérer. » Fais glisser la vitesse. Au-dessus de 50, vitesse > 50 répond True : Freiner. À 50 pile, elle répond False, car 50 ne dépasse pas 50 : Accélérer.",
      },
      {
        bouton: "Sinon, si…",
        figure: enPython(LES_TROIS_BRANCHES, { depart: 40, alt: "Trois branches : if vitesse > 50, Freiner ; elif vitesse > 30, Garder ; else, Accélérer. La branche exécutée est en jaune, les autres en gris." }),
        texte: "elif veut dire « sinon, si ». Python pose les questions dans l'ordre et exécute la branche de la première qui répond True ; les suivantes ne sont même pas posées. Les autres branches sont ignorées, pas effacées : elles restent écrites, prêtes pour une autre vitesse.",
      },
    ],
    aRefaire: "Écris sur une feuille une recette à trois branches pour le matin : s'il pleut, prends un parapluie ; sinon, s'il fait froid, prends un bonnet ; sinon, prends une casquette. Chaque matin de la semaine, demande à quelqu'un de la suivre. Une seule branche sert-elle chaque fois ?",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve la plus grande vitesse qui affiche encore Accélérer, et lâche le curseur dessus.",
        figure: enPython(LA_VITESSE_SEULE, { depart: 20, objectif: { corps: "x", mode: "arreter", mesure: { cle: "x", min: 50, max: 50 } }, alt: "Le programme à deux branches dans une console ; la glissière règle la vitesse, de 0 à 100." }),
        reussi: "Oui, 50. À 50, vitesse > 50 répond False : 50 ne dépasse pas 50. C'est le else qui s'exécute, Accélérer. À 55, la question répond True : Freiner.",
        rate: "Fais glisser la vitesse autour de 50 et lis la réponse que Python écrit au bout de la question, True ou False.",
      },
      {
        type: "nombre",
        consigne: "Qu'affiche ce programme ?",
        figure: feuilleSeule(["points = 10", "if points > 5:", "    points = points + 3", "else:", "    points = points * 2", "print(points)"], "Six lignes : points = 10 ; if points > 5, et dessous points = points + 3 ; else, et dessous points = points * 2 ; puis print(points)."),
        attendu: 13,
        reussi: "Oui, 13. points > 5 répond True, puisque 10 dépasse 5 : seule la branche du if s'exécute, 10 + 3 = 13. La ligne sous else est sautée.",
        rate: "Réponds d'abord à la question points > 5 avec la valeur de points. Puis exécute la seule branche qui va avec.",
        indices: {
          "20": "C'est la branche du else, 10 × 2. Mais 10 > 5 répond True : c'est la branche du if qui s'exécute.",
          "26": "Tu as exécuté les deux branches, l'une après l'autre. Python n'en exécute qu'une : celle du if, ici.",
          "10": "Une des deux branches s'exécute toujours : if si la question répond True, else sinon.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ici, les questions ne sont pas dans le même ordre. Qu'affiche ce programme ?",
        figure: feuilleSeule(["vitesse = 60", "if vitesse > 30:", '    print("Garder")', "elif vitesse > 50:", '    print("Freiner")', "else:", '    print("Accélérer")'], "Sept lignes : vitesse = 60 ; if vitesse > 30, Garder ; elif vitesse > 50, Freiner ; else, Accélérer."),
        reponses: [
          { id: "a", texte: "Freiner : 60 dépasse 50" },
          { id: "b", texte: "Garder : 60 dépasse 30, et c'est la première question" },
          { id: "c", texte: "Garder, puis Freiner : les deux questions répondent True" },
        ],
        bonne: "b",
        relectures: {
          a: "60 dépasse bien 50, mais Python ne pose pas cette question : la première, vitesse > 30, a déjà répondu True. Il affiche Garder et saute tout le reste. L'ordre des questions compte.",
          b: "Oui. La première question vraie gagne, et Python ne pose pas les suivantes. Dans cet ordre, Freiner ne s'affiche jamais : pour arriver au elif, il faudrait vitesse > 30 faux, et alors vitesse > 50 l'est aussi.",
          c: "Avec elif, une seule branche s'exécute : celle de la première question qui répond True. Ici, vitesse > 30. Python affiche Garder, et ne pose même pas la question vitesse > 50.",
        },
      },
    ],
    mots: [
      { mot: "Une condition", texte: "Une question dont la réponse est True, vrai, ou False, faux : vitesse > 50, nom == \"Léo\". Le double == demande ; le simple = range." },
      { mot: "if, elif, else", texte: "Si, sinon si, sinon. Python pose les questions dans l'ordre et exécute la branche de la première qui répond True ; else prend tout ce qui reste." },
      { mot: "Une branche", texte: "Les lignes décalées sous if, elif ou else. Une seule s'exécute ; les autres sont sautées, mais restent écrites." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python4: {
    accroche: [
      "La tortue de Python dessine : forward(100) la fait avancer de 100 pas, left(90) tourner d'un quart de tour à gauche.",
      "À gauche, huit lignes pour un carré : quatre fois la même chose. À droite, la même chose en trois lignes, avec for.",
      "Que trace la tortue avec le programme de droite ?",
    ],
    figure: deuxFeuilles(CARRE_EN_HUIT, CARRE, ["huit lignes pour un carré", "la même chose, avec for"], "À gauche, from turtle import *, puis forward(100) et left(90) écrits quatre fois. À droite, from turtle import *, puis for i in range(4): et les deux mêmes lignes, décalées."),
    pari: {
      reponses: [
        { id: "a", texte: "Un seul côté : forward(100) n'est écrit qu'une fois" },
        { id: "b", texte: "Le carré entier : les deux lignes décalées sont répétées 4 fois" },
        { id: "c", texte: "Un trait de 400 pas : seul forward est répété" },
      ],
      bonne: "b",
      relectures: {
        a: "for i in range(4): répète quatre fois tout le bloc décalé sous lui. forward(100) n'est écrit qu'une fois, mais il est exécuté quatre fois, et left(90) aussi : la tortue trace le carré entier.",
        b: "Gagné. for i in range(4): répète quatre fois le bloc décalé, forward(100) puis left(90). Quatre côtés, quatre quarts de tour : le carré entier, en trois lignes au lieu de huit. La machine se fatigue à ta place.",
        c: "Les deux lignes sont décalées toutes les deux : elles forment un seul bloc, que for répète en entier à chaque tour. La tortue avance, tourne, avance, tourne… et ferme le carré.",
      },
    },
    gestes: [
      {
        bouton: "Tour après tour",
        figure: enPython({ mode: "tortue", virage: 90 }, { depart: 2, alt: "La boucle dans une console, les valeurs prises par i, et la fenêtre de la tortue. Une glissière règle n, le nombre de tours de range(n)." }),
        texte: "Le curseur règle n dans range(n). À chaque tour, la tortue exécute le bloc décalé : un côté, un quart de tour. range(4) fait quatre tours, et i vaut 0, puis 1, 2, 3 : on part de 0, on s'arrête avant 4. Pour « i de 1 à 10 », on écrit range(1, 11).",
      },
      {
        bouton: "Changer le virage",
        figure: enPython({ mode: "tortue", virage: 90 }, { depart: 3, reglages: [LE_VIRAGE], alt: "La même boucle ; un réglage change le virage : left(90), left(120), left(72) ou left(60)." }),
        texte: "Change le virage : avec left(120), trois tours ferment un triangle ; avec left(60), il en faut six pour l'hexagone. Pour cent marches d'escalier, même idée : range(100), et la tortue fait les cent tours sans une ligne de plus.",
      },
      {
        bouton: "Tant que la pile n'est pas vide",
        figure: feuilleEtEcran(PILE, ["Je lave", "Je lave", "Je lave", "Fini"], "Cinq lignes : pile = 3 ; while pile > 0, et dessous, décalés, print Je lave et pile = pile - 1 ; puis print Fini. L'écran affiche trois fois Je lave, puis Fini."),
        texte: "Parfois, on ne sait pas combien de tours il faudra. while répète son bloc tant que sa condition est vraie : 3 assiettes, puis 2, puis 1. À 0, pile > 0 répond False : la boucle s'arrête, et Python passe à la ligne collée à gauche, Fini.",
      },
    ],
    aRefaire: "Joue la tortue dans une pièce. Quelqu'un lit : for i in range(4), avance de trois pas, tourne d'un quart de tour à gauche. Fais-le à la lettre : reviens-tu à ton point de départ ? Recommencez avec range(3). Puis sortez « tourne » de la boucle : où arrives-tu ?",
    defis: [
      {
        type: "nombre",
        consigne: "Cent marches d'escalier : à chaque tour, la tortue monte d'une marche. Combien de traits trace-t-elle en tout ?",
        figure: feuilleEtTortue(ESCALIER, [escalier(5)], [-4, 34, -4, 34], { x: 25, y: 25, cap: 0 }, "Six lignes : from turtle import *, for i in range(100), et décalés left(90), forward(5), right(90), forward(5). À droite, les cinq premières marches.", { legende: "5 marches sur 100" }),
        attendu: 200,
        reussi: "Oui, 200. Chaque tour trace deux traits, un pour monter, un pour avancer, et la boucle fait 100 tours : 2 × 100 = 200. Six lignes écrites, et la boucle exécute quatre cents instructions.",
        rate: "Compte les forward du bloc décalé : chacun trace un trait. Puis multiplie par le nombre de tours.",
        indices: {
          "100": "Il y a bien 100 tours, mais chaque tour trace deux traits : il y a deux forward dans le bloc.",
          "400": "400, c'est le nombre d'instructions que la boucle exécute. Mais left et right tournent sans tracer : seuls les forward tracent.",
          "2": "Deux traits par tour, oui. Mais range(100) fait cent tours.",
          "6": "Six lignes sont écrites, mais la boucle répète son bloc : compte les traits, pas les lignes.",
        },
      },
      {
        type: "atelier",
        consigne: "Ici, à chaque tour, la tortue tourne avec left(72). Règle le nombre de tours pour qu'elle revienne à son point de départ, et lâche le curseur.",
        figure: enPython({ mode: "tortue", virage: 72 }, { depart: 1, objectif: { corps: "x", mode: "arreter", mesure: { cle: "fermee", min: 1 } }, alt: "La boucle avec left(72), et la fenêtre de la tortue ; la glissière règle le nombre de tours." }),
        reussi: "Oui, 5 tours. Pour revenir au départ, le nez dans le même sens, la tortue doit avoir fait un tour complet, 360°, et 5 × 72 = 360. Elle a tracé un pentagone.",
        rate: "Ajoute des tours un par un : la figure doit se fermer, et la tortue revenir pile sur le point gris.",
      },
      {
        type: "choix",
        consigne: "Le piège. Dans ce programme, left(90) n'est pas décalée. Que trace la tortue ?",
        figure: feuilleSeule(["from turtle import *", "for i in range(4):", "    forward(100)", "left(90)"], "Quatre lignes : from turtle import *, for i in range(4), forward(100) décalée, puis left(90) collée à gauche."),
        reponses: [
          { id: "a", texte: "Un carré : la boucle fait ses quatre tours" },
          { id: "b", texte: "Un trait droit de 400 pas, puis un seul quart de tour" },
          { id: "c", texte: "Rien : Python refuse une ligne mal décalée" },
        ],
        bonne: "b",
        relectures: {
          a: "Seule forward(100) est décalée : c'est tout le bloc répété. La tortue avance quatre fois de 100, tout droit, puis, la boucle finie, tourne une fois. Un trait de 400 pas, pas un carré.",
          b: "Oui. Le décalage dit ce qui est dans la boucle : ici, seulement forward(100). La tortue avance 4 fois de 100, tout droit, puis exécute left(90) une fois. En Python, l'indentation fait partie de la grammaire.",
          c: "Python accepte ce programme : left(90), collée à gauche, vient simplement après la boucle. Elle s'exécute une fois, à la fin. La tortue trace un trait droit de 400 pas, puis tourne.",
        },
      },
    ],
    mots: [
      { mot: "La boucle for", texte: "for i in range(n): répète n fois le bloc décalé, i prenant les valeurs 0, 1, …, n - 1. range(1, 11) donne 1, 2, …, 10." },
      { mot: "La boucle while", texte: "while condition: répète le bloc tant que la condition est vraie. Le bloc doit finir par la rendre fausse, sinon la boucle ne s'arrête jamais." },
      { mot: "L'indentation", texte: "Le décalage vers la droite. En Python, il dit quelles lignes forment le bloc : c'est de la grammaire, pas de la décoration." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python5: {
    accroche: [
      "Cinq lignes dessinent une étoile. Il en faut vingt, de tailles différentes : vas-tu recopier vingt fois les cinq lignes ?",
      "Non : tu leur donnes un nom et un réglage en écrivant def etoile(taille): au-dessus, et tu les décales.",
      "On lance ce programme. Que dessine la tortue ?",
    ],
    figure: feuilleEtTortue(ETOILE, [], UNE_ETOILE, { x: 0, y: 0, cap: 0 }, "Sept lignes : from turtle import *, def etoile(taille):, et dessous, décalées, les cinq lignes de l'étoile, avec forward(taille). À droite, la fenêtre de la tortue, vide.", { largeur: 178 }),
    pari: {
      reponses: [
        { id: "a", texte: "Une étoile : les cinq lignes sont toujours là" },
        { id: "b", texte: "Une erreur : taille n'a reçu aucune valeur" },
        { id: "c", texte: "Rien : la recette est nommée, mais personne ne l'appelle" },
      ],
      bonne: "c",
      relectures: {
        a: "Les cinq lignes sont là, mais def ne fait que les ranger sous un nom, comme une recette notée dans un cahier. Tant que personne n'écrit etoile(…), elles ne sont pas exécutées : la tortue ne bouge pas.",
        b: "taille n'a pas encore de valeur, mais Python ne s'en plaint pas : def range la recette sans l'exécuter. taille recevra sa valeur à l'appel, par exemple etoile(40). Ici, rien n'est appelé : rien n'est dessiné.",
        c: "Gagné. def range la recette sous le nom etoile, sans l'exécuter. Pour que la tortue dessine, il faut l'appeler : etoile(40). Une fonction ne fait rien tant qu'on ne l'appelle pas.",
      },
    },
    gestes: [
      {
        bouton: "Appeler etoile(40)",
        figure: feuilleEtTortue([...ETOILE, "etoile(40)"], [etoile(40)], UNE_ETOILE, { x: 0, y: 0, cap: 0 }, "Le même programme, avec une huitième ligne : etoile(40). À droite, la tortue a tracé une étoile à cinq branches.", { largeur: 178 }),
        texte: "etoile(40) appelle la fonction : taille prend la valeur 40, et les cinq lignes s'exécutent. La tortue trace une étoile à cinq branches, de côté 40. La définition est lue une fois ; c'est l'appel qui la fait travailler.",
      },
      {
        bouton: "Deux tailles, deux appels",
        figure: feuilleEtTortue([...ETOILE, "etoile(40)", "goto(60, 0)", "etoile(20)"], [etoile(40), etoile(20, 60)], DEUX_ETOILES, { x: 60, y: 0, cap: 0 }, "Dix lignes : la définition, puis etoile(40), goto(60, 0) et etoile(20). À droite, deux étoiles, la seconde deux fois plus petite.", { largeur: 178 }),
        texte: "Un deuxième appel, une autre valeur : etoile(20) trace une étoile deux fois plus petite, là où goto(60, 0) a posé la tortue. Vingt étoiles ? Vingt appels d'une ligne : les cinq lignes de la recette ne sont écrites qu'une fois.",
      },
      {
        bouton: "Une fonction qui rend",
        figure: feuilleEtEcran(AIRE, ["12.56", "314.0"], "Quatre lignes : def aire_disque(r):, et dessous return 3.14 * r * r ; puis print(aire_disque(2)) et print(aire_disque(10)). L'écran affiche 12.56, puis 314.0."),
        texte: "Une fonction peut aussi rendre un résultat, avec return : c'est son retour. aire_disque(2) rend 3,14 × 2 × 2, et Python affiche 12.56 : il écrit la virgule avec un point. aire_disque(10) rend 314.0. Une recette, deux appels, deux résultats.",
      },
    ],
    aRefaire: "Invente une fonction pour quelqu'un : applaudir(n), « tape n fois dans tes mains ». Écris sa définition une seule fois sur une feuille, puis appelle-la : applaudir(3), puis applaudir(5). Combien de fois a-t-il tapé en tout ?",
    defis: [
      {
        type: "nombre",
        consigne: "Qu'affiche ce programme ?",
        figure: feuilleSeule(["def prix(n):", "    return 3 * n", "print(prix(2) + prix(5))"], "Trois lignes : def prix(n):, et dessous return 3 * n ; puis print(prix(2) + prix(5))."),
        attendu: 21,
        reussi: "Oui, 21. prix(2) rend 3 × 2 = 6, prix(5) rend 3 × 5 = 15, et 6 + 15 = 21. Chaque appel donne sa valeur à n et rend son propre résultat.",
        rate: "Calcule chaque appel à part : que rend prix(2) ? Et prix(5) ? Puis additionne.",
        indices: {
          "7": "2 + 5 = 7 additionne les entrées. Mais chaque appel rend 3 fois son entrée : prix(2) rend 6.",
          "6": "6, c'est ce que rend prix(2). Il reste prix(5) à ajouter.",
          "15": "15, c'est ce que rend prix(5). Il reste prix(2) à ajouter.",
        },
      },
      {
        type: "cocher",
        consigne: "Voici une fonction à deux entrées, a et b. Coche les appels qui rendent 12.",
        figure: feuilleSeule(["def aire_rect(a, b):", "    return a * b"], "Deux lignes : def aire_rect(a, b):, et dessous return a * b."),
        elements: [
          { id: "a", texte: "aire_rect(3, 4)" },
          { id: "b", texte: "aire_rect(12)" },
          { id: "c", texte: "aire_rect(2, 6)" },
          { id: "d", texte: "aire_rect(7, 5)" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. aire_rect(3, 4) rend 3 × 4 = 12, aire_rect(2, 6) aussi ; aire_rect(7, 5) rend 35. Et aire_rect(12) ne donne qu'une entrée : Python refuse, il en faut deux, a et b.",
        rate: "Donne à a la première valeur, à b la seconde, et calcule a × b. Une fonction à deux entrées veut deux valeurs.",
      },
      {
        type: "choix",
        consigne: "Le piège. Ici, l'appel est écrit avant la définition. Qu'affiche Python ?",
        figure: feuilleSeule(["print(aire_disque(2))", "def aire_disque(r):", "    return 3.14 * r * r"], "Trois lignes : print(aire_disque(2)) en premier, puis def aire_disque(r):, et dessous return 3.14 * r * r."),
        reponses: [
          { id: "a", texte: "Une erreur : à la ligne 1, aire_disque n'existe pas encore" },
          { id: "b", texte: "12.56 : la fonction est dans le programme" },
          { id: "c", texte: "Rien : Python attend que la fonction soit définie" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Python exécute les lignes dans l'ordre : à la ligne 1, aire_disque n'est pas encore définie. Il s'arrête net, avec NameError: name 'aire_disque' is not defined. On définit d'abord, on appelle ensuite.",
          b: "La fonction est bien écrite, mais trop tard : Python exécute les lignes dans l'ordre, et à la ligne 1 il ne la connaît pas encore. Il s'arrête avec NameError : le nom aire_disque n'est pas défini.",
          c: "Python n'attend pas : il exécute la ligne 1 tout de suite, sans connaître encore aire_disque. Il s'arrête avec NameError : le nom n'est pas défini. La définition doit venir avant l'appel.",
        },
      },
    ],
    mots: [
      { mot: "Une fonction", texte: "Un bloc d'instructions qui porte un nom et des entrées, ses paramètres : def etoile(taille):, puis les lignes décalées. On l'écrit une fois." },
      { mot: "L'appel", texte: "Le nom de la fonction, avec des valeurs entre parenthèses : etoile(40). Sans appel, la fonction ne fait rien ; on l'appelle autant de fois qu'on veut." },
      { mot: "Le retour", texte: "Ce que la fonction rend, avec return : aire_disque(2) rend 12.56, qu'on peut afficher, additionner, ou ranger dans une variable." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python6: {
    accroche: [
      "Tu lances ce programme de deux lignes. Python répond par un pavé de texte rouge, en anglais.",
      "Avant de tout effacer, lis-le en partant du bas.",
      "Où est la panne, et pourquoi ?",
    ],
    figure: feuilleEtReponse(VITESSE_MAL_ECRITE, NAME_ERROR, "Deux lignes : vitesse = 20, puis print(vitese + 5). Dessous, la réponse de Python, en rouge : Traceback, line 2, puis NameError: name 'vitese' is not defined."),
    pari: {
      reponses: [
        { id: "a", texte: "Ligne 2 : Python ne connaît pas le nom vitese" },
        { id: "b", texte: "Ligne 1 : 20 n'est pas une vitesse permise" },
        { id: "c", texte: "Partout : il faut tout réécrire" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En bas, Python donne le type d'erreur, NameError, un nom inconnu : name 'vitese' is not defined. Au-dessus, line 2 dit où. vitese a perdu un s : pour Python, ce n'est pas vitesse.",
        b: "La ligne 1 est juste : vitesse = 20 range 20 dans la boîte vitesse. Le message dit line 2, et sa dernière ligne explique : name 'vitese' is not defined, le nom vitese n'existe pas. Il manque un s.",
        c: "Le message montre une seule panne, à un seul endroit : line 2, NameError, le nom vitese est inconnu. Une lettre manque. On la remet, on relance : rien d'autre à réécrire.",
      },
    },
    gestes: [
      {
        bouton: "Lire la dernière ligne",
        figure: feuilleEtReponse(VITESSE_MAL_ECRITE, [...NAME_ERROR.slice(0, 3), [["NameError", "gras"], [": name 'vitese' is not defined.", ""]], NAME_ERROR[4]], "La même réponse ; ses deux dernières lignes sont surlignées : NameError: name 'vitese' is not defined. Did you mean: 'vitesse'?", { surligner: [3, 4] }),
        texte: "On lit de bas en haut. D'abord le type d'erreur, NameError : un nom inconnu. Puis ce que Python n'a pas compris : name 'vitese' is not defined, « le nom vitese n'est pas défini ». Il devine même : Did you mean: 'vitesse'?, « voulais-tu dire vitesse ? »",
      },
      {
        bouton: "Remonter à la ligne",
        figure: feuilleEtReponse(VITESSE_MAL_ECRITE, [NAME_ERROR[0], [['  File "programme.py", ', ""], ["line 2", "gras"], [", in <module>", ""]], ...NAME_ERROR.slice(2)], "La même réponse ; sont surlignées la ligne File programme.py, line 2, et la ligne recopiée, print(vitese + 5). Un repère rouge montre la ligne 2 du programme.", { courante: 1, surligner: [1, 2] }),
        texte: "Juste au-dessus, Python recopie la ligne fautive ; plus haut, File \"programme.py\", line 2 donne son numéro. C'est là qu'il faut aller : à la ligne 2, vitese a une lettre en moins. Les lignes du haut disent où ; celle du bas dit quoi.",
      },
      {
        bouton: "Corriger, relancer",
        figure: feuilleEtReponse(["vitesse = 20", "print(vitesse + 5)"], ["25"], "Le programme corrigé : vitesse = 20, puis print(vitesse + 5). Python répond 25, sans erreur.", { rouge: false }),
        texte: "On corrige une seule chose, le s qui manque, et on relance. Plus de pavé rouge : Python affiche 25. S'il restait une autre erreur plus loin, Python la montrerait à son tour, avec sa ligne et son type.",
      },
    ],
    aRefaire: "Sur un ordinateur ou une calculatrice qui a Python, casse exprès un programme qui marche : enlève une parenthèse, une lettre d'un nom, puis mets un nombre entre guillemets. Chaque fois, lance, lis le message de bas en haut, et devine la panne avant de corriger.",
    defis: [
      {
        type: "nombre",
        consigne: "Premier programme cassé. Lis la réponse de Python : à quelle ligne faut-il corriger ?",
        figure: feuilleEtReponse(["prix = 12", "quantite = 3", "total = prix * quantit", "print(total)"], ["Traceback (most recent call last):", '  File "programme.py", line 3, in <module>', "    total = prix * quantit", "NameError: name 'quantit' is not defined.", "Did you mean: 'quantite'?"], "Quatre lignes : prix = 12, quantite = 3, total = prix * quantit, print(total). Python répond : line 3, NameError: name 'quantit' is not defined."),
        attendu: 3,
        reussi: "Oui, ligne 3 : quantit a perdu son e. Le message dit où, line 3, et devine le bon nom : Did you mean: 'quantite'? On corrige, on relance, et Python affiche 36.",
        rate: "Cherche le mot line dans la réponse : le nombre qui le suit est la ligne à corriger.",
        indices: {
          "4": "La ligne 4 affiche total, mais Python s'est arrêté avant, à la ligne 3. Relis : line 3.",
          "2": "À la ligne 2, quantite est bien écrit. Le nom mal écrit est plus bas : relis la réponse, line 3.",
        },
      },
      {
        type: "choix",
        consigne: "Deuxième programme cassé. Que faut-il corriger ?",
        figure: feuilleEtReponse(['print("Bonjour"'], ['  File "programme.py", line 1', '    print("Bonjour"', "", "SyntaxError: '(' was never closed"], "Une ligne : print, une parenthèse ouverte, Bonjour entre guillemets, et pas de parenthèse fermante. Python répond : line 1, SyntaxError: '(' was never closed.", { chapeau: 1 }),
        reponses: [
          { id: "a", texte: "Enlever les guillemets autour de Bonjour" },
          { id: "b", texte: "Ajouter une parenthèse ) à la fin de la ligne 1" },
          { id: "c", texte: "Écrire Print, avec une majuscule" },
        ],
        bonne: "b",
        relectures: {
          a: "Les guillemets sont justes : ils entourent le texte à afficher. Le message dit '(' was never closed : la parenthèse ouverte après print n'a jamais été fermée. Il faut ajouter ) à la fin.",
          b: "Oui. SyntaxError : la ligne est mal construite. '(' was never closed : « la parenthèse n'a jamais été fermée », et le ^ la montre. On ajoute ) au bout, et Python affiche Bonjour.",
          c: "Python distingue les majuscules : Print n'existe pas, print oui. Et le message parle d'autre chose : '(' was never closed, la parenthèse ouverte n'a jamais été fermée. Il faut ajouter ) à la fin.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Troisième programme : qu'affiche-t-il ?",
        figure: feuilleSeule(['age = "14"', "print(age + 1)"], "Deux lignes : age = 14 entre guillemets, puis print(age + 1)."),
        reponses: [
          { id: "a", texte: "15" },
          { id: "b", texte: "141 : il colle le 1 au bout" },
          { id: "c", texte: "Une erreur : on n'ajoute pas un nombre à un texte" },
        ],
        bonne: "c",
        relectures: {
          a: "Entre guillemets, \"14\" n'est pas un nombre : c'est un texte. Python refuse d'additionner un texte et un nombre : TypeError: can only concatenate str (not \"int\") to str. Pour 15, on écrit age = 14, sans guillemets.",
          b: "Pour coller, il faudrait que 1 soit un texte aussi. Ici, Python refuse de mélanger : TypeError: can only concatenate str (not \"int\") to str, « on ne colle que du texte à du texte ». Avec age = 14, il affiche 15.",
          c: "Oui. \"14\" est un texte, 1 est un nombre : Python refuse de les additionner. TypeError: can only concatenate str (not \"int\") to str. On enlève les guillemets, age = 14, et il affiche 15.",
        },
      },
    ],
    mots: [
      { mot: "Le message d'erreur", texte: "Ce que Python écrit quand il s'arrête. On le lit de bas en haut : le type d'erreur et ce qu'il n'a pas compris, puis la ligne où il s'est arrêté." },
      { mot: "NameError, SyntaxError, TypeError", texte: "Un nom inconnu, souvent mal écrit ; une ligne mal construite, comme une parenthèse oubliée ; un texte additionné à un nombre." },
      { mot: "Corriger, relancer", texte: "On va à la ligne indiquée, on change une seule chose, on relance. Si une autre erreur se cache plus loin, Python la montre à son tour." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python7: {
    accroche: [
      "classe = ['Ana', 'Bilal', 'Chloé', 'Dina', 'Eli'] : cinq prénoms, à la file, dans une seule variable.",
      "Chaque case porte un numéro, son indice.",
      "Que répond Python à classe[2] ?",
    ],
    figure: enPython({ mode: "liste", liste: 1 }, { depart: 0, alt: "Cinq cases numérotées, une par prénom, et une console noire qui tape classe[i]. Une glissière choisit l'indice i." }),
    pari: {
      reponses: [
        { id: "a", texte: "'Bilal', le deuxième prénom" },
        { id: "b", texte: "'Chloé', car les indices partent de 0" },
        { id: "c", texte: "Une erreur : il faut écrire classe(2)" },
      ],
      bonne: "b",
      relectures: {
        a: "En Python, la première case est la case 0 : classe[0] vaut 'Ana', classe[1] vaut 'Bilal', classe[2] vaut 'Chloé'. L'indice compte les cases qui précèdent.",
        b: "Oui. Les indices partent de 0 : 'Ana' en 0, 'Bilal' en 1, 'Chloé' en 2. L'indice d'un élément compte ceux qui sont avant lui : le troisième a l'indice 2.",
        c: "Les crochets sont la bonne écriture : classe[2]. Les parenthèses servent aux fonctions, comme len(classe). Et classe[2] vaut 'Chloé', car on compte à partir de 0.",
      },
    },
    gestes: [
      {
        bouton: "Les indices",
        figure: enPython({ mode: "liste", liste: 1 }, { depart: 2, alt: "Les cinq cases de la liste ; la case 2, 'Chloé', est désignée." }),
        texte: "Fais glisser i de 0 à 4 : classe[i] donne chaque prénom à son tour. Le premier est en 0, le dernier en 4. Cinq prénoms, cinq indices, de 0 à len(classe) - 1.",
      },
      {
        bouton: "Trop loin",
        figure: enPython({ mode: "liste", liste: 1 }, { depart: 5, reglages: [LA_LISTE], alt: "La case fantôme d'indice 5, après le dernier prénom ; un réglage ajoute 'Farid' au bout de la liste." }),
        texte: "classe[5] n'existe pas : Python répond IndexError, l'indice sort de la liste. Ajoute un prénom avec classe.append('Farid') : il se range au bout, à l'indice 5, et len(classe) passe à 6.",
      },
      {
        bouton: "Passer sur chacun",
        figure: enPython({ mode: "boucle", liste: 1 }, { depart: 2, alt: "La boucle for prenom in classe ; la console écrit les prénoms déjà visités." }),
        texte: "for prenom in classe: fait un tour par prénom, dans l'ordre, sans en oublier ni en répéter. À chaque tour, prenom prend la valeur suivante. Le curseur compte les tours : au cinquième, la boucle s'arrête toute seule.",
      },
    ],
    aRefaire: "Écris sur une feuille la liste de cinq objets de ta chambre, entre crochets, et numérote les cases à partir de 0. Demande à quelqu'un : « Que vaut la case 3 ? » Puis ajoute un objet au bout : quel est son numéro ?",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve l'indice de 'Dina', et lâche le curseur dessus.",
        figure: enPython({ mode: "liste", liste: 1 }, { depart: 0, objectif: { corps: "x", mode: "arreter", mesure: { cle: "x", min: 3, max: 3 } }, alt: "Les cinq cases de la liste et la console ; la glissière choisit l'indice." }),
        reussi: "Oui : classe[3] vaut 'Dina'. Le quatrième prénom a l'indice 3 : trois prénoms le précèdent.",
        rate: "Compte les prénoms qui sont avant 'Dina' : c'est son indice.",
      },
      {
        type: "nombre",
        consigne: "notes = [12, 15, 9, 18, 11, 14]. Quel est le dernier indice de cette liste ?",
        attendu: 5,
        reussi: "Oui : six notes, indices de 0 à 5. Le dernier indice vaut len(notes) - 1 = 5, et notes[5] vaut 14.",
        rate: "Compte les notes, puis souviens-toi que la première est à l'indice 0.",
        indices: {
          "6": "Six notes, mais la première est notes[0] : la dernière est notes[5]. notes[6] donnerait IndexError.",
          "14": "14 est la valeur de la dernière case. Son indice, son numéro, vaut 5 : len(notes) - 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour écrire le dernier prénom, Léo tape print(classe[len(classe)]). Que se passe-t-il ?",
        reponses: [
          { id: "a", texte: "Python écrit 'Eli', le dernier prénom" },
          { id: "b", texte: "IndexError : len(classe) vaut 5, le dernier indice est 4" },
          { id: "c", texte: "Python écrit 5, le nombre de prénoms" },
        ],
        bonne: "b",
        relectures: {
          a: "len(classe) vaut 5, mais les indices vont de 0 à 4 : classe[5] n'existe pas. Python répond IndexError. Le dernier prénom, c'est classe[len(classe) - 1], soit classe[4].",
          b: "Oui. C'est l'erreur « off by one » : on se trompe d'un. Cinq prénoms occupent les indices 0 à 4. Le dernier s'écrit classe[len(classe) - 1].",
          c: "len(classe) vaut bien 5, mais classe[5] demande la case d'indice 5, qui n'existe pas : IndexError. Pour le nombre de prénoms, print(len(classe)) suffit.",
        },
      },
    ],
    mots: [
      { mot: "Une liste", texte: "Plusieurs valeurs à la file dans une seule variable, entre crochets : classe = ['Ana', 'Bilal']. classe.append(x) ajoute x au bout." },
      { mot: "L'indice", texte: "Le numéro d'une case, compté à partir de 0 : classe[0] est le premier élément, classe[len(classe) - 1] le dernier." },
      { mot: "Parcourir une liste", texte: "for x in liste: répète les instructions une fois par élément, dans l'ordre, x prenant chaque valeur à son tour." },
    ],
  },

  // -------------------------------------------------------------------------------------
  python12: {
    accroche: [
      "from random import randint donne un dé à Python : randint(1, 6) tire un entier de 1 à 6.",
      "Une boucle le lance mille fois, une liste compte chaque face.",
      "Lancé trois fois, le programme trouvera-t-il chaque fois le même nombre de six ?",
    ],
    figure: enPython({ mode: "de", execution: 1 }, { depart: 1000, alt: "Le programme dans une console noire, et six barres : combien de fois chaque face est sortie. Une glissière choisit le nombre de lancers, de 10 à 10 000." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : un programme fait toujours la même chose" },
        { id: "b", texte: "Non : les comptes changent, autour de 1 000 ÷ 6 ≈ 167" },
        { id: "c", texte: "Non, et ils peuvent tomber n'importe où, de 0 à 1 000" },
      ],
      bonne: "b",
      relectures: {
        a: "Le programme fait la même chose, mais randint tire au hasard : les dés changent à chaque exécution. Ici, trois exécutions donnent 179, 169 et 164 six. Tous autour de 1 000 ÷ 6 ≈ 167.",
        b: "Oui. Trois exécutions : 179, 169 et 164 six. Le compte fluctue, mais autour de 1 000 ÷ 6 ≈ 167. C'est la fluctuation d'échantillonnage, que la machine refait en un instant.",
        c: "En principe, oui ; en pratique, jamais. Sur mille lancers, le nombre de six reste presque toujours entre 135 et 200. Les trois exécutions donnent 179, 169 et 164.",
      },
    },
    gestes: [
      {
        bouton: "Lire le programme",
        figure: enPython({ mode: "de", execution: 1 }, { depart: 10, alt: "Le programme pour 10 lancers, et six barres bien inégales." }),
        texte: "compte est une liste de six cases, toutes à 0. À chaque tour, face reçoit un entier de 1 à 6, et compte[face - 1] augmente de 1 : la face 1 va dans la case 0, la face 6 dans la case 5. Avec 10 lancers, les barres sont bien inégales.",
      },
      {
        bouton: "Plus de lancers",
        figure: enPython({ mode: "de", execution: 1 }, { depart: 100, alt: "Les six barres pour 100 lancers, et le pointillé de la valeur attendue, n ÷ 6." }),
        texte: "Fais grandir n : les barres s'égalisent autour du pointillé, n ÷ 6. Avec 100 lancers, une face s'écarte encore de plus de 6 points de 1/6 ; avec 10 000, de moins d'un point. Plus on lance, plus les fréquences se stabilisent.",
      },
      {
        bouton: "Relancer",
        figure: enPython({ mode: "de", execution: 1 }, { depart: 1000, reglages: [L_EXECUTION], alt: "Les six barres pour 1 000 lancers, avec un réglage qui relance le programme : 1re, 2e ou 3e exécution." }),
        texte: "Change d'exécution : les dés sont relancés. Sur 1 000 lancers, 179 six, puis 169, puis 164. Le nombre change à chaque fois ; la valeur autour de laquelle il tourne ne change pas : 1 000 ÷ 6 ≈ 167.",
      },
    ],
    aRefaire: "Sur un ordinateur ou une calculatrice qui a Python, tape le programme : from random import randint, puis une boucle de mille randint(1, 6) qui compte les six. Lance-le dix fois et note les comptes. Tournent-ils autour de 167 ?",
    defis: [
      {
        type: "atelier",
        consigne: "Lance assez de dés pour que les six fréquences soient toutes à moins d'un point de 1/6.",
        figure: enPython({ mode: "de", execution: 1 }, { depart: 100, objectif: { corps: "x", mode: "arreter", mesure: { cle: "ecart", max: 1 } }, alt: "Le programme et ses six barres ; la glissière choisit le nombre de lancers." }),
        reussi: "Oui : à 5 000 lancers, chaque face est à moins d'un point de 16,7 %. À 1 000, l'écart dépassait encore 2 points. La fréquence se stabilise, lentement.",
        rate: "Fais grandir n et lis la dernière ligne du compteur : l'écart doit passer sous 1 point.",
      },
      {
        type: "nombre",
        consigne: "Le programme lance 6 000 dés. Autour de combien de six les résultats tournent-ils ?",
        attendu: 1000,
        reussi: "Oui : 6 000 ÷ 6 = 1 000. Chaque exécution donne un nombre un peu différent, à quelques dizaines près, mais toujours autour de 1 000.",
        rate: "Chaque face sort une fois sur six, en moyenne : divise le nombre de lancers par 6.",
        indices: {
          "6": "6 est le nombre de faces. Sur 6 000 lancers, chaque face sort en moyenne 6 000 ÷ 6 = 1 000 fois.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une exécution donne 0 six sur 10 lancers. Le dé de Python est-il cassé ?",
        figure: enPython({ mode: "de", execution: 1 }, { depart: 10, alt: "Les six barres pour 10 lancers : aucun six." }),
        reponses: [
          { id: "a", texte: "Oui : en 10 lancers, il aurait dû sortir au moins une fois" },
          { id: "b", texte: "Non : aucun six en 10 lancers arrive une fois sur six environ" },
          { id: "c", texte: "Oui : il faudrait exactement 10 ÷ 6 six" },
        ],
        bonne: "b",
        relectures: {
          a: "Rien n'oblige le six à sortir. La probabilité de n'en avoir aucun en 10 lancers vaut (5/6)¹⁰ ≈ 0,16 : environ une fois sur six. Sur dix lancers, la fluctuation est énorme ; sur 10 000, elle se tasse.",
          b: "Oui. (5/6)¹⁰ ≈ 0,16 : une exécution sur six environ ne donne aucun six. Avec si peu de lancers, la fréquence fluctue beaucoup. Fais grandir n : les six reviennent vers 1/6.",
          c: "10 ÷ 6 ≈ 1,7 n'est même pas un entier : aucun compte ne peut tomber pile dessus. Le compte fluctue, et zéro six arrive environ une fois sur six : (5/6)¹⁰ ≈ 0,16.",
        },
      },
    ],
    mots: [
      { mot: "Le module random", texte: "from random import randint donne la fonction randint(a, b), qui tire au hasard un entier entre a et b, compris." },
      { mot: "Simuler", texte: "Remplacer une expérience par un programme qui la refait des milliers de fois : mille lancers en une boucle." },
      { mot: "La stabilisation", texte: "Plus on lance, plus la fréquence de chaque face s'approche de 1/6. Les comptes, eux, continuent de fluctuer." },
    ],
  },
};
