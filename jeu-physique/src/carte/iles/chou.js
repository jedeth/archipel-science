/*
  ÎLE « LE CHOU ROUGE » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5). Les étapes 3 à 6,
  du collège, se jouent depuis le 14 décembre 2026 : leurs résumés (ceux écrits avec les cartes ; celui
  de chou6 accordé à sa fiche) et leurs pictogrammes sont ici aussi.
  Le 18 décembre 2026 (P4b, la chimie de première), chou8 se jouent : leurs résumés, tels quels,
  et leurs pictogrammes sont passés ici.
*/
export const RESUMES = {
  // Étape 1, « La potion qui change de couleur »
  chou1: "Trois verres de jus de chou rouge, bien violets. Dans le premier, on presse un citron. Dans le troisième, on verse une poudre blanche de cuisine. De quelle couleur seront les trois verres ?",
  // Étape 2, « Le citron et le savon »
  chou2: "Cinq verres de jus de chou rouge. Dans chacun, autre chose : citron, vinaigre, eau, bicarbonate, eau savonneuse. Le citron pique la langue, le savon pique les yeux. Donneront-ils la même couleur ?",
  // Étape 3, « L'échelle de 0 à 14 »
  chou3: "Ton jus de chou donne des couleurs, pas des mesures. Voici une échelle graduée de 0 à 14, et un papier qui change de teinte. Où ranger le citron, l'eau, le savon ? Trempe, lis le nombre, et place chaque flacon.",
  // Étape 4, « Diluer ne suffit pas »
  chou4: "Un verre de vinaigre : acide. Tu ajoutes de l'eau, encore de l'eau, des litres d'eau. Le mélange devient moins acide, mais peut-il finir de l'autre côté, avec le savon ? Dilue dix fois, cent fois, mille fois, et note.",
  // Étape 5, « Le duel »
  chou5: "Du jus de citron dans le jus de chou : rose. Tu ajoutes de l'eau savonneuse, goutte après goutte, et la couleur hésite. Y a-t-il un moment où ni l'un ni l'autre ne gagne ? Arrête-toi pile sur le violet.",
  // Étape 6, « L'acide qui ronge »
  chou6: "Un œuf oublié dans un verre de vinaigre. Des bulles couvrent sa coquille et, quelques jours plus tard, elle a disparu. Qu'est-ce qui l'a rongée, et d'où sortent ces bulles ? Recommence avec un morceau de craie.",
  // Étape 12, « Les losanges rouges » (collège, 15 décembre 2026, au matin : la 6e)
  chou12: "Sous l'évier, de l'eau de Javel et un détartrant. Sur chaque bouteille, un losange au bord rouge et un dessin noir. Que disent ces dessins ? Et pourquoi ne faut-il jamais verser deux produits ensemble ?",
  // Étape 13, « Le compte des ions » (collège, 15 décembre 2026 : les ions H⁺ et HO⁻, en 3e)
  chou13: "Le citron, le vinaigre et le soda sont acides ; le savon et la lessive, basiques. Au fond de l'eau, des ions nagent, H⁺ et HO⁻. Lequel des deux décide du pH ?",
  // Étape 8, « Le couple » (jouable le 18 décembre 2026, P4b)
  chou8: "Un acide ne voyage jamais seul : dès qu'il lâche quelque chose, il devient une autre espèce, qui peut le reprendre. Qu'est-ce qui passe ainsi de main en main ? Marie chaque acide avec son partenaire, et suis l'échange.",
};
export const PICTOS = {
  // Un verre de jus, et la goutte qui va y tomber.
  chou1: '<path class="c" d="M5.5 8h13L17 21.5H7Z"/><path class="p" d="M6.1 13h11.8L17 21.5H7Z"/><path class="p" d="M12 1.8q2.6 3 0 4.6q-2.6-1.6 0-4.6Z"/>',
  // Un citron, un savon et ses bulles.
  chou2: '<ellipse class="p" cx="8" cy="9" rx="5.5" ry="4.2"/><path class="t" d="M1.8 9h.7M13.5 9h.8"/><rect class="c" x="9.5" y="14" width="12" height="7" rx="2.5"/><circle class="c" cx="18" cy="9" r="2"/><circle class="c" cx="21" cy="5.5" r="1.3"/>',
  // Une bande de papier pH trempée dans un verre.
  chou3: '<path class="c" d="M3.5 9h12L14 22H5Z"/><rect class="c" x="11" y="2" width="4" height="17" rx=".8"/><rect class="p" x="11" y="12" width="4" height="7"/>',
  // Trois verres, de moins en moins remplis d'acide : la dilution.
  chou4: '<path class="c" d="M1.8 8h6l-.8 13H2.6Z"/><path class="p" d="M2.2 12h5.2l-.4 9H2.6Z"/><path class="c" d="M9 8h6l-.8 13H9.8Z"/><path class="p" d="M9.6 16h4.8l-.3 5H9.8Z"/><path class="c" d="M16.2 8h6l-.8 13H17Z"/><path class="p" d="M17 19h4.6l-.2 2H17Z"/>',
  // Un compte-gouttes au-dessus d'un verre.
  chou5: '<path class="c" d="M5 11h14l-1.8 11H6.8Z"/><path class="p" d="M5.6 15h12.8l-1.2 7H6.8Z"/><rect class="e" x="10.5" y="1.5" width="3" height="5" rx="1"/><path class="t" d="M12 6.5v2"/><circle class="p" cx="12" cy="9.5" r="1"/>',
  // Un œuf dans un verre, et ses bulles.
  chou6: '<path class="c" d="M4 4h16l-1.5 18h-13Z"/><ellipse class="c" cx="12" cy="15" rx="4.5" ry="5.5"/><circle class="t" cx="7" cy="10" r="1"/><circle class="t" cx="17" cy="9" r="1"/><circle class="t" cx="16.8" cy="14" r="1"/>',
  // Un losange au bord rouge, et son point d'exclamation.
  chou12: '<path class="p" d="M12 1.5L22.5 12L12 22.5L1.5 12Z"/><path class="c" d="M12 4.6L19.4 12L12 19.4L4.6 12Z"/><path class="t" d="M12 7.5v6"/><circle class="e" cx="12" cy="16.3" r="1.2"/>',
  // Un bécher, et des ions H⁺ (pleins) plus nombreux que les HO⁻ (creux).
  chou13: '<path class="t" d="M5 3v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3"/><circle class="p" cx="9" cy="10" r="1.6"/><circle class="p" cx="14" cy="9" r="1.6"/><circle class="p" cx="11" cy="15" r="1.6"/><circle class="p" cx="15.5" cy="15" r="1.6"/><circle class="c" cx="8.5" cy="17" r="1.6"/>',
  // Un acide et sa base, et le proton qui va de l'un à l'autre, dans les deux sens.
  chou8: '<circle class="p" cx="5" cy="12" r="4"/><circle class="c" cx="19" cy="12" r="4"/><path class="t" d="M9 10h6l-2-2M15 14H9l2 2"/>',
};
