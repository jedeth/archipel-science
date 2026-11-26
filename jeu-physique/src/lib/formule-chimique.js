/*
  LIRE ET ÉCRIRE UNE FORMULE CHIMIQUE (zone Chimiodex, étape 2)
  =============================================================
  ZONE-CHIMIODEX.md, section 8, étape 2 : « la saisie de formule et son analyseur ».
  Ce fichier est l'ANALYSEUR : de la logique pure, sans écran. Il sait trois choses.

    1. LIRE ce que le joueur a écrit.     "2 H2 + O2"  →  deux termes, leurs atomes comptés.
    2. COMPARER deux comptes d'atomes.    C'est la règle de Lavoisier : rien ne se perd.
    3. ÉCRIRE au fil des touches.         Une tuile « 2 » posée en début de terme est un
                                          coefficient ; posée après un symbole, c'est un indice.

  LE TEXTE D'UNE FORMULE, tel que ce fichier l'écrit et le relit :
      CH4 + 2 O2 -> CO2 + 2 H2O
    - un COEFFICIENT est un nombre placé devant la molécule, suivi d'une espace : « 2 O2 » ;
    - un INDICE est un nombre collé derrière un symbole : le 2 de « O2 » ;
    - les molécules sont séparées par « + », les deux côtés par la flèche « -> ».
  L'écran, lui, montre O₂ et → (composants/FormuleChimique.svelte) : ce texte simple est ce
  qu'on garde en mémoire et ce qu'on compare.

  CE QUE L'ANALYSEUR NE SAIT PAS ENCORE LIRE : les parenthèses, « Ca(OH)2 », et les charges,
  « H3O+ ». Aucune des 49 cartes C, H, O, N n'en a besoin.

  UNE ERREUR N'EST JAMAIS UNE PANNE. Chaque fonction de lecture rend soit le résultat, soit
  { erreur: "une phrase pour le joueur" }. Rien ne « plante » sur une saisie maladroite.
*/

// Les éléments de la zone, dans l'ordre où on les écrit d'habitude : le carbone d'abord,
// l'hydrogène ensuite, puis les autres par ordre alphabétique (la convention de Hill).
export const SYMBOLES = ["C", "H", "N", "O"];

// Le mot que le joueur écrit quand il pense qu'aucune molécule ne tient.
export const AUCUNE = "aucune";

// Les petits chiffres « en bas » qu'on peut coller depuis un autre texte : ₂ vaut 2.
const INDICES_EN_BAS = "₀₁₂₃₄₅₆₇₈₉";

// Remet un texte au propre avant de le lire : les ₂ redeviennent des 2, la flèche → ou =
// devient « -> », les espaces en trop disparaissent.
export function nettoyer(texte) {
  return String(texte ?? "")
    .replace(/[₀-₉]/g, (c) => String(INDICES_EN_BAS.indexOf(c)))
    .replace(/→|⟶|=>|=/g, "->")
    .replace(/\s+/g, " ")
    .trim();
}

// Le joueur a-t-il répondu « aucune » ?
export function estAucune(texte) {
  return nettoyer(texte).toLowerCase() === AUCUNE;
}

