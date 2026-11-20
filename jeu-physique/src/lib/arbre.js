/*
  L'ARBRE D'EXPRESSION
  ====================
  CADRAGE.md, « Architecture du calcul » : « L'arbre d'expression est la source de vérité.
  La formule vit dans l'application sous forme d'arbre. On ne relit jamais du LaTeX pour
  retrouver une formule. L'arbre produit deux écritures : la chaîne Giac, pour calculer ;
  le LaTeX, pour afficher avec KaTeX. »

  QU'EST-CE QU'UN ARBRE ? La formule F = k × x se range ainsi :

          égalité
          /     \
         F     produit
               /     \
              k       x

  Chaque case est un « nœud ». Un nœud est un simple objet JavaScript, d'un de ces types :

    { type: "symbole",  id, nom: "k", latex: "k" }     une lettre
    { type: "nombre",   id, valeur: 1 }                un nombre
    { type: "produit",  id, gauche, droite }           gauche × droite
    { type: "quotient", id, haut, bas }                haut ÷ bas (une fraction)
    { type: "egalite",  id, gauche, droite }           gauche = droite
    { type: "oppose",   id, dedans }                   − dedans (épisode 2 : F = −k x)
    { type: "racine",   id, dedans }                   √dedans (épisode 3b : T = 2π √(m/k))
    { type: "carre",    id, dedans }                   dedans² (épisode 3b)

  Chaque nœud porte un numéro unique, "id". C'est lui qui permet de savoir quel morceau
  de la formule le joueur a touché à l'écran.

  LES GESTES. Un geste algébrique (diviser les deux membres, simplifier…) ne modifie jamais
  un arbre : il en fabrique un NOUVEAU. L'ancien reste intact, ce qui permet d'annuler.

  L'arbre grandit épisode par épisode, sans moteur général (décision du cadrage) :
    - épisode 1 : égalité, produit, quotient, lettres ;
    - épisode 2 : le signe moins (« opposé »), remplacer un morceau par un autre, sortir
      un nombre d'un produit ;
    - épisode 3b : la racine carrée et le carré, le geste « élever les deux membres au
      carré », et la simplification d'un carré de racine. Le nombre 2π y est UNE seule
      lettre, de nom Giac « 2*pi » : le joueur le touche d'un seul doigt.
  Toujours pas d'addition, ni de puissance autre que le carré.

  Logique pure : ni écran, ni Giac. Vérifié par arbre.test.js.
*/

// Le compteur qui donne un numéro différent à chaque nœud créé.
let prochainNumero = 1;

// Donne son numéro à un nœud tout neuf, et le rend.
function numeroter(noeud) {
  noeud.id = prochainNumero;
  prochainNumero = prochainNumero + 1;
  return noeud;
}

// ---- Fabriquer des nœuds ------------------------------------------------------

// Une lettre. "latex" est son écriture pour KaTeX ; par défaut, la lettre elle-même.
export function symbole(nom, latex = nom) {
  return numeroter({ type: "symbole", nom: nom, latex: latex });
}

// Un nombre.
export function nombre(valeur) {
  return numeroter({ type: "nombre", valeur: valeur });
}

// Un produit : gauche × droite.
export function produit(gauche, droite) {
  return numeroter({ type: "produit", gauche: gauche, droite: droite });
}

// Un quotient : haut ÷ bas.
export function quotient(haut, bas) {
  return numeroter({ type: "quotient", haut: haut, bas: bas });
}

// Une égalité : gauche = droite. Les deux côtés s'appellent ses « membres ».
export function egalite(gauche, droite) {
  return numeroter({ type: "egalite", gauche: gauche, droite: droite });
}

// L'opposé : − dedans. C'est le signe moins de F = −k x.
export function oppose(dedans) {
  return numeroter({ type: "oppose", dedans: dedans });
}

// La racine carrée : √ dedans (épisode 3b).
export function racine(dedans) {
  return numeroter({ type: "racine", dedans: dedans });
}

// Le carré : dedans² (épisode 3b).
export function carre(dedans) {
  return numeroter({ type: "carre", dedans: dedans });
}

// ---- Les deux écritures -------------------------------------------------------

