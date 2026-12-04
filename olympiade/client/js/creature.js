// client/js/creature.js — le dragon : ses stades, et son dessin.
//
// Rôle : la récompense calme du jeu. Un dragon en SVG qui évolue par stades
// selon la part des compétences maîtrisées, nommé par l'élève, et qui
// n'évolue JAMAIS en arrière (brief §8). La partie pure (compter, calculer
// le stade, le mettre à jour, dire ce qu'il manque, dessiner en chaîne) est
// testée en Node ; une seule fonction touche le DOM.
//
// Pourquoi des parts du catalogue plutôt que des nombres fixes : le catalogue
// de gestes grandit (7 à la tranche 3, 11 avec les niveaux 5, 6 et bonus, 16
// avec la chute libre). Le stade mémorisé dans la progression ne redescend
// pas quand la part baisse. À lire après adaptatif.js et graphe.js.

import { CONFIG, etatCompetence } from './adaptatif.js';
import { CODES_GESTES } from './graphe.js';

/** Les noms des six stades, pour l'écran et le texte alternatif. */
export const NOMS_STADES = ['œuf', 'éclosion', 'petit dragon', 'jeune dragon', 'grand dragon', 'dragon accompli'];

/**
 * Le nombre de gestes du catalogue aujourd'hui : les onze compétences
 * d'algèbre et, depuis la tranche 7, les cinq gestes de la chute libre. Le
 * dragon les compte tous : un stade s'éloigne pour qui ne fait que de
 * l'algèbre, et le stade déjà atteint ne redescend pas (mettreAJourStade).
 */
export const TOTAL_CATALOGUE = CODES_GESTES.length;

/** Le nom par défaut, tant que l'élève n'en a pas donné. */
export const NOM_PAR_DEFAUT = 'ton dragon';

/**
 * Le champ creature de la progression, remis d'aplomb : créé s'il manque
 * (progressions des tranches 1 et 2), et chaque partie vérifiée s'il est
 * partiel ou retouché à la main. Un stade qui n'est pas un entier de 0 à 5
 * redevient 0 (ou 5 au-delà) ; un nom qui n'est pas une chaîne redevient
 * null. Sans cela, un stade `undefined` figerait le dragon pour toujours.
 * Reçoit : la progression (mutée). Renvoie : { nom, stade } sain.
 */
function creatureDe(progression) {
  const brut = (progression.creature && typeof progression.creature === 'object') ? progression.creature : {};
  const stadeMax = NOMS_STADES.length - 1;
  const stade = Number.isInteger(brut.stade) ? Math.max(0, Math.min(stadeMax, brut.stade)) : 0;
  const nom = typeof brut.nom === 'string' ? brut.nom : null;
  progression.creature = { nom, stade };
  return progression.creature;
}

/**
 * Compte les compétences du catalogue que l'élève maîtrise.
 * Reçoit : la progression. Renvoie : un entier.
 */
export function nombreMaitrisees(progression) {
  return CODES_GESTES.filter((code) => etatCompetence(progression, code).maitrisee).length;
}

/** Le nombre de compétences qu'exige le stade i, pour un catalogue de `total`. */
function seuilEnCompetences(i, total) {
  const part = CONFIG.STADES_CREATURE[i];
  return part >= 1 ? total : Math.ceil(total * part);
}

/**
 * Le stade qu'un nombre de compétences maîtrisées vaut.
 * Reçoit : nb (maîtrisées) et total (taille du catalogue).
 * Renvoie : le plus grand stade dont le seuil est atteint ; 0 si total vaut 0.
 */
export function stadeCalcule(nb, total) {
  if (total <= 0) return 0;
  let stade = 0;
  for (let i = 1; i < CONFIG.STADES_CREATURE.length; i++) {
    if (nb >= seuilEnCompetences(i, total)) stade = i;
  }
  return stade;
}

/**
 * Met à jour le stade mémorisé : le plus grand du calculé et du mémorisé.
 * Reçoit : la progression (mutée) et le total du catalogue.
 * Renvoie : { stade, evolue } — evolue vaut vrai si le stade vient de monter.
 */
export function mettreAJourStade(progression, total = TOTAL_CATALOGUE) {
  const creature = creatureDe(progression);
  const calcule = stadeCalcule(nombreMaitrisees(progression), total);
  const evolue = calcule > creature.stade;
  if (evolue) creature.stade = calcule;
  return { stade: creature.stade, evolue };
}