/*
  LIRE UNE MOLÉCULE : "CH3OH" → { formule: "CH3OH", atomes: { C: 1, H: 4, O: 1 } }
  Un même élément peut revenir deux fois (les H du méthanol) : on additionne.
*/
export function lireFormule(texte, symboles = SYMBOLES) {
  const t = nettoyer(texte).replace(/ /g, "");
  if (t === "") { return { erreur: "Il n'y a rien à lire." }; }
  const atomes = {};
  let position = 0;
  while (position < t.length) {
    // Un symbole : une majuscule, parfois suivie d'une minuscule (« Cl », plus tard).
    const lettre = t[position];
    if (!/[A-Za-z]/.test(lettre)) {
      return { erreur: /\d/.test(lettre) && position === 0
        ? "Une formule commence par un symbole, pas par un chiffre."
        : "Je ne sais pas lire « " + t + " »." };
    }
    let symbole = null;
    const deux = t.slice(position, position + 2);
    if (symboles.includes(deux)) { symbole = deux; }
    else if (symboles.includes(lettre)) { symbole = lettre; }
    if (symbole === null) {
      if (symboles.includes(lettre.toUpperCase())) {
        return { erreur: "Un symbole s'écrit en majuscule : " + lettre.toUpperCase() + ", pas " + lettre + "." };
      }
      return { erreur: "« " + lettre + " » n'est pas un élément du jeu (" + symboles.join(", ") + ")." };
    }
    position += symbole.length;
    // L'indice : les chiffres collés derrière le symbole. Pas d'indice, c'est 1.
    let chiffres = "";
    while (position < t.length && /\d/.test(t[position])) { chiffres += t[position]; position += 1; }
    if (chiffres !== "" && chiffres[0] === "0") {
      return { erreur: "Un indice commence à 1 : « " + symbole + chiffres + " » ne veut rien dire." };
    }
    atomes[symbole] = (atomes[symbole] ?? 0) + (chiffres === "" ? 1 : parseInt(chiffres, 10));
  }
  return { formule: t, atomes };
}

/*
  LIRE UN TERME : "2 H2O" → { coef: 2, formule: "H2O", atomes: { H: 2, O: 1 } }
  Le coefficient est le nombre de molécules ; sans coefficient, il y en a une.
*/
export function lireTerme(texte, symboles = SYMBOLES) {
  const t = nettoyer(texte);
  const m = t.match(/^(\d+)?\s*(.*)$/);
  const chiffres = m[1] ?? "";
  if (m[2] === "") {
    return { erreur: chiffres === "" ? "Il manque une molécule." : "Il manque la molécule après le coefficient " + chiffres + "." };
  }
  if (chiffres !== "" && chiffres[0] === "0") { return { erreur: "Un coefficient commence à 1." }; }
  const lue = lireFormule(m[2], symboles);
  if (lue.erreur) { return lue; }
  return { coef: chiffres === "" ? 1 : parseInt(chiffres, 10), formule: lue.formule, atomes: lue.atomes };
}

/*
  LIRE UN CÔTÉ D'ÉQUATION : "CO2 + 2 H2O" → { termes: [ {coef 1, CO2}, {coef 2, H2O} ] }
*/
export function lireCote(texte, symboles = SYMBOLES) {
  const t = nettoyer(texte);
  if (t === "") { return { erreur: "Il n'y a rien à lire." }; }
  if (t.includes("->")) { return { erreur: "Pas de flèche ici : un seul côté de l'équation." }; }
  const termes = [];
  for (const morceau of t.split("+")) {
    if (morceau.trim() === "") { return { erreur: "Il manque une molécule à côté d'un +." }; }
    const terme = lireTerme(morceau, symboles);
    if (terme.erreur) { return terme; }
    termes.push(terme);
  }
  return { termes };
}

/*
  LIRE UNE ÉQUATION ENTIÈRE : "2 H2 + O2 -> 2 H2O" → { reactifs: [...], produits: [...] }
*/
export function lireEquation(texte, symboles = SYMBOLES) {
  const cotes = nettoyer(texte).split("->");
  if (cotes.length === 1) { return { erreur: "Il manque la flèche entre l'avant et l'après." }; }
  if (cotes.length > 2) { return { erreur: "Une seule flèche par équation." }; }
  if (cotes[0].trim() === "") { return { erreur: "Il n'y a rien avant la flèche." }; }
  if (cotes[1].trim() === "") { return { erreur: "Il n'y a rien après la flèche." }; }
  const avant = lireCote(cotes[0], symboles);
  if (avant.erreur) { return avant; }
  const apres = lireCote(cotes[1], symboles);
  if (apres.erreur) { return apres; }
  return { reactifs: avant.termes, produits: apres.termes };
}

/*
  COMPTER : le total de chaque élément dans une liste de termes.
  2 H2O → { H: 4, O: 2 } : le coefficient multiplie tous les indices.
*/
export function compterAtomes(termes) {
  const total = {};
  for (const terme of termes) {
    for (const [element, nombre] of Object.entries(terme.atomes)) {
      total[element] = (total[element] ?? 0) + terme.coef * nombre;
    }
  }
  return total;
}