// L'écriture pour Giac. On met des parenthèses partout : c'est plus lourd à lire,
// mais on est certain que Giac comprend le calcul dans le bon ordre.
//   F = k × x   devient   "F=(k)*(x)"
export function versGiac(noeud) {
  if (noeud.type === "symbole") { return noeud.nom; }
  if (noeud.type === "nombre") { return String(noeud.valeur); }
  if (noeud.type === "produit") {
    return "(" + versGiac(noeud.gauche) + ")*(" + versGiac(noeud.droite) + ")";
  }
  if (noeud.type === "quotient") {
    return "(" + versGiac(noeud.haut) + ")/(" + versGiac(noeud.bas) + ")";
  }
  if (noeud.type === "oppose") {
    return "-(" + versGiac(noeud.dedans) + ")";
  }
  if (noeud.type === "racine") {
    return "sqrt(" + versGiac(noeud.dedans) + ")";
  }
  if (noeud.type === "carre") {
    return "(" + versGiac(noeud.dedans) + ")^2";
  }
  // Il ne reste que l'égalité.
  return versGiac(noeud.gauche) + "=" + versGiac(noeud.droite);
}

// Met un morceau de formule entre parenthèses s'il le faut, pour qu'un produit se lise
// sans ambiguïté : on écrit k (2 x) et 2 (−k x), et non k 2 x ni 2 −k x.
//   aDroite : true si le morceau est le facteur de droite du produit.
function facteurEnLatex(noeud, options, aDroite) {
  const texte = versLatex(noeud, options);
  const parentheses = noeud.type === "oppose" || (aDroite && noeud.type === "produit");
  return parentheses ? "(" + texte + ")" : texte;
}

// L'écriture pour KaTeX.
//   options.touchable : true pour que chaque lettre porte une étiquette invisible avec son
//                       numéro. KaTeX fabrique alors une balise  data-noeud="3"  autour de
//                       la lettre, et un toucher nous dit quel nœud a été désigné.
//   options.nombresTouchables : (épisode 2) true pour que les nombres et les signes moins
//                       portent eux aussi leur étiquette.
//   options.choisi    : le numéro du nœud à mettre en valeur (celui que le joueur a touché).
export function versLatex(noeud, options = {}) {
  if (noeud.type === "oppose") {
    // Le signe moins porte le numéro du nœud « opposé » : le toucher désigne tout le morceau.
    let signe = "-";
    if (options.touchable && options.nombresTouchables) {
      signe = "\\htmlData{noeud=" + noeud.id + "}{-}";
    }
    let texte = signe + versLatex(noeud.dedans, options);
    if (options.choisi === noeud.id) {
      texte = "\\htmlClass{choisi}{" + texte + "}";
    }
    return texte;
  }
  if (noeud.type === "symbole") {
    let texte = noeud.latex;
    if (options.choisi === noeud.id) {
      // \htmlClass ajoute une classe CSS : c'est elle qui colore la lettre choisie.
      texte = "\\htmlClass{choisi}{" + texte + "}";
    }
    if (options.touchable) {
      texte = "\\htmlData{noeud=" + noeud.id + "}{" + texte + "}";
    }
    return texte;
  }
  if (noeud.type === "nombre") {
    // Écriture française : la virgule à la place du point.
    let texte = String(noeud.valeur).replace(".", "{,}");
    if (options.choisi === noeud.id) {
      texte = "\\htmlClass{choisi}{" + texte + "}";
    }
    if (options.touchable && options.nombresTouchables) {
      texte = "\\htmlData{noeud=" + noeud.id + "}{" + texte + "}";
    }
    return texte;
  }
  if (noeud.type === "produit") {
    // \, est une petite espace : en physique, on écrit k x et non k × x.
    return facteurEnLatex(noeud.gauche, options, false) + " \\, " +
      facteurEnLatex(noeud.droite, options, true);
  }
  if (noeud.type === "racine") {
    // \sqrt dessine le signe racine, qui s'étire au-dessus de tout ce qu'il contient.
    return "\\sqrt{" + versLatex(noeud.dedans, options) + "}";
  }
  if (noeud.type === "carre") {
    // Une lettre seule s'écrit T^2 ; un morceau plus gros est mis entre parenthèses, qui
    // grandissent avec lui (\left( … \right)) : on écrit (T / 2π)² et non T / 2π².
    const dedans = versLatex(noeud.dedans, options);
    const simple = noeud.dedans.type === "symbole" || noeud.dedans.type === "nombre";
    return (simple ? dedans : "\\left(" + dedans + "\\right)") + "^{2}";
  }
  if (noeud.type === "quotient") {
    // \dfrac dessine une fraction en grand.
    return "\\dfrac{" + versLatex(noeud.haut, options) + "}{" + versLatex(noeud.bas, options) + "}";
  }
  return versLatex(noeud.gauche, options) + " = " + versLatex(noeud.droite, options);
}

