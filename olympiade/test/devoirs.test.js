// test/devoirs.test.js — l'avancement d'un devoir, calculé depuis l'historique.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression } from '../client/js/adaptatif.js';
import { dansPerimetre, finEcheance, avancement, libelleDevoir, libellePerimetre } from '../client/js/devoirs.js';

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

test('avancement : items du périmètre entre la création et la fin de l’échéance ; états', () => {
  const p = creerProgression();
  p.historique = [
    t('N3_FACT_K', '2026-10-10T17:00:00.000Z'),         // avant la création : non compté
    t('N3_FACT_X', '2026-10-11T10:00:00.000Z'),
    t('N1_DIST_DEV', '2026-10-11T10:05:00.000Z'),       // hors périmètre
    t('N3_FACT_KX', '2026-10-12T10:00:00.000Z', false, 'FACT_RESTE_FAUX'),
    t('N3_FACT_K', new Date(finEcheance(devoir) - 60000).toISOString()), // le soir de l'échéance : compté
    t('N3_FACT_K', new Date(finEcheance(devoir) + 60000).toISOString()), // le lendemain : non
  ];
  const enCours = avancement(devoir, p, Date.parse('2026-10-12T12:00:00'));
  assert.deepEqual(enCours, { fait: 3, justes: 2, erreurs: { FACT_RESTE_FAUX: 1 }, etat: 'fait' });
  const pasFini = avancement({ ...devoir, nombre: 5 }, p, Date.parse('2026-10-12T12:00:00'));
  assert.equal(pasFini.etat, 'en cours');
  assert.equal(avancement({ ...devoir, nombre: 5 }, p, finEcheance(devoir) + 1).etat, 'en retard');
  assert.equal(avancement({ ...devoir, clos: true }, p, Date.parse('2026-10-12T12:00:00')).etat, 'clos');
  assert.deepEqual(avancement(devoir, creerProgression(), 0), { fait: 0, justes: 0, erreurs: {}, etat: 'en cours' }, 'historique vide (Review Focus 4)');
});

test('libelleDevoir et libellePerimetre', () => {
  assert.equal(libellePerimetre(devoir), 'Niveau 3');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2, 7] }), 'Niveaux 1, 2 et bonus');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2], competences: ['SIGNE'] }), 'Niveaux 1 et 2 (le signe devant la parenthèse)');
  assert.equal(libelleDevoir(devoir), 'Niveau 3 · 3 exercices avant le samedi 17 octobre');
  assert.equal(libelleDevoir({ ...devoir, nombre: 1 }), 'Niveau 3 · 1 exercice avant le samedi 17 octobre');
});
