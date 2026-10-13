// client/js/trous.js — le composant de saisie : des trous à remplir.
//
// Rôle : un trou, c'est un bouton de signe (+ ou −) et un champ numérique.
// Pourquoi un bouton de signe ? Parce que le clavier numérique des téléphones
// n'a pas toujours de touche moins. Sur ordinateur, taper « - » dans le champ
// bascule aussi le signe. Un trou vide vaut zéro.
//
// Quatre rendus : le développement (la structure est imposée, on remplit les
// coefficients), la factorisation (on choisit d'abord la forme parmi celles
// que l'item offre, puis ses trous apparaissent ; « Aucune identité » n'a
// pas de trou), les solutions d'une équation (« x = [ ] ou x = [ ] ») et la
// forme canonique (« (x + [ ])² + [ ] »).
//
// Les fonctions pures du haut (interpréter, lire) sont testées en Node ; le
// reste manipule le DOM et se vérifie à l'écran.

import { monomeHtml, polynome, MOINS } from './moteur.js';
import { FORMES } from './gabarits.js';

const CHIFFRES_MAX = 3;

/**
 * Nettoie ce que l'élève a tapé.
 * Reçoit : le texte brut du champ.
 * Renvoie : { chiffres, basculer } — les chiffres seuls (3 au plus), et vrai
 *           si un signe moins a été tapé (le bouton de signe doit basculer).
 */
export function interpreterSaisie(texteBrut) {
  const basculer = texteBrut.includes('-') || texteBrut.includes(MOINS);
  const chiffres = texteBrut.replace(/[^0-9]/g, '').slice(0, CHIFFRES_MAX);
  return { chiffres, basculer };
}

/** La valeur d'un trou : null s'il est vide, sinon l'entier signé. */
export function valeurDuTrou(signe, chiffres) {
  if (chiffres === '') return null;
  const absolu = parseInt(chiffres, 10);
  // « −0 » doit valoir 0 tout court : en JavaScript, -0 existe et se compare mal.
  return signe === MOINS && absolu !== 0 ? -absolu : absolu;
}

/**
 * Deux solutions : les deux trous sont obligatoires ; null sinon. Deux
 * solutions égales passent : c'est au juge de dire CALCUL.
 * Reçoit : les deux valeurs lues (entier ou null). Renvoie : { solutions } ou null.
 */
export function solutionsDepuis(s1, s2) {
  if (s1 === null || s2 === null) return null;
  return { solutions: [s1, s2] };
}

/**
 * La forme canonique : p est obligatoire, q vide vaut 0 ((x + 3)² tout court).
 * Reçoit : les deux valeurs lues. Renvoie : { p, q } ou null.
 */
export function canoniqueDepuis(p, q) {
  if (p === null) return null;
  return { p, q: q ?? 0 };
}

// ── Un trou ──────────────────────────────────────────────────────────────────

function creerTrou(nom) {
  const element = document.createElement('span');
  element.className = 'trou';

  const signe = document.createElement('button');
  signe.type = 'button';
  signe.className = 'signe';
  signe.textContent = '+';
  signe.setAttribute('aria-label', `signe de ${nom}`);
  signe.addEventListener('click', () => { signe.textContent = signe.textContent === '+' ? MOINS : '+'; });

  const champ = document.createElement('input');
  champ.type = 'text';
  champ.inputMode = 'numeric'; // clavier numérique sur téléphone
  champ.autocomplete = 'off';
  champ.setAttribute('aria-label', `coefficient ${nom}`);
  champ.addEventListener('input', () => {
    const { chiffres, basculer } = interpreterSaisie(champ.value);
    if (basculer) signe.textContent = signe.textContent === '+' ? MOINS : '+';
    champ.value = chiffres;
  });

  element.append(signe, champ);
  return {
    nom,
    element,
    champ,
    lire: () => valeurDuTrou(signe.textContent, champ.value),
    focus: () => champ.focus(),
  };
}

/** Un « + » ou « − » entre deux trous, avec de l'air autour (un texte nu serait collé). */
function operateur(signe) {
  const span = document.createElement('span');
  span.className = 'operateur';
  span.textContent = signe;
  return span;
}

/** Entrée passe au trou suivant ; sur le dernier, elle valide. */
function brancherEntree(trous, surValider) {
  trous.forEach((trou, i) => {
    trou.champ.addEventListener('keydown', (evenement) => {
      if (evenement.key !== 'Enter') return;
      evenement.preventDefault();
      if (i + 1 < trous.length) trous[i + 1].focus();
      else surValider();
    });
  });
}

/** Lit tous les trous ; null si aucun n'est rempli, sinon { nom: valeur } avec 0 pour les vides. */
function lireTous(trous) {
  if (trous.every((t) => t.lire() === null)) return null;
  const valeurs = {};
  for (const t of trous) valeurs[t.nom] = t.lire() ?? 0;
  return valeurs;
}

// ── Développement ────────────────────────────────────────────────────────────

/**
 * Affiche « [ ]x² + [ ]x + [ ] » selon la structure.
 * Reçoit : le conteneur, la liste des monômes, la fonction à appeler sur Entrée final.
 * Renvoie : { lire() → polynôme | null, focus() }.
 */
export function rendreDeveloppement(conteneur, structure, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const trous = [];
  structure.forEach((monome, i) => {
    if (i > 0) zone.append(operateur('+'));
    const trou = creerTrou(monome);
    trous.push(trou);
    zone.append(trou.element);
    const m = document.createElement('span');
    m.innerHTML = monomeHtml(monome);
    zone.append(m);
  });
  conteneur.append(zone);
  brancherEntree(trous, surValider);
  return {
    lire() {
      const valeurs = lireTous(trous);
      return valeurs === null ? null : polynome(valeurs);
    },
    focus: () => trous[0].focus(),
  };
}

