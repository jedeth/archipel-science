// reunirReponses (tranche E2, relecture, 10/12/2026) : quand deux copies d'une progression ont
// divergé (l'appli et « Ma séance » du jeu dans deux onglets, deux appareils, une copie restée
// hors ligne), chacune reçoit les réponses de l'autre. Avant, la plus récente gagnait tout, et
// les réponses de l'autre étaient perdues.
// Une réponse effacée par le parent (réinitialisation) ou par une remise à neuf ne revient pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reunirReponses, creerProgression, CONFIG } from '../client/js/adaptatif.js';

// Une réponse, rangée comme l'engin la range : dans la fenêtre de chaque compétence de l'item,
// et dans l'historique.
function repondre(p, { gabarit, competences, juste = true, date, temps = 5000 }) {
  const tentative = { juste, code: juste ? null : 'CALCUL', temps, mode: 'trous', date, forme: 'nue' };
  for (const code of competences) {
    p.competences[code] ??= { tentatives: [] };
    p.competences[code].tentatives.push({ ...tentative });
  }
  p.historique.push({ gabarit, coefficients: { a: 1 }, juste, code: tentative.code, temps, date, forme: 'nue' });
  p.serie = juste ? p.serie + 1 : 0;
}
const minute = (m) => new Date(Date.UTC(2026, 11, 10, 8, m)).toISOString();
const DIST = { gabarit: 'N1_DIST_DEV', competences: ['DIST', 'SIGNE'] };
const VEC = { gabarit: 'vec-milieu', competences: ['vec-milieu'] };

// Une copie commune, puis deux suites différentes.
function deuxCopies() {
  const commune = creerProgression();
  repondre(commune, { ...DIST, date: minute(0) });
  const appli = structuredClone(commune);
  const jeu = structuredClone(commune);
  repondre(appli, { ...DIST, juste: false, date: minute(5) });
  repondre(jeu, { ...VEC, date: minute(3) });
  repondre(jeu, { ...VEC, date: minute(4) });
  return { appli, jeu };
}

test('chaque copie reçoit les réponses que l’autre a de plus, dans l’ordre des dates', () => {
  const { appli, jeu } = deuxCopies();
  assert.equal(reunirReponses(appli, jeu), 2);
  assert.deepEqual(appli.historique.map((t) => `${t.gabarit} ${t.date.slice(14, 16)}`), ['N1_DIST_DEV 00', 'vec-milieu 03', 'vec-milieu 04', 'N1_DIST_DEV 05']);
  assert.equal(appli.competences['vec-milieu'].tentatives.length, 2);
  assert.equal(appli.competences.DIST.tentatives.length, 2);
  const { appli: a2, jeu: j2 } = deuxCopies();
  assert.equal(reunirReponses(j2, a2), 1);
  assert.deepEqual(j2.historique.map((t) => t.date), [minute(0), minute(3), minute(4), minute(5)]);
  assert.deepEqual(j2.competences.SIGNE.tentatives.map((t) => t.juste), [true, false]);
});

test('ce qui est déjà là n’est pas rangé deux fois, et une seconde réunion ne change rien', () => {
  const { appli, jeu } = deuxCopies();
  reunirReponses(appli, jeu);
  const avant = structuredClone(appli);
  assert.equal(reunirReponses(appli, jeu), 0);
  assert.equal(reunirReponses(appli, structuredClone(appli)), 0);
  assert.deepEqual(appli, avant);
});

test('la série est recalculée sur l’historique réuni', () => {
  const { appli, jeu } = deuxCopies();
  assert.equal(appli.serie, 0); // sa dernière réponse est fausse
  assert.equal(jeu.serie, 3);
  reunirReponses(jeu, appli); // la réponse fausse de l'appli est la plus récente
  assert.equal(jeu.serie, 0);
  const commune = creerProgression();
  commune.serie = 250; // une longue série, plus longue que l'historique
  repondre(commune, { ...VEC, date: minute(1) });
  const autre = structuredClone(commune);
  repondre(autre, { ...VEC, date: minute(2) });
  reunirReponses(commune, autre);
  assert.equal(commune.serie, 252, 'tout l’historique est juste : la série la plus longue des deux reste');
});

test('les fenêtres gardent les dix dernières réponses, l’historique les deux cents dernières', () => {
  const p = creerProgression();
  const autre = creerProgression();
  for (let i = 0; i < 8; i += 1) repondre(p, { ...VEC, date: minute(2 * i) });
  for (let i = 0; i < 8; i += 1) repondre(autre, { ...VEC, date: minute(2 * i + 1) });
  reunirReponses(p, autre);
  const fenetre = p.competences['vec-milieu'].tentatives.map((t) => t.date);
  assert.equal(fenetre.length, CONFIG.TAILLE_FENETRE);
  assert.deepEqual(fenetre, [...fenetre].sort());
  assert.equal(fenetre.at(-1), minute(15));
  const longue = creerProgression();
  const autreLongue = creerProgression();
  for (let i = 0; i < 150; i += 1) repondre(longue, { ...VEC, date: new Date(Date.UTC(2026, 11, 10, 8, 0, 2 * i)).toISOString() });
  for (let i = 0; i < 150; i += 1) repondre(autreLongue, { ...VEC, date: new Date(Date.UTC(2026, 11, 10, 8, 0, 2 * i + 1)).toISOString() });
  reunirReponses(longue, autreLongue);
  assert.equal(longue.historique.length, CONFIG.TAILLE_HISTORIQUE);
  assert.equal(longue.historique.at(-1).date, new Date(Date.UTC(2026, 11, 10, 8, 0, 299)).toISOString());
});

