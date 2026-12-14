/*
  ÎLE « LE PYTHON » — LES LIGNES DE LA CARTE
  L'étape du primaire : son résumé et son pictogramme (voir MOULE.md, § 5). Et, depuis le
  9 décembre 2026, deux de la seconde (7 et 12, à l'atelier du python) ; depuis le 14 décembre
  2026, les cinq du collège (2 à 6).
*/
export const RESUMES = {
  // Étape 1, « La recette »
  python1: "Trois lignes écrites en Python, un langage que l'ordinateur comprend. Mais la recette de crêpe est à l'envers : on la mange avant de la cuire. On lance le tout : qu'affiche l'ordinateur ?",
  // Le collège (14 décembre 2026), au moule.
  python2: "Tu ranges 3 dans une boîte étiquetée « score ». Plus loin, tu y ranges 5. Puis tu demandes au programme d'afficher « score ». Que répond-il, et où est passé le 3 ? Ouvre les boîtes une à une, ligne après ligne.",
  python3: "Le robot arrive devant une porte. Si elle est ouverte, il passe. Sinon, il frappe. Tu ne sais pas d'avance ce qu'il trouvera. Comment écrire une seule recette qui marche dans les deux cas ? Attention aux lignes décalées vers la droite.",
  python4: "Dessiner un carré : avancer, tourner, avancer, tourner… Huit lignes pour dire quatre fois la même chose. Et pour cent marches d'escalier ? Trouve comment le dire en quelques lignes, et laisse la machine se fatiguer à ta place.",
  python5: "Tu as écrit cinq lignes pour dessiner une étoile. Il t'en faut vingt, de tailles différentes, partout dans le ciel. Vas-tu recopier vingt fois les cinq lignes ? Donne un nom à ta recette, et un réglage pour la taille.",
  python6: "Tu lances ton programme : un pavé de texte rouge, en anglais, et rien ne marche. Avant de tout effacer, lis-le en partant du bas. Que te dit-il sur l'endroit et la raison de la panne ? Trois programmes cassés t'attendent.",
  // La seconde (9 décembre 2026), à l'atelier.
  python7: "Les prénoms de toute la classe : une boîte par prénom, ce serait sans fin. Range-les à la file dans une seule boîte. Comment retrouver le troisième, et comment passer sur chacun sans en oublier ? Méfie-toi du premier numéro.",
  python12: "Personne n'a mille dés sous la main. En Python, une ligne en lance mille, une autre compte les six. Écris le programme, lance-le dix fois : trouves-tu toujours le même nombre de six ? Autour de quelle valeur les résultats se rangent-ils ?",
};
export const PICTOS = {
  // Une feuille de trois lignes, et le repère qui montre la première.
  python1: '<rect class="c" x="7.5" y="2.5" width="14" height="19" rx="1.5"/><path class="t" d="M10.5 8h8"/><path class="t" d="M10.5 12h5.5"/><path class="t" d="M10.5 16h7"/><path class="p" d="M2 6l4 2-4 2Z"/>',
  // La boîte, son étiquette et son papier ; à côté, l'ancien papier, barré.
  python2: '<rect class="c" x="10" y="3" width="6" height="8" rx="0.8"/><rect class="p" x="6.5" y="9" width="14" height="12.5" rx="1.5"/><rect class="c" x="9.5" y="13.5" width="8" height="4" rx="0.8"/><rect class="c" x="1.5" y="14.5" width="4" height="6" rx="0.6"/><path class="t" d="M1.5 21l4-7"/>',
  // La porte entrouverte.
  python3: '<rect class="e" x="13" y="4" width="5" height="17"/><rect class="t" x="6" y="3" width="12" height="18"/><path class="p" d="M6 3l7 2v16H6Z"/><circle class="e" cx="11.3" cy="13.5" r="0.9"/><path class="t" d="M2 21h20"/>',
  // L'escalier, et la tortue qui le monte.
  python4: '<path class="t" d="M2 21h3.5v-3.5H9V14h3.5v-3.5H16V7h3"/><path class="p" d="M22.5 7l-4 2.3v-4.6Z"/><path class="t" d="M2 21h20"/>',
  // Deux étoiles, une grande et une petite.
  python5: '<path class="p" d="M9 3.5L10.8 8.6 16.1 8.7 11.9 11.9 13.4 17.1 9 14 4.6 17.1 6.1 11.9 1.9 8.7 7.2 8.6Z"/><path class="c" d="M18.5 13.5L19.4 16.2 22.3 16.3 20 18 20.9 20.7 18.5 19.1 16.1 20.7 17 18 14.7 16.3 17.6 16.2Z"/>',
  // Le message, et la loupe sur sa dernière ligne.
  python6: '<rect class="c" x="2.5" y="2.5" width="15" height="18" rx="1.5"/><path class="t" d="M5 6.5h10M5 10h8M5 13.5h10"/><circle class="c" cx="13" cy="15.5" r="4.3"/><path class="t" d="M10.3 15.5h5.4"/><path class="t" d="M16.1 18.6l4.4 4"/>',
  // Une rangée de cases, la troisième désignée.
  python7: '<rect class="c" x="2" y="8" width="20" height="8" rx="1"/><rect class="p" x="12" y="8" width="5" height="8"/><path class="t" d="M7 8v8M12 8v8M17 8v8"/><path class="e" d="M14.5 18.5l-2 3h4Z"/>',
  // Un écran, et un dé dedans.
  python12: '<rect class="e" x="2" y="3" width="20" height="13" rx="1.5"/><path class="t" d="M8 20.5h8M12 16v4.5"/><rect class="c" x="8.5" y="6" width="7" height="7" rx="1.3"/><circle class="e" cx="10.5" cy="8" r="0.9"/><circle class="e" cx="13.5" cy="11" r="0.9"/>',
};
