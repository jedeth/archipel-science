// client/js/trous.js — le composant de saisie : des trous à remplir.
//
// Rôle : un trou, c'est un bouton de signe (+ ou −) et un champ numérique.
// Pourquoi un bouton de signe ? Parce que le clavier numérique des téléphones
// n'a pas toujours de touche moins. Sur ordinateur, taper « - » dans le champ
// bascule aussi le signe.
//
// UNE CASE VIDE N'EST JAMAIS UNE FAUTE (23/12/2026, PROCHAINE-TRANCHE.md partie D). Avant, un trou vide
// valait zéro : pour z = ½·g·t², l'élève qui laissait vide la case devant g (il n'y a rien à y mettre)
// était compté faux, la case attendant 1. Désormais, une réponse où il reste une case vide n'est pas
// jugée : lire() rend caseVide(…), l'écran dit « Il reste une case vide… » (saisie.js) et met le curseur
// dans la première case vide. On ne remplace jamais une case vide par 1 : dans un développement, elle
// pourrait aussi vouloir dire 0. Toutes les cases vides : lire() rend null, comme avant (le rappel de
// la nature : « Choisis la forme… »).
//
// Six rendus : le développement (la structure est imposée, on remplit les
// coefficients), la factorisation (on choisit d'abord la forme parmi celles
// que l'item offre, puis ses trous apparaissent ; « Aucune identité » n'a
// pas de trou), les solutions d'une équation (« x = [ ] ou x = [ ] »), la
// forme canonique (« (x + [ ])² + [ ] »), et, depuis la tranche 8 (physique),
// l'isolation d'une variable (on choisit la forme — avec racines et fractions
// dessinées par formules.js — puis ses trous, et parfois une valeur à
// calculer) et le calcul d'un nombre (un champ, décimal ou entier).
//
// Les fonctions pures du haut (interpréter, lire) sont testées en Node ; le
// reste manipule le DOM et se vérifie à l'écran.

import { monomeHtml, polynome, MOINS } from './moteur.js';
import { FORMES } from './gabarits.js';
import { rendreJeton, motifHtml, lireNombre } from './formules.js';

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

/*
  Une réponse où il reste une case vide (23/12/2026) : elle n'est pas jugée.
  Reçoit : la fonction qui met le curseur dans la première case vide (ou rien, pour les essais).
  Renvoie : { caseVide: true, focus }.
*/
export const caseVide = (focus = null) => ({ caseVide: true, focus });
/** Vrai pour une réponse rendue par caseVide(…). */
export const estUneCaseVide = (reponse) => Boolean(reponse && reponse.caseVide === true);

/*
  Lit les cases d'une réponse (23/12/2026).
  Reçoit : les cases, [{ nom, valeur }] (valeur null pour une case vide).
  Renvoie : null si toutes sont vides ; { caseVide: true, rang } (le rang de la première vide) si
            certaines seulement le sont ; sinon { nom: valeur }.
*/
export function reponseDesTrous(cases) {
  if (cases.every((c) => c.valeur === null)) return null;
  const rang = cases.findIndex((c) => c.valeur === null);
  if (rang >= 0) return { caseVide: true, rang };
  return Object.fromEntries(cases.map((c) => [c.nom, c.valeur]));
}

/** La valeur d'un trou : null s'il est vide, sinon l'entier signé. */
export function valeurDuTrou(signe, chiffres, sansSigne = false) {
  if (sansSigne) signe = '+'; // un trou sans bouton de signe : un « − » tapé ne compte pas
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
  if (s1 === null && s2 === null) return null;
  if (s1 === null || s2 === null) return caseVide();   // une seule remplie : pas jugée (23/12/2026)
  return { solutions: [s1, s2] };
}

/**
 * La forme canonique : p et q sont tous deux à remplir (depuis le 23/12/2026, q vide ne vaut plus 0 :
 * « S'il n'y a pas de terme, écris 0 »). Reçoit : les deux valeurs lues.
 * Renvoie : { p, q } ; null si les deux sont vides ; caseVide() si une seule l'est.
 */
