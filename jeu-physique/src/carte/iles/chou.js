/*
  ÎLE « LE CHOU ROUGE » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5).
*/
export const RESUMES = {
  // Étape 1, « La potion qui change de couleur »
  chou1: "Trois verres de jus de chou rouge, bien violets. Dans le premier, on presse un citron. Dans le troisième, on verse une poudre blanche de cuisine. De quelle couleur seront les trois verres ?",
  // Étape 2, « Le citron et le savon »
  chou2: "Cinq verres de jus de chou rouge. Dans chacun, autre chose : citron, vinaigre, eau, bicarbonate, eau savonneuse. Le citron pique la langue, le savon pique les yeux. Donneront-ils la même couleur ?",
};
export const PICTOS = {
  // Un verre de jus, et la goutte qui va y tomber.
  chou1: '<path class="c" d="M5.5 8h13L17 21.5H7Z"/><path class="p" d="M6.1 13h11.8L17 21.5H7Z"/><path class="p" d="M12 1.8q2.6 3 0 4.6q-2.6-1.6 0-4.6Z"/>',
  // Un citron, un savon et ses bulles.
  chou2: '<ellipse class="p" cx="8" cy="9" rx="5.5" ry="4.2"/><path class="t" d="M1.8 9h.7M13.5 9h.8"/><rect class="c" x="9.5" y="14" width="12" height="7" rx="2.5"/><circle class="c" cx="18" cy="9" r="2"/><circle class="c" cx="21" cy="5.5" r="1.3"/>',
};
