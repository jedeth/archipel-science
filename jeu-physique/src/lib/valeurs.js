/*
  LES VALEURS ET LEUR ORIGINE
  ===========================
  Règle du jeu (CADRAGE.md, « Origine des valeurs ») : toute valeur affichée porte
  une unité et une ORIGINE. Il y a quatre origines possibles (la quatrième, « comptee »,
  depuis la ligne de l'eau, voir ORIGINES) :

    - "lue"      : relevée sur un instrument (une règle, un chronomètre) ;
    - "calculee" : obtenue par une opération à partir d'autres valeurs, ses "parents" ;
    - "admise"   : acceptée sans la mesurer (une valeur gravée par un fabricant, une constante).

  L'origine est attachée à UNE valeur, dans UNE activité, pas à la grandeur :
  une masse peut être lue sur une balance ici, et calculée ailleurs.

  Dans ce fichier, une valeur est un simple objet JavaScript, par exemple :

    {
      id: 3,                          // numéro unique, pour distinguer deux valeurs
      symbole: "\\ell_1",             // son nom mathématique, écrit en LaTeX
      nom: "position du bout du ressort",
      nombre: 16.9,
      unite: "cm",
      decimales: 1,                   // combien de chiffres après la virgule on affiche
      origine: "lue",
      detail: "lue sur la règle…",    // une phrase pour le joueur
      operation: null,                // pour une valeur calculée : l'opération, en LaTeX
      parents: []                     // pour une valeur calculée : les valeurs utilisées
    }

  Ce fichier ne contient que de la logique pure : il ne touche ni à l'écran ni à Giac.
  C'est ce qui permet de le vérifier par des tests (valeurs.test.js).
*/

// Les trois origines, écrites une seule fois pour éviter les fautes de frappe ailleurs.
export const ORIGINES = {
  LUE: "lue",
  CALCULEE: "calculee",
  ADMISE: "admise",
  // (ligne de l'eau, LIGNE-CHIMIE-EAU.md, décision 3) Un nombre d'objets compté un par un,
  // des atomes par exemple : exact, sans incertitude, ce qui le distingue d'une valeur lue.
  COMPTEE: "comptee"
};

// Le mot montré au joueur pour chaque origine.
export const LIBELLES_ORIGINE = {
  lue: "valeur lue",
  calculee: "valeur calculée",
  admise: "valeur admise",
  comptee: "valeur comptée"
};

// Un compteur qui donne un numéro différent à chaque valeur créée.
let prochainId = 1;

// Fabrique l'objet commun aux trois origines. Les trois fonctions publiques
// ci-dessous l'appellent en précisant l'origine.
function creerValeur(origine, description) {
  const valeur = {
    id: prochainId,
    symbole: description.symbole,
    nom: description.nom,
    nombre: description.nombre,
    unite: description.unite,
    // "??" veut dire : « si rien n'a été précisé, prendre la valeur de droite ».
    decimales: description.decimales ?? 0,
    // (épisode 7) true : le nombre s'écrit avec une puissance de 10, 8,65 × 10¹³ ; les
    // décimales comptent alors celles de la mantisse.
    scientifique: description.scientifique ?? false,
    origine: origine,
    detail: description.detail ?? "",
    operation: description.operation ?? null,
    parents: description.parents ?? []
  };
  prochainId = prochainId + 1;
  return valeur;
}

// Une valeur relevée sur un instrument.
export function creerValeurLue(description) {
  return creerValeur(ORIGINES.LUE, description);
}

// Une valeur comptée un par un (des atomes) : exacte.
export function creerValeurComptee(description) {
  return creerValeur(ORIGINES.COMPTEE, description);
}

// Une valeur acceptée sans la mesurer.
export function creerValeurAdmise(description) {
  return creerValeur(ORIGINES.ADMISE, description);
}

// Une valeur obtenue par une opération sur d'autres valeurs.
// On refuse d'en créer une sans parents : une valeur calculée à partir de rien n'a pas de sens.
export function creerValeurCalculee(description) {
  if (!description.parents || description.parents.length === 0) {
    throw new Error("Une valeur calculée doit avoir au moins un parent.");
  }
  return creerValeur(ORIGINES.CALCULEE, description);
}

