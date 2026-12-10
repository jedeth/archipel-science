// commun/adaptatif.test.js : les essais du cœur de l'engin adaptatif, celui que l'appli de la
// famille et, à partir de la tranche E2, le jeu lisent tous les deux.
//
// Pour les lancer, depuis la racine du dépôt :   npm run test:commun
//
// Ces essais n'importent rien d'autre que le cœur : ni les exercices de l'appli, ni ceux du jeu.
// Les « items » et les « progressions » sont donc écrits ici à la main, réduits à ce que le cœur
// lit vraiment. Les essais de l'appli (olympiade/test/adaptatif.test.js, 49 essais) passent, eux,
// par le cœur avec les vrais exercices : ils le vérifient une deuxième fois.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CONFIG, MODES, CODES_GENERIQUES,
  etatCompetence, poidsCompetence, tirerPondere,
  modeSouhaite, modeAdmis, gabaritsEspaces, dejaTire, enregistrerTentative,
} from './adaptatif.js';

const JOUR_MS = 86400000;
const LUNDI = '2026-12-07T08:00:00.000Z';
const INSTANT_LUNDI = Date.parse(LUNDI);

/**
 * Une tentative comme le cœur les range : juste ou non, avec le code de l'erreur.
 * Reçoit : juste (booléen), le code d'erreur (ou null), la date (texte ISO).
 */
function tentative(juste, code = null, date = LUNDI) {
  return { juste, code: juste ? null : code, temps: 1000, mode: 'trous', date, forme: 'nue' };
}

/**
 * Une progression qui ne contient que ce que le cœur lit : les compétences, l'historique, la série.
 * Reçoit : un objet { code: [tentatives…] }.
 */
function progressionAvec(competences = {}) {
  const p = { competences: {}, historique: [], serie: 0 };
  for (const [code, tentatives] of Object.entries(competences)) p.competences[code] = { tentatives };
  return p;
}

/** n tentatives justes de suite. */
const justes = (n, date = LUNDI) => Array.from({ length: n }, () => tentative(true, null, date));

/**
 * Un hasard d'essai : `entier` rend, l'une après l'autre, les valeurs qu'on lui donne, et compte
 * combien de fois on l'a appelé. `choisir` passe par `entier`, comme les vrais hasards des deux
 * applis (olympiade/client/js/hasard.js et jeu-physique/src/olympiade/hasard.js).
 */
function hasardDEssai(valeurs = []) {
  const h = {
    appels: 0,
    entier(min, max) {
      h.appels++;
      const v = valeurs.length > 0 ? valeurs.shift() : min;
      assert.ok(v >= min && v <= max, `valeur d'essai ${v} hors de [${min} ; ${max}]`);
      return v;
    },
    choisir(liste) { return liste[h.entier(0, liste.length - 1)]; },
  };
  return h;
}

// ── Les réglages ──────────────────────────────────────────────────────────────

test('CONFIG : les réglages de l’engin, et eux seuls, avec les valeurs de l’appli', () => {
  assert.deepEqual(CONFIG, {
    TAILLE_FENETRE: 10, SEUIL_MAITRISE: 8, FENETRE_SANS_ERREUR: 5,
    POIDS_PLANCHER: 0.1, POIDS_RAPPEL: 0.1, ITEMS_PAR_SESSION: 10,
    ESPACEMENT_GABARIT: 5, ESPACEMENT_COEFFICIENTS: 20, TAILLE_HISTORIQUE: 200,
    CHASSE_MIN_ERREURS_NOMMEES: 2,
    MODE_MIN_TENTATIVES: 3, MODE_TUILES_DES: 0.5, MODE_CHASSE_DES: 0.8,
    RAPPEL_JOURS: 3, RAPPEL_PAR_PALIER: 0.1, RAPPEL_MAX: 0.5,
  });
});

test('CONFIG, MODES et CODES_GENERIQUES sont gelés : aucune appli ne peut les changer en marche', () => {
  assert.equal(Object.isFrozen(CONFIG), true);
  assert.equal(Object.isFrozen(MODES), true);
  assert.equal(Object.isFrozen(CODES_GENERIQUES), true);
  assert.throws(() => { CONFIG.SEUIL_MAITRISE = 1; }, TypeError);
});

test('MODES : l’échelle du brief, du plus guidé au plus rapide', () => {
  assert.deepEqual([...MODES], ['trous', 'tuiles', 'chasse']);
});

// ── L'état d'une compétence ───────────────────────────────────────────────────

