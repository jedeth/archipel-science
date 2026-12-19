// ÎLE « LES DÉS » : sur la carte, le résumé et le pictogramme des étapes qui se jouent : les
// quatre du primaire, depuis le 6 décembre 2026 les deux du collège qui ont leur fiche,
// depuis le 9 décembre une de la seconde (11, à l'atelier du hasard), et depuis le
// 14 décembre la douzième, du collège, ajoutée au bout du sentier (l'événement contraire).
// Le résumé pose la scène de la fiche (contenus/des.js) et sa question, sans la réponse.
export const RESUMES = {
  des1: "Dans un sac, neuf billes rouges et une seule bleue. Tu pioches les yeux fermés. Es-tu sûr de tomber sur une rouge ? Et une bille verte, peut-elle sortir ?",
  des2: "Aux petits chevaux, il faut un 6 pour sortir son pion. Huit lancers, et toujours rien. Le 6 est-il plus difficile à obtenir que les autres faces du dé ?",
  des3: "Douze lancers de dé : une face sort quatre fois, une autre jamais. Les barres sont toutes de travers. Que deviennent-elles si on lance le dé 1 200 fois ?",
  des4: "On lance deux dés et on additionne leurs points. Avant le lancer, chacun parie sur un total, de 2 à 12. Tous les totaux se valent-ils, ou l'un d'eux est-il meilleur ?",
  // Le collège (6 décembre 2026).
  des5: "Tu lances une pièce trois fois de suite. À chaque lancer, le chemin se sépare en deux branches : pile ou face. Dessine tous les chemins. Sur combien d'entre eux vois-tu exactement deux fois pile ?",
  des6: "La pièce vient de tomber cinq fois de suite sur pile. Ton voisin jure que face « doit sortir » au prochain lancer. Parie avec lui, puis lance mille séries pour voir. La pièce se souvient-elle de ce qu'elle a fait ?",
  // La seconde (9 décembre 2026), à l'atelier.
  des11: "Un dé. « Obtenir un nombre pair » et « obtenir plus de 4 » sont deux événements. Combien de faces réussissent l'un ou l'autre ? Compte les faces paires, ajoute les faces au-dessus de 4 : tu trouves 5, mais il n'y en a que 4. Où est passée la face en trop ?",
  // Le collège, au bout du sentier (14 décembre 2026) : une notion de 4e que la carte n'avait pas.
  des12: "La roue du jeu a huit parts égales : trois disent « perdu », les cinq autres donnent un lot. Compter les lots un par un, ou compter ce qui perd ? Quelle est la probabilité de gagner quelque chose au prochain tour ?",
  // Étape 7, « Les trois portes »
  des7: "Trois portes fermées : un trésor derrière l'une, rien derrière les deux autres. Tu en choisis une. Le meneur du jeu, qui sait tout, ouvre une des deux autres : vide. Il te propose de changer. Tu gardes ta porte ou tu changes ?",
  // Étape 10, « Le jeu qui rapporte »
  des10: "À la fête foraine, tu paies 1 € pour lancer un dé. Si le 6 sort, on te donne 5 €. Sinon, rien. Une partie, c'est de la chance. Mais après mille parties, qui s'est enrichi : toi ou le forain ?",
};

