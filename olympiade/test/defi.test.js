// test/defi.test.js — les règles du défi, le record, la scène.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, creerProgression } from '../client/js/adaptatif.js';
import {
  creerDefi, avancer, reussir, rater, reprendre, arreter, secondesParPas, defisDe, estRecord, enregistrerDefi,
  dessinerMonstre, dessinerScene, libelleScene,
} from '../client/js/defi.js';

test('creerDefi : au départ, le monstre est à la distance, rien n’est compté', () => {
  const d = creerDefi(4);
  assert.deepEqual(d, { niveau: 4, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] });
});

test('avancer : un pas à la fois, fini exactement à la distance, jamais au-delà', () => {
  const d = creerDefi(4);
  for (let i = 1; i < CONFIG.DEFI_DISTANCE; i++) {
    avancer(d);
    assert.equal(d.position, i);
    assert.equal(d.fini, false);
  }
  avancer(d);
  assert.equal(d.position, CONFIG.DEFI_DISTANCE);
  assert.equal(d.fini, true);
  avancer(d);
  assert.equal(d.position, CONFIG.DEFI_DISTANCE, 'un défi fini ne bouge plus');
});

test('reussir : recule d’un pas, jamais sous zéro, compte la bonne réponse', () => {
  const d = creerDefi(4);
  reussir(d);
  assert.equal(d.position, 0);
  assert.deepEqual([d.justes, d.items], [1, 1]);
  avancer(d); avancer(d);
  reussir(d);
  assert.equal(d.position, 1);
  assert.equal(d.justes, 2);
});

test('rater gèle sans bouger ni compter de bonne réponse ; avancer ne fait rien gelé ; reprendre dégèle', () => {
  const d = creerDefi(4);
  avancer(d);
  rater(d);
  assert.deepEqual([d.position, d.justes, d.items, d.gele], [1, 0, 1, true]);
  avancer(d);
  assert.equal(d.position, 1, 'le temps est arrêté');
  reprendre(d);
  assert.equal(d.gele, false);
  avancer(d);
  assert.equal(d.position, 2);
});

test('arreter : le défi est fini, le score reste', () => {
  const d = creerDefi(4);
  reussir(d); reussir(d);
  arreter(d);
  assert.equal(d.fini, true);
  assert.equal(d.justes, 2);
  avancer(d);
  assert.equal(d.position, 0);
});

test('secondesParPas : décroît avec les bonnes réponses jusqu’au plancher, jamais en dessous', () => {
  const d = creerDefi(4);
  assert.equal(secondesParPas(d), CONFIG.DEFI_SECONDES_PAR_PAS);
  let precedent = secondesParPas(d);
  for (let i = 0; i < 100; i++) {
    reussir(d);
    const s = secondesParPas(d);
    assert.ok(s <= precedent && s >= CONFIG.DEFI_PLANCHER_SECONDES);
    precedent = s;
  }
  assert.equal(precedent, CONFIG.DEFI_PLANCHER_SECONDES);
});

test('un élève parfait qui répond en deux secondes voit le monstre arriver en un nombre fini d’items', () => {
  // Simulation : à chaque item, le temps avance de 2 s ; chaque pas du
  // monstre survient quand ce temps dépasse le délai courant.
  const d = creerDefi(4);
  let horloge = 0;
  let prochainPas = secondesParPas(d);
  let items = 0;
  while (!d.fini && items < 10000) {
    horloge += 2;
    while (!d.fini && horloge >= prochainPas) { avancer(d); prochainPas += secondesParPas(d); }
    if (!d.fini) { reussir(d); items++; }
  }
  assert.ok(d.fini, `le monstre n’arrive jamais (${items} items)`);
  assert.ok(items > 10 && items < 2000, `arrivé après ${items} items`);
});

test('defisDe : champ absent → vide ; champ abîmé → réparé, record recalculé depuis les parties (Review Focus 5)', () => {
  const p = creerProgression();
  assert.deepEqual(defisDe(p), { records: {}, parties: [] });
  assert.deepEqual(p.defis, { records: {}, parties: [] }, 'posé sur la progression');
  const abime = { ...creerProgression(), defis: { records: '12', parties: [null, 'x', { niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }, { niveau: 4, justes: 'dix' }] } };
  const repare = defisDe(abime);
  assert.deepEqual(repare.parties, [{ niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }]);
  assert.deepEqual(repare.records, { 4: { justes: 7, date: 'd' } });
  const recordsFaux = { ...creerProgression(), defis: { records: { 4: { justes: 'x' }, 5: { justes: 3, date: 'd' } }, parties: [] } };
  assert.deepEqual(defisDe(recordsFaux).records, { 5: { justes: 3, date: 'd' } });
});