// ---- Explorer un arbre --------------------------------------------------------

// Rend la liste des « enfants » d'un nœud : les nœuds rangés juste en dessous de lui.
function enfants(noeud) {
  if (noeud.type === "quotient") { return [noeud.haut, noeud.bas]; }
  if (noeud.type === "produit" || noeud.type === "egalite") { return [noeud.gauche, noeud.droite]; }
  if (noeud.type === "oppose" || noeud.type === "racine" || noeud.type === "carre") { return [noeud.dedans]; }
  return [];   // un symbole ou un nombre n'a pas d'enfant
}

// Cherche dans l'arbre le nœud qui porte ce numéro. Rend null s'il n'y est pas.
export function trouver(noeud, id) {
  if (noeud.id === id) { return noeud; }
  for (const enfant of enfants(noeud)) {
    // La fonction s'appelle elle-même pour descendre d'étage en étage.
    const resultat = trouver(enfant, id);
    if (resultat !== null) { return resultat; }
  }
  return null;
}

// Ce morceau d'arbre contient-il la lettre "nom" ?
export function contient(noeud, nom) {
  if (noeud.type === "symbole") { return noeud.nom === nom; }
  return enfants(noeud).some((enfant) => contient(enfant, nom));
}

// Deux morceaux d'arbre décrivent-ils exactement la même écriture ?
// (On compare la forme et les lettres, pas les numéros.)
export function sontIdentiques(a, b) {
  if (a.type !== b.type) { return false; }
  if (a.type === "symbole") { return a.nom === b.nom; }
  if (a.type === "nombre") { return a.valeur === b.valeur; }
  const enfantsA = enfants(a);
  const enfantsB = enfants(b);
  return enfantsA.every((enfant, i) => sontIdentiques(enfant, enfantsB[i]));
}

// Fabrique une copie complète d'un morceau d'arbre, avec de nouveaux numéros.
// Un même nœud ne doit jamais apparaître à deux endroits d'un arbre : quand un geste
// a besoin d'écrire « x » des deux côtés de l'égalité, il en écrit deux copies.
export function copier(noeud) {
  if (noeud.type === "symbole") { return symbole(noeud.nom, noeud.latex); }
  if (noeud.type === "nombre") { return nombre(noeud.valeur); }
  if (noeud.type === "produit") { return produit(copier(noeud.gauche), copier(noeud.droite)); }
  if (noeud.type === "quotient") { return quotient(copier(noeud.haut), copier(noeud.bas)); }
  if (noeud.type === "oppose") { return oppose(copier(noeud.dedans)); }
  if (noeud.type === "racine") { return racine(copier(noeud.dedans)); }
  if (noeud.type === "carre") { return carre(copier(noeud.dedans)); }
  return egalite(copier(noeud.gauche), copier(noeud.droite));
}

// Fabrique une copie de l'arbre où chaque morceau identique à "cible" est remplacé par
// une copie de "remplacement". L'arbre d'origine n'est pas modifié.
//   remplacer(F = −k x,  x,  2 x)      donne   F = −k (2 x)
//   remplacer(2 (−k x),  −k x,  F)     donne   2 F
export function remplacer(noeud, cible, remplacement) {
  if (sontIdentiques(noeud, cible)) { return copier(remplacement); }
  if (noeud.type === "symbole" || noeud.type === "nombre") { return copier(noeud); }
  if (noeud.type === "produit") {
    return produit(remplacer(noeud.gauche, cible, remplacement), remplacer(noeud.droite, cible, remplacement));
  }
  if (noeud.type === "quotient") {
    return quotient(remplacer(noeud.haut, cible, remplacement), remplacer(noeud.bas, cible, remplacement));
  }
  if (noeud.type === "oppose") {
    return oppose(remplacer(noeud.dedans, cible, remplacement));
  }
  if (noeud.type === "racine") {
    return racine(remplacer(noeud.dedans, cible, remplacement));
  }
  if (noeud.type === "carre") {
    return carre(remplacer(noeud.dedans, cible, remplacement));
  }
  return egalite(remplacer(noeud.gauche, cible, remplacement), remplacer(noeud.droite, cible, remplacement));
}

// L'équation donne-t-elle la lettre "nom" toute seule d'un côté, et rien d'elle de l'autre ?
// C'est ce qu'on appelle « avoir isolé » cette lettre.
export function estIsole(equation, nom) {
  const seulAGauche = equation.gauche.type === "symbole" && equation.gauche.nom === nom;
  const seulADroite = equation.droite.type === "symbole" && equation.droite.nom === nom;
  if (seulAGauche) { return !contient(equation.droite, nom); }
  if (seulADroite) { return !contient(equation.gauche, nom); }
  return false;
}

