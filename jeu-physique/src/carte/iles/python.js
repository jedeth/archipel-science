/*
  ÎLE « LE PYTHON » — LES LIGNES DE LA CARTE
  L'étape du primaire : son résumé et son pictogramme (voir MOULE.md, § 5). Et, depuis le
  9 décembre 2026, deux de la seconde (7 et 12, à l'atelier du python).
*/
export const RESUMES = {
  // Étape 1, « La recette »
  python1: "Trois lignes écrites en Python, un langage que l'ordinateur comprend. Mais la recette de crêpe est à l'envers : on la mange avant de la cuire. On lance le tout : qu'affiche l'ordinateur ?",
  // La seconde (9 décembre 2026), à l'atelier.
  python7: "Les prénoms de toute la classe : une boîte par prénom, ce serait sans fin. Range-les à la file dans une seule boîte. Comment retrouver le troisième, et comment passer sur chacun sans en oublier ? Méfie-toi du premier numéro.",
  python12: "Personne n'a mille dés sous la main. En Python, une ligne en lance mille, une autre compte les six. Écris le programme, lance-le dix fois : trouves-tu toujours le même nombre de six ? Autour de quelle valeur les résultats se rangent-ils ?",
};
export const PICTOS = {
  // Une feuille de trois lignes, et le repère qui montre la première.
  python1: '<rect class="c" x="7.5" y="2.5" width="14" height="19" rx="1.5"/><path class="t" d="M10.5 8h8"/><path class="t" d="M10.5 12h5.5"/><path class="t" d="M10.5 16h7"/><path class="p" d="M2 6l4 2-4 2Z"/>',
  // Une rangée de cases, la troisième désignée.
  python7: '<rect class="c" x="2" y="8" width="20" height="8" rx="1"/><rect class="p" x="12" y="8" width="5" height="8"/><path class="t" d="M7 8v8M12 8v8M17 8v8"/><path class="e" d="M14.5 18.5l-2 3h4Z"/>',
  // Un écran, et un dé dedans.
  python12: '<rect class="e" x="2" y="3" width="20" height="13" rx="1.5"/><path class="t" d="M8 20.5h8M12 16v4.5"/><rect class="c" x="8.5" y="6" width="7" height="7" rx="1.3"/><circle class="e" cx="10.5" cy="8" r="0.9"/><circle class="e" cx="13.5" cy="11" r="0.9"/>',
};