/**
 * Une isolation : la forme est obligatoire ; des trous, s'il y en a, au moins
 * un rempli (sinon null : « choisis et remplis ») ; une valeur, si l'item en
 * demande une, doit être un nombre (sinon null : « calcule »). Une forme sans
 * trou (t = v/g) se lit avec des coefficients vides.
 * Reçoit : l'identifiant de forme (ou null), les coefficients lus (objet, ou
 *          null si tous vides, ou undefined s'il n'y a pas de trou), le texte
 *          du champ de calcul (ou null s'il n'y en a pas), et avecCalcul.
 * Renvoie : { forme, coefficients, valeur? } ou null.
 */
export function isolationDepuis(forme, coefficients, texteValeur, avecCalcul) {
  if (!forme) return null;
  if (coefficients === null) return null;
  if (estUneCaseVide(coefficients)) return coefficients;   // une case vide : pas jugée (23/12/2026)
  const reponse = { forme, coefficients: coefficients ?? {} };
  if (avecCalcul) {
    const valeur = lireNombre(texteValeur ?? '');
    if (valeur === null) return null;
    reponse.valeur = valeur;
  }
  return reponse;
}

/**
 * Une loi affine : les deux valeurs doivent être des nombres (un trou vide
 * vaut null, pas zéro : « b = 0 » se tape).
 * Reçoit : la pente lue et l'ordonnée lue. Renvoie : { a, b } ou null.
 */
export function affineDepuis(a, b) {
  if (a === null && b === null) return null;
  if (a === null || b === null) return caseVide();   // une seule remplie : pas jugée (23/12/2026)
  return typeof a === 'number' && typeof b === 'number' ? { a, b } : null;
}

/**
 * Un calcul : le texte doit être un nombre.
 * Reçoit : le texte du champ. Renvoie : { valeur } ou null.
 */
export function calculDepuis(texte) {
  const valeur = lireNombre(texte ?? '');
  return valeur === null ? null : { valeur };
}

export function canoniqueDepuis(p, q) {
  if (p === null && q === null) return null;
  if (p === null || q === null) return caseVide();
  return { p, q };
}

// ── Un trou ──────────────────────────────────────────────────────────────────

// lettre : la lettre écrite juste après la case (« x », « g »), ou null : sert à la remarque « 1 × g
// s'écrit simplement g » après une réponse juste (23/12/2026).
function creerTrou(nom, { sansSigne = false, lettre = null } = {}) {
  const element = document.createElement('span');
  element.className = `trou${sansSigne ? ' sans-signe' : ''}`;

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
    // Sans bouton de signe, un « − » tapé ne bascule rien : il n'y aurait rien
    // à l'écran pour le montrer, et le coefficient d'une forme est positif.
    if (basculer && !sansSigne) signe.textContent = signe.textContent === '+' ? MOINS : '+';
    champ.value = chiffres;
  });

  // Un trou de physique (sansSigne) : les coefficients y sont positifs, le
  // bouton de signe ne sert à rien et prendrait de la place dans une fraction.
  if (sansSigne) element.append(champ);
  else element.append(signe, champ);
  return {
    nom,
    element,
    champ,
    lire: () => valeurDuTrou(signe.textContent, champ.value, sansSigne),
    focus: () => champ.focus(),
    lettre,
  };
}

/*
  Les cases remplies d'un 1 ou d'un −1 devant une lettre (23/12/2026) : pour la remarque « 1 × g
  s'écrit simplement g ». Reçoit : les trous. Renvoie : [{ lettre, valeur }].
*/
function unsDevantUneLettre(trous) {
  return trous.filter((t) => t.lettre && (t.lire() === 1 || t.lire() === -1)).map((t) => ({ lettre: t.lettre, valeur: t.lire() }));
}
// La lettre d'un monôme du développement (« x2 » → « x² »), ou null pour la constante.
const lettreDuMonome = (monome) => (monome === '1' ? null : monome.replace('2', '²'));

