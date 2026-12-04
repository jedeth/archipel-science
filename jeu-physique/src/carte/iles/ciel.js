/*
  ÎLE « LE CIEL » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5).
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
};