test('etatCompetence : une compétence jamais vue', () => {
  assert.deepEqual(etatCompetence(progressionAvec(), 'X'), { taux: 0, maitrisee: false, nbTentatives: 0 });
});

test('etatCompetence : dix justes sur dix, c’est maîtrisé', () => {
  assert.deepEqual(etatCompetence(progressionAvec({ X: justes(10) }), 'X'), { taux: 1, maitrisee: true, nbTentatives: 10 });
});

test('etatCompetence : il faut la fenêtre pleine (neuf justes ne suffisent pas)', () => {
  assert.equal(etatCompetence(progressionAvec({ X: justes(9) }), 'X').maitrisee, false);
});

test('etatCompetence : huit sur dix suffit, si les erreurs sont anciennes', () => {
  const t = [tentative(false, 'SIGNE'), tentative(false, 'SIGNE'), ...justes(8)];
  assert.deepEqual(etatCompetence(progressionAvec({ X: t }), 'X'), { taux: 0.8, maitrisee: true, nbTentatives: 10 });
});

test('etatCompetence : une erreur nommée dans les cinq dernières empêche la maîtrise', () => {
  const t = [...justes(9), tentative(false, 'SIGNE')];
  assert.equal(etatCompetence(progressionAvec({ X: t }), 'X').maitrisee, false);
});

test('etatCompetence : une erreur de calcul, ou sans code, n’empêche pas la maîtrise', () => {
  for (const code of ['CALCUL', null, undefined]) {
    const t = [...justes(9), { ...tentative(false), code }];
    assert.equal(etatCompetence(progressionAvec({ X: t }), 'X').maitrisee, true, String(code));
  }
  assert.deepEqual([...CODES_GENERIQUES], ['CALCUL', null, undefined]);
});

// ── Le poids et le rappel espacé ──────────────────────────────────────────────

test('poidsCompetence : une compétence fragile pèse 1 − taux + le plancher', () => {
  const t = [...justes(3), tentative(false, 'SIGNE')]; // taux 0,75
  assert.equal(poidsCompetence(progressionAvec({ X: t }), 'X', INSTANT_LUNDI), 1 - 0.75 + CONFIG.POIDS_PLANCHER);
  assert.equal(poidsCompetence(progressionAvec(), 'Y', INSTANT_LUNDI), 1 + CONFIG.POIDS_PLANCHER); // jamais vue
});

test('poidsCompetence : maîtrisée, elle revient doucement, par paliers de trois jours, jusqu’au plafond', () => {
  const p = progressionAvec({ X: justes(10) });
  const apres = (jours) => poidsCompetence(p, 'X', INSTANT_LUNDI + jours * JOUR_MS);
  assert.equal(apres(0), CONFIG.POIDS_RAPPEL);
  assert.equal(apres(2.9), CONFIG.POIDS_RAPPEL);
  assert.equal(apres(3), CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER);
  assert.equal(apres(6), CONFIG.POIDS_RAPPEL + 2 * CONFIG.RAPPEL_PAR_PALIER);
  assert.equal(apres(300), CONFIG.RAPPEL_MAX);
});

test('poidsCompetence : des dates illisibles ne font pas monter le rappel', () => {
  const p = progressionAvec({ X: justes(10, 'pas une date') });
  assert.equal(poidsCompetence(p, 'X', INSTANT_LUNDI + 30 * JOUR_MS), CONFIG.POIDS_RAPPEL);
});

test('poidsCompetence : sans l’instant présent, le cœur s’arrête au lieu de calculer à vide', () => {
  const p = progressionAvec({ X: justes(10) });
  for (const mauvais of [undefined, null, 'lundi', Number.NaN]) {
    assert.throws(() => poidsCompetence(p, 'X', mauvais), { name: 'TypeError', message: /instant présent/ }, String(mauvais));
  }
});

// ── Le tirage pondéré ─────────────────────────────────────────────────────────

test('tirerPondere : le curseur tombe dans l’élément qui le contient', () => {
  const liste = [{ valeur: 'a', poids: 1 }, { valeur: 'b', poids: 3 }];
  // entier(0, 1 000 000) / 1 000 000 × 4 : 0 → 0 ; 250 000 → 1 (encore « a ») ; 250 001 → « b ».
  assert.equal(tirerPondere(hasardDEssai([0]), liste), 'a');
  assert.equal(tirerPondere(hasardDEssai([250000]), liste), 'a');
  assert.equal(tirerPondere(hasardDEssai([250001]), liste), 'b');
  assert.equal(tirerPondere(hasardDEssai([1000000]), liste), 'b');
});

