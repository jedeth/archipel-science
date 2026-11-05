// test/gabarits-physique.test.js — les dix-sept gabarits des trois gestes algébriques de la chute libre.
//
// Ce que ce test protège : chaque gabarit fabrique une infinité d'items ; sur
// cent tirages, chaque erreur de sa table doit être RECONNUE par le juge sous
// son code (sinon l'élève lirait « erreur de calcul » là où on sait nommer),
// aucune erreur ne doit coïncider avec la réponse juste, et les valeurs
// doivent tomber juste. Puis des cas écrits à la main, ceux du Review Focus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS_PHYSIQUE, REGLAGES, construireItemPhysique, tirerItemPhysique } from '../client/js/gabarits-physique.js';
import { diagnostiquer } from '../client/js/erreurs.js';
import { NATURES, cleReponse, reponseJuste, proche } from '../client/js/natures.js';
import { preparerChasse } from '../client/js/chasse.js';
import { gesteParCode } from '../client/js/graphe.js';

const IDS = [
  'GN_PROD_K', 'GN_QUOT_K', 'GN_QUOT_A', 'GH_PROD_T', 'GH_PROD_G', 'GH_QUOT_D', 'GH_ISOLER_G',
  'GN_CARRE_EVAL', 'GN_DEMI_EVAL', 'GN_CARRE_FOIS', 'GH_CHUTE_Z', 'GH_EC',
  'GN_ISOLER_K', 'GN_ISOLER_DEMI', 'GN_ISOLER_Y2', 'GH_ISOLER_T', 'GH_ISOLER_V',
];

test('dix-sept gabarits, chacun d’un seul geste de physique, avec les champs du moule', () => {
  assert.deepEqual(GABARITS_PHYSIQUE.map((g) => g.id), IDS);
  for (const g of GABARITS_PHYSIQUE) {
    assert.equal(g.competences.length, 1, g.id);
    assert.ok(gesteParCode(g.competences[0]).famille === 'physique', g.id);
    assert.equal(typeof g.habille, 'boolean', g.id);
    assert.ok(['isoler', 'calculer'].includes(g.sens), g.id);
    assert.ok(Array.isArray(g.modes) && g.modes.includes('trous'), g.id);
    for (const f of ['tirer', 'construire', 'erreursConnues', 'correction']) assert.equal(typeof g[f], 'function', `${g.id}.${f}`);
    assert.equal(g.id.startsWith('GH_'), g.habille, `${g.id} : le préfixe dit la forme`);
  }
});

test('un gabarit avec une valeur à calculer ne propose jamais la chasse l’erreur (brief §15)', () => {
  for (const g of GABARITS_PHYSIQUE) {
    const item = tirerItemPhysique(g, creerHasard(1));
    if (g.sens === 'calculer' || item.valeurs) assert.deepEqual(g.modes, ['trous'], g.id);
    else assert.deepEqual(g.modes, ['trous', 'chasse'], g.id);
  }
});

