/*
  LE CLAVIER MATHÉMATIQUE : LES TOUCHES
  =====================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md, § 2).

  Ce fichier dit QUELLES touches a le pavé, OÙ elles sont, et CE QUE FAIT chacune. Il ne dessine
  rien (c'est Pave.svelte) et ne touche pas au champ (c'est ChampMath.svelte, avec MathLive) :
  il ne contient que des données et une petite décision, faciles à vérifier sans navigateur
  (touches.test.js).

  CE QUE FAIT UNE TOUCHE (son « action ») :
    { sorte: "taper", texte }     frapper un signe, comme au clavier de l'ordinateur (« 7 », « , ») :
                                  MathLive le reçoit comme une vraie frappe ;
    { sorte: "poser", latex }     poser un morceau de formule écrit en LaTeX. Trois signes
                                  spéciaux de MathLive y disent où vont les choses :
                                    #@  ce qui précède le curseur (le nombre déjà tapé) ;
                                    #?  une case vide, où va le curseur ;
                                    #0  ce qui est sélectionné, ou une case vide où va le curseur ;
    { sorte: "commande", nom }    lancer une commande de MathLive (avancer, reculer, effacer) ;
    { sorte: "valider" }          valider la réponse.

  LES JEUX DE TOUCHES. Il n'y en a qu'un pour l'instant, « nombres exacts » : ce qu'il faut pour
  écrire 7/2, 3√2, 2³ ou (1 + 2) × 5. π et les puissances de 10 viendront, en rangée de plus,
  avec le premier exercice qui en a besoin (la physique, les puissances de 10 de Saul).
*/

/*
  Fabrique une touche, figée (Object.freeze) pour qu'aucun écran ne la modifie par mégarde.
  Reçoit : id        : son identifiant, unique dans le pavé (« 7 », « fraction ») ;
           etiquette : ce qui est écrit dessus (« a/b ») ;
           nom       : ce que dit un lecteur d'écran (« fraction ») ;
           action    : ce qu'elle fait (voir plus haut) ;
           largeur   : le nombre de colonnes qu'elle prend (1, ou 2 pour le 0 et Valider).
  Renvoie : la touche { id, etiquette, nom, action, largeur }.
*/
function touche(id, etiquette, nom, action, largeur = 1) {
  return Object.freeze({ id, etiquette, nom, action: Object.freeze(action), largeur });
}

// Une touche de chiffre : elle frappe son chiffre, et son nom est le chiffre lui-même.
const chiffre = (c) => touche(c, c, c, { sorte: "taper", texte: c });

/*
  LE PAVÉ « NOMBRES EXACTS » : cinq rangées de cinq colonnes, validées par Jérôme le 10/12.

    [ 7 ][ 8 ][ 9 ][ ÷ ][ a/b ]
    [ 4 ][ 5 ][ 6 ][ × ][  √  ]
    [ 1 ][ 2 ][ 3 ][ − ][ aⁿ  ]
    [    0   ][ , ][ + ][ ( ) ]
    [ ← ][ → ][ ⌫ ][  Valider ]

  a/b prend le nombre qui précède comme numérateur et met le curseur au dénominateur, comme une
  calculatrice. √ pose une racine, le curseur dedans. aⁿ met le nombre qui précède à une
  puissance, le curseur dans l'exposant (il y reste : ChampMath coupe l'exposant « intelligent » de
  MathLive, qui le faisait sortir après un chiffre). ( ) pose deux parenthèses, le curseur entre elles.
*/
export const PAVE_NOMBRES_EXACTS = Object.freeze([
  Object.freeze([
    chiffre("7"), chiffre("8"), chiffre("9"),
    touche("diviser", "÷", "divisé par", { sorte: "poser", latex: "\\div" }),
    touche("fraction", "a/b", "fraction", { sorte: "poser", latex: "\\frac{#@}{#?}" }),
  ]),
  Object.freeze([
    chiffre("4"), chiffre("5"), chiffre("6"),
    touche("multiplier", "×", "fois", { sorte: "poser", latex: "\\times" }),
    touche("racine", "√", "racine carrée", { sorte: "poser", latex: "\\sqrt{#0}" }),
  ]),
  Object.freeze([
    chiffre("1"), chiffre("2"), chiffre("3"),
    // Le signe « - » du clavier : MathLive le lit comme un moins, et l'affiche « − ».
    touche("moins", "−", "moins", { sorte: "taper", texte: "-" }),
    touche("puissance", "aⁿ", "puissance", { sorte: "poser", latex: "#@^{#?}" }),
  ]),
  Object.freeze([
    touche("0", "0", "0", { sorte: "taper", texte: "0" }, 2),
    // La virgule : MathLive, réglé sur la virgule décimale, l'écrit « {,} » en LaTeX.
    touche("virgule", ",", "virgule", { sorte: "taper", texte: "," }),
    touche("plus", "+", "plus", { sorte: "taper", texte: "+" }),
    touche("parentheses", "( )", "parenthèses", { sorte: "poser", latex: "\\left(#0\\right)" }),
  ]),
  Object.freeze([
    touche("reculer", "←", "reculer", { sorte: "commande", nom: "moveToPreviousChar" }),
    touche("avancer", "→", "avancer", { sorte: "commande", nom: "moveToNextChar" }),
    touche("effacer", "⌫", "effacer", { sorte: "commande", nom: "deleteBackward" }),
    touche("valider", "Valider", "valider", { sorte: "valider" }, 2),
  ]),
]);

