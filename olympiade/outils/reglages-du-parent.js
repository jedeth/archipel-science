// outils/reglages-du-parent.js — les réglages du parent, que le serveur garde (25/12/2026).
//
// Rôle : la page du parent règle, pour chaque enfant, quatre choses que le jeu lit dans sa
// progression (api/progression) :
//
//     enTeteDesCartes        ce qu'on lit en tête des cartes du jeu (« classe », « cycle »…)
//     montrerEnPreparation   montrer les étapes du lycée encore en préparation (vrai, ou absent)
//     lectureAVoixHaute      le 🔊 sur les consignes (vrai, ou absent)
//     chapitresDuMoment      le chapitre que la classe étudie, et ceux qu'elle a vus
//
// LA RÈGLE (PROCHAINE-TRANCHE.md du 23/12/2026, 23 h 45) : le serveur est MAÎTRE de ces
// réglages. Seules les routes /api/parent/… les changent. Quand un élève dépose sa progression
// (PUT /api/progression, ou la copie de l'ancienne page, POST /api/progression/copie-de-l-appli),
// le serveur remet les réglages qu'il a déjà et ignore ceux qui arrivent. Dans les deux sens :
// un réglage allumé reste allumé, un réglage éteint ne se rallume pas à cause d'une vieille copie.
//
// Pourquoi : avant, la copie la plus récente gagnait, et une copie faite avant que le parent
// règle quelque chose ne connaissait pas le réglage. Il disparaissait (reproduit par claude.ai
// sur 2f595f4 : la lecture à voix haute et le chapitre du moment d'un élève de 4e, effacés par
// une copie de l'ancienne page déposée au passage à la nouvelle version).
//
// LA LISTE EST ÉCRITE ICI, ET SEULEMENT ICI. « Tout réinitialiser » s'en sert aussi pour garder
// ces réglages. Un essai (test/reglages-du-parent.test.js) échoue si une route du parent range
// dans la progression une clé qui n'est pas dans cette liste : un réglage ajouté un jour sans
// passer par ici serait, sinon, de nouveau effacé par le premier dépôt d'une vieille copie.
//
// Ce fichier ne contient que des fonctions pures ; serveur.js lit et écrit les fichiers.

import { lireLesChapitres } from '../../commun/chapitres-du-moment.js';

/*
  Les réglages du parent, chacun avec sa façon d'être relu. Chaque fonction reçoit la valeur
  rangée dans la progression (n'importe quoi : un fichier retouché à la main, une valeur abîmée)
  et rend la valeur à garder, ou undefined s'il n'y a rien à garder. Ce sont les règles que
  « tout réinitialiser » appliquait déjà, réglage par réglage, avant cette liste :
    · l'en-tête des cartes : un texte (le jeu remplace une valeur inconnue par « classe ») ;
    · les deux cases à cocher : seulement « vrai » ; décochée, la clé n'existe pas ;
    · le chapitre du moment : relu par lireLesChapitres, et seulement s'il en reste quelque chose.
*/
const LECTEURS = Object.freeze({
  enTeteDesCartes: (valeur) => (typeof valeur === 'string' ? valeur : undefined),
  montrerEnPreparation: (valeur) => (valeur === true ? true : undefined),
  lectureAVoixHaute: (valeur) => (valeur === true ? true : undefined),
  chapitresDuMoment: (valeur) => {
    const chapitres = lireLesChapitres(valeur);
    return Object.keys(chapitres).length > 0 ? chapitres : undefined;
  },
});

/** Les noms des réglages du parent, dans l'ordre où la page du parent les montre. */
export const REGLAGES_DU_PARENT = Object.freeze(Object.keys(LECTEURS));

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return Boolean(valeur) && typeof valeur === 'object' && !Array.isArray(valeur);
}

/**
 * Les réglages du parent rangés dans une progression.
 * Reçoit : une progression (ou n'importe quoi : null, un fichier illisible… n'a aucun réglage).
 * Renvoie : un objet neuf avec les seuls réglages lisibles, par exemple
 *           { lectureAVoixHaute: true, chapitresDuMoment: { '4e-puissances': 'en-ce-moment' } } ;
 *           {} s'il n'y en a aucun.
 */
export function lesReglagesDe(progression) {
  const reglages = {};
  if (!estUnObjet(progression)) return reglages;
  for (const [nom, lire] of Object.entries(LECTEURS)) {
    if (!Object.hasOwn(progression, nom)) continue;
    const valeur = lire(progression[nom]);
    if (valeur !== undefined) reglages[nom] = valeur;
  }
  return reglages;
}

/**
 * Remet dans une progression les réglages du parent qu'on a déjà, à la place des siens.
 * Reçoit : progression — celle qu'on va écrire, modifiée sur place ;
 *          reglages    — ceux du serveur (lesReglagesDe de la version qu'il avait).
 * Renvoie : la progression. Tout réglage qu'elle apportait est retiré, qu'il soit allumé ou
 *           éteint, et ceux du serveur sont posés. Le reste de la progression n'est pas touché.
 */
export function remettreLesReglages(progression, reglages) {
  for (const nom of REGLAGES_DU_PARENT) delete progression[nom];
  for (const nom of REGLAGES_DU_PARENT) {
    if (estUnObjet(reglages) && Object.hasOwn(reglages, nom)) progression[nom] = reglages[nom];
  }
  return progression;
}
