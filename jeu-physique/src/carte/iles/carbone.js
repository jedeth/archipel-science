/*
  ÎLE « LES CHAÎNES DE CARBONE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Sa première étape, du
  collège, se joue depuis le 14 décembre 2026 (elle manquait au parcours de physique-chimie de la
  seconde) : son résumé (celui écrit avec la carte, tel quel) et son pictogramme sont ici. Et la 12,
  de seconde, se joue depuis le même jour (le schéma de Lewis, un talon jusque-là). Les résumés des
  autres étapes sont dans carbone.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Quatre bras »
  carbone1: "Des atomes aimantés sur la table : le carbone a quatre bras, l'hydrogène un seul, l'oxygène deux. Assemble-les sans laisser un bras libre. Combien de molécules différentes peux-tu faire avec un carbone ? Avec deux ?",
  // Étape 12, « Des points et des traits » (14 décembre 2026)
  carbone12: "Pose les atomes de l'eau avec leurs électrons de valence : un point par électron seul, un trait par paire. Forme les liaisons une à une, jusqu'à ce que chaque atome ait huit électrons autour de lui, deux pour l'hydrogène. Que reste-t-il à l'oxygène ?",
  // Étape 2, « Un, deux, trois, quatre »
  carbone2: "Un carbone : le méthane, le gaz de ville. Deux : l'éthane. Trois : le propane. Quatre : le butane du briquet. Que change une chaîne plus longue ? Trouve pourquoi le butane est liquide dans le briquet et gazeux dès qu'il sort.",
  // Étape 3, « Les mêmes pièces, un autre meuble »
  carbone3: "Quatre carbones et dix hydrogènes : tu peux les assembler en ligne, ou en Y. Même formule, deux molécules, deux odeurs, deux températures d'ébullition. Combien de façons différentes pour cinq carbones ? Dessine-les toutes.",
  // Étape 4, « L'écriture rapide »
  carbone4: "Dessiner chaque hydrogène prend un temps fou. Les chimistes écrivent CH₃, puis des zigzags où chaque coin est un carbone et où les hydrogènes se devinent. Peux-tu lire une molécule écrite en zigzag, et retrouver sa formule ?",
  // Étape 5, « Le petit bout qui change tout »
  carbone5: "Prends une chaîne de carbones et accroche-lui un OH au bout : c'est un alcool. Un COOH : un acide, celui du vinaigre. Le même squelette, un petit groupe en plus, et tout change. Quels groupes reconnais-tu sur la bouteille de parfum ?",
};

export const PICTOS = {
  // Un atome de carbone et ses quatre bras, un hydrogène au bout de chacun.
  carbone1: '<path class="t" d="M12 4v16M4 12h16"/><circle class="e" cx="12" cy="12" r="4.5"/><circle class="c" cx="12" cy="3.5" r="2"/><circle class="c" cx="20.5" cy="12" r="2"/><circle class="c" cx="12" cy="20.5" r="2"/><circle class="c" cx="3.5" cy="12" r="2"/>',
  // L'eau en schéma de Lewis : deux liaisons, deux doublets non liants.
  carbone12: '<path class="t" d="M5 12h3.5M15.5 12h3.5M9.5 5h5M9.5 19h5"/><circle class="e" cx="12" cy="12" r="3.5"/><circle class="c" cx="3" cy="12" r="2"/><circle class="c" cx="21" cy="12" r="2"/>',
  // Quatre carbones en chaîne, en zigzag.
  carbone2: '<path class="t" d="M3 16l6-8 6 8 6-8"/><circle class="e" cx="3" cy="16" r="2"/><circle class="e" cx="9" cy="8" r="2"/><circle class="e" cx="15" cy="16" r="2"/><circle class="e" cx="21" cy="8" r="2"/>',
  // Quatre carbones en Y : trois en ligne, le quatrième en branche au milieu.
  carbone3: '<path class="t" d="M3 18l9-5 9 5M12 13V4"/><circle class="e" cx="3" cy="18" r="2"/><circle class="e" cx="12" cy="13" r="2"/><circle class="e" cx="21" cy="18" r="2"/><circle class="c" cx="12" cy="4" r="2"/>',
  // La ligne brisée de la formule topologique, sans un atome dessiné.
  carbone4: '<path class="t" d="M2 16l5-8 5 8 5-8 5 8"/>',
  // Une chaîne, et au bout le petit groupe greffé, en couleur.
  carbone5: '<path class="t" d="M2 16l5-8 5 8 4-6"/><circle class="e" cx="7" cy="8" r="1.6"/><circle class="e" cx="12" cy="16" r="1.6"/><circle class="p" cx="18.5" cy="7" r="3.5"/>',
};