/**
 * Un champ pour un nombre calculé : décimal (virgule ou point, clavier
 * décimal) ou entier (clavier numérique). Même contrat qu'un trou (champ,
 * lire, focus), pour que brancherEntree l'enchaîne après les trous.
 * Reçoit : un nom (pour l'accessibilité) et { decimal }.
 * Renvoie : { nom, element, champ, lire() → nombre | null, focus() }.
 */
function creerChampNombre(nom, { decimal = true } = {}) {
  const champ = document.createElement('input');
  champ.type = 'text';
  champ.inputMode = decimal ? 'decimal' : 'numeric';
  champ.autocomplete = 'off';
  champ.className = 'nombre';
  champ.setAttribute('aria-label', `valeur de ${nom}`);
  return { nom, element: champ, champ, lire: () => lireNombre(champ.value), focus: () => champ.focus() };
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

/*
  Lit tous les trous. Renvoie : null si aucun n'est rempli ; caseVide(…) s'il en reste un vide (le
  curseur ira dans le premier vide) ; sinon { nom: valeur }. Avant le 23/12/2026, un trou vide valait 0.
*/
function lireTous(trous) {
  const lu = reponseDesTrous(trous.map((t) => ({ nom: t.nom, valeur: t.lire() })));
  if (estUneCaseVide(lu)) return caseVide(() => trous[lu.rang].focus());
  return lu;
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
    const trou = creerTrou(monome, { lettre: lettreDuMonome(monome) });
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
      if (valeurs === null || estUneCaseVide(valeurs)) return valeurs;
      return polynome(valeurs);
    },
    focus: () => trous[0].focus(),
    uns: () => unsDevantUneLettre(trous),
  };
}

// ── Factorisation ────────────────────────────────────────────────────────────

function libelleHtml(libelle) {
  return libelle.replace('²', '<sup>2</sup>').replaceAll('−', MOINS);
}

/**
 * Affiche le motif d'une forme, jeton par jeton (voir FORMES dans gabarits.js
 * et les formes de gabarits-physique.js).
 * Reçoit : la zone, le motif, le monôme du second terme (algèbre), la
 *          fonction de validation, et { sansSigne } pour des trous sans bouton
 *          de signe, { sansEntree } pour laisser l'appelant brancher Entrée.
 * Renvoie : la liste des trous, dans l'ordre de lecture.
 */
function rendreMotif(zone, motif, second, surValider, { sansSigne = false, sansEntree = false } = {}) {
  zone.innerHTML = '';
  const trous = [];
  rendreJetons(zone, motif, second, trous, sansSigne);
  if (!sansEntree) brancherEntree(trous, surValider); // l'isolation branche elle-même, avec son champ de calcul
  return trous;
}

/**
 * Le cœur de rendreMotif, récursif : un jeton objet (racine, fraction) est
 * dessiné par formules.js, qui nous rappelle pour son intérieur ; les trous
 * créés s'ajoutent à la liste commune, dans l'ordre où on les rencontre.
 * Reçoit : la cible, les jetons, le second terme, la liste des trous à
 *          compléter, et sansSigne. Renvoie : rien.
 */
