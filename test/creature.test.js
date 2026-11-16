// test/creature.test.js — la créature : stades, mise à jour sans retour, dessin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem, LIBELLES_COMPETENCES } from '../client/js/gabarits.js';
import { CODES_GESTES } from '../client/js/graphe.js';
import { CONFIG, creerProgression, enregistrerTentative } from '../client/js/adaptatif.js';
import {
  NOMS_STADES, TOTAL_CATALOGUE, nombreMaitrisees, stadeCalcule, mettreAJourStade, prochainSeuil,
  dessinerDragon, nomPropre, NOM_PAR_DEFAUT,
  corpsDragon,
} from '../client/js/creature.js';

/** Maîtrise une compétence : dix réussites sur un gabarit qui la porte. */
function maitriser(progression, idGabarit, coefficients) {
  const item = construireItem(idGabarit, coefficients);
  for (let i = 0; i < 10; i++) enregistrerTentative(progression, item, { juste: true }, 500);
}

test('le catalogue compte dix-huit gestes : onze d’algèbre, cinq de physique, deux de géométrie (tranche 12)', () => {
  assert.equal(TOTAL_CATALOGUE, 18);
  assert.equal(TOTAL_CATALOGUE, CODES_GESTES.length);
  assert.ok(Object.keys(LIBELLES_COMPETENCES).every((c) => CODES_GESTES.includes(c)));
  assert.equal(NOMS_STADES.length, CONFIG.STADES_CREATURE.length);
});

test('stadeCalcule : pour 16 gestes, les seuils tombent à 0, 3, 7, 11, 14, 16', () => {
  const attendu = { 0: 0, 2: 0, 3: 1, 6: 1, 7: 2, 10: 2, 11: 3, 13: 3, 14: 4, 15: 4, 16: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 16), stade, `nb = ${nb}`);
});

test('stadeCalcule : pour 7 compétences, les seuils tombent à 0, 2, 3, 5, 6, 7', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 7), stade, `nb = ${nb}`);
});

test('stadeCalcule : pour 11 compétences, 0, 2, 5, 8, 10, 11', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 4: 1, 5: 2, 7: 2, 8: 3, 9: 3, 10: 4, 11: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 11), stade, `nb = ${nb}`);
  assert.equal(stadeCalcule(0, 0), 0, 'catalogue vide');
});

test('nombreMaitrisees compte les compétences maîtrisées du catalogue', () => {
  const p = creerProgression();
  assert.equal(nombreMaitrisees(p), 0);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }); // DIST et SIGNE
  assert.equal(nombreMaitrisees(p), 2);
});

test('mettreAJourStade monte une fois, puis ne bouge plus', () => {
  const p = creerProgression();
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }); // DIST et SIGNE : 2 sur 16, pas encore le stade 1
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  maitriser(p, 'N3_FACT_X', { a: 3, b: 4 });          // FACT_COMMUN : 3 sur 16, le stade 1
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: true });
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.equal(p.creature.stade, 1);
});

test('jamais en arrière : une compétence perdue ne fait pas redescendre (Review Focus 2)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  maitriser(p, 'N3_FACT_X', { a: 3, b: 4 });
  mettreAJourStade(p);
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < 5; i++) enregistrerTentative(p, item, { juste: false, code: 'SIGNE_MANGE' }, 500);
  assert.equal(nombreMaitrisees(p), 1); // FACT_COMMUN reste
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.ok(prochainSeuil(p) >= 1);
});

test('jamais en arrière : un catalogue qui grandit ne fait pas redescendre (Review Focus 5)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.equal(mettreAJourStade(p, 7).stade, 1);
  // Avec 11 compétences, 2 maîtrisées valent encore le stade 1 ; avec 20, le stade 0 : le stade reste.
  assert.deepEqual(mettreAJourStade(p, 20), { stade: 1, evolue: false });
  const q = creerProgression();
  q.creature = { nom: 'Zog', stade: 5 };
  assert.deepEqual(mettreAJourStade(q, 11), { stade: 5, evolue: false });
});

test('mettreAJourStade ajoute le champ creature s’il manque (Review Focus 1)', () => {
  const p = creerProgression();
  delete p.creature;
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  assert.deepEqual(p.creature, { nom: null, stade: 0 });
});

