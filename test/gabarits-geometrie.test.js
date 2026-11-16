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

test('seize gabarits (trois de plus en tranche 15), famille géométrie, chacun d’un seul geste du registre ; le registre est sain', () => {
  assert.deepEqual(GABARITS_GEOMETRIE.map((g) => g.id), ['GN_CARRE_DE', 'GN_RACINE_DE', 'GN_SOMME_CARRES', 'GH_COTE_DU_CARRE', 'GN_PYTHA_EGALITE', 'GN_PYTHA_CARRE_HYPO', 'GN_PYTHA_HYPO', 'GN_PYTHA_HYPO_ARRONDI', 'GH_PYTHA_HYPO', 'GN_PYTHA_COTE_EGALITE', 'GN_PYTHA_CARRE_COTE', 'GN_PYTHA_COTE', 'GN_PYTHA_COTE_ARRONDI', 'GH_PYTHA_COTE', 'GN_PYTHA_RECIPROQUE', 'GH_PYTHA_RECIPROQUE']);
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
      // Des entiers, sauf les gabarits « arrondi au dixième » (seconde livraison), qui le disent.
      if (item.sens === 'calculer' && item.decimales === undefined) assert.ok(Number.isInteger(item.attendu.valeur) && item.attendu.valeur > 0, `${g.id} : un entier (${item.attendu.valeur})`);
      if (item.decimales !== undefined) assert.ok(item.decimales === 1 && !Number.isInteger(item.attendu.valeur) && g.apres > 0, `${g.id} : à arrondir, et seulement après quelques réussites`);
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
    const item = tirerItemPhysique(GABARITS_GEOMETRIE.find((g) => g.id === 'GN_PYTHA_EGALITE'), h);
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

// ── Seconde livraison : le côté de l'angle droit, la réciproque, les arrondis ──

test('arrondi au dixième : l’arrondi juste, la valeur précise acceptés ; couper, c’est TRONCATURE', () => {
  // 5 et 7 : l'hypoténuse vaut √74 = 8,602… → 8,6.
  const item = construireItemGeometrie('GN_PYTHA_HYPO_ARRONDI', { jeu: 0, droit: 0, swap: 0, miroir: 0, a: 5, b: 7 });
  assert.equal(diagnostiquer(item, { valeur: 8.6 }).juste, true);
  assert.equal(diagnostiquer(item, { valeur: 8.602 }).juste, true);
  assert.equal(diagnostiquer(item, { valeur: 74 }).code, 'RACINE_OUBLIEE');
  assert.equal(diagnostiquer(item, { valeur: 12 }).code, 'SOMME_DES_COTES');
  assert.equal(diagnostiquer(item, { valeur: 9 }).code, 'CALCUL');
  // 3 et 8 : √73 = 8,544 → 8,5 ; et 4 et 7 : √65 = 8,062 → 8,1 ; couper donne 8,0 : TRONCATURE.
  const t = construireItemGeometrie('GN_PYTHA_HYPO_ARRONDI', { jeu: 0, droit: 0, swap: 0, miroir: 0, a: 4, b: 7 });
  assert.equal(diagnostiquer(t, { valeur: 8 }).code, 'TRONCATURE');
});

test('le côté de l’angle droit : la différence des carrés ; la somme est nommée', () => {
  // 5-12-13 : on connaît 13 et 5, on cherche 12.
  const item = construireItemGeometrie('GN_PYTHA_COTE', { jeu: 0, droit: 0, swap: 0, miroir: 0, triplet: 2, sensTriplet: 1 });
  assert.equal(item.attendu.valeur, 12);
  assert.equal(diagnostiquer(item, { valeur: 12 }).juste, true);
  assert.equal(diagnostiquer(item, { valeur: 144 }).code, 'RACINE_OUBLIEE');
  assert.equal(diagnostiquer(item, { valeur: 8 }).code, 'DIFFERENCE_DES_COTES');
});

test('la réciproque : rectangle en face du plus grand côté, ou pas rectangle ; chaque mauvais choix nommé', () => {
  const h = creerHasard(21);
  let rect = 0;
  let pas = 0;
  for (let i = 0; i < 200; i++) {
    const item = tirerItemPhysique(GABARITS_GEOMETRIE.find((g) => g.id === 'GN_PYTHA_RECIPROQUE'), h);
    assert.equal(item.options.filter((o) => o.code === null).length, 1);
    if (item.attendu.choix === 'non') pas++;
    else {
      rect++;
      // Le sommet de l'angle droit n'est sur aucune des deux lettres du plus grand côté.
      const sommet = item.attendu.choix.slice(3);
      const longueurs = [...item.enonceHtml.matchAll(/(\w\w) = (\d+)\u00a0cm/g)].map((m) => [m[1], Number(m[2])]);
      const grand = longueurs.sort((x, y) => y[1] - x[1])[0][0];
      assert.ok(!grand.includes(sommet), `${item.enonceHtml} → ${sommet}`);
    }
  }
  assert.ok(rect > 60 && pas > 60, `${rect} rectangles, ${pas} non`);
});

test('l’atelier ne tire les longueurs à arrondir qu’après quelques réussites sur le geste', () => {
  const p = creerProgression();
  const h = creerHasard(8);
  for (let i = 0; i < 60; i++) assert.notEqual(choisirItemGeste(p, h, 'G_PYTHA_COTE').gabarit, 'GN_PYTHA_COTE_ARRONDI');
  p.competences.G_PYTHA_COTE = { tentatives: Array.from({ length: 5 }, () => ({ juste: true, forme: 'nue', date: '2026-11-16' })) };
  const vus = new Set(Array.from({ length: 80 }, () => choisirItemGeste(p, h, 'G_PYTHA_COTE').gabarit));
  assert.ok(vus.has('GN_PYTHA_COTE_ARRONDI'), [...vus].join(','));
});

// ── Les suites de la relecture des tranches 12 à 14 ──

test('relecture 3 : une situation concrète n’accepte pas un entier voisin de la bonne longueur', () => {
  const item = construireItemGeometrie('GH_PYTHA_HYPO', { situation: 0, triplet: 2, sensTriplet: 0 }); // 50 m sur 120 m : 130 m
  assert.equal(item.attendu.valeur, 130);
  for (const faux of [126, 128, 129, 131]) assert.equal(diagnostiquer(item, { valeur: faux }).juste, false, String(faux));
  assert.equal(diagnostiquer(item, { valeur: 130 }).juste, true);
});

test('relecture 4 : l’arrondi au dixième se juge sur la valeur exacte ; la correction ne se contredit pas', () => {
  // √57 = 7,5498… → 7,5 ; 7,6 est faux ; la correction n'écrit pas 7,55.
  const item = construireItemGeometrie('GN_PYTHA_COTE_ARRONDI', { jeu: 0, droit: 0, swap: 0, miroir: 0, hyp: 11, b: 8 });
  assert.equal(diagnostiquer(item, { valeur: 7.5 }).juste, true);
  assert.equal(diagnostiquer(item, { valeur: 7.6 }).juste, false);
  const texte = GABARITS_GEOMETRIE.find((g) => g.id === 'GN_PYTHA_COTE_ARRONDI').correction(item).join(' ');
  assert.ok(!texte.includes('7,55'), texte);
  assert.ok(texte.includes('7,5 cm au dixième'), texte);
  // Un arrondi rond s'écrit avec sa décimale : 13,0.
  const rond = construireItemGeometrie('GN_PYTHA_HYPO_ARRONDI', { jeu: 0, droit: 0, swap: 0, miroir: 0, a: 7, b: 11 }); // √170 = 13,038
  assert.ok(GABARITS_GEOMETRIE.find((g) => g.id === 'GN_PYTHA_HYPO_ARRONDI').correction(rond).join(' ').includes('13,0 cm au dixième'));
  // Une réponse plus précise, mais qui s'arrondit autrement, n'est pas juste : √221 = 14,866 → 14,9 ; 14,82 → 14,8.
  const precis = construireItemGeometrie('GN_PYTHA_HYPO_ARRONDI', { jeu: 0, droit: 0, swap: 0, miroir: 0, a: 10, b: 11 });
  assert.equal(diagnostiquer(precis, { valeur: 14.87 }).juste, true);
  assert.equal(diagnostiquer(precis, { valeur: 14.82 }).juste, false);
});
