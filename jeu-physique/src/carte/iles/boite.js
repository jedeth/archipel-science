/*
  ÎLE « LA BOÎTE NOIRE » — LES LIGNES DE LA CARTE
  Une île de la seconde (11 décembre 2026) : les fonctions n'avaient pas d'île. Pas d'étape du
  primaire ni du collège. Depuis le 8 décembre 2026, les étapes du lycée qui se jouent (à l'atelier,
  le monde des fonctions) ont ici leur résumé et leur pictogramme ; les autres sont dans boite.suite.js.
  Le résumé pose la scène de la fiche (contenus/boite.js) et sa question, sans la réponse.
*/
export const RESUMES = {
  // Étape 1, « La machine à nombres »
  boite1: "Une boîte fermée. Tu glisses 3 dans la fente, il sort 7. Tu glisses 5, il sort 11. Que sortira-t-il pour 10 ? Et que faut-il glisser pour obtenir 21 ? Devine la règle de la machine, puis trouve une entrée qui donne 0.",
  // Étape 2, « Le portrait de la machine »
  boite2: "Chaque nombre entré et sa sortie forment un point. Pose-les tous : une courbe apparaît, le portrait de la machine. Sur ce portrait, comment lire la sortie de 4 sans calculer ? Et comment retrouver toutes les entrées qui donnent 2 ?",
};

export const PICTOS = {
  boite1: '<path class="t" d="M1 12h4M19 12h4"/><rect class="e" x="5" y="6.5" width="14" height="11" rx="2"/><path class="t" d="M3.5 10.5 5 12l-1.5 1.5M21.5 10.5 23 12l-1.5 1.5"/>',
  boite2: '<path class="t" d="M2.5 2.5v19h19"/><path class="t" d="M5 4q7 24 14 0"/><circle class="p" cx="8" cy="12.6" r="2"/><circle class="p" cx="12" cy="16" r="2"/><circle class="p" cx="16" cy="12.6" r="2"/>',
};