function rendreJetons(zone, jetons, second, trous, sansSigne) {
  // Ce qui est entre parenthèses va dans un groupe insécable : sur un
  // téléphone, une parenthèse coupée en deux lignes ne se lit plus.
  let cible = zone;
  // La lettre écrite juste après une case (« $a », « · », « z » → « z » ; « $a », « S » → le second
  // monôme) : pour la remarque « 1 × z s'écrit simplement z » (23/12/2026).
  const lettreApres = (i) => {
    let suivant = jetons[i + 1];
    if (suivant === '·') suivant = jetons[i + 2];
    if (suivant === 'S') return lettreDuMonome(second ?? '1');
    return typeof suivant === 'string' && /^\p{L}/u.test(suivant) ? suivant : null;
  };
  for (const [i, jeton] of jetons.entries()) {
    if (typeof jeton !== 'string') {
      rendreJeton(cible, jeton, (element, interieur) => rendreJetons(element, interieur, second, trous, sansSigne));
    } else if (jeton === '(') {
      cible = document.createElement('span');
      cible.className = 'groupe';
      zone.append(cible);
      cible.append('(');
    } else if (jeton === ')') {
      cible.append(')');
      cible = zone;
    } else if (jeton.startsWith('$')) {
      const trou = creerTrou(jeton.slice(1), { sansSigne, lettre: lettreApres(i) });
      trous.push(trou);
      cible.append(trou.element);
    } else if (jeton === 'S') {
      const s = document.createElement('span');
      s.innerHTML = monomeHtml(second);
      cible.append(s);
    } else if (jeton === '²') {
      cible.insertAdjacentHTML('beforeend', '<sup>2</sup>');
    } else if (jeton.trim() === '+' || jeton.trim() === '−' || jeton.trim() === '=') {
      // Un opérateur avec de l'air : dans une zone flex, les espaces d'un texte nu disparaissent.
      cible.append(operateur(jeton.trim().replace('−', MOINS)));
    } else {
      cible.append(jeton);
    }
  }
}

/**
 * Affiche les boutons de forme que l'item offre, puis les trous de la forme
 * choisie. Une seule forme offerte : ses trous s'affichent d'emblée, sans
 * bouton. « Aucune identité » est une forme sans trou.
 * Reçoit : le conteneur, l'item (formes, second), la fonction de validation.
 * Renvoie : { lire() → { forme, coefficients } | null, focus() }.
 */
export function rendreFactorisation(conteneur, item, surValider) {
  // Un item ancien sans `formes` (progression rejouée) reçoit les formes historiques.
  const formes = item.formes ?? Object.keys(FORMES).filter((f) => f !== 'aucune');
  const choix = rendreChoixDeForme(conteneur, {
    ids: formes,
    libelle: (id) => libelleHtml(FORMES[id].libelle),
    // « Aucune identité » n'a pas de trou : une phrase à la place.
    rendre: (zone, id) => {
      if (id !== 'aucune') return rendreMotif(zone, FORMES[id].motif, item.second, surValider);
      zone.innerHTML = '';
      zone.textContent = 'Aucune identité ne s’applique.';
      return [];
    },
  });
  return {
    lire() {
      const { forme, trous } = choix.etat();
      if (!forme) return null;
      if (forme === 'aucune') return { forme: 'aucune', coefficients: {} };
      const coefficients = lireTous(trous);
      if (coefficients === null || estUneCaseVide(coefficients)) return coefficients;
      return { forme, coefficients };
    },
    focus: choix.focus,
    uns: () => unsDevantUneLettre(choix.etat().trous ?? []),
  };
}

/**
 * Ce que factorisation et isolation partagent : les boutons de forme, la
 * zone où la forme choisie se dessine, la mémoire du choix.
 * Reçoit : le conteneur et { ids (les formes offertes, dans l'ordre
 *          d'affichage), libelle(id) → HTML du bouton, rendre(zone, id) →
 *          les trous de la forme, pleineLargeur (boutons en colonne) }.
 * Renvoie : { etat() → { forme, trous }, focus(), zone } ; une seule forme
 *           offerte s'affiche d'emblée, sans bouton.
 */
