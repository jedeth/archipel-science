// client/js/graphe.js — le graphe des gestes : lire le registre, le relier aux gabarits.
//
// Rôle : c'est la SEULE porte vers client/donnees/gestes.js. Les autres
// modules ne lisent pas le registre : ils demandent ici quels gestes un
// modèle réclame, quels modèles un geste sert, quels sont ses prérequis, et
// quels gabarits l'entraînent. Il réunit aussi les gabarits de toutes les
// familles (l'algèbre aujourd'hui, la physique à l'étape 2) sous un seul
// `gabaritParId`, pour que l'historique, le suivi et les devoirs retrouvent
// n'importe quel gabarit sans savoir d'où il vient.
//
// Premier fichier du chemin de lecture de l'extension « chute libre » : à lire
// après gabarits.js. Le registre lui-même est une donnée (client/donnees/).

import { GESTES } from '../donnees/gestes.js';
import { GABARITS, LIBELLES_COMPETENCES, LIBELLES_ERREURS, construireItem } from './gabarits.js';
import { GABARITS_PHYSIQUE, construireItemPhysique } from './gabarits-physique.js';
import { GABARITS_GEOMETRIE, construireItemGeometrie } from './gabarits-geometrie.js';

export { GESTES };

/** Les familles de gestes (la géométrie depuis la tranche 12). `famille` décide des vérifications : une faute de frappe est signalée. */
export const FAMILLES = ['algebre', 'physique', 'geometrie'];

/** Les gabarits de chaque famille qui n'est pas l'algèbre (même moule : nu, habillé, table d'erreurs). */
const GABARITS_PAR_FAMILLE = { physique: GABARITS_PHYSIQUE, geometrie: GABARITS_GEOMETRIE };

/** Les codes des gestes, dans l'ordre du registre (l'ordre d'affichage). */
export const CODES_GESTES = Object.keys(GESTES);

/**
 * Tous les gabarits, toutes familles réunies : l'algèbre (gabarits.js) et,
 * depuis la tranche 8, la physique (gabarits-physique.js). C'est le seul
 * endroit qui connaisse les deux listes.
 */
export const TOUS_GABARITS = [...GABARITS, ...GABARITS_PHYSIQUE, ...GABARITS_GEOMETRIE];

/**
 * Fabrique un item depuis n'importe quelle famille : un item d'algèbre par
 * construireItem, un item de physique par construireItemPhysique. C'est ce
 * qui rend l'historique rejouable sans savoir d'où vient un gabarit.
 * Reçoit : l'identifiant du gabarit et ses coefficients. Renvoie : l'item ;
 * lève si l'identifiant est inconnu des deux familles.
 */
export function construireItemDe(id, coefficients) {
  if (GABARITS_PHYSIQUE.some((g) => g.id === id)) return construireItemPhysique(id, coefficients);
  if (GABARITS_GEOMETRIE.some((g) => g.id === id)) return construireItemGeometrie(id, coefficients);
  return construireItem(id, coefficients);
}

/**
 * Un geste par son code.
 * Reçoit : un code, et le registre (par défaut GESTES ; les tests en passent un autre).
 * Renvoie : l'entrée du registre. Lève si le code est inconnu : c'est une
 * faute de programme, pas une donnée d'élève, et on veut la voir tout de suite.
 */
export function gesteParCode(code, registre = GESTES) {
  const geste = registre[code];
  if (!geste) throw new Error(`Geste inconnu : ${code}`);
  return geste;
}

/**
 * Les gestes qu'un modèle physique réclame.
 * Reçoit : l'identifiant du modèle ('chute_libre'). Renvoie : les codes, dans
 * l'ordre du registre ; vide si aucun geste ne cite ce modèle.
 */
export function gestesDuModele(idModele, registre = GESTES) {
  return Object.keys(registre).filter((code) => (registre[code].modeles ?? []).includes(idModele));
}

/**
 * Les modèles où un geste sert.
 * Reçoit : un code. Renvoie : la liste `modeles` (une copie).
 */