// Rend la liste de toutes les valeurs dont dépend une valeur : ses parents,
// les parents de ses parents, et ainsi de suite jusqu'aux valeurs lues ou admises.
// C'est la « généalogie » de la valeur. Chaque ancêtre n'apparaît qu'une fois.
export function genealogie(valeur) {
  const ancetres = [];
  const dejaVus = new Set();   // un Set est une liste sans doublons

  // Une fonction qui s'appelle elle-même pour remonter d'étage en étage.
  function remonter(courante) {
    for (const parent of courante.parents) {
      if (!dejaVus.has(parent.id)) {
        dejaVus.add(parent.id);
        ancetres.push(parent);
        remonter(parent);
      }
    }
  }

  remonter(valeur);
  return ancetres;
}

// Écrit un nombre à la française, avec une virgule : 16.9 devient "16,9".
export function formaterNombre(nombre, decimales) {
  return nombre.toFixed(decimales).replace(".", ",");
}

// Découpe un nombre en mantisse et exposant : 8,65e13 donne { mantisse: "8,65", exposant: 13 }.
// toExponential arrondit la mantisse : 9,999e13 avec deux décimales devient 1,00e14.
export function decouperScientifique(nombre, decimales) {
  const [mantisse, exposant] = nombre.toExponential(decimales).split("e");
  return { mantisse: mantisse.replace(".", ","), exposant: Number(exposant) };
}

// Les chiffres en exposant, pour écrire 10¹³ en texte simple.
const EXPOSANTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

// Écrit un nombre en notation scientifique, en texte simple : "8,65 × 10¹³".
export function formaterScientifique(nombre, decimales) {
  const { mantisse, exposant } = decouperScientifique(nombre, decimales);
  if (exposant === 0) { return mantisse; }
  return mantisse + " × 10" + String(exposant).split("").map((c) => EXPOSANTS[c]).join("");
}

// Écrit le nombre d'une valeur, avec ou sans puissance de 10 selon la valeur.
export function nombreEnTexte(valeur) {
  return valeur.scientifique ? formaterScientifique(valeur.nombre, valeur.decimales) : formaterNombre(valeur.nombre, valeur.decimales);
}

// Écrit une valeur en texte simple : "16,9 cm".
export function enTexte(valeur) {
  return nombreEnTexte(valeur) + " " + valeur.unite;
}

// Écrit la partie « nombre et unité » en LaTeX : 16{,}9\,\mathrm{cm}.
//   - {,} est la façon d'écrire une virgule décimale sans espace parasite ;
//   - \, est une petite espace entre le nombre et l'unité ;
//   - \mathrm écrit l'unité en caractères droits, comme le veut l'usage.
export function nombreEnLatex(valeur) {
  let nombre = formaterNombre(valeur.nombre, valeur.decimales).replace(",", "{,}");
  if (valeur.scientifique) {
    const { mantisse, exposant } = decouperScientifique(valeur.nombre, valeur.decimales);
    nombre = mantisse.replace(",", "{,}") + (exposant === 0 ? "" : "\\times 10^{" + exposant + "}");
  }
  // Le signe % ouvre un commentaire en LaTeX : on l'écrit \% (épisode 6a, des pourcentages).
  // Le µ n'est pas dans la police droite de KaTeX : on l'écrit \mu (épisode 7, des micromètres).
  // Le signe ° n'est pas un caractère de formule : on l'écrit ^{\circ}, un petit rond en
  // exposant (épisode V4, des degrés Celsius).
  return nombre + "\\,\\mathrm{" + valeur.unite.replace("%", "\\%").replace("µ", "}\\mu\\mathrm{").replace("°", "}^{\\circ}\\mathrm{") + "}";
}

// Écrit la valeur complète en LaTeX : \ell_1 = 16{,}9\,\mathrm{cm}.
export function enLatex(valeur) {
  return valeur.symbole + " = " + nombreEnLatex(valeur);
}
