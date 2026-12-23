// commun/devoirs.test.js — compter un devoir, dans l'appli comme dans le jeu (23/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finEcheance, chapitresDuDevoir, reponseDuJeuDansLeDevoir, avancementDuDevoir, nomsDesChapitres } from './devoirs.js';
import { CHAPITRES_DU_MOMENT, COMPETENCES_DES_CHAPITRES, competencesDuChapitre, chapitreParCle } from './chapitres-du-moment.js';
import { enregistrerTentative } from './adaptatif.js';
// Une progression minimale : ce qu'enregistrerTentative lit et écrit.
const creerProgression = () => ({ competences: {}, historique: [], serie: 0 });

const devoir = { id: 'd1', niveaux: [4], competences: null, nombre: 3, creeLe: '2026-12-20T08:00:00.000Z', echeance: '2026-12-27', clos: false };
const ligne = (gabarit, competences, date = '2026-12-21T10:00:00.000Z', juste = true) => ({ gabarit, coefficients: {}, juste, code: juste ? null : 'DP_OUBLIE', temps: 1, date, forme: 'nue', ...(competences ? { competences } : {}) });

test('chaque chapitre a ses compétences du jeu ; une clé inconnue n\'en a pas', () => {
  assert.deepEqual(Object.keys(COMPETENCES_DES_CHAPITRES), CHAPITRES_DU_MOMENT.map((c) => c.cle));
  for (const c of CHAPITRES_DU_MOMENT) assert.ok(competencesDuChapitre(c.cle).length > 0, c.cle);
  assert.deepEqual(competencesDuChapitre('inconnu'), []);
  assert.equal(chapitreParCle('4e-puissances').nom, 'les puissances');
  assert.equal(chapitreParCle('inconnu'), null);
});

test('chapitresDuDevoir : seulement les clés connues ; un devoir d\'avant n\'en a pas', () => {
  assert.deepEqual(chapitresDuDevoir(devoir), []);
  assert.deepEqual(chapitresDuDevoir({ ...devoir, chapitres: ['4e-puissances', 'inconnu'] }), ['4e-puissances']);
  assert.equal(nomsDesChapitres({ ...devoir, chapitres: ['4e-puissances', '2nde-physique'] }), 'les puissances et la physique');
  assert.equal(nomsDesChapitres(devoir), '');
});

test('une réponse du jeu compte par une compétence admise, ou par le chapitre de son gabarit', () => {
  assert.equal(reponseDuJeuDansLeDevoir(devoir, ligne('lit2-carre-plus', ['lit2-carre-plus', 'IR_CARRE_PLUS']), ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']), true);
  assert.equal(reponseDuJeuDansLeDevoir(devoir, ligne('lit2-double', ['lit2-double', 'DOUBLE', 'SIGNE']), ['IR_CARRE_PLUS']), false);
  assert.equal(reponseDuJeuDansLeDevoir(devoir, ligne('lit2-carre-plus', null), ['IR_CARRE_PLUS']), false, 'sans ses compétences, on ne devine pas');
  const chapitre = { ...devoir, niveaux: [], chapitres: ['4e-puissances'] };
  assert.equal(reponseDuJeuDansLeDevoir(chapitre, ligne('pui-valeur', ['pui-valeur']), []), true);
  assert.equal(reponseDuJeuDansLeDevoir(chapitre, ligne('vec-somme', ['vec-somme']), []), false);
});

test('avancementDuDevoir : les lignes du périmètre entre la création et la fin du jour d\'échéance ; les états', () => {
  const dans = (t) => Array.isArray(t.competences) && t.competences.includes('IR_CARRE_PLUS');
  const historique = [
    ligne('lit2-carre-plus', ['lit2-carre-plus', 'IR_CARRE_PLUS'], '2026-12-19T10:00:00.000Z'), // avant le devoir
    ligne('lit2-carre-plus', ['lit2-carre-plus', 'IR_CARRE_PLUS']),
    ligne('lit2-carre-plus', ['lit2-carre-plus', 'IR_CARRE_PLUS'], '2026-12-22T10:00:00.000Z', false),
    ligne('vec-somme', ['vec-somme']),
  ];
  assert.deepEqual(avancementDuDevoir(devoir, historique, Date.parse('2026-12-23T10:00:00'), dans), { fait: 2, justes: 1, erreurs: { DP_OUBLIE: 1 }, etat: 'en cours', faitLe: null });
  assert.equal(avancementDuDevoir(devoir, historique, Date.parse('2026-12-28T10:00:00'), dans).etat, 'en retard');
  assert.equal(avancementDuDevoir({ ...devoir, nombre: 2 }, historique, 0, dans).etat, 'fait');
  assert.equal(avancementDuDevoir({ ...devoir, clos: true }, historique, 0, dans).etat, 'clos');
  const fin = new Date(finEcheance(devoir));
  assert.deepEqual([fin.getDate(), fin.getHours(), fin.getMinutes()], [27, 23, 59]);
});

test('enregistrerTentative : « noterLesCompetences » écrit les compétences dans la ligne d\'historique seulement', () => {
  const p = creerProgression();
  enregistrerTentative(p, { gabarit: 'lit2-carre-plus', coefficients: { a: 1, b: 2 }, competences: ['lit2-carre-plus', 'IR_CARRE_PLUS'], noterLesCompetences: true, mode: 'trous' }, { juste: true }, 900, '2026-12-23T10:00:00.000Z');
  assert.deepEqual(p.historique.at(-1).competences, ['lit2-carre-plus', 'IR_CARRE_PLUS']);
  assert.equal(p.competences.IR_CARRE_PLUS.tentatives[0].competences, undefined, 'pas dans la fenêtre');
  enregistrerTentative(p, { gabarit: 'N4_CARRE_PLUS_DEV', coefficients: {}, competences: ['IR_CARRE_PLUS'], mode: 'trous' }, { juste: true }, 900, '2026-12-23T10:01:00.000Z');
  assert.equal(p.historique.at(-1).competences, undefined, 'une réponse de l\'appli s\'écrit comme avant');
});
