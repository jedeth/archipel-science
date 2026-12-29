// outils/familles.js — à quelle famille appartient un compte, et qui a le droit de le voir.
//
// Rôle : jusqu'au 27/12/2026, le rôle « parent » n'était rattaché à aucun enfant. Un parent
// voyait TOUS les élèves : la liste de la page du parent, l'écran de chacun par `/apercu/`, les
// appareils de tous les comptes. Tant qu'il n'y avait qu'une famille sur le serveur, cela ne se
// voyait pas. Rodolphe, le père de Garance, est arrivé : il ne doit jamais atteindre Côme, Saul
// ni Lélio.
//
// La règle tient en une clé. Chaque compte de `data/comptes.json` porte une `famille` (un slug,
// de la même forme qu'un identifiant). Un parent ne voit que les comptes de sa famille. Le compte
// de Jérôme porte en plus `superAdmin: true` : lui voit tout le serveur, comme avant. On ajoute
// des clés, on n'en renomme aucune : un comptes.json d'avant reste lisible.
//
// La règle S'ALLUME à la première famille déclarée. Tant que le fichier n'en nomme aucune, il se lit
// comme avant le 27/12/2026 : une seule famille, le parent voit ses enfants. Sans cela, la nouvelle
// version mise en ligne avant la migration du fichier n'aurait plus rien montré à Jérôme.
// Une fois allumée, le défaut FERME : un compte sans famille n'appartient à personne, donc aucun
// parent ne le voit (le super admin, si). Mieux vaut un compte invisible à ranger — `compte.js
// lister` écrit « SANS FAMILLE » — qu'un enfant montré au parent d'à côté par mégarde.
//
// Pur, sans dépendance, comme `client/js/classes.js` : le serveur et l'outil des comptes
// l'importent tous les deux, et les essais n'ont rien à préparer.

/** La même forme qu'un identifiant de compte (serveur.js : IDENTIFIANT_VALIDE). */
export const FAMILLE_VALIDE = /^[a-z0-9_-]{1,32}$/;

/**
 * La famille d'un compte.
 * Reçoit : un compte (ou rien du tout, si l'appelant n'a rien trouvé).
 * Renvoie : le slug de sa famille, ou `null` — y compris pour une clé abîmée (un nombre, une
 *           chaîne vide) : on ne devine pas une famille, on n'en invente pas.
 */
export function laFamilleDe(compte) {
  const famille = compte?.famille;
  return typeof famille === 'string' && famille !== '' ? famille : null;
}

/**
 * Le compte a-t-il les pleins pouvoirs ?
 * Reçoit : un compte (ou rien).
 * Renvoie : vrai pour le seul `superAdmin: true`. Ni la chaîne « oui », ni le nombre 1 : une
 *           valeur approchante dans un fichier édité à la main n'ouvre pas tout le serveur.
 */
export function estSuperAdmin(compte) {
  return compte?.superAdmin === true;
}

/**
 * Le serveur connaît-il au moins une famille ?
 * Reçoit : la liste des comptes.
 * Renvoie : vrai dès qu'un seul compte porte une famille. C'est l'interrupteur de la règle.
 */
export function desFamillesSontDeclarees(comptes) {
  return comptes.some((c) => laFamilleDe(c) !== null);
}

/**
 * Les comptes qu'un compte a le droit de voir.
 * Reçoit : la liste des comptes et l'identifiant de celui qui regarde.
 * Renvoie : une nouvelle liste, dans l'ordre d'origine —
 *           - un identifiant inconnu : aucun compte ;
 *           - un super admin : tous, familles et comptes sans famille compris ;
 *           - aucune famille déclarée dans le fichier : tous (le comptes.json d'avant) ;
 *           - sinon : lui-même, et les comptes de sa famille (aucun s'il n'en a pas).
 */
export function comptesVisiblesPar(comptes, identifiant) {
  const qui = comptes.find((c) => c.identifiant === identifiant);
  if (!qui) return [];
  if (estSuperAdmin(qui)) return [...comptes];
  if (!desFamillesSontDeclarees(comptes)) return [...comptes]; // le fichier d'avant : rien ne change
  const famille = laFamilleDe(qui);
  return comptes.filter((c) => c.identifiant === identifiant || (famille !== null && laFamilleDe(c) === famille));
}

/**
 * La question que pose chaque route du parent avant de répondre.
 * Reçoit : la liste des comptes, l'identifiant de celui qui regarde, celui qu'il vise.
 * Renvoie : vrai s'il a le droit de le voir. Un compte se voit toujours lui-même.
 */
export function peutVoir(comptes, identifiant, cible) {
  return comptesVisiblesPar(comptes, identifiant).some((c) => c.identifiant === cible);
}

/**
 * Range un compte dans une famille, ou l'en sort.
 * Reçoit : la liste des comptes, un identifiant, un slug de famille (ou « aucune »).
 * Renvoie : une NOUVELLE liste (la reçue ne bouge pas) ; lève une erreur si quelque chose cloche.
 *           « aucune » retire la clé, il ne la laisse pas vide : un compte sans famille et un
 *           compte à famille vide doivent se lire pareil.
 */
export function changerFamille(comptes, identifiant, famille) {
  if (!comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Compte inconnu : ${identifiant}.`);
  if (famille === 'aucune') {
    return comptes.map((c) => (c.identifiant === identifiant ? (({ famille: _partie, ...reste }) => reste)(c) : c));
  }
  if (!FAMILLE_VALIDE.test(famille ?? '')) throw new Error('Famille invalide : minuscules, chiffres, - et _ (32 au plus), ou « aucune ».');
  return comptes.map((c) => (c.identifiant === identifiant ? { ...c, famille } : c));
}

/**
 * Donne ou retire les pleins pouvoirs à un parent.
 * Reçoit : la liste des comptes, un identifiant, vrai ou faux.
 * Renvoie : une NOUVELLE liste. Retirer enlève la clé plutôt que d'écrire `false` : une seule
 *           façon d'écrire « ce compte est ordinaire ». Un élève n'est jamais super admin.
 */
export function changerSuperAdmin(comptes, identifiant, pleinsPouvoirs) {
  const compte = comptes.find((c) => c.identifiant === identifiant);
  if (!compte) throw new Error(`Compte inconnu : ${identifiant}.`);
  if (compte.role !== 'parent') throw new Error(`${identifiant} n’est pas un parent : les pleins pouvoirs sont réservés au parent.`);
  return comptes.map((c) => {
    if (c.identifiant !== identifiant) return c;
    if (pleinsPouvoirs) return { ...c, superAdmin: true };
    return (({ superAdmin: _partis, ...reste }) => reste)(c);
  });
}
