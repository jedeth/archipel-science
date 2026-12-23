// client/js/saisie.js — ce que les deux écrans de jeu partagent.
//
// Rôle : le mode calme (interface.js) et le défi (defi.js) affichent un
// item de la même façon : une consigne selon le mode et la nature, l'énoncé,
// un composant de saisie (trous, tuiles ou chasse), puis un retour (juste ou
// faux, avec la correction). Ce module le fait une fois pour les deux, sans
// rien juger ni enregistrer. À lire après trous.js, tuiles.js, chasse.js.

import { versHtml } from './moteur.js';
import { CONFIG } from './adaptatif.js';
import { rendreDeveloppement, rendreFactorisation, rendreSolutions, rendreCanonique, rendreIsolation, rendreCalcul, rendreAffine, rendreChoix } from './trous.js';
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
    isoler: 'Choisis la forme, puis remplis :',
    isoler_calcul: 'Choisis la forme, remplis, puis calcule :',
    calculer: 'Calcule :',
    affine: 'Pente et ordonnée à l’origine :',
    choisir: 'Choisis :',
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
    isoler: 'Isoler : laquelle est juste ?',
  },
};
/*
  UNE CASE VIDE N'EST JAMAIS UNE FAUTE (23/12/2026, PROCHAINE-TRANCHE.md partie D) : quand il reste une
  case vide (trous.js, caseVide), la réponse n'est pas jugée, et ce message s'affiche sous les cases. Le
  même partout ; il ne dit pas quelle case attend 1 (ce serait donner la réponse).
*/
export const MESSAGE_CASE_VIDE = "Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0.";

/*
  Le retour d'une réponse où il reste une case vide : pas un verdict (rien n'est compté, rien n'est
  rangé), un rappel ; le curseur va dans la première case vide.
  Reçoit : la réponse lue (caseVide(…)). Renvoie : { aCompleter: true, juste: false, message }.
*/
export function retourCaseVide(reponse) {
  reponse.focus?.();
  return { aCompleter: true, juste: false, message: MESSAGE_CASE_VIDE };
}

/*
  La remarque après une réponse JUSTE qui contient un 1 (ou un −1) devant une lettre (23/12/2026) :
  « 1 × g s'écrit simplement g. » Reçoit : la saisie (son uns(), s'il en a), le diagnostic.
  Renvoie : le diagnostic, la remarque ajoutée à celle qu'il avait peut-être.
*/
export function avecRemarqueDesUns(diagnostic, saisie) {
  if (!diagnostic.juste) return diagnostic;
  const vus = new Set();
  const phrases = [];
  for (const { lettre, valeur } of saisie?.uns?.() ?? []) {
    const cle = `${valeur}${lettre}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    phrases.push(valeur === 1 ? `1 × ${lettre} s’écrit simplement ${lettre}.` : `−1 × ${lettre} s’écrit simplement −${lettre}.`);
  }
  if (phrases.length === 0) return diagnostic;
  return { ...diagnostic, remarque: [diagnostic.remarque, ...phrases].filter(Boolean).join(' ') };
}

/** Le rappel quand on valide sans rien avoir saisi, par mode puis par nature. */
// Depuis le 23/12/2026, toutes les cases se remplissent (une case vide n'est plus lue comme 0) : les
// messages ne disent plus « au moins un trou » et rappellent le 1 et le 0.
const MESSAGES_VIDE = {
  trous: {
    developper: 'Remplis les trous. Devant une lettre seule, écris 1. S’il n’y a pas de terme, écris 0.',
    factoriser: 'Choisis la forme et remplis ses trous. Devant une lettre seule, écris 1.',
    reconnaitre: 'Choisis une forme et remplis-la, ou choisis « aucune ».',
    resoudre: 'Remplis les deux solutions.',
    canonique: 'Remplis les deux trous. S’il n’y a pas de terme, écris 0.',
    isoler: 'Choisis la forme et remplis ses trous. Devant une lettre seule, écris 1.',
    isoler_calcul: 'Choisis la forme, remplis ses trous et écris la valeur calculée.',
    calculer: 'Écris la valeur.',
    affine: 'Remplis la pente et l’ordonnée à l’origine (0 se tape).',
    choisir: 'Choisis une réponse.',
  },
  tuiles: 'Pose au moins une tuile.',
  chasse: 'Choisis une proposition.',
};

/**
 * La nature affichée : « reconnaitre » quand l'item offre « aucune »,
 * « isoler_calcul » quand une isolation demande aussi une valeur, sinon son sens.
 */
function natureAffichee(item) {
  if (item.formes?.includes('aucune')) return 'reconnaitre';
  if (item.sens === 'isoler' && item.valeurs && item.mode === 'trous') return 'isoler_calcul';
  return item.sens;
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
  if (item.sens === 'isoler') return rendreIsolation(conteneur, item, hasard, surValider);
  if (item.sens === 'calculer') return rendreCalcul(conteneur, item, surValider);
  if (item.sens === 'affine') return rendreAffine(conteneur, item, surValider);
  if (item.sens === 'choisir') return rendreChoix(conteneur, item, hasard);
  if (item.sens === 'resoudre') return rendreSolutions(conteneur, surValider);
  return rendreCanonique(conteneur, surValider);
}

/**
 * Affiche un verdict dans un bloc de retour.
 * Reçoit : { retour, message, correction } (les trois éléments) et le diagnostic.
 */
export function rendreRetour({ retour, message, correction }, diagnostic) {
  retour.hidden = false;
  // Une case vide (23/12/2026) : ni juste ni faux, un rappel « à compléter ».
  retour.className = `retour ${diagnostic.aCompleter ? 'a-completer' : diagnostic.juste ? 'juste' : 'faux'}`;
  // Juste, parfois avec une remarque (une écriture qu'on peut simplifier) : la
  // remarque vient des natures, en HTML (une racine dessinée).
  if (diagnostic.juste) message.innerHTML = diagnostic.remarque ? `Juste. ${diagnostic.remarque}` : 'Juste.';
  else message.textContent = diagnostic.message;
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
