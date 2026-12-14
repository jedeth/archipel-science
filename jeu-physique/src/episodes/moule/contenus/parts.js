/*
  ÎLE « LES PARTS DU GÂTEAU » — LES FICHES DES ÉTAPES DU COLLÈGE
  ==============================================================
  Les cinq étapes du primaire de l'île ont leurs épisodes écrits à la main (SUR_MESURE, dans
  moule.js). Les trois du collège (10 décembre 2026) sont jouées par le moule, dans l'ATELIER
  DES NOMBRES (ATELIER.md § 3 septies, src/ateliers/mondes/nombres.js) :
    parts6 « Les restes du frigo »                   : additionner deux fractions (recouper) ;
    parts7 « La moitié du tiers »                    : multiplier deux fractions (le carré) ;
    parts8 « Combien de verres dans la bouteille ? » : diviser par une fraction (les verres).
  Et deux étapes de la 6e (15 décembre 2026, au matin), en dessins, sans atelier :
    parts9 « Dix parts, cent parts »                 : passer des fractions décimales aux décimaux ;
    parts10 « Sept tiers »                           : la fraction-quotient, 7/3 × 3 = 7.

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

// ---- parts9 et parts10 (15 décembre 2026, au matin : deux manques du parcours de 6e) --------
// Un carré de 110 points : la tablette de Léo, en dix barres ; la grille de Zoé, en cent cases.
function carreDeCent({ x, y, barres = 0, cases = 0, quadrille = true, couleur = "bleu" }) {
  let lignes = "";
  for (let k = 1; k < 10; k++) lignes += `M${x + 11 * k} ${y}V${y + 110}`;
  if (quadrille) for (let k = 1; k < 10; k++) lignes += `M${x} ${y + 11 * k}H${x + 110}`;
  const pleines = Math.floor(cases / 10);
  const reste = cases % 10;
  const colorie = (barres ? `<rect class="${couleur}" x="${x}" y="${y}" width="${11 * barres}" height="110"/>` : "") +
    (pleines ? `<rect class="${couleur}" x="${x}" y="${y}" width="${11 * pleines}" height="110"/>` : "") +
    (reste ? `<rect class="${couleur}" x="${x + 11 * pleines}" y="${y}" width="11" height="${11 * reste}"/>` : "");
  return `<rect class="c" x="${x}" y="${y}" width="110" height="110"/>${colorie}<path class="t fin" d="${lignes}"/><rect class="t" x="${x}" y="${y}" width="110" height="110"/>`;
}
function imageDesCentiemes(k) {
  const leo = carreDeCent({ x: 30, y: 24, barres: 3, quadrille: k >= 1 });
  const zoe = k >= 2 ? carreDeCent({ x: 180, y: 24, cases: 25, couleur: "jaune" }) : "";
  const ecart = k === 3 ? `<rect class="t t-rouge epais" x="52" y="79" width="11" height="55"/>` : "";
  const etiquettes = `<text class="petit" x="85" y="156" text-anchor="middle">${k === 0 ? "3 barres sur 10" : "30 cases sur 100"}</text>` +
    (k >= 2 ? `<text class="petit" x="235" y="156" text-anchor="middle">25 cases sur 100</text>` : "");
  return `${leo}${zoe}${ecart}${etiquettes}`;
}
// Un nombre dans les colonnes des rangs : chaque chiffre à sa place, la virgule après les unités.
const RANGS = ["d", "u", "dixièmes", "centièmes"];
function glisseNombre(lignes) {
  const xs = [70, 120, 190, 260];
  const entetes = RANGS.map((rang, i) => `<text class="petit doux" x="${xs[i]}" y="20" text-anchor="middle">${rang === "d" ? "dizaines" : rang === "u" ? "unités" : rang}</text>`).join("");
  const cases = lignes.map(({ chiffres, nom }, rang) => {
    const y = 34 + 52 * rang;
    return chiffres.map((c, i) => c === "" ? "" : `<rect class="c" x="${xs[i] - 22}" y="${y}" width="44" height="36" rx="4"/><text class="gras" x="${xs[i]}" y="${y + 25}" text-anchor="middle">${c}</text>`).join("") +
      `<circle class="e" cx="155" cy="${y + 30}" r="3.5"/><text class="petit" x="10" y="${y + 24}">${nom}</text>`;
  }).join("");
  return `${entetes}${cases}`;
}
// Sept galettes pour trois enfants : chacun a sa couleur ; la dernière est coupée en trois.
const COULEURS_DES_ENFANTS = ["bleu", "jaune", "vert"];
function galette(x, y, classe) {
  return `<circle class="${classe}" cx="${x}" cy="${y}" r="18"/>`;
}
function imageDesGalettes(k) {
  const places = [[40, 50], [90, 50], [140, 50], [190, 50], [240, 50], [290, 50], [165, 120]];
  const dessin = places.map(([x, y], i) => {
    if (i < 6) return galette(x, y, k >= 1 ? COULEURS_DES_ENFANTS[Math.floor(i / 2)] : "c");
    if (k < 2) return galette(x, y, "c");
    // La septième, coupée en trois tiers ; un tiers de chaque couleur à la dernière image.
    const tiers = [0, 120, 240].map((a, j) => {
      const r = (Math.PI / 180);
      const p1 = [x + 18 * Math.sin(a * r), y - 18 * Math.cos(a * r)];
      const p2 = [x + 18 * Math.sin((a + 120) * r), y - 18 * Math.cos((a + 120) * r)];
      return `<path class="${k === 3 ? COULEURS_DES_ENFANTS[j] : "c"}" d="M${x} ${y}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}A18 18 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z"/>`;
    }).join("");
    return tiers;
  }).join("");
  const texte = k === 3 ? `<text class="petit" x="160" y="168" text-anchor="middle">chacun : 2 + 1/3 = 7/3</text>` : "";
  return `${dessin}${texte}`;
}
const SEPT_TIERS_SUR_LA_DROITE = (() => {
  const x0 = 30, unite = 84;
  let traits = "";
  for (let t = 0; t <= 9; t++) traits += `M${(x0 + unite * t / 3).toFixed(1)} ${t % 3 ? 74 : 66}V${t % 3 ? 86 : 94}`;
  const nombres = [0, 1, 2, 3].map((n) => `<text class="petit" x="${x0 + unite * n}" y="114" text-anchor="middle">${n}</text>`).join("");
  const sept = x0 + unite * 7 / 3;
  return `<path class="t" d="M${x0} 80H${x0 + unite * 3}${traits}"/>${nombres}
      <circle class="p" cx="${sept.toFixed(1)}" cy="80" r="7"/>
      <text class="gras rouge" x="${sept.toFixed(1)}" y="52" text-anchor="middle">7/3</text>
      <path class="t t-rouge" d="M${x0 + unite * 2} 132H${sept.toFixed(1)}"/>
      <text class="petit rouge" x="${(x0 + unite * 2 + sept) / 2}" y="150" text-anchor="middle">1/3</text>`;
})();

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
  parts9: {
    accroche: [
      "Léo a mangé 3 barres d'une tablette qui en compte 10 : 3/10 de la tablette, qu'on écrit 0,3.",
      "Zoé a colorié 25 cases d'une grille qui en compte 100 : 25/100 de la grille, qu'on écrit 0,25.",
      "La tablette et la grille ont la même taille. Qui en a le plus ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 170],
      alt: "Deux carrés de même taille. À gauche, la tablette de Léo, en dix barres, dont trois coloriées en bleu. À droite, la grille de Zoé, en cent cases, dont vingt-cinq coloriées en jaune.",
      svg: carreDeCent({ x: 30, y: 24, barres: 3, quadrille: false }) + carreDeCent({ x: 180, y: 24, cases: 25, couleur: "jaune" }) +
        `<text class="petit" x="85" y="156" text-anchor="middle">Léo : 0,3</text><text class="petit" x="235" y="156" text-anchor="middle">Zoé : 0,25</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Zoé : 25 est plus grand que 3" },
        { id: "b", texte: "Léo : 0,3, c'est 30 centièmes" },
        { id: "c", texte: "Autant : ce sont deux parts du tout" },
      ],
      bonne: "b",
      relectures: {
        a: "25 est plus grand que 3, mais 25 centièmes ne pèsent pas plus que 3 dixièmes. Recoupe chaque barre de Léo en dix : ses 3 barres font 30 cases. 0,3 = 0,30, plus que 0,25.",
        b: "Gagné. Un dixième, c'est dix centièmes : les 3 barres de Léo font 30 petites cases. 0,3 = 0,30, et 30 centièmes, c'est plus que 25 centièmes.",
        c: "Ce sont bien deux parts de la même taille de tout, mais pas la même part. Recoupe chaque barre de Léo en dix : 30 cases contre 25. Léo en a 5 centièmes de plus.",
      },
    },
    gestes: [
      {
        bouton: "Recouper la tablette",
        figure: {
          type: "film",
          vue: [320, 170],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDesCentiemes),
          legendes: ["3 barres sur 10 : 0,3", "Recoupées : 30 cases sur 100", "Zoé : 25 cases sur 100", "Léo a 5 cases de plus"],
          alt: "La tablette de Léo, trois barres sur dix. Chaque barre se recoupe en dix cases : trente cases sur cent. À côté, la grille de Zoé, vingt-cinq cases. Cinq cases de Léo sont entourées en rouge.",
        },
        texte: "Chaque barre de la tablette se recoupe en dix cases : la tablette devient une grille de cent. Les 3 barres de Léo font 30 cases : 3/10 = 30/100, et 0,3 = 0,30. Zoé en a 25. Léo en a 5 de plus : 0,3 > 0,25.",
      },
      {
        bouton: "Ranger chaque chiffre à son rang",
        figure: {
          type: "tableau",
          entetes: ["nombre", "unités", "dixièmes", "centièmes"],
          lignes: [["0,3", "0", "3", "0"], ["0,25", "0", "2", "5"], ["1,07", "1", "0", "7"], ["2,5", "2", "5", "0"]],
          surligner: [[0, 2], [1, 2]],
          alt: "Un tableau des rangs. 0,3 : 0 unité, 3 dixièmes, 0 centième. 0,25 : 0 unité, 2 dixièmes, 5 centièmes. 1,07 : 1 unité, 0 dixième, 7 centièmes. 2,5 : 2 unités, 5 dixièmes.",
        },
        texte: "Après la virgule, le premier chiffre compte les dixièmes, le deuxième les centièmes. Pour comparer 0,3 et 0,25, on regarde les unités (0 et 0), puis les dixièmes : 3 contre 2. C'est réglé : 0,3 est le plus grand, quoi qu'il y ait derrière.",
      },
      {
        bouton: "Multiplier par 10",
        figure: {
          type: "dessin",
          vue: [320, 140],
          alt: "Deux lignes de cases : dizaines, unités, virgule, dixièmes, centièmes. En haut, 3,25. En bas, 32,5 : chaque chiffre a glissé d'un rang vers la gauche ; la virgule n'a pas bougé.",
          svg: glisseNombre([{ chiffres: ["", "3", "2", "5"], nom: "3,25" }, { chiffres: ["3", "2", "5", ""], nom: "32,5" }]) +
            `<text class="petit rouge" x="300" y="80" text-anchor="end">× 10</text>`,
        },
        texte: "Multiplier par 10, c'est faire glisser chaque chiffre d'un rang vers la gauche : les dixièmes deviennent des unités. 3,25 × 10 = 32,5. Écrire un zéro au bout ne marche pas : 3,250, c'est toujours 3,25.",
      },
    ],
    aRefaire: "Prends une règle graduée : 1 dm, c'est 10 cm, et 1 cm, c'est 10 mm. Un centimètre est un dixième de décimètre, un millimètre un centième. Montre 0,3 dm, puis 0,25 dm : lequel est le plus long, et de combien de millimètres ?",
    defis: [
      {
        type: "choix",
        consigne: "Comment s'écrit 7/100 avec une virgule ?",
        reponses: [
          { id: "a", texte: "0,7" },
          { id: "b", texte: "0,07" },
          { id: "c", texte: "7,100" },
        ],
        bonne: "b",
        relectures: {
          a: "0,7, ce sont 7 dixièmes, soit 70 centièmes : dix fois trop. 7 centièmes s'écrivent avec le 7 au rang des centièmes : 0,07.",
          b: "Oui. Les centièmes sont au deuxième rang après la virgule. Pas de dixième, donc un 0 au premier rang : 0,07.",
          c: "La virgule sépare les unités des dixièmes, pas le numérateur du dénominateur. 7/100, c'est 0 unité, 0 dixième, 7 centièmes : 0,07.",
        },
      },
      {
        type: "nombre",
        consigne: "Écris avec une virgule le nombre 4 + 3/10 + 6/100.",
        attendu: 4.36,
        tolerance: 0.001,
        reussi: "Oui : 4 unités, 3 dixièmes, 6 centièmes, cela s'écrit 4,36.",
        rate: "Range chaque morceau à son rang : les unités avant la virgule, puis les dixièmes, puis les centièmes.",
        indices: {
          "4.63": "Les dixièmes passent avant les centièmes : 3 au premier rang après la virgule, 6 au deuxième.",
          "43.6": "La virgule se place juste après les unités : il n'y a que 4 unités.",
          "436": "Il manque la virgule : 4 unités, puis 3 dixièmes et 6 centièmes.",
          "13": "Tu as additionné 4, 3 et 6 comme des unités. Un dixième et un centième sont bien plus petits.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Combien font 3,5 × 10 ?",
        reponses: [
          { id: "a", texte: "3,50 : on écrit un zéro au bout" },
          { id: "b", texte: "35" },
          { id: "c", texte: "30,5" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège : 3,50 = 3,5, rien n'a changé. Multiplier par 10, c'est faire glisser chaque chiffre d'un rang : les 5 dixièmes deviennent 5 unités. 3,5 × 10 = 35.",
          b: "Oui. Chaque chiffre glisse d'un rang vers la gauche : 3 unités deviennent 3 dizaines, 5 dixièmes deviennent 5 unités. 35.",
          c: "Seules les unités ont été multipliées. Les 5 dixièmes aussi deviennent dix fois plus grands : 5 unités. 3,5 × 10 = 35.",
        },
      },
    ],
    mots: [
      { mot: "Une fraction décimale", texte: "Une fraction dont le dénominateur est 10, 100, 1 000… : 3/10, 25/100, 7/1 000." },
      { mot: "Un nombre décimal", texte: "Un nombre qui s'écrit avec une fraction décimale, donc avec une virgule : 0,3 = 3/10. Avant la virgule, la partie entière ; après, les dixièmes, les centièmes, les millièmes." },
      { mot: "Comparer deux décimaux", texte: "On compare les parties entières, puis les dixièmes, puis les centièmes. 0,3 = 0,30 : un zéro au bout ne change rien, et aide à voir que 0,3 > 0,25." },
    ],
  },
  parts10: {
    accroche: [
      "Sept galettes pour trois enfants, à partager équitablement, sans laisser une miette.",
      "Chacun en prend deux : il en reste une, qu'on coupe en trois.",
      "Combien de galettes chacun a-t-il en tout ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "Sept galettes rondes : six en rang, la septième en dessous, au milieu.",
      svg: imageDesGalettes(0),
    },
    pari: {
      reponses: [
        { id: "a", texte: "2 galettes, et il en reste une" },
        { id: "b", texte: "7/3 de galette : 2 galettes et un tiers" },
        { id: "c", texte: "2,3 galettes, exactement" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est la division euclidienne : 7 = 3 × 2 + 1. Mais ici on partage aussi la dernière, en trois tiers. Chacun a 2 galettes et 1/3 : 7/3 de galette.",
        b: "Gagné. 7 galettes partagées en 3, cela fait 7/3 chacun : 2 galettes entières et un tiers. Le partage tombe juste : 3 × 7/3 = 7, aucune miette.",
        c: "Un tiers n'est pas 0,3 : trois fois 0,3 font 0,9, pas 1. Chacun a 2 + 1/3 = 7/3 de galette. En décimal, 2,333… sans fin.",
      },
    },
    gestes: [
      {
        bouton: "Partager les galettes",
        figure: {
          type: "film",
          vue: [320, 180],
          duree: 6000,
          images: [0, 1, 2, 3].map(imageDesGalettes),
          legendes: ["Sept galettes, trois enfants", "Deux chacun : il en reste une", "La dernière, coupée en trois", "Chacun : 2 + 1/3 = 7/3"],
          alt: "Sept galettes. Six prennent les couleurs des trois enfants, deux chacun. La septième est coupée en trois parts, une de chaque couleur.",
        },
        texte: "Deux galettes chacun, il en reste une : 7 = 3 × 2 + 1. On coupe la dernière en trois tiers, un pour chacun. Chacun a 2 galettes et 1/3, soit 7 tiers : 7/3. Le partage est exact, sans reste.",
      },
      {
        bouton: "Placer 7/3 sur la droite",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "Une droite graduée de 0 à 3, chaque unité coupée en trois. Le point 7/3 est entre 2 et 3, un tiers après 2.",
          svg: SEPT_TIERS_SUR_LA_DROITE,
        },
        texte: "Coupe chaque unité en trois et compte sept tiers : 7/3 tombe entre 2 et 3, un tiers après 2. Et 3 × 7/3 = 7 : 7/3 est le nombre qui, multiplié par 3, donne 7. C'est le quotient exact de 7 par 3.",
      },
      {
        bouton: "Poser les divisions",
        figure: {
          type: "tableau",
          entetes: ["division", "fraction", "en décimal"],
          lignes: [["3 ÷ 4", "3/4", "0,75"], ["12 ÷ 5", "12/5", "2,4"], ["7 ÷ 3", "7/3", "2,333… sans fin"], ["1 ÷ 3", "1/3", "0,333… sans fin"]],
          surligner: [[2, 2], [3, 2]],
          alt: "Un tableau. 3 ÷ 4 = 3/4 = 0,75. 12 ÷ 5 = 12/5 = 2,4. 7 ÷ 3 = 7/3 = 2,333… sans fin. 1 ÷ 3 = 1/3 = 0,333… sans fin.",
        },
        texte: "Toute division a un quotient exact : la fraction. Parfois elle s'écrit aussi avec une virgule : 3/4 = 0,75, 12/5 = 2,4. Parfois la division ne s'arrête jamais : 7/3 = 2,333… On l'arrondit, 2,33, mais le nombre exact, c'est 7/3.",
      },
    ],
    aRefaire: "Prends une bande de papier de 10 cm. Plie-la en trois parts égales, puis mesure une part à la règle : 3,3 cm ? 3,4 cm ? Aucun trait ne tombe juste. Un tiers de 10 cm, c'est 10/3 cm, et 10/3 n'est pas un nombre décimal.",
    defis: [
      {
        type: "choix",
        consigne: "Combien font 3 × 7/3 ?",
        reponses: [
          { id: "a", texte: "7" },
          { id: "b", texte: "21/9" },
          { id: "c", texte: "7/9" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. 7/3 est le nombre qui, multiplié par 3, donne 7 : c'est sa définition. Trois fois 7 tiers, ce sont 21 tiers, soit 7.",
          b: "21/9 = 7/3 : tu as multiplié le haut et le bas par 3, ce qui ne change pas la fraction. Trois fois 7 tiers, ce sont 21 tiers : 21/3 = 7.",
          c: "Multiplier par 3 rend plus grand, pas plus petit. Trois fois 7 tiers, ce sont 21 tiers : 7.",
        },
      },
      {
        type: "nombre",
        consigne: "Cinq rubans de même longueur, mis bout à bout, mesurent 12 m. Quelle est la longueur d'un ruban, en mètres, avec une virgule ?",
        attendu: 2.4,
        tolerance: 0.001,
        unite: "m",
        reussi: "Oui : 12 ÷ 5 = 12/5 = 2,4 m. Et 5 × 2,4 = 12 : les cinq rubans font bien 12 m.",
        rate: "Un ruban, c'est 12 m partagés en 5 : 12/5. Pose la division, et continue après la virgule.",
        indices: {
          "2": "C'est le quotient entier : 5 × 2 = 10. Il reste 2 m à partager en cinq, soit 0,4 m de plus.",
          "2.2": "Le reste de la division euclidienne n'est pas la partie décimale : les 2 m qui restent, partagés en 5, font 0,4 m.",
          "0.42": "Tu as divisé 5 par 12. C'est 12 m qu'on partage en 5 rubans.",
          "60": "Tu as multiplié. Cinq rubans pour 12 m : chacun est plus court que 12 m.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ta calculatrice affiche 1 ÷ 3 = 0,3333333. Est-ce que 1/3 = 0,3333333 ?",
        reponses: [
          { id: "a", texte: "Oui : la calculatrice ne se trompe pas" },
          { id: "b", texte: "Non : c'est une valeur arrondie de 1/3" },
          { id: "c", texte: "Non : 1/3 = 0,3" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège : 0,3333333 × 3 = 0,9999999, pas 1. L'écran n'a pas la place pour plus de chiffres, mais la division, elle, ne s'arrête jamais. 1/3 est exact ; son écriture décimale ne l'est pas.",
          b: "Oui. La division de 1 par 3 ne s'arrête jamais : 0,333… L'écran la coupe. 1/3 est un nombre exact, mais pas un nombre décimal.",
          c: "0,3 × 3 = 0,9 : il manque un dixième. 1/3 n'a pas d'écriture décimale exacte ; 0,3, 0,33 et 0,3333333 n'en sont que des valeurs arrondies.",
        },
      },
    ],
    mots: [
      { mot: "La fraction-quotient", texte: "a/b est le nombre qui, multiplié par b, donne a : le quotient exact de a par b. 7/3 × 3 = 7." },
      { mot: "Un nombre non décimal", texte: "Un nombre dont la division ne s'arrête jamais, comme 1/3 = 0,333… ou 7/3. On l'écrit en fraction, ou on en donne une valeur arrondie." },
      { mot: "Écrire 7/3 autrement", texte: "7/3 = 6/3 + 1/3 = 2 + 1/3 : deux unités et un tiers. Cette écriture dit tout de suite entre quels entiers il se trouve." },
    ],
  },
};
