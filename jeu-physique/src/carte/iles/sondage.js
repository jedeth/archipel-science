// ÎLE « LE SONDAGE » : sur la carte, le résumé et le pictogramme des étapes qui se jouent, celles
// du primaire et, depuis le 9 décembre 2026, une de la seconde (9, à l'atelier du hasard), puis,
// depuis le 14 décembre, deux du collège (6 et 7, à l'atelier du hasard elles aussi).
// Le résumé pose la scène de la fiche (contenus/sondage.js) et sa question, sans la réponse.
export const RESUMES = {
  sondage1: "La cantine veut connaître le dessert préféré de la classe : fruit, yaourt ou compote. Au fond, six élèves crient « Compote ! » très fort. Les dix-huit autres ne disent rien. Alors, quel dessert la classe préfère-t-elle ?",
  sondage2: "Trois amis ont gagné des billes à la kermesse : 2 pour le premier, 9 pour le deuxième, 4 pour le troisième. Ils veulent repartir avec le même nombre de billes chacun. Combien chacun en aura-t-il ?",
  sondage3: "Cinq amis lancent le ballon. Sur la feuille, dans l'ordre de passage : 7 m, 3 m, 13 m, 5 m et 2 m. On cherche le lancer du milieu, ni parmi les plus longs, ni parmi les plus courts. Lequel est-ce ?",
  sondage4: "Dans un café, neuf clients ont chacun 2 000 € à la banque. Un milliardaire pousse la porte et s'installe. Un journaliste calcule alors ce que possède un client du café, en moyenne. Quel nombre va-t-il trouver ?",
  sondage5: "Cent élèves ont voté pour la sortie de fin d'année : zoo ou piscine. Le journal de l'école publie un graphique où une barre est trois fois plus haute que l'autre. La piscine a-t-elle vraiment écrasé le zoo ?",
  // Le collège (14 décembre 2026), à l'atelier : les résumés écrits avec les cartes, tels quels.
  sondage6: "Deux classes ont la même moyenne au contrôle : 12 sur 20. Dans l'une, toutes les notes vont de 10 à 14. Dans l'autre, il y a des 4 et des 20. Quel deuxième nombre donner, à côté de la moyenne, pour raconter cette différence ?",
  sondage7: "L'été, les ventes de glaces montent. Les coups de soleil aussi. Sur le graphique, les deux courbes grimpent ensemble, main dans la main. Les glaces donnent-elles des coups de soleil ? Cherche le coupable caché.",
  // La seconde (9 décembre 2026), à l'atelier.
  sondage9: "Lance une pièce 100 fois : 53 faces. Ton voisin : 46. Un troisième : 51. Qui a raison ? Recommence avec 1 000 lancers, puis 10 000. Entre quelles valeurs la proportion de faces se promène-t-elle, et comment l'écart se resserre-t-il ?",
  // Étape 10, « Les notes qui pèsent plus » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  sondage10: "Léa a 16 en maths, 10 en français et 7 en anglais : 11 de moyenne. Mais les maths ont le coefficient 2. Sa moyenne monte-t-elle, et jusqu'où ? Pose les notes comme des jetons sur une règle, et cherche le point d'équilibre.",
  // Étape 11, « Des classes de même largeur » (collège, 15 décembre 2026 : l'histogramme, en 3e)
  sondage11: "Trente tailles d'élèves, au centimètre près : trente nombres presque tous différents. Un bâton par taille ne montre rien. Comment voir d'un coup d'œil où se trouvent la plupart ?",
};

