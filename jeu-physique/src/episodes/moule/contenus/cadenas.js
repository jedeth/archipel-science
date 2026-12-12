/*
  ÎLE « LE CADENAS » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ====================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    cadenas1 « Le message secret » : coder un message en décalant l'alphabet.

  Le fil de l'île : un message qui passe par d'autres mains reste secret si on le code, et
  si la clé, elle, ne circule pas. Ici la clé est un nombre : 3.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// L'alphabet sur une ligne, avec ce qu'on y montre.
// « sauts » : [{ de: "E", a: "B", texte: "3 rangs" }], un saut courbe d'une lettre à une autre.
//   La lettre de départ est en clair, la lettre d'arrivée de la couleur de l'île.
// « marquees » : des lettres à mettre en clair sans saut ("H").
function alphabet(sauts, alt, marquees = "") {
  const x = (lettre) => n(10 + LETTRES.indexOf(lettre) * 12);
  const fond = (lettre, classe) => `<rect class="${classe}" x="${n(x(lettre) - 5.2)}" y="51" width="10.4" height="16" rx="3"/>`;
  let svg = "";
  for (const lettre of marquees) svg += fond(lettre, "q");
  for (const saut of sauts) {
    const x1 = x(saut.de), x2 = x(saut.a), milieu = n((x1 + x2) / 2);
    // La pointe du saut : deux petits traits, dans le sens de l'arrivée.
    const longueur = Math.hypot(x2 - milieu, 32);
    const [ux, uy] = [(x2 - milieu) / longueur, 32 / longueur];
    const aile = (angle) => {
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      return `${n(x2 - 7 * (ux * c - uy * s))} ${n(46 - 7 * (ux * s + uy * c))}`;
    };
    svg += fond(saut.de, "q") + fond(saut.a, "p");
    svg += `<path class="t t-rouge" d="M${x1} 46Q${milieu} 14 ${x2} 46"/>`;
    svg += `<path class="t t-rouge" d="M${aile(0.5)}L${x2} 46L${aile(-0.5)}"/>`;
    if (saut.texte) svg += `<text class="petit gras rouge" x="${milieu}" y="20" text-anchor="middle">${saut.texte}</text>`;
  }
  for (const lettre of LETTRES) svg += `<text class="petit gras" x="${x(lettre)}" y="63" text-anchor="middle">${lettre}</text>`;
  return { type: "dessin", vue: [320, 78], alt, svg };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  cadenas1: {
    accroche: [
      "Un papier passe de main en main dans la classe : « ERQMRXU ».",
      "Personne n'y comprend rien, sauf ton amie. Elle connaît un secret : le nombre 3.",
      "Comment ce 3 l'aide-t-il à lire le message ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 120],
      alt: "Un papier plié sur lequel est écrit ERQMRXU. À côté, un grand point d'interrogation.",
      svg: `
        <path class="c" d="M36 22h172l22 22v54H36Z"/>
        <path class="q" d="M208 22v22h22Z"/>
        <g transform="translate(126 70) scale(1.8)"><text class="gras" x="0" y="0" text-anchor="middle">ERQMRXU</text></g>
        <g transform="translate(264 80) scale(2.8)"><text class="gras rouge" x="0" y="0" text-anchor="middle">?</text></g>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Elle ne lit qu'une lettre sur trois" },
        { id: "b", texte: "Elle recule chaque lettre de trois rangs dans l'alphabet" },
        { id: "c", texte: "Elle change les lettres de place, trois par trois" },
      ],
      bonne: "b",
      relectures: {
        a: "Une lettre sur trois, cela donnerait E, M, U : toujours pas un mot. Le 3 sert autrement : chaque lettre du message a été décalée de trois rangs dans l'alphabet, et on la recule pour la retrouver.",
        b: "Gagné. Chaque lettre du vrai message a été avancée de trois rangs dans l'alphabet. En reculant de trois, on retrouve BONJOUR.",
        c: "Mélanger les lettres est une autre façon de cacher un mot. Mais ici, aucune lettre n'a changé de place : chacune a été remplacée par celle qui se trouve trois rangs plus loin dans l'alphabet.",
      },
    },
    gestes: [
      {
        bouton: "Reculer la première lettre",
        figure: alphabet([{ de: "E", a: "B", texte: "3 rangs" }], "L'alphabet sur une ligne. Un saut part de la lettre E et recule de trois rangs jusqu'à la lettre B."),
        texte: "On écrit l'alphabet sur une ligne. On part de la première lettre du message, E, et on recule de trois rangs : D, C, B. Le E cachait un B.",
      },
      {
        bouton: "Reculer toutes les lettres",
        figure: {
          type: "tableau",
          lignes: [["E", "R", "Q", "M", "R", "X", "U"], ["B", "O", "N", "J", "O", "U", "R"]],
          surligner: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6]],
          alt: "Deux lignes de sept lettres. En haut, le message codé : E, R, Q, M, R, X, U. En dessous, le vrai message : B, O, N, J, O, U, R.",
        },
        texte: "Lettre après lettre, on recule de trois rangs. R devient O, Q devient N, M devient J, X devient U, U devient R. Le message disait : BONJOUR.",
      },
      {
        bouton: "Coder la réponse",
        figure: alphabet([{ de: "I", a: "L" }, { de: "O", a: "R" }, { de: "U", a: "X" }], "L'alphabet sur une ligne. Trois sauts avancent de trois rangs : de I à L, de O à R, de U à X."),
        texte: "Pour répondre « OUI » en secret, on fait le chemin inverse : on avance de trois rangs. O devient R, U devient X, I devient L. On écrit : RXL. Le nombre 3 ouvre et ferme le message, comme une clé.",
      },
    ],
    aRefaire: "Choisis un nombre secret avec un ami, par exemple 3. Écrivez chacun l'alphabet sur une bande de papier, codez un petit mot, échangez les papiers, puis retrouvez le mot de l'autre.",
    defis: [
      {
        type: "choix",
        consigne: "Ton amie et toi gardez le nombre 3. Tu veux coder la lettre H. Quelle lettre écris-tu ?",
        figure: alphabet([], "L'alphabet sur une ligne. La lettre H est mise en avant.", "H"),
        reponses: [{ id: "a", texte: "J" }, { id: "b", texte: "K" }, { id: "c", texte: "E" }],
        bonne: "b",
        relectures: {
          a: "Tu as compté le H comme premier rang. Le H est le point de départ : le premier rang, c'est la lettre suivante, I.",
          b: "Oui : I, J, K. Trois rangs après H, on arrive à K.",
          c: "Tu as reculé de trois rangs : c'est le geste pour lire un message. Pour le coder, on va dans l'autre sens.",
        },
      },
      {
        type: "nombre",
        consigne: "Deux autres amis ont choisi un autre nombre secret. Avec lui, le mot CHAT s'écrit EJCV. Quel est leur nombre ?",
        figure: {
          type: "tableau",
          lignes: [["C", "H", "A", "T"], ["E", "J", "C", "V"]],
          alt: "Deux lignes de quatre lettres. En haut, le vrai mot : C, H, A, T. En dessous, le mot codé : E, J, C, V.",
        },
        attendu: 2,
        reussi: "Oui : de C à E, il y a deux rangs, et c'est pareil pour les trois autres lettres. Leur nombre secret est 2.",
        rate: "Choisis une lettre du mot, et compte de combien de rangs elle a avancé dans l'alphabet.",
        indices: {
          "3": "3, c'était le nombre du premier message. Ici, compte les rangs entre C et E.",
          "1": "Entre C et E, il y a bien une seule lettre, D. Mais on compte les rangs parcourus : de C à D, puis de D à E.",
        },
      },
      {
        type: "cocher",
        consigne: "On code avec le nombre 3. Coche les lettres bien codées.",
        figure: alphabet([], "L'alphabet sur une ligne, de A à Z."),
        elements: [
          { id: "a", texte: "A devient D" },
          { id: "b", texte: "T devient Q" },
          { id: "c", texte: "M devient P" },
          { id: "d", texte: "Y devient A" },
          { id: "e", texte: "Z devient C" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Pour coder, on avance : T devient W, pas Q. Et au bout de l'alphabet, on repart du début : après Z viennent A, B, C. Donc Z devient C, et Y devient B.",
        rate: "Deux pièges ici. Pour coder, on avance, on ne recule pas. Et après Z, l'alphabet recommence à A : compte bien les trois rangs.",
      },
    ],
    mots: [
      { mot: "Coder", texte: "Remplacer chaque lettre par celle qui se trouve quelques rangs plus loin dans l'alphabet. Après Z, on repart de A." },
      { mot: "La clé", texte: "Le nombre de rangs du décalage. Ici, la clé est 3. Celui qui écrit et celui qui lit doivent la connaître tous les deux, et la garder pour eux." },
      { mot: "Décoder", texte: "Lire le message en faisant le chemin inverse : on recule chaque lettre du même nombre de rangs." },
    ],
  },
};
