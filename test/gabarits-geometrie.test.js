// test/gabarits-geometrie.test.js — les gabarits de géométrie (Pythagore, tranche 12) et leurs figures.
//
// Ce que ce test protège : sur cent tirages, chaque gabarit fabrique un item
// juste (la bonne réponse est jugée juste), chaque erreur de sa table est
// reconnue sous son code et appartient au registre du geste, et les longueurs
// tombent juste (des entiers : décision du 16/11). Puis ce qui fait la valeur
// pédagogique : l'hypoténuse est toujours en face de l'angle droit, et ce n'est
// pas toujours le même côté ni les mêmes lettres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS_GEOMETRIE, construireItemGeometrie } from '../client/js/gabarits-geometrie.js';
import { tirerItemPhysique } from '../client/js/gabarits-physique.js';
import { diagnostiquer } from '../client/js/erreurs.js';
import { reponseJuste } from '../client/js/natures.js';
import { gesteParCode, verifierRegistre } from '../client/js/graphe.js';
import { triangleRectangle } from '../client/js/figures.js';
import { creerProgression, choisirItemGeste } from '../client/js/adaptatif.js';

test('six gabarits, famille géométrie, chacun d’un seul geste du registre ; le registre est sain', () => {
  assert.deepEqual(GABARITS_GEOMETRIE.map((g) => g.id), ['GN_CARRE_DE', 'GN_RACINE_DE', 'GH_COTE_DU_CARRE', 'GN_PYTHA_EGALITE', 'GN_PYTHA_HYPO', 'GH_PYTHA_HYPO']);
  for (const g of GABARITS_GEOMETRIE) {
    assert.equal(g.famille, 'geometrie', g.id);
    assert.equal(g.competences.length, 1, g.id);
    assert.equal(gesteParCode(g.competences[0]).famille, 'geometrie', g.id);
    assert.equal(g.id.startsWith('GH_'), g.habille, `${g.id} : le préfixe dit la forme`);
    assert.deepEqual(g.modes, ['trous'], `${g.id} : pas de chasse sur un calcul ni sur un choix`);
  }
  assert.deepEqual(verifierRegistre(), []);
});

for (const g of GABARITS_GEOMETRIE) {
  test(`${g.id} : cent tirages sains, chaque erreur nommée`, () => {
    const h = creerHasard(12);
    const codesDuGeste = Object.keys(gesteParCode(g.competences[0]).erreurs);
    for (let i = 0; i < 100; i++) {
      const item = tirerItemPhysique(g, h);
      assert.equal(item.famille, 'geometrie');
      assert.ok(item.enonceHtml.length > 0);
      // Rejouable : le même tirage redonne le même item.
      assert.equal(JSON.stringify(construireItemGeometrie(g.id, item.coefficients)), JSON.stringify(item));
      assert.deepEqual(diagnostiquer(item, reponseJuste(item)), { juste: true }, `${g.id} : l’attendu est juste`);
      if (item.sens === 'calculer') assert.ok(Number.isInteger(item.attendu.valeur) && item.attendu.valeur > 0, `${g.id} : un entier (${item.attendu.valeur})`);
      assert.ok(g.correction(item).length >= 1);
      for (const e of g.erreursConnues(item)) {
        assert.ok(codesDuGeste.includes(e.code), `${g.id} : ${e.code} absent du registre`);
        const v = diagnostiquer(item, e.reponse);
        assert.equal(v.code, e.code, `${g.id} : ${e.code} reconnue`);
        assert.ok(v.message.length > 0);
      }
    }
  });
}

test('l’hypoténuse est en face de l’angle droit, et ni les lettres ni le côté ne sont toujours les mêmes', () => {
  const h = creerHasard(3);
  const egalites = new Set();
  for (let i = 0; i < 200; i++) {
    const item = tirerItemPhysique(GABARITS_GEOMETRIE[3], h); // GN_PYTHA_EGALITE
    const juste = item.options.find((o) => o.code === null).html;
    const droit = item.enonceHtml.match(/rectangle en (\w)/)[1];
    const hyp = juste.split('²')[0];
    assert.ok(!hyp.includes(droit), `${juste} : l’hypoténuse ne passe pas par ${droit}`);
    egalites.add(hyp);
  }
  assert.ok(egalites.size >= 10, `${egalites.size} hypoténuses différentes`);
});

test('erreurs typiques nommées à la main : 5-12-13', () => {
  const item = construireItemGeometrie('GN_PYTHA_HYPO', { jeu: 0, droit: 0, swap: 0, miroir: 0, triplet: 2, sensTriplet: 0 });
  assert.equal(item.etiquette, 'BC =');
  assert.equal(diagnostiquer(item, { valeur: 13 }).juste, true);
  assert.equal(diagnostiquer(item, { valeur: 17 }).code, 'SOMME_DES_COTES');
  assert.equal(diagnostiquer(item, { valeur: 169 }).code, 'RACINE_OUBLIEE');
  assert.equal(diagnostiquer(item, { valeur: 12 }).code, 'CALCUL');
});

test('l’atelier tire les gestes de géométrie, nus d’abord', () => {
  const p = creerProgression();
  const item = choisirItemGeste(p, creerHasard(1), 'G_PYTHA_HYPOTENUSE');
  assert.equal(item.famille, 'geometrie');
  assert.equal(item.habille, false);
});

test('la figure : un triangle, l’angle droit marqué, les trois lettres, les longueurs et le « ? »', () => {
  const svg = triangleRectangle({ droit: 'F', autres: ['E', 'G'], proportions: [8, 6], etiquettes: { EF: '8 cm', FG: '6 cm', EG: '?' } });
  assert.ok(svg.startsWith('<svg class="figure"'));
  assert.ok(svg.includes('class="angle-droit"'));
  for (const l of ['E', 'F', 'G']) assert.ok(svg.includes(`>${l}</text>`), l);
  assert.ok(svg.includes('>8 cm</text>') && svg.includes('>6 cm</text>'));
  assert.ok(svg.includes('class="longueur inconnue"'));
  assert.ok(svg.includes('aria-label="Triangle FEG rectangle en F."'));
  assert.ok(!/fill="#|stroke="#/.test(svg), 'les couleurs viennent du CSS');
  // Toujours dans le cadre, même pour un triangle très allongé, à gauche ou à droite.
  for (const miroir of [false, true]) {
    const s = triangleRectangle({ droit: 'A', autres: ['B', 'C'], proportions: [24, 7], miroir });
    for (const [, x, y] of s.matchAll(/(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)/g)) {
      assert.ok(Number(x) >= 0 && Number(x) <= 320 && Number(y) >= 0 && Number(y) <= 230, `${x},${y}`);
    }
  }
});