export const PICTOS = {
  // La feuille de comptage : quatre bâtons, barrés par le cinquième.
  sondage1: '<rect class="c" x="3" y="3" width="18" height="18" rx="2"/><path class="t" d="M7.5 8v8M10.5 8v8M13.5 8v8M16.5 8v8"/><path class="t" d="M5.5 15.5 18.5 8.5"/>',
  // Trois piles de billes inégales, posées sur la table.
  sondage2: '<circle class="p" cx="5.5" cy="18" r="2.6"/><circle class="p" cx="12" cy="18" r="2.6"/><circle class="p" cx="12" cy="12.6" r="2.6"/><circle class="p" cx="12" cy="7.2" r="2.6"/><circle class="p" cx="18.5" cy="18" r="2.6"/><circle class="p" cx="18.5" cy="12.6" r="2.6"/><path class="t" d="M2 21.5h20"/>',
  // Cinq ballons rangés du plus petit au plus gros : celui du milieu est en couleur.
  sondage3: '<circle class="c" cx="2.8" cy="18.9" r="1.1"/><circle class="c" cx="5.9" cy="18.5" r="1.5"/><circle class="p" cx="9.8" cy="18.1" r="1.9"/><circle class="c" cx="14.5" cy="17.7" r="2.3"/><circle class="c" cx="19.6" cy="17.4" r="2.6"/><path class="t" d="M2 20.5h20"/><path class="t" d="M9.8 4v8M7.6 9.8l2.2 2.2 2.2-2.2"/>',
  // La tasse du café, et une pièce.
  sondage4: '<path class="c" d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path class="t" d="M16 12h1.5a2.3 2.3 0 0 1 0 4.6H16"/><path class="t" d="M8 4v3M12 4v3"/><circle class="p" cx="19.5" cy="5" r="2.5"/>',
  // Un diagramme en barres et ses deux axes.
  sondage5: '<path class="t" d="M4 3v18h17.5"/><rect class="c" x="7" y="15" width="5" height="6"/><rect class="p" x="14.5" y="5" width="5" height="16"/>',
  // Deux lignes de notes : en haut trois points serrés, en bas trois points éparpillés.
  sondage6: '<path class="t" d="M2.5 10.5h19M2.5 21h19"/><circle class="p" cx="8.5" cy="7.6" r="1.7"/><circle class="p" cx="12" cy="7.6" r="1.7"/><circle class="p" cx="15.5" cy="7.6" r="1.7"/><circle class="p" cx="3.7" cy="18.1" r="1.7"/><circle class="p" cx="12" cy="18.1" r="1.7"/><circle class="p" cx="20.3" cy="18.1" r="1.7"/>',
  // Le graphique et ses deux courbes qui montent ensemble, et le soleil qui les tire.
  sondage7: '<path class="t" d="M3 3v18.5h18.5"/><path class="t" d="M5.5 17.5 9.5 15.5 13 11.5"/><path class="t" d="M5.5 20 9.5 18.5 13 15.5 16.5 13"/><circle class="p" cx="17.5" cy="6.5" r="2.8"/><path class="t" d="M17.5 1.5v1.2M22.5 6.5h-1.2M21 3l-.8.8M14 3l.8.8"/>',
  // Un nuage de points serré dans sa fourchette, et deux qui s'en échappent.
  sondage9: '<rect class="p" x="8.5" y="3" width="7" height="16"/><path class="t" d="M2 19h20"/><circle class="e" cx="10.5" cy="16.5" r="1.3"/><circle class="e" cx="13.5" cy="16.5" r="1.3"/><circle class="e" cx="12" cy="13.5" r="1.3"/><circle class="e" cx="10" cy="11" r="1.3"/><circle class="e" cx="14" cy="11" r="1.3"/><circle class="e" cx="4.5" cy="16.5" r="1.3"/><circle class="e" cx="19.5" cy="16.5" r="1.3"/>',
  // Des jetons sur une règle, et le point d'équilibre dessous.
  sondage10: '<path class="t" d="M2 14h20"/><rect class="p" x="15" y="6" width="4.5" height="3.6"/><rect class="p" x="15" y="10" width="4.5" height="3.6"/><rect class="c" x="9" y="10" width="4.5" height="3.6"/><rect class="c" x="3.5" y="10" width="4.5" height="3.6"/><path class="e" d="M13.5 14.5l-3 5.5h6Z"/>',
  // Un histogramme : des barres collées, de même largeur.
  sondage11: '<path class="t" d="M2 21h20"/><rect class="c" x="3" y="15" width="4" height="6"/><rect class="p" x="7" y="9" width="4" height="12"/><rect class="p" x="11" y="5" width="4" height="16"/><rect class="c" x="15" y="12" width="4" height="9"/>',
};
