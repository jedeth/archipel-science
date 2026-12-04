/*
  ÎLE « LA MÊME RECETTE » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ===========================================================
  Trois étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    recette1 « Des crêpes pour douze » : adapter une recette au nombre d'invités ;
    recette2 « Le nombre caché »       : trouver le nombre qui remplit toute une ligne ;
    recette3 « La carte au 1/25 000 »  : passer d'une longueur sur la carte à une distance.

  Le fil de l'île : deux quantités qui avancent ensemble se rangent dans un tableau de deux
  lignes. On passe d'une ligne à l'autre en multipliant, toujours par le même nombre.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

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
};
