// ÎLE « LE ROBOT » : sur la carte, le résumé et le pictogramme des étapes qui se jouent, celles
// du primaire et, depuis le 8 décembre 2026, deux de la seconde (11 et 12, à l'atelier) ; depuis
// le 14 décembre 2026, une du collège (8, au moule).
// Le résumé pose la scène de la fiche (contenus/robot.js) et sa question, sans la réponse.
export const RESUMES = {
  robot1: "Tu donnes trois ordres à un robot de cuisine : prends le couteau, plonge-le dans le pot, étale sur le pain. Mais le pot de confiture est encore fermé. Que va faire le robot ?",
  robot2: "Pour tracer un carré, tu écris huit ordres au robot : avance, tourne, avance, tourne… Une amie parie qu'elle trace le même carré avec deux ordres seulement. Est-ce possible ?",
  robot3: "Un robot ne sent que la case juste devant lui. Sa consigne : « Si un mur est juste devant toi, tourne à droite. Sinon, avance d'une case. » Devant lui, trois cases libres, puis un mur. Que fait-il à son premier pas ?",
  robot4: "Le robot a une boîte étiquetée « pommes ». Dedans, un papier où est écrit 5. Tu lui dis : « Range 2 dans la boîte pommes. » Que contient la boîte maintenant ?",
  robot5: "Une amie pense à un nombre entre 1 et 100. Elle répond seulement « plus grand », « plus petit » ou « gagné ». En jouant le mieux possible, combien de propositions te faut-il au plus ?",
  robot6: "Huit cartes en désordre, et un robot qui ne sait faire qu'une chose : comparer deux cartes voisines et les échanger. Peut-il les ranger à coup sûr ? Et pour mille cartes, quelle méthode ira le plus vite ?",
  robot7: "Ton robot n'a que des lampes : allumée ou éteinte, rien d'autre. Avec une seule lampe, il dit 0 ou 1. Avec quatre, jusqu'où peut-il compter ? Et comment écrit-il treize ?",
  robot8: "« S'il pleut, alors le sol est mouillé. » D'accord. Mais ce matin le sol est mouillé : peux-tu jurer qu'il a plu ? Retourne des phrases comme celle-ci, et cherche l'exemple qui les fait tomber.",
  robot11: "Les élèves de la classe forment un sac. Ceux qui font du foot, un autre. Ceux qui jouent de la musique, un troisième. Où ranger quelqu'un qui fait les deux ? Dessine les sacs qui se chevauchent, puis réponds : « ni foot ni musique », c'est quelle zone ?",
  robot12: "« Tous les nombres pairs sont divisibles par 4. » Faux : 6 suffit à le prouver. « Il existe un nombre pair divisible par 4. » Vrai : 8 suffit. Un seul exemple peut-il prouver une phrase ? Un seul peut-il la démolir ? Pourquoi ce n'est pas le même cas ?",
  // Étape 13, « Un cas, puis l'autre » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  robot13: "n × (n + 1) est-il toujours pair ? Essayer mille nombres ne prouve rien. Mais tout entier est pair ou impair : si la propriété tient dans chacun des deux cas, elle tient pour tous. Comment ranger les entiers pour n'en oublier aucun ?",
};

export const PICTOS = {
  // Le pot fermé et la tranche de pain, sur la table.
  robot1: '<rect class="c" x="12" y="8" width="9" height="12" rx="1.5"/><rect class="e" x="11" y="5" width="11" height="3.5" rx="1"/><rect class="p" x="2.5" y="15" width="8" height="5" rx="2"/><path class="t" d="M2 20.5h20"/>',
  // Le carré tracé, et le robot sur un coin.
  robot2: '<rect class="t" x="5" y="5" width="14" height="14"/><path class="t" d="M10 5h5M13 3l2 2-2 2"/><circle class="p" cx="5" cy="5" r="3"/>',
  // Le robot à roulettes, face au mur.
  robot3: '<rect class="e" x="17.5" y="2" width="4.5" height="20"/><rect class="p" x="3" y="9" width="9" height="7" rx="2"/><circle class="e" cx="5.5" cy="17.5" r="1.8"/><circle class="e" cx="9.5" cy="17.5" r="1.8"/><path class="t" d="M13.5 12.5h2"/>',
  // La boîte ouverte, avec son étiquette.
  robot4: '<path class="p" d="M3 9h18v11.5H3Z"/><path class="t" d="M3 9l2.5-4h13L21 9"/><rect class="c" x="7" y="12" width="10" height="5" rx="1"/>',
  // La bande des nombres, coupée en deux.
  robot5: '<rect class="c" x="2" y="9" width="20" height="6" rx="1"/><rect class="p" x="2" y="9" width="10" height="6" rx="1"/><path class="t" d="M12 4.5v15"/>',
  // L'arrosoir, et la flaque qu'il a faite.
  // Trois cartes de plus en plus hautes, rangées, et la flèche du tri.
  robot6: '<rect class="c" x="2.5" y="13" width="5.5" height="8" rx="1"/><rect class="c" x="9.5" y="9" width="5.5" height="12" rx="1"/><rect class="p" x="16.5" y="4.5" width="5.5" height="16.5" rx="1"/><path class="t" d="M2.5 7h8M8 4.5l2.5 2.5L8 9.5"/>',
  // Deux lampes, l'une allumée, l'autre éteinte : un et zéro.
  robot7: '<circle class="p" cx="7" cy="10" r="5"/><circle class="c" cx="17" cy="10" r="5"/><rect class="e" x="5" y="16.5" width="4" height="3.5" rx="1"/><rect class="e" x="15" y="16.5" width="4" height="3.5" rx="1"/><path class="t" d="M7 2.5V1M1.5 5 .5 4M12.5 5l1-1"/>',
  robot8: '<ellipse class="e" cx="12" cy="20.5" rx="9" ry="1.8"/><rect class="p" x="4" y="8" width="10" height="9" rx="1.5"/><path class="t" d="M14 10.5l5-4.5M6 8a3.5 3.5 0 0 1 6 0"/><path class="t" d="M20.5 9l1 2.5M19.5 11.5l1 2.5"/>',
  // Les deux sacs dans la classe : deux ronds qui se chevauchent, la part commune colorée.
  robot11: '<rect class="c" x="1.5" y="3.5" width="21" height="17" rx="1.5"/><path class="p" d="M12 7.39A5.5 5.5 0 0 1 12 16.61A5.5 5.5 0 0 1 12 7.39Z"/><circle class="t" cx="9" cy="12" r="5.5"/><circle class="t" cx="15" cy="12" r="5.5"/>',
  // Les deux dés qu'on lance pour démolir ou prouver une phrase.
  robot12: '<rect class="c" x="2" y="9.5" width="10" height="10" rx="2"/><circle class="e" cx="4.8" cy="12.3" r="1.1"/><circle class="e" cx="7" cy="14.5" r="1.1"/><circle class="e" cx="9.2" cy="16.7" r="1.1"/><rect class="p" x="13" y="4" width="9" height="9" rx="2"/><circle class="c" cx="15.5" cy="6.5" r="1.1"/><circle class="c" cx="19.5" cy="6.5" r="1.1"/><circle class="c" cx="15.5" cy="10.5" r="1.1"/><circle class="c" cx="19.5" cy="10.5" r="1.1"/>',
  // Deux cases côte à côte : un cas, puis l'autre, et rien entre les deux.
  robot13: '<rect class="c" x="2" y="5" width="9" height="14" rx="1.5"/><rect class="p" x="13" y="5" width="9" height="14" rx="1.5"/><path class="t" d="M12 2v20"/>',
};
