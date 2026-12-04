// test/gabarits-physique.test.js — les gabarits des cinq gestes de la chute libre.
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
  'GN_PROD_K', 'GN_QUOT_K', 'GN_QUOT_A', 'GH_PROD_T', 'GH_PROD_G', 'GH_QUOT_D', 'GH_ISOLER_G', 'GH_VITESSE_T',
  'GN_CARRE_EVAL', 'GN_DEMI_EVAL', 'GN_CARRE_FOIS', 'GH_CHUTE_Z', 'GH_EC',
  'GN_ISOLER_K', 'GN_ISOLER_DEMI', 'GN_ISOLER_Y2', 'GH_ISOLER_T', 'GH_ISOLER_V',
  'GN_AFFINE_TABLEAU', 'GN_AFFINE_GRAPHE', 'GN_AFFINE_NATURE', 'GH_AFFINE_TABLEAU_V', 'GH_AFFINE_GRAPHE_V', 'GH_AFFINE_NATURE',
  'GN_KMH_MS', 'GN_MS_KMH', 'GN_MS_S', 'GN_CM_M', 'GN_KM_M', 'GH_IMPACT_KMH', 'GH_CHRONO_S', 'GH_HOMOGENEITE',
];

test('trente-deux gabarits (GH_VITESSE_T depuis la tranche 10), chacun d’un seul geste de physique, avec les champs du moule', () => {
  assert.deepEqual(GABARITS_PHYSIQUE.map((g) => g.id), IDS);
  for (const g of GABARITS_PHYSIQUE) {
    assert.equal(g.competences.length, 1, g.id);
    assert.ok(gesteParCode(g.competences[0]).famille === 'physique', g.id);
    assert.equal(typeof g.habille, 'boolean', g.id);
    assert.ok(['isoler', 'calculer', 'affine', 'choisir'].includes(g.sens), g.id);
    assert.ok(Array.isArray(g.modes) && g.modes.includes('trous'), g.id);
    for (const f of ['tirer', 'construire', 'erreursConnues', 'correction']) assert.equal(typeof g[f], 'function', `${g.id}.${f}`);
    assert.equal(g.id.startsWith('GH_'), g.habille, `${g.id} : le préfixe dit la forme`);
  }
});

