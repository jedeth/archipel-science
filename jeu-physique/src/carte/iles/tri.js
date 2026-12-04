// ÎLE « LE GRAND TRI » : sur la carte, le résumé et le pictogramme des étapes du primaire.
// Le résumé pose la scène de la fiche (contenus/tri.js) et sa question, sans la réponse.
export const RESUMES = {
  tri1: "Sur la table, un caillou, une seringue pleine d'eau et une seringue pleine d'air, sans aiguille, le bout bouché. Tu serres le caillou, tu pousses sur les pistons. Lequel des trois se laisse tasser dans moins de place ?",
  tri2: "Trois glaçons enfermés dans un bocal, le tout posé sur la balance : 250 g. Tu attends, sans ouvrir le bocal, qu'ils aient complètement fondu. Que marque la balance maintenant ?",
  tri3: "Un verre d'eau sur la balance : 200 g. Tu y laisses tomber un morceau de sucre : 205 g. Tu remues jusqu'à ne plus voir le sucre du tout. Que marque la balance maintenant ?",
  tri4: "Un bocal d'eau marron, pleine de terre. Tu la verses dans un filtre à café en papier, posé dans un entonnoir au-dessus d'un verre. Qu'est-ce qui coule dans le verre ?",
  tri5: "Un gros point de feutre noir sur une bande de papier, dont le bas trempe dans un fond d'eau. L'eau se met à grimper dans le papier. Que verra-t-on sur la bande dix minutes plus tard ?",
  tri6: "Du sirop de grenadine, de l'eau, de l'huile. Tu les verses l'un après l'autre dans un grand verre, tout doucement, sans remuer. Que verra-t-on dans le grand verre ?",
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
};