// ---- Les gestes ---------------------------------------------------------------
// Chacun rend un NOUVEL arbre. C'est Giac qui vérifiera ensuite que l'égalité tient toujours
// (voir src/lib/giac.js, fonction "sontEgales").

// Diviser les deux membres par la même chose.  A = B  devient  A/d = B/d.
// Rappel de mathématiques : c'est permis seulement si d n'est pas nul.
export function diviserLesDeuxMembres(equation, diviseur) {
  return egalite(
    quotient(copier(equation.gauche), copier(diviseur)),
    quotient(copier(equation.droite), copier(diviseur))
  );
}

// Multiplier les deux membres par la même chose.  A = B  devient  A × f = B × f.
export function multiplierLesDeuxMembres(equation, facteur) {
  return egalite(
    produit(copier(equation.gauche), copier(facteur)),
    produit(copier(equation.droite), copier(facteur))
  );
}

// Élever les deux membres au carré (épisode 3b).  A = B  devient  A² = B².
// Rappel de mathématiques : le chemin inverse (prendre la racine) n'est sûr que si les
// deux membres sont positifs. C'est le cas d'une durée et d'une racine carrée.
export function eleverLesDeuxMembresAuCarre(equation) {
  return egalite(carre(copier(equation.gauche)), carre(copier(equation.droite)));
}

// Échanger les deux membres.  A = B  devient  B = A.
export function echangerLesMembres(equation) {
  return egalite(copier(equation.droite), copier(equation.gauche));
}

// Simplifier UN membre, quand la même chose y multiplie et y divise à la fois.
// Rend le membre simplifié, ou null s'il n'y a rien à simplifier.
//   (k × x) / x  →  k        (x × k) / x  →  k        x / x  →  1
//   (F / x) × x  →  F        x × (F / x)  →  F
//   (√a)²  →  a                                    (épisode 3b)
export function simplifierMembre(membre) {
  // Le carré d'une racine : ce que la racine avait fait, le carré le défait.
  if (membre.type === "carre" && membre.dedans.type === "racine") {
    return copier(membre.dedans.dedans);
  }
  if (membre.type === "quotient") {
    // x / x
    if (sontIdentiques(membre.haut, membre.bas)) { return nombre(1); }
    // (a × b) / b  ou  (a × b) / a
    if (membre.haut.type === "produit") {
      if (sontIdentiques(membre.haut.droite, membre.bas)) { return copier(membre.haut.gauche); }
      if (sontIdentiques(membre.haut.gauche, membre.bas)) { return copier(membre.haut.droite); }
    }
  }
  if (membre.type === "produit") {
    // (a / b) × b
    if (membre.gauche.type === "quotient" && sontIdentiques(membre.gauche.bas, membre.droite)) {
      return copier(membre.gauche.haut);
    }
    // b × (a / b)
    if (membre.droite.type === "quotient" && sontIdentiques(membre.droite.bas, membre.gauche)) {
      return copier(membre.droite.haut);
    }
  }
  return null;
}

// Sortir un nombre d'un produit précédé d'un signe moins (épisode 2).
//   −(a × (n × b))   devient   n × (−(a × b))          par exemple  −k (2 x)  →  2 (−k x)
// C'est permis parce que, dans un produit, on peut changer l'ordre et le groupement des
// facteurs sans changer le résultat. Rend le nouveau membre, ou null s'il n'a pas cette forme.
export function sortirLeNombre(membre) {
  if (membre.type !== "oppose" || membre.dedans.type !== "produit") { return null; }
  const a = membre.dedans.gauche;
  const reste = membre.dedans.droite;
  if (reste.type !== "produit" || reste.gauche.type !== "nombre") { return null; }
  return produit(copier(reste.gauche), oppose(produit(copier(a), copier(reste.droite))));
}

// Simplifier les deux membres d'une équation, là où c'est possible.
// Rend la nouvelle équation, ou null si aucun des deux membres ne se simplifie.
export function simplifierEquation(equation) {
  const gauche = simplifierMembre(equation.gauche);
  const droite = simplifierMembre(equation.droite);
  if (gauche === null && droite === null) { return null; }
  return egalite(
    gauche === null ? copier(equation.gauche) : gauche,
    droite === null ? copier(equation.droite) : droite
  );
}
