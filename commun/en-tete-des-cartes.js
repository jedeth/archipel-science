// commun/en-tete-des-cartes.js — ce que le parent choisit d'écrire en tête des cartes du jeu.
//
// (16 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, réponse 5, tranche M4b.) Sur la page du
// parent, pour chaque enfant : « En tête des cartes : la classe · le cycle · les deux · rien ».
// L'appli range ce choix dans la progression de l'enfant, clé « enTeteDesCartes » ; le jeu le lit
// chez son hôte (jeu-physique/src/lib/hote.js) et l'écrit en tête de chaque brique
// (jeu-physique/src/ocean/brique.js, niveauEnMots). Ce fichier est le seul endroit où les quatre
// valeurs sont écrites : le serveur, la page du parent et le jeu les lisent ici.
//
// Les valeurs ne se renomment jamais (elles sont dans des progressions) ; on peut en ajouter.

/** Les quatre réglages, dans l'ordre de la page, avec ce que la page en dit. */
export const EN_TETES_DES_CARTES = [
  { valeur: 'classe', libelle: 'la classe', exemple: '« Lycée · seconde »' },
  { valeur: 'cycle', libelle: 'le cycle', exemple: '« Lycée · cycle 4 »' },
  { valeur: 'les-deux', libelle: 'les deux', exemple: '« Lycée · seconde · cycle 4 »' },
  { valeur: 'rien', libelle: 'rien', exemple: 'l’île et les étoiles, sans niveau' },
];

/** Le réglage quand il n'y en a pas : la classe de la carte, ce que le jeu montrait avant. */
export const EN_TETE_PAR_DEFAUT = 'classe';

/**
 * Lit un réglage avec méfiance.
 * Reçoit : n'importe quoi. Renvoie : la valeur si elle est l'une des quatre, sinon « classe ».
 */
export function lireLEnTeteDesCartes(valeur) {
  return EN_TETES_DES_CARTES.some((e) => e.valeur === valeur) ? valeur : EN_TETE_PAR_DEFAUT;
}

/** Vrai si une valeur est l'un des quatre réglages (pour refuser le reste, côté serveur). */
export function estUnEnTeteDesCartes(valeur) {
  return EN_TETES_DES_CARTES.some((e) => e.valeur === valeur);
}
