/*
  LE CLAVIER MATHÉMATIQUE : DU LATEX À GIAC
  =========================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md).

  POURQUOI. L'élève écrit sa réponse dans un champ MathLive, comme dans son cahier : une vraie
  fraction, une vraie racine. MathLive range ce qu'il voit en LaTeX, la langue des formules :
  « 3\sqrt{2} », « \frac{7}{2} ». Giac, qui corrige, lit une autre écriture : « 3*sqrt(2) »,
  « (7)/(2) ». Ce fichier traduit l'une dans l'autre.

  POUR LA PETITE PARTIE DU LATEX QUE NOS TOUCHES ÉCRIVENT, et rien de plus : des chiffres, la
  virgule, les quatre opérations, les fractions, les racines carrées, les puissances et les
  parenthèses. Tout le reste est refusé, avec une raison que l'écran peut dire à l'élève :
    « case-vide »  une case laissée vide (le petit carré de MathLive, « \placeholder{} »), un
                   champ vide, des accolades ou des parenthèses vides ;
    « lettre »     une lettre, tapée au clavier de l'ordinateur (« x », « 3a ») ;
    « illisible »  tout le reste : π (il viendra avec sa touche), une racine cubique, une
                   opération sans nombre d'un côté, des parenthèses qui ne vont pas ensemble…

  CE QUI SUIT. L'écriture rendue passe ensuite par la garde d'E2 (estUneEcritureDeNombre, dans
  ../olympiade/gabarits.js), puis par Giac : la correction ne change pas.

  Logique pure, sans navigateur. Vérifié par latex-vers-giac.test.js, dont un essai sur les neuf
  exercices de « Ma séance », cent tirages chacun.
*/

/*
  Traduit le LaTeX d'un champ en une écriture pour Giac.
  Reçoit : latex : le texte du champ, tel que MathLive le donne (« \frac72 », « 3\sqrt{2} ») ;
           lettres : les lettres permises (23/12/2026, le calcul littéral de seconde : ["x"] pour une
           réponse qui est une expression, « 3x(2x − 3) ») ; aucune par défaut, comme avant.
  Renvoie : { ecriture } quand la traduction a réussi (« ((7)/(2)) », « 3*sqrt(2) ») ;
            { manque } sinon, où manque vaut « case-vide », « lettre » ou « illisible ».
  L'ordre des refus compte : une case vide d'abord (c'est le message le plus utile : « il te
  reste une case à remplir »), puis une lettre, puis le reste.
*/
export function latexVersGiac(latex, { lettres = [] } = {}) {
  const texte = String(latex ?? "");
  if (texte.trim() === "" || aUneCaseVide(texte)) return { manque: "case-vide" };
  // Les noms de commande (« \frac », « \sqrt ») sont faits de lettres : on les retire avant de
  // chercher une lettre. \p{L} reconnaît toutes les lettres, accentuées comprises (« é »). Les lettres
  // permises (« lettres ») ne comptent pas.
  const sansCommandes = texte.replace(/\\[a-zA-Z]+/g, "");
  if ([...sansCommandes].some((c) => /\p{L}/u.test(c) && !lettres.includes(c))) return { manque: "lettre" };
  try {
    return { ecriture: lireLeLatex(texte, lettres) };
  } catch {
    // La lecture s'est arrêtée sur un morceau qu'elle ne connaît pas, ou mal placé.
    return { manque: "illisible" };
  }
}

/*
  Le LaTeX contient-il une case laissée vide ?
  Reçoit : le texte. Renvoie : vrai ou faux.
  Une case vide s'écrit de trois façons : le petit carré de MathLive (« \placeholder{} »),
  des accolades sans rien dedans (« \frac{}{2} », « \sqrt{} »), des parenthèses sans rien
  dedans (« () », « \left(\right) »). Les petits espaces de LaTeX (« \, ») ne comptent pas.
*/
function aUneCaseVide(texte) {
  if (/\\placeholder(?![a-zA-Z])/.test(texte)) return true;
  if (/\{(?:\s|\\[,;:! ])*\}/.test(texte)) return true;
  return /\((?:\s|\\[,;:! ])*(?:\\m?right)?\)/.test(texte);
}

