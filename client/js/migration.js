// client/js/migration.js — la progression d'hier lue par l'application d'aujourd'hui.
//
// Rôle : le JSON de progression a une version. La version 1 est celle des six
// premières tranches ; la version 2 (extension « chute libre ») ajoute la forme
// de chaque tentative (nue ou habillée), un objet `physique` et le routage en
// cours. Cette fonction prend n'importe quelle progression lisible et la rend
// en version 2, EN AJOUTANT SEULEMENT : aucune clé n'est renommée, aucune
// n'est retirée, aucune valeur existante n'est modifiée. C'est la promesse du
// brief : un profil enregistré avant l'extension se charge sans rien perdre.
//
// Elle est pure (aucune lecture de fichier, aucun réseau) et idempotente :
// migrer deux fois donne exactement le même objet. Elle travaille sur place
// et renvoie l'objet, comme les autres fonctions du projet qui touchent la
// progression (enregistrerTentative, mettreAJourStade…).
//
// Où elle s'applique : stockage.js (à la lecture locale, à la lecture du
// serveur, à l'import), interface.js (après un conflit, dont la version peut
// venir d'une réinitialisation), parent.js (après la lecture d'un élève). Le
// serveur ne migre rien : il stocke ce qu'il reçoit.
//
// À lire après stockage.js.

/** La version que l'application écrit aujourd'hui. */
export const VERSION_PROGRESSION = 2;

/**
 * Vrai si l'objet a la forme minimale d'une progression : un objet avec un
 * objet `competences` (pas null) et une liste `historique`. C'est LE prédicat
 * de forme de l'application : stockage.js l'utilise pour sa porte d'entrée,
 * et cette migration ne travaille que sur ce qui le passe (le reste est rendu
 * tel quel). Un seul prédicat, pour qu'un fichier qui entre ressorte toujours
 * en version 2.
 * Reçoit : n'importe quoi. Renvoie : un booléen.
 */
export function aLaFormeDUneProgression(p) {
  return !!p && typeof p === 'object' && !Array.isArray(p)
    && typeof p.competences === 'object' && p.competences !== null && Array.isArray(p.historique);
}

/**
 * Vrai si la version est une de celles qu'on sait lire : absente (les toutes
 * premières tranches, ou un fichier retouché à la main : le brief §4.5 demande
 * de la lire), 1, ou la courante. Une version inconnue (3, venue d'une
 * application plus récente, ou la chaîne "1") est refusée : on ne devine pas.
 * Reçoit : une progression. Renvoie : un booléen.
 */
export function versionLisible(p) {
  return p.version === undefined || p.version === 1 || p.version === VERSION_PROGRESSION;
}

/**
 * Migre une progression vers la version courante, sur place.
 * Reçoit : une progression (version absente, 1 ou 2), ou n'importe quoi.
 * Renvoie : le même objet, migré ; ou la valeur reçue telle quelle si ce
 *           n'est pas une progression.
 *
 * Les étapes, toutes additives :
 *   1. `version` ← 2 (absente ou 1 ; une version 2 repasse quand même les
 *      étapes suivantes, pour réparer un fichier retouché à la main) ;
 *   2. chaque tentative de chaque fenêtre, et chaque ligne d'historique,
 *      reçoit `forme: 'nue'` si elle n'en a pas (une tentative déjà
 *      `habillee` garde sa forme) ;
 *   3. les champs des tranches 3 à 6 qui manquent sont créés comme leurs
 *      modules le feraient : `sessions`, `niveauxOuverts`, `creature`, `defis` ;
 *   4. les champs de la version 2 : `physique` (par exercice de physique,
 *      vide tant qu'on n'en a joué aucun) et `routage_en_cours` (null : aucun
 *      détour vers l'atelier n'est en attente) ;
 *   5. `validees` (tranche 18) : les compétences validées un jour, code →
 *      date, vide s'il manque. La migration crée le champ et s'arrête là :
 *      c'est noterValidees (adaptatif.js) qui le remplit au chargement, car
 *      ce module-ci ne peut pas importer adaptatif.js (qui l'importe déjà).
 * Le stade de la créature n'est PAS recalculé ici : c'est mettreAJourStade
 * qui s'en charge au chargement, et il ne redescend jamais.
 */
export function migrerProgression(p) {
  if (!aLaFormeDUneProgression(p)) return p;

  // Absente ou 1 → 2. Une chaîne "1" n'est pas touchée : versionLisible l'a
  // déjà refusée à la porte, on ne répare pas ce qu'on n'a pas laissé entrer.
  if (p.version === undefined || p.version === 1) p.version = VERSION_PROGRESSION;

  for (const competence of Object.values(p.competences)) {
    for (const tentative of competence?.tentatives ?? []) {
      if (tentative && typeof tentative === 'object' && tentative.forme === undefined) tentative.forme = 'nue';
    }
  }
  for (const ligne of p.historique) {
    if (ligne && typeof ligne === 'object' && ligne.forme === undefined) ligne.forme = 'nue';
  }

  // Les champs des tranches passées, créés s'ils manquent (comme avant la
  // migration, module par module ; ici en un seul endroit).
  p.sessions ??= [];
  p.niveauxOuverts ??= [1];
  p.creature ??= { nom: null, stade: 0 };
  p.defis ??= { records: {}, parties: [] };

  // Les champs de la version 2.
  p.physique ??= {};
  p.routage_en_cours ??= null;

  // Tranche 18 : les étapes dorées de la carte. Un champ présent n'est jamais touché.
  p.validees ??= {};

  return p;
}
