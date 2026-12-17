/*
  ÎLE « LA CHUTE » — LES LIGNES DE LA CARTE
  Les étapes qui se jouent : leur résumé et leur pictogramme (voir MOULE.md, § 5). Les trois
  du primaire, et les trois du collège (MOULE.md, § 8) : la 4 depuis le 6 décembre 2026, la 5
  et la 7 depuis le 7 décembre (des ateliers vus de côté, ATELIER.md § 3 ter). Et la 11, de
  la seconde, depuis le 14 décembre 2026 (le monde du mouvement, une chronophotographie), et la 12,
  le même jour (la variabilité de la mesure, un talon de seconde jusque-là).
*/
export const RESUMES = {
  // Étape 1, « Qui bouge, au juste ? »
  chute1: "Tu es assis dans un train qui roule. Ton voisin dit que tu ne bouges pas. Sur le quai, une dame dit que tu files. Qui des deux a raison ?",
  // Étape 2, « Image par image »
  chute2: "Deux billes roulent sur une table. Un appareil garde une image tous les dixièmes de seconde. L'une laisse des points serrés, l'autre des points écartés. Laquelle roule le plus vite ?",
  // Étape 3, « Le marteau et la plume »
  chute3: "Sur Terre, le marteau tombe avant la plume. Un astronaute refait l'expérience sur la Lune, où il n'y a pas d'air. Qui touche le sol en premier ?",
  // Étape 4, « Un, trois, cinq, sept » (collège)
  chute4: "Une bille tombe, et l'écran garde une image tous les dixièmes de seconde. Mesure le chemin parcouru d'une image à la suivante. Les écarts grandissent, mais pas n'importe comment : quelle suite de nombres vois-tu apparaître ?",
  // Étape 5, « La pente qui ralentit le temps » (collège)
  chute5: "Une chute va trop vite pour tes yeux et pour ton chronomètre. Fais plutôt rouler la bille sur une longue planche à peine penchée : tout se passe au ralenti. Est-ce encore la même loi que pour la chute, ou une autre ?",
  // Étape 6, « De plus en plus vite »
  chute6: "Tu sais mesurer la vitesse de la bille entre deux images. Elle augmente, c'est sûr. Mais de combien gagne-t-elle à chaque dixième de seconde : toujours autant, ou de plus en plus ?",
  // Étape 7, « Le boulet et le mât » (collège)
  chute7: "Un bateau file sur l'eau. Du haut du mât, un marin lâche une bouteille. Pendant la chute, le bateau continue d'avancer. Où la bouteille touche-t-elle le pont : au pied du mât, ou plus en arrière ? Parie, puis lâche-la.",
  // Étape 11, « La flèche de la vitesse » (la seconde, 12 décembre 2026 ; jouable le 14)
  chute11: "Sur la chronophotographie de la bille, dessine à chaque image une flèche : direction, sens, longueur disent la vitesse. D'une image à la suivante, la flèche s'allonge. Dans quel sens pointe la différence entre deux flèches, et qui tire dans ce sens-là ?",
  // Étape 12, « Dix lâchers, dix temps » (14 décembre 2026)
  chute12: "Une balle lâchée de 2 m, et vingt élèves qui la chronomètrent : vingt temps, et pas deux pareils. Range-les dans un histogramme, calcule leur moyenne et leur écart-type. Pourquoi les temps lus sur une vidéo sont-ils plus serrés que ceux du pouce ?",
};

export const PICTOS = {
  // Un wagon sur ses rails.
  chute1: '<rect class="p" x="2" y="6" width="20" height="10" rx="2"/><rect class="c" x="5" y="8.5" width="5" height="4"/><rect class="c" x="14" y="8.5" width="5" height="4"/><circle class="e" cx="7" cy="18.5" r="2"/><circle class="e" cx="17" cy="18.5" r="2"/><path class="t" d="M1.5 21.5h21"/>',
  // Une bille photographiée quatre fois, de plus en plus loin.
  chute2: '<path class="t" d="M1.5 17h21"/><circle class="c" cx="3.8" cy="14.5" r="2"/><circle class="c" cx="8.5" cy="14.5" r="2"/><circle class="c" cx="14" cy="14.5" r="2"/><circle class="p" cx="20" cy="14.5" r="2.2"/>',
  // Un marteau et une plume.
  chute3: '<rect class="e" x="2.5" y="3" width="10" height="4.5" rx="1"/><path class="t" d="M7.5 7.5v13.5"/><path class="p" d="M17.5 3q4.5 6 0 13q-4.5-7 0-13Z"/><path class="t" d="M17.5 8v13"/>',
  // Une bille qui tombe, photographiée image par image : des positions de plus en plus écartées.
  chute4: '<line class="t" x1="6" y1="2" x2="6" y2="22"/><circle class="c" cx="15" cy="3.5" r="2"/><circle class="c" cx="15" cy="6.5" r="2"/><circle class="c" cx="15" cy="11" r="2"/><circle class="p" cx="15" cy="19.5" r="3"/>',
  // Une planche à peine penchée, et la bille qui y roule, photographiée trois fois.
  chute5: '<path class="t" d="M2 13L22 19"/><circle class="c" cx="5" cy="10.5" r="2"/><circle class="c" cx="10" cy="12" r="2"/><circle class="p" cx="18" cy="14.5" r="3"/><path class="t" d="M1.5 22h21"/>',
  // Trois courbes empilées : une qui se creuse, une droite qui monte, une droite plate.
  chute6: '<path class="t" d="M3 8Q12 8 21 2"/><path class="t" d="M3 15L21 10"/><path class="t" d="M3 20h18"/>',
  // Un mât sur sa coque, et la bouteille tombée à son pied.
  chute7: '<path class="t" d="M12 3v13"/><path class="p" d="M3 16h18l-3 5H6Z"/><circle class="c" cx="15" cy="13.5" r="2.2"/><circle class="c" cx="15" cy="7" r="1.5" opacity="0.5"/>',
  // Trois images d'une balle lancée, et une flèche qui part de celle du milieu.
  chute11: '<circle class="p" cx="4" cy="14" r="2.2"/><circle class="p" cx="10" cy="8" r="2.2"/><circle class="p" cx="17" cy="7" r="2.2"/><path class="t" d="M10 8l9 4.5"/><path class="e" d="M21.5 13.8l-4.2 1.4 1.6-4.6z"/><path class="t" d="M2 21.5h20"/>',
  // Un histogramme de mesures et le trait de leur moyenne.
  chute12: '<path class="t" d="M2 21.5h20"/><rect class="p" x="3.5" y="15" width="4" height="6.5"/><rect class="p" x="8" y="9" width="4" height="12.5"/><rect class="p" x="12.5" y="12" width="4" height="9.5"/><rect class="p" x="17" y="17.5" width="4" height="4"/><path class="t" d="M11 3v18.5"/>',
};
