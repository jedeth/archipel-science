// test/fiche.test.js — la fiche du modèle (client/js/fiche.js).
//
// Ce que ce test protège : un échec de lecture ouvre la fiche « à l'endroit
// utile ». Si l'ancre qu'un exercice cite n'existe pas dans le HTML, la fiche
// s'ouvre en haut et l'élève cherche : on vérifie chaque ancre. Et le contenu
// promis par le brief (§6.1) est bien là.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ficheHtml, idAncre } from '../client/js/fiche.js';
import { CHUTE_LIBRE } from '../client/donnees/chute_libre.js';

const html = ficheHtml(CHUTE_LIBRE, { nomDuGeste: (code) => `nom de ${code}` });

test('chaque ancre citée par un exercice existe dans la fiche', () => {
  for (const [id, e] of Object.entries(CHUTE_LIBRE.exercices)) {
    for (const etape of e.etapes.filter((x) => x.type === 'lecture')) {
      assert.ok(html.includes(`id="${idAncre(etape.ancre)}"`), `${id} ${etape.code} : ancre ${etape.ancre}`);
    }
  }
});

test('les trois lois, le calcul de la troisième, le tableau des grandeurs', () => {
  for (const ecriture of ['v = g·t', 'z = ½·g·t²', 'v² = 2·g·z']) assert.ok(html.includes(ecriture), ecriture);
  assert.ok(html.includes('<details><summary>Voir le calcul</summary>'));
  assert.equal((html.match(/<details>/g) ?? []).length, 1, 'seule la troisième loi a un calcul');
  for (const unite of ['<td>s</td>', '<td>m</td>', '<td>m/s</td>', '<td>m/s²</td>']) assert.ok(html.includes(unite), unite);
});

test('les cinq gestes du modèle, en boutons, avec le nom qu’on leur donne', () => {
  for (const code of CHUTE_LIBRE.gestes) {
    assert.ok(html.includes(`data-geste="${code}">nom de ${code}</button>`), code);
  }
});

test('le schéma est dessiné en SVG, avec des classes (pas de couleur en dur)', () => {
  assert.ok(html.includes('<svg class="schema-chute"'));
  assert.ok(!/fill="#|stroke="#/.test(html), 'les couleurs viennent du CSS');
});

test('les textes sont échappés : un « < » dans les données ne casse pas la page', () => {
  const modele = structuredClone(CHUTE_LIBRE);
  modele.fiche.hypotheses = ['v < 300 m/s'];
  assert.ok(ficheHtml(modele).includes('v &lt; 300 m/s'));
});

test('la fiche de Pythagore (tranche 15) : des sections, et chaque ancre citée par un exercice existe', async () => {
  const { PYTHAGORE } = await import('../client/donnees/pythagore.js');
  const fiche = ficheHtml(PYTHAGORE, { nomDuGeste: (c) => c });
  for (const [id, e] of Object.entries(PYTHAGORE.exercices)) {
    for (const etape of e.etapes.filter((x) => x.type === 'lecture')) assert.ok(fiche.includes(`id="${idAncre(etape.ancre)}"`), `${id} : ${etape.ancre}`);
  }
  assert.ok(fiche.includes('BC² = AB² + AC²'));
  for (const code of PYTHAGORE.gestes) assert.ok(fiche.includes(`data-geste="${code}"`), code);
});