test('une réponse effacée par le parent (tout) ne revient pas, une réponse d’après reste', () => {
  const { appli, jeu } = deuxCopies();
  // Le parent a tout réinitialisé à 8 h 04 ; le serveur porte la marque, la copie de l'appli non.
  const serveur = { ...creerProgression(), effacements: { tout: minute(4) } };
  repondre(serveur, { ...VEC, date: minute(6) });
  assert.equal(reunirReponses(serveur, appli), 1, 'seule la réponse de 8 h 05 revient');
  assert.deepEqual(serveur.historique.map((t) => t.date), [minute(5), minute(6)]);
  // Dans l'autre sens : la copie périmée apprend l'effacement, et perd ce qui est d'avant.
  reunirReponses(jeu, serveur);
  assert.deepEqual(jeu.historique.map((t) => t.date), [minute(4), minute(5), minute(6)]);
  assert.equal(jeu.effacements.tout, minute(4));
  assert.ok(Object.values(jeu.competences).every((c) => c.tentatives.every((t) => t.date >= minute(4))));
});

test('une compétence réinitialisée par le parent ne retrouve pas ses vieilles réponses', () => {
  const { appli } = deuxCopies();
  const serveur = structuredClone(appli);
  // Le parent réinitialise DIST à 8 h 06 : le serveur retire la compétence et les items qui l'entraînent.
  delete serveur.competences.DIST;
  serveur.historique = serveur.historique.filter((t) => t.gabarit !== 'N1_DIST_DEV');
  serveur.effacements = { competences: { DIST: minute(6) } };
  repondre(serveur, { ...VEC, date: minute(7) });
  assert.equal(reunirReponses(serveur, appli), 0);
  assert.equal(serveur.competences.DIST, undefined);
  assert.ok(!serveur.historique.some((t) => t.gabarit === 'N1_DIST_DEV'));
  // SIGNE, entraînée par les mêmes items mais pas réinitialisée, garde ses réponses du serveur.
  assert.equal(serveur.competences.SIGNE.tentatives.length, 2);
});

test('une remise à neuf (neuveDepuis) vaut un effacement de tout ce qui précède', () => {
  const { appli } = deuxCopies();
  const neuve = { ...creerProgression(), neuveDepuis: minute(30) };
  assert.equal(reunirReponses(neuve, appli), 0);
  assert.deepEqual(neuve.historique, []);
});

test('les marques d’effacement des deux copies sont réunies (la plus récente pour chaque clé)', () => {
  const p = { ...creerProgression(), effacements: { tout: minute(1), competences: { DIST: minute(9) } } };
  const autre = { ...creerProgression(), effacements: { tout: minute(3), competences: { SIGNE: minute(2), DIST: minute(4) } } };
  reunirReponses(p, autre);
  assert.deepEqual(p.effacements, { tout: minute(3), competences: { DIST: minute(9), SIGNE: minute(2) } });
  const sans = creerProgression();
  reunirReponses(sans, creerProgression());
  assert.equal('effacements' in sans, false, 'pas de marque : pas de champ');
});

test('une copie abîmée ou d’une autre forme n’apporte rien et ne casse rien', () => {
  const { appli } = deuxCopies();
  const avant = structuredClone(appli);
  for (const abime of [null, undefined, 3, 'texte', [], {}, { competences: [], historique: [] }, { competences: {}, historique: {} },
    { competences: { DIST: 'abîmée', ['__proto__']: { tentatives: [{ date: minute(9), juste: true }] } }, historique: [null, 3, { gabarit: 'x' }] },
    { competences: { DIST: { tentatives: [null, 'x', { juste: true }] } }, historique: [{ gabarit: 'N1_DIST_DEV', juste: true, date: 42 }] },
    { ...creerProgression(), effacements: 'abîmé' }, { ...creerProgression(), effacements: { tout: 42, competences: [] } }]) {
    assert.equal(reunirReponses(appli, abime), 0, JSON.stringify(abime));
  }
  assert.deepEqual(appli, avant);
  assert.equal(Object.getPrototypeOf(appli.competences), Object.prototype, 'aucune clé « __proto__ » recopiée');
});

test('une réponse sans date (très ancienne) reste où elle est, et ne passe jamais d’une copie à l’autre', () => {
  const p = creerProgression();
  p.historique.push({ gabarit: 'N1_DIST_DEV', juste: true });
  p.competences.DIST = { tentatives: [{ juste: true }] };
  const autre = creerProgression();
  autre.historique.push({ gabarit: 'N1_SIGNE_DEV', juste: true });
  autre.competences.SIGNE = { tentatives: [{ juste: true }] };
  assert.equal(reunirReponses(p, autre), 0);
  assert.deepEqual(p.historique, [{ gabarit: 'N1_DIST_DEV', juste: true }]);
  assert.deepEqual(p.competences.DIST.tentatives, [{ juste: true }]);
  assert.equal(p.competences.SIGNE, undefined);
});