test('tirerPondere : un seul appel au hasard par tirage', () => {
  const h = hasardDEssai([500000]);
  tirerPondere(h, [{ valeur: 'a', poids: 1 }, { valeur: 'b', poids: 1 }, { valeur: 'c', poids: 1 }]);
  assert.equal(h.appels, 1);
});

// ── Le mode de saisie ─────────────────────────────────────────────────────────

test('modeSouhaite : trous au début, tuiles en progrès, chasse près de la maîtrise', () => {
  const avec = (t) => modeSouhaite(progressionAvec({ X: t }), ['X'], hasardDEssai());
  assert.equal(avec([]), 'trous');
  assert.equal(avec(justes(2)), 'trous'); // moins de MODE_MIN_TENTATIVES tentatives
  assert.equal(avec([...justes(1), tentative(false, 'S'), tentative(false, 'S')]), 'trous'); // taux 1/3
  assert.equal(avec([...justes(2), tentative(false, 'S')]), 'tuiles'); // taux 2/3
  assert.equal(avec([...justes(4), tentative(false, 'S')]), 'chasse'); // taux 0,8
});

test('modeSouhaite : la compétence la plus faible de l’item décide', () => {
  const p = progressionAvec({ FORT: [...justes(4), tentative(false, 'S')], FAIBLE: [tentative(false, 'S'), ...justes(2)] });
  assert.equal(modeSouhaite(p, ['FORT', 'FAIBLE'], hasardDEssai()), 'tuiles');
});

test('modeSouhaite : une compétence maîtrisée tire son mode au hasard, et elle seule consomme le hasard', () => {
  const h = hasardDEssai([2]);
  assert.equal(modeSouhaite(progressionAvec({ X: justes(10) }), ['X'], h), 'chasse');
  assert.equal(h.appels, 1);
  const h2 = hasardDEssai();
  modeSouhaite(progressionAvec({ X: justes(4) }), ['X'], h2);
  assert.equal(h2.appels, 0); // l'ordre des tirages suivants ne change pas
});

test('modeSouhaite : un item sans compétence est une erreur de programme', () => {
  assert.throws(() => modeSouhaite(progressionAvec(), [], hasardDEssai()), TypeError);
});

test('modeAdmis : on descend l’échelle jusqu’à un mode admis', () => {
  assert.equal(modeAdmis(MODES, 'chasse'), 'chasse');
  assert.equal(modeAdmis(['trous', 'chasse'], 'tuiles'), 'trous');
  assert.equal(modeAdmis(['trous', 'tuiles'], 'chasse'), 'tuiles');
  assert.equal(modeAdmis(['trous'], 'chasse'), 'trous');
});

test('modeAdmis : si rien en dessous n’est admis, le premier mode admis', () => {
  assert.equal(modeAdmis(['tuiles'], 'trous'), 'tuiles');
  assert.equal(modeAdmis(['chasse', 'tuiles'], 'trous'), 'chasse');
});

// ── L'espacement ──────────────────────────────────────────────────────────────

test('gabaritsEspaces : on écarte les gabarits joués dans les cinq derniers items', () => {
  const candidats = [{ id: 'g1' }, { id: 'g2' }, { id: 'g3' }];
  const historique = [{ gabarit: 'g2' }, { gabarit: 'x' }, { gabarit: 'x' }, { gabarit: 'x' }, { gabarit: 'x' }, { gabarit: 'g1' }];
  // g2 est sorti des cinq derniers ; g1 y est encore.
  assert.deepEqual(gabaritsEspaces(candidats, historique).map((g) => g.id), ['g2', 'g3']);
});

test('gabaritsEspaces : plutôt une répétition que rien', () => {
  const candidats = [{ id: 'g1' }];
  assert.deepEqual(gabaritsEspaces(candidats, [{ gabarit: 'g1' }]), candidats);
});

test('dejaTire : mêmes gabarit et coefficients dans les vingt derniers items', () => {
  const item = { gabarit: 'g1', coefficients: { a: 2, b: 3 } };
  assert.equal(dejaTire([{ gabarit: 'g1', coefficients: { a: 2, b: 3 } }], item), true);
  assert.equal(dejaTire([{ gabarit: 'g1', coefficients: { a: 2, b: 4 } }], item), false);
  assert.equal(dejaTire([{ gabarit: 'g2', coefficients: { a: 2, b: 3 } }], item), false);
  const ancien = [{ gabarit: 'g1', coefficients: { a: 2, b: 3 } }, ...Array.from({ length: 20 }, () => ({ gabarit: 'x', coefficients: {} }))];
  assert.equal(dejaTire(ancien, item), false); // sorti des vingt derniers
});