export function modelesDuGeste(code, registre = GESTES) {
  return [...(gesteParCode(code, registre).modeles ?? [])];
}

/**
 * Les prérequis TRANSITIFS d'un geste : ses prérequis, ceux de ses prérequis,
 * et ainsi de suite, sans doublon et sans le geste lui-même.
 * Reçoit : un code. Renvoie : une liste de codes, dans l'ordre de découverte
 * (les prérequis directs d'abord).
 * Un ensemble « déjà vus » arrête le parcours : un cycle dans le registre ne
 * fait pas tourner cette fonction sans fin (verifierRegistre le signale).
 */
export function prerequisDe(code, registre = GESTES) {
  const vus = new Set([code]);
  const resultat = [];
  const file = [...(gesteParCode(code, registre).prerequis ?? [])];
  while (file.length > 0) {
    const suivant = file.shift();
    if (vus.has(suivant)) continue;
    vus.add(suivant);
    resultat.push(suivant);
    // Un prérequis inconnu n'a pas de prérequis : on ne lève pas ici, c'est
    // verifierRegistre qui dit que le registre est faux.
    file.push(...(registre[suivant]?.prerequis ?? []));
  }
  return resultat;
}

/**
 * Un gabarit par son identifiant, dans toutes les familles.
 * Reçoit : l'identifiant. Renvoie : le gabarit. Lève s'il est inconnu.
 */
export function gabaritParId(id) {
  // On cherche dans les listes vivantes, pas dans la copie TOUS_GABARITS :
  // les tests ajoutent des gabarits factices à GABARITS après l'import.
  const g = GABARITS.find((x) => x.id === id) ?? TOUS_GABARITS.find((x) => x.id === id);
  if (!g) throw new Error(`Gabarit inconnu : ${id}`);
  return g;
}

/**
 * Les gabarits qui entraînent un geste.
 * Reçoit : un code. Renvoie : { nus, habilles }, les objets gabarits (pas les ids).
 */
export function gabaritsDuGeste(code, registre = GESTES) {
  const geste = gesteParCode(code, registre);
  return {
    nus: (geste.gabarits_nus ?? []).map(gabaritParId),
    habilles: (geste.gabarits_habilles ?? []).map(gabaritParId),
  };
}

/**
 * Les gestes (compétences) qu'un gabarit entraîne, par son identifiant.
 * Reçoit : l'identifiant. Renvoie : les codes, ou [] s'il est inconnu (une
 * ligne d'historique d'une version plus ancienne ne doit pas faire planter
 * le suivi : on ne devine pas, on ignore).
 */
export function competencesDuGabarit(id) {
  return (GABARITS.find((g) => g.id === id) ?? TOUS_GABARITS.find((g) => g.id === id))?.competences ?? [];
}

/**
 * Vérifie la cohérence d'un registre et nomme chaque incohérence.
 * Reçoit : un registre (par défaut GESTES). Renvoie : une liste de messages,
 * vide si tout va bien.
 *
 * Appelée par les tests, jamais à l'exécution : un registre faux doit faire
 * échouer `npm test`, pas planter l'élève. Les vérifications :
 *   · le libellé d'un geste d'algèbre est celui de LIBELLES_COMPETENCES ;
 *   · ses gabarits nus sont EXACTEMENT les gabarits qui citent son code ;
 *   · pour un geste de physique, ses gabarits nus et habillés sont exactement
 *     les gabarits de physique qui le citent, triés par leur forme ;
 *   · ses codes d'erreur sont ceux de LIBELLES_ERREURS, avec le même libellé ;
 *   · tout gabarit cité existe ; tout prérequis existe ; aucun cycle ;
 *   · toute compétence citée par un gabarit du registre est un geste du registre.
 */