// ── Factorisation ────────────────────────────────────────────────────────────

function libelleHtml(libelle) {
  return libelle.replace('²', '<sup>2</sup>').replaceAll('−', MOINS);
}

/** Affiche le motif d'une forme, jeton par jeton (voir FORMES dans gabarits.js). */
function rendreMotif(zone, motif, second, surValider) {
  zone.innerHTML = '';
  const trous = [];
  // Ce qui est entre parenthèses va dans un groupe insécable : sur un
  // téléphone, une parenthèse coupée en deux lignes ne se lit plus.
  let cible = zone;
  for (const jeton of motif) {
    if (jeton === '(') {
      cible = document.createElement('span');
      cible.className = 'groupe';
      zone.append(cible);
      cible.append('(');
    } else if (jeton === ')') {
      cible.append(')');
      cible = zone;
    } else if (jeton.startsWith('$')) {
      const trou = creerTrou(jeton.slice(1));
      trous.push(trou);
      cible.append(trou.element);
    } else if (jeton === 'S') {
      const s = document.createElement('span');
      s.innerHTML = monomeHtml(second);
      cible.append(s);
    } else if (jeton === '²') {
      cible.insertAdjacentHTML('beforeend', '<sup>2</sup>');
    } else if (jeton.trim() === '+' || jeton.trim() === '−') {
      cible.append(operateur(jeton.trim().replace('−', MOINS)));
    } else {
      cible.append(jeton);
    }
  }
  brancherEntree(trous, surValider);
  return trous;
}

/**
 * Affiche les boutons de forme que l'item offre, puis les trous de la forme
 * choisie. Une seule forme offerte : ses trous s'affichent d'emblée, sans
 * bouton. « Aucune identité » est une forme sans trou.
 * Reçoit : le conteneur, l'item (formes, second), la fonction de validation.
 * Renvoie : { lire() → { forme, coefficients } | null, focus() }.
 */
export function rendreFactorisation(conteneur, item, surValider) {
  conteneur.innerHTML = '';
  // Un item ancien sans `formes` (progression rejouée) reçoit les formes historiques.
  const formes = item.formes ?? Object.keys(FORMES).filter((f) => f !== 'aucune');
  const boutons = document.createElement('div');
  boutons.className = 'formes';
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir la forme');
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  zone.textContent = 'Choisis d’abord la forme.';

  let formeChoisie = null;
  let trous = [];
  // Choisir une forme : on marque son bouton, on affiche ses trous (aucun
  // pour « aucune identité », qui affiche une phrase à la place).
  const choisir = (id, bouton) => {
    formeChoisie = id;
    for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
    if (id === 'aucune') {
      zone.innerHTML = '';
      zone.textContent = 'Aucune identité ne s’applique.';
      trous = [];
      return;
    }
    trous = rendreMotif(zone, FORMES[id].motif, item.second, surValider);
    trous[0].focus();
  };
  for (const id of formes) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = libelleHtml(FORMES[id].libelle);
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => choisir(id, bouton));
    boutons.append(bouton);
  }
  conteneur.append(boutons, zone);
  if (formes.length === 1) {
    // Une seule forme : pas de choix à faire, on l'affiche tout de suite.
    boutons.hidden = true;
    choisir(formes[0], boutons.firstChild);
  }
  return {
    lire() {
      if (!formeChoisie) return null;
      if (formeChoisie === 'aucune') return { forme: 'aucune', coefficients: {} };
      const coefficients = lireTous(trous);
      return coefficients === null ? null : { forme: formeChoisie, coefficients };
    },
    focus: () => (formes.length === 1 && trous[0] ? trous[0].focus() : boutons.firstChild.focus()),
  };
}

// ── Résoudre : « x = [ ] ou x = [ ] » ────────────────────────────────────────

/**
 * Deux trous pour les deux solutions d'une équation produit nul.
 * Reçoit : le conteneur et la fonction de validation.
 * Renvoie : { lire() → { solutions } | null, focus() }.
 */
export function rendreSolutions(conteneur, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const s1 = creerTrou('première solution');
  const s2 = creerTrou('seconde solution');
  zone.append('x = ', s1.element, operateur('ou'), 'x = ', s2.element);
  conteneur.append(zone);
  brancherEntree([s1, s2], surValider);
  return {
    lire: () => solutionsDepuis(s1.lire(), s2.lire()),
    focus: () => s1.focus(),
  };
}

// ── Forme canonique : « (x + [ ])² + [ ] » ───────────────────────────────────

/**
 * Deux trous pour p et q dans (x + p)² + q.
 * Reçoit : le conteneur et la fonction de validation.
 * Renvoie : { lire() → { p, q } | null, focus() }.
 */
export function rendreCanonique(conteneur, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const p = creerTrou('p');
  const q = creerTrou('q');
  // La parenthèse est un groupe insécable, comme dans rendreMotif ; l'exposant
  // se pose APRÈS le groupe (dedans, le centrage du groupe l'écraserait à la ligne).
  const groupe = document.createElement('span');
  groupe.className = 'groupe';
  groupe.append('(x', operateur('+'), p.element, ')');
  zone.append(groupe);
  zone.insertAdjacentHTML('beforeend', '<sup>2</sup>');
  zone.append(operateur('+'), q.element);
  conteneur.append(zone);
  brancherEntree([p, q], surValider);
  return {
    lire: () => canoniqueDepuis(p.lire(), q.lire()),
    focus: () => p.focus(),
  };
}
