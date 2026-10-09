// client/js/trous.js — le composant de saisie : des trous à remplir.
//
// Rôle : un trou, c'est un bouton de signe (+ ou −) et un champ numérique.
// Pourquoi un bouton de signe ? Parce que le clavier numérique des téléphones
// n'a pas toujours de touche moins. Sur ordinateur, taper « - » dans le champ
// bascule aussi le signe. Un trou vide vaut zéro.
//
// Deux rendus : le développement (la structure est imposée, on remplit les
// coefficients) et la factorisation (on choisit d'abord la forme par un
// bouton, puis ses trous apparaissent).
//
// Les deux fonctions pures du haut sont testées en Node ; le reste manipule
// le DOM et se vérifie à l'écran.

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
 * Affiche les boutons de forme, puis les trous de la forme choisie.
 * Reçoit : le conteneur, le monôme du second terme ('1' ou 'y'), la fonction de validation.
 * Renvoie : { lire() → { forme, coefficients } | null, focus() }.
 */
export function rendreFactorisation(conteneur, second, surValider) {
  conteneur.innerHTML = '';
  const boutons = document.createElement('div');
  boutons.className = 'formes';
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir la forme');
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  zone.textContent = 'Choisis d’abord la forme.';

  let formeChoisie = null;
  let trous = [];
  for (const [id, forme] of Object.entries(FORMES)) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = libelleHtml(forme.libelle);
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => {
      formeChoisie = id;
      for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
      trous = rendreMotif(zone, forme.motif, second, surValider);
      trous[0].focus();
    });
    boutons.append(bouton);
  }
  conteneur.append(boutons, zone);
  return {
    lire() {
      if (!formeChoisie) return null;
      const coefficients = lireTous(trous);
      return coefficients === null ? null : { forme: formeChoisie, coefficients };
    },
    focus: () => boutons.firstChild.focus(),
  };
}