export function verifierRegistre(registre = GESTES) {
  const messages = [];
  const codes = Object.keys(registre);
  const ids = new Set(TOUS_GABARITS.map((g) => g.id));

  for (const code of codes) {
    const geste = registre[code];
    for (const champ of ['nom', 'famille', 'prerequis', 'modeles', 'gabarits_nus', 'gabarits_habilles', 'erreurs']) {
      if (geste[champ] === undefined) messages.push(`${code} : le champ ${champ} manque`);
    }
    if (!FAMILLES.includes(geste.famille)) messages.push(`${code} : famille inconnue « ${geste.famille} »`);
    for (const p of geste.prerequis ?? []) {
      if (!registre[p]) messages.push(`${code} : prérequis inconnu ${p}`);
    }
    // Un cycle : en suivant les prérequis, on retombe sur le geste lui-même
    // (prerequisDe l'exclut silencieusement ; ici on le cherche exprès).
    if (contientCycle(code, registre)) messages.push(`${code} : cycle de prérequis`);
    for (const id of [...(geste.gabarits_nus ?? []), ...(geste.gabarits_habilles ?? [])]) {
      if (!ids.has(id)) messages.push(`${code} : gabarit inconnu ${id}`);
    }
    if (geste.famille === 'algebre') {
      if (geste.nom !== LIBELLES_COMPETENCES[code]) messages.push(`${code} : libellé « ${geste.nom} » ≠ LIBELLES_COMPETENCES`);
      const citent = GABARITS.filter((g) => g.competences.includes(code)).map((g) => g.id);
      if (JSON.stringify(citent) !== JSON.stringify(geste.gabarits_nus ?? [])) {
        messages.push(`${code} : gabarits_nus ${JSON.stringify(geste.gabarits_nus)} ≠ gabarits qui le citent ${JSON.stringify(citent)}`);
      }
      for (const [erreur, libelle] of Object.entries(geste.erreurs ?? {})) {
        if (LIBELLES_ERREURS[erreur] !== libelle) messages.push(`${code} : erreur ${erreur} absente de LIBELLES_ERREURS ou libellé différent`);
      }
    }
    if (GABARITS_PAR_FAMILLE[geste.famille]) {
      // Ses gabarits nus et habillés sont EXACTEMENT les gabarits de physique
      // qui citent son code, triés par `habille` (la donnée est écrite, pas
      // dérivée, pour qu'un oubli se voie).
      const citent = (habille) => GABARITS_PAR_FAMILLE[geste.famille].filter((g) => g.competences.includes(code) && g.habille === habille).map((g) => g.id);
      if (JSON.stringify(citent(false)) !== JSON.stringify(geste.gabarits_nus ?? [])) {
        messages.push(`${code} : gabarits_nus ${JSON.stringify(geste.gabarits_nus)} ≠ gabarits nus qui le citent ${JSON.stringify(citent(false))}`);
      }
      if (JSON.stringify(citent(true)) !== JSON.stringify(geste.gabarits_habilles ?? [])) {
        messages.push(`${code} : gabarits_habilles ${JSON.stringify(geste.gabarits_habilles)} ≠ gabarits habillés qui le citent ${JSON.stringify(citent(true))}`);
      }
    }
  }
  // Tout gabarit de toutes les familles n'entraîne que des gestes du registre :
  // sinon une fenêtre glissante existerait sans geste pour la lire. Cela
  // attrape aussi un gabarit neuf que personne ne cite encore.
  for (const g of TOUS_GABARITS) {
    for (const c of g.competences) {
      if (!registre[c]) messages.push(`${g.id} entraîne ${c}, qui n’est pas un geste du registre`);
    }
  }
  return messages;
}

/**
 * Vrai si, en suivant les prérequis depuis `code`, on retombe sur `code`.
 * Reçoit : un code et le registre. Renvoie : un booléen. Parcours borné par
 * un ensemble « vus » : termine toujours.
 */
function contientCycle(code, registre) {
  const vus = new Set();
  const file = [...(registre[code]?.prerequis ?? [])];
  while (file.length > 0) {
    const suivant = file.shift();
    if (suivant === code) return true;
    if (vus.has(suivant)) continue;
    vus.add(suivant);
    file.push(...(registre[suivant]?.prerequis ?? []));
  }
  return false;
}
