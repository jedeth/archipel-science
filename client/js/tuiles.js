// client/js/tuiles.js — le mode de saisie « tuiles ».
//
// Rôle : l'élève assemble la réponse en touchant des tuiles. Pour un
// développement, les tuiles sont des termes (x², 6x, −6x, 9…) ; pour une
// factorisation, des facteurs (3, x, (2x − 5), (x + 3)²). Parmi elles, des
// distracteurs tirés de la table d'erreurs et des opposés de signe.
//
// La partie pure (préparer le jeu, règles de pose, lire la réponse) est
// testée en Node ; le rendu DOM, en bas du fichier, se vérifie à l'écran.
// À lire après distracteurs.js.

import { polynome, ajouter, degre, versHtml, MONOMES } from './moteur.js';
import { assembler } from './erreurs.js';
import { candidatsFaux } from './distracteurs.js';

/**
 * La clé canonique d'une valeur de tuile, pour comparer et dédoublonner.
 * Reçoit : un polynôme à un monôme, ou un facteur { base, exposant }.
 * Renvoie : une chaîne. Deux tuiles de même clé sont la même tuile.
 */
export function cleTuile(valeur) {
  if ('exposant' in valeur) {
    const base = Number.isInteger(valeur.base) ? `n${valeur.base}` : JSON.stringify(polynome(valeur.base));
    return `${valeur.exposant}:${base}`;
  }
  const [monome, coefficient] = Object.entries(polynome(valeur))[0];
  return `${monome}:${coefficient}`;
}

/** Fabrique une tuile ; le HTML d'un facteur passe par une forme à un seul facteur. */
function tuile(valeur, juste) {
  const facteur = 'exposant' in valeur;
  return {
    id: cleTuile(valeur),
    cle: cleTuile(valeur),
    html: versHtml(facteur ? [valeur] : valeur),
    juste,
    valeur,
    monome: facteur ? undefined : Object.keys(polynome(valeur))[0],
  };
}

/** Les termes d'un polynôme, chacun comme un polynôme à un monôme. */
function termes(p) {
  return MONOMES.filter((m) => m in p).map((m) => polynome({ [m]: p[m] }));
}

/**
 * Les « opposés » d'un facteur juste, dans l'ordre : le second terme (tout
 * sauf x) opposé, puis le premier terme (x) opposé. Pour un entier k :
 * k − 1 (ou k + 1 si k vaut 2, pour ne pas fabriquer un facteur 1).
 * Reçoit : un facteur. Renvoie : une liste de facteurs, vide pour « x » seul
 * (il n'a ni second terme, ni opposé utile : −x(−ax − b) serait juste).
 */
function opposes(f) {
  if (Number.isInteger(f.base)) return [{ base: f.base >= 3 ? f.base - 1 : f.base + 1, exposant: f.exposant }];
  const monomes = Object.keys(f.base);
  if (monomes.length < 2) return [];
  const second = { ...f.base };
  for (const m of monomes) if (m !== 'x') second[m] = -second[m];
  const premier = { ...f.base, x: -f.base.x };
  return [{ base: polynome(second), exposant: f.exposant }, { base: polynome(premier), exposant: f.exposant }];
}

/** Mélange une liste en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/**
 * Prépare le jeu de tuiles d'un item.
 * Reçoit : l'item, le générateur, et en option le plafond de distracteurs.
 * Renvoie : { tuiles }, mélangées. Les justes couvrent exactement la réponse
 * attendue ; les distracteurs viennent des candidats faux (table d'erreurs
 * et formes voisines) puis des opposés de signe, sans doublon.
 */
export function preparerTuiles(item, hasard, { maxDistracteurs = 4 } = {}) {
  const developpement = item.sens === 'developper';
  const valeursJustes = developpement ? termes(item.attendu) : item.attendu.facteurs;
  const justes = valeursJustes.map((v) => tuile(v, true));
  const cles = new Set(justes.map((t) => t.cle));

  // Les candidats, dans l'ordre de priorité : table et voisines, puis opposés.
  const candidats = [];
  for (const r of candidatsFaux(item)) {
    if (developpement) candidats.push(...termes(r));
    else candidats.push(...assembler(item, r));
  }
  // Les opposés : en développement l'opposé de chaque terme ; en
  // factorisation d'abord les seconds termes opposés de tous les facteurs,
  // puis les premiers termes, pour que le signe « classique » passe avant.
  if (developpement) {
    for (const v of valeursJustes) candidats.push(polynome({ [Object.keys(v)[0]]: -Object.values(v)[0] }));
  } else {
    const parFacteur = valeursJustes.map(opposes);
    for (let rang = 0; rang < 2; rang++) for (const liste of parFacteur) if (liste[rang]) candidats.push(liste[rang]);
  }

  const distracteurs = [];
  for (const v of candidats) {
    if (distracteurs.length >= maxDistracteurs) break;
    const cle = cleTuile(v);
    if (cles.has(cle)) continue;
    cles.add(cle);
    distracteurs.push(tuile(v, false));
  }
  return { tuiles: melanger([...justes, ...distracteurs], hasard) };
}

/** Le degré d'un facteur posé : celui de sa base, fois son exposant. */
function degreFacteur(f) {
  return Number.isInteger(f.base) ? 0 : degre(f.base) * f.exposant;
}

/**
 * Peut-on poser cette tuile ? En factorisation, seulement si le degré total
 * reste au plus 2 : le moteur refuse au-delà, et une tuile grisée vaut mieux
 * qu'une exception. En développement, toujours (le rendu échange par monôme).
 */
export function peutPoser(posees, tuile, sens) {
  if (sens === 'developper') return true;
  const total = posees.reduce((s, t) => s + degreFacteur(t.valeur), 0) + degreFacteur(tuile.valeur);
  return total <= 2;
}

/**
 * La réponse formée par les tuiles posées.
 * Reçoit : les tuiles posées et le sens. Renvoie : un polynôme (somme), un
 * tableau de facteurs, ou null si rien n'est posé.
 */
export function reponseDesTuiles(posees, sens) {
  if (posees.length === 0) return null;
  if (sens === 'developper') return posees.reduce((somme, t) => ajouter(somme, t.valeur), polynome());
  return posees.map((t) => t.valeur);
}
