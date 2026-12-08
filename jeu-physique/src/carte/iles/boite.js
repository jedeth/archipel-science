/*
  ÎLE « LA BOÎTE NOIRE » — LES LIGNES DE LA CARTE
  Une île de la seconde (11 décembre 2026) : les fonctions n'avaient pas d'île. Pas d'étape du
  primaire ni du collège. Depuis le 8 décembre 2026, les étapes du lycée qui se jouent (à l'atelier,
  le monde des fonctions) ont ici leur résumé et leur pictogramme : toutes depuis le soir du 8 décembre.
  Le résumé pose la scène de la fiche (contenus/boite.js) et sa question, sans la réponse.
*/
export const RESUMES = {
  // Étape 1, « La machine à nombres »
  boite1: "Une boîte fermée. Tu glisses 3 dans la fente, il sort 7. Tu glisses 5, il sort 11. Que sortira-t-il pour 10 ? Et que faut-il glisser pour obtenir 21 ? Devine la règle de la machine, puis trouve une entrée qui donne 0.",
  // Étape 2, « Le portrait de la machine »
  boite2: "Chaque nombre entré et sa sortie forment un point. Pose-les tous : une courbe apparaît, le portrait de la machine. Sur ce portrait, comment lire la sortie de 4 sans calculer ? Et comment retrouver toutes les entrées qui donnent 2 ?",
  // Étape 3, « Là où les courbes se croisent »
  boite3: "Deux forfaits : 10 € puis 0,50 € la minute, ou 0,75 € la minute sans abonnement. Trace les deux courbes sur le même dessin. Où se croisent-elles ? À partir de combien de minutes le forfait à 10 € devient-il le moins cher ? Le dessin répond avant le calcul.",
  // Étape 4, « Ça monte, ça descend »
  boite4: "Une balle lancée en l'air : sa hauteur monte, puis descend. Sur la courbe, repère le moment où elle change de sens. Entre quels instants monte-t-elle ? Jusqu'à quelle hauteur ? Résume toute la courbe dans un petit tableau de flèches, sans aucun dessin.",
  // Étape 5, « La parabole et l'hyperbole »
  boite5: "Un carré de côté x a pour aire x². Un rectangle d'aire 1 et de largeur x a pour longueur 1/x. Trace les deux courbes : l'une est un bol, l'autre fuit vers les axes sans les toucher. Pourquoi 1/x n'atteint-il jamais zéro ? Et près de x = 0 ?",
  // Étape 6, « Le cube et la racine »
  boite6: "Un cube de côté x a pour volume x³. Un carré d'aire x a pour côté √x. Trace les deux courbes à côté de x². Laquelle grimpe le plus vite après 1 ? Laquelle est devant avant 1 ? Et pourquoi la courbe de √x s'arrête-t-elle net à gauche de zéro ?",
  // Étape 7, « La courbe dans le miroir »
  boite7: "Plie la feuille le long de l'axe vertical : la courbe de x² tombe exactement sur elle-même. Celle de x³, non, mais un demi-tour autour du centre la remet en place. Teste 1/x, puis x² + x. Quel calcul, sans aucun dessin, dit d'avance si la courbe a un miroir ?",
  // Étape 8, « Le tableau des signes »
  boite8: "Quand (x − 2)(x + 3) est-il négatif ? Chaque parenthèse change de signe une fois, à un endroit précis. Range ces endroits dans un tableau, remplis-le de plus et de moins, et lis la réponse. Avec un quotient, où le tableau porte-t-il une double barre ?",
  // Étape 9, « La courbe qui raconte »
  boite9: "Une voiture freine : à 50 km/h, elle s'arrête en 25 m ; à 100 km/h, en 100 m. Quelle fonction de la vitesse colle à ces nombres ? Fais-la parler : distance à 130 km/h, vitesse pour s'arrêter en 50 m. Jusqu'où a-t-on le droit de faire confiance à la courbe ?",
};

export const PICTOS = {
  boite1: '<path class="t" d="M1 12h4M19 12h4"/><rect class="e" x="5" y="6.5" width="14" height="11" rx="2"/><path class="t" d="M3.5 10.5 5 12l-1.5 1.5M21.5 10.5 23 12l-1.5 1.5"/>',
  boite2: '<path class="t" d="M2.5 2.5v19h19"/><path class="t" d="M5 4q7 24 14 0"/><circle class="p" cx="8" cy="12.6" r="2"/><circle class="p" cx="12" cy="16" r="2"/><circle class="p" cx="16" cy="12.6" r="2"/>',
  // Deux droites qui se croisent, et le point de croisement.
  boite3: '<path class="t" d="M2.5 2.5v19h19"/><path class="t" d="M4 17L21 6"/><path class="t" d="M4 9.5L21 14"/><circle class="p" cx="12.2" cy="11.7" r="2.3"/>',
  // Le vol d'une balle : une arche, et la balle au sommet.
  boite4: '<path class="t" d="M2.5 21.5h19"/><path class="t" d="M3.5 21Q12-9 20.5 21"/><circle class="p" cx="12" cy="6" r="2.4"/>',
  // Un bol, et une branche d'hyperbole qui frôle les axes.
  boite5: '<path class="t" d="M2 3Q6.5 25 11 3"/><path class="t" d="M14.5 2.5v19h7"/><path class="e" d="M15.5 4Q16.5 18 21.5 19.5"/>',
  // Le signe racine, et un petit cube.
  boite6: '<path class="t" d="M1.5 13h2.5l3 7.5L12.5 3.5h9"/><rect class="p" x="15" y="9" width="6.5" height="6.5" rx="1"/>',
  // Un bol plié en deux le long de son axe, deux points en miroir.
  boite7: '<path class="e" d="M12 2v20"/><path class="t" d="M3 4Q12 30 21 4"/><circle class="p" cx="5.5" cy="10.5" r="2"/><circle class="p" cx="18.5" cy="10.5" r="2"/>',
  // Un tableau de signes : trois colonnes, un plus, un moins, un plus.
  boite8: '<rect class="e" x="2" y="4" width="20" height="16" rx="1.5"/><path class="t" d="M2 11h20M9 11v9M15 11v9M3.5 7.5h17"/><path class="t" d="M4 15.5h3.5M5.75 13.75v3.5M10.5 15.5h3M16.5 15.5h3.5M18.25 13.75v3.5"/>',
  // Deux axes, une courbe qui grimpe, et deux relevés.
  boite9: '<path class="t" d="M2.5 2.5v19h19"/><path class="t" d="M3 21Q14 20 20 4"/><rect class="p" x="9" y="16" width="3.5" height="3.5"/><rect class="p" x="15" y="9" width="3.5" height="3.5"/>',
};