function rendreChoixDeForme(conteneur, { ids, libelle, rendre, pleineLargeur = false }) {
  conteneur.innerHTML = '';
  const boutons = document.createElement('div');
  boutons.className = `formes${pleineLargeur ? ' pleine-largeur' : ''}`;
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir la forme');
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  zone.textContent = 'Choisis d’abord la forme.';

  let formeChoisie = null;
  let trous = [];
  // Choisir une forme : on marque son bouton, on affiche ses trous, et le
  // premier prend le clavier.
  const choisir = (id, bouton) => {
    formeChoisie = id;
    for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
    trous = rendre(zone, id);
    trous[0]?.focus();
  };
  for (const id of ids) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = libelle(id);
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => choisir(id, bouton));
    boutons.append(bouton);
  }
  conteneur.append(boutons, zone);
  if (ids.length === 1) {
    // Une seule forme : pas de choix à faire, on l'affiche tout de suite.
    boutons.hidden = true;
    choisir(ids[0], boutons.firstChild);
  }
  return {
    etat: () => ({ forme: formeChoisie, trous }),
    focus: () => (ids.length === 1 && trous[0] ? trous[0].focus() : boutons.firstChild.focus()),
    zone,
  };
}

// ── Isoler et calculer (physique) ────────────────────────────────────────────

/**
 * Isoler une variable : les formes de l'item (racines et fractions dessinées,
 * les trous en cases □ sur les boutons), dans un ordre tiré au hasard pour que
 * la bonne ne soit jamais à la même place ; puis les trous de la forme
 * choisie, sans bouton de signe ; et, si l'item donne des valeurs, un champ
 * pour la valeur calculée, avec son unité.
 * Reçoit : le conteneur, l'item, le générateur, la fonction de validation.
 * Renvoie : { lire() → { forme, coefficients, valeur? } | null, focus() }.
 */
export function rendreIsolation(conteneur, item, hasard, surValider) {
  const ids = melanger([...item.formes], hasard);
  // Le champ de calcul est créé AVANT les formes : Entrée sur le dernier trou
  // d'une forme y conduit, et Entrée dans le champ valide. Chaque écouteur est
  // posé une seule fois (les trous sont recréés à chaque choix de forme, pas le champ).
  const champValeur = item.valeurs ? creerChampNombre(item.inconnue, { decimal: true }) : null;
  const choix = rendreChoixDeForme(conteneur, {
    ids,
    pleineLargeur: true,
    libelle: (id) => motifHtml(item.catalogueFormes[id].motif),
    rendre: (zone, id) => {
      const trous = rendreMotif(zone, item.catalogueFormes[id].motif, null, surValider, { sansSigne: true, sansEntree: true });
      brancherEntree(trous, champValeur ? () => champValeur.focus() : surValider);
      return trous;
    },
  });
  if (champValeur) {
    const ligne = document.createElement('div');
    ligne.className = 'expression calcul';
    const unite = item.unites?.[item.inconnue] ?? '';
    ligne.append(`${item.inconnue} = `, champValeur.element, unite ? ` ${unite}` : '');
    const precision = document.createElement('p');
    precision.className = 'precision';
    precision.textContent = 'Deux chiffres significatifs suffisent ; virgule ou point.';
    conteneur.append(ligne, precision);
    brancherEntree([champValeur], surValider);
  }
  return {
    lire() {
      const { forme, trous } = choix.etat();
      const coefficients = trous.length === 0 ? undefined : lireTous(trous);
      return isolationDepuis(forme, coefficients, champValeur?.champ.value ?? null, Boolean(item.valeurs));
    },
    focus: choix.focus,
    uns: () => unsDevantUneLettre(choix.etat().trous ?? []),
  };
}

/**
 * Calculer un nombre : « y = [ ] » ou « z = [ ] m », décimal (clavier
 * décimal, deux chiffres significatifs) ou entier selon l'item.
 * Reçoit : le conteneur, l'item, la fonction de validation.
 * Renvoie : { lire() → { valeur } | null, focus() }.
 */
