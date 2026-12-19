// ÎLE « LA BALANCE » : sur la carte, le résumé et le pictogramme des étapes qui se jouent,
// celles du primaire et, depuis le 11 décembre 2026, celles du collège (3 à 7, à l'atelier) ;
// depuis le 8 décembre 2026, aussi celle de la seconde (8, à l'atelier).
// Le résumé pose la scène de la fiche (contenus/balance.js) et sa question, sans la réponse.
export const RESUMES = {
  balance1: "Sur un plateau de la balance, un sac fermé et trois billes. Sur l'autre, huit billes. La balance ne penche pas. Combien de billes dans le sac ? Trouve-le sans l'ouvrir.",
  balance2: "Trois sacs identiques et deux billes sur un plateau, quatorze billes sur l'autre, et la balance reste droite. Combien de billes dans un seul sac ? Deux gestes suffisent, à condition de ne jamais la faire pencher.",
  balance3: "Trois sacs et deux billes sur un plateau, un sac et dix billes sur l'autre. La balance est droite, et tous les sacs contiennent autant de billes. Combien dans chaque sac ? Cette fois, impossible de vider un plateau d'un seul geste.",
  balance4: "« Je pense à un nombre. Je le double, j'ajoute 7, et je trouve 25. » Pas de balance ici, seulement des phrases. Comment transformer l'énigme en sacs et en billes pour la résoudre ?",
  balance5: "La balance penche : deux sacs identiques et trois billes pèsent moins que onze billes. Combien de billes peut-il y avoir dans un sac ? Attention, il y a plus d'une bonne réponse, et il te les faut toutes.",
  balance6: "Un sac rouge et un sac bleu contiennent dix billes à eux deux. Le rouge en a deux de plus que le bleu. Un seul de ces indices ne suffit pas. Avec les deux, peux-tu dire ce que cache chaque sac ?",
  balance7: "Deux nombres cachés, deux indices. Sur le quadrillage, chaque indice devient une droite : tous les couples de nombres qui lui obéissent. Que te dit le point où les deux droites se croisent ?",
  balance8: "Un nombre multiplié par lui-même donne 9. Tu penses à 3, mais un autre nombre marche aussi. Et quand le résultat vaut 0, ou −4, combien de nombres font l'affaire ? Mène l'enquête.",
  // Étape 10, « Changer de vedette » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  balance10: "La loi d'Ohm s'écrit U = R × I. Mais toi, tu connais U = 12 V et R = 4 Ω, et tu cherches I. Comment laisser I seule d'un côté de l'égalité sans fausser la balance ? Une même opération des deux côtés, à chaque pas.",
  // Étape 11, « Le sens qui se retourne » (la seconde, le même jour)
  balance11: "2 est plus petit que 5. Multiplie les deux par 3 : 6 et 15, l'ordre tient. Multiplie-les par −2 : −4 et −10. Lequel est maintenant le plus petit ? Ajouter, multiplier, diviser : quand le sens d'une inégalité se retourne-t-il ?",
  // Étape 12, « Quel que soit le sac » (collège, 15 décembre 2026 : la notion d'identité, en 4e)
  balance12: "Deux fois un sac et 3 billes d'un côté, deux sacs et 6 billes de l'autre : la balance reste droite, quoi qu'il y ait dans les sacs. Mais x + x et x × x, qui s'accordent pour 2, s'accordent-ils pour 3 ?",
  // Étape 9, « La somme et le produit »
  balance9: "Je pense à deux nombres. Leur somme vaut 10, leur produit vaut 21. Tu peux tâtonner. Mais existe-t-il une méthode qui les démasque à tous les coups, même quand ils ne tombent pas juste ?",
};

