// client/js/saisie.js — ce que les deux écrans de jeu partagent.
//
// Rôle : le mode calme (interface.js) et le défi (defi.js) affichent un
// item de la même façon : une consigne selon le mode et la nature, l'énoncé,
// un composant de saisie (trous, tuiles ou chasse), puis un retour (juste ou
// faux, avec la correction). Ce module le fait une fois pour les deux, sans
// rien juger ni enregistrer. À lire après trous.js, tuiles.js, chasse.js.

import { versHtml } from './moteur.js';
import { CONFIG } from './adaptatif.js';
import { rendreDeveloppement, rendreFactorisation, rendreSolutions, rendreCanonique } from './trous.js';
import { preparerTuiles, rendreTuiles } from './tuiles.js';
import { preparerChasse, rendreChasse } from './chasse.js';

/** La consigne par mode puis par nature (la nature affichée : voir natureAffichee). */
const CONSIGNES = {
  trous: {
    developper: 'Développe et réduis :',
    factoriser: 'Factorise :',
    reconnaitre: 'Quelle identité ? Factorise, ou choisis « aucune » :',
    resoudre: 'Résous :',
    canonique: 'Écris sous forme canonique :',
  },
  tuiles: {
    developper: 'Développe et réduis, avec les tuiles :',
    factoriser: 'Factorise, avec les tuiles :',
  },
  chasse: {
    developper: 'Développer : laquelle est juste ?',
    factoriser: 'Factoriser : laquelle est juste ?',
    reconnaitre: 'Quelle identité ? Laquelle est juste ?',
    resoudre: 'Résoudre : laquelle est juste ?',
    canonique: 'Forme canonique : laquelle est juste ?',
  },
};
/** Le rappel quand on valide sans rien avoir saisi, par mode puis par nature. */
const MESSAGES_VIDE = {
  trous: {
    developper: 'Remplis au moins un trou.',
    factoriser: 'Choisis la forme et remplis au moins un trou.',
    reconnaitre: 'Choisis une forme et remplis-la, ou choisis « aucune ».',
    resoudre: 'Remplis les deux solutions.',
    canonique: 'Remplis au moins le premier trou.',
  },
  tuiles: 'Pose au moins une tuile.',
  chasse: 'Choisis une proposition.',
};

/** La nature affichée : « reconnaitre » quand l'item offre « aucune », sinon son sens. */
function natureAffichee(item) {
  return item.formes?.includes('aucune') ? 'reconnaitre' : item.sens;
}

/** La consigne d'un item (par son mode et sa nature). Reçoit : l'item. Renvoie : du texte. */
export function consignePour(item) {
  return CONSIGNES[item.mode][natureAffichee(item)];
}

/** Le rappel « rien saisi » d'un item. Reçoit : l'item. Renvoie : du texte. */
export function messageVidePour(item) {
  const vide = MESSAGES_VIDE[item.mode];
  return typeof vide === 'string' ? vide : vide[natureAffichee(item)];
}

/** Le HTML de l'énoncé : celui du gabarit s'il en fournit un (niveau 6), sinon le moteur. */
export function enonceHtml(item) {
  return item.enonceHtml ?? versHtml(item.enonce);
}

/**
 * Rend le composant de saisie d'un item selon son mode puis sa nature.
 * Reçoit : le conteneur, l'item, le générateur, la fonction de validation.
 * Renvoie : { lire, focus, apresVerdict? } (le contrat commun des composants).
 */
export function rendreSaisie(conteneur, item, hasard, surValider) {
  if (item.mode === 'tuiles') {
    const { tuiles } = preparerTuiles(item, hasard, { maxDistracteurs: CONFIG.TUILES_DISTRACTEURS_MAX });
    return rendreTuiles(conteneur, tuiles, item, surValider);
  }
  if (item.mode === 'chasse') return rendreChasse(conteneur, preparerChasse(item, hasard).propositions);
  if (item.sens === 'developper') return rendreDeveloppement(conteneur, item.structure, surValider);
  if (item.sens === 'factoriser') return rendreFactorisation(conteneur, item, surValider);
  if (item.sens === 'resoudre') return rendreSolutions(conteneur, surValider);
  return rendreCanonique(conteneur, surValider);
}

/**
 * Affiche un verdict dans un bloc de retour.
 * Reçoit : { retour, message, correction } (les trois éléments) et le diagnostic.
 */
export function rendreRetour({ retour, message, correction }, diagnostic) {
  retour.hidden = false;
  retour.className = `retour ${diagnostic.juste ? 'juste' : 'faux'}`;
  message.textContent = diagnostic.juste ? 'Juste.' : diagnostic.message;
  correction.innerHTML = '';
  for (const ligne of diagnostic.correction ?? []) {
    const li = document.createElement('li');
    li.innerHTML = ligne; // les corrections viennent des gabarits, en HTML (exposants)
    correction.append(li);
  }
}

/** Désactive tout ce qui se touche dans une saisie : l'exercice est figé. */
export function figerSaisie(conteneur) {
  for (const champ of conteneur.querySelectorAll('input, button')) champ.disabled = true;
}
