/*
  ÎLE « LES PARTS DU GÂTEAU » — LES FICHES DES ÉTAPES DU COLLÈGE
  ==============================================================
  Les cinq étapes du primaire de l'île ont leurs épisodes écrits à la main (SUR_MESURE, dans
  moule.js). Les trois du collège (10 décembre 2026) sont jouées par le moule, dans l'ATELIER
  DES NOMBRES (ATELIER.md § 3 septies, src/ateliers/mondes/nombres.js) :
    parts6 « Les restes du frigo »                   : additionner deux fractions (recouper) ;
    parts7 « La moitié du tiers »                    : multiplier deux fractions (le carré) ;
    parts8 « Combien de verres dans la bouteille ? » : diviser par une fraction (les verres).

  Le fil de l'île : une fraction, c'est une part d'un tout coupé en parts égales. On ne
  compte ensemble que des parts de même taille.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---- L'atelier des nombres ---------------------------------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul : voir
// src/ateliers/mondes/nombres.js (« monde: "nombres" »). Le curseur part de là où il est posé.
function ardoise(nombres, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "nombres", vue: [320, 280], nombres, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const PAIRES = { cle: "paire", nom: "Les fractions" };
const BANDES = { cle: "fraction", nom: "La bande" };
const BOUTEILLES = { cle: "bouteille", nom: "La bouteille" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  parts6: {
    accroche: [
      "Il reste une demi-pizza d'hier et un tiers de pizza d'avant-hier.",
      "Tu mets les deux morceaux dans la même boîte. Cela fait-il une pizza entière ?",
      "Et sinon, quelle part de pizza as-tu ?",
    ],
    figure: ardoise({ mode: "somme" }, { nom: "les parts", alt: "Deux barres : la moitié de l'une coloriée, le tiers de l'autre ; dessous, la somme. Une glissière recoupe les barres en parts de même taille." }),
    pari: {
      reponses: [
        { id: "a", texte: "Deux cinquièmes : on ajoute le haut et le bas" },
        { id: "b", texte: "Cinq sixièmes : il manque un sixième" },
        { id: "c", texte: "Une pizza entière, pile" },
      ],
      bonne: "b",
      relectures: {
        a: "2/5, c'est moins qu'une demi-pizza : en ajoutant un tiers, tu aurais perdu de la pizza ! On ne compte ensemble que des parts de même taille. Recoupe les barres.",
        b: "Gagné : 5/6. Pour le voir, il faut des parts de même taille. Recoupe les barres jusqu'à ce que tout tombe juste.",
        c: "Presque, mais non : une moitié et un tiers ne font pas un tout. Recoupe les barres en parts de même taille pour voir ce qu'il manque.",
      },
    },
    gestes: [
      {
        bouton: "Recouper les parts",
        figure: ardoise({ mode: "somme" }, { nom: "les parts", alt: "Les deux barres. En sixièmes, la moitié tombe sur trois parts et le tiers sur deux." }),
        texte: "Traîne le curseur pour recouper les deux barres en parts de même taille. En sixièmes, tout tombe juste : 1/2 = 3/6 et 1/3 = 2/6. On peut enfin compter : 3/6 + 2/6 = 5/6. Il manque un sixième pour une pizza entière.",
      },
      {
        bouton: "Chercher la bonne taille",
        figure: ardoise({ mode: "somme" }, { x: 40 + (3 / 11) * 240, nom: "les parts", alt: "Les deux barres recoupées en quarts : la moitié tombe juste, le tiers non." }),
        texte: "En quarts, le tiers ne tombe pas juste ; en cinquièmes, aucun des deux. Il faut une taille de part qui convienne aux deux : un multiple commun de 2 et de 3, le dénominateur commun. Six marche, douze aussi ; six est le plus petit.",
      },
      {
        bouton: "Changer de fractions",
        figure: ardoise({ mode: "somme" }, { nom: "les parts", reglages: [PAIRES], alt: "Les barres, avec un réglage : 1/2 + 1/3, 1/4 + 2/3 ou 2/5 + 1/2." }),
        texte: "1/4 + 2/3 : en douzièmes, 3/12 + 8/12 = 11/12. 2/5 + 1/2 : en dixièmes, 4/10 + 5/10 = 9/10. Toujours la même méthode : on recoupe tout en parts de même taille, puis on compte les parts.",
      },
    ],
    aRefaire: "Plie une bande de papier en deux et colorie une moitié. Plie une autre bande, de même longueur, en trois, et colorie un tiers. Puis replie les deux bandes en six : combien de sixièmes coloriés as-tu en tout ?",
    defis: [
      {
        type: "atelier",
        consigne: "Additionne 1/4 + 2/3 : recoupe les barres pour que les parts tombent juste pour les deux.",
        figure: ardoise({ mode: "somme", paire: 2 }, { nom: "les parts", objectif: { corps: "g", mode: "arreter", mesure: { cle: "juste", min: 1 } }, alt: "Les barres de 1/4 et de 2/3, et la glissière des parts." }),
        reussi: "Oui : en douzièmes, 1/4 = 3/12 et 2/3 = 8/12, et 3/12 + 8/12 = 11/12. Douze est le plus petit nombre que 4 et 3 divisent tous les deux.",
        rate: "Cherche une taille de part qui soit à la fois des quarts et des tiers recoupés : un nombre que 4 et 3 divisent.",
      },
      {
        type: "nombre",
        consigne: "Combien font 1/3 + 1/6, en sixièmes ? Écris seulement le nombre de sixièmes.",
        attendu: 3,
        unite: "sixièmes",
        reussi: "Oui : 1/3 = 2/6, et 2/6 + 1/6 = 3/6, la moitié. On a recoupé le tiers en sixièmes avant de compter.",
        rate: "Recoupe d'abord le tiers en sixièmes : combien de sixièmes dans un tiers ? Puis ajoute le sixième.",
        indices: {
          "2": "Un tiers n'est pas un sixième : recoupé en sixièmes, il en vaut deux. Ajoute encore le sixième.",
          "9": "On n'ajoute pas les dénominateurs : ils disent la taille des parts. On compte des sixièmes.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un camarade dit : « 1/2 + 1/3 = 2/5, j'ajoute les hauts entre eux et les bas entre eux. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui, c'est la règle" },
          { id: "b", texte: "Non : 2/5 est même plus petit que 1/2" },
          { id: "c", texte: "Oui, si les pizzas ont la même taille" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est la règle de la multiplication, pas de l'addition. Ici, 2/5 est plus petit que 1/2 : ajouter un tiers aurait fait perdre de la pizza.",
          b: "Oui. 2/5 est plus petit que la moitié de départ : impossible. On n'ajoute que des parts de même taille : 3/6 + 2/6 = 5/6.",
          c: "Même avec des pizzas pareilles, 2/5 est plus petit que 1/2 : ajouter un tiers ne peut pas faire perdre de la pizza. La bonne somme est 5/6.",
        },
      },
    ],
    mots: [
      { mot: "Additionner des fractions", texte: "On recoupe tout en parts de même taille, puis on compte les parts : 1/2 + 1/3 = 3/6 + 2/6 = 5/6." },
      { mot: "Le dénominateur commun", texte: "Un nombre que tous les dénominateurs divisent : 6 pour des demis et des tiers, 12 pour des quarts et des tiers." },
      { mot: "Le piège du haut et du bas", texte: "On n'ajoute jamais les dénominateurs : ils disent la taille des parts, pas leur nombre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  parts7: {
    accroche: [
      "Il reste un tiers du gâteau dans le plat.",
      "Tu n'en veux que la moitié, pour en laisser aux autres.",
      "Quelle part du gâteau entier vas-tu manger ?",
    ],
    figure: ardoise({ mode: "produit" }, { nom: "la part prise", alt: "Un carré, le gâteau entier, avec une bande jaune d'un tiers en bas. Une glissière prend une fraction de cette bande." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un sixième du gâteau" },
        { id: "b", texte: "Un cinquième : 2 + 3" },
        { id: "c", texte: "La moitié du gâteau" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : la moitié du tiers est le sixième du gâteau. Coupe la bande pour le voir.",
        b: "On n'ajoute pas 2 et 3 : la moitié d'un tiers, c'est un tiers coupé en deux. Coupe la bande, et compte combien de fois la part tient dans le carré.",
        c: "La moitié du tiers seulement, pas du gâteau entier : c'est bien moins. Coupe la bande pour voir combien.",
      },
    },
    gestes: [
      {
        bouton: "Couper la bande",
        figure: ardoise({ mode: "produit" }, { nom: "la part prise", alt: "Le carré et sa bande d'un tiers. Le curseur colorie en bleu la moitié de la bande." }),
        texte: "La bande jaune, c'est le tiers du gâteau. Traîne le curseur jusqu'à la moitié : la part bleue est la moitié du tiers. Elle tient six fois dans le carré entier : c'est un sixième. 1/2 × 1/3 = 1/6.",
      },
      {
        bouton: "Prendre une autre part",
        figure: ardoise({ mode: "produit" }, { nom: "la part prise", alt: "Le même carré ; le curseur prend les trois quarts de la bande." }),
        texte: "Les trois quarts du tiers : 3/4 × 1/3 = 3/12 = 1/4. Pour multiplier deux fractions, on multiplie les numérateurs entre eux, et les dénominateurs entre eux. Et « de » se calcule avec × : la moitié de, les trois quarts de.",
      },
      {
        bouton: "Changer de bande",
        figure: ardoise({ mode: "produit" }, { nom: "la part prise", reglages: [BANDES], alt: "Le carré, avec un réglage : une bande d'un tiers, d'une moitié ou d'un quart." }),
        texte: "La moitié d'un quart fait 1/8 ; la moitié d'une moitié, 1/4. Multiplier par une fraction plus petite que 1, c'est rapetisser : le résultat est plus petit que chacun des deux nombres.",
      },
    ],
    aRefaire: "Plie une feuille en trois dans un sens, et colorie une des bandes. Puis plie-la en deux dans l'autre sens : la moitié de ta bande coloriée, quelle part de la feuille est-ce ? Compte les cases.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec une bande d'un quart, prends-en les deux tiers. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "produit", fraction: 4 }, { nom: "la part prise", objectif: { corps: "g", mode: "arreter", mesure: { cle: "douziemes", min: 8, max: 8 } }, alt: "Le carré et sa bande d'un quart, et la glissière." }),
        reussi: "Oui : 2/3 × 1/4 = 2/12 = 1/6. Les deux tiers d'un quart, c'est encore un sixième du carré.",
        rate: "Les deux tiers, c'est huit douzièmes : avance le curseur jusqu'à 8/12.",
      },
      {
        type: "nombre",
        consigne: "Un tiers des élèves déjeunent à la cantine, et la moitié d'entre eux prennent un dessert. Quelle part de la classe prend un dessert ? Écris le dénominateur : 1 sur combien ?",
        attendu: 6,
        reussi: "Oui : la moitié du tiers, 1/2 × 1/3 = 1/6. Dans une classe de 24, 8 à la cantine, 4 au dessert.",
        rate: "La moitié du tiers : on multiplie les deux fractions, 1/2 × 1/3.",
        indices: {
          "5": "Tu as additionné 2 et 3. La moitié du tiers se calcule en multipliant : 2 × 3.",
          "3": "C'est la part qui déjeune à la cantine. La moitié d'entre eux, c'est moins.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On multiplie 12 par 1/2. Le résultat est-il plus grand que 12 ?",
        reponses: [
          { id: "a", texte: "Oui : multiplier agrandit toujours" },
          { id: "b", texte: "Non : c'est 6, la moitié de 12" },
          { id: "c", texte: "Ni plus ni moins : c'est 12" },
        ],
        bonne: "b",
        relectures: {
          a: "Multiplier agrandit seulement par un nombre plus grand que 1. 12 × 1/2, c'est la moitié de 12 : 6.",
          b: "Oui. Multiplier par 1/2, c'est prendre la moitié. Par une fraction plus petite que 1, le résultat rapetisse.",
          c: "Seul × 1 laisse 12 tel quel. × 1/2 prend la moitié : 6.",
        },
      },
    ],
    mots: [
      { mot: "Multiplier deux fractions", texte: "On multiplie les numérateurs entre eux, et les dénominateurs entre eux : 1/2 × 1/3 = 1/6." },
      { mot: "« De », c'est « fois »", texte: "La moitié du tiers, les trois quarts de 20 : « de » se calcule avec le signe ×." },
      { mot: "Rapetisser", texte: "Multiplier par une fraction plus petite que 1 donne un résultat plus petit : la moitié de quelque chose est plus petite que lui." },
    ],
  },

  // -------------------------------------------------------------------------------------
  parts8: {
    accroche: [
      "Une bouteille de deux litres de jus, et des verres d'un quart de litre.",
      "Tu remplis les verres un à un, jusqu'à la dernière goutte.",
      "Combien de verres peux-tu remplir ?",
    ],
    figure: ardoise({ mode: "division" }, { x: 160, nom: "le verre", alt: "Une bouteille de 2 litres et une rangée de verres pleins. Une glissière choisit la taille des verres, d'un huitième de litre à un litre." }),
    pari: {
      reponses: [
        { id: "a", texte: "8 verres" },
        { id: "b", texte: "Un demi-verre : 2 × 1/4" },
        { id: "c", texte: "4 verres" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : quatre verres par litre, huit pour deux litres. Change la taille des verres pour voir la règle.",
        b: "2 × 1/4, c'est le quart de 2 litres : un demi-litre, pas un nombre de verres. On cherche combien de quarts tiennent dans 2 : c'est une division.",
        c: "Quatre verres, c'est pour un seul litre. La bouteille en contient deux : huit verres.",
      },
    },
    gestes: [
      {
        bouton: "Remplir les verres",
        figure: ardoise({ mode: "division" }, { x: 160, nom: "le verre", alt: "La bouteille de 2 litres et huit verres d'un quart de litre." }),
        texte: "Avec des verres d'un quart de litre, chaque litre en remplit quatre : 2 litres, 8 verres. Diviser 2 par 1/4, c'est compter combien de quarts tiennent dans 2 : 2 ÷ 1/4 = 8.",
      },
      {
        bouton: "Changer de verre",
        figure: ardoise({ mode: "division" }, { x: 160, nom: "le verre", alt: "La bouteille ; la glissière change la taille des verres, et leur nombre change avec elle." }),
        texte: "Des verres d'un demi-litre : 2 ÷ 1/2 = 4. D'un huitième : 2 ÷ 1/8 = 16. Plus le verre est petit, plus il y en a. Diviser par une fraction, c'est multiplier par la fraction retournée : 2 ÷ 1/4 = 2 × 4.",
      },
      {
        bouton: "Changer de bouteille",
        figure: ardoise({ mode: "division" }, { x: 160, nom: "le verre", reglages: [BOUTEILLES], alt: "La bouteille, avec un réglage : 2 L, 1 L ou 3 L." }),
        texte: "Une bouteille de 3 litres et des verres d'un tiers : 3 ÷ 1/3 = 3 × 3 = 9 verres. Diviser par un nombre plus petit que 1 donne un résultat plus grand que le nombre de départ.",
      },
    ],
    aRefaire: "Avec une bouteille d'un litre d'eau et un verre de 20 cL (un cinquième de litre), compte combien de verres tu remplis. Puis vérifie le calcul : 1 ÷ 1/5 = 1 × 5.",
    defis: [
      {
        type: "atelier",
        consigne: "Une bouteille de 3 litres : choisis la taille de verre qui donne exactement 9 verres. Lâche le curseur au bon endroit.",
        figure: ardoise({ mode: "division", bouteille: 3 }, { x: 160, nom: "le verre", objectif: { corps: "g", mode: "arreter", mesure: { cle: "verres", min: 9, max: 9 } }, alt: "La bouteille de 3 litres, les verres, et la glissière de leur taille." }),
        reussi: "Oui : 3 ÷ 1/3 = 3 × 3 = 9. Chaque litre remplit trois verres d'un tiers.",
        rate: "Neuf verres pour trois litres, c'est trois verres par litre : cherche le verre qui tient trois fois dans un litre.",
      },
      {
        type: "nombre",
        consigne: "Combien de demi-heures y a-t-il dans 5 heures ?",
        attendu: 10,
        unite: "demi-heures",
        reussi: "Oui : 5 ÷ 1/2 = 5 × 2 = 10. Chaque heure contient deux demi-heures.",
        rate: "On compte combien de demi-heures tiennent dans 5 heures : 5 ÷ 1/2.",
        indices: {
          "2.5": "Tu as pris la moitié de 5. On compte des demi-heures : il y en a deux par heure.",
          "5": "C'est le nombre d'heures. Chaque heure contient deux demi-heures.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Diviser 6 par 1/2, c'est…",
        reponses: [
          { id: "a", texte: "3 : la moitié de 6" },
          { id: "b", texte: "12 : le nombre de demis dans 6" },
          { id: "c", texte: "6,5" },
        ],
        bonne: "b",
        relectures: {
          a: "La moitié de 6, c'est 6 × 1/2 ou 6 ÷ 2. Diviser par 1/2, c'est compter les demis dans 6 : douze.",
          b: "Oui : 6 ÷ 1/2 = 6 × 2 = 12. Diviser par un demi, c'est doubler.",
          c: "On n'ajoute pas : on compte combien de demis tiennent dans 6. Il y en a douze.",
        },
      },
    ],
    mots: [
      { mot: "Diviser par une fraction", texte: "C'est compter combien de fois elle tient : 2 ÷ 1/4 = 8, huit quarts dans deux." },
      { mot: "La fraction retournée", texte: "Diviser par une fraction, c'est multiplier par la fraction retournée : ÷ 1/4, c'est × 4 ; ÷ 2/3, c'est × 3/2." },
      { mot: "Agrandir en divisant", texte: "Diviser par un nombre plus petit que 1 donne un résultat plus grand que le nombre de départ." },
    ],
  },
};
