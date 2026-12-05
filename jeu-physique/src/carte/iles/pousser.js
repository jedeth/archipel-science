// ÎLE « POUSSER, TIRER » : sur la carte, le résumé et le pictogramme des étapes du primaire.
// Le résumé pose la scène de la fiche (contenus/pousser.js) et sa question, sans la réponse.
export const RESUMES = {
  // Étape 2, « Les flèches » (collège, dans un atelier)
  pousser2: "Deux enfants poussent le même palet sur la glace : l'un vers le nord, l'autre vers l'est, aussi fort l'un que l'autre. Dessine chaque poussée par une flèche. De quel côté le palet part-il ?",
  pousser1: "Tu lances un palet avec le même élan : il s'arrête vite sur un tapis, va plus loin sur un parquet, encore bien plus loin sur la glace. Et sur un sol où plus rien ne le retiendrait, que ferait-il ?",
  pousser7: "Sur une balançoire à bascule, un adulte de 90 kg est assis tout près du pivot. Toi, tu pèses 30 kg. En t'asseyant de l'autre côté, peux-tu le soulever ?",
};

export const PICTOS = {
  // Un palet, et deux flèches qui le poussent : vers le haut et vers la droite.
  pousser2: '<circle class="p" cx="8" cy="16" r="5"/><path class="t" d="M8 10V2.5M5 5.5l3-3 3 3"/><path class="t" d="M14 16h7.5M18.5 13l3 3-3 3"/>',
  // Le palet qui glisse sur la glace, avec ses traits de vitesse.
  pousser1: '<path class="t" d="M2 19.5h20"/><rect class="p" x="10" y="12" width="11" height="6" rx="2.5"/><path class="t" d="M2.5 13h5M4 16.5h3.5"/>',
  // La bascule sur son pivot : une grosse charge près du pivot, une petite au bout.
  pousser7: '<path class="t" d="M2 20.5h20"/><path class="e" d="M12 13L8.5 20h7Z"/><path class="t" d="M2.5 15.5L21.5 9.5"/><rect class="p" x="5.5" y="8.2" width="5" height="5" rx="1" transform="rotate(-17.5 8 10.7)"/><circle class="c" cx="19.5" cy="7.6" r="2.3"/>',
};
