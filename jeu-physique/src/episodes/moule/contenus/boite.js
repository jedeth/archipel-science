/*
  ÎLE « LA BOÎTE NOIRE » — LES FICHES DES ÉTAPES DU LYCÉE
  =======================================================
  La première île de la seconde, les fonctions. Neuf étapes du lycée, dont les cartes sont écrites
  (outils/ocean/sources/lycee-1.js). Le 8 décembre 2026, Jérôme a décidé que toutes les étapes du
  lycée se jouent dans un atelier ; ces deux fiches sont le prototype, à valider sur photos avant
  les sept autres. Elles se jouent dans le monde des fonctions (src/ateliers/mondes/fonctions.js) :
    boite1 « La machine à nombres »        : image et antécédent, avec une boîte qu'on ne voit pas ;
    boite2 « Le portrait de la machine »   : la courbe, et y lire images et antécédents.

  Le fil de l'île : une machine qui, à chaque nombre qui entre, fait sortir un seul nombre. On la
  connaît par sa recette (2x + 1), par son carnet d'essais, ou par son portrait. La définition de
  Dirichlet (1837, la pastille de la première carte) : peu importe la recette. D'où la machine
  « sans recette » de la deuxième étape, connue seulement par son tableau de valeurs.

  Ce fichier ne contient que des données : des textes, des nombres, des listes, et la petite
  fonction atelier() qui les met en forme. contenus.test.js relit chaque fiche.
*/
import { MACHINES } from "../../../ateliers/mondes/fonctions.js";