/*
  LE PAVÉ « CHIFFRES » (la séance commune, 20 décembre 2026) : pour le CE2, des chiffres et rien
  d'autre. Un enfant de huit ans n'a que faire de √ ou de a/b, et un résultat se tape sans signe
  d'opération (resultat(…), gabarits.js). Cinq colonnes, comme l'autre pavé :

    [ 7 ][ 8 ][ 9 ][    ⌫    ]
    [ 4 ][ 5 ][ 6 ][ ← ][ → ]
    [ 1 ][ 2 ][ 3 ][    0    ]
    [         Valider        ]
*/
export const PAVE_CHIFFRES = Object.freeze([
  Object.freeze([
    chiffre("7"), chiffre("8"), chiffre("9"),
    touche("effacer", "⌫", "effacer", { sorte: "commande", nom: "deleteBackward" }, 2),
  ]),
  Object.freeze([
    chiffre("4"), chiffre("5"), chiffre("6"),
    touche("reculer", "←", "reculer", { sorte: "commande", nom: "moveToPreviousChar" }),
    touche("avancer", "→", "avancer", { sorte: "commande", nom: "moveToNextChar" }),
  ]),
  Object.freeze([
    chiffre("1"), chiffre("2"), chiffre("3"),
    touche("0", "0", "0", { sorte: "taper", texte: "0" }, 2),
  ]),
  Object.freeze([
    touche("valider", "Valider", "valider", { sorte: "valider" }, 5),
  ]),
]);

/*
  LE PAVÉ « EXPRESSIONS » (23 décembre 2026, le calcul littéral de seconde) : pour écrire une expression
  en x, « 9x² + 24x + 16 », « (5x − 4)(5x + 4) ». La lettre x, le carré, les parenthèses ; ni fraction ni
  racine (aucun exercice de ce pavé n'en demande). Cinq colonnes :

    [ 7 ][ 8 ][ 9 ][ x ][ a² ]
    [ 4 ][ 5 ][ 6 ][ × ][ ( ) ]
    [ 1 ][ 2 ][ 3 ][ − ][ + ]
    [    0   ][ ⌫ ][ ← ][ → ]
    [         Valider        ]

  a² met au carré ce qui précède : x devient x², une parenthèse fermée devient (2x + 3)².
*/
export const PAVE_EXPRESSIONS = Object.freeze([
  Object.freeze([
    chiffre("7"), chiffre("8"), chiffre("9"),
    touche("x", "x", "x", { sorte: "taper", texte: "x" }),
    touche("carre", "a²", "au carré", { sorte: "poser", latex: "#@^{2}" }),
  ]),
  Object.freeze([
    chiffre("4"), chiffre("5"), chiffre("6"),
    touche("multiplier", "×", "fois", { sorte: "poser", latex: "\\times" }),
    touche("parentheses", "( )", "parenthèses", { sorte: "poser", latex: "\\left(#0\\right)" }),
  ]),
  Object.freeze([
    chiffre("1"), chiffre("2"), chiffre("3"),
    touche("moins", "−", "moins", { sorte: "taper", texte: "-" }),
    touche("plus", "+", "plus", { sorte: "taper", texte: "+" }),
  ]),
  Object.freeze([
    touche("0", "0", "0", { sorte: "taper", texte: "0" }, 2),
    touche("effacer", "⌫", "effacer", { sorte: "commande", nom: "deleteBackward" }),
    touche("reculer", "←", "reculer", { sorte: "commande", nom: "moveToPreviousChar" }),
    touche("avancer", "→", "avancer", { sorte: "commande", nom: "moveToNextChar" }),
  ]),
  Object.freeze([
    touche("valider", "Valider", "valider", { sorte: "valider" }, 5),
  ]),
]);