export const PICTOS = {
  // Le sac fermé, posé sur son plateau, et une bille à côté.
  balance1: '<path class="t" d="M2.5 20.5h19"/><path class="p" d="M5 20.5q-3-6.5 2.5-10h5q5.5 3.5 2.5 10Z"/><path class="t" d="M7.5 10.5 6.5 6q3.5 1.5 7 0l-1 4.5"/><circle class="c" cx="18.5" cy="17.5" r="2.8"/>',
  // La balance à deux plateaux.
  balance2: '<path class="t" d="M12 4.5v16M4.5 7h15M7.5 20.5h9M4.5 7 2 14M4.5 7 7 14M19.5 7 17 14M19.5 7 22 14"/><path class="p" d="M1.8 14h5.4a2.7 2.7 0 0 1-5.4 0Z"/><path class="p" d="M16.8 14h5.4a2.7 2.7 0 0 1-5.4 0Z"/>',
  // Deux plateaux, un sac sur chacun.
  balance3: '<path class="t" d="M12 4v16.5M3.5 7h17M8 20.5h8M3.5 7v6M20.5 7v6"/><path class="t" d="M1 13h5M18 13h5"/><path class="p" d="M2 12.5q-1-4 1.5-5.5h0q2.5 1.5 1.5 5.5Z"/><path class="c" d="M19 12.5q-1-4 1.5-5.5h0q2.5 1.5 1.5 5.5Z"/>',
  // Une bulle de phrase, et le sac qu'elle cache.
  balance4: '<path class="c" d="M2.5 3.5h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-8l-4 3.5v-3.5h-3a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"/><path class="t" d="M5.5 7h9M5.5 10h6"/><path class="p" d="M16 21.5q-1.5-5 2.5-7.5h1q4 2.5 2.5 7.5Z"/>',
  // La balance penchée : le plateau du sac remonte.
  balance5: '<path class="t" d="M12 6v14.5M8 20.5h8M3 10 21 4M3 10v4M21 4v6"/><path class="t" d="M.8 14h4.4M18.8 10h4.4"/><path class="p" d="M1.5 13.5q-.8-3.5 1.5-5h0q2.3 1.5 1.5 5Z"/><circle class="c" cx="19.5" cy="8.4" r="1.5"/><circle class="c" cx="22.3" cy="8.4" r="1.5"/>',
  // Deux sacs différents : deux inconnues.
  balance6: '<path class="p" d="M2 20.5q-1.5-7 3.5-10.5h1q5 3.5 3.5 10.5Z"/><path class="t" d="M4.5 10 3.8 7.5h4.4L7.5 10"/><path class="c" d="M14 20.5q-1.5-7 3.5-10.5h1q5 3.5 3.5 10.5Z"/><path class="t" d="M16.5 10l-.7-2.5h4.4l-.7 2.5"/>',
  // Deux droites qui se croisent, et leur point commun.
  balance7: '<path class="t" d="M2.5 2.5v19h19"/><path class="t" d="M3 19 21 5M3 7l18 12"/><circle class="p" cx="12" cy="12" r="2.8"/>',
  // Le fléau sur son pied : un carré quadrillé d'un côté, un carré de même taille de l'autre.
  balance8: '<path class="t" d="M1.5 15h21"/><path class="e" d="M12 15l-3.5 6h7Z"/><rect class="p" x="3" y="8" width="7" height="7"/><path class="t" d="M6.5 8v7M3 11.5h7"/><rect class="c" x="14" y="8" width="7" height="7"/>',
  // Une balance droite : la vedette, seule sur son plateau.
  balance10: '<path class="t" d="M3 9h18M12 5v14M8 20h8"/><rect class="c" x="2" y="10" width="7" height="5" rx="1"/><circle class="p" cx="17.5" cy="12.5" r="2.6"/>',
  // Deux droites graduées, et deux traits qui se croisent : le sens se retourne.
  balance11: '<path class="t" d="M2 5h20M2 19h20"/><path class="e" d="M8 5l8 14M16 5l-8 14"/><circle class="c" cx="8" cy="5" r="2.2"/><circle class="p" cx="16" cy="5" r="2.2"/><circle class="c" cx="16" cy="19" r="2.2"/><circle class="p" cx="8" cy="19" r="2.2"/>',
  // Une balance droite, et le signe égal au-dessus.
  balance12: '<path class="t" d="M3 9h18M12 9v11M8 20h8"/><path class="c" d="M3 9l-2.5 6h5ZM21 9l-2.5 6h5Z"/><path class="e" d="M8.5 2.5h7M8.5 5.5h7"/>',
  // La bosse du produit, une ligne qui la coupe en deux points.
  balance9: '<path class="t" d="M3 21.5C6 2 18 2 21 21.5"/><path class="t" d="M1.5 10H22.5"/><circle class="p" cx="6.2" cy="10" r="2.4"/><circle class="p" cx="17.8" cy="10" r="2.4"/>',
};
