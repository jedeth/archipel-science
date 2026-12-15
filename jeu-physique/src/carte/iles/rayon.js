// ÎLE « LE RAYON » : sur la carte, le résumé et le pictogramme des étapes du primaire et du collège,
// et, depuis le 14 décembre 2026, de quatre étapes de la seconde (rayon9, rayon10, rayon11, rayon14).
// Le résumé pose la scène de la fiche (contenus/rayon.js) et sa question, sans la réponse.
export const RESUMES = {
  rayon1: "Le soir, une lampe de poche éclaire le mur. Tu mets ta main entre les deux : son ombre apparaît sur le mur. Tu approches ta main de la lampe, sans rien bouger d'autre. Que fait l'ombre ?",
  rayon2: "Dans une pièce sombre, une lampe de poche éclaire un miroir de biais. Le rayon part de la lampe et descend vers le miroir. Où va la lumière après l'avoir touché ?",
  rayon3: "Une paille trempe dans un récipient plein d'eau. Vue d'en haut, un peu de côté, elle a l'air cassée en deux, juste à la surface de l'eau. Que lui est-il arrivé ?",
  rayon4: "Dans une pièce sombre, un fin rayon de lumière blanche traverse un prisme, un bloc de verre taillé en triangle. De l'autre côté, il y a un mur blanc. Que voit-on sur le mur ?",
  rayon5: "Dans le noir, deux lampes de poche éclairent un mur blanc. L'une fait une tache rouge, l'autre une tache verte. De quelle couleur est le mur, là où les deux taches se recouvrent ?",
  rayon6: "Des rayons bien parallèles arrivent sur un verre bombé. À la sortie, ils se serrent et se croisent tous au même endroit. Où se trouve ce point de rendez-vous ? Glisse l'écran pour l'attraper, puis change de verre.",
  rayon7: "Une flèche lumineuse, une loupe, un écran. Sur l'écran, la flèche apparaît nette, mais la tête en bas. Peux-tu prévoir où elle se forme et quelle taille elle aura ? Deux rayons bien choisis suffisent pour la dessiner.",
  rayon8: "Tu allumes la lampe, et la pièce s'éclaire aussitôt, semble-t-il. Pourtant la lumière du Soleil met environ huit minutes pour arriver jusqu'à nous. À quelle allure voyage-t-elle donc ? Fais le calcul avec la distance du Soleil.",
  // Étape 9, « La loi du verre » (jouable le 14 décembre 2026)
  rayon9: "Un rayon entre dans un bloc de verre et se plie. Plus il arrive penché, plus il se plie, mais de combien au juste ? Mesure l'angle à l'entrée et l'angle dans le verre, remplis le tableau, et cherche la règle cachée.",
  // Étape 10, « Le rayon prisonnier » (jouable le 14 décembre 2026)
  rayon10: "Un rayon voyage dans le verre et veut ressortir dans l'air. Tu l'inclines un peu plus, encore un peu, et soudain il ne sort plus du tout. Que lui arrive-t-il ? Sers-t'en pour lui faire suivre un fil de verre tout courbé.",
  // Étape 11, « Le code-barres des étoiles » (jouable le 14 décembre 2026)
  rayon11: "Étale la lumière d'une étoile : dans son arc-en-ciel, il manque de fines raies noires, toujours aux mêmes endroits. Que racontent-elles sur l'étoile ? Compare ce code-barres à ceux des lampes du laboratoire.",
  // Étape 14, « L'œil, un appareil photo » (la seconde, 12 décembre 2026 ; jouable le 14)
  rayon14: "Dans l'œil, une lentille, un diaphragme, un écran : le cristallin, la pupille, la rétine. L'image d'un arbre s'y forme à l'envers, comme sur le banc d'optique. L'arbre s'approche, et l'écran ne recule pas : que fait le cristallin pour garder l'image nette ?",
  // Étape 15, « Voir dans le noir » (collège, la nuit du 14 décembre 2026 : la 5e)
  rayon15: "Dans une pièce sans fenêtre, toutes lumières éteintes, tu attends que tes yeux s'habituent. Verras-tu enfin la feuille blanche posée sur la table ? Que faut-il pour voir un objet, une lampe ou la Lune ?",
};

