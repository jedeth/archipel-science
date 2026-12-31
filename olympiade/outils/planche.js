// outils/planche.js — ce qui est apparu dans le jeu depuis le repère de Jérôme (30/12/2026).
//
// Rôle : une fonction pure. Elle reçoit l'index d'apparition — écrit à l'assemblage du jeu par
// jeu-physique/outils/visite/index-d-apparition.mjs — et le repère du parent, et elle rend la
// planche : « depuis ta dernière visite : 2 îles, 14 notions, 3 cartes, 9 figures ».
//
// MIEUX MUET QUE MENTEUR. C'est la règle de ce fichier, et elle revient trois fois. Si l'index
// est vide (un jeu reconstruit depuis une archive, sans dépôt git), ou si le repère nomme une
// version que l'index ne connaît pas, on ne compte RIEN et on le dit : « muette ». Compter
// depuis le début du monde annoncerait 1 852 nouveautés à quelqu'un qui n'a rien manqué.
//
// « MUETTE » ET « RIEN » NE SONT PAS LA MÊME CHOSE. Muette : je ne sais pas. Rien : je sais, et
// il n'y a rien de neuf. La page ne dit pas la même phrase dans les deux cas.
//
// LES ÉTAPES SE COMPTENT DANS LEUR ÎLE, JAMAIS À PART. Une étape neuve sur une île déjà connue
// ne fait pas une cinquième colonne : elle s'ajoute à la ligne de son île. C'est ce qui empêche
// la planche de redevenir l'inventaire que les non-buts interdisent.

/** Au-delà de ce nombre, on ne montre plus la liste entière mais un échantillon. */
export const AU_DELA_DE = 6;

/** La taille de cet échantillon. */
export const TAILLE_DE_L_ECHANTILLON = 3;

/** Les quatre sortes que la planche compte. Les étapes n'en sont pas une : voir l'en-tête. */
const SORTES = ['ile', 'notion', 'carte', 'figure'];

/**
 * Un tirage reproductible à partir d'une graine : le même repère donne le même échantillon.
 * POURQUOI FIGER L'ÉCHANTILLON : sans cela, la page montrerait trois noms différents à chaque
 * rechargement, et Jérôme ne pourrait pas revenir sur celui qu'il venait de lire.
 * (xorshift32 : court, sans dépendance, et largement assez pour choisir trois noms.)
 */
function tireur(graine) {
  let etat = 0;
  for (const lettre of String(graine)) etat = (Math.imul(etat, 31) + lettre.charCodeAt(0)) | 0;
  etat = etat === 0 ? 0x9e3779b9 : etat;
  return () => {
    etat ^= etat << 13; etat |= 0;
    etat ^= etat >>> 17;
    etat ^= etat << 5; etat |= 0;
    return (etat >>> 0) / 4294967296;
  };
}

/** Un échantillon de `combien` éléments, tiré avec cette graine, dans l'ordre d'origine. */
function echantillon(liste, combien, graine) {
  const suivant = tireur(graine);
  const rangs = liste.map((_, rang) => rang);
  // Mélange de Fisher-Yates, puis on reprend l'ordre d'origine : une liste lisible, pas en vrac.
  for (let i = rangs.length - 1; i > 0; i -= 1) {
    const j = Math.floor(suivant() * (i + 1));
    [rangs[i], rangs[j]] = [rangs[j], rangs[i]];
  }
  return rangs.slice(0, combien).sort((a, b) => a - b).map((rang) => liste[rang]);
}

/** La liste à montrer, et combien restent : tout en dessous du seuil, un échantillon au-delà. */
function aMontrer(noms, graine) {
  if (noms.length <= AU_DELA_DE) return { noms, autres: 0 };
  return { noms: echantillon(noms, TAILLE_DE_L_ECHANTILLON, graine), autres: noms.length - TAILLE_DE_L_ECHANTILLON };
}

/**
 * La planche.
 * Reçoit : index  : { versions, apparitions }, l'index d'apparition, ou n'importe quoi ;
 *          repere : { vuJusquAuCommit, nouveautesVues }.
 * Renvoie : { muette, rien, depuis, sortes } où
 *   muette : on ne sait pas situer le repère — la page ne dit rien plutôt que n'importe quoi ;
 *   raisonDuSilence : « sans-index », « repere-introuvable », ou null si elle parle. La page ne
 *            dit pas la même phrase selon la raison, et un jour on saura laquelle arrive ;
 *   rien   : on sait, et il n'y a aucune nouveauté ;
 *   depuis : la version d'où l'on compte ;
 *   sortes : par sorte, { nombre, noms, autres }. Pour « ile », chaque nom est
 *            { cle, neuve, etapesNeuves } : une île déjà connue qui gagne des étapes paraît
 *            aussi, avec « neuve: false ».
 * ELLE NE PORTE AUCUNE DONNÉE D'ENFANT : des clés publiques du jeu, et des nombres.
 */
export function laPlanche(index, repere) {
  const vide = (raisonDuSilence) => ({
    muette: true, rien: false, depuis: null, raisonDuSilence,
    sortes: Object.fromEntries(SORTES.map((s) => [s, { nombre: 0, noms: [], autres: 0 }])),
  });
  if (index === null || typeof index !== 'object') return vide('sans-index');
  const versions = Array.isArray(index.versions) ? index.versions : [];
  const apparitions = index.apparitions ?? {};
  const depuis = repere?.vuJusquAuCommit ?? null;
  const rang = versions.findIndex((v) => v.commit === depuis);
  // Repère introuvable dans l'ordre des versions : on ne sait pas ce qui est « après ».
  if (rang === -1) return vide('repere-introuvable');

  /** Le rang d'une version dans l'histoire, ou -1. Calculé une fois pour toutes. */
  const rangs = new Map(versions.map((v, n) => [v.commit, n]));
  /** Les clés d'une sorte nées APRÈS le repère, dans l'ordre de l'index. */
  const depuisLeRepere = (prefixe) => Object.entries(apparitions)
    .filter(([nom, commit]) => nom.startsWith(`${prefixe}:`) && (rangs.get(commit) ?? -1) > rang)
    .map(([nom]) => nom.slice(prefixe.length + 1));

  // Les îles : celles qui sont neuves, ET celles, déjà connues, qui ont gagné des étapes.
  const ilesNeuves = new Set(depuisLeRepere('ile'));
  const etapesParIle = new Map();
  for (const etape of depuisLeRepere('etape')) {
    const ile = etape.slice(0, etape.indexOf('/'));
    etapesParIle.set(ile, (etapesParIle.get(ile) ?? 0) + 1);
  }
  const iles = [...new Set([...ilesNeuves, ...etapesParIle.keys()])]
    .map((cle) => ({ cle, neuve: ilesNeuves.has(cle), etapesNeuves: etapesParIle.get(cle) ?? 0 }));

  const sortes = {};
  for (const sorte of SORTES) {
    const noms = sorte === 'ile' ? iles : depuisLeRepere(sorte);
    // La graine : le repère. Tant qu'il ne bouge pas, l'échantillon ne bouge pas.
    sortes[sorte] = { nombre: noms.length, ...aMontrer(noms, `${depuis}:${sorte}`) };
  }
  return { muette: false, raisonDuSilence: null, rien: SORTES.every((sorte) => sortes[sorte].nombre === 0), depuis, sortes };
}