// Range des symboles dans l'ordre d'écriture : C, H, puis l'alphabet.
function dansLOrdre(symboles) {
  const rang = (s) => (s === "C" ? "0" : s === "H" ? "1" : "2" + s);
  return [...symboles].sort((a, b) => (rang(a) < rang(b) ? -1 : rang(a) > rang(b) ? 1 : 0));
}

/*
  LA CLÉ D'UN COMPTE D'ATOMES : { H: 4, C: 1, O: 1 } → "C1H4O1"
  Deux écritures de la même molécule (CH3OH et CH4O) ont la même clé : c'est ce qui permet
  de les reconnaître. Un élément compté zéro fois ne figure pas dans la clé.
*/
export function cleDesAtomes(atomes) {
  return dansLOrdre(Object.keys(atomes).filter((s) => atomes[s] > 0)).map((s) => s + atomes[s]).join("");
}

export function memesAtomes(a, b) {
  return cleDesAtomes(a) === cleDesAtomes(b);
}

/*
  LE TABLEAU DE LAVOISIER : élément par élément, combien avant, combien après.
  Rend une ligne par élément présent d'un côté ou de l'autre :
    [ { element: "H", avant: 4, apres: 2, egal: false }, … ]
*/
export function comparerLesComptes(avant, apres) {
  const elements = dansLOrdre([...new Set([...Object.keys(avant), ...Object.keys(apres)])]);
  return elements
    .map((element) => ({ element, avant: avant[element] ?? 0, apres: apres[element] ?? 0 }))
    .filter((ligne) => ligne.avant > 0 || ligne.apres > 0)
    .map((ligne) => ({ ...ligne, egal: ligne.avant === ligne.apres }));
}

/*
  LES MÊMES TERMES ? Les mêmes molécules, avec les mêmes coefficients, dans n'importe quel
  ordre : « CO2 + 2 H2O » et « 2 H2O + CO2 » sont la même réponse. Si le joueur écrit deux
  fois la même molécule (« H2O + H2O »), on les additionne avant de comparer.
*/
export function memesTermes(a, b) {
  const resume = (termes) => {
    const parCle = {};
    for (const t of termes) { const cle = cleDesAtomes(t.atomes); parCle[cle] = (parCle[cle] ?? 0) + t.coef; }
    return Object.keys(parCle).sort().map((cle) => parCle[cle] + ":" + cle).join("|");
  };
  return resume(a) === resume(b);
}

// ÉCRIRE des termes dans le texte convenu : [ {1, CO2}, {2, H2O} ] → "CO2 + 2 H2O".
export function ecrireCote(termes) {
  return termes.map((t) => (t.coef === 1 ? "" : t.coef + " ") + t.formule).join(" + ");
}

/*
  DÉCOUPER UN TEXTE POUR L'AFFICHER
  ---------------------------------
  "2 H2 + O" → coefficient « 2 », symbole « H », indice « 2 », plus, symbole « O ».
  Sert à l'écran pour mettre les indices en bas. Contrairement aux fonctions de lecture,
  celle-ci accepte un texte INACHEVÉ ou faux : elle est appelée à chaque touche, pendant
  que le joueur écrit. Ce qu'elle ne reconnaît pas est rendu tel quel, sorte « autre ».
*/
export function decouper(texte, symboles = SYMBOLES) {
  const t = nettoyer(texte);
  const morceaux = [];
  let position = 0;
  let debutDeTerme = true;       // vrai tant qu'on n'a pas encore lu de symbole dans ce terme
  while (position < t.length) {
    const reste = t.slice(position);
    if (reste[0] === " ") { position += 1; continue; }
    if (reste.startsWith("->")) { morceaux.push({ sorte: "fleche", texte: "→" }); position += 2; debutDeTerme = true; continue; }
    if (reste[0] === "+") { morceaux.push({ sorte: "plus", texte: "+" }); position += 1; debutDeTerme = true; continue; }
    const chiffres = reste.match(/^\d+/);
    if (chiffres) {
      morceaux.push({ sorte: debutDeTerme ? "coefficient" : "indice", texte: chiffres[0] });
      position += chiffres[0].length;
      continue;
    }
    const deux = reste.slice(0, 2);
    const symbole = symboles.includes(deux) ? deux : symboles.includes(reste[0]) ? reste[0] : null;
    if (symbole !== null) {
      morceaux.push({ sorte: "symbole", texte: symbole });
      position += symbole.length;
      debutDeTerme = false;
      continue;
    }
    // Le reste (une lettre inconnue, le mot « aucune ») : on avale les caractères voisins.
    const autre = reste.match(/^[^\s+\d]+/) ?? [reste[0]];
    morceaux.push({ sorte: "autre", texte: autre[0] });
    position += autre[0].length;
    debutDeTerme = false;
  }
  return morceaux;
}