for (const g of GABARITS_PHYSIQUE) {
  test(`${g.id} : cent tirages sains, chaque erreur nommée`, () => {
    const h = creerHasard(100);
    for (let i = 0; i < 100; i++) {
      const item = tirerItemPhysique(g, h);
      assert.equal(item.gabarit, g.id);
      assert.equal(item.habille, g.habille);
      assert.ok(typeof item.enonceHtml === 'string' && item.enonceHtml.length > 0, 'un énoncé');
      assert.equal(item.enonce, null, 'pas de polynôme');
      assert.equal(item.tolerance, g.habille ? REGLAGES.TOLERANCE : 0);
      const juste = reponseJuste(item);
      const cleJuste = cleReponse(item, juste);
      assert.deepEqual(diagnostiquer(item, { ...juste, valeur: item.attendu.valeur }), { juste: true }, `${g.id} : l'attendu est juste`);
      assert.ok(g.correction(item).length >= 1, 'une correction');

      if (item.sens === 'isoler') {
        assert.ok(item.catalogueFormes[item.attendu.forme], 'la forme attendue est au catalogue');
        assert.deepEqual(item.formes, Object.keys(item.catalogueFormes));
        for (const id of item.formes) {
          const f = item.catalogueFormes[id];
          assert.ok(Array.isArray(f.motif) && typeof f.structure === 'string', `${g.id} ${id}`);
          assert.equal(f.code === null, id === item.attendu.forme, `${g.id} ${id} : seule la bonne forme n'a pas de code`);
        }
        if (item.valeurs) {
          assert.equal(typeof item.attendu.valeur, 'number');
          assert.ok(Math.abs(item.attendu.valeur * 100 - Math.round(item.attendu.valeur * 100)) < 1e-6, `${g.id} : une valeur qui tombe juste (${item.attendu.valeur})`);
        }
      } else {
        assert.equal(typeof item.attendu.valeur, 'number');
        if (item.entier) assert.ok(Number.isInteger(item.attendu.valeur), `${g.id} : entier`);
        assert.ok(item.attendu.valeur > 0);
      }

      // La table : des clés distinctes de la juste et entre elles, chaque code
      // reconnu par le juge, chaque code dans la table du geste.
      const erreurs = g.erreursConnues(item);
      const codesDuGeste = Object.keys(gesteParCode(g.competences[0]).erreurs);
      const cles = new Set();
      for (const e of erreurs) {
        const cle = cleReponse(item, e.reponse);
        assert.notEqual(cle, cleJuste, `${g.id} ${e.code} coïncide avec la juste`);
        assert.ok(!cles.has(cle), `${g.id} ${e.code} : doublon dans la table`);
        cles.add(cle);
        assert.ok(codesDuGeste.includes(e.code), `${g.id} : ${e.code} n'est pas une erreur du geste`);
        assert.ok(e.message.length > 10, `${g.id} ${e.code} : un message`);
        const reponse = item.valeurs ? { ...e.reponse, valeur: item.attendu.valeur } : e.reponse;
        assert.equal(diagnostiquer(item, reponse).code, e.code, `${g.id} : ${e.code} reconnue`);
      }
      if (item.sens === 'isoler') {
        assert.ok(erreurs.length >= 2, `${g.id} : au moins deux erreurs de forme pour la chasse`);
        // Les erreurs numériques : à la tolérance, distinctes de la juste, reconnues.
        for (const e of g.erreursNumeriques?.(item) ?? []) {
          assert.ok(!proche(e.reponse.valeur, item.attendu.valeur, item.tolerance), `${g.id} ${e.code} numérique coïncide`);
          assert.ok(codesDuGeste.includes(e.code), `${g.id} : ${e.code} (numérique) n'est pas une erreur du geste`);
          assert.equal(diagnostiquer(item, { ...juste, valeur: e.reponse.valeur }).code, e.code, `${g.id} : ${e.code} numérique reconnue`);
        }
      } else {
        assert.ok(erreurs.length >= 1, `${g.id} : au moins une erreur nommée`);
      }
    }
  });
}

test('GN_ISOLER_DEMI, k = 8 : √(2y/8) et √(y/4) justes, √(y/8), √(y/16), 2y/8 nommées (Review Focus 1, 2)', () => {
  const item = construireItemPhysique('GN_ISOLER_DEMI', { k: 8 });
  assert.deepEqual(item.attendu, { forme: 'racine_tout', coefficients: { a: 1, b: 4 } }, 'l’attendu est écrit réduit');
  assert.deepEqual(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 4 } }), { juste: true });
  const nonReduite = diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 2, b: 8 } });
  assert.equal(nonReduite.juste, true);
  assert.match(nonReduite.remarque, /simplifier/);
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 8 } }).code, 'FACTEUR_2_OUBLIE');
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 16 } }).code, 'DEMI_MAL_PASSE');
  assert.equal(diagnostiquer(item, { forme: 'sans_racine', coefficients: { a: 2, b: 8 } }).code, 'RACINE_OUBLIEE');
  assert.equal(diagnostiquer(item, { forme: 'sans_racine', coefficients: { a: 7, b: 3 } }).code, 'RACINE_OUBLIEE', 'forme fausse hors table');
  assert.equal(diagnostiquer(item, { forme: 'racine_num', coefficients: { a: 1, b: 4 } }).code, 'RACINE_PARTIELLE');
  assert.equal(diagnostiquer(item, { forme: 'inverse', coefficients: { a: 4, b: 1 } }).code, 'QUOTIENT_INVERSE');
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 0 } }).code, 'CALCUL');
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 3, b: 7 } }).code, 'CALCUL');
});