// ── L'enregistrement d'une réponse ────────────────────────────────────────────

test('enregistrerTentative : une réponse fausse range son code, partout où l’item compte', () => {
  const p = progressionAvec();
  const item = { gabarit: 'g1', coefficients: { a: 1 }, competences: ['X', 'Y'], mode: 'tuiles' };
  const rendu = enregistrerTentative(p, item, { juste: false, code: 'SIGNE' }, 1500, LUNDI);
  assert.equal(rendu, p); // modifiée sur place, et rendue
  const attendue = { juste: false, code: 'SIGNE', temps: 1500, mode: 'tuiles', date: LUNDI, forme: 'nue' };
  assert.deepEqual(p.competences.X.tentatives, [attendue]);
  assert.deepEqual(p.competences.Y.tentatives, [attendue]);
  assert.deepEqual(p.historique, [{ gabarit: 'g1', coefficients: { a: 1 }, juste: false, code: 'SIGNE', temps: 1500, date: LUNDI, forme: 'nue' }]);
  assert.equal(p.serie, 0);
});

test('enregistrerTentative : une réponse juste n’a pas de code, et allonge la série', () => {
  const p = progressionAvec();
  p.serie = 4;
  enregistrerTentative(p, { gabarit: 'g', coefficients: {}, competences: ['X'], mode: 'trous' }, { juste: true, code: 'IGNORE' }, 800, LUNDI);
  assert.equal(p.competences.X.tentatives[0].code, null);
  assert.equal(p.serie, 5);
});

test('enregistrerTentative : la forme habillée, le modèle et l’exercice d’un item de physique', () => {
  const p = progressionAvec();
  const item = { gabarit: 'g', coefficients: {}, competences: ['X'], mode: 'trous', habille: true, modele: 'chute_libre', exercice: 'E1' };
  enregistrerTentative(p, item, { juste: true }, 900, LUNDI);
  assert.deepEqual(p.competences.X.tentatives[0], { juste: true, code: null, temps: 900, mode: 'trous', date: LUNDI, forme: 'habillee', modele: 'chute_libre', exercice: 'E1' });
  assert.equal(p.historique[0].modele, 'chute_libre');
});

test('enregistrerTentative : la fenêtre garde les dix dernières, l’historique les deux cents derniers', () => {
  const p = progressionAvec({ X: justes(10) });
  p.historique = Array.from({ length: 200 }, (_, i) => ({ gabarit: `h${i}` }));
  enregistrerTentative(p, { gabarit: 'neuf', coefficients: {}, competences: ['X'], mode: 'trous' }, { juste: false, code: 'S' }, 1, LUNDI);
  assert.equal(p.competences.X.tentatives.length, CONFIG.TAILLE_FENETRE);
  assert.equal(p.competences.X.tentatives.at(-1).juste, false);
  assert.equal(p.historique.length, CONFIG.TAILLE_HISTORIQUE);
  assert.equal(p.historique[0].gabarit, 'h1');
  assert.equal(p.historique.at(-1).gabarit, 'neuf');
});

test('enregistrerTentative : sans date écrite comme le langage les écrit, le cœur s’arrête', () => {
  const item = { gabarit: 'g', coefficients: {}, competences: ['X'], mode: 'trous' };
  for (const mauvaise of [undefined, null, 1765094400000, 'lundi', '2026-12-07']) {
    const p = progressionAvec();
    assert.throws(() => enregistrerTentative(p, item, { juste: true }, 1, mauvaise), { name: 'TypeError', message: /date/ }, String(mauvaise));
    assert.deepEqual(p, progressionAvec(), 'rien n’est écrit avant l’erreur');
  }
});

// ── Les règles du dossier commun, lues sur le texte du fichier ────────────────

test('le cœur suit les règles de commun/ : aucun import, aucune horloge, ni navigateur ni Node', () => {
  const source = readFileSync(new URL('./adaptatif.js', import.meta.url), 'utf8');
  // On retire les commentaires, qui ont le droit de parler de ces choses-là.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const interdits = [
    [/^\s*import\b|\bimport\s*\(|\brequire\s*\(/m, 'un import (règle 2)'],
    [/Date\.now|new Date|Math\.random|performance\.now/, 'l’horloge ou le hasard de la machine (règle 3)'],
    [/\b(window|document|globalThis|process|localStorage|fetch)\b/, 'le navigateur ou Node (règle 2)'],
  ];
  for (const [motif, regle] of interdits) assert.doesNotMatch(code, motif, `commun/adaptatif.js emploie ${regle}`);
});