/*
  ÉCRIRE AU FIL DES TOUCHES
  -------------------------
  appuyer(texte, touche) rend le nouveau texte après une touche : une tuile de l'écran ou
  une touche du clavier. Les règles, celles de la maquette validée le 25 novembre 2026 :
    - un symbole s'ajoute au bout ; une minuscule devient la majuscule (h → H) ;
    - un chiffre en DÉBUT de terme est un coefficient, suivi d'une espace : « 2 » puis « H » ;
    - un chiffre APRÈS un symbole est un indice, collé : « H » puis « 2 » ;
    - on ne commence ni un coefficient ni un indice par zéro ;
    - « + » et la flèche ne se posent qu'après une molécule, jamais deux fois de suite ;
    - « aucune » remplace tout ; écrire autre chose ensuite efface « aucune ».
  Une touche qui n'a pas de sens à cet endroit ne fait rien : le texte revient inchangé.
*/
export function appuyer(texte, touche, symboles = SYMBOLES) {
  if (touche === AUCUNE) { return AUCUNE; }
  let t = texte === AUCUNE ? "" : texte;
  // Où en est-on ? Au début d'un terme, dans un coefficient, ou dans une molécule.
  const debutDeTerme = t === "" || t.endsWith(" + ") || t.endsWith(" -> ");
  const dansUnCoefficient = /(^|\+ |-> )\d+ $/.test(t);
  const dansUneMolecule = /[A-Za-z0-9]$/.test(t);

  if (/^[A-Za-z]$/.test(touche)) {
    const symbole = symboles.includes(touche) ? touche : touche.toUpperCase();
    return symboles.includes(symbole) ? t + symbole : t;
  }
  if (/^\d$/.test(touche)) {
    if (debutDeTerme) { return touche === "0" ? t : t + touche + " "; }
    if (dansUnCoefficient) { return t.slice(0, -1) + touche + " "; }      // 1 puis 2 : « 12 »
    if (/[A-Za-z]$/.test(t) && touche === "0") { return t; }              // pas d'indice 0
    return t + touche;
  }
  if (touche === "+") { return dansUneMolecule ? t + " + " : t; }
  if (touche === "->" || touche === "→") { return dansUneMolecule && !t.includes("->") ? t + " -> " : t; }
  return t;
}

/*
  EFFACER : la touche ⌫. On retire ce que la dernière touche avait posé : le « + » avec ses
  deux espaces, la flèche entière, le dernier chiffre d'un coefficient, ou un caractère.
*/
export function effacer(texte) {
  if (texte === AUCUNE) { return ""; }
  if (texte.endsWith(" + ")) { return texte.slice(0, -3); }
  if (texte.endsWith(" -> ")) { return texte.slice(0, -4); }
  if (/\d $/.test(texte)) {
    const raccourci = texte.slice(0, -2);                 // sans l'espace ni le dernier chiffre
    return /\d$/.test(raccourci) ? raccourci + " " : raccourci;   // « 12 » → « 1 » ; « 2 » → rien
  }
  return texte.slice(0, -1);
}
