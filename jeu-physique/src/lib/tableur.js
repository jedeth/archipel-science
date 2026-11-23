/*
  LE PETIT TABLEUR : LES CALCULS
  ==============================
  Un tableur, c'est une grille de CASES. Chaque case a un nom fait d'une lettre (sa
  colonne) et d'un nombre (sa ligne) : « B3 » est la case de la colonne B, ligne 3.

  Dans une case, on écrit :
    - soit un NOMBRE, à la française ou non : « 4,75 » ou « 4.75 » ;
    - soit une FORMULE, qui commence par le signe égal : « =(B3-B2)/0,05 ».
      Une formule peut contenir des nombres, des noms de cases, les quatre opérations
      (+ − × ÷, ou + - * /), la puissance (^), des parenthèses, et trois FONCTIONS :
      cos( ), sin( ) et racine( ). L'angle d'un cosinus ou d'un sinus est en radians.
      (Les fonctions ont été ajoutées le 23 novembre 2026 pour les stations A2 et B3,
      où l'on écrit une formule du mouvement à côté de la règle « image suivante ».)

  Une FEUILLE est un simple objet qui range ce qui est ÉCRIT dans les cases :
      { A2: "0", B2: "5", B3: "4,75", C2: "=(B3-B2)/0,05" }
  Ce fichier sait en tirer ce que VALENT les cases : ici, C2 vaut −5.

  Demandé par Jérôme le 23 novembre 2026, après son essai de la station A1 : les calculs
  étaient à faire à côté, sur une calculatrice. Le tableur convient à cette station parce
  que le film est déjà un tableau, et que « recopier une formule vers le bas » est
  exactement la règle « image suivante ».

  Aucun écran ici : seulement des textes et des nombres (voir tableur.test.js).
  L'affichage est dans src/composants/Tableur.svelte.

  POUR LA SÉCURITÉ : une formule n'est jamais donnée à exécuter au navigateur. Elle est
  lue caractère par caractère par le petit lecteur écrit plus bas, qui ne connaît que les
  nombres, les cases et les opérations.
*/

// Ce qu'affiche une case quand son calcul est impossible.
export const ERREURS = {
  formule: "#?",          // la formule n'est pas comprise (parenthèse oubliée, signe en trop…)
  division: "#DIV/0",     // une division par zéro
  vide: "#VIDE",          // la formule cite une case où rien n'est écrit
  cycle: "#CYCLE",        // la formule se cite elle-même, directement ou par d'autres cases
  racine: "#RACINE",      // la racine carrée d'un nombre négatif n'existe pas
};

// Les fonctions que le tableur connaît : leur nom (en majuscules, comme le lecteur les
// voit) et ce qu'elles calculent. Math.cos et Math.sin attendent un angle en radians.
const FONCTIONS = {
  COS: (x) => Math.cos(x),
  SIN: (x) => Math.sin(x),
  RACINE: (x) => {
    if (x < 0) throw ERREURS.racine;
    return Math.sqrt(x);
  },
};

// Fabrique le nom d'une case : nomDeCase("B", 3) rend "B3".
export function nomDeCase(lettre, ligne) {
  return lettre + ligne;
}

// Défait le nom d'une case : lireLeNom("B3") rend { lettre: "B", ligne: 3 }.
// Rend null si le texte n'est pas un nom de case.
export function lireLeNom(nom) {
  // Une expression régulière décrit la forme attendue : une lettre, puis des chiffres.
  const morceaux = /^([A-Z])([0-9]+)$/.exec(nom);
  if (morceaux === null) return null;
  return { lettre: morceaux[1], ligne: Number(morceaux[2]) };
}

// Une case est-elle une formule ? Oui si ce qui y est écrit commence par « = ».
export function estUneFormule(texte) {
  return typeof texte === "string" && texte.trim().startsWith("=");
}