/**
 * Combien de compétences manquent pour le stade suivant le stade mémorisé.
 * Reçoit : la progression et le total. Renvoie : un entier ≥ 1, ou null au
 * dernier stade. Jamais 0 : si le seuil est déjà atteint, le stade monte
 * à la prochaine mise à jour, et d'ici là on dit « 1 ».
 */
export function prochainSeuil(progression, total = TOTAL_CATALOGUE) {
  const { stade } = creatureDe(progression);
  if (stade >= CONFIG.STADES_CREATURE.length - 1) return null;
  return Math.max(1, seuilEnCompetences(stade + 1, total) - nombreMaitrisees(progression));
}

// ── Le dessin ────────────────────────────────────────────────────────────────
// Tout est dessiné dans un carré de 120 : des ellipses, des cercles, des
// chemins courts. Les couleurs ne sont PAS dans le SVG : chaque forme porte
// une classe (corps, sombre, clair, feu…) et style.css lui donne sa couleur
// selon le thème. Le dragon grandit avec le stade et se dresse à partir du
// stade 4.
//
// Lire un chemin SVG (attribut d) : « M x y » pose le crayon, « L x y » trace
// une ligne droite, « Q cx cy x y » une courbe qui s'arrondit vers le point
// (cx, cy), « Z » referme la forme. Les y vont vers le BAS : y = 20 est en
// haut de la case, y = 100 près du bas.

/**
 * Nettoie un nom : espaces retirés, 24 caractères au plus, le défaut si vide.
 * Reçoit : une chaîne ou null. Renvoie : une chaîne non vide.
 */
export function nomPropre(nom) {
  const propre = String(nom ?? '').trim().slice(0, 24);
  return propre || NOM_PAR_DEFAUT;
}