/*
  LE PAVÉ D'UNE FORMULE (23 décembre 2026, isoler une grandeur : PROCHAINE-TRANCHE.md partie A). L'élève
  écrit « √(2z/g) » : la fraction, la racine, le carré, et SEULEMENT les lettres de la loi (le brief : « le
  pavé ne montre que les lettres de l'énoncé »), sans celle qu'on isole, déjà écrite devant la case.
  Reçoit : les lettres (« ["z", "g"] », trois au plus). Renvoie : les rangées du pavé, cinq colonnes chacune.
*/
export function paveDeFormule(lettres) {
  const desLettres = lettres.slice(0, 3).map((l) => touche(`lettre-${l}`, l, `la lettre ${l}`, { sorte: "taper", texte: l }));
  // La rangée des lettres a cinq colonnes : les lettres, puis le moins et le plus ; avec moins de trois
  // lettres, la dernière s'élargit.
  const reste = 5 - 2 - desLettres.length;
  if (reste > 0 && desLettres.length > 0) desLettres[desLettres.length - 1] = Object.freeze({ ...desLettres.at(-1), largeur: 1 + reste });
  return Object.freeze([
    Object.freeze([chiffre("7"), chiffre("8"), chiffre("9"),
      touche("fraction", "a/b", "fraction", { sorte: "poser", latex: "\\frac{#@}{#?}" }),
      touche("racine", "√", "racine carrée", { sorte: "poser", latex: "\\sqrt{#0}" })]),
    Object.freeze([chiffre("4"), chiffre("5"), chiffre("6"),
      touche("multiplier", "×", "fois", { sorte: "poser", latex: "\\times" }),
      touche("carre", "a²", "au carré", { sorte: "poser", latex: "#@^{2}" })]),
    Object.freeze([chiffre("1"), chiffre("2"), chiffre("3"), chiffre("0"),
      touche("parentheses", "( )", "parenthèses", { sorte: "poser", latex: "\\left(#0\\right)" })]),
    Object.freeze([...desLettres,
      touche("moins", "−", "moins", { sorte: "taper", texte: "-" }),
      touche("plus", "+", "plus", { sorte: "taper", texte: "+" })]),
    Object.freeze([
      touche("effacer", "⌫", "effacer", { sorte: "commande", nom: "deleteBackward" }, 3),
      touche("reculer", "←", "reculer", { sorte: "commande", nom: "moveToPreviousChar" }),
      touche("avancer", "→", "avancer", { sorte: "commande", nom: "moveToNextChar" })]),
    Object.freeze([touche("valider", "Valider", "valider", { sorte: "valider" }, 5)]),
  ]);
}

