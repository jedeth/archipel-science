/*
  ÎLE « LE COURANT QUI TOURNE » — LES LIGNES DE LA CARTE (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md, île 1)
  La première île de l'océan des notions appliquées, dans l'archipel du courant. Ses cinq étapes se jouent (contenus/alternatif.js),
  mais un enfant ne les voit pas tant que Jérôme n'a pas validé l'île : elles sont « en préparation » (chantiers.js).
  Le résumé pose la scène de la fiche et sa question, sans la réponse.
*/
export const RESUMES = {
  // Étape 1, « La prise qui respire »
  alternatif1: "Une pile donne une tension qui ne bouge pas. Branche un oscilloscope sur la prise de la cuisine : la tension monte, redescend, passe sous zéro, recommence. Combien de fois par seconde ?",
  // Étape 2, « 230, ce n'est pas la crête »
  alternatif2: "La prise affiche 230 V. Pourtant, à l'oscilloscope, la courbe monte bien plus haut, et deux fois par période elle vaut zéro. Que veulent dire ces 230 V ?",
  // Étape 3, « Ce que paie l'usine »
  alternatif3: "Un moteur d'atelier tire 10 A sous 230 V, mais le compteur ne compte pas 2 300 watts. Le courant y est en retard sur la tension. Que devient la puissance quand ils sont décalés ?",
  // Étape 4, « La flèche qui tourne »
  alternatif4: "Deux tensions de même rythme, l'une un quart de période devant l'autre. Les tracer, c'est dessiner deux vagues point par point. Peut-on les dire d'une seule image, immobile ?",
  // Étape 5, « Deux vagues font une vague »
  alternatif5: "Deux tensions se rencontrent dans un fil : 3 cos ωt et 4 sin ωt. Le fil ne porte que leur somme. Quelle forme a-t-elle, et jusqu'où monte-t-elle ?",
};

export const PICTOS = {
  // Une prise, et la vague qui en sort.
  alternatif1: '<rect class="c" x="2" y="6" width="8" height="12" rx="2"/><path class="t" d="M5 10v4M7 10v4M11 12q2.75-7 5.5 0t5.5 0"/>',
  // Une vague, sa crête en tirets, et la ligne plus basse de l'efficace, en couleur.
  alternatif2: '<path class="t" d="M2 13q5-14 10 0t10 0M2 4h3M8 4h3M14 4h3M20 4h2"/><rect class="p" x="2" y="7" width="20" height="2.2" rx="1"/>',
  // Le triangle des puissances, plein de couleur.
  alternatif3: '<path class="p" d="M3 20h16V6Z"/>',
  // Un cercle, sa flèche qui tourne, la pointe en couleur.
  alternatif4: '<circle class="t" cx="12" cy="12" r="9"/><path class="t" d="M12 12l6.4-6.4"/><circle class="p" cx="18.4" cy="5.6" r="2.4"/>',
  // Deux flèches à angle droit, le rectangle en tirets, leur diagonale et sa pointe en couleur.
  alternatif5: '<path class="t" d="M4 20h14M4 20V8M4 20L18 8M18 18v-3M18 12V9M15 8h-3M9 8H7"/><circle class="p" cx="18" cy="8" r="2.4"/>',
};
