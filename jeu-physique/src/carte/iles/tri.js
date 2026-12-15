// ÎLE « LE GRAND TRI » : sur la carte, le résumé et le pictogramme des étapes du primaire et du collège,
// et, depuis le 14 décembre 2026, de la 13, de seconde (la dilution, un talon jusque-là), et de la 14,
// du collège (corps pur ou mélange, le dernier talon du cycle 4).
// Le résumé pose la scène de la fiche (contenus/tri.js) et sa question, sans la réponse.
export const RESUMES = {
  tri1: "Sur la table, un caillou, une seringue pleine d'eau et une seringue pleine d'air, sans aiguille, le bout bouché. Tu serres le caillou, tu pousses sur les pistons. Lequel des trois se laisse tasser dans moins de place ?",
  tri2: "Trois glaçons enfermés dans un bocal, le tout posé sur la balance : 250 g. Tu attends, sans ouvrir le bocal, qu'ils aient complètement fondu. Que marque la balance maintenant ?",
  tri3: "Un verre d'eau sur la balance : 200 g. Tu y laisses tomber un morceau de sucre : 205 g. Tu remues jusqu'à ne plus voir le sucre du tout. Que marque la balance maintenant ?",
  tri4: "Un bocal d'eau marron, pleine de terre. Tu la verses dans un filtre à café en papier, posé dans un entonnoir au-dessus d'un verre. Qu'est-ce qui coule dans le verre ?",
  tri5: "Un gros point de feutre noir sur une bande de papier, dont le bas trempe dans un fond d'eau. L'eau se met à grimper dans le papier. Que verra-t-on sur la bande dix minutes plus tard ?",
  tri6: "Du sirop de grenadine, de l'eau, de l'huile. Tu les verses l'un après l'autre dans un grand verre, tout doucement, sans remuer. Que verra-t-on dans le grand verre ?",
  tri7: "De l'eau salée, et aucun filtre n'arrête le sel. Reste une idée : la faire bouillir. La vapeur qui s'échappe emporte-t-elle le sel avec elle ? Refroidis-la pour la rattraper en gouttes, et vérifie ce qu'il y a dedans.",
  tri8: "Une cuillère de sel dans un verre d'eau : elle disparaît. Une deuxième, une troisième… Peut-on continuer comme ça sans fin ? Compte les cuillères jusqu'à ce qu'il se passe quelque chose au fond du verre.",
  tri9: "Deux verres de sirop : un petit bien foncé, un grand tout pâle. Lequel contient le plus de sucre, et lequel est le plus sucré au goût ? Ce n'est pas forcément le même. Cherche le nombre qui dit la force d'un sirop.",
  tri10: "Fais comme un percepteur, qui compte tout ce qui entre et tout ce qui sort. Sur la balance, un flacon de vinaigre ; au goulot, un ballon plein de bicarbonate. Tu fais tomber la poudre : ça mousse, ça pétille. Que marque la balance à la fin ? Parie, puis pèse.",
  tri11: "L'air a l'air d'une seule chose : invisible, sans odeur, partout pareil. Pourtant, une partie seulement te sert à respirer. Combien de gaz s'y cachent, et lequel prend le plus de place ? Trie l'air comme tu as trié le reste.",
  // Étape 12, « Démasquer un gaz » (collège, 14 décembre 2026)
  tri12: "Au laboratoire, tu souffles avec une paille dans un tube d'eau de chaux : elle devient laiteuse. Ton voisin y pousse autant d'air de la salle avec une pompe : elle reste presque limpide. Qu'a donc ton souffle de plus ?",
  // Étape 13, « Allonger le sirop » (14 décembre 2026)
  tri13: "Un sirop à 10 g/L, une pipette, une fiole jaugée qu'on complète d'eau jusqu'au trait. Combien de sirop faut-il prélever pour obtenir 50 mL à 4 g/L ? Et combien de fois l'a-t-on dilué ?",
  // Étape 14, « Pur ou mélangé ? » (collège, 14 décembre 2026, le dernier talon du cycle 4)
  tri14: "Trois verres pareils, remplis d'un liquide limpide : de l'eau distillée, de l'eau du robinet, de l'eau salée. À l'œil, impossible de les distinguer. Lesquels contiennent autre chose que de l'eau ? Laisse sécher une goutte de chaque.",
  // Étape 15, « Ce que l'aimant attrape » (collège, 15 décembre 2026, au matin : la 6e)
  tri15: "Dans le bac de tri, des canettes, des boîtes de conserve, du papier d'aluminium : tous des métaux. Un aimant passe au-dessus : certains sautent, d'autres non. Lesquels ? Et que deviendraient-ils, jetés dans la nature ?",
};

