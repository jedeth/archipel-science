// outils/relecture.js — qui prend part à la boucle de relecture (30/12/2026).
//
// Rôle : Jérôme relit le parcours en jouant et dépose des commentaires ; Claude Code les lit en
// session et y répond. Une clé « relecteur » sur un compte de data/comptes.json ouvre cette
// boucle, et rien d'autre.
//
// POURQUOI UN FICHIER À PART, et pas une fonction de plus dans outils/familles.js : les familles
// répondent à « qui a le droit de voir qui ». La relecture répond à « qui prend part à la boucle
// de relecture ». Ce sont deux axes différents, et les mêler ferait qu'un jour l'un déciderait de
// l'autre par mégarde. Le droit n'ouvre AUCUNE vue sur un autre compte et ne donne AUCUN pouvoir
// de parent.
//
// Ce qu'il ouvre dépend de l'écran où l'on se trouve :
//   – sur un compte d'élève (« test ») : la zone de commentaire, dans le jeu ;
//   – sur un compte de parent (« jerome ») : la section des fils ouverts, dans sa page.
// La page du parent n'est servie qu'au rôle « parent », donc « test », élève, ne la verra jamais ;
// et sans le droit sur « jerome », cette section n'aurait aucun lecteur.
//
// LE DROIT NE SE DÉDUIT JAMAIS DU RÔLE. Un élève peut le porter, parce que la relecture se fait
// en jouant : seule la commande, nommant le compte, le pose.
//
// Le défaut est fermé, et il n'y a pas d'interrupteur à la « desFamillesSontDeclarees » : aucune
// version antérieure n'a jamais montré ce mode, donc il n'y a rien à ne pas casser.
//
// Pur, sans dépendance, comme outils/familles.js : le serveur et l'outil des comptes l'importent
// tous les deux, et les essais n'ont rien à préparer.

/**
 * Le compte prend-il part à la boucle de relecture ?
 * Reçoit : un compte (ou rien du tout, si l'appelant n'a rien trouvé).
 * Renvoie : vrai pour le seul `relecteur: true`. Ni la chaîne « oui », ni le nombre 1 : une
 *           valeur approchante dans un fichier édité à la main n'ouvre pas le mode.
 */
export function estRelecteur(compte) {
  return compte?.relecteur === true;
}

/**
 * Donne ou retire le droit de relecture.
 * Reçoit : la liste des comptes, un identifiant, vrai ou faux.
 * Renvoie : une NOUVELLE liste (la reçue ne bouge pas) ; lève si le compte est inconnu.
 *           Retirer ENLÈVE la clé plutôt que d'écrire `false` : une seule façon d'écrire « ce
 *           compte est ordinaire », comme changerSuperAdmin.
 * Aucune vérification de rôle, à la différence du super admin : un élève a le droit d'y
 * prétendre, et c'est même le cas courant.
 */
export function changerRelecteur(comptes, identifiant, oui) {
  if (!comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Compte inconnu : ${identifiant}.`);
  return comptes.map((c) => {
    if (c.identifiant !== identifiant) return c;
    if (oui) return { ...c, relecteur: true };
    return (({ relecteur: _parti, ...reste }) => reste)(c);
  });
}
