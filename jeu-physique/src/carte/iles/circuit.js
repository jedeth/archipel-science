/*
  ÎLE « LE CIRCUIT » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5).
*/
export const RESUMES = {
  // Étape 1, « La boucle »
  circuit1: "Une pile, une petite ampoule et un seul fil. Tu relies une borne de la pile à l'ampoule. L'ampoule s'allume-t-elle ? Et sinon, que manque-t-il à ton montage ?",
  // Étape 2, « Ça passe ou ça ne passe pas »
  circuit2: "L'ampoule est éteinte : il reste un trou entre deux fils. Tu le bouches tour à tour avec une gomme, une règle en plastique et un trombone. Avec lequel l'ampoule s'allume-t-elle ?",
  // Étape 3, « La guirlande de Noël »
  circuit3: "Deux guirlandes à piles de trois ampoules. Dans l'une, les ampoules sont à la file sur un seul fil. Dans l'autre, chacune a ses propres fils. L'ampoule du milieu grille. Que deviennent les deux autres ?",
};

export const PICTOS = {
  // Une ampoule, une pile, et le fil qui fait la boucle de l'une à l'autre.
  circuit1: '<path class="t" d="M7.5 7H4v12h5M16.5 7H20v12h-5"/><circle class="p" cx="12" cy="7" r="4.5"/><rect class="e" x="9" y="16.5" width="6" height="5" rx="1"/>',
  // Un trombone et une gomme.
  circuit2: '<path class="t" d="M5 8v9a3.5 3.5 0 0 0 7 0V6.5a2.5 2.5 0 0 0-5 0V16"/><rect class="p" x="15" y="11" width="6.5" height="10" rx="1.5"/>',
  // Un fil de guirlande et ses trois ampoules.
  circuit3: '<path class="t" d="M2 6q10 8 20 0"/><circle class="p" cx="6" cy="11.3" r="2.6"/><circle class="c" cx="12" cy="13" r="2.6"/><circle class="p" cx="18" cy="11.3" r="2.6"/>',
};