export const PICTOS = {
  // Une seringue sans aiguille, debout, à moitié pleine.
  tri1: '<rect class="c" x="8" y="8" width="8" height="10.5" rx="1"/><rect class="p" x="8" y="12.5" width="8" height="6"/><path class="t" d="M12 12.5V3M8.5 3h7"/><rect class="e" x="11" y="18.5" width="2" height="3.5"/>',
  // Un glaçon posé sur la balance.
  tri2: '<rect class="c" x="7.5" y="3.5" width="9" height="9" rx="2"/><rect class="e" x="4" y="13.5" width="16" height="1.8" rx="0.9"/><rect class="p" x="5.5" y="15.3" width="13" height="6" rx="1.5"/>',
  // Un verre d'eau, un morceau de sucre au fond.
  tri3: '<path class="c" d="M6 3.5h12l-1.5 17.5h-9Z"/><path class="p" d="M6.6 10h10.8l-1 10h-8.8Z"/><rect class="e" x="10" y="14.5" width="4" height="4"/>',
  // L'entonnoir, son filtre, une goutte.
  tri4: '<path class="c" d="M3 3.5h18l-7 8.5v5h-4v-5Z"/><path class="p" d="M6 5h12l-6 7Z"/><circle class="e" cx="12" cy="20.3" r="1.6"/>',
  // La bande de papier : le point d'encre en bas, deux taches plus haut.
  tri5: '<rect class="c" x="8.5" y="2" width="7" height="20"/><circle class="e" cx="12" cy="17.5" r="2"/><ellipse class="p" cx="12" cy="11.5" rx="2.4" ry="1.6"/><ellipse class="p" cx="12" cy="6" rx="2.4" ry="1.6"/>',
  // Le grand verre et ses trois étages.
  tri6: '<rect class="e" x="6.5" y="15.5" width="11" height="5.5"/><rect class="p" x="6.5" y="9.5" width="11" height="6"/><rect class="c" x="6.5" y="5.5" width="11" height="4"/><path class="t" d="M6 2.5V21.5H18V2.5"/>',
  // Un ballon qui bout, et la goutte qui tombe au bout du tube.
  tri7: '<circle class="p" cx="7" cy="15" r="5.5"/><path class="t" d="M7 9.5V5L20 13"/><path class="c" d="M20 16.5q2 3 0 4q-2-1 0-4Z"/>',
  // Un verre d'eau, et le sel qui reste au fond.
  tri8: '<path class="t" d="M5 4l1.5 17h11L19 4"/><path class="p" d="M7.5 21q4.5-4 9 0Z"/><path class="t" d="M9 7h1M13 9h1M11 12h1"/>',
  // Deux verres, un pâle et un foncé.
  tri9: '<path class="c" d="M2 8l1 13h6l1-13Z"/><path class="p" d="M14 11l1 10h6l1-10Z"/>',
  // Une balance, et le flacon coiffé de son ballon.
  tri10: '<rect class="e" x="3" y="19" width="18" height="3" rx="1"/><path class="c" d="M9 18V12h6v6Z"/><ellipse class="p" cx="12" cy="6.5" rx="4" ry="5"/>',
  // Un tube retourné sur l'eau, l'eau montée d'un cinquième.
  tri11: '<path class="t" d="M8 22V5q4-4 8 0V22"/><path class="c" d="M8 22V18h8V22Z"/><path class="t" d="M3 18h18"/>',
  // Un tube à essai, et la bûchette qui s'y rallume.
  tri12: '<path class="c" d="M7.5 5.5V17a4.5 4.5 0 0 0 9 0V5.5Z"/><path class="t" d="M12 1.5V11"/><path class="p" d="M12 9.5q-3.5 4.5 0 8.5q3.5-4 0-8.5Z"/>',
  // La pipette, et la fiole jaugée qui l'attend.
  tri13: '<path class="t" d="M5 2v12l1.5 3 1.5-3V2"/><circle class="p" cx="16" cy="17" r="5"/><path class="c" d="M14.5 12.5V4h3v8.5Z"/><path class="t" d="M13.5 7h6"/>',
  // Deux verres : l'un d'une seule couleur, l'autre à deux couches.
  tri14: '<path class="c" d="M2 5h9l-1 15H3Z"/><path class="p" d="M2.6 11h7.8l-.6 9H3.2Z"/><path class="c" d="M13 5h9l-1 15h-7Z"/><path class="e" d="M13.5 10h8l-.3 4h-7.4Z"/><path class="p" d="M13.8 14h7.4l-.4 6h-6.6Z"/>',
  // Un aimant en fer à cheval, au-dessus d'une boîte de conserve.
  tri15: '<path class="p" d="M3 2v8a5.5 5.5 0 0 0 11 0V2h-3.2v8a2.3 2.3 0 0 1-4.6 0V2Z"/><rect class="c" x="14" y="13" width="7.5" height="9.5" rx="1"/><path class="t" d="M14 16h7.5M14 19.5h7.5"/>',
};
