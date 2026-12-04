/*
  ÎLE « LE PYTHON » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ===================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    python1 « La recette » : des instructions, exécutées dans l'ordre où elles sont écrites.

  Le fil de l'île : programmer, c'est écrire une recette pour quelqu'un de très rapide, qui
  fait exactement ce qui est écrit. Ici, la recette est écrite à l'envers, et il la suit.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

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
};