// ---- 1. DÉCOUPER une formule en morceaux ----------------------------------------------
// « (B3-B2)/0,05 » devient la liste :  (  B3  -  B2  )  /  0.05
// Chaque morceau est { sorte: "nombre", valeur: 0.05 }, { sorte: "case", nom: "B3" },
// { sorte: "signe", signe: "/" } ou { sorte: "fonction", nom: "COS" }.
// Rend null si un caractère n'est pas reconnu.
function decouper(texte) {
  // On met tout dans une seule écriture : pas d'espaces, majuscules, signes du clavier.
  const propre = texte
    .replace(/\s/g, "")          // \s : n'importe quel espace ; g : partout dans le texte
    .toUpperCase()
    .replace(/−/g, "-")          // le vrai signe moins devient le trait d'union
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/,/g, ".");         // la virgule française devient un point
  const morceaux = [];
  let i = 0;
  while (i < propre.length) {
    const reste = propre.slice(i);
    // Un nom de fonction : COS, SIN ou RACINE, suivi d'une parenthèse ouvrante.
    // (?=\() veut dire « à condition qu'une parenthèse suive », sans l'avaler.
    let trouve = /^(COS|SIN|RACINE)(?=\()/.exec(reste);
    if (trouve !== null) {
      morceaux.push({ sorte: "fonction", nom: trouve[0] });
      i = i + trouve[0].length;
      continue;
    }
    // Un nom de case : une lettre suivie de chiffres.
    trouve = /^[A-Z][0-9]+/.exec(reste);
    if (trouve !== null) {
      morceaux.push({ sorte: "case", nom: trouve[0] });
      i = i + trouve[0].length;
      continue;
    }
    // Un nombre : des chiffres, avec ou sans partie décimale.
    trouve = /^[0-9]+(\.[0-9]+)?/.exec(reste);
    if (trouve !== null) {
      morceaux.push({ sorte: "nombre", valeur: Number(trouve[0]) });
      i = i + trouve[0].length;
      continue;
    }
    // Un signe d'opération ou une parenthèse.
    if ("+-*/^()".includes(propre[i])) {
      morceaux.push({ sorte: "signe", signe: propre[i] });
      i = i + 1;
      continue;
    }
    return null;                 // un caractère inconnu : la formule n'est pas comprise
  }
  return morceaux;
}

// ---- 2. CALCULER la liste de morceaux ---------------------------------------------------
// On lit les morceaux de gauche à droite, en respectant les priorités : les parenthèses
// d'abord, puis les puissances, puis × et ÷, enfin + et −. Chaque niveau de priorité a sa
// petite fonction, qui appelle celle du niveau au-dessus.
//
// Une erreur de calcul est signalée par « throw » : le calcul s'arrête net, et celui qui
// l'a lancé (calculerLaCase) récupère l'erreur avec « catch ».
function calculerLesMorceaux(morceaux, valeurDUneCase) {
  let place = 0;                                    // le numéro du morceau qu'on est en train de lire

  // Le morceau courant est-il ce signe ? Si oui, on l'avale et on rend true.
  function avale(signe) {
    const m = morceaux[place];
    if (m !== undefined && m.sorte === "signe" && m.signe === signe) {
      place = place + 1;
      return true;
    }
    return false;
  }

  // Niveau 1 : les additions et les soustractions.
  function somme() {
    let resultat = produit();
    while (true) {
      if (avale("+")) resultat = resultat + produit();
      else if (avale("-")) resultat = resultat - produit();
      else return resultat;
    }
  }

  // Niveau 2 : les multiplications et les divisions.
  function produit() {
    let resultat = signe();
    while (true) {
      if (avale("*")) {
        resultat = resultat * signe();
      } else if (avale("/")) {
        const diviseur = signe();
        if (diviseur === 0) throw ERREURS.division;
        resultat = resultat / diviseur;
      } else {
        return resultat;
      }
    }
  }

  // Niveau 3 : un signe moins (ou plus) placé devant : « -B2 ».
  function signe() {
    if (avale("-")) return -signe();
    if (avale("+")) return signe();
    return puissance();
  }

  // Niveau 4 : la puissance, « h^2 ».
  function puissance() {
    const base = brique();
    if (avale("^")) return Math.pow(base, signe());
    return base;
  }

  // Niveau 5 : les briques. Un nombre, une case, une fonction ou une parenthèse entière.
  function brique() {
    const m = morceaux[place];
    if (m === undefined) throw ERREURS.formule;      // la formule s'arrête trop tôt : « =2+ »
    if (m.sorte === "fonction") {
      // « cos( … ) » : on avale le nom, la parenthèse, ce qu'il y a dedans, la parenthèse.
      place = place + 1;
      if (!avale("(")) throw ERREURS.formule;
      const dedans = somme();
      if (!avale(")")) throw ERREURS.formule;
      return FONCTIONS[m.nom](dedans);
    }
    if (m.sorte === "nombre") {
      place = place + 1;
      return m.valeur;
    }
    if (m.sorte === "case") {
      place = place + 1;
      return valeurDUneCase(m.nom);
    }
    if (avale("(")) {
      const dedans = somme();
      if (!avale(")")) throw ERREURS.formule;        // une parenthèse n'est pas refermée
      return dedans;
    }
    throw ERREURS.formule;                           // un signe là où on attendait un nombre
  }

  const resultat = somme();
  if (place < morceaux.length) throw ERREURS.formule;   // il reste des morceaux : « =2 3 »
  return resultat;
}

