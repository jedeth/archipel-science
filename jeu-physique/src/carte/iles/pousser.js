// ÎLE « POUSSER, TIRER » : sur la carte, le résumé et le pictogramme des étapes qui se jouent.
// Le résumé pose la scène de la fiche (contenus/pousser.js) et sa question, sans la réponse.
export const RESUMES = {
  // Étape 2, « Les flèches » (collège, dans un atelier)
  pousser2: "Deux enfants poussent le même palet sur la glace : l'un vers le nord, l'autre vers l'est, aussi fort l'un que l'autre. Dessine chaque poussée par une flèche. De quel côté le palet part-il ?",
  // Étape 3, « Poids n'est pas masse » (collège, dans un atelier)
  pousser3: "Tu emportes sur la Lune un sac de 1 kg de farine, une balance à plateaux et une balance à ressort. Le sac contient toujours autant de farine. Pourtant, un des deux appareils ne dit plus la même chose. Lequel, et pourquoi ?",
  // Étape 5, « Le skate et le mur » (collège, dans un atelier)
  pousser5: "Debout sur ton skate, tu pousses le mur de toutes tes forces. Le mur ne bouge pas, et c'est toi qui pars en arrière. Mais qui t'a poussé, au juste ?",
  // Étape 6, « Ça frotte » (collège, dans un atelier)
  pousser6: "Le même palet glisse loin sur la glace, moins loin sur le parquet, presque pas sur la moquette. Personne ne le retient, pourtant. Qu'est-ce qui l'arrête, et dans quel sens cela agit-il ?",
  // Étape 8, « La corde et les poulies » (collège, dans un atelier)
  pousser8: "Un seau trop lourd pour toi. Avec une corde et deux poulies, tu le soulèves en tirant deux fois moins fort. Un cadeau sans rien payer en échange ? Mesure la longueur de corde qu'il te faut tirer pour le monter d'un mètre.",
  // Étape 10, « La petite balle qui s'envole » (collège, dans un atelier)
  pousser10: "Pose une balle de ping-pong sur un gros ballon et lâche les deux ensemble. Au rebond, la petite balle s'envole bien plus haut que l'endroit d'où tu l'as lâchée. Qui lui a donné cet élan en plus ?",
  pousser1: "Tu lances un palet avec le même élan : il s'arrête vite sur un tapis, va plus loin sur un parquet, encore bien plus loin sur la glace. Et sur un sol où plus rien ne le retiendrait, que ferait-il ?",
  // Étape 12, « Sans toucher » (collège, la nuit du 14 décembre 2026 : la 5e)
  pousser12: "Un aimant passé sous une table fait avancer un trombone posé dessus. Le bois les sépare : l'aimant ne touche pas le trombone. Comment peut-il agir sur lui ? Et quelles autres actions se passent de contact ?",
  pousser7: "Sur une balançoire à bascule, un adulte de 90 kg est assis tout près du pivot. Toi, tu pèses 30 kg. En t'asseyant de l'autre côté, peux-tu le soulever ?",
};

export const PICTOS = {
  // Un palet, et deux flèches qui le poussent : vers le haut et vers la droite.
  pousser2: '<circle class="p" cx="8" cy="16" r="5"/><path class="t" d="M8 10V2.5M5 5.5l3-3 3 3"/><path class="t" d="M14 16h7.5M18.5 13l3 3-3 3"/>',
  // Un sac sur une grosse planète, le même sac sur une petite.
  pousser3: '<path class="t" d="M1.5 20.5a7 7 0 0 1 12 0"/><rect class="p" x="4.5" y="9" width="6" height="6" rx="1"/><path class="t" d="M14.5 21.5a4 4 0 0 1 7 0"/><rect class="p" x="15" y="12" width="6" height="6" rx="1"/>',
  // Un patineur face au mur : sa poussée vers le mur, et la poussée du mur sur lui.
  pousser5: '<rect class="e" x="19" y="2" width="3" height="20" rx="1"/><circle class="p" cx="9" cy="12" r="4.5"/><path class="t" d="M14 8h4M16 6l2 2-2 2"/><path class="t" d="M4 16H1.5M3 14l-2 2 2 2"/>',
  // Un bloc sur un sol rugueux, avec la flèche du frottement vers l'arrière.
  pousser6: '<path class="t" d="M2 19l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2"/><rect class="p" x="7" y="7" width="10" height="8" rx="2"/><path class="t" d="M6 11H2M4 9l-2 2 2 2"/>',
  // Une poulie au plafond, sa corde et le seau qui pend.
  pousser8: '<path class="t" d="M12 2v2"/><circle class="c" cx="12" cy="7" r="3"/><path class="t" d="M9 7v9M15 7v13"/><rect class="p" x="5.5" y="16" width="7" height="6" rx="1.5"/>',
  // Un gros ballon, la petite balle posée dessus, et la flèche de son envol.
  pousser10: '<circle class="p" cx="10" cy="16" r="6"/><circle class="e" cx="10" cy="6.5" r="3"/><path class="t" d="M20 15V5M17.5 7.5l2.5-2.5 2.5 2.5"/>',
  // Le palet qui glisse sur la glace, avec ses traits de vitesse.
  pousser1: '<path class="t" d="M2 19.5h20"/><rect class="p" x="10" y="12" width="11" height="6" rx="2.5"/><path class="t" d="M2.5 13h5M4 16.5h3.5"/>',
  // La bascule sur son pivot : une grosse charge près du pivot, une petite au bout.
  pousser7: '<path class="t" d="M2 20.5h20"/><path class="e" d="M12 13L8.5 20h7Z"/><path class="t" d="M2.5 15.5L21.5 9.5"/><rect class="p" x="5.5" y="8.2" width="5" height="5" rx="1" transform="rotate(-17.5 8 10.7)"/><circle class="c" cx="19.5" cy="7.6" r="2.3"/>',
  // Une table, un trombone dessus, un aimant dessous.
  pousser12: '<path class="t" d="M2 11h20M5 11v10M19 11v10"/><path class="e" d="M9 6h6M9 8.5h5"/><rect class="p" x="8" y="14" width="8" height="4" rx="1"/>',
};
