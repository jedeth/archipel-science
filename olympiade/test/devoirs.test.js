// test/devoirs.test.js — l'avancement d'un devoir, calculé depuis l'historique.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression } from '../client/js/adaptatif.js';
import { dansPerimetre, finEcheance, avancement, libelleDevoir, libellePerimetre, competencesAdmises, seFaitDansLAppli } from '../client/js/devoirs.js';

const t = (gabarit, date, juste = true, code = null) => ({ gabarit, coefficients: {}, juste, code, temps: 1000, date });
const devoir = { id: 'd1', niveaux: [3], competences: null, nombre: 3, creeLe: '2026-10-10T18:00:00.000Z', echeance: '2026-10-17', clos: false };

test('dansPerimetre : par le niveau du gabarit, puis par les compétences si elles sont données', () => {
  assert.equal(dansPerimetre(devoir, t('N3_FACT_K', 'x')), true);
  assert.equal(dansPerimetre(devoir, t('N1_DIST_DEV', 'x')), false);
  assert.equal(dansPerimetre(devoir, t('INCONNU', 'x')), false);
  const signe = { ...devoir, niveaux: [1, 2], competences: ['SIGNE'] };
  assert.equal(dansPerimetre(signe, t('N1_SIGNE_DEV', 'x')), true);
  const double = { ...devoir, niveaux: [1, 2], competences: ['DOUBLE'] };
  assert.equal(dansPerimetre(double, t('N1_DIST_DEV', 'x')), false, 'DIST et SIGNE seuls : hors périmètre');
  assert.equal(dansPerimetre(double, t('N2_DOUBLE_DEV', 'x')), true);
});

test('finEcheance : la fin du jour d’échéance, en heure locale (Review Focus 2)', () => {
  const fin = finEcheance(devoir);
  const d = new Date(fin);
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], [2026, 9, 17, 23, 59]);
  assert.ok(fin > Date.parse('2026-10-17T12:00:00'), 'midi local du 17 est avant la fin');
});

test('avancement : items du périmètre depuis la création, même après l’échéance (23/12/2026 : un devoir en retard se fait encore) ; états', () => {
  const p = creerProgression();
  p.historique = [
    t('N3_FACT_K', '2026-10-10T17:00:00.000Z'),         // avant la création : non compté
    t('N3_FACT_X', '2026-10-11T10:00:00.000Z'),
    t('N1_DIST_DEV', '2026-10-11T10:05:00.000Z'),       // hors périmètre
    t('N3_FACT_KX', '2026-10-12T10:00:00.000Z', false, 'FACT_RESTE_FAUX'),
    t('N3_FACT_K', new Date(finEcheance(devoir) - 60000).toISOString()), // le soir de l'échéance : compté
    t('N3_FACT_K', new Date(finEcheance(devoir) + 60000).toISOString()), // le lendemain : compté aussi depuis le 23/12/2026
  ];
  const enCours = avancement(devoir, p, Date.parse('2026-10-12T12:00:00'));
  // faitLe (23/12/2026) : la date de la réponse qui a atteint le quota (la troisième du périmètre).
  assert.deepEqual(enCours, { fait: 4, justes: 3, erreurs: { FACT_RESTE_FAUX: 1 }, etat: 'fait', faitLe: new Date(finEcheance(devoir) - 60000).toISOString() });
  const pasFini = avancement({ ...devoir, nombre: 6 }, p, Date.parse('2026-10-12T12:00:00'));
  assert.equal(pasFini.etat, 'en cours');
  assert.equal(avancement({ ...devoir, nombre: 6 }, p, finEcheance(devoir) + 1).etat, 'en retard');
  assert.equal(avancement({ ...devoir, clos: true }, p, Date.parse('2026-10-12T12:00:00')).etat, 'clos');
  assert.deepEqual(avancement(devoir, creerProgression(), 0), { fait: 0, justes: 0, erreurs: {}, etat: 'en cours', faitLe: null }, 'historique vide (Review Focus 4)');
});

test('libelleDevoir et libellePerimetre', () => {
  assert.equal(libellePerimetre(devoir), 'Niveau 3');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2, 7] }), 'Niveaux 1, 2 et bonus');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2], competences: ['SIGNE'] }), 'Niveaux 1 et 2 (le signe devant la parenthèse)');
  assert.equal(libelleDevoir(devoir), 'Niveau 3 · 3 exercices avant le samedi 17 octobre');
  assert.equal(libelleDevoir({ ...devoir, nombre: 1 }), 'Niveau 3 · 1 exercice avant le samedi 17 octobre');
});

// ── 23/12/2026 : les devoirs dans le jeu ──────────────────────────────────────────────────────────
test('une réponse du jeu compte : par ses compétences (niveaux) ou par son gabarit (chapitres)', () => {
  const jeu = (gabarit, competences) => ({ ...t(gabarit, 'x'), competences });
  assert.equal(dansPerimetre(devoir, jeu('lit2-facteur', ['lit2-facteur', 'FACT_COMMUN'])), true, 'niveau 3 : FACT_COMMUN');
  assert.equal(dansPerimetre(devoir, jeu('lit2-double', ['lit2-double', 'DOUBLE', 'SIGNE'])), false);
  assert.equal(dansPerimetre(devoir, t('lit2-facteur', 'x')), false, 'une réponse du jeu d’avant, sans ses compétences : on ne devine pas');
  const chapitres = { ...devoir, niveaux: [], chapitres: ['4e-puissances'] };
  assert.equal(dansPerimetre(chapitres, jeu('pui-valeur', ['pui-valeur'])), true);
  assert.equal(dansPerimetre(chapitres, t('N3_FACT_K', 'x')), false, 'une réponse de l’appli ne compte pas pour un chapitre');
});

test('competencesAdmises, libellé avec chapitres, et un devoir de chapitres seuls se fait dans le jeu', () => {
  assert.deepEqual(competencesAdmises({ niveaux: [1, 2] }), ['DIST', 'SIGNE', 'DOUBLE']);
  assert.deepEqual(competencesAdmises({ niveaux: [1, 2], competences: ['SIGNE'] }), ['SIGNE']);
  assert.deepEqual(competencesAdmises({ niveaux: [], chapitres: ['4e-puissances'] }), []);
  assert.equal(libellePerimetre({ niveaux: [], chapitres: ['4e-puissances', '4e-triangles'] }), 'Les puissances et Pythagore');
  assert.equal(libellePerimetre({ niveaux: [3], competences: null, chapitres: ['2nde-physique'] }), 'Niveau 3 ; La physique');
  assert.equal(seFaitDansLAppli({ niveaux: [], chapitres: ['4e-puissances'] }), false);
  assert.equal(seFaitDansLAppli(devoir), true);
});
