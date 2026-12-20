// client/js/classes.js — les classes de l'école, dans l'ordre.
//
// Rôle : chaque élève peut avoir une classe dans son compte (« 4e » pour Saul,
// réglée par `compte.js classe saul 4e`). Un modèle physique déclare la classe à
// partir de laquelle il a du sens (`classe_min` : la chute libre suppose les
// racines et les carrés de la 2nde). Ce module dit si un modèle est accessible à
// une classe ; l'onglet Problèmes (ex-Physique) disparaît quand aucun ne l'est ;
// depuis la tranche 15, Saul (4e) y voit Pythagore, et pas la chute libre (2nde).
// Un compte sans classe voit tout : c'était le comportement d'avant.
//
// Pur, sans dépendance : le serveur et l'outil des comptes l'importent aussi.

/**
 * Les classes, de la plus jeune à la plus avancée. Le CP, le CE1 et le CE2 sont entrés le
 * 20/12/2026 (la séance commune) : Lélio est en CE2, et l'appli commençait au CM1. On ajoute,
 * on ne renomme jamais : une classe est écrite telle quelle dans comptes.json.
 */
export const CLASSES = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e', '2nde', '1re', 'Tle'];

/**
 * Vrai si un modèle est accessible à une classe.
 * Reçoit : le modèle ({ classe_min? }) et la classe de l'élève (ou null/undefined).
 * Renvoie : vrai sans classe connue, sans classe minimale, ou si la classe est au moins la minimale.
 */
export function modeleAccessible(modele, classe) {
  if (!classe || !modele.classe_min) return true;
  const rang = CLASSES.indexOf(classe);
  const minimum = CLASSES.indexOf(modele.classe_min);
  if (rang === -1 || minimum === -1) return true; // une classe inconnue ne cache rien : on ne devine pas
  return rang >= minimum;
}
