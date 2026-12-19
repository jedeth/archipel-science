/*
  ÎLE « LE CIRCUIT » — LES LIGNES DE LA CARTE
  Les étapes du primaire et du collège : leur résumé et leur pictogramme (voir MOULE.md, § 5).
  Et, depuis le 14 décembre 2026, trois de la seconde, à l'atelier du circuit (12, 13 et 14).
*/
export const RESUMES = {
  // Étape 1, « La boucle »
  circuit1: "Une pile, une petite ampoule et un seul fil. Tu relies une borne de la pile à l'ampoule. L'ampoule s'allume-t-elle ? Et sinon, que manque-t-il à ton montage ?",
  // Étape 2, « Ça passe ou ça ne passe pas »
  circuit2: "L'ampoule est éteinte : il reste un trou entre deux fils. Tu le bouches tour à tour avec une gomme, une règle en plastique et un trombone. Avec lequel l'ampoule s'allume-t-elle ?",
  // Étape 3, « La guirlande de Noël »
  circuit3: "Deux guirlandes à piles de trois ampoules. Dans l'une, les ampoules sont à la file sur un seul fil. Dans l'autre, chacune a ses propres fils. L'ampoule du milieu grille. Que deviennent les deux autres ?",
  // Étape 4, « Le débit »
  circuit4: "Imagine le fil comme un tuyau et le courant comme l'eau qui y coule. Dans une boucle avec une pile et une ampoule, passe-t-il autant de courant après l'ampoule qu'avant, ou en garde-t-elle une partie ? Parie, puis mesure aux deux endroits.",
  // Étape 5, « La hauteur de chute »
  circuit5: "Une pile allume faiblement ton ampoule. Deux piles mises bout à bout la font briller bien plus. Si le courant est de l'eau qui coule, que change-t-on en ajoutant une pile : le tuyau, la quantité d'eau, ou autre chose ?",
  // Étape 6, « Le frein »
  circuit6: "Pince un tuyau d'arrosage : l'eau coule moins. Dans ton circuit, une petite pièce pince le courant de la même façon. Ajoute une pile, puis ajoute un deuxième frein : comment le courant réagit-il à chaque fois ?",
  // Étape 7, « La facture »
  circuit7: "Sur chaque appareil de la maison, une étiquette porte un nombre suivi d'un W. Le four en affiche beaucoup, la lampe très peu. Mais la lampe reste allumée toute la soirée. Lequel des deux pèse le plus lourd sur la facture ?",
  // Étape 8, « Le fil qui chauffe »
  circuit8: "Dans une petite ampoule à filament, un fil très fin brille, brûlant. Les fils qui lui amènent le courant restent froids. Pourtant c'est le même courant qui traverse toute la boucle. Pourquoi chauffe-t-il l'un et pas les autres ?",
  // Étape 9, « Le citron »
  circuit9: "Un citron, un clou, un fil de cuivre. Plante-les dans le fruit sans qu'ils se touchent, relie-les à un appareil de mesure : l'aiguille bouge. Cela marche-t-il encore avec deux clous identiques ?",
  // Étape 12, « Ce qui entre ressort » (la seconde, 14 décembre 2026)
  circuit12: "Un carrefour dans le circuit : 3 ampères arrivent par un fil, deux fils repartent, l'un emporte 1 ampère. Combien passe dans l'autre ? Puis fais le tour d'une boucle au voltmètre : les tensions des trois lampes, bout à bout, font-elles celle de la pile ?",
  // Étape 13, « La carte d'identité du dipôle » (la seconde, 12 décembre 2026 ; jouable le 14)
  circuit13: "Fais varier la tension aux bornes d'une résistance et note le courant : les points s'alignent sur une droite par l'origine. Recommence avec une lampe : la courbe se couche. Et avec une thermistance réchauffée dans la main ? Lis la température sur sa courbe.",
  // Étape 14, « La courbe qui donne la température » (14 décembre 2026)
  circuit14: "Plonge la thermistance dans une eau de 0 à 100 °C et note sa résistance à chaque température : les points dessinent sa courbe d'étalonnage. Puis plonge-la dans le thé, qui affiche 40 Ω. Quelle est la température du thé ?",
  // Étape 11, « Le capteur »
  circuit11: "Ton robot doit savoir s'il fait jour ou nuit, mais il ne lit que des nombres. Tu as un composant qui freine plus ou moins le courant selon la lumière, et un frein ordinaire. Comment les brancher pour que la lumière devienne un nombre ?",
};