test('prochainSeuil : ce qu’il manque pour le stade suivant, null au dernier', () => {
  const p = creerProgression();
  assert.equal(prochainSeuil(p, 7), 2);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  mettreAJourStade(p, 7);
  assert.equal(prochainSeuil(p, 7), 1); // stade 2 à 3 compétences
  p.creature.stade = 5;
  assert.equal(prochainSeuil(p, 7), null);
});

// ── Le dessin ───────────────────────────────────────────────────────────────

const classes = (svg) => [...svg.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' '));

test('dessinerDragon : un SVG accessible, avec le nom et le stade', () => {
  const svg = dessinerDragon(3, { nom: 'Zogzog' });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('viewBox="0 0 120 120"'));
  assert.ok(svg.includes('role="img"'));
  assert.ok(svg.includes('aria-label="Zogzog, jeune dragon"'));
  assert.ok(svg.includes('class="creature"'));
  assert.ok(dessinerDragon(3, { nom: 'Zogzog', respire: true }).includes('class="creature respire"'));
});

test('dessinerDragon : chaque stade a ses éléments', () => {
  const c0 = classes(dessinerDragon(0));
  assert.ok(c0.includes('coquille') && !c0.includes('oeil'), 'œuf sans yeux');
  const c1 = classes(dessinerDragon(1));
  assert.ok(c1.includes('oeil') && c1.includes('coquille') && !c1.includes('aile'));
  const c2 = classes(dessinerDragon(2));
  assert.ok(c2.includes('oeil') && c2.includes('queue') && !c2.includes('aile') && !c2.includes('corne'));
  const c3 = classes(dessinerDragon(3));
  assert.ok(c3.includes('aile') && !c3.includes('corne'));
  const c4 = classes(dessinerDragon(4));
  assert.ok(c4.includes('corne') && c4.includes('pique') && !c4.includes('flamme'));
  const c5 = classes(dessinerDragon(5));
  assert.ok(c5.includes('flamme') && c5.includes('couronne') && c5.includes('lueur'));
});

test('dessinerDragon : stade hors bornes ramené, nom vide remplacé (Review Focus 4)', () => {
  assert.ok(dessinerDragon(-1).includes('aria-label="ton dragon, œuf"'));
  assert.ok(dessinerDragon(9).includes('aria-label="ton dragon, dragon accompli"'));
  assert.ok(dessinerDragon(2, { nom: '   ' }).includes(`aria-label="${NOM_PAR_DEFAUT}, petit dragon"`));
  assert.equal(nomPropre('  Zog  '), 'Zog');
  assert.equal(nomPropre(''), NOM_PAR_DEFAUT);
  assert.equal(nomPropre(null), NOM_PAR_DEFAUT);
  assert.equal(nomPropre('a'.repeat(40)).length, 24);
  assert.ok(!dessinerDragon(2, { nom: '<b>x</b>' }).includes('<b>'), 'le nom est échappé');
});

test('un champ creature partiel ou retouché est remis d’aplomb (relecture)', () => {
  // { nom } sans stade : le dragon doit pouvoir évoluer et prochainSeuil rester un nombre.
  const p = creerProgression();
  p.creature = { nom: 'Zog' };
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  assert.equal(p.creature.nom, 'Zog');
  assert.equal(prochainSeuil(p, 7), 2);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  maitriser(p, 'N3_FACT_X', { a: 3, b: 4 }); // 3 sur 16 : le stade 1
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: true });
  // Un stade qui n'est pas un entier de 0 à 5 est ramené dans les bornes.
  const q = creerProgression();
  q.creature = { nom: 'Zog', stade: 'x' };
  assert.equal(mettreAJourStade(q).stade, 0);
  const r = creerProgression();
  r.creature = { nom: 42, stade: 9 };
  assert.equal(mettreAJourStade(r).stade, 5);
  assert.equal(prochainSeuil(r), null);
  assert.equal(r.creature.nom, null, 'un nom qui n’est pas une chaîne redevient null');
});

test('corpsDragon : le contenu du dragon, sans l’enveloppe svg, réutilisable dans une scène', () => {
  for (const stade of [0, 1, 2, 5]) {
    const corps = corpsDragon(stade);
    assert.ok(!corps.includes('<svg'), 'pas d’enveloppe');
    assert.ok(dessinerDragon(stade).includes(corps), 'dessinerDragon l’enveloppe tel quel');
  }
});
