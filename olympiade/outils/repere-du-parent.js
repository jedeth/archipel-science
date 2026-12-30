// outils/repere-du-parent.js — où Jérôme en est de ses propres nouveautés (30/12/2026).
//
// Rôle : le repère, et rien d'autre. Fonctions PURES ; les routes du serveur font la lecture et
// l'écriture du fichier data/parents/<identifiant>.json.
//
// CE QU'IL GARDE, ET POURQUOI DEUX CHAMPS DE NATURES DIFFÉRENTES (décision 9 de la conception) :
//
//   vuJusquAuCommit  la version du jeu où il a regardé la planche pour la dernière fois. Elle
//                    sert au COMPTAGE de ce qui est apparu depuis : des îles, des notions, des
//                    cartes, des figures. Un commit se compare par un index d'apparition, pas
//                    par une date (un sha n'a pas d'ordre).
//
//   nouveautesVues   des CLÉS de nouveautés, jamais des dates. C'est la correction du 28/12 : une
//                    branche poussée le 27 et fusionnée le 2 janvier, alors qu'une mise en ligne a
//                    eu lieu le 28, naîtrait « déjà vue » si l'on comparait des dates — et ne
//                    s'afficherait JAMAIS. Or personne ne repassera derrière.
//
// UNE SEULE ROUTE L'AVANCE : celle du bouton « vu ». C'est la règle du 25/12/2026, « le serveur
// est maître des réglages du parent », née d'un vrai dégât : une copie plus ancienne de la page
// effaçait la lecture à voix haute et le chapitre du moment. Un repère que le dépôt d'une
// progression ferait avancer ferait disparaître l'avis sans que personne n'ait rien vu.

/** Les deux seuls champs d'un repère. Un fichier qui en porte d'autres est tenu pour abîmé. */
const CHAMPS = ['vuJusquAuCommit', 'nouveautesVues'];

/**
 * Le repère d'un parent qui n'en a pas encore.
 * Reçoit : la version du jeu servi (son commit court), ou null si le jeu n'est pas assemblé.
 * Renvoie : { vuJusquAuCommit, nouveautesVues: [] }.
 * DÉCISION 13 : on le pose à LA VERSION SERVIE, et non à rien. Autrement la première planche
 * annoncerait 835 notions et toutes les îles — une liste interminable, ce qu'un non-but interdit.
 */
export function repereParDefaut(version) {
  return { vuJusquAuCommit: typeof version === 'string' && version !== '' ? version : null, nouveautesVues: [] };
}

/** Est-ce un repère bien formé ? Deux champs, pas un de plus, et des clés qui sont des chaînes. */
export function aLaFormeDUnRepere(valeur) {
  if (valeur === null || typeof valeur !== 'object' || Array.isArray(valeur)) return false;
  const champs = Object.keys(valeur);
  if (champs.length !== CHAMPS.length || champs.some((champ) => !CHAMPS.includes(champ))) return false;
  if (valeur.vuJusquAuCommit !== null && typeof valeur.vuJusquAuCommit !== 'string') return false;
  return Array.isArray(valeur.nouveautesVues)
    && valeur.nouveautesVues.every((cle) => typeof cle === 'string');
}

/**
 * Relit le fichier du repère.
 * Reçoit : son texte (ou une chaîne vide s'il n'existe pas), et la version du jeu servi.
 * Renvoie : le repère, ou celui par défaut si le texte est illisible ou mal formé.
 * JAMAIS D'ERREUR : un repère abîmé ne vaut pas de casser la page du parent. Au pire, l'avis se
 * tait une fois, et le prochain « vu » réécrit un fichier sain.
 */
export function repereLisible(texte, version) {
  try {
    const lu = JSON.parse(texte);
    return aLaFormeDUnRepere(lu) ? lu : repereParDefaut(version);
  } catch {
    return repereParDefaut(version);
  }
}

/**
 * Marque des nouveautés vues.
 * Reçoit : le repère, et les clés à marquer (ce que le navigateur a envoyé : n'importe quoi).
 * Renvoie : un NOUVEAU repère. Les clés s'ajoutent, aucune ne se retire, aucune ne se répète ;
 *           tout ce qui n'est pas une clé est ignoré plutôt que refusé — une nouveauté qu'on ne
 *           sait pas nommer n'a pas à faire échouer le marquage des autres.
 * LA VERSION N'EST PAS TOUCHÉE ICI : les deux gestes sont séparés, pour qu'un « vu » sur trois
 * nouveautés n'efface pas d'un coup le comptage des îles et des notions apparues.
 */
export function marquerVues(repere, cles) {
  const neuves = Array.isArray(cles) ? cles.filter((cle) => typeof cle === 'string' && cle !== '') : [];
  return { ...repere, nouveautesVues: [...new Set([...repere.nouveautesVues, ...neuves])] };
}

/**
 * Avance le repère à la version du jeu servi.
 * Reçoit : le repère, et cette version (ou n'importe quoi).
 * Renvoie : un NOUVEAU repère. Sans vraie version, on LAISSE le repère où il est : le ramener à
 *           null ferait recompter depuis le début du monde à la prochaine ouverture.
 */
export function avancerLaVersion(repere, version) {
  if (typeof version !== 'string' || version === '') return { ...repere };
  return { ...repere, vuJusquAuCommit: version };
}