/*
  Une flèche du pavé doit-elle faire changer de case ?
  Pour un couple (x ; y), il y a deux cases. Au bout de la case x, → passe à la case y : le
  pouce n'a pas à quitter le pavé pour toucher l'autre case (validé par Jérôme). Au début de la
  case y, ← revient à la case x (le pendant, ajouté au plan).
  Reçoit : action         : l'action de la touche ;
           curseur        : { position, dernier } : où est le curseur dans la case, et la
                            position tout au bout (0 et 0 pour une case vide) ;
           rang           : le rang de la case active (0 pour x, 1 pour y) ;
           nombreDeChamps : le nombre de cases de la réponse (1 ou 2).
  Renvoie : { sorte: "champ", rang, bout } : aller dans la case de ce rang, au « debut » ou à
            la « fin » ;
            { sorte: "dans-le-champ" } : sinon, la touche agit dans la case active (MathLive
            avance d'un cran, sort d'une fraction, efface…).
*/
export function ouVaLaFleche(action, curseur, rang, nombreDeChamps) {
  const dansLeChamp = { sorte: "dans-le-champ" };
  if (action.sorte !== "commande") return dansLeChamp;
  // → tout au bout d'une case qui n'est pas la dernière : la case suivante, à son début.
  if (action.nom === "moveToNextChar" && curseur.position >= curseur.dernier && rang < nombreDeChamps - 1) {
    return { sorte: "champ", rang: rang + 1, bout: "debut" };
  }
  // ← tout au début d'une case qui n'est pas la première : la case précédente, à sa fin.
  if (action.nom === "moveToPreviousChar" && curseur.position <= 0 && rang > 0) {
    return { sorte: "champ", rang: rang - 1, bout: "fin" };
  }
  return dansLeChamp;
}

/*
  ⌫ est-il bloqué ? (constat du banc, 10 décembre 2026)
  Après a/b, 7, ⌫, ⌫ dans une case vide (le 7 s'efface, puis MathLive sort le curseur devant la
  fraction), ou après a/b, ←, ⌫ : ⌫ n'efface plus rien, et la fraction vide reste dans la case :
  l'élève ne peut plus la retirer.
  Reçoit : action : l'action de la touche ;
           avant  : le LaTeX de la case avant la touche ;
           apres  : le LaTeX de la case après.
  Renvoie : vrai si c'est ⌫, qu'il n'a rien changé, et qu'il ne reste aucun chiffre dans la case
            (seulement des formes vides) : l'écran vide alors la case. Faux sinon : si un
            chiffre reste, ⌫ a peut-être seulement déplacé le curseur, et la touche suivante
            l'effacera.
*/
export function effacementBloque(action, avant, apres) {
  return action.sorte === "commande" && action.nom === "deleteBackward" && avant === apres && avant !== "" && !/[0-9]/.test(avant);
}

/*
  LE PAVÉ DE LA CALCULATRICE (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif B) : celui des
  nombres exacts, avec une rangée de plus en haut, π, cos, sin, tan et les parenthèses, et « = » à la
  place de Valider. La calculatrice (Calculatrice.svelte) le donne à SaisieMath.

    [ π ][cos][sin][tan][ ( ) ]
    … les cinq rangées des nombres exacts, « = » au bout …
*/
const RANGEE_DE_LA_CALCULATRICE = Object.freeze([
  touche("pi", "π", "pi", { sorte: "poser", latex: "\\pi" }),
  touche("cos", "cos", "cosinus", { sorte: "poser", latex: "\\cos\\left(#0\\right)" }),
  touche("sin", "sin", "sinus", { sorte: "poser", latex: "\\sin\\left(#0\\right)" }),
  touche("tan", "tan", "tangente", { sorte: "poser", latex: "\\tan\\left(#0\\right)" }),
  touche("parentheses-haut", "( )", "parenthèses", { sorte: "poser", latex: "\\left(#0\\right)" }),
]);
const DERNIERE = PAVE_NOMBRES_EXACTS[PAVE_NOMBRES_EXACTS.length - 1];
export const PAVE_CALCULATRICE = Object.freeze([
  RANGEE_DE_LA_CALCULATRICE,
  ...PAVE_NOMBRES_EXACTS.slice(0, -1),
  Object.freeze([...DERNIERE.filter((t) => t.action.sorte !== "valider"), touche("valider", "=", "calculer", { sorte: "valider" }, 2)]),
]);
