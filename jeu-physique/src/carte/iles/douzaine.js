/*
  ÎLE « LA DOUZAINE DU CHIMISTE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Sa première étape, du
  collège, se joue depuis le 14 décembre 2026 (elle manquait au parcours de physique-chimie de la
  seconde) : son résumé (celui écrit avec la carte, tel quel) et son pictogramme sont ici ; puis, le
  même jour, ceux de six étapes du lycée, douzaine2 à douzaine6 et douzaine9 (le résumé de douzaine2
  accordé à sa fiche). Les résumés des autres étapes sont dans douzaine.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Compter en pesant »
  douzaine1: "Un sac de mille vis à compter avant ce soir. Tu n'as pas le temps, mais tu as une balance. Comment savoir combien il y en a sans en compter une seule ? Le chimiste fait pareil avec ses atomes, qui sont bien plus petits que des vis.",
  // Étape 2, « Le paquet géant » (jouable le 14 décembre 2026)
  douzaine2: "Le boulanger compte par douzaines, le chimiste par moles : un paquet de six cent mille milliards de milliards d'atomes. Pourquoi un nombre aussi énorme ? Que pèse une mole d'eau, et combien de molécules bois-tu dans un verre ?",
  // Étape 3, « Le poids du paquet » (jouable le 14 décembre 2026)
  douzaine3: "Une mole de carbone pèse 12 g, une mole d'oxygène 16 g. Lis-le dans le tableau périodique. Que pèse alors une mole de dioxyde de carbone, CO₂ ? Et combien de moles dans un verre d'eau de 18 g ?",
  // Étape 4, « Paquets par litre » (jouable le 14 décembre 2026)
  douzaine4: "Tu dissous 58,5 g de sel dans un litre d'eau. Combien de moles de sel par litre ? Et si tu en verses la moitié dans un autre verre, la concentration change-t-elle ? Prépare une solution à 0,1 mole par litre sans te tromper.",
  // Étape 5, « La recette exacte » (jouable le 14 décembre 2026)
  douzaine5: "Deux hydrogènes pour un oxygène : une molécule d'eau. Une réaction se lit comme une recette, avec ses proportions. Pour brûler du méthane, combien faut-il de dioxygène ? Équilibre l'équation : rien ne se perd, les atomes se comptent.",
  // Étape 6, « Le pain qui manque » (jouable le 14 décembre 2026)
  douzaine6: "Dix pains, trois steaks : combien de sandwichs ? Trois, et il reste du pain. Dans une réaction, un ingrédient s'épuise le premier et arrête tout. Lequel, pour ton mélange ? Trouve le réactif limitant avant de tout mélanger.",
  // Étape 9, « La couleur qui dose » (jouable le 14 décembre 2026)
  douzaine9: "Plus un sirop est concentré, plus il est foncé. Prépare une gamme de verres de concentration connue, compare la couleur de l'inconnu, et lis sa concentration. Jusqu'où l'œil suffit-il ? Et que ferait un appareil à sa place ?",
};

export const PICTOS = {
  // Une balance de cuisine, son écran, et un petit tas posé sur le plateau.
  douzaine1: '<rect class="c" x="3" y="15" width="18" height="7" rx="1.5"/><rect class="e" x="8" y="17" width="8" height="3"/><path class="t" d="M3 13h18"/><path class="p" d="M6 13l2-4 2 1 2-3 2 3 2-1 2 4z"/>',
  // Des paquets : un carré par mole.
  douzaine2: '<rect class="p" x="2" y="12" width="9" height="9"/><rect class="p" x="13" y="12" width="9" height="9"/><rect class="c" x="7.5" y="2" width="9" height="9"/>',
  // Une balance, et un bocal sur son plateau.
  douzaine3: '<rect class="c" x="3" y="16" width="18" height="6"/><path class="t" d="M3 14h18"/><rect class="p" x="8" y="4" width="8" height="10"/>',
  // Un pot gradué, et des grains dissous.
  douzaine4: '<path class="c" d="M5 3v18h14V3"/><path class="t" d="M5 9h14"/><circle class="e" cx="9" cy="14" r="1.2"/><circle class="e" cx="14" cy="12" r="1.2"/><circle class="e" cx="12" cy="18" r="1.2"/><circle class="e" cx="16" cy="17" r="1.2"/>',
  // Des molécules en boules, avant et après.
  douzaine5: '<circle class="e" cx="6" cy="12" r="3"/><circle class="c" cx="2.5" cy="12" r="1.8"/><circle class="c" cx="9.5" cy="12" r="1.8"/><path class="t" d="M12 12h4"/><circle class="p" cx="19" cy="10" r="2.5"/><circle class="c" cx="21.5" cy="14" r="1.6"/><circle class="c" cx="16.5" cy="14" r="1.6"/>',
  // Un sandwich : deux pains, un steak.
  douzaine6: '<path class="c" d="M3 9q9-6 18 0z"/><rect class="p" x="3" y="11" width="18" height="3"/><path class="c" d="M3 16h18q-9 5-18 0z"/>',
  // Une gamme de tubes, du clair au foncé.
  douzaine9: '<rect class="c" x="2" y="4" width="4" height="16"/><rect class="c" x="8" y="4" width="4" height="16"/><rect class="p" x="8" y="14" width="4" height="6"/><rect class="c" x="14" y="4" width="4" height="16"/><rect class="p" x="14" y="9" width="4" height="11"/><rect class="e" x="20" y="4" width="3" height="16"/>',
};
