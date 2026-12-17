/*
  ÎLE « LA GRANDE ROUE » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Sa première étape, du
  collège, se joue depuis le 14 décembre 2026 : son résumé (celui écrit avec la carte, tel quel)
  et son pictogramme sont ici. Les étapes 2 à 7, de première, se jouent depuis le 17 décembre 2026 (P2) :
  leurs résumés et pictogrammes sont ici aussi. Les résumés des autres étapes sont dans roue.suite.js.
*/
export const RESUMES = {
  // Étape 1, « La nacelle »
  roue1: "Une grande roue tourne lentement. Tu es dans une nacelle, et on trace ta hauteur au fil du tour. Quelle forme a la courbe ? À quel moment montes-tu le plus vite ?",
  // Étape 2, « Le tour en rayons »
  roue2: "Prends une ficelle longue comme le rayon de la roue et pose-la sur le bord : elle découpe un angle. Combien de fois cette ficelle tient-elle dans un tour complet ? Pas un nombre entier. Cet angle s'appelle un radian.",
  // Étape 3, « Le cercle de rayon un »
  roue3: "Un cercle de rayon 1, et un point qui le parcourt. Sa hauteur, c'est le sinus ; sa position de gauche à droite, le cosinus. Où le point est-il quand le sinus vaut 1 ? Quand le cosinus est négatif ? Fais-le tourner.",
  // Étape 4, « Les angles qu'on connaît par cœur »
  roue4: "Pour 30°, 45° et 60°, le sinus et le cosinus ont des valeurs exactes, avec des racines carrées. D'où viennent-elles ? Découpe un carré en deux, un triangle équilatéral en deux, et mesure. Tout est déjà dans la figure.",
  // Étape 5, « Toujours un »
  roue5: "Prends n'importe quel angle, calcule son cosinus au carré plus son sinus au carré. Recommence avec un autre angle. Pourquoi trouves-tu toujours 1 ? Un vieux théorème sur les triangles rectangles se cache dans le cercle.",
  // Étape 6, « La vague qui revient »
  roue6: "La roue fait un tour, puis un autre : la courbe de la hauteur recommence à l'identique. Une fonction qui se répète ainsi est périodique. Quelle est la période du sinus ? Et celle de la marée, du cœur, du jour et de la nuit ?",
  // Étape 7, « Plus haut, plus vite, plus tôt »
  roue7: "Une roue plus grande fait une vague plus haute. Une roue plus rapide, une vague plus serrée. Une roue partie plus tôt, une vague décalée. Trois réglages, trois nombres dans la formule : lequel change quoi ? Règle-les un par un.",
};

export const PICTOS = {
  // La grande roue, ses rayons et son pied ; ta nacelle, en couleur, à la hauteur de l'axe.
  roue1: '<circle class="t" cx="12" cy="10" r="7.5"/><path class="t" d="M12 2.5v15M4.5 10h15M6.7 4.7l10.6 10.6M17.3 4.7 6.7 15.3"/><path class="t" d="M12 10 7.5 22M12 10l4.5 12M5 22h14"/><circle class="p" cx="19.5" cy="10" r="2.3"/>',
  // Un cercle, un rayon, et l'arc de même longueur, en couleur.
  roue2: '<circle class="t" cx="11" cy="13" r="8"/><path class="t" d="M11 13h8"/><path class="c" d="M19 13A8 8 0 0 0 15.3 6.3L11 13Z"/>',
  // Le cercle dans son repère, un point, sa hauteur et son abscisse.
  roue3: '<path class="t" d="M2 13h20M12 3v20"/><circle class="t" cx="12" cy="13" r="8"/><path class="t" d="M12 13l5.1-6.1V13"/><circle class="c" cx="17.1" cy="6.9" r="2"/>',
  // Le quart de cercle et ses trois angles ronds, marqués.
  roue4: '<path class="t" d="M3 21h18M3 21V3"/><path class="t" d="M21 21A18 18 0 0 0 3 3"/><circle class="c" cx="18.6" cy="12" r="1.6"/><circle class="c" cx="15.7" cy="8.3" r="1.6"/><circle class="c" cx="12" cy="5.4" r="1.6"/>',
  // Le cercle et son triangle rectangle, d'hypoténuse le rayon.
  roue5: '<circle class="t" cx="10" cy="14" r="8"/><path class="c" d="M10 14l6.1-5.1V14Z"/>',
  // Une vague qui se répète, deux sommets.
  roue6: '<path class="t" d="M2 12h20"/><path class="t" d="M2 12q2.5-8 5 0t5 0 5 0 5 0"/>',
  // Deux vagues, une haute et une serrée.
  roue7: '<path class="t" d="M2 12h20"/><path class="t" d="M2 12q5-11 10 0t10 0"/><path class="t" d="M2 12q1.25-5 2.5 0t2.5 0 2.5 0 2.5 0 2.5 0 2.5 0 2.5 0 2.5 0"/>',
};