export const PICTOS = {
  // Une ampoule, une pile, et le fil qui fait la boucle de l'une à l'autre.
  circuit1: '<path class="t" d="M7.5 7H4v12h5M16.5 7H20v12h-5"/><circle class="p" cx="12" cy="7" r="4.5"/><rect class="e" x="9" y="16.5" width="6" height="5" rx="1"/>',
  // Un trombone et une gomme.
  circuit2: '<path class="t" d="M5 8v9a3.5 3.5 0 0 0 7 0V6.5a2.5 2.5 0 0 0-5 0V16"/><rect class="p" x="15" y="11" width="6.5" height="10" rx="1.5"/>',
  // Un fil de guirlande et ses trois ampoules.
  circuit3: '<path class="t" d="M2 6q10 8 20 0"/><circle class="p" cx="6" cy="11.3" r="2.6"/><circle class="c" cx="12" cy="13" r="2.6"/><circle class="p" cx="18" cy="11.3" r="2.6"/>',
  // Un ampèremètre sur son fil : un cadran rond, la lettre A.
  circuit4: '<path class="t" d="M1 12h3M20 12h3"/><circle class="c" cx="12" cy="12" r="8"/><path class="t" d="M9 16l3-8 3 8M10.2 13.5h3.6"/>',
  // Une marche qui descend, et une flèche qui tombe : la hauteur de chute.
  circuit5: '<path class="t" d="M2 6h8v12h12"/><path class="t" d="M15 4v9M12 10l3 3 3-3"/>',
  // Une résistance en zigzag sur un fil.
  circuit6: '<path class="t" d="M1 12h4l2-5 3 10 3-10 3 10 2-5h5"/>',
  // Un compteur électrique et son éclair.
  circuit7: '<rect class="c" x="4" y="2.5" width="16" height="19" rx="2"/><path class="p" d="M13.5 5L8 13h4l-1.5 6L16 11h-4z"/>',
  // Une ampoule à filament, le filament rouge.
  circuit8: '<circle class="c" cx="12" cy="10" r="7.5"/><path class="t" d="M7.5 10.5l1.5-2.5 1.5 2.5 1.5-2.5 1.5 2.5 1.5-2.5 1.5 2.5"/><rect class="e" x="9.5" y="17.5" width="5" height="4" rx="1"/>',
  // Un citron et ses deux métaux plantés.
  circuit9: '<ellipse class="p" cx="12" cy="16" rx="10" ry="6"/><path class="t" d="M8 13V3M16 13V3"/>',
  // Un nœud : un fil qui arrive et se sépare en deux, une flèche sur chacun.
  circuit12: '<path class="t" d="M2 12h8M10 12l10-7M10 12l10 7"/><circle class="p" cx="10" cy="12" r="2.6"/><path class="t" d="M17 3.5l3 1.5-1.5 3M17 20.5l3-1.5-1.5-3"/>',
  // Un petit graphique : deux axes, une droite qui part de l'origine, une courbe qui se couche.
  circuit13: '<path class="t" d="M3 2v19h19"/><path class="t" d="M3 21L19 5"/><path class="p" d="M3 21C6 11 11 9 21 8"/>',
  // La courbe d'étalonnage qui descend, et la lecture à l'envers.
  circuit14: '<path class="t" d="M3 2v19h19"/><path class="p" d="M4 4C7 13 12 17 21 18"/><path class="t" d="M3 13.5h6.5V21"/>',
  // Deux résistances l'une sur l'autre, la seconde sous un rayon de lumière.
  circuit11: '<path class="t" d="M8 1v4M8 11v2M8 19v4"/><rect class="c" x="5" y="5" width="6" height="6"/><rect class="p" x="5" y="13" width="6" height="6"/><path class="e" d="M21 9l-6 5M15 14h3M15 14v-3"/>',
};