test('GH_ISOLER_T, z = 44,1 m : la forme d’abord, puis t = 3 s à 2 % (Review Focus 3, 4)', () => {
  const item = construireItemPhysique('GH_ISOLER_T', { n: 3 });
  assert.equal(item.habille, true);
  assert.deepEqual(item.valeurs, { z: 44.1 });
  assert.equal(item.unites.t, 's');
  assert.deepEqual(item.attendu, { forme: 'racine_tout', coefficients: { a: 2, b: 1 }, valeur: 3 });
  const juste = { forme: 'racine_tout', coefficients: { a: 2, b: 1 } };
  assert.deepEqual(diagnostiquer(item, { ...juste, valeur: 3 }), { juste: true });
  assert.deepEqual(diagnostiquer(item, { ...juste, valeur: 3.05 }), { juste: true }, 'à 2 %');
  assert.equal(diagnostiquer(item, { forme: 'sans_racine', coefficients: { a: 2, b: 1 }, valeur: 3 }).code, 'RACINE_OUBLIEE', 'la forme fausse d’abord, même si la valeur est bonne');
  assert.equal(diagnostiquer(item, { ...juste, valeur: 9 }).code, 'RACINE_OUBLIEE', '2z/g = 9');
  assert.equal(diagnostiquer(item, { ...juste, valeur: 2.12 }).code, 'FACTEUR_2_OUBLIE', '√(z/g) ≈ 2,12');
  assert.equal(diagnostiquer(item, { ...juste, valeur: 5 }).code, 'CALCUL');
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 1 }, valeur: 3 }).code, 'FACTEUR_2_OUBLIE');
  assert.equal(diagnostiquer(item, { forme: 'racine_tout', coefficients: { a: 1, b: 2 }, valeur: 3 }).code, 'DEMI_MAL_PASSE');
  assert.equal(diagnostiquer(item, { ...juste, valeur: null }).code, 'CALCUL');
});

test('GH_PROD_T : aucun trou, la forme est un choix, puis la valeur (Review Focus 6)', () => {
  const item = construireItemPhysique('GH_PROD_T', { n: 3 });
  assert.deepEqual(item.attendu, { forme: 'quotient', coefficients: {}, valeur: 3 });
  assert.deepEqual(item.valeurs, { v: 29.4 });
  assert.deepEqual(diagnostiquer(item, { forme: 'quotient', coefficients: {}, valeur: 3 }), { juste: true });
  assert.equal(diagnostiquer(item, { forme: 'inverse', coefficients: {}, valeur: 3 }).code, 'QUOTIENT_INVERSE');
  assert.equal(diagnostiquer(item, { forme: 'produit', coefficients: {}, valeur: 3 }).code, 'PRODUIT_AU_LIEU_QUOTIENT');
  assert.equal(diagnostiquer(item, { forme: 'quotient', coefficients: {}, valeur: 288.12 }).code, 'PRODUIT_AU_LIEU_QUOTIENT', 'v·g');
  assert.equal(diagnostiquer(item, { forme: 'quotient', coefficients: {}, valeur: 0.33 }).code, 'QUOTIENT_INVERSE', 'g/v');
});