test('un gabarit avec une valeur à calculer ne propose jamais la chasse l’erreur (brief §15)', () => {
  for (const g of GABARITS_PHYSIQUE) {
    const item = tirerItemPhysique(g, creerHasard(1));
    if (['calculer', 'affine', 'choisir'].includes(g.sens) || item.valeurs) assert.deepEqual(g.modes, ['trous'], g.id);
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
      // 2 % en habillé, sauf une lecture sur graphe (5 %, par conception) ; exact en nu.
      assert.equal(item.tolerance, g.habille ? (item.enonceHtml.includes('<svg') ? 0.05 : REGLAGES.TOLERANCE) : 0);
      const juste = reponseJuste(item);
      const cleJuste = cleReponse(item, juste);
      const codesDuGeste = Object.keys(gesteParCode(g.competences[0]).erreurs);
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
      } else if (item.sens === 'calculer') {
        assert.equal(typeof item.attendu.valeur, 'number');
        if (item.entier) assert.ok(Number.isInteger(item.attendu.valeur), `${g.id} : entier`);
        assert.ok(item.attendu.valeur > 0);
      } else if (item.sens === 'affine') {
        assert.ok(typeof item.attendu.a === 'number' && typeof item.attendu.b === 'number');
        assert.ok(item.lettres?.x && item.lettres?.y, 'les lettres');
        if (item.entier) assert.ok(Number.isInteger(item.attendu.a) && Number.isInteger(item.attendu.b), `${g.id} : entiers`);
        assert.ok(item.enonceHtml.includes('<table') || item.enonceHtml.includes('<svg'), 'un tableau ou un graphe');
      } else {
        // choisir : des options distinctes, une seule sans code, l'attendue parmi elles, chaque fausse reconnue.
        assert.ok(item.options.length >= 3, `${g.id} : au moins trois options`);
        assert.equal(new Set(item.options.map((o) => o.html)).size, item.options.length, `${g.id} : options distinctes`);
        assert.equal(item.options.filter((o) => o.code === null).length, 1, `${g.id} : une seule juste`);
        assert.equal(item.options.find((o) => o.id === item.attendu.choix)?.code, null, `${g.id} : l'attendue est la juste`);
        for (const o of item.options.filter((x) => x.code)) {
          assert.ok(codesDuGeste.includes(o.code), `${g.id} : ${o.code} n'est pas une erreur du geste`);
          assert.equal(diagnostiquer(item, { choix: o.id }).code, o.code, `${g.id} : ${o.id} reconnue`);
          assert.ok(o.message.length > 10);
        }
      }

      // La table : des clés distinctes de la juste et entre elles, chaque code
      // reconnu par le juge, chaque code dans la table du geste.
      const erreurs = g.erreursConnues(item);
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
        assert.ok(!diagnostiquer(item, reponse).juste);
      }
      if (item.sens === 'isoler') {
        assert.ok(erreurs.length >= 2, `${g.id} : au moins deux erreurs de forme pour la chasse`);
        // Les erreurs numériques : à la tolérance, distinctes de la juste, reconnues.
        for (const e of g.erreursNumeriques?.(item) ?? []) {
          assert.ok(!proche(e.reponse.valeur, item.attendu.valeur, item.tolerance), `${g.id} ${e.code} numérique coïncide`);
          assert.ok(codesDuGeste.includes(e.code), `${g.id} : ${e.code} (numérique) n'est pas une erreur du geste`);
          assert.equal(diagnostiquer(item, { ...juste, valeur: e.reponse.valeur }).code, e.code, `${g.id} : ${e.code} numérique reconnue`);
        }
      } else if (item.sens !== 'choisir') {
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

// ── Tranche 9 : cas nominaux ────────────────────────────────────────────────
test('GN_AFFINE_TABLEAU : la loi, ses erreurs nommées, et b = 0 sans « y/x en un point » (Review Focus 2)', () => {
  const item = construireItemPhysique('GN_AFFINE_TABLEAU', { a: -3, b: 2 });
  assert.deepEqual(item.attendu, { a: -3, b: 2 });
  assert.ok(item.enonceHtml.includes('<td>1</td><td>−1</td>') && item.enonceHtml.includes('<td>5</td><td>−13</td>'));
  assert.deepEqual(diagnostiquer(item, { a: -3, b: 2 }), { juste: true });
  assert.equal(diagnostiquer(item, { a: -1, b: 2 }).code, 'PENTE_UN_POINT', 'y(1)/1 = −1');
  assert.equal(diagnostiquer(item, { a: -3, b: -1 }).code, 'ORDONNEE_FAUSSE', 'la première valeur prise pour b');
  assert.equal(diagnostiquer(item, { a: 3, b: 2 }).code, 'CALCUL');
  const prop = construireItemPhysique('GN_AFFINE_TABLEAU', { a: 4, b: 0 });
  assert.deepEqual(prop.gabarit && GABARITS_PHYSIQUE.find((g) => g.id === 'GN_AFFINE_TABLEAU').erreursConnues(prop).map((e) => e.code), ['ORDONNEE_FAUSSE'], 'y/x au premier point vaut la juste : retiré');
});

test('GN_AFFINE_GRAPHE : un graphe avec la droite, 0 dans l’échelle, points sur la grille', () => {
  const item = construireItemPhysique('GN_AFFINE_GRAPHE', { a: 3, b: -5 });
  assert.ok(item.enonceHtml.includes('class="droite"'));
  assert.equal((item.enonceHtml.match(/<circle /g) ?? []).length, 4);
  assert.ok(item.enonceHtml.includes('>0<'), 'la graduation 0');
  assert.deepEqual(diagnostiquer(item, { a: 3, b: -5 }), { juste: true });
});

test('GN_AFFINE_NATURE : x² → les deux options affines portent AFFINE_A_TORT, et la correction montre les accroissements (Review Focus 5)', () => {
  const carre = construireItemPhysique('GN_AFFINE_NATURE', { nature: 'ni', a: 1, b: 3 });
  assert.equal(carre.attendu.choix, 'ni');
  assert.equal(diagnostiquer(carre, { choix: 'prop' }).code, 'AFFINE_A_TORT');
  assert.equal(diagnostiquer(carre, { choix: 'affine' }).code, 'AFFINE_A_TORT');
  assert.ok(carre.enonceHtml.includes('<td>5</td><td>25</td>'));
  assert.match(diagnostiquer(carre, { choix: 'prop' }).correction[0], /3, 5, 7, 9/);
  const affine = construireItemPhysique('GN_AFFINE_NATURE', { nature: 'affine', a: 2, b: 3 });
  assert.equal(diagnostiquer(affine, { choix: 'ni' }).code, 'AFFINE_MANQUEE');
  assert.equal(diagnostiquer(affine, { choix: 'prop' }).code, 'ORDONNEE_FAUSSE');
  assert.deepEqual(diagnostiquer(affine, { choix: 'affine' }), { juste: true });
  const prop = construireItemPhysique('GN_AFFINE_NATURE', { nature: 'prop', a: 2, b: 3 });
  assert.equal(diagnostiquer(prop, { choix: 'affine' }).code, 'ORDONNEE_FAUSSE');
  assert.ok(!prop.enonceHtml.includes('<td>1</td><td>5</td>'), 'b est ignoré pour une proportionnalité');
});

test('GH_AFFINE_GRAPHE_V et GH_AFFINE_TABLEAU_V : 10 passe sur le graphe (5 %), pas sur le tableau (2 %) (Review Focus 3)', () => {
  const graphe = construireItemPhysique('GH_AFFINE_GRAPHE_V', { v0: 5 });
  assert.equal(graphe.tolerance, 0.05);
  assert.deepEqual(graphe.attendu, { a: 9.8, b: 5 });
  assert.deepEqual(diagnostiquer(graphe, { a: 10, b: 5 }), { juste: true });
  assert.deepEqual(diagnostiquer(graphe, { a: 9.8, b: 5 }), { juste: true });
  assert.equal(diagnostiquer(graphe, { a: 0.1, b: 5 }).code, 'PENTE_INVERSE');
  assert.equal(diagnostiquer(graphe, { a: 14.8, b: 5 }).code, 'PENTE_UN_POINT');
  assert.equal(diagnostiquer(graphe, { a: 9.8, b: 14.8 }).code, 'ORDONNEE_FAUSSE');
  assert.ok(graphe.enonceHtml.includes('>50<') && graphe.enonceHtml.includes('class="droite"'));
  const tableau = construireItemPhysique('GH_AFFINE_TABLEAU_V', { v0: 0 });
  assert.equal(tableau.tolerance, 0.02);
  assert.deepEqual(diagnostiquer(tableau, { a: 9.8, b: 0 }), { juste: true });
  assert.equal(diagnostiquer(tableau, { a: 10, b: 0 }).code, 'CALCUL');
  assert.deepEqual(GABARITS_PHYSIQUE.find((g) => g.id === 'GH_AFFINE_TABLEAU_V').erreursConnues(tableau).map((e) => e.code), ['PENTE_INVERSE', 'ORDONNEE_FAUSSE'], 'v₀ = 0 : pas de PENTE_UN_POINT');
});

test('conversions : valeurs justes, erreurs nommées (Review Focus 6)', () => {
  const kmh = construireItemPhysique('GN_KMH_MS', { v: 90 });
  assert.equal(kmh.attendu.valeur, 25);
  assert.equal(kmh.unite, 'm/s');
  assert.deepEqual(diagnostiquer(kmh, { valeur: 25 }), { juste: true });
  assert.equal(diagnostiquer(kmh, { valeur: 324 }).code, 'KMH_MS_INVERSE');
  assert.equal(diagnostiquer(kmh, { valeur: 2.5 }).code, 'PUISSANCE_DIX');
  const ms = construireItemPhysique('GN_MS_S', { v: 250 });
  assert.equal(ms.attendu.valeur, 0.25);
  assert.deepEqual(diagnostiquer(ms, { valeur: 0.25 }), { juste: true });
  assert.equal(diagnostiquer(ms, { valeur: 250 }).code, 'MS_S');
  assert.equal(diagnostiquer(ms, { valeur: 2.5 }).code, 'PUISSANCE_DIX');
  const km = construireItemPhysique('GN_KM_M', { v: 2.5 });
  assert.equal(km.attendu.valeur, 2500);
  assert.equal(diagnostiquer(km, { valeur: 250 }).code, 'PUISSANCE_DIX');
  const impact = construireItemPhysique('GH_IMPACT_KMH', { v: 20 });
  assert.equal(impact.habille, true);
  assert.deepEqual(diagnostiquer(impact, { valeur: 72 }), { juste: true });
});

test('GH_HOMOGENEITE : la formule juste par unité cible, chaque fausse nomme l’unité qu’elle donne', () => {
  for (const [cible, juste] of [['s', 'racine_quotient'], ['m/s', 'racine_produit'], ['m', 'demi']]) {
    const item = construireItemPhysique('GH_HOMOGENEITE', { cible });
    assert.equal(item.attendu.choix, juste, cible);
    assert.equal(item.options.length, 4);
    for (const o of item.options.filter((x) => x.code)) {
      const d = diagnostiquer(item, { choix: o.id });
      assert.equal(d.code, 'HOMOGENEITE_FAUSSE');
      assert.match(d.message, /donne des/);
    }
    assert.ok(item.options[0].html.includes('class="racine"') || item.options[0].html.includes('½'), 'les formules sont dessinées');
  }
});

// ── Relecture : les Important reproduits ────────────────────────────────────
test('Important 1 : sur un graphe nu, b et tous les points tombent sur une ligne de la grille (tolérance 0 oblige)', () => {
  for (let a = -4; a <= 4; a++) {
    if (a === 0) continue;
    for (let b = -6; b <= 6; b++) {
      const item = construireItemPhysique('GN_AFFINE_GRAPHE', { a, b });
      const { min, max, pas } = item.echelle;
      assert.equal(pas, 1, `a = ${a}, b = ${b} : un pas de 1`);
      assert.equal((item.enonceHtml.match(/class="grille-y"/g) ?? []).length, max - min + 1, 'une ligne par entier');
      for (const v of [b, ...[1, 2, 3, 4].map((x) => a * x + b)]) {
        assert.ok(Number.isInteger(v) && v >= min && v <= max, `a = ${a}, b = ${b} : ${v} hors de [${min}, ${max}]`);
      }
      assert.ok(min <= 0 && max >= 0, '0 dans l’échelle');
    }
  }
});

test('Important 2 : sur un graphe habillé, v₀ est lisible sur la grille et l’énoncé ne le donne pas', () => {
  const h = creerHasard(21);
  const g = GABARITS_PHYSIQUE.find((x) => x.id === 'GH_AFFINE_GRAPHE_V');
  for (let i = 0; i < 100; i++) {
    const { v0 } = g.tirer(h);
    assert.ok([0, 10].includes(v0), `v₀ = ${v0} ne tombe pas sur une ligne de la grille de 10`);
    const item = construireItemPhysique('GH_AFFINE_GRAPHE_V', { v0 });
    assert.ok(!/\d+ m\/s/.test(item.enonceHtml.replace(/<svg[\s\S]*<\/svg>/, '')), 'l’énoncé ne cite pas v₀');
  }
  const tableau = construireItemPhysique('GH_AFFINE_TABLEAU_V', { v0: 5 });
  assert.ok(!/5 m\/s/.test(tableau.enonceHtml), 'le tableau non plus : b se calcule, il ne se recopie pas');
  const nature = construireItemPhysique('GH_AFFINE_NATURE', { nature: 'affine', v0: 5 });
  assert.ok(!/lanc|lâch|5 m\/s/.test(nature.enonceHtml), 'la nature ne se devine pas dans la phrase');
  const z = construireItemPhysique('GH_AFFINE_NATURE', { nature: 'ni', v0: 5 });
  assert.match(diagnostiquer(z, { choix: 'prop' }).correction.at(-1), /z grandit comme le carré de t/, 'les lettres de l’item dans la correction');
});

test('Minor : corrections affines avec parenthèses autour des négatifs ; message d’ordonnée valable pour un graphe', () => {
  const item = construireItemPhysique('GN_AFFINE_TABLEAU', { a: -3, b: -2 });
  const lignes = diagnostiquer(item, { a: 1, b: 1 }).correction;
  assert.match(lignes[0], /\(−8 − \(−5\)\)/);
  assert.match(lignes[1], /−5 − \(−3\) × 1/);
  assert.match(diagnostiquer(construireItemPhysique('GN_AFFINE_GRAPHE', { a: 2, b: 3 }), { a: 2, b: 5 }).message, /premier point/);
});

// ── Tranche 10 : ce que les exercices de physique demandent aux gabarits ─────

test('GH_VITESSE_T : v = g·t, un produit à calculer, rangé sous G_PROD_QUOT', () => {
  const item = construireItemPhysique('GH_VITESSE_T', { n: 3 });
  assert.deepEqual(item.competences, ['G_PROD_QUOT']);
  assert.equal(item.attendu.valeur, 29.4);
  assert.equal(diagnostiquer(item, { valeur: 9.8 / 3 }).code, 'QUOTIENT_AU_LIEU_PRODUIT');
  assert.equal(diagnostiquer(item, { valeur: 3 / 9.8 }).code, 'QUOTIENT_INVERSE');
  assert.deepEqual(diagnostiquer(item, { valeur: 29 }), { juste: true }, 'deux chiffres significatifs suffisent');
});

test('GH_CHUTE_Z avec un temps décimal : une correction à la française, sans flottant qui traîne', () => {
  const item = construireItemPhysique('GH_CHUTE_Z', { n: 2.3 });
  const texte = item.attendu.valeur + ' ' + GABARITS_PHYSIQUE.find((g) => g.id === 'GH_CHUTE_Z').correction(item).join(' ');
  assert.ok(texte.includes('2,3²'), texte);
  assert.ok(texte.includes('5,29'), texte);
  assert.ok(!/\d{6}/.test(texte), `pas de 5,289999… : ${texte}`);
});

test('une isolation sans valeurs (étape d’un exercice) : la correction s’arrête à la forme, elle ne donne pas le nombre', () => {
  for (const [id, c, unite] of [['GH_ISOLER_T', { n: 2.7 }, ' s'], ['GH_ISOLER_V', { z: 37 }, ' m/s']]) {
    const g = GABARITS_PHYSIQUE.find((x) => x.id === id);
    const complet = construireItemPhysique(id, c);
    const { valeurs, ...sansValeurs } = complet;
    assert.ok(g.correction(complet).some((l) => l.endsWith(unite)), `${id} : l’atelier garde la ligne du calcul`);
    assert.ok(!g.correction(sansValeurs).some((l) => l.endsWith(unite)), `${id} : l’étape « isoler » ne la montre pas`);
    assert.equal(g.correction(sansValeurs).length, g.correction(complet).length - 1, id);
  }
});