// ---- L'atelier des fonctions ---------------------------------------------------------------
// Un curseur sur une glissière : le nombre qu'on glisse dans la boîte (mode « machine »), ou
// l'abscisse du point qu'on pose (mode « portrait »). « depart » : la valeur où le curseur part.
// La glissière court de 40 à 280 sous la boîte, de 40 à 300 sous le repère (fonctions.js).
function atelier(donnee, { depart = 0, reglages, objectif, alt }) {
  const mode = donnee.mode, [de, a] = MACHINES[donnee.machine ?? 1][mode];
  const [gauche, droite, y] = mode === "machine" ? [40, 280, 256] : [40, 300, 252];
  const x = gauche + ((depart - de) / (a - de)) * (droite - gauche);
  const figure = { type: "atelier", monde: "fonctions", vue: [320, 280], fonctions: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom: "x" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_BOITE = { cle: "boite", nom: "La boîte" };
const LE_PORTRAIT = { cle: "courbe", nom: "Le portrait" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  boite1: {
    accroche: [
      "Une boîte noire, deux fentes. Tu glisses 3 dans l'une, il sort 7 de l'autre. Tu glisses 5, il sort 11.",
      "Tu ne vois pas dedans. Tu peux seulement essayer d'autres nombres, et noter ce qui sort.",
      "Que faut-il glisser pour qu'il sorte 21 ?",
    ],
    figure: atelier({ mode: "machine", machine: 1 }, { alt: "Une boîte noire entre deux cases : le nombre qui entre, choisi sur une glissière, et celui qui sort. Un carnet note chaque essai." }),
    pari: {
      reponses: [
        { id: "a", texte: "9 : trois fois plus d'entrée, trois fois plus de sortie" },
        { id: "b", texte: "10" },
        { id: "c", texte: "17 : la boîte ajoute 4" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est l'idée la plus répandue, et la boîte la dément : glisse 9, il sort 19, pas 21. Tripler l'entrée ne triple pas la sortie. La boîte double, puis ajoute 1 : pour 21, il faut glisser 10.",
        b: "Oui. De 3 à 5, l'entrée gagne 2 et la sortie gagne 4. De 11 à 21, la sortie doit gagner 10 : l'entrée gagne 5, de 5 à 10. Glisse 10, il sort 21.",
        c: "La boîte n'ajoute pas toujours 4 : 5 donne 11, soit 6 de plus. Glisse 17, il sort 35. Elle double, puis ajoute 1 : pour 21, il faut glisser 10.",
      },
    },
    gestes: [
      {
        bouton: "Glisser d'autres nombres",
        figure: atelier({ mode: "machine", machine: 1 }, { alt: "La boîte noire et sa glissière ; chaque nombre lâché s'inscrit au carnet, avec ce qui est sorti." }),
        texte: "Glisse 0, 1, 2, et lâche à chaque fois : le carnet garde tes essais. 0 donne 1, 1 donne 3, 2 donne 5. Chaque fois que l'entrée gagne 1, la sortie gagne 2. Glisse 10 : il sort 21.",
      },
      {
        bouton: "Ouvrir la boîte",
        figure: atelier({ mode: "machine", machine: 1 }, { reglages: [LA_BOITE], alt: "La boîte noire, avec un réglage qui l'ouvre : sa recette apparaît, f(x) = 2x + 1." }),
        texte: "Ouvre-la : sa recette est f(x) = 2x + 1. Ce qui sort de 3 s'appelle l'image de 3, et s'écrit f(3) = 7. 3 est un antécédent de 7. Glisse −0,5 : 2 × (−0,5) + 1 = 0.",
      },
      {
        bouton: "Une boîte qui rend deux fois 9",
        figure: atelier({ mode: "machine", machine: 2, cherche: 9 }, { alt: "Une autre boîte noire. Le carnet compte les nombres qui font sortir 9." }),
        texte: "Une autre boîte. Glisse 3 : il sort 9. Glisse −3 : il sort 9 aussi. Une sortie peut avoir plusieurs antécédents. Mais glisse 3 autant de fois que tu veux : il sortira toujours 9. Une entrée n'a qu'une image.",
      },
    ],
    aRefaire: "À deux : l'un invente une recette en secret (« je double et j'enlève 3 »), l'autre propose des nombres et note dans un tableau ce qui sort. Combien d'essais faut-il pour deviner la recette ? Changez de rôle, et essayez une recette avec un carré.",
    defis: [
      {
        type: "atelier",
        consigne: "La boîte est fermée. Trouve le nombre à glisser pour qu'il sorte 21, et lâche la glissière dessus.",
        figure: atelier({ mode: "machine", machine: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "image", min: 21, max: 21 } }, alt: "La boîte noire fermée, sa glissière et son carnet." }),
        reussi: "Oui : f(10) = 2 × 10 + 1 = 21. 10 est l'antécédent de 21.",
        rate: "Compare deux essais : quand l'entrée gagne 1, de combien la sortie grandit-elle ?",
      },
      {
        type: "nombre",
        consigne: "Pour la boîte f(x) = 2x + 1, calcule l'image de 7, c'est-à-dire f(7).",
        attendu: 15,
        reussi: "Oui : f(7) = 2 × 7 + 1 = 15. L'image de 7 est 15.",
        rate: "L'image, c'est ce qui sort : remplace x par 7 dans 2x + 1.",
        indices: {
          "7": "7, c'est l'entrée. On demande ce qui sort : f(7) = 2 × 7 + 1.",
          "3": "3, c'est l'antécédent de 7 : ce qu'il faut glisser pour obtenir 7. On demande l'inverse, ce qui sort de 7 : 2 × 7 + 1 = 15.",
          "16": "La multiplication d'abord, puis on ajoute 1 : 2 × 7 + 1 = 15. 2 × (7 + 1) donnerait 16, mais ce n'est pas la recette.",
        },
      },
      {
        type: "atelier",
        consigne: "Le piège. Cette boîte fait sortir 9 quand on glisse 3. Trouve tous les nombres qui font sortir 9 : lâche la glissière sur chacun.",
        figure: atelier({ mode: "machine", machine: 2, cherche: 9 }, { objectif: { corps: "x", mesure: { cle: "trouves", min: 2 } }, alt: "Une boîte noire fermée ; le carnet compte les antécédents de 9 trouvés." }),
        reussi: "Oui : 3 et −3. Cette boîte rend le carré : (−3) × (−3) = 9. 9 a deux antécédents, et pourtant chaque entrée n'a qu'une image.",
        rate: "Tu n'en as qu'un ? Essaie aussi du côté des nombres négatifs.",
      },
    ],
    mots: [
      { mot: "Une fonction", texte: "Une machine qui, à chaque nombre qui entre, fait sortir un seul nombre. On la nomme f, et sa recette s'écrit f(x) = 2x + 1." },
      { mot: "L'image", texte: "Ce qui sort. L'image de 3 par f s'écrit f(3) : f(3) = 7. Une entrée n'a qu'une image." },
      { mot: "Un antécédent", texte: "Ce qu'il faut faire entrer pour obtenir une sortie : 10 est un antécédent de 21. Une sortie peut en avoir plusieurs : 3 et −3 donnent 9 par le carré." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite2: {
    accroche: [
      "Une machine rend le carré : −2 donne 4, −1 donne 1, 0 donne 0, 1 donne 1, 2 donne 4.",
      "Chaque essai est un couple de nombres, l'entrée puis la sortie. Un couple, c'est aussi un point dans un repère.",
      "Si tu poses un point pour chaque essai, que vas-tu voir apparaître ?",
    ],
    figure: atelier({ mode: "portrait", machine: 2 }, { alt: "Un repère et une glissière sous l'axe des abscisses : x choisit l'entrée, le point (x ; x²) s'allume. Chaque x lâché laisse son point." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une droite, puisque les entrées sont régulières" },
        { id: "b", texte: "Des points dispersés, sans dessin" },
        { id: "c", texte: "Une courbe en forme de bol" },
      ],
      bonne: "c",
      relectures: {
        a: "Les entrées sont régulières, pas les sorties : 0, 1, 4, 9. Les points montent de plus en plus vite, et remontent aussi à gauche. Pose-les : c'est un bol, une parabole, pas une droite.",
        b: "Une machine ne tire pas au hasard : chaque entrée a sa sortie, une seule. Ses points s'alignent sur une courbe, son portrait. Ici, un bol : la parabole de x².",
        c: "Oui. Pose les points de −3 à 3 : (−3 ; 9), (−2 ; 4), (0 ; 0), (2 ; 4), (3 ; 9). Ils dessinent un bol. Avec les demis, les trous se comblent : c'est la courbe de x².",
      },
    },
    gestes: [
      {
        bouton: "Poser tous les points",
        figure: atelier({ mode: "portrait", machine: 2 }, { reglages: [LE_PORTRAIT], alt: "Le repère de x², avec un réglage : les points posés un à un, ou la courbe entière." }),
        texte: "Traîne x et lâche à chaque cran : chaque point reste. Avec les demis, (0,5 ; 0,25), (1,5 ; 2,25), les trous se comblent. Choisis « la courbe » : tous les points à la fois. La courbe d'une fonction, c'est l'ensemble des points (x ; f(x)).",
      },
      {
        bouton: "Lire f(4) sur un portrait",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1 }, { alt: "Le portrait d'une machine sans recette, de 0 à 8, et la glissière de x ; deux pointillés relient le point aux deux axes." }),
        texte: "Une machine sans recette : on n'a que son portrait. Pour lire f(4), monte de 4 jusqu'à la courbe, puis lis à gauche : f(4) = 2. Pas besoin de formule : l'entrée en abscisse, la sortie en ordonnée.",
      },
      {
        bouton: "Tous les antécédents de 2",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1, cherche: 2 }, { alt: "Le même portrait, et la droite horizontale y = 2 en pointillés bleus, qui coupe la courbe quatre fois." }),
        texte: "Pars de 2 sur l'axe vertical et suis la droite bleue : elle touche la courbe quatre fois. Redescends à chaque fois : 1, 4, 6 et 8. 2 a quatre antécédents. Mais une verticale ne coupe la courbe qu'une fois : une entrée, une image.",
      },
    ],
    aRefaire: "Relève la température dehors à la même heure pendant une semaine (un thermomètre, ou la météo), puis pose un point par jour : le jour en abscisse, la température en ordonnée. C'est le portrait de ta semaine. Dans Animal Crossing, des joueurs font pareil avec le cours des navets.",
    defis: [
      {
        type: "atelier",
        consigne: "Sur ce portrait, trouve une entrée dont l'image est 3, et lâche la glissière dessus.",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "image", min: 3, max: 3 } }, alt: "Le portrait de la machine sans recette, et la glissière de x." }),
        reussi: "Oui : f(5) = 3, donc 5 est un antécédent de 3. Il y en a un autre, en 0,5, entre deux crans : la droite y = 3 coupe aussi la courbe là.",
        rate: "Pars de 3 sur l'axe vertical, va jusqu'à la courbe, puis redescends jusqu'à la glissière.",
      },
      {
        type: "atelier",
        consigne: "Trouve tous les antécédents de 2 : lâche la glissière sur chaque entrée où la courbe touche la droite bleue.",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1, cherche: 2 }, { objectif: { corps: "x", mesure: { cle: "trouves", min: 4 } }, alt: "Le portrait, la droite y = 2, et la glissière ; chaque point posé sur la droite est cerclé de vert." }),
        reussi: "Oui : 1, 4, 6 et 8. Quatre points sur la droite y = 2 : la sortie 2 a quatre antécédents.",
        rate: "Suis la droite bleue de gauche à droite : chaque fois qu'elle touche la courbe, redescends et lâche la glissière là.",
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la courbe de la fonction carré, combien de points ont pour ordonnée −1 ?",
        figure: atelier({ mode: "portrait", machine: 2, courbe: 1 }, { alt: "La courbe de x², de −3 à 3, et sa glissière." }),
        reponses: [
          { id: "a", texte: "Un seul : (−1 ; −1)" },
          { id: "b", texte: "Aucun" },
          { id: "c", texte: "Deux, comme pour 4" },
        ],
        bonne: "b",
        relectures: {
          a: "(−1)² = (−1) × (−1) = 1, pas −1 : le point d'abscisse −1 est (−1 ; 1). Un carré n'est jamais négatif. La courbe reste au-dessus de l'axe : aucun point n'a −1 pour ordonnée.",
          b: "Oui. Un carré n'est jamais négatif : la courbe de x² reste au-dessus de l'axe des abscisses. La droite y = −1 passe dessous sans la toucher : −1 n'a aucun antécédent.",
          c: "4 a deux antécédents, 2 et −2. Mais −1 n'est le carré d'aucun nombre : un carré n'est jamais négatif. La droite y = −1 passe sous le bol sans le toucher.",
        },
      },
    ],
    mots: [
      { mot: "La courbe d'une fonction", texte: "L'ensemble des points (x ; f(x)) : l'entrée en abscisse, la sortie en ordonnée. C'est le portrait de la machine, qu'elle ait une recette ou non." },
      { mot: "Lire une image", texte: "Monter de x jusqu'à la courbe, puis lire à gauche. Sur le portrait de la machine sans recette, f(4) = 2." },
      { mot: "Lire des antécédents", texte: "Partir de la sortie sur l'axe vertical, aller jusqu'à la courbe autant de fois qu'elle passe, et redescendre. 2 a quatre antécédents : 1, 4, 6 et 8." },
    ],
  },
};