test('estRecord et enregistrerDefi : premier record, jamais à la baisse, égalité non record, parties bornées', () => {
  const p = creerProgression();
  const d1 = creerDefi(4); reussir(d1); reussir(d1); arreter(d1);
  assert.equal(estRecord(p, d1), true, 'premier record');
  enregistrerDefi(p, d1, 5000, '2026-10-13T10:00:00.000Z');
  assert.deepEqual(p.defis.records[4], { justes: 2, date: '2026-10-13T10:00:00.000Z' });
  assert.deepEqual(p.defis.parties, [{ niveau: 4, justes: 2, items: 2, duree: 5000, date: '2026-10-13T10:00:00.000Z' }]);
  const d2 = creerDefi(4); reussir(d2); arreter(d2);
  assert.equal(estRecord(p, d2), false);
  enregistrerDefi(p, d2, 3000, 'd2');
  assert.equal(p.defis.records[4].justes, 2, 'jamais à la baisse');
  const d3 = creerDefi(4); reussir(d3); reussir(d3); arreter(d3);
  assert.equal(estRecord(p, d3), false, 'égalité : pas un nouveau record');
  for (let i = 0; i < CONFIG.DEFI_PARTIES_MAX + 5; i++) enregistrerDefi(p, creerDefi(1), 1, `p${i}`);
  assert.equal(p.defis.parties.length, CONFIG.DEFI_PARTIES_MAX);
  assert.equal(p.defis.parties.at(-1).date, `p${CONFIG.DEFI_PARTIES_MAX + 4}`, 'les plus récentes en fin');
  assert.equal(p.version, 2);
});

// ── La scène ────────────────────────────────────────────────────────────────

test('dessinerMonstre : un groupe avec les deux yeux (ouvert, fermé) et le z, prêts à être montrés par classe', () => {
  const m = dessinerMonstre();
  assert.ok(m.startsWith('<g class="monstre'));
  for (const classe of ['oeil-ouvert', 'oeil-ferme', 'zzz', 'corne', 'patte']) assert.ok(m.includes(classe), classe);
});

test('dessinerScene : un SVG accessible, le dragon au stade, le monstre au jalon de sa position (Review Focus 1)', () => {
  const d = creerDefi(4);
  const scene = dessinerScene(d, 3);
  assert.ok(scene.startsWith('<svg class="scene"') && scene.endsWith('</svg>'));
  assert.ok(scene.includes('role="img"'));
  assert.ok(scene.includes(`aria-label="${libelleScene(d)}"`));
  assert.equal((scene.match(/class="jalon"/g) ?? []).length, CONFIG.DEFI_DISTANCE, 'un jalon par pas');
  assert.ok(scene.includes('class="monstre marche"'));
  assert.ok(scene.includes('class="creature dragon-scene"'), 'le dragon est dedans');
  avancer(d); avancer(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre marche"'));
  rater(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre endormi"'));
  reprendre(d);
  for (let i = 0; i < 10; i++) avancer(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre arrive"'));
});

test('libelleScene : la position en pas, le gel, l’arrivée', () => {
  const d = creerDefi(4);
  assert.equal(libelleScene(d), `Le monstre est à ${CONFIG.DEFI_DISTANCE} pas du dragon.`);
  avancer(d);
  assert.equal(libelleScene(d), `Le monstre est à ${CONFIG.DEFI_DISTANCE - 1} pas du dragon.`);
  rater(d);
  assert.equal(libelleScene(d), 'Le temps est arrêté.');
  reprendre(d);
  arreter(d);
  assert.equal(libelleScene(d), 'Partie arrêtée.', 'arrêté par l’élève : le monstre n’est pas arrivé');
  const e = creerDefi(4);
  for (let i = 0; i < CONFIG.DEFI_DISTANCE; i++) avancer(e);
  assert.equal(libelleScene(e), 'Le monstre est arrivé.');
});

test('dessinerScene : une partie arrêtée montre le monstre endormi, pas arrivé', () => {
  const d = creerDefi(4);
  avancer(d);
  arreter(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre endormi"'));
});