/** Échappe ce qui irait dans un attribut HTML. */
function echapper(texte) {
  return texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** Les deux yeux, avec leur reflet, centrés en (x, y), écartés de e. */
function yeux(x, y, e, r = 3.5) {
  const oeil = (cx) => `<circle class="oeil" cx="${cx}" cy="${y}" r="${r}"/><circle class="reflet" cx="${cx + 1}" cy="${y - 1}" r="${r / 3}"/>`;
  return oeil(x - e) + oeil(x + e);
}

/** Stade 0 : l'œuf tacheté. */
function oeuf() {
  return `<ellipse class="clair coquille" cx="60" cy="68" rx="24" ry="30"/>`
    + `<circle class="corps tache" cx="52" cy="58" r="4"/><circle class="corps tache" cx="68" cy="76" r="5"/><circle class="corps tache" cx="64" cy="52" r="2.5"/>`;
}

/** Stade 1 : la coquille fendue, la tête qui dépasse. */
function eclosion() {
  return `<path class="clair coquille" d="M36 72 Q36 40 60 38 Q84 40 84 72 Z"/>`
    + `<path class="clair coquille" d="M36 72 L44 62 L50 72 L58 60 L66 72 L74 62 L84 72 Z"/>`
    + `<circle class="corps" cx="60" cy="56" r="13"/>${yeux(60, 55, 5)}`
    + `<path class="sombre" d="M52 44 L56 38 L58 45 Z M68 44 L64 38 L62 45 Z"/>`;
}

/**
 * Stades 2 à 5 : le dragon, assis (2, 3) puis dressé (4, 5), de plus en
 * plus grand, avec les attributs du stade : ailes dès 3, cornes et piques
 * dès 4, flamme, couronne et lueur à 5.
 */
function dragon(stade) {
  // Le dragon grandit avec le stade : 70 % de la case au stade 2, 100 % au
  // stade 5. L'échelle s'applique autour du point (60, 72), au milieu du
  // corps, grâce à l'astuce « translate, scale, translate inverse » : on
  // ramène ce point à l'origine, on agrandit, on le remet en place.
  const echelle = 0.7 + 0.1 * (stade - 2);
  // Assis aux stades 2 et 3 (corps large et bas), dressé ensuite (corps
  // haut et étroit, tête plus haute). `tete` est la hauteur du centre de
  // la tête ; les cornes, la couronne et la flamme s'y accrochent.
  const dresse = stade >= 4;
  const corps = dresse
    ? `<ellipse class="corps" cx="60" cy="74" rx="20" ry="24"/><ellipse class="clair" cx="60" cy="80" rx="12" ry="15"/>`
    : `<ellipse class="corps" cx="60" cy="76" rx="22" ry="18"/><ellipse class="clair" cx="60" cy="80" rx="14" ry="11"/>`;
  const tete = dresse ? 40 : 48;
  const ailes = stade >= 3
    ? `<path class="sombre aile" d="M46 62 Q22 40 26 72 Q36 66 46 70 Z"/><path class="sombre aile" d="M74 62 Q98 40 94 72 Q84 66 74 70 Z"/>`
    : '';
  const cornes = stade >= 4 ? `<path class="feu corne" d="M50 ${tete - 12} L46 ${tete - 24} L55 ${tete - 16} Z M70 ${tete - 12} L74 ${tete - 24} L65 ${tete - 16} Z"/>` : '';
  const piques = stade >= 4 ? `<path class="sombre pique" d="M50 54 L54 46 L58 54 Z M60 52 L64 44 L68 52 Z M70 54 L74 46 L78 54 Z"/>` : '';
  const flamme = stade >= 5
    ? `<path class="feu flamme" d="M82 ${tete + 2} Q96 ${tete - 4} 104 ${tete + 6} Q96 ${tete + 4} 92 ${tete + 10} Q98 ${tete + 12} 100 ${tete + 18} Q90 ${tete + 14} 84 ${tete + 10} Z"/>`
      + `<path class="feu-clair flamme" d="M86 ${tete + 4} Q94 ${tete + 2} 98 ${tete + 8} Q92 ${tete + 7} 88 ${tete + 10} Z"/>`
    : '';
  const couronne = stade >= 5 ? `<path class="feu-clair couronne" d="M50 ${tete - 18} L54 ${tete - 26} L60 ${tete - 18} L66 ${tete - 26} L70 ${tete - 18} Z"/>` : '';
  const lueur = stade >= 5 ? `<ellipse class="lueur" cx="60" cy="70" rx="46" ry="40"/>` : '';
  const pattes = dresse
    ? `<rect class="sombre" x="48" y="92" width="9" height="12" rx="4"/><rect class="sombre" x="63" y="92" width="9" height="12" rx="4"/>`
    : `<rect class="sombre" x="46" y="88" width="9" height="10" rx="4"/><rect class="sombre" x="65" y="88" width="9" height="10" rx="4"/>`;
  return `${lueur}<g transform="translate(60 72) scale(${echelle}) translate(-60 -72)">`
    + ailes
    + `<path class="corps queue" d="M40 70 Q28 78 26 92 Q34 90 40 82"/>`
    + corps + piques
    + `<circle class="corps" cx="60" cy="${tete}" r="16"/>`
    + cornes + couronne + yeux(60, tete - 2, 6)
    + `<path class="bouche" d="M54 ${tete + 8} Q60 ${tete + 12} 66 ${tete + 8}"/>`
    + pattes + flamme
    + `</g>`;
}

/**
 * Le contenu du dragon à un stade, sans l'enveloppe <svg> : ce que
 * dessinerDragon enveloppe, et ce que la scène du défi pose dans la sienne.
 * Reçoit : le stade (ramené dans 0 à 5). Renvoie : une chaîne SVG.
 */
export function corpsDragon(stade) {
  const s = Math.max(0, Math.min(NOMS_STADES.length - 1, Math.trunc(Number(stade) || 0)));
  return s === 0 ? oeuf() : s === 1 ? eclosion() : dragon(s);
}

/**
 * Dessine le dragon à un stade.
 * Reçoit : le stade (ramené dans 0 à 5) et { nom, respire }.
 * Renvoie : une chaîne SVG, accessible (role="img", aria-label « nom, stade »).
 */
export function dessinerDragon(stade, { nom = NOM_PAR_DEFAUT, respire = false } = {}) {
  const s = Math.max(0, Math.min(NOMS_STADES.length - 1, Math.trunc(Number(stade) || 0)));
  const classe = respire ? 'creature respire' : 'creature';
  return `<svg class="${classe}" viewBox="0 0 120 120" role="img" aria-label="${echapper(nomPropre(nom))}, ${NOMS_STADES[s]}">${corpsDragon(s)}</svg>`;
}

/**
 * Pose le dragon dans un conteneur (la seule fonction DOM du module).
 * Reçoit : l'élément, le stade, les options de dessinerDragon.
 * Renvoie : l'élément SVG créé.
 */
export function rendreCreature(conteneur, stade, options = {}) {
  conteneur.innerHTML = dessinerDragon(stade, options);
  return conteneur.firstElementChild;
}