test('GN_CARRE_EVAL et GN_DEMI_EVAL : entiers exacts, erreurs nommées ; GH_CHUTE_Z : décimal', () => {
  const eval3 = construireItemPhysique('GN_CARRE_EVAL', { k: 3, n: 4 });
  assert.deepEqual(eval3.attendu, { valeur: 48 });
  assert.equal(eval3.entier, true);
  assert.deepEqual(diagnostiquer(eval3, { valeur: 48 }), { juste: true });
  assert.equal(diagnostiquer(eval3, { valeur: 12 }).code, 'CARRE_OUBLIE');
  assert.equal(diagnostiquer(eval3, { valeur: 144 }).code, 'CARRE_SUR_PRODUIT');
  assert.equal(diagnostiquer(eval3, { valeur: 47 }).code, 'CALCUL');
  const demi = construireItemPhysique('GN_DEMI_EVAL', { k: 6, n: 4 });
  assert.deepEqual(demi.attendu, { valeur: 48 });
  assert.equal(diagnostiquer(demi, { valeur: 96 }).code, 'DEMI_OUBLIE');
  assert.equal(diagnostiquer(demi, { valeur: 12 }).code, 'CARRE_OUBLIE');
  assert.equal(diagnostiquer(demi, { valeur: 288 }).code, 'CARRE_SUR_PRODUIT');
  assert.equal(diagnostiquer(demi, { valeur: 144 }).code, 'CARRE_DU_DEMI');
  const fois = construireItemPhysique('GN_CARRE_FOIS', { k: 3, m: 2 });
  assert.deepEqual(fois.attendu, { valeur: 4 });
  assert.equal(diagnostiquer(fois, { valeur: 2 }).code, 'CARRE_OUBLIE');
  const chute = construireItemPhysique('GH_CHUTE_Z', { n: 3 });
  assert.equal(chute.entier, false);
  assert.equal(chute.unite, 'm');
  assert.equal(chute.attendu.valeur, 44.1);
  assert.deepEqual(diagnostiquer(chute, { valeur: 44 }), { juste: true });
  assert.equal(diagnostiquer(chute, { valeur: 88.2 }).code, 'DEMI_OUBLIE');
  assert.equal(diagnostiquer(chute, { valeur: 14.7 }).code, 'CARRE_OUBLIE');
  assert.equal(diagnostiquer(chute, { valeur: 432 }).code, 'CARRE_SUR_PRODUIT');
});

test('la chasse l’erreur sur une isolation nue : quatre propositions, au moins deux nommées', () => {
  for (const id of ['GN_ISOLER_K', 'GN_ISOLER_DEMI', 'GN_ISOLER_Y2', 'GN_PROD_K', 'GN_QUOT_K', 'GN_QUOT_A']) {
    const item = tirerItemPhysique(GABARITS_PHYSIQUE.find((g) => g.id === id), creerHasard(7));
    const { propositions, nbNommees } = preparerChasse(item, creerHasard(3));
    assert.equal(propositions.length, 4, id);
    assert.equal(propositions.filter((p) => p.juste).length, 1, id);
    assert.ok(nbNommees >= 2, `${id} : ${nbNommees} nommées`);
    for (const p of propositions) assert.ok(p.html.length > 0 && !p.html.includes('□'), `${id} : une proposition pleine`);
  }
});

test('la forme nue et la forme habillée d’un même squelette partagent structures et codes', () => {
  const nue = construireItemPhysique('GN_ISOLER_DEMI', { k: 4 });
  const habillee = construireItemPhysique('GH_ISOLER_T', { n: 2 });
  assert.deepEqual(Object.keys(nue.catalogueFormes), Object.keys(habillee.catalogueFormes));
  for (const id of nue.formes) {
    assert.equal(nue.catalogueFormes[id].structure, habillee.catalogueFormes[id].structure);
    assert.equal(nue.catalogueFormes[id].code, habillee.catalogueFormes[id].code);
  }
  assert.equal(NATURES.isoler.html(habillee, { forme: 'racine_tout', coefficients: { a: 2, b: 1 } }).includes('g'), true, 'les lettres de physique');
});