/*
  Lit tout le LaTeX et rend l'écriture pour Giac.
  Reçoit : le texte, sans case vide ni lettre (vérifié avant).
  Renvoie : l'écriture. Lève une erreur dès qu'un morceau n'est pas sur nos touches ou qu'il est
            mal placé : latexVersGiac la transforme en « illisible ».

  COMMENT. C'est un petit lecteur « de gauche à droite » : il avance dans le texte (la position
  i), reconnaît un morceau (un nombre, une fraction, une racine, une parenthèse, une
  opération), écrit sa traduction, et recommence. Une fraction contient deux morceaux de LaTeX,
  une parenthèse aussi : le lecteur s'appelle alors lui-même sur ce qu'il y a dedans.
*/
function lireLeLatex(texte, lettres = []) {
  let i = 0; // la position de lecture dans le texte

  // Le nom de la commande LaTeX qui commence ici (« frac » pour « \frac72 »), ou null. Un nom de
  // commande est fait de lettres seulement : dans « \frac72 », il s'arrête avant le 7.
  function commandeIci() {
    const m = /^\\([a-zA-Z]+)/.exec(texte.slice(i));
    return m ? m[1] : null;
  }

  // Avance au-delà des espaces et des petits espaces de LaTeX (« \, », « \; », « \ »).
  function sauterLesBlancs() {
    for (;;) {
      if (/\s/.test(texte[i] ?? "")) { i += 1; continue; }
      if (/^\\[,;:! ]/.test(texte.slice(i, i + 2))) { i += 2; continue; }
      return;
    }
  }

  /*
    Lit une suite de morceaux, jusqu'à « fin » :
      null  la fin du texte ;
      "}"   l'accolade qui ferme un groupe ;
      ")"   la parenthèse qui ferme (« ) », ou « \right) » / « \mright) » de MathLive).
    Renvoie : la traduction de la suite. Elle doit finir par une valeur : « 2+ » est refusé.

    LA MULTIPLICATION SOUS-ENTENDUE. En maths, « 3√2 » veut dire 3 × √2. Quand une valeur suit
    une autre valeur, la suite écrit donc « * » entre les deux. Sauf entre deux nombres : « 2 3 »
    est refusé, car on ne sait pas si l'élève voulait 2 × 3 ou 23.
  */
  function lireUneSuite(fin) {
    let sortie = "";
    let apresUneValeur = false;   // le dernier morceau était-il une valeur (pas une opération) ?
    let apresUnNombre = false;    // et était-ce un nombre tout simple ?

    // Écrit une valeur, précédée de « * » si une valeur la précède.
    const valeur = (morceau, estUnNombre = false) => {
      if (apresUneValeur && estUnNombre && apresUnNombre) throw new Error("deux nombres côte à côte");
      if (apresUneValeur) sortie += "*";
      sortie += morceau;
      apresUneValeur = true;
      apresUnNombre = estUnNombre;
    };
    // Écrit une opération qui demande un nombre à sa gauche (× et ÷).
    const operationEntreDeux = (signe) => {
      if (!apresUneValeur) throw new Error(`« ${signe} » sans nombre à sa gauche`);
      sortie += signe;
      apresUneValeur = false;
      apresUnNombre = false;
    };

    for (;;) {
      sauterLesBlancs();
      const signe = texte[i];
      const commande = commandeIci();

      // Est-on arrivé à la fin de la suite ?
      const finDuTexte = i >= texte.length;
      const finDuGroupe = fin === "}" && signe === "}";
      const finDeLaParenthese = fin === ")" && (signe === ")" || commande === "right" || commande === "mright");
      if (finDuTexte || finDuGroupe || finDeLaParenthese) {
        // Le texte s'arrête alors qu'un groupe ou une parenthèse est encore ouvert : refusé.
        if (finDuTexte && fin !== null) throw new Error("une accolade ou une parenthèse n'est pas fermée");
        // Une suite vide, ou qui finit par une opération (« 2+ ») : refusée.
        if (!apresUneValeur) throw new Error("il manque un nombre");
        return sortie;
      }

      const reste = texte.slice(i);
      const nombre = /^[0-9]+(?:(?:\{,\}|,|\.)[0-9]+)?/.exec(reste);
      if (nombre) {
        // Un nombre, avec sa virgule éventuelle : MathLive l'écrit « 1{,}5 », Giac lit « 1.5 ».
        i += nombre[0].length;
        valeur(nombre[0].replace(/\{,\}|,/, "."), true);
      } else if (commande === "frac" || commande === "dfrac" || commande === "tfrac") {
        // Une fraction : « \frac{7}{2} » ou « \frac72 ». Elle est écrite entre parenthèses,
        // « ((7)/(2)) », pour qu'une puissance la prenne entière : (1/2)² et non 1/(2²).
        i += commande.length + 1;
        const haut = lireUnArgument();
        const bas = lireUnArgument();
        valeur(`((${haut})/(${bas}))`);
      } else if (commande === "sqrt") {
        // Une racine carrée : « \sqrt{34} » ou « \sqrt2 ». « \sqrt[3]{8} » (racine cubique) n'est
        // pas sur nos touches : lireUnArgument la refuse, car « [ » n'est ni une accolade ni un
        // chiffre.
        i += 5;
        valeur(`sqrt(${lireUnArgument()})`);
      } else if (commande === "left" || commande === "mleft") {
        // Les parenthèses de MathLive : « \left( … \right) » (ou « \mleft( … \mright) »).
        i += commande.length + 1;
        if (texte[i] !== "(") throw new Error("seule la parenthèse est sur nos touches");
        i += 1;
        const dedans = lireUneSuite(")");
        const fermante = commandeIci();
        if ((fermante !== "right" && fermante !== "mright") || texte[i + fermante.length + 1] !== ")") {
          throw new Error("la parenthèse ouverte par \\left n'est pas fermée par \\right)");
        }
        i += fermante.length + 2;
        valeur(`(${dedans})`);
      } else if (signe === "(") {
        // Une parenthèse toute simple, fermée par « ) ».
        i += 1;
        const dedans = lireUneSuite(")");
        if (texte[i] !== ")") throw new Error("la parenthèse n'est pas fermée par « ) »");
        i += 1;
        valeur(`(${dedans})`);
      } else if (signe === "{") {
        // Un groupe entre accolades, sans commande devant : il compte comme une parenthèse.
        valeur(`(${lireUnGroupe()})`);
      } else if (signe === "^") {
        // Une puissance s'accroche à la valeur qui la précède : « 2^{10} » → « 2^(10) ».
        if (!apresUneValeur) throw new Error("une puissance sans rien devant");
        i += 1;
        sortie += `^(${lireUnArgument()})`;
        apresUnNombre = false;
      } else if (signe === "+" || signe === "-") {
        // Plus et moins : entre deux nombres, ou devant un nombre (« -3 », « 2\times-3 »).
        i += 1;
        sortie += signe;
        apresUneValeur = false;
        apresUnNombre = false;
      } else if (lettres.includes(signe)) {
        // Une lettre permise (« x ») : une valeur, comme un nombre ; « 3x » se lit 3 × x.
        i += 1;
        valeur(signe);
      } else if (commande === "times" || commande === "cdot") {
        i += commande.length + 1;
        operationEntreDeux("*");
      } else if (commande === "div") {
        i += 4;
        operationEntreDeux("/");
      } else if (signe === "/") {
        i += 1;
        operationEntreDeux("/");
      } else {
        // Un morceau inconnu (π, ∞, une commande qui n'est pas sur nos touches, une parenthèse
        // fermante de trop, un signe que MathLive n'écrit pas) : refusé.
        throw new Error(`morceau inconnu : ${reste.slice(0, 12)}`);
      }
    }
  }

  // Lit un groupe « { … } » et rend la traduction de ce qu'il contient.
  function lireUnGroupe() {
    sauterLesBlancs();
    if (texte[i] !== "{") throw new Error("accolade ouvrante attendue");
    i += 1;
    const dedans = lireUneSuite("}");
    i += 1; // l'accolade fermante, trouvée par lireUneSuite
    return dedans;
  }

  /*
    Lit l'argument d'une fraction, d'une racine ou d'une puissance. Comme en LaTeX, c'est un
    groupe entre accolades (« \frac{12}{5} ») ou UN seul chiffre (« \frac72 » veut dire 7 sur 2,
    « 2^3 » deux au cube) : MathLive écrit cette forme courte dès qu'un argument n'a qu'un
    chiffre (vu dans l'essai du 10/12).
  */
  function lireUnArgument() {
    sauterLesBlancs();
    if (texte[i] === "{") return lireUnGroupe();
    if (/[0-9]/.test(texte[i] ?? "")) return texte[i++];
    throw new Error("argument attendu");
  }

  // Le texte entier est une suite, qui va jusqu'à la fin du texte.
  return lireUneSuite(null);
}
