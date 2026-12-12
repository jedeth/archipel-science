/*
  ÎLE « LA MÊME RECETTE » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  =========================================================================
  Trois étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    recette1 « Des crêpes pour douze » : adapter une recette au nombre d'invités ;
    recette2 « Le nombre caché »       : trouver le nombre qui remplit toute une ligne ;
    recette3 « La carte au 1/25 000 »  : passer d'une longueur sur la carte à une distance.
  Et cinq étapes du collège (10 décembre 2026), jouées dans l'ATELIER DES NOMBRES
  (src/ateliers/mondes/nombres.js) :
    recette4 « La quatrième case »            : la quatrième proportionnelle (le prix des pommes) ;
    recette5 « Vingt pour cent de plus »      : appliquer un pourcentage ;
    recette6 « Les soldes qui mentent »       : enchaîner deux pourcentages ;
    recette7 « Le lièvre et le chronomètre »  : la vitesse moyenne ;
    recette8 « La droite qui passe par zéro » : la fonction linéaire (et l'affine, pour comparer).
  Et une étape de la seconde (8 décembre 2026), jouée dans l'ATELIER DES RÉELS
  (src/ateliers/mondes/reels.js) :
    recette9 « Le chemin du retour » : le taux d'évolution, l'évolution réciproque, les hausses
                                       qui se suivent.

  Le fil de l'île : deux quantités qui avancent ensemble se rangent dans un tableau de deux
  lignes. On passe d'une ligne à l'autre en multipliant, toujours par le même nombre.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departSurLaGlissiere } from "../../../ateliers/mondes/reels.js";

// Le tableau de la recette des crêpes : ce qu'il faut pour 4, et ce qu'on sait déjà pour 12.
function recette(pour12, surligner = [], alt = "La recette des crêpes, pour 4 personnes et pour 12") {
  return {
    type: "tableau",
    entetes: ["La recette", "Pour 4", "Pour 12"],
    lignes: [
      ["Œufs", "2", pour12[0]],
      ["Farine", "100 g", pour12[1]],
      ["Lait", "20 cl", pour12[2]],
      ["Cuisson d'une crêpe", "2 min", pour12[3]],
    ],
    surligner,
    alt,
  };
}

// Un saladier pour 4 personnes, avec ses 2 œufs posés au-dessus. « x » : son milieu.
function saladier(x) {
  return `
        <ellipse class="c" cx="${x - 11}" cy="24" rx="8" ry="10.5"/>
        <ellipse class="c" cx="${x + 11}" cy="24" rx="8" ry="10.5"/>
        <path class="q" d="M${x - 36} 46h72q-4 40 -36 40q-32 0 -36 -40z"/>
        <text class="gras" x="${x}" y="108" text-anchor="middle">pour 4</text>`;
}

// L'ardoise du marchand de pommes : les kilos, le prix en euros, et parfois le calcul.
function ardoise(prixDe7, calculs = null, surligner = [], alt = "L'ardoise du marchand : le prix de 2 kg, de 3 kg et de 5 kg de pommes") {
  const lignes = [["Euros", "6", "9", "15", prixDe7]];
  if (calculs !== null) lignes.push(["Calcul", ...calculs]);
  return { type: "tableau", entetes: ["Kilos", "2", "3", "5", "7"], lignes, surligner, alt };
}

// La règle posée sur la carte, de 0 à 4 cm (40 points par centimètre). « y » : son bord du haut.
function regle(y) {
  const traits = [0, 1, 2, 3, 4].map((cm) => `
        <line class="t fin" x1="${60 + 40 * cm}" y1="${y}" x2="${60 + 40 * cm}" y2="${y + 11}"/>
        <text class="${cm === 4 ? "gras rouge" : "petit"}" x="${60 + 40 * cm}" y="${y + 25}" text-anchor="middle">${cm}</text>`).join("");
  return `
        <rect class="jaune" x="46" y="${y}" width="212" height="30" rx="3"/>${traits}
        <text class="petit doux" x="243" y="${y + 25}" text-anchor="middle">cm</text>`;
}

// ---- L'atelier des nombres (recette4 à recette8) ----------------------------------------
// Un curseur qu'on traîne sur une glissière, un compteur qui écrit le calcul, un graphique ou
// des barres : voir src/ateliers/mondes/nombres.js (« monde: "nombres" »).
function etalage(nombres, { x = 40, nom = "le curseur", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "nombres", vue: [320, 280], nombres, corps: [{ id: "g", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const TARIFS = { cle: "tarif", nom: "Le kilo" };
const FORFAITS = { cle: "forfait", nom: "L'entrée" };
const HAUSSES = { cle: "hausse", nom: "La hausse" };
const PARCOURS = { cle: "parcours", nom: "La course" };

// ---- L'atelier des réels (recette9) --------------------------------------------------------
// Un curseur sur une glissière : la remise, en pourcentage (mode « evolution »), ou le nombre de
// hausses à la suite (mode « suite »). « depart » : la valeur où le curseur part ;
// departSurLaGlissiere (dans reels.js) la place.
function evolution(donnee, { depart = 0, reglages, objectif, alt }) {
  const { x, y } = departSurLaGlissiere(donnee, depart);
  const nom = donnee.mode === "evolution" ? "la remise" : "n";
  const figure = { type: "atelier", monde: "reels", vue: [320, 280], reels: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_MONTEE = { cle: "montee", nom: "La hausse" };

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  recette1: {
    accroche: [
      "La recette des crêpes est écrite pour 4 personnes : 2 œufs, 100 g de farine, 20 cl de lait. Chaque crêpe cuit 2 minutes dans la poêle.",
      "Ce soir, vous êtes 12 à table.",
      "Que faut-il changer dans la recette ?",
    ],
    figure: recette(["?", "?", "?", "?"], [], "La recette pour 4 personnes : 2 œufs, 100 g de farine, 20 cl de lait, 2 minutes de cuisson par crêpe. La colonne pour 12 personnes est à remplir."),
    pari: {
      reponses: [
        { id: "a", texte: "Ajouter 8 partout : il y a 8 invités de plus" },
        { id: "b", texte: "Multiplier les ingrédients par 3, garder les 2 minutes" },
        { id: "c", texte: "Tout multiplier par 3, même les 2 minutes de cuisson" },
      ],
      bonne: "b",
      relectures: {
        a: "Il y a bien 8 invités de plus. Mais ajouter 8 partout donnerait 10 œufs pour 108 g de farine : ce ne serait plus la même pâte. Douze, c'est trois fois quatre : on multiplie chaque ingrédient par 3.",
        b: "Gagné. Douze, c'est trois fois quatre : il faut trois fois plus de chaque ingrédient. Et chaque crêpe cuit toujours 2 minutes.",
        c: "Pour les ingrédients, tu as raison : on multiplie par 3. Mais une crêpe laissée 6 minutes dans la poêle serait brûlée. Chaque crêpe cuit 2 minutes, qu'on soit 4 ou 12.",
      },
    },
    gestes: [
      {
        bouton: "Préparer trois saladiers",
        figure: {
          type: "dessin",
          vue: [300, 120],
          alt: "Trois saladiers côte à côte, chacun pour 4 personnes, avec 2 œufs au-dessus de chacun.",
          svg: saladier(55) + saladier(150) + saladier(245),
        },
        texte: "Douze invités, c'est trois tablées de quatre. On peut faire trois fois la recette : 2 œufs, encore 2 œufs, encore 2 œufs. En tout, 3 × 2 = 6 œufs.",
      },
      {
        bouton: "Remplir la colonne pour 12",
        figure: recette(["6", "300 g", "60 cl", "?"], [[0, 2], [1, 2], [2, 2]], "La recette pour 12 : 6 œufs, 300 g de farine, 60 cl de lait. La case de la cuisson reste à remplir."),
        texte: "Même calcul pour chaque ingrédient : 3 × 100 g = 300 g de farine, 3 × 20 cl = 60 cl de lait. Trois fois plus d'invités, trois fois plus de chaque ingrédient.",
      },
      {
        bouton: "Cuire une crêpe",
        figure: recette(["6", "300 g", "60 cl", "2 min"], [[3, 2]], "La recette pour 12 : 6 œufs, 300 g de farine, 60 cl de lait. La cuisson d'une crêpe reste à 2 minutes."),
        texte: "Dans la poêle, une crêpe est toujours aussi fine : elle cuit 2 minutes, comme avant. Il y a seulement plus de crêpes à cuire. Le temps de cuisson d'une crêpe ne suit pas le nombre d'invités.",
      },
    ],
    aRefaire: "Choisis une recette écrite pour 4 personnes. Récris la liste des ingrédients pour 8 personnes, puis pour 2. Si tu la cuisines, fais-le avec un adulte.",
    defis: [
      {
        type: "nombre",
        consigne: "Un gâteau pour 6 personnes demande 3 œufs. Combien d'œufs faut-il pour le même gâteau, prévu pour 12 personnes ?",
        figure: { type: "tableau", entetes: ["Personnes", "6", "12"], lignes: [["Œufs", "3", "?"]], surligner: [[0, 2]], alt: "Un tableau : pour 6 personnes, 3 œufs ; pour 12 personnes, un point d'interrogation." },
        attendu: 6,
        unite: "œufs",
        reussi: "Oui : 12 personnes, c'est deux fois 6. Il faut deux fois plus d'œufs : 2 × 3 = 6.",
        rate: "Combien de fois 6 personnes dans 12 personnes ? Il faut autant de fois les 3 œufs.",
        indices: {
          "9": "Tu as ajouté 6 œufs, parce qu'il y a 6 personnes de plus. Cherche plutôt combien de fois plus de personnes il y a, et multiplie les œufs par ce nombre.",
          "36": "Tu as multiplié 3 par 12. Mais on ne passe pas de 1 personne à 12 : on passe de 6 à 12. Combien de fois plus ?",
        },
      },
      {
        type: "choix",
        consigne: "Une mousse au chocolat pour 8 personnes demande 6 œufs et 200 g de chocolat. Ce soir, vous n'êtes que 4. Quelle liste est la bonne ?",
        reponses: [
          { id: "a", texte: "2 œufs et 196 g de chocolat" },
          { id: "b", texte: "3 œufs et 200 g de chocolat" },
          { id: "c", texte: "3 œufs et 100 g de chocolat" },
        ],
        bonne: "c",
        relectures: {
          a: "Tu as enlevé 4 partout, parce qu'il y a 4 personnes de moins. Mais 4, c'est la moitié de 8 : il faut la moitié de chaque ingrédient.",
          b: "Les œufs sont justes : la moitié de 6. Mais le chocolat doit suivre lui aussi, sinon la mousse n'a plus le même goût.",
          c: "Oui. Deux fois moins de personnes, deux fois moins de chaque ingrédient : 3 œufs et 100 g de chocolat.",
        },
      },
      {
        type: "cocher",
        consigne: "Une classe part pique-niquer. L'an dernier, il y avait 10 élèves. Cette année, ils sont 30. Coche tout ce qu'il faut prévoir trois fois plus grand que l'an dernier.",
        elements: [
          { id: "a", texte: "Le nombre de sandwichs" },
          { id: "b", texte: "La longueur du chemin jusqu'au parc" },
          { id: "c", texte: "Le nombre de pommes pour le dessert" },
          { id: "d", texte: "Le temps de cuisson d'un œuf dur" },
          { id: "e", texte: "Le nombre de gobelets" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Les sandwichs, les pommes et les gobelets suivent le nombre d'élèves. Le chemin n'est pas plus long, et un œuf dur ne cuit pas plus longtemps parce qu'on est plus nombreux.",
        rate: "Pas tout à fait. Pour chaque ligne, demande-toi : est-ce que ça dépend du nombre d'élèves ?",
      },
    ],
    mots: [
      { mot: "Proportionnel", texte: "Deux quantités sont proportionnelles quand elles se multiplient ensemble : trois fois plus d'invités, trois fois plus de farine." },
      { mot: "Multiplier, pas ajouter", texte: "Passer de 4 à 12 invités, ce n'est pas « plus 8 », c'est « fois 3 ». On multiplie chaque ingrédient par le même nombre." },
      { mot: "Ce qui ne suit pas", texte: "Tout n'est pas proportionnel au nombre d'invités. Le temps de cuisson d'une crêpe reste le même." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette2: {
    accroche: [
      "Au marché, l'ardoise du marchand donne le prix des pommes : 2 kg pour 6 €, 3 kg pour 9 €, 5 kg pour 15 €.",
      "Tu veux 7 kg de pommes. Cette quantité n'est pas sur l'ardoise.",
      "Combien vas-tu payer ?",
    ],
    figure: ardoise("?", null, [[0, 4]], "L'ardoise du marchand : 2 kg pour 6 euros, 3 kg pour 9 euros, 5 kg pour 15 euros. Le prix de 7 kg manque."),
    pari: {
      reponses: [
        { id: "a", texte: "17 € : 2 kg de plus que 5 kg, donc 2 € de plus" },
        { id: "b", texte: "On ne peut pas savoir : 7 kg n'est pas sur l'ardoise" },
        { id: "c", texte: "21 €" },
      ],
      bonne: "c",
      relectures: {
        a: "Tu as ajouté 2 € pour 2 kg de plus. Mais sur cette ardoise, chaque kilo coûte 3 € : 2 kg de plus, c'est 6 € de plus. On arrive à 21 €.",
        b: "7 kg n'est pas écrit, c'est vrai. Mais l'ardoise cache un nombre : chaque prix vaut 3 fois le nombre de kilos. Avec lui, on trouve le prix de 7 kg : 21 €.",
        c: "Gagné. Chaque prix vaut 3 fois le nombre de kilos, et 7 × 3 = 21.",
      },
    },
    gestes: [
      {
        bouton: "Comparer le haut et le bas",
        figure: ardoise("?", ["2 × 3", "3 × 3", "5 × 3", "7 × ?"], [], "L'ardoise avec une ligne de calcul : 6, c'est 2 fois 3 ; 9, c'est 3 fois 3 ; 15, c'est 5 fois 3."),
        texte: "6, c'est 2 × 3. 9, c'est 3 × 3. 15, c'est 5 × 3. Dans chaque colonne, le même nombre fait passer du haut au bas : 3. C'est le prix d'un kilo de pommes.",
      },
      {
        bouton: "Remplir la case des 7 kg",
        figure: ardoise("21", ["2 × 3", "3 × 3", "5 × 3", "7 × 3"], [[0, 4], [1, 4]], "L'ardoise complétée : 7 kg coûtent 21 euros, car 7 fois 3 font 21."),
        texte: "7 × 3 = 21. Tu paieras 21 €. Avec ce seul nombre, 3, on remplit toute la ligne des prix, pour n'importe quelle quantité de pommes.",
      },
      {
        bouton: "Chercher dans la recette des crêpes",
        figure: { type: "tableau", entetes: ["Personnes", "4", "8", "12"], lignes: [["Œufs", "2", "4", "6"]], alt: "La recette des crêpes : 2 œufs pour 4 personnes, 4 œufs pour 8, 6 œufs pour 12." },
        texte: "Le nombre caché peut être plus petit que 1. Dans la recette des crêpes, il faut 2 œufs pour 4 personnes, 4 pour 8, 6 pour 12. Chaque fois, 4 × 0,5 = 2, 8 × 0,5 = 4, 12 × 0,5 = 6 : œufs = 0,5 × personnes. Multiplier par 0,5, c'est prendre la moitié.",
      },
    ],
    aRefaire: "Sur un ticket de caisse ou une étiquette de marché, cherche un prix au kilo. C'est un nombre caché : sers-t'en pour calculer le prix de 2 kg, puis de 10 kg.",
    defis: [
      {
        type: "nombre",
        consigne: "Voici le prix des cahiers. Par quel nombre multiplie-t-on chaque case du haut pour obtenir la case du bas ?",
        figure: { type: "tableau", entetes: ["Cahiers", "2", "3", "5"], lignes: [["Prix (€)", "8", "12", "20"]], alt: "Un tableau : 2 cahiers pour 8 euros, 3 cahiers pour 12 euros, 5 cahiers pour 20 euros." },
        attendu: 4,
        reussi: "Oui : 2 × 4 = 8, 3 × 4 = 12, 5 × 4 = 20. Le nombre caché est 4 : c'est le prix d'un cahier.",
        rate: "Prends la première colonne : 2 fois combien font 8 ? Vérifie ensuite que ton nombre marche aussi pour les deux autres colonnes.",
        indices: {
          "6": "6, c'est ce qu'on ajoute à 2 pour faire 8. Mais essaie sur la colonne suivante : 3 + 6 ne fait pas 12. Cherche une multiplication.",
          "0.25": "Tu es parti du bas pour aller vers le haut. On cherche le nombre qui fait passer du haut au bas : 2 fois combien font 8 ?",
        },
      },
      {
        type: "nombre",
        consigne: "Trouve le nombre caché de ce tableau, puis sers-t'en : combien coûtent 10 baguettes ?",
        figure: { type: "tableau", entetes: ["Baguettes", "2", "4", "10"], lignes: [["Prix (€)", "3", "6", "?"]], surligner: [[0, 3]], alt: "Un tableau : 2 baguettes pour 3 euros, 4 baguettes pour 6 euros, et le prix de 10 baguettes à trouver." },
        attendu: 15,
        unite: "€",
        reussi: "Oui. Le nombre caché est 1,5, car 2 × 1,5 = 3 et 4 × 1,5 = 6. Donc 10 × 1,5 = 15 €.",
        rate: "Cherche d'abord le prix d'une seule baguette : c'est la moitié de 3 €. Ensuite, multiplie.",
        indices: {
          "11": "Tu as ajouté 1, comme pour passer de 2 à 3. Mais de 4 à 6, on ajoute 2 : ce n'est pas une addition. Cherche le nombre qui multiplie.",
          "12": "Tu as ajouté 2, comme pour passer de 4 à 6. Mais de 2 à 3, on ajoute 1 : ce n'est pas une addition. Cherche le nombre qui multiplie.",
          "1.5": "1,5 est bien le nombre caché. Sers-t'en maintenant : combien font 10 × 1,5 ?",
        },
      },
      {
        type: "choix",
        consigne: "Un enfant a 2 ans, sa grande sœur en a 6. Le tableau suit leurs âges au fil des années. Un même nombre multiplie-t-il chaque case du haut pour donner la case du bas ?",
        figure: { type: "tableau", entetes: ["Âge de l'enfant", "2", "4", "10"], lignes: [["Âge de sa sœur", "6", "8", "14"]], alt: "Un tableau : quand l'enfant a 2 ans, sa sœur en a 6 ; à 4 ans, elle en a 8 ; à 10 ans, elle en a 14." },
        reponses: [
          { id: "a", texte: "Oui, c'est 3 : 2 × 3 = 6" },
          { id: "b", texte: "Oui, c'est 4 : il marche dans chaque colonne" },
          { id: "c", texte: "Non : ici on ajoute 4, on ne multiplie pas" },
        ],
        bonne: "c",
        relectures: {
          a: "3 marche pour la première colonne, mais pas pour la suivante : 4 × 3 = 12, et la sœur a 8 ans. Un nombre caché doit marcher dans toutes les colonnes.",
          b: "4 revient bien dans chaque colonne, mais on l'ajoute : 2 + 4, 4 + 4, 10 + 4. Ce n'est pas une multiplication. Les deux âges ne sont pas proportionnels.",
          c: "Oui. La sœur a toujours 4 ans de plus : c'est une addition. Aucun nombre ne multiplie à la fois 2 pour donner 6 et 4 pour donner 8.",
        },
      },
    ],
    mots: [
      { mot: "Coefficient de proportionnalité", texte: "C'est le nom du nombre caché. On multiplie chaque case du haut par lui pour obtenir la case du bas." },
      { mot: "Comment le trouver", texte: "On divise une case du bas par la case du haut : 6 ÷ 2 = 3. Puis on vérifie qu'il marche dans les autres colonnes." },
      { mot: "Un nombre à virgule aussi", texte: "Le coefficient peut être plus petit que 1. Œufs = 0,5 × personnes : multiplier par 0,5, c'est prendre la moitié." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette3: {
    accroche: [
      "Tu prépares une randonnée. Sur la carte, tu poses ta règle : le refuge est à 4 cm du parking.",
      "Dans un coin de la carte, il est écrit : 1/25 000.",
      "À quelle distance du parking est le refuge, en vrai ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 140],
      alt: "Une carte marquée 1/25 000. Une règle posée entre le parking et le refuge mesure 4 centimètres.",
      svg: `
        <rect class="c" x="8" y="8" width="284" height="124" rx="6"/>
        <text class="gras" x="150" y="30" text-anchor="middle">1/25 000</text>
        <line class="d" x1="74" y1="70" x2="206" y2="70"/>
        <rect class="bleu" x="48" y="58" width="24" height="24" rx="4"/>
        <text class="gras blanc" x="60" y="75" text-anchor="middle">P</text>
        <rect class="q" x="209" y="64" width="22" height="18"/>
        <polygon class="rouge" points="204,64 220,50 236,64"/>
        <text class="petit" x="60" y="50" text-anchor="middle">parking</text>
        <text class="petit" x="220" y="42" text-anchor="middle">refuge</text>` + regle(92),
    },
    pari: {
      reponses: [
        { id: "a", texte: "À 1 km" },
        { id: "b", texte: "À 4 km : 1 cm pour 1 km" },
        { id: "c", texte: "À 25 km : c'est écrit 25 000" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sur cette carte, 1 cm vaut 250 m. Quatre fois 250 m, cela fait 1 000 m : 1 km.",
        b: "1 cm pour 1 km, c'est simple à retenir, mais ce n'est pas l'échelle de cette carte. Ici, 1 cm vaut 25 000 cm, soit 250 m. Il faut 4 cm pour faire 1 km.",
        c: "25 000, ce sont des centimètres de terrain pour 1 seul centimètre de carte. Et 25 000 cm ne font que 250 m. Avec 4 cm sur la carte, on arrive à 1 km.",
      },
    },
    gestes: [
      {
        bouton: "Lire le coin de la carte",
        figure: { type: "tableau", entetes: ["Sur la carte", "Sur le terrain"], lignes: [["1 cm", "25 000 cm"]], alt: "Un tableau : 1 centimètre sur la carte vaut 25 000 centimètres sur le terrain." },
        texte: "1/25 000 veut dire que tout est dessiné 25 000 fois plus petit qu'en vrai. 1 cm sur la carte, c'est 25 000 cm sur le terrain.",
      },
      {
        bouton: "Passer des centimètres aux mètres",
        figure: { type: "tableau", entetes: ["Sur la carte", "Sur le terrain"], lignes: [["1 cm", "25 000 cm"], ["1 cm", "250 m"]], surligner: [[1, 1]], alt: "Le même tableau, avec une ligne de plus : 1 centimètre sur la carte vaut 250 mètres sur le terrain." },
        texte: "Personne ne marche en centimètres. Il faut 100 cm pour faire 1 m, donc 25 000 cm font 250 m. Chaque centimètre de la carte vaut 250 m de terrain.",
      },
      {
        bouton: "Avancer le long de la règle",
        figure: {
          type: "dessin",
          vue: [300, 124],
          alt: "La règle de 0 à 4 centimètres. Au-dessus de chaque centimètre, un saut de 250 mètres, du parking jusqu'au refuge.",
          svg: `
            <path class="t t-accent" d="M60 64Q80 34 100 64"/>
            <path class="t t-accent" d="M100 64Q120 34 140 64"/>
            <path class="t t-accent" d="M140 64Q160 34 180 64"/>
            <path class="t t-accent" d="M180 64Q200 34 220 64"/>
            <text class="petit gras" x="80" y="22" text-anchor="middle">250 m</text>
            <text class="petit gras" x="120" y="38" text-anchor="middle">250 m</text>
            <text class="petit gras" x="160" y="22" text-anchor="middle">250 m</text>
            <text class="petit gras" x="200" y="38" text-anchor="middle">250 m</text>` + regle(68) + `
            <text class="petit" x="60" y="114" text-anchor="middle">parking</text>
            <text class="petit" x="220" y="114" text-anchor="middle">refuge</text>`,
        },
        texte: "Quatre centimètres, quatre sauts de 250 m : 4 × 250 m = 1 000 m. Le refuge est à 1 km du parking, à vol d'oiseau. Sur cette carte, il faut 4 cm pour faire 1 km.",
      },
    ],
    aRefaire: "Sur une carte de randonnée au 1/25 000, mesure avec ta règle l'écart entre deux lieux que tu connais. Compte 250 m par centimètre, et compare avec ce que tu imaginais.",
    defis: [
      {
        type: "nombre",
        consigne: "Sur la même carte au 1/25 000, le lac est à 2 cm du refuge. Quelle distance les sépare sur le terrain, en mètres ?",
        attendu: 500,
        unite: "m",
        reussi: "Oui : 2 cm sur la carte, c'est 2 × 250 m = 500 m sur le terrain.",
        rate: "Rappelle-toi ce que vaut 1 cm sur cette carte, en mètres. Puis compte 2 cm.",
        indices: {
          "2": "2, c'est le nombre de centimètres sur la carte. Sur le terrain, chacun de ces centimètres vaut 250 m.",
          "2000": "Tu as compté 1 km pour 1 cm. Sur cette carte, 1 cm ne vaut que 250 m.",
          "50000": "C'est juste, mais en centimètres. Change d'unité : il faut 100 cm pour faire 1 m.",
        },
      },
      {
        type: "nombre",
        consigne: "Toujours au 1/25 000. Le sommet est à 3 km du parking, à vol d'oiseau. Combien de centimètres les séparent sur la carte ?",
        attendu: 12,
        unite: "cm",
        reussi: "Oui : il faut 4 cm pour chaque kilomètre. Pour 3 km, 3 × 4 = 12 cm.",
        rate: "Sur cette carte, combien de centimètres faut-il pour faire 1 km ? Compte ensuite 3 km.",
        indices: {
          "3": "Ce serait vrai si 1 cm valait 1 km. Sur cette carte, il faut 4 cm pour faire 1 km.",
          "750": "Tu as multiplié 3 par 250. Mais on cherche des centimètres de carte : il en faut 4 pour chaque kilomètre.",
        },
      },
      {
        type: "choix",
        consigne: "Tu changes de carte. Celle-ci est au 1/50 000. La plage y est à 4 cm du camping. Quelle distance les sépare en vrai ?",
        reponses: [
          { id: "a", texte: "1 km : 4 cm font toujours 1 km" },
          { id: "b", texte: "2 km" },
          { id: "c", texte: "4 km : 1 cm pour 1 km" },
        ],
        bonne: "b",
        relectures: {
          a: "4 cm pour 1 km, c'était vrai au 1/25 000. Cette carte a une autre échelle : 1 cm y vaut 50 000 cm, soit 500 m. Refais le compte.",
          b: "Oui. Au 1/50 000, 1 cm vaut 50 000 cm, soit 500 m. Quatre fois 500 m : 2 000 m, donc 2 km.",
          c: "1 cm ne vaut pas 1 km ici non plus. Au 1/50 000, 1 cm vaut 50 000 cm. Combien de mètres cela fait-il ?",
        },
      },
    ],
    mots: [
      { mot: "L'échelle", texte: "Elle dit combien de fois la carte est plus petite que le terrain. Au 1/25 000, tout est dessiné 25 000 fois plus petit." },
      { mot: "La même unité, puis on change", texte: "L'échelle compare deux longueurs dans la même unité : 1 cm pour 25 000 cm. Ensuite on passe aux mètres : 25 000 cm = 250 m." },
      { mot: "À chaque carte la sienne", texte: "Sur une autre carte, l'échelle change : au 1/50 000, 1 cm vaut 500 m. On lit toujours l'échelle avant de mesurer." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier des nombres, les tableaux et les pourcentages
  // =====================================================================================
  recette4: {
    accroche: [
      "Au marché, 3 kg de pommes coûtent 7,20 €. Tu en veux 5 kg.",
      "5 n'est ni le double ni le triple de 3 : impossible de compter de tête.",
      "Quel calcul remplit la case vide à tous les coups ?",
    ],
    figure: etalage({ mode: "prix" }, { nom: "la masse", alt: "Un graphique du prix selon la masse des pommes, une droite qui part de zéro, et un point rouge. Une glissière choisit la masse, de 0 à 10 kg." }),
    pari: {
      reponses: [
        { id: "a", texte: "5 × 7,20 ÷ 3" },
        { id: "b", texte: "7,20 + 5 − 3" },
        { id: "c", texte: "7,20 × 5" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 5 × 7,20 ÷ 3 = 12 €. On peut aussi passer par le prix d'un kilo. Pèse les pommes pour le voir.",
        b: "On n'ajoute pas des kilos à des euros : le prix est proportionnel à la masse. Pèse les pommes pour trouver le calcul.",
        c: "7,20 €, c'est le prix de 3 kg, pas d'un seul : 7,20 × 5 serait le prix de 15 kg. Pèse les pommes.",
      },
    },
    gestes: [
      {
        bouton: "Peser les pommes",
        figure: etalage({ mode: "prix" }, { nom: "la masse", alt: "Le graphique. Quand la masse monte, le point glisse sur la droite et le prix suit." }),
        texte: "Traîne la masse : 3 kg font 7,20 €, donc 1 kg fait 7,20 ÷ 3 = 2,40 €, et 5 kg font 5 × 2,40 = 12 €. Le prix est proportionnel à la masse : passer par le prix d'un kilo marche à tous les coups.",
      },
      {
        bouton: "Croiser les produits",
        figure: etalage({ mode: "prix" }, { x: 160, nom: "la masse", alt: "Le graphique, le point posé sur 5 kg et 12 €." }),
        texte: "Dans le tableau, 3 kg pour 7,20 €, et 5 kg pour une case vide : elle vaut 5 × 7,20 ÷ 3 = 12. Et les produits en croix sont égaux : 3 × 12 = 5 × 7,20 = 36. C'est la quatrième proportionnelle.",
      },
    ],
    aRefaire: "Sur un ticket de caisse ou une étiquette du marché, trouve un prix au kilo. Calcule le prix de 250 g, puis de 1,5 kg. Vérifie chaque fois avec les produits en croix.",
    defis: [
      {
        type: "atelier",
        consigne: "À 2,40 € le kilo, achète exactement 18 € de pommes. Lâche le curseur sur la bonne masse.",
        figure: etalage({ mode: "prix" }, { nom: "la masse", objectif: { corps: "g", mode: "arreter", mesure: { cle: "prix", min: 17.99, max: 18.01 } }, alt: "Le graphique du prix des pommes et la glissière de la masse." }),
        reussi: "Oui : 18 ÷ 2,40 = 7,5 kg. Ou par les produits en croix : 7,5 × 7,20 ÷ 3 = 18.",
        rate: "Combien de fois 2,40 € dans 18 € ? C'est le nombre de kilos.",
      },
      {
        type: "nombre",
        consigne: "4 cahiers coûtent 6 €. Combien coûtent 10 cahiers ?",
        attendu: 15,
        unite: "€",
        reussi: "Oui : un cahier coûte 6 ÷ 4 = 1,50 €, et 10 cahiers 15 €. Ou bien 10 × 6 ÷ 4 = 15.",
        rate: "Passe par le prix d'un cahier : 6 ÷ 4. Puis multiplie par 10.",
        indices: {
          "12": "Tu as ajouté 6 à 6. Le prix est proportionnel : passe par un cahier, 6 ÷ 4 = 1,50 €.",
          "24": "Tu as fait 6 × 4. Le prix d'un cahier, c'est 6 ÷ 4.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. À 10 ans, on mesure environ 1,40 m. À 20 ans, mesurera-t-on 2,80 m ?",
        reponses: [
          { id: "a", texte: "Oui : deux fois plus vieux, deux fois plus grand" },
          { id: "b", texte: "Non : la taille n'est pas proportionnelle à l'âge" },
          { id: "c", texte: "Oui, si on grandit régulièrement" },
        ],
        bonne: "b",
        relectures: {
          a: "On grandit vite, puis on s'arrête : à 20 ans, on mesure plutôt 1,70 m. Deux grandeurs qui augmentent ensemble ne sont pas forcément proportionnelles.",
          b: "Oui. La croissance ralentit et s'arrête. Avant d'utiliser la quatrième proportionnelle, il faut être sûr que les deux grandeurs sont proportionnelles.",
          c: "On ne grandit pas régulièrement toute sa vie : la croissance s'arrête vers 18 ans. La taille n'est pas proportionnelle à l'âge.",
        },
      },
    ],
    mots: [
      { mot: "La proportionnalité", texte: "Deux grandeurs proportionnelles : quand l'une est multipliée par un nombre, l'autre aussi. Le prix des pommes et leur masse." },
      { mot: "La quatrième proportionnelle", texte: "3 kg pour 7,20 €, 5 kg pour combien ? On calcule 5 × 7,20 ÷ 3 = 12. Les produits en croix sont égaux." },
      { mot: "Passer par l'unité", texte: "Le prix d'un kilo, puis celui de 5 kilos : la méthode la plus sûre, quand on hésite." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette5: {
    accroche: [
      "Le paquet de céréales annonce : « 20 % de produit en plus ! »",
      "L'ancien paquet pesait 500 g.",
      "Combien pèse le nouveau ?",
    ],
    figure: etalage({ mode: "pourcentage" }, { x: 160, nom: "le pourcentage", alt: "Une barre jaune, l'ancien paquet de 500 g ; dessous, une barre bleue qui s'allonge ou raccourcit. Une glissière choisit le pourcentage, de moins 50 à plus 50." }),
    pari: {
      reponses: [
        { id: "a", texte: "600 g" },
        { id: "b", texte: "520 g : 500 + 20" },
        { id: "c", texte: "1 000 g" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 20 % de 500 g, c'est 100 g, et le paquet pèse 600 g. Monte le pourcentage pour le voir.",
        b: "20 %, ce n'est pas 20 g : c'est 20 grammes pour 100 grammes, donc 100 g pour 500. Le paquet pèse 600 g.",
        c: "1 000 g, ce serait 100 % de plus, le double. 20 % de 500 g, c'est 100 g : 600 g en tout.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter un pourcentage",
        figure: etalage({ mode: "pourcentage" }, { x: 160, nom: "le pourcentage", alt: "Les deux barres. À plus 20 %, la barre bleue dépasse la jaune d'un cinquième." }),
        texte: "Traîne jusqu'à + 20 % : 20 % de 500 g, c'est 20/100 × 500 = 100 g, et le nouveau paquet pèse 600 g. On peut le faire d'un coup : 500 × 1,2 = 600. Ajouter 20 %, c'est multiplier par 1,2.",
      },
      {
        bouton: "Enlever un pourcentage",
        figure: etalage({ mode: "pourcentage" }, { x: 160, nom: "le pourcentage", alt: "Les deux barres. À moins 30 %, la barre bleue ne fait plus que les sept dixièmes de la jaune." }),
        texte: "Une baisse de 30 % : 500 × 0,7 = 350 g. Enlever 30 %, c'est garder 70 %, donc multiplier par 0,7. Chaque pourcentage a son coefficient : + 5 %, c'est × 1,05 ; − 50 %, c'est × 0,5.",
      },
    ],
    aRefaire: "Sur un emballage ou une publicité, trouve une promotion en pourcentage (« + 25 % gratuit », « − 30 % »). Calcule la nouvelle masse ou le nouveau prix, puis le coefficient qui fait le calcul d'un seul coup.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve le pourcentage qui fait passer le paquet de 500 g à 400 g. Lâche le curseur au bon endroit.",
        figure: etalage({ mode: "pourcentage" }, { x: 160, nom: "le pourcentage", objectif: { corps: "g", mode: "arreter", mesure: { cle: "resultat", min: 400, max: 400 } }, alt: "Les deux barres et la glissière du pourcentage." }),
        reussi: "Oui : − 20 %. 500 × 0,8 = 400 : une baisse de 20 %, c'est garder 80 %.",
        rate: "On perd 100 g sur 500 : quelle part de 500 cela fait-il, sur cent ?",
      },
      {
        type: "nombre",
        consigne: "Un vélo coûte 250 €. Son prix augmente de 10 %. Quel est le nouveau prix ?",
        attendu: 275,
        unite: "€",
        reussi: "Oui : 10 % de 250, c'est 25 €, et 250 + 25 = 275. Ou d'un coup : 250 × 1,1 = 275.",
        rate: "Calcule d'abord 10 % de 250, un dixième. Puis ajoute-le au prix.",
        indices: {
          "260": "Tu as ajouté 10 €. 10 % de 250, c'est un dixième de 250 : 25 €.",
          "25": "C'est l'augmentation. Le nouveau prix, c'est 250 + 25.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un village de 1 000 habitants grandit de 10 % chaque année. Combien d'habitants au bout de deux ans ?",
        reponses: [
          { id: "a", texte: "1 200 : deux fois 10 %" },
          { id: "b", texte: "1 210 : la deuxième année se calcule sur 1 100" },
          { id: "c", texte: "1 020" },
        ],
        bonne: "b",
        relectures: {
          a: "La deuxième année, les 10 % se prennent sur 1 100 habitants : 110 de plus, pas 100. 1 100 + 110 = 1 210.",
          b: "Oui : 1 000 × 1,1 = 1 100, puis 1 100 × 1,1 = 1 210. Chaque année, le pourcentage se prend sur la nouvelle population.",
          c: "10 % de 1 000, c'est 100 habitants la première année, pas 10. Puis 110 la deuxième : 1 210.",
        },
      },
    ],
    mots: [
      { mot: "Un pourcentage", texte: "20 % de 500, c'est 20/100 × 500 = 100 : une part sur cent." },
      { mot: "Le coefficient", texte: "Ajouter 20 %, c'est multiplier par 1,2 ; enlever 30 %, c'est multiplier par 0,7." },
      { mot: "Sur quoi ?", texte: "Un pourcentage se prend toujours sur une quantité : 10 % de 1 100 n'est pas 10 % de 1 000." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette6: {
    accroche: [
      "Un jean coûte 100 €. En septembre, son prix monte de 20 %.",
      "En janvier, ce sont les soldes : il baisse de 20 %.",
      "Est-il revenu à 100 € ?",
    ],
    figure: etalage({ mode: "soldes" }, { nom: "la baisse", alt: "Trois colonnes : 100 €, puis le prix monté de 20 %, puis le prix après la baisse. Une glissière choisit la baisse, de 0 à 50 %." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : + 20 puis − 20, ça s'annule" },
        { id: "b", texte: "Non : il coûte moins que 100 €" },
        { id: "c", texte: "Non : il coûte plus que 100 €" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est le piège : les deux 20 % ne se prennent pas sur le même prix. Le jean finit à 96 €. Fais les soldes pour le voir.",
        b: "Gagné : 96 €. La baisse se prend sur 120 €, elle est donc plus grosse que la hausse. Fais les soldes pour le voir.",
        c: "La baisse de 20 % se prend sur 120 €, elle enlève 24 € : le jean finit à 96 €, moins qu'au départ. Fais les soldes.",
      },
    },
    gestes: [
      {
        bouton: "Faire les soldes",
        figure: etalage({ mode: "soldes" }, { nom: "la baisse", alt: "Les trois colonnes. À moins 20 %, la troisième colonne s'arrête sous le trait des 100 €." }),
        texte: "Traîne la baisse jusqu'à 20 % : 100 € deviennent 120 €, puis 96 €. Les 20 % de la baisse se prennent sur 120 €, pas sur 100 : ils font 24 €, plus que les 20 € de la hausse. 100 × 1,2 × 0,8 = 96.",
      },
      {
        bouton: "Changer la hausse",
        figure: etalage({ mode: "soldes" }, { nom: "la baisse", reglages: [HAUSSES], alt: "Les colonnes, avec un réglage : une hausse de 20 %, 25 % ou 50 %." }),
        texte: "Après une hausse de 25 %, une baisse de 20 % ramène pile à 100 € : 1,25 × 0,8 = 1. Après une hausse de 50 %, il faudrait baisser d'un tiers. Pour enchaîner deux pourcentages, on multiplie leurs coefficients.",
      },
    ],
    aRefaire: "Prends un prix de 50 €. Augmente-le de 10 %, puis baisse le résultat de 10 %. Recommence avec 50 % puis 50 %. Plus les pourcentages sont grands, plus on s'éloigne du départ : vérifie-le à la calculatrice.",
    defis: [
      {
        type: "atelier",
        consigne: "Après une hausse de 25 %, trouve la baisse qui ramène le prix à 100 € pile. Lâche le curseur au bon endroit.",
        figure: etalage({ mode: "soldes", hausse: 25 }, { nom: "la baisse", objectif: { corps: "g", mode: "arreter", mesure: { cle: "final", min: 99.995, max: 100.005 } }, alt: "Les trois colonnes, la hausse de 25 %, et la glissière de la baisse." }),
        reussi: "Oui : 100 × 1,25 = 125, et 125 × 0,8 = 100. Une baisse de 20 % efface une hausse de 25 %, pas une de 20 %.",
        rate: "125 € doivent perdre 25 € : quelle part de 125 cela fait-il, sur cent ?",
      },
      {
        type: "nombre",
        consigne: "Un prix de 200 € baisse de 10 %, puis encore de 10 %. Quel est le prix final ?",
        attendu: 162,
        unite: "€",
        reussi: "Oui : 200 × 0,9 = 180, puis 180 × 0,9 = 162. Deux baisses de 10 % font moins qu'une baisse de 20 % : 160 €.",
        rate: "La deuxième baisse se calcule sur le prix déjà baissé : 200 × 0,9, puis encore × 0,9.",
        indices: {
          "160": "Tu as enlevé 20 % d'un coup. La deuxième baisse se prend sur 180 € : 180 × 0,9.",
          "180": "C'est après la première baisse seulement. Il en reste une.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une baisse de 50 %, puis une autre baisse de 50 %. L'article est-il gratuit ?",
        reponses: [
          { id: "a", texte: "Oui : 50 % + 50 % = 100 %" },
          { id: "b", texte: "Non : il reste le quart du prix" },
          { id: "c", texte: "Non : il reste la moitié du prix" },
        ],
        bonne: "b",
        relectures: {
          a: "La deuxième moitié se prend sur ce qui reste : la moitié de la moitié. × 0,5 × 0,5 = × 0,25 : il reste un quart du prix.",
          b: "Oui : × 0,5 puis × 0,5, c'est × 0,25. Un article à 80 € passe à 40 €, puis à 20 €.",
          c: "La moitié, c'est après la première baisse. La deuxième prend encore la moitié : il reste le quart.",
        },
      },
    ],
    mots: [
      { mot: "Enchaîner deux pourcentages", texte: "On multiplie les coefficients : + 20 % puis − 20 %, c'est × 1,2 × 0,8 = × 0,96." },
      { mot: "Une base qui change", texte: "La baisse se prend sur le prix déjà monté : 20 % de 120 € font 24 €, pas 20 €." },
      { mot: "Revenir au départ", texte: "Après + 25 %, il faut − 20 % pour revenir au prix de départ : 1,25 × 0,8 = 1." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette7: {
    accroche: [
      "Le lièvre court 100 m en 10 secondes. La tortue marche 300 m en une heure.",
      "La tortue va plus loin ; le lièvre va plus vite… ou l'inverse ?",
      "Quel nombre les départage ?",
    ],
    figure: etalage({ mode: "course" }, { nom: "la durée", alt: "Une piste de 100 m, du départ à l'arrivée, et un cadran de vitesse en km/h. Une glissière choisit la durée de la course, de 5 secondes à 4 heures." }),
    pari: {
      reponses: [
        { id: "a", texte: "La vitesse : la distance divisée par la durée" },
        { id: "b", texte: "La distance parcourue" },
        { id: "c", texte: "La durée de la course" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : la vitesse moyenne, distance divisée par durée. Chronomètre le lièvre pour la calculer.",
        b: "La tortue va plus loin, mais elle a mis une heure. La distance seule ne dit pas qui est le plus rapide : il faut la diviser par la durée.",
        c: "Le lièvre court moins longtemps, mais aussi moins loin. La durée seule ne suffit pas : il faut la vitesse, distance divisée par durée.",
      },
    },
    gestes: [
      {
        bouton: "Chronométrer le lièvre",
        figure: etalage({ mode: "course" }, { nom: "la durée", alt: "La piste de 100 m. À 10 secondes, le cadran montre 36 km/h." }),
        texte: "Traîne la durée jusqu'à 10 s : 100 m en 10 s, c'est 10 m par seconde. La vitesse moyenne, c'est la distance divisée par la durée. En km/h, on multiplie par 3,6 : 10 m/s font 36 km/h.",
      },
      {
        bouton: "Changer de course",
        figure: etalage({ mode: "course" }, { nom: "la durée", reglages: [PARCOURS], alt: "La piste, avec un réglage : 100 m, 400 m ou un marathon." }),
        texte: "Un marathon de 42 km couru en 2 h 06 min : à peine plus de 20 km/h, de bout en bout. Le record du 100 m, 9,58 s : plus de 37 km/h. La tortue, 300 m en une heure : 0,3 km/h. Pour comparer, une seule unité.",
      },
    ],
    aRefaire: "Avec le chronomètre d'un téléphone, mesure le temps que tu mets à marcher 50 m, puis à les courir. Calcule tes deux vitesses en mètres par seconde, puis en km/h, en multipliant par 3,6.",
    defis: [
      {
        type: "atelier",
        consigne: "Sur 400 m, cours à plus de 30 km/h, avec la durée la plus longue possible. Lâche le curseur au bon endroit.",
        figure: etalage({ mode: "course" }, { nom: "la durée", reglages: [PARCOURS], objectif: { corps: "g", mode: "arreter", reglages: { parcours: 400 }, mesure: [{ cle: "kmh", min: 30 }, { cle: "duree", min: 45 }] }, alt: "La piste, le cadran de vitesse, la glissière de la durée et le réglage du parcours." }),
        reussi: "Oui : 400 m en 45 s, c'est 400 ÷ 45 ≈ 8,9 m/s, soit 32 km/h. En une minute, ce ne serait plus que 24 km/h.",
        rate: "Choisis 400 m, puis cherche la plus longue durée qui garde le cadran au-dessus de 30 km/h.",
      },
      {
        type: "nombre",
        consigne: "Un train parcourt 300 km en 2 heures. Quelle est sa vitesse moyenne, en km/h ?",
        attendu: 150,
        unite: "km/h",
        reussi: "Oui : 300 ÷ 2 = 150 km/h. En une heure, il parcourt la moitié du trajet.",
        rate: "La vitesse moyenne, c'est la distance divisée par la durée : 300 km divisés par 2 h.",
        indices: {
          "600": "Tu as multiplié. La vitesse, c'est la distance divisée par la durée.",
          "302": "On ne mélange pas les kilomètres et les heures par une addition : on divise.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu fais l'aller à 60 km/h, et le retour, sur la même route, à 30 km/h. Ta vitesse moyenne sur tout le trajet…",
        reponses: [
          { id: "a", texte: "45 km/h : la moyenne des deux" },
          { id: "b", texte: "40 km/h : le retour dure plus longtemps" },
          { id: "c", texte: "60 km/h" },
        ],
        bonne: "b",
        relectures: {
          a: "Pour 60 km de route : l'aller dure 1 h, le retour 2 h. 120 km en 3 h, c'est 40 km/h. Le retour, plus lent, compte plus longtemps.",
          b: "Oui : sur 60 km, l'aller dure 1 h, le retour 2 h ; 120 km en 3 h font 40 km/h. On divise la distance totale par la durée totale.",
          c: "60 km/h, c'est seulement à l'aller. Le retour plus lent fait baisser la moyenne : 120 km en 3 h, 40 km/h.",
        },
      },
    ],
    mots: [
      { mot: "La vitesse moyenne", texte: "La distance divisée par la durée : 100 m en 10 s, c'est 10 m/s." },
      { mot: "Changer d'unité", texte: "Des m/s en km/h, on multiplie par 3,6 : une heure fait 3 600 secondes et un kilomètre 1 000 mètres." },
      { mot: "Distance totale, durée totale", texte: "Pour un trajet en plusieurs morceaux, on divise la distance totale par la durée totale, jamais la moyenne des vitesses." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette8: {
    accroche: [
      "Les pommes sont à 2,50 € le kilo.",
      "On place sur un graphique le prix de 1, 2, 3 et 5 kg : les points s'alignent.",
      "Par quel point passe cette droite, et pourquoi ?",
    ],
    figure: etalage({ mode: "prix", tarif: 2.5 }, { nom: "la masse", alt: "Un graphique du prix selon la masse des pommes à 2,50 € le kilo : une droite, et un point rouge qui glisse dessus." }),
    pari: {
      reponses: [
        { id: "a", texte: "Par zéro : 0 kg coûte 0 €" },
        { id: "b", texte: "Par 2,50 : le prix d'un kilo" },
        { id: "c", texte: "Par aucun point particulier" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : sans pommes, on ne paie rien. La droite passe par l'origine du graphique. Trace-la pour le voir.",
        b: "Elle passe bien par le point 1 kg, 2,50 €, mais aussi par un point plus remarquable : 0 kg, 0 €. Trace-la.",
        c: "Elle passe par un point très particulier : sans pommes, 0 €. La droite part de l'origine. Trace-la pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Tracer la droite",
        figure: etalage({ mode: "prix", tarif: 2.5 }, { nom: "la masse", alt: "Le graphique. Le point glisse sur une droite qui part du coin, à 0 kg et 0 €." }),
        texte: "Traîne la masse : chaque point se pose sur la même droite, qui passe par l'origine, car 0 kg coûte 0 €. Le prix est une fonction linéaire de la masse : prix = 2,5 × masse, f(x) = 2,5x. Le nombre 2,5 est le coefficient.",
      },
      {
        bouton: "Payer l'entrée",
        figure: etalage({ mode: "prix", tarif: 2.5 }, { nom: "la masse", reglages: [FORFAITS], alt: "Le graphique, avec un réglage : sans entrée, ou 5 € d'entrée. Avec l'entrée, la droite part de 5 €." }),
        texte: "Au verger, on paie 5 € d'entrée, puis 2,50 € le kilo : la droite part de 5 €, plus de zéro. Le prix n'est plus proportionnel : 2 kg ne coûtent pas le double d'un kilo. C'est une fonction affine, f(x) = 2,5x + 5.",
      },
      {
        bouton: "Changer le prix du kilo",
        figure: etalage({ mode: "prix" }, { nom: "la masse", reglages: [TARIFS], alt: "Le graphique, avec un réglage : 2,40 €, 2,50 € ou 4 € le kilo." }),
        texte: "À 4 € le kilo, la droite monte plus vite. Le coefficient dit de combien le prix monte pour chaque kilo de plus : plus il est grand, plus la droite est raide. On l'appelle aussi sa pente.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace deux axes : les kilos vers la droite, les euros vers le haut. Place le prix de 0, 1, 2 et 3 kg de pommes à 2 € le kilo. Les points sont-ils alignés avec le coin ?",
    defis: [
      {
        type: "atelier",
        consigne: "Au verger, 5 € d'entrée et 2,50 € le kilo : dépense exactement 20 €. Lâche le curseur sur la bonne masse.",
        figure: etalage({ mode: "prix", tarif: 2.5 }, { nom: "la masse", reglages: [FORFAITS], objectif: { corps: "g", mode: "arreter", reglages: { forfait: 5 }, mesure: { cle: "prix", min: 19.99, max: 20.01 } }, alt: "Le graphique du verger, la glissière de la masse et le réglage de l'entrée." }),
        reussi: "Oui : 5 + 2,5 × 6 = 20 €. Sans l'entrée, 20 € auraient payé 8 kg.",
        rate: "Choisis l'entrée à 5 € : il reste 15 € pour les pommes. Combien de kilos à 2,50 € ?",
      },
      {
        type: "nombre",
        consigne: "f(x) = 3x. Que vaut f(4) ?",
        attendu: 12,
        reussi: "Oui : f(4) = 3 × 4 = 12. On remplace x par 4.",
        rate: "f(4), c'est 3x quand x vaut 4 : remplace x par 4.",
        indices: {
          "7": "3x veut dire 3 × x, pas 3 + x.",
          "3": "C'est le coefficient. Remplace x par 4 : 3 × 4.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un taxi compte 4 € de prise en charge, puis 2 € par kilomètre. 10 km coûtent-ils deux fois plus que 5 km ?",
        reponses: [
          { id: "a", texte: "Oui : deux fois plus de kilomètres" },
          { id: "b", texte: "Non : 24 € contre 14 €" },
          { id: "c", texte: "Oui, s'il roule à la même vitesse" },
        ],
        bonne: "b",
        relectures: {
          a: "Les 4 € de prise en charge ne doublent pas : 5 km coûtent 14 €, 10 km 24 €. Le prix est affine, pas proportionnel.",
          b: "Oui : 4 + 2 × 5 = 14 € et 4 + 2 × 10 = 24 €. Avec une prise en charge, le prix n'est pas proportionnel à la distance.",
          c: "La vitesse ne change rien au tarif. C'est la prise en charge qui casse la proportionnalité : 14 € contre 24 €.",
        },
      },
    ],
    mots: [
      { mot: "La fonction linéaire", texte: "f(x) = a × x : la sortie est proportionnelle à l'entrée. Sa courbe est une droite qui passe par l'origine." },
      { mot: "Le coefficient", texte: "Le nombre a de f(x) = ax : de combien monte la sortie quand l'entrée augmente de 1. Plus il est grand, plus la droite est raide." },
      { mot: "Affine n'est pas linéaire", texte: "f(x) = ax + b avec b non nul : une droite qui ne passe pas par zéro, et plus de proportionnalité." },
    ],
  },

  // -------------------------------------------------------------------------------------
  recette9: {
    accroche: [
      "Un jean coûte 80 €. Son prix augmente de 25 %. Le vendeur promet ensuite une remise qui le ramènera à 80 €.",
      "Il propose une remise de 25 %, puisque la hausse était de 25 %.",
      "Est-ce le bon chiffre ?",
    ],
    figure: evolution({ mode: "evolution", prix: 80, montee: 25 }, { depart: 25, alt: "Trois barres : 80 € au départ, 100 € après la hausse, et le prix après la remise, choisie sur une glissière. Une ligne en pointillés marque le prix de départ." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : 25 % de plus, puis 25 % de moins" },
        { id: "b", texte: "Non : il faut une remise plus petite" },
        { id: "c", texte: "Non : il faut une remise plus grande" },
      ],
      bonne: "b",
      relectures: {
        a: "80 € plus 25 % font 100 €. Puis 100 € moins 25 % font 75 € : on retombe trop bas. La remise porte sur 100 €, pas sur 80 € : il suffit de 20 %, car 100 × 0,8 = 80.",
        b: "Oui. La hausse se calcule sur 80 €, la remise sur 100 € : 20 % de 100 € font 20 €, autant que les 25 % de 80 €. Une remise de 20 % ramène à 80 €.",
        c: "Une remise plus grande ferait tomber sous 80 € : 25 % de 100 € font déjà 25 €, et 100 − 25 = 75. Il faut moins : 20 %, car 100 × 0,8 = 80.",
      },
    },
    gestes: [
      {
        bouton: "Monter, c'est multiplier",
        figure: evolution({ mode: "evolution", prix: 80, montee: 25 }, { depart: 0, alt: "Les trois barres, sans remise : 80 €, puis 100 €, puis 100 €. Une pastille écrit chaque coefficient." }),
        texte: "Augmenter de 25 %, c'est multiplier par 1 + 25/100 = 1,25 : 80 × 1,25 = 100. Baisser de 20 %, c'est multiplier par 1 − 20/100 = 0,8. Le taux d'évolution de 80 à 100 : (100 − 80) ÷ 80 = 0,25, soit + 25 %.",
      },
      {
        bouton: "Le chemin du retour",
        figure: evolution({ mode: "evolution", prix: 80, montee: 25 }, { depart: 20, reglages: [LA_MONTEE], alt: "Les trois barres, avec un réglage de la hausse : + 25 %, + 100 % ou + 20 %." }),
        texte: "Pour revenir, on divise par 1,25 : 100 ÷ 1,25 = 80. Diviser par 1,25, c'est multiplier par 0,8 : une remise de 20 %. Change la hausse : après + 100 %, il faut − 50 %. Après + 20 %, aucun cran ne tombe juste : il faudrait − 16,67 %.",
      },
      {
        bouton: "Des hausses à la suite",
        figure: evolution({ mode: "suite", taux: 10 }, { depart: 2, alt: "Treize barres de plus en plus hautes : 100, puis la même hausse répétée. Une ligne marque le double, 200." }),
        texte: "Deux hausses de 10 % font × 1,1 × 1,1 = × 1,21 : + 21 %, pas + 20 %. La seconde hausse porte sur un prix déjà monté. Les coefficients se multiplient ; les pourcentages ne s'ajoutent pas.",
      },
    ],
    aRefaire: "Avec une calculatrice, pars de 100 et multiplie par 1,1, encore et encore : une hausse de 10 % à chaque fois. Combien de hausses pour dépasser 200 ? Recommence avec 1,2. Les banquiers disent : 72 divisé par le taux donne à peu près le nombre de hausses pour doubler. Vérifie.",
    defis: [
      {
        type: "atelier",
        consigne: "Le jean est passé de 80 € à 100 €. Trouve la remise, en pourcentage, qui le ramène exactement à 80 €, et lâche la glissière dessus.",
        figure: evolution({ mode: "evolution", prix: 80, montee: 25 }, { depart: 0, objectif: { corps: "x", mode: "arreter", mesure: { cle: "ecart", min: 0, max: 0 } }, alt: "Les trois barres et la glissière de la remise." }),
        reussi: "Oui : 20 %, car 100 × 0,8 = 80. La remise porte sur 100 €, pas sur 80 € : 20 % de 100 € font bien les 20 € à retirer.",
        rate: "Il faut retirer 20 € à 100 € : quel pourcentage de 100 € font 20 € ?",
      },
      {
        type: "nombre",
        consigne: "Un abonnement passe de 50 € à 65 €. Quel est son taux d'évolution, en pourcentage ?",
        attendu: 30,
        unite: "%",
        reussi: "Oui : (65 − 50) ÷ 50 = 15 ÷ 50 = 0,3, soit + 30 %. Le coefficient multiplicateur est 1,3 : 50 × 1,3 = 65.",
        rate: "Calcule la hausse, 65 − 50, puis divise-la par le prix de départ.",
        indices: {
          "15": "15 €, c'est la hausse en euros. En pourcentage du départ : 15 ÷ 50 = 0,3, soit 30 %.",
          "1.3": "1,3 est le coefficient multiplicateur : 50 × 1,3 = 65. Le taux, c'est 1,3 − 1 = 0,3, soit 30 %.",
          "23": "Tu as divisé par 65, le prix d'arrivée. Le taux se calcule sur le départ : 15 ÷ 50 = 30 %.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un prix augmente de 10 %, trois fois de suite. De combien a-t-il augmenté en tout ?",
        figure: evolution({ mode: "suite", taux: 10 }, { depart: 0, alt: "Les barres d'un prix qui augmente de 10 % à chaque cran de la glissière." }),
        reponses: [
          { id: "a", texte: "30 %" },
          { id: "b", texte: "33,1 %" },
          { id: "c", texte: "31 %" },
        ],
        bonne: "b",
        relectures: {
          a: "Les pourcentages ne s'ajoutent pas : chaque hausse porte sur un prix déjà monté. 1,1 × 1,1 × 1,1 = 1,331, soit + 33,1 %. Fais avancer la glissière jusqu'à 3.",
          b: "Oui. 1,1³ = 1,331 : le prix est multiplié par 1,331, une hausse de 33,1 %. Les coefficients se multiplient, les pourcentages ne s'ajoutent pas.",
          c: "Presque : deux hausses font + 21 %. Mais la troisième porte sur 121, pas sur 100 : 121 × 1,1 = 133,1. En tout, + 33,1 %.",
        },
      },
    ],
    mots: [
      { mot: "Le coefficient multiplicateur", texte: "Augmenter de t %, c'est multiplier par 1 + t/100 ; baisser de t %, multiplier par 1 − t/100. + 25 % : × 1,25 ; − 20 % : × 0,8." },
      { mot: "Le taux d'évolution", texte: "D'une valeur de départ D à une valeur d'arrivée A : (A − D) ÷ D. De 80 à 100 : 20 ÷ 80 = 0,25, soit + 25 %." },
      { mot: "L'évolution réciproque", texte: "Celle qui ramène au départ : on divise par le coefficient. Après × 1,25, il faut × 0,8, une baisse de 20 %, pas de 25 %." },
    ],
  },
};