// ── Relecture : les Important reproduits ────────────────────────────────────
test('Important 1 : la réponse arrondie à deux chiffres significatifs est acceptée, pour la juste et pour une erreur nommée', () => {
  const chute2 = construireItemPhysique('GH_CHUTE_Z', { n: 2 }); // 19,6 m
  assert.deepEqual(diagnostiquer(chute2, { valeur: 20 }), { juste: true });
  const chute6 = construireItemPhysique('GH_CHUTE_Z', { n: 6 }); // 176,4 m
  assert.deepEqual(diagnostiquer(chute6, { valeur: 180 }), { juste: true });
  const chute4 = construireItemPhysique('GH_CHUTE_Z', { n: 4 }); // 78,4 m ; DEMI_OUBLIE = 156,8
  assert.equal(diagnostiquer(chute4, { valeur: 160 }).code, 'DEMI_OUBLIE');
  const ec = construireItemPhysique('GH_EC', { m: 1, v: 5 }); // 12,5 J
  assert.deepEqual(diagnostiquer(ec, { valeur: 13 }), { juste: true });
  assert.equal(diagnostiquer(ec, { valeur: 14 }).code, 'CALCUL');
});

test('Important 3 et 4 : la chasse ne montre ni deux propositions identiques ni une case vide, sur tous les tirages', () => {
  for (const g of GABARITS_PHYSIQUE.filter((x) => x.modes.includes('chasse'))) {
    const h = creerHasard(42);
    for (let i = 0; i < 100; i++) {
      const item = tirerItemPhysique(g, h);
      const { propositions } = preparerChasse(item, creerHasard(i));
      const htmls = propositions.map((p) => p.html);
      assert.equal(new Set(htmls).size, htmls.length, `${g.id} : propositions jumelles ${JSON.stringify(htmls)}`);
      for (const html of htmls) assert.ok(!html.includes('□'), `${g.id} : une case vide dans ${html}`);
    }
  }
});

test('Important 3 : GN_ISOLER_DEMI ne tire plus k = 2 (√(2y/2) = √y effacerait la différence avec la racine partielle)', () => {
  const h = creerHasard(5);
  const g = GABARITS_PHYSIQUE.find((x) => x.id === 'GN_ISOLER_DEMI');
  for (let i = 0; i < 200; i++) assert.notEqual(g.tirer(h).k, 2);
});

test('Minor : CARRE_DU_DEMI ne coïncide jamais avec DEMI_OUBLIE (k = 4, m = 4 exclus), et les erreurs de coefficients passent avant celles de forme', () => {
  const h = creerHasard(8);
  for (let i = 0; i < 200; i++) {
    assert.notEqual(GABARITS_PHYSIQUE.find((x) => x.id === 'GN_DEMI_EVAL').tirer(h).k, 4);
    assert.notEqual(GABARITS_PHYSIQUE.find((x) => x.id === 'GH_EC').tirer(h).m, 4);
    assert.ok(GABARITS_PHYSIQUE.find((x) => x.id === 'GH_PROD_T').tirer(h).n >= 2);
    assert.ok(GABARITS_PHYSIQUE.find((x) => x.id === 'GH_ISOLER_T').tirer(h).n >= 2);
  }
  const demi = construireItemPhysique('GN_ISOLER_DEMI', { k: 8 });
  const codes = GABARITS_PHYSIQUE.find((x) => x.id === 'GN_ISOLER_DEMI').erreursConnues(demi).map((e) => e.code);
  assert.deepEqual(codes.slice(0, 2), ['FACTEUR_2_OUBLIE', 'DEMI_MAL_PASSE'], 'la chasse prend la table dans l’ordre');
});

test('GN_CARRE_FOIS : le champ dit « y est multiplié par », pas « y = » (vu par Jérôme sur son téléphone)', () => {
  const item = construireItemPhysique('GN_CARRE_FOIS', { k: 5, m: 2 });
  assert.equal(item.etiquette, 'y est multiplié par');
  assert.equal(NATURES.calculer.html(item, { valeur: 4 }), 'y est multiplié par 4');
  assert.equal(construireItemPhysique('GN_CARRE_EVAL', { k: 3, n: 4 }).etiquette, null);
});