// ---- 3. Ce que VAUT une case ---------------------------------------------------------------
// Rend un nombre, ou l'un des textes de ERREURS, ou null si la case est vide.
//   feuille : ce qui est écrit dans les cases ;
//   nom     : la case demandée ;
//   enCours : (usage interne) les cases dont le calcul est commencé, pour repérer un cycle ;
//   memoire : (usage interne) les valeurs déjà trouvées pendant ce calcul.
//
// LA MÉMOIRE EST INDISPENSABLE, pas une politesse. Le 23 novembre 2026, la station A1 a
// gelé le téléphone de Jérôme : sa colonne E portait la règle sous sa forme complète,
// « =2×E3−E2−0,1×E3 » — trois cases citées par ligne. Sans mémoire, chaque case recalcule
// toutes celles qu'elle cite, qui recalculent toutes celles qu'elles citent : le nombre de
// calculs TRIPLE presque à chaque ligne (×2,4 environ), et la ligne 22 en demande à elle
// seule plus de trente millions. Avec la mémoire, chaque case n'est calculée qu'une fois.
export function calculerLaCase(feuille, nom, enCours = [], memoire = {}) {
  // Une case déjà en cours de calcul se cite elle-même : on le dit tout de suite, et on ne
  // le range pas dans la mémoire — ce n'est pas sa valeur, c'est un constat de passage.
  if (enCours.includes(nom)) return ERREURS.cycle;
  if (nom in memoire) return memoire[nom];
  const valeur = valeurDeLaCase(feuille, nom, enCours, memoire);
  memoire[nom] = valeur;
  return valeur;
}

// Le calcul lui-même, sans la mémoire (calculerLaCase s'occupe d'elle).
function valeurDeLaCase(feuille, nom, enCours, memoire) {
  const ecrit = feuille[nom];
  if (ecrit === undefined || ecrit.trim() === "") return null;

  if (!estUneFormule(ecrit)) {
    // Un nombre tout simple. On passe par le même découpage, pour accepter « 4,75 » et « −5 ».
    const morceaux = decouper(ecrit);
    if (morceaux === null) return ERREURS.formule;
    try {
      return calculerLesMorceaux(morceaux, () => { throw ERREURS.formule; });
    } catch (erreur) {
      return typeof erreur === "string" ? erreur : ERREURS.formule;
    }
  }

  // Une formule.
  const morceaux = decouper(ecrit.trim().slice(1));     // slice(1) : on retire le signe égal
  if (morceaux === null) return ERREURS.formule;

  // Comment obtenir la valeur d'une case citée : on la calcule à son tour.
  function valeurDUneCase(autre) {
    const valeur = calculerLaCase(feuille, autre, [...enCours, nom], memoire);
    if (valeur === null) throw ERREURS.vide;
    if (typeof valeur === "string") throw valeur;       // une erreur se transmet telle quelle
    return valeur;
  }

  try {
    const resultat = calculerLesMorceaux(morceaux, valeurDUneCase);
    // Un résultat qui n'est pas un vrai nombre (trop grand, racine impossible) est une erreur.
    return Number.isFinite(resultat) ? resultat : ERREURS.formule;
  } catch (erreur) {
    return typeof erreur === "string" ? erreur : ERREURS.formule;
  }
}

// Ce que valent TOUTES les cases écrites de la feuille : { B2: 5, C2: -5, D2: "#VIDE", … }.
// La mémoire est partagée par toutes les cases : la feuille entière se calcule en un passage.
export function calculerLaFeuille(feuille) {
  const memoire = {};
  const valeurs = {};
  for (const nom of Object.keys(feuille)) {
    valeurs[nom] = calculerLaCase(feuille, nom, [], memoire);
  }
  return valeurs;
}

// ---- 4. RECOPIER une formule vers le bas -----------------------------------------------------
// Quand on recopie « =(B3-B2)/0,05 » une ligne plus bas, elle devient « =(B4-B3)/0,05 » :
// chaque numéro de ligne cité augmente d'autant de lignes qu'on est descendu.
export function decalerLesLignes(texte, lignes) {
  if (!estUneFormule(texte)) return texte;             // un nombre se recopie tel quel
  // La fonction donnée à replace est appelée pour chaque nom de case trouvé.
  return texte.replace(/([A-Za-z])([0-9]+)/g, (tout, lettre, ligne) => lettre + (Number(ligne) + lignes));
}

// Rend une NOUVELLE feuille où le contenu de la case « nom » est recopié dans toutes les
// cases en dessous, jusqu'à la ligne « derniereLigne » comprise. L'ancienne feuille n'est
// pas modifiée.
export function recopierVersLeBas(feuille, nom, derniereLigne) {
  const depart = lireLeNom(nom);
  const ecrit = feuille[nom];
  if (depart === null || ecrit === undefined) return feuille;
  const nouvelle = { ...feuille };
  for (let ligne = depart.ligne + 1; ligne <= derniereLigne; ligne = ligne + 1) {
    nouvelle[nomDeCase(depart.lettre, ligne)] = decalerLesLignes(ecrit, ligne - depart.ligne);
  }
  return nouvelle;
}
