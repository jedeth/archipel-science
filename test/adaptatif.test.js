// test/adaptatif.test.js — l'engin : fenêtre, maîtrise, déblocage, tirage, bilan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { construireItem, GABARITS } from '../client/js/gabarits.js';
import {
  CONFIG, creerProgression, etatCompetence, niveauxDebloques, choisirItem, enregistrerTentative, bilanSession,
} from '../client/js/adaptatif.js';

/** Enregistre n tentatives justes ou fausses sur un item du niveau 1. */
function jouer(progression, n, juste, code = null) {
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < n; i++) {
    enregistrerTentative(progression, item, juste ? { juste: true } : { juste: false, code }, 1000);
  }
}

test('une progression neuve', () => {
  const p = creerProgression();
  assert.equal(p.version, 1);
  assert.equal(p.nomApp, null);
  assert.equal(p.serie, 0);
  assert.deepEqual(p.competences, {});
  assert.deepEqual(p.historique, []);
  assert.deepEqual(niveauxDebloques(p), [1]);
  assert.deepEqual(etatCompetence(p, 'DIST'), { taux: 0, maitrisee: false, nbTentatives: 0 });
});

test('enregistrerTentative remplit la fenêtre, l’historique et la série', () => {
  const p = creerProgression();
  jouer(p, 3, true);
  assert.equal(p.serie, 3);
  assert.equal(p.competences.DIST.tentatives.length, 3);
  assert.equal(p.competences.SIGNE.tentatives.length, 3);
  assert.equal(p.historique.length, 3);
  assert.equal(p.historique[0].gabarit, 'N1_DIST_DEV');
  assert.deepEqual(p.historique[0].coefficients, { k: 2, a: 3, b: 4 });
  jouer(p, 1, false, 'SIGNE_MANGE');
  assert.equal(p.serie, 0);
  assert.equal(p.competences.DIST.tentatives.at(-1).code, 'SIGNE_MANGE');
});

test('la fenêtre glissante est bornée', () => {
  const p = creerProgression();
  jouer(p, CONFIG.TAILLE_FENETRE + 5, true);
  assert.equal(p.competences.DIST.tentatives.length, CONFIG.TAILLE_FENETRE);
  jouer(p, 300, true);
  assert.equal(p.historique.length, CONFIG.TAILLE_HISTORIQUE);
});

test('maîtrise : seuil de réussites ET aucune erreur nommée récente', () => {
  const p = creerProgression();
  jouer(p, 2, false, 'DIST_PARTIELLE');
  jouer(p, 8, true);
  assert.equal(etatCompetence(p, 'DIST').taux, 0.8);
  assert.ok(etatCompetence(p, 'DIST').maitrisee);
  const q = creerProgression();
  jouer(q, 7, true);
  jouer(q, 1, false, 'DIST_PARTIELLE');
  jouer(q, 2, true);
  assert.ok(!etatCompetence(q, 'DIST').maitrisee, 'erreur nommée dans les 5 dernières');
  const r = creerProgression();
  jouer(r, 1, false, 'CALCUL');
  jouer(r, 9, true);
  assert.ok(etatCompetence(r, 'DIST').maitrisee, 'CALCUL n’est pas une erreur nommée');
});

test('déblocage : le niveau 2 s’ouvre quand DIST et SIGNE sont maîtrisées, et ne se referme pas', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  assert.deepEqual(niveauxDebloques(p), [1, 2]);
  jouer(p, 10, false, 'DIST_PARTIELLE');
  assert.ok(!etatCompetence(p, 'DIST').maitrisee);
  assert.deepEqual(niveauxDebloques(p), [1, 2], 'jamais de reverrouillage');
});

test('choisirItem reste dans les niveaux débloqués et respecte l’espacement', () => {
  const p = creerProgression();
  const h = creerHasard(9);
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h);
    // Cent réponses justes finissent par ouvrir le niveau 2 : l'item doit
    // seulement appartenir à un niveau ouvert.
    assert.ok(niveauxDebloques(p).includes(item.niveau), `niveau ${item.niveau} fermé`);
    const recents = p.historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
    assert.ok(!recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients)), 'mêmes coefficients trop tôt');
    enregistrerTentative(p, item, { juste: true }, 500);
  }
});

test('choisirItem favorise la compétence faible', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST et SIGNE maîtrisées → niveau 2 ouvert, DOUBLE à 0
  const h = creerHasard(10);
  // On n'enregistre rien : les poids restent fixes (DOUBLE à 1,1 ; DIST et SIGNE à 0,1).
  let nbDouble = 0;
  for (let i = 0; i < 100; i++) {
    if (choisirItem(p, h).competences.includes('DOUBLE')) nbDouble++;
  }
  assert.ok(nbDouble > 60, `DOUBLE tirée ${nbDouble} fois sur 100`);
});

test('choisirItem monte les paliers du niveau 4 avec le taux', () => {
  const p = creerProgression();
  // On ouvre tout jusqu'au niveau 4 en maîtrisant les compétences des niveaux 1 à 3.
  for (const id of ['N1_DIST_DEV', 'N2_DOUBLE_DEV', 'N3_FACT_K']) {
    const g = GABARITS.find((x) => x.id === id);
    const item = construireItem(id, g.tirer(creerHasard(1)));
    for (let i = 0; i < 10; i++) enregistrerTentative(p, item, { juste: true }, 500);
  }
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  const h = creerHasard(12);
  const paliers = new Set();
  for (let i = 0; i < 300; i++) {
    const item = choisirItem(p, h);
    if (item.niveau === 4) {
      paliers.add(item.coefficients.second === 'y' ? 3 : item.coefficients.a === 1 ? 1 : 2);
      enregistrerTentative(p, item, { juste: true }, 500);
    }
  }
  assert.ok(paliers.has(1) && paliers.has(3), [...paliers].join());
});

test('bilanSession : phrase et suggestion unique', () => {
  const b = bilanSession([
    { competences: ['DIST', 'SIGNE'], juste: true },
    { competences: ['DIST', 'SIGNE'], juste: false },
    { competences: ['DOUBLE', 'SIGNE'], juste: false },
    { competences: ['DIST', 'SIGNE'], juste: true },
  ]);
  assert.ok(b.phrase.includes('2') && b.phrase.includes('4'));
  assert.equal(b.suggestion, 'DOUBLE');
  assert.ok(b.texteSuggestion.includes('la double distributivité'));
  const parfait = bilanSession([{ competences: ['DIST'], juste: true }]);
  assert.equal(parfait.suggestion, null);
});