export const PICTOS = {
  // Le sac de billes, fermé, et une bille.
  des1: '<path class="p" d="M7 9q-4 6-1.5 12h13q2.5-6-1.5-12Z"/><path class="t" d="M7.5 9 6 4.5q6 2 12 0L16.5 9"/><circle class="c" cx="12" cy="15" r="2.6"/>',
  // Un dé, vu de face.
  des2: '<rect class="c" x="3.5" y="3.5" width="17" height="17" rx="3"/><circle class="e" cx="8" cy="8" r="1.5"/><circle class="e" cx="16" cy="8" r="1.5"/><circle class="e" cx="8" cy="12" r="1.5"/><circle class="e" cx="16" cy="12" r="1.5"/><circle class="e" cx="8" cy="16" r="1.5"/><circle class="e" cx="16" cy="16" r="1.5"/>',
  // Une pluie de dés qui roulent.
  des3: '<rect class="c" x="2.5" y="12" width="8" height="8" rx="1.5"/><rect class="p" x="9" y="3" width="8" height="8" rx="1.5" transform="rotate(15 13 7)"/><rect class="c" x="13.5" y="13" width="8" height="8" rx="1.5" transform="rotate(-12 17.5 17)"/><circle class="e" cx="6.5" cy="16" r="1.3"/><circle class="e" cx="13" cy="7" r="1.3"/><circle class="e" cx="17.5" cy="17" r="1.3"/>',
  // Deux dés côte à côte.
  des4: '<rect class="p" x="2" y="8.5" width="11" height="11" rx="2"/><rect class="c" x="11.5" y="4" width="11" height="11" rx="2"/><circle class="e" cx="5" cy="11.5" r="1.3"/><circle class="e" cx="10" cy="16.5" r="1.3"/><circle class="e" cx="14.5" cy="7" r="1.3"/><circle class="e" cx="17" cy="9.5" r="1.3"/><circle class="e" cx="19.5" cy="12" r="1.3"/>',
  // Un arbre couché : un point, deux branches, puis quatre.
  des5: '<circle class="e" cx="3.5" cy="12" r="2"/><path class="t" d="M3.5 12 11 6M3.5 12 11 18"/><path class="t" d="M11 6l7-3.5M11 6l7 3M11 18l7-3M11 18l7 3.5"/><circle class="p" cx="19.5" cy="2.5" r="1.8"/><circle class="p" cx="19.5" cy="9" r="1.8"/><circle class="p" cx="19.5" cy="15" r="1.8"/><circle class="p" cx="19.5" cy="21.5" r="1.8"/>',
  // Une pièce qui tourne en l'air, et une posée.
  des6: '<ellipse class="c" cx="12" cy="18.5" rx="8" ry="3"/><circle class="p" cx="12" cy="8" r="5.5"/><path class="t" d="M4 4q-2.5 4 0 8M20 4q2.5 4 0 8"/>',
  // Les deux ronds qui se chevauchent, et un dé dans la part commune.
  des11: '<circle class="t" cx="8.5" cy="12" r="7"/><circle class="t" cx="15.5" cy="12" r="7"/><rect class="p" x="9.5" y="9" width="5" height="6" rx="1.2"/><circle class="c" cx="12" cy="10.7" r="0.9"/><circle class="c" cx="12" cy="13.3" r="0.9"/>',
  // La roue du jeu : huit parts, les cinq lots en couleur, les trois « perdu » en blanc, l'aiguille en haut.
  des12: '<circle class="c" cx="12" cy="13" r="9.5"/><path class="p" d="M12 13L3.2 16.6A9.5 9.5 0 1 1 20.8 16.6Z"/><path class="t" d="M12 13L8.4 4.2M12 13L15.6 4.2M12 13L20.8 9.4M12 13L20.8 16.6M12 13L15.6 21.8M12 13L8.4 21.8M12 13L3.2 16.6M12 13L3.2 9.4"/><path class="e" d="M10 1.5h4L12 5.5Z"/><circle class="e" cx="12" cy="13" r="1.3"/>',
  // Trois portes, et celle du milieu en couleur.
  des7: '<rect class="c" x="1.5" y="4" width="6" height="16" rx="1"/><rect class="p" x="9" y="4" width="6" height="16" rx="1"/><rect class="c" x="16.5" y="4" width="6" height="16" rx="1"/><circle class="e" cx="13.4" cy="12.5" r="0.9"/>',
  // Une pile de trois pièces.
  des10: '<ellipse class="p" cx="12" cy="18.5" rx="8" ry="3"/><ellipse class="p" cx="12" cy="14" rx="8" ry="3"/><ellipse class="c" cx="12" cy="9.5" rx="8" ry="3"/>',
};
