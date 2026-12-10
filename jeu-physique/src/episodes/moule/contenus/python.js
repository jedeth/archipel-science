/*
  ÎLE « LE PYTHON » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DE LA SECONDE
  ======================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    python1 « La recette » : des instructions, exécutées dans l'ordre où elles sont écrites.

  Et deux étapes de la seconde (9 décembre 2026), jouées dans l'ATELIER DU PYTHON (des cases,
  une console, des barres, src/ateliers/mondes/python.js) :
    python7  « La liste »            : les indices qui partent de 0, len, append, la boucle for ;
    python12 « Le dé dans la machine » : randint, une simulation, la fluctuation.

  Le fil de l'île : programmer, c'est écrire une recette pour quelqu'un de très rapide, qui
  fait exactement ce qui est écrit. Ici, la recette est écrite à l'envers, et il la suit.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departEnPython } from "../../../ateliers/mondes/python.js";

// L'ATELIER DU PYTHON (la seconde) : la liste, la boucle ou le dé, et la glissière qui règle i, les tours ou n.
// « depart » : la valeur où le curseur part ; departEnPython (dans python.js) la place dans la vue.
function enPython(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departEnPython(donnee, depart);
  const nom = { liste: "l'indice i", boucle: "les tours", de: "les lancers n" }[donnee.mode];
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