export function rendreCalcul(conteneur, item, surValider) {
  conteneur.innerHTML = '';
  const champ = creerChampNombre(item.inconnue, { decimal: !item.entier });
  const ligne = document.createElement('div');
  ligne.className = 'expression saisie calcul';
  // L'étiquette du champ : « y = » d'ordinaire ; un gabarit peut en donner une
  // autre (« y est multiplié par » : la réponse est un facteur, pas y).
  ligne.append(`${item.etiquette ?? `${item.inconnue} =`} `, champ.element, item.unite ? ` ${item.unite}` : '');
  conteneur.append(ligne);
  if (!item.entier) {
    const precision = document.createElement('p');
    precision.className = 'precision';
    // Un item « arrondi au dixième » (Pythagore, tranche 12) le dit ; sinon, les chiffres significatifs.
    precision.textContent = item.decimales === 1
      ? 'Donne la valeur arrondie au dixième ; virgule ou point.'
      : 'Deux chiffres significatifs suffisent ; virgule ou point.';
    conteneur.append(precision);
  }
  brancherEntree([champ], surValider);
  return {
    lire: () => calculDepuis(champ.champ.value),
    focus: () => champ.focus(),
  };
}

// ── Affine et choisir (tranche 9) ────────────────────────────────────────────

/**
 * Une loi affine à écrire : « y = [ ]·x + [ ] », la pente puis l'ordonnée à
 * l'origine dans la loi elle-même. En nu, deux trous entiers avec bouton de
 * signe (b peut être négatif) ; en habillé, deux champs décimaux (la pente
 * vaut 9,8) et le signe se tape dans le champ.
 * Reçoit : le conteneur, l'item (lettres, entier), la fonction de validation.
 * Renvoie : { lire() → { a, b } | null, focus() }.
 */
export function rendreAffine(conteneur, item, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const { x, y } = item.lettres;
  const a = item.entier ? creerTrou('pente') : creerChampNombre('pente', { decimal: true });
  const b = item.entier ? creerTrou('ordonnée à l’origine') : creerChampNombre('ordonnée à l’origine', { decimal: true });
  if (!item.entier) { a.element.classList.add('etroit'); b.element.classList.add('etroit'); }
  zone.append(`${y}`, operateur('='), a.element, `·${x}`, operateur('+'), b.element);
  conteneur.append(zone);
  if (!item.entier) {
    const precision = document.createElement('p');
    precision.className = 'precision';
    precision.textContent = 'Virgule ou point ; un signe moins se tape dans la case.';
    conteneur.append(precision);
  }
  brancherEntree([a, b], surValider);
  return {
    lire() {
      const r = affineDepuis(a.lire(), b.lire());
      return estUneCaseVide(r) ? caseVide(() => (a.lire() === null ? a : b).focus()) : r;
    },
    focus: () => a.focus(),
  };
}

/**
 * Un choix parmi des options (une étape de lecture) : des boutons pleine
 * largeur, dans un ordre tiré au hasard pour que la bonne ne soit jamais à la
 * même place. Toucher sélectionne ; Valider confirme.
 * Reçoit : le conteneur, l'item (options), le générateur.
 * Renvoie : { lire() → { choix } | null, focus() }.
 */
export function rendreChoix(conteneur, item, hasard) {
  conteneur.innerHTML = '';
  const boutons = document.createElement('div');
  boutons.className = 'formes pleine-largeur choix-lecture';
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir une réponse');
  let choisi = null;
  for (const option of melanger([...item.options], hasard)) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = option.html;
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => {
      choisi = option.id;
      for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
    });
    boutons.append(bouton);
  }
  conteneur.append(boutons);
  return {
    lire: () => (choisi === null ? null : { choix: choisi }),
    focus: () => boutons.firstChild.focus(),
  };
}

/** Mélange en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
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
    lire() {
      const r = solutionsDepuis(s1.lire(), s2.lire());
      return estUneCaseVide(r) ? caseVide(() => (s1.lire() === null ? s1 : s2).focus()) : r;
    },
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
    lire() {
      const r = canoniqueDepuis(p.lire(), q.lire());
      return estUneCaseVide(r) ? caseVide(() => (p.lire() === null ? p : q).focus()) : r;
    },
    focus: () => p.focus(),
  };
}