export const PICTOS = {
  // La lampe de poche, la main et le mur.
  rayon1: '<path class="e" d="M2 10.5h4l2-2v7l-2-2h-4Z"/><circle class="p" cx="13" cy="12" r="2.6"/><rect class="c" x="19.5" y="2" width="3" height="20"/><path class="t" d="M8.5 12 19 5.5M8.5 12 19 18.5"/>',
  // Le miroir, et le rayon qui le touche puis repart.
  rayon2: '<rect class="p" x="3" y="18" width="18" height="2.5"/><path class="t" d="M5 6l7 12 7-12"/><circle class="e" cx="4.5" cy="5" r="2"/>',
  // Le verre d'eau et la paille qui a l'air cassée.
  rayon3: '<path class="c" d="M5 5h14l-1.5 16h-11Z"/><path class="p" d="M5.6 11h12.8l-1 9.5h-10.8Z"/><path class="t" d="M17 2l-3 9"/><path class="t" d="M12 11l-2.5 8"/>',
  // Le prisme, le rayon qui entre et l'éventail qui sort.
  rayon4: '<path class="c" d="M12 4l8 15h-16Z"/><path class="t" d="M2 14l6.5-2"/><path class="t" d="M16 11.5l6-1.5M16.5 12.5l5.5 1.5M17 13.5l5 4.5"/>',
  // Deux taches de lumière qui se recouvrent.
  rayon5: '<circle class="p" cx="9" cy="12" r="6.5"/><circle class="t" cx="15" cy="12" r="6.5"/>',
  // Des rayons parallèles qui se rassemblent au foyer.
  rayon6: '<path class="t" d="M1 6h8l12 6M1 18h8l12-6M1 12h20"/><path class="c" d="M9 3Q12 12 9 21Q6 12 9 3Z"/>',
  // Une flèche et son image renversée, de part et d'autre d'une lentille.
  rayon7: '<path class="t" d="M1 12h22"/><path class="p" d="M4 12V4l-2 3M4 4l2 3"/><path class="c" d="M12 4Q14.5 12 12 20Q9.5 12 12 4Z"/><path class="t" d="M20 12v7"/>',
  // Le Soleil et la Terre, et la lumière en route entre les deux.
  rayon8: '<circle class="p" cx="4" cy="12" r="3.5"/><path class="t" d="M9 12h3M14 12h3"/><circle class="c" cx="21" cy="12" r="2"/>',
  // Un bloc de verre, et un rayon qui se plie en entrant.
  rayon9: '<rect class="p" x="2" y="12" width="20" height="10"/><path class="t" d="M5 2l7 10 3.5 10"/>',
  // Une fibre, et un rayon qui rebondit sur ses parois.
  rayon10: '<path class="c" d="M2 8h20v8H2Z"/><path class="t" d="M2 12l5 4 5-8 5 8 5-4"/>',
  // Un spectre strié de raies.
  rayon11: '<rect class="p" x="2" y="7" width="20" height="10"/><path class="t" d="M6 7v10M9 7v10M15 7v10M19 7v10"/>',
  // Un œil : le blanc, l'iris, la pupille.
  rayon14: '<path class="c" d="M2 12c4-6 16-6 20 0-4 6-16 6-20 0Z"/><circle class="p" cx="12" cy="12" r="3.5"/><circle class="e" cx="12" cy="12" r="1.5"/>',
  // Une lampe, un rayon qui touche un livre, et l'œil.
  rayon15: '<circle class="p" cx="5" cy="5" r="3"/><path class="t" d="M7 7l5 9 5-6"/><rect class="c" x="8" y="16" width="8" height="5"/><path class="e" d="M16 7q3.5-3 7 0q-3.5 3-7 0Z"/>',
};
