/*
  ÎLE « LE CIEL » — LES LIGNES DE LA CARTE
  Les étapes qui se jouent : leur résumé et leur pictogramme (voir MOULE.md, § 5). Les quatre
  du primaire, et depuis le 7 décembre 2026 les quatre du collège (MOULE.md, § 8). Le 14 décembre,
  une étape neuve du collège au bout du sentier, la douzième.
*/
export const RESUMES = {
  // Étape 1, « L'ombre du bâton »
  ciel1: "Deux villes, à 800 km l'une de l'autre. Un jour à midi, un bâton planté bien droit n'a aucune ombre dans la ville du sud, et une petite ombre dans celle du nord. Pourquoi cette différence, et que peut-elle nous apprendre ?",
  // Étape 2, « Le croissant »
  ciel2: "Ce soir, la Lune est un fin croissant. Quatre soirs plus tard, c'est un demi-disque. Encore une semaine, et la voilà toute ronde. Que lui arrive-t-il donc ?",
  // Étape 3, « La Terre penchée »
  ciel3: "En juin, le Soleil monte haut dans le ciel et les journées sont longues. En décembre, il reste bas et la nuit tombe tôt. C'est pourtant le même Soleil. Pourquoi fait-il plus chaud en été ?",
  // Étape 4, « Le petit pois et le ballon »
  ciel4: "Dans la cour, un ballon d'un mètre de large joue le Soleil. À la même échelle, la Terre n'est qu'un petit pois. À quelle distance du ballon faut-il le poser ?",
  // Étape 5, « Le canon sur la montagne » (collège)
  ciel5: "Un canon au sommet d'une très haute montagne tire un boulet à l'horizontale. Il retombe un peu plus loin. Tire plus fort : il retombe encore plus loin. Et si tu tires si fort que le sol s'arrondit sous lui, où retombe-t-il ?",
  // Étape 6, « La pomme et la Lune » (collège)
  ciel6: "Une pomme se détache et tombe. Là-haut, la Lune tourne autour de la Terre sans jamais s'écraser. Deux histoires qui n'ont rien à voir, vraiment ? Cherche ce qui tire sur la pomme, et jusqu'où cela porte.",
  // Étape 7, « La mer qui monte » (collège)
  ciel7: "Sur la plage, la mer recouvre ton château de sable, se retire, puis revient, environ deux fois par jour. Aucun fleuve ne la remplit si vite, personne ne la vide. Qui donc tire sur l'océan ? Un indice : lève les yeux, la nuit.",
  // Étape 8, « Les lunes en retard » (collège)
  ciel8: "Les lunes de Jupiter passent derrière la planète réglées comme une horloge. Pourtant, vues d'ici, elles prennent du retard quand Jupiter s'éloigne de la Terre, et le rattrapent quand elle se rapproche. Qu'est-ce qui traîne en chemin ?",
  // Étape 12, « Une année de chemin » (collège, 14 décembre 2026)
  ciel12: "Sur l'affiche du club d'astronomie : « Sirius, l'étoile la plus brillante de la nuit, à 8,6 années-lumière ». Ton cousin s'étonne : elle n'a que 8,6 ans ? Que mesure vraiment ce nombre ?",
  // Étape 13, « L'ombre de la Lune » (collège, la nuit du 14 décembre 2026 : la 5e)
  ciel13: "En plein jour, la Lune passe devant le Soleil et le cache tout entier : il fait nuit deux minutes. Comment une si petite Lune peut-elle cacher un si grand Soleil ? Et pourquoi pas à chaque nouvelle lune ?",
  // Étape 14, « Un tour, un jour » (collège, 15 décembre 2026, au matin : la 6e)
  ciel14: "Le Soleil se lève à l'est, monte, puis se couche à l'ouest. Pourtant, tu n'as pas bougé de ta chaise. Qui a tourné, le Soleil ou toi ? Et combien de temps la Terre met-elle à faire le tour du Soleil ?",
};

export const PICTOS = {
  // Un bâton planté dans le sol, son ombre, et le Soleil.
  ciel1: '<path class="t" d="M2 19.5h20"/><rect class="p" x="7" y="5" width="2.5" height="14.5"/><path class="e" d="M9.5 19.5l8.5-2v2Z"/><circle class="c" cx="18" cy="6" r="3"/>',
  // Un croissant de Lune.
  ciel2: '<path class="p" d="M11 3a9 9 0 1 1 0 18a12 12 0 0 0 0-18Z"/>',
  // La Terre, son axe penché et son équateur.
  ciel3: '<circle class="p" cx="12" cy="12" r="7"/><path class="t" d="M8 21.5L16 2.5"/><path class="t" d="M5.5 9.3L18.5 14.7"/>',
  // Un gros ballon et un tout petit pois, posés sur le sol.
  ciel4: '<path class="t" d="M1.5 20.5h21"/><circle class="p" cx="9" cy="13.5" r="6.5"/><circle class="e" cx="20" cy="19" r="1.3"/>',
  // La Terre, et le boulet qui en fait le tour.
  ciel5: '<circle class="p" cx="12" cy="13" r="6"/><path class="t" d="M12 3.5A9.5 9.5 0 1 0 21.5 13"/><circle class="e" cx="12" cy="3.5" r="2"/>',
  // La Terre, la pomme qui tombe, la Lune qui tourne : tout tombe vers le centre.
  ciel6: '<circle class="p" cx="8" cy="16" r="6"/><circle class="e" cx="8" cy="4" r="2.2"/><path class="t" d="M8 7v3"/><circle class="c" cx="20" cy="6" r="2.5"/><path class="t" d="M18 8l-3 2.5"/>',
  // La Terre et ses deux bosses d'eau, la Lune à côté.
  ciel7: '<path class="c" d="M1 12a9 6.5 0 1 0 18 0a9 6.5 0 1 0 -18 0Z"/><path class="t" d="M1 12a9 6.5 0 1 0 18 0a9 6.5 0 1 0 -18 0Z"/><circle class="p" cx="10" cy="12" r="5"/><circle class="e" cx="21.5" cy="12" r="2"/>',
  // Jupiter, sa lune, et le trait de lumière qui vient vers nous.
  ciel8: '<circle class="c" cx="18" cy="8" r="4.5"/><path class="t" d="M13.5 8a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z"/><circle class="e" cx="13" cy="5" r="1.3"/><path class="t" d="M13 7L4 19"/><circle class="p" cx="4" cy="19.5" r="2.5"/>',
  // La Terre, une règle graduée, une étoile au bout.
  ciel12: '<path class="t" d="M2 16h20"/><path class="t" d="M7 14v4M12 14v4M17 14v4"/><circle class="p" cx="4" cy="9" r="2.5"/><path class="t" d="M8 9h7"/><path class="e" d="M19 4l1 2.5l2.5 1l-2.5 1l-1 2.5l-1-2.5l-2.5-1l2.5-1Z"/>',
  // Le Soleil, la Lune devant lui, et son ombre.
  ciel13: '<circle class="c" cx="6" cy="12" r="5"/><circle class="e" cx="14" cy="12" r="2.5"/><path class="p" d="M15.5 10L22 11.3V12.7L15.5 14Z"/>',
  // Le Soleil, et la Terre qui tourne sur elle-même.
  ciel14: '<circle class="p" cx="5" cy="12" r="3.5"/><circle class="c" cx="15.5" cy="12" r="5"/><path class="t" d="M15.5 4a8 8 0 0 1 7.6 5.5"/><path class="t" d="M23.1 9.5l.2-3M23.1 9.5l-2.9-1"/><path class="t" d="M15.5 7v10"/>',
};
