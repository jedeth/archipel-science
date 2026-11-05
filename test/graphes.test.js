// test/graphes.test.js — le tableau de valeurs et le graphe SVG, en pur.
//
// Ce que ce test protège : un graphe est une chaîne SVG fabriquée à la main ;
// un point hors du cadre ou une graduation manquante ne planterait pas, il
// tromperait l'élève. On compte donc ce que la chaîne contient.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tableauHtml, grapheSvg } from '../client/js/graphes.js';

test('tableauHtml : en-têtes avec unité, une ligne par couple, nombres à la française', () => {
  const html = tableauHtml({ colonnes: [{ nom: 't', unite: 's' }, { nom: 'v', unite: 'm/s' }], lignes: [[1, 9.8], [2, 19.6]] });
  assert.ok(html.startsWith('<table class="valeurs">'));
  assert.ok(html.includes('<th>t (s)</th><th>v (m/s)</th>'));
  assert.ok(html.includes('<td>1</td><td>9,8</td>'));
  assert.ok(html.includes('<td>2</td><td>19,6</td>'));
  assert.equal((html.match(/<tr>/g) ?? []).length, 3, 'une ligne d’en-tête et deux lignes');
  const sans = tableauHtml({ colonnes: [{ nom: 'x' }, { nom: 'y' }], lignes: [[1, -2]] });
  assert.ok(sans.includes('<th>x</th><th>y</th>') && sans.includes('<td>−2</td>'), 'sans unité, moins typographique');
  assert.ok(tableauHtml({ colonnes: [{ nom: 'a<b' }], lignes: [] }).includes('a&lt;b'), 'échappé');
});

test('grapheSvg : cadre, graduations au pas, étiquettes, un point par couple, droite ou non', () => {
  const svg = grapheSvg({ x: { nom: 't', unite: 's', max: 4, pas: 1 }, y: { nom: 'v', unite: 'm/s', max: 40, pas: 10 }, points: [[1, 9.8], [2, 19.6], [3, 29.4]] });
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 320 240"') && svg.endsWith('</svg>'));
  assert.ok(svg.includes('class="graphe"'));
  assert.equal((svg.match(/<circle /g) ?? []).length, 3, 'trois points');
  assert.equal((svg.match(/class="grille-x"/g) ?? []).length, 5, 'x : 0, 1, 2, 3, 4');
  assert.equal((svg.match(/class="grille-y"/g) ?? []).length, 5, 'y : 0, 10, 20, 30, 40');
  assert.ok(svg.includes('>t (s)<') && svg.includes('>v (m/s)<'), 'les noms des axes');
  assert.ok(svg.includes('>40<') && svg.includes('>4<'), 'les graduations');
  assert.ok(!svg.includes('class="droite"'), 'pas de droite sans la demander');
  const avec = grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', max: 20, pas: 5 }, points: [[1, 5], [2, 8]], droite: { a: 3, b: 2 } });
  assert.ok(avec.includes('class="droite"'));
  // La droite part de x = 0 (pour lire b sur l'axe) et s'arrête au bord du cadre.
  const m = avec.match(/class="droite" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/);
  assert.ok(m, 'une ligne avec ses quatre coordonnées');
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  assert.ok(x1 >= 40 && x2 <= 310 && y1 <= 212 && y2 >= 10, `dans le cadre : ${m[0]}`);
  assert.ok(y1 > y2, 'la droite monte');
});

test('grapheSvg : un point hors de l’échelle lève (c’est une faute de gabarit, pas un dessin faux)', () => {
  assert.throws(() => grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', max: 10, pas: 2 }, points: [[6, 1]] }), /hors/);
  assert.throws(() => grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', max: 10, pas: 2 }, points: [[1, 11]] }), /hors/);
});

test('grapheSvg : une ordonnée négative avec y.min', () => {
  const svg = grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', min: -5, max: 10, pas: 5 }, points: [[1, -2], [4, 7]], droite: { a: 3, b: -5 } });
  assert.equal((svg.match(/class="grille-y"/g) ?? []).length, 4, 'y : −5, 0, 5, 10');
  assert.ok(svg.includes('>−5<'));
  assert.ok(svg.includes('class="axe-x"'), 'l’axe des x se dessine à y = 0, pas en bas');
});

test('grapheSvg : un pas de 1 sur une grande étendue n’étiquette qu’une graduation sur deux ; une droite hors échelle ne se trace pas', () => {
  const svg = grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', min: -10, max: 12, pas: 1 }, points: [[1, 2]] });
  assert.equal((svg.match(/class="grille-y"/g) ?? []).length, 23, 'vingt-trois lignes');
  const etiquettes = [...svg.matchAll(/text-anchor="end">([−\d]+)</g)].map((m) => m[1]);
  assert.equal(etiquettes.length, 12, 'une sur deux : −10, −8, …, 12');
  assert.ok(etiquettes.includes('0') && etiquettes.includes('−10') && etiquettes.includes('12'));
  const horizontale = grapheSvg({ x: { nom: 'x', max: 5, pas: 1 }, y: { nom: 'y', max: 10, pas: 2 }, points: [[1, 2]], droite: { a: 0, b: 20 } });
  assert.ok(!horizontale.includes('class="droite"') && !horizontale.includes('Infinity') && !horizontale.includes('NaN'));
});
