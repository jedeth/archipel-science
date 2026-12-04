// test/gabarits.test.js — les gabarits : plages, erreurs connues, rejouabilité.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { egal, developper, versHtml, estFactorisee } from '../client/js/moteur.js';
import { NATURES } from '../client/js/natures.js';
import {
  FORMES, NIVEAUX, LIBELLES_COMPETENCES, LIBELLES_ERREURS, GABARITS, gabaritParId, tirerItem, construireItem, FORMES_HISTORIQUES, MODES_PAR_DEFAUT,
} from '../client/js/gabarits.js';

test('chaque niveau ne cite que des compétences libellées', () => {
  for (const niveau of NIVEAUX) {
    for (const code of niveau.competences) assert.ok(LIBELLES_COMPETENCES[code], code);
  }
});

test('chaque gabarit a un identifiant unique et un niveau connu', () => {
  const ids = GABARITS.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of GABARITS) {
    assert.ok(NIVEAUX.some((n) => n.numero === g.niveau), g.id);
    for (const code of g.competences) assert.ok(LIBELLES_COMPETENCES[code], `${g.id} : ${code}`);
  }
});

test('les formes assemblent ce que leur motif annonce', () => {
  const k = FORMES.k.assembler({ k: -2, a: 3, b: -4 }, '1');
  assert.equal(versHtml(k), `−2(3x − 4)`);
  const carre = FORMES.carre.assembler({ a: 2, b: 3 }, 'y');
  assert.deepEqual(developper(carre), { x2: 4, xy: 12, y2: 9 });
  const diff = FORMES.diff.assembler({ a: 1, b: 3, c: 1, d: 3 }, '1');
  assert.deepEqual(developper(diff), { x2: 1, 1: -9 });
  const kx = FORMES.kx.assembler({ k: 2, a: 3, b: 4 }, '1');
  assert.deepEqual(developper(kx), { x2: 6, x: 8 });
  for (const forme of Object.values(FORMES)) {
    const trousDuMotif = forme.motif.filter((j) => j.startsWith('$')).map((j) => j.slice(1));
    assert.deepEqual([...new Set(trousDuMotif)], forme.trous);
  }
});

test('un item se rejoue depuis son gabarit et ses coefficients', () => {
  const h = creerHasard(11);
  for (const g of GABARITS) {
    const item = tirerItem(g, h);
    const rejoue = construireItem(item.gabarit, item.coefficients);
    assert.deepEqual(rejoue, item, g.id);
  }
});

// ── Vérification générique : cent tirages par gabarit ───────────────────────
// Pour chaque gabarit : les erreurs connues ne coïncident jamais avec la
// réponse juste, et un développement a toujours une structure.
for (const g of GABARITS) {
  test(`${g.id} : cent tirages sains`, () => {
    const h = creerHasard(100);
    for (let i = 0; i < 100; i++) {
      const palier = 1 + (i % 3);
      const item = tirerItem(g, h, { palier });
      if (item.sens === 'developper') {
        assert.ok(Array.isArray(item.structure) && item.structure.length > 0);
        for (const e of g.erreursConnues(item)) {
          assert.ok(!egal(e.reponse, item.attendu), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      } else if (item.sens === 'factoriser') {
        assert.ok(FORMES[item.forme], `${g.id} : forme ${item.forme}`);
        // Un piège « aucune identité » n'a pas de facteurs ; ses erreurs sont des formes.
        if (item.attendu.forme !== 'aucune') {
          assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${g.id} : l'attendu ne redonne pas l'énoncé`);
        }
        for (const e of g.erreursConnues(item)) {
          if (e.reponse.forme === 'aucune') continue;
          const developpe = developper(FORMES[e.reponse.forme].assembler(e.reponse.coefficients, item.second));
          assert.ok(!egal(developpe, item.enonce), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      } else {
        // Résoudre, canonique : la nature sait comparer ; la table ne coïncide jamais avec la juste.
        const nature = NATURES[item.sens];
        const juste = nature.versPolynome(item, item.attendu);
        for (const e of g.erreursConnues(item)) {
          assert.ok(!egal(nature.versPolynome(item, e.reponse), juste), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      }
      assert.ok(g.correction(item).length >= 1);
    }
  });
}

// ── Niveau 1 ────────────────────────────────────────────────────────────────
test('N1_DIST_DEV : plages et réponse', () => {
  const h = creerHasard(1);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_DIST_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k >= -9 && k <= 9 && k !== 0 && k !== 1);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b >= -9 && b <= 9 && b !== 0);
    assert.deepEqual(item.attendu, { x: k * a, 1: k * b });
    assert.deepEqual(item.structure, ['x', '1']);
  }
});

test('N1_DIST_DEV : erreurs connues', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const erreurs = gabaritParId('N1_DIST_DEV').erreursConnues(item);
  const parCode = Object.fromEntries(erreurs.map((e) => [e.code, e.reponse]));
  assert.deepEqual(parCode.DIST_PARTIELLE, { x: 6, 1: -5 });
  assert.deepEqual(parCode.SIGNE_MANGE, { x: 6, 1: 15 });
});

test('N1_SIGNE_DEV : k négatif, b négatif dans l’énoncé', () => {
  const h = creerHasard(2);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_SIGNE_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k <= -1 && k >= -9);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b <= -1 && b >= -9);
    assert.ok(versHtml(item.enonce).startsWith('−'));
  }
});

// ── Niveau 2 ────────────────────────────────────────────────────────────────
test('N2_DOUBLE_DEV : plages, exclusions et réponse', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 200; i++) {
    const item = tirerItem(gabaritParId('N2_DOUBLE_DEV'), h);
    const { a, b, c, d } = item.coefficients;
    for (const v of [a, b, c, d]) assert.ok(v >= -6 && v <= 6 && v !== 0);
    assert.notEqual(a * d + b * c, 0, 'termes croisés qui s’annulent : exclu');
    assert.deepEqual(item.attendu, { x2: a * c, x: a * d + b * c, 1: b * d });
    assert.deepEqual(item.structure, ['x2', 'x', '1']);
  }
});

test('N2_DOUBLE_DEV : erreurs connues', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 1, d: -4 }); // 2x² − 5x − 12
  const erreurs = gabaritParId('N2_DOUBLE_DEV').erreursConnues(item);
  const codes = erreurs.map((e) => e.code);
  assert.deepEqual(codes, ['DOUBLE_PARTIELLE', 'CROISE_SIGNE', 'CROISE_SIGNE', 'CROISE_SOMME', 'CROISE_SOMME']);
  assert.deepEqual(erreurs[0].reponse, { x2: 2, 1: -12 });
  assert.deepEqual(erreurs[1].reponse, { x2: 2, x: -11, 1: -12 }); // ad − bc = −8 − 3
  assert.deepEqual(erreurs[2].reponse, { x2: 2, x: 11, 1: -12 });  // −ad + bc
  assert.deepEqual(erreurs[3].reponse, { x2: 2, x: -8, 1: -12 });  // ad seul
  assert.deepEqual(erreurs[4].reponse, { x2: 2, x: 3, 1: -12 });   // bc seul
});

// ── Niveau 3 ────────────────────────────────────────────────────────────────
test('N3 : plages, pgcd 1, attendu cohérent', () => {
  const h = creerHasard(4);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  for (const id of ['N3_FACT_K', 'N3_FACT_X', 'N3_FACT_KX']) {
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(gabaritParId(id), h);
      const { k, a, b } = item.coefficients;
      assert.ok(a >= 1 && a <= 9);
      assert.ok(b >= -9 && b <= 9 && b !== 0);
      assert.equal(pgcd(a, Math.abs(b)), 1);
      if (id !== 'N3_FACT_X') assert.ok(k >= 2 && k <= 9);
      assert.equal(item.sens, 'factoriser');
      assert.equal(item.forme, { N3_FACT_K: 'k', N3_FACT_X: 'x', N3_FACT_KX: 'kx' }[id]);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce));
    }
  }
});

test('N3_FACT_K : énoncé et erreurs', () => {
  const item = construireItem('N3_FACT_K', { k: 3, a: 2, b: -5 }); // 6x − 15
  assert.deepEqual(item.enonce, { x: 6, 1: -15 });
  assert.deepEqual(item.attendu.coefficients, { k: 3, a: 2, b: -5 });
  const codes = gabaritParId('N3_FACT_K').erreursConnues(item).map((e) => e.code);
  assert.deepEqual(codes, ['FACT_RESTE_FAUX', 'FACT_RESTE_FAUX']);
});

test('N3_FACT_KX : erreurs dont la forme incomplète k(…)', () => {
  const item = construireItem('N3_FACT_KX', { k: 2, a: 3, b: 4 }); // 6x² + 8x
  assert.deepEqual(item.enonce, { x2: 6, x: 8 });
  const erreurs = gabaritParId('N3_FACT_KX').erreursConnues(item);
  assert.ok(erreurs.some((e) => e.code === 'FACT_INCOMPLETE' && e.reponse.forme === 'k'));
});

// ── Niveau 4 ────────────────────────────────────────────────────────────────
const IDS_N4 = ['N4_CARRE_PLUS_DEV', 'N4_CARRE_PLUS_FACT', 'N4_CARRE_MOINS_DEV', 'N4_CARRE_MOINS_FACT', 'N4_DIFF_DEV', 'N4_DIFF_FACT'];

test('N4 : les paliers règlent a et la lettre', () => {
  const h = creerHasard(5);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  for (const id of IDS_N4) {
    for (const palier of [1, 2, 3]) {
      for (let i = 0; i < 50; i++) {
        const item = tirerItem(gabaritParId(id), h, { palier });
        const { a, b, second } = item.coefficients;
        assert.equal(pgcd(a, b), 1);
        if (palier === 1) { assert.equal(a, 1); assert.equal(second, '1'); assert.ok(b >= 1 && b <= 9); }
        if (palier === 2) { assert.ok([2, 3].includes(a)); assert.equal(second, '1'); }
        if (palier === 3) { assert.ok([1, 2, 3].includes(a)); assert.equal(second, 'y'); assert.ok(b >= 1 && b <= 3); }
      }
    }
    // sans option, palier 1
    assert.equal(tirerItem(gabaritParId(id), h).coefficients.a, 1);
  }
});

test('N4 développements : attendu et structure', () => {
  const plus = construireItem('N4_CARRE_PLUS_DEV', { a: 2, b: 3, second: '1' });
  assert.deepEqual(plus.attendu, { x2: 4, x: 12, 1: 9 });
  assert.deepEqual(plus.structure, ['x2', 'x', '1']);
  const moins = construireItem('N4_CARRE_MOINS_DEV', { a: 1, b: 2, second: 'y' });
  assert.deepEqual(moins.attendu, { x2: 1, xy: -4, y2: 4 });
  assert.deepEqual(moins.structure, ['x2', 'xy', 'y2']);
  const diff = construireItem('N4_DIFF_DEV', { a: 3, b: 1, second: '1' });
  assert.deepEqual(diff.attendu, { x2: 9, 1: -1 });
  assert.equal(versHtml(diff.enonce), '(3x + 1)(3x − 1)');
});

test('N4_CARRE_MOINS_DEV : les erreurs connues', () => {
  const item = construireItem('N4_CARRE_MOINS_DEV', { a: 2, b: 3, second: '1' }); // 4x² − 12x + 9
  const parCode = {};
  for (const e of gabaritParId('N4_CARRE_MOINS_DEV').erreursConnues(item)) parCode[e.code] = e.reponse;
  assert.deepEqual(parCode.DP_OUBLIE, { x2: 4, 1: 9 });
  assert.deepEqual(parCode.DP_MOITIE, { x2: 4, x: -6, 1: 9 });
  assert.deepEqual(parCode.SIGNE_CARRE, { x2: 4, x: -12, 1: -9 });
  assert.deepEqual(parCode.CARRE_COEF, { x2: 2, x: -12, 1: 9 });
  const sansCoef = gabaritParId('N4_CARRE_MOINS_DEV').erreursConnues(construireItem('N4_CARRE_MOINS_DEV', { a: 1, b: 3, second: '1' }));
  assert.ok(!sansCoef.some((e) => e.code === 'CARRE_COEF'), 'CARRE_COEF n’existe que si a ≥ 2');
});

test('N4 factorisations : énoncé, forme et erreurs', () => {
  const plus = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' });
  assert.deepEqual(plus.enonce, { x2: 1, x: 6, 1: 9 });
  assert.equal(plus.forme, 'carre');
  assert.deepEqual(plus.attendu.coefficients, { a: 1, b: 3 });
  const moins = construireItem('N4_CARRE_MOINS_FACT', { a: 2, b: 3, second: 'y' });
  assert.deepEqual(moins.attendu.coefficients, { a: 2, b: -3 });
  const diff = construireItem('N4_DIFF_FACT', { a: 2, b: 3, second: '1' });
  assert.deepEqual(diff.enonce, { x2: 4, 1: -9 });
  assert.equal(diff.forme, 'diff');
  assert.deepEqual(diff.attendu.coefficients, { a: 2, b: 3, c: 2, d: 3 });
  const codes = gabaritParId('N4_DIFF_FACT').erreursConnues(diff).map((e) => e.code);
  assert.deepEqual(codes, ['CARRE_COEF', 'CARRE_COEF']);
  const codesPlus = gabaritParId('N4_CARRE_PLUS_FACT').erreursConnues(plus).map((e) => e.code);
  assert.deepEqual(codesPlus, ['SIGNE_CARRE', 'CARRE_COEF']); // a = 1 : pas de CARRE_COEF sur a, mais b = 3 ≥ 2
});

// ── Lisibilité des corrections ──────────────────────────────────────────────
test('les corrections écrivent « x », jamais « 1x », et parenthèsent les négatifs', () => {
  const item = construireItem('N1_DIST_DEV', { k: -7, a: 1, b: -1 });
  const lignes = gabaritParId('N1_DIST_DEV').correction(item);
  assert.ok(!lignes[0].includes('1x'), lignes[0]);
  assert.ok(lignes[0].includes('(−7) × (−1)'), lignes[0]);
  const double = construireItem('N2_DOUBLE_DEV', { a: 1, b: 2, c: 1, d: -3 });
  const l2 = gabaritParId('N2_DOUBLE_DEV').correction(double);
  assert.ok(!l2[0].includes('1x'), l2[0]);
});

test('N1 : avec k = −1, le signe mangé est nommé SIGNE_MANGE, pas DIST_PARTIELLE', () => {
  const item = construireItem('N1_SIGNE_DEV', { k: -1, a: 3, b: -5 }); // −(3x − 5)
  const erreurs = gabaritParId('N1_SIGNE_DEV').erreursConnues(item);
  // Les deux erreurs donnent la même réponse (−3x − 5) : la première listée gagne.
  const premiere = erreurs.find((e) => egal(e.reponse, { x: -3, 1: -5 }));
  assert.equal(premiere.code, 'SIGNE_MANGE');
});

test('construireItem pose formes, modes et enonceHtml', () => {
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.deepEqual(item.formes, FORMES_HISTORIQUES);
  assert.deepEqual(item.modes, MODES_PAR_DEFAUT);
  assert.equal(item.enonceHtml, undefined);
  assert.ok(FORMES.aucune && FORMES.aucune.trous.length === 0 && FORMES.aucune.assembler({}, '1') === null);
  assert.ok(!FORMES_HISTORIQUES.includes('aucune'));
});

// ── Tranche 4 : niveau 5 ────────────────────────────────────────────────────

test('niveau 5 : quatre gabarits RECO, formes et modes restreints', () => {
  const ids = GABARITS.filter((g) => g.niveau === 5).map((g) => g.id).sort();
  assert.deepEqual(ids, ['N5_RECO_AUCUNE', 'N5_RECO_CARRE_MOINS', 'N5_RECO_CARRE_PLUS', 'N5_RECO_DIFF']);
  for (const g of GABARITS.filter((x) => x.niveau === 5)) {
    assert.deepEqual(g.competences, ['RECO']);
    assert.deepEqual(g.formes, ['carre', 'diff', 'aucune']);
    assert.deepEqual(g.modes, ['trous', 'chasse']);
  }
});

test('niveau 5 : les pièges ne sont jamais une identité, et l’attendu porte son code', () => {
  const g = gabaritParId('N5_RECO_AUCUNE');
  const h = creerHasard(500);
  const pieges = new Set();
  for (let i = 0; i < 300; i++) {
    const item = tirerItem(g, h);
    const { piege, b, c } = item.coefficients;
    pieges.add(piege);
    assert.equal(item.attendu.forme, 'aucune');
    assert.ok(['RECO_SOMME_CARRES', 'RECO_FAUX_CARRE'].includes(item.attendu.code));
    const e = item.enonce;
    if (piege === 'somme') assert.ok(!('x' in e) && e['1'] === b * b && e['1'] > 0);
    if (piege === 'fauxCarre') assert.ok(Math.abs(e.x) === 2 * b && e['1'] !== b * b && e['1'] >= 1);
    if (piege === 'fauxDouble') assert.ok(Math.abs(e.x) !== 2 * b && e['1'] === b * b && Math.abs(e.x) === c);
  }
  assert.deepEqual([...pieges].sort(), ['fauxCarre', 'fauxDouble', 'somme']);
});

test('niveau 5 : une identité tirée sans seconde lettre, a de 1 à 3', () => {
  const h = creerHasard(501);
  for (const id of ['N5_RECO_CARRE_PLUS', 'N5_RECO_CARRE_MOINS', 'N5_RECO_DIFF']) {
    for (let i = 0; i < 50; i++) {
      const item = tirerItem(gabaritParId(id), h);
      assert.equal(item.coefficients.second, '1');
      assert.ok(item.coefficients.a >= 1 && item.coefficients.a <= 3);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce));
      assert.ok(gabaritParId(id).erreursConnues(item).some((e) => e.code === 'RECO_MANQUEE'));
    }
  }
});

// ── Tranche 4 : niveau 6 ────────────────────────────────────────────────────

test('niveau 6, composées : mille tirages sans facteur dégénéré ni contenu, enonceHtml présent', () => {
  for (const id of ['N6_COMPOSE_DIFF', 'N6_COMPOSE_COMMUN']) {
    const g = gabaritParId(id);
    const h = creerHasard(600);
    for (let i = 0; i < 1000; i++) {
      const item = tirerItem(g, h);
      assert.equal(item.forme, 'produit');
      assert.deepEqual(item.formes, ['produit']);
      assert.ok(typeof item.enonceHtml === 'string' && item.enonceHtml.includes(')'));
      const { a, b, c, d } = item.attendu.coefficients;
      assert.ok(a !== 0 && c !== 0 && b !== 0 && d !== 0, `${id} : facteur dégénéré ${JSON.stringify(item.attendu.coefficients)}`);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${id} : l'attendu ne redonne pas l'énoncé`);
      // Pas de contenu : estFactorisee le vérifie, et le juge dirait FACT_INCOMPLETE sinon.
      assert.ok(estFactorisee(item.attendu.facteurs), `${id} : contenu restant`);
    }
  }
});

test('niveau 6, produit nul : solutions entières distinctes, une racine nulle s’affiche (Review Focus 3)', () => {
  const g = gabaritParId('N6_PRODUIT_NUL');
  const h = creerHasard(601);
  let zero = false;
  for (let i = 0; i < 1000; i++) {
    const item = tirerItem(g, h);
    assert.equal(item.sens, 'resoudre');
    assert.deepEqual(item.modes, ['trous', 'chasse']);
    const [r1, r2] = item.attendu.solutions;
    assert.ok(Number.isInteger(r1) && Number.isInteger(r2) && r1 !== r2);
    assert.ok(item.enonceHtml.endsWith(' = 0'));
    for (const e of g.erreursConnues(item)) {
      const [s1, s2] = e.reponse.solutions;
      assert.ok(s1 !== s2, `${e.code} : deux solutions égales`);
      assert.ok(!(new Set([s1, s2]).size === 2 && [r1, r2].every((r) => [s1, s2].includes(r))), `${e.code} coïncide avec la juste`);
    }
    if (r1 === 0 || r2 === 0) zero = true;
  }
  assert.ok(zero, 'une racine nulle a été tirée');
  const item0 = construireItem('N6_PRODUIT_NUL', { r1: 0, r2: 3, a1: 2, a2: 1 });
  assert.equal(item0.enonceHtml, '(2x)(x − 3) = 0'); // le moteur n'ôte les parenthèses que pour « x » seul
  assert.ok(g.erreursConnues(item0).every((e) => e.reponse.solutions.every((s) => !Object.is(s, -0))), 'jamais −0');
  assert.ok(!g.erreursConnues(item0).some((e) => e.reponse.solutions.includes(0) && e.reponse.solutions.includes(3)), 'pas de variante égale à la juste');
});

// ── Tranche 4 : bonus ───────────────────────────────────────────────────────

test('bonus : b pair non nul, c de −9 à 9, attendu entier', () => {
  const g = gabaritParId('BONUS_CANONIQUE');
  const h = creerHasard(700);
  for (let i = 0; i < 500; i++) {
    const item = tirerItem(g, h);
    const { b, c } = item.coefficients;
    assert.ok(b % 2 === 0 && b !== 0 && Math.abs(b) <= 8);
    assert.ok(c >= -9 && c <= 9);
    assert.ok(Number.isInteger(item.attendu.p) && Number.isInteger(item.attendu.q));
    assert.equal(item.attendu.p, b / 2);
    assert.equal(item.attendu.q, c - (b * b) / 4);
    assert.deepEqual(item.modes, ['trous', 'chasse']);
  }
});

test('aucun message de table ni d’attendu ne contient de HTML : ils s’affichent en texte (relecture)', () => {
  for (const g of GABARITS) {
    const h = creerHasard(900);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const messages = g.erreursConnues(item).map((e) => e.message);
      if (item.attendu.message) messages.push(item.attendu.message);
      for (const m of messages) assert.ok(!m.includes('<'), `${g.id} : balise dans « ${m} »`);
    }
  }
});

test('chaque code d’erreur des tables, de l’attendu et du juge a un libellé court', () => {
  const codes = new Set(['CALCUL', 'RECO_FORME', 'FACT_INCOMPLETE', 'RECO_MANQUEE']);
  for (const g of GABARITS) {
    const h = creerHasard(777);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      for (const e of g.erreursConnues(item)) codes.add(e.code);
      if (item.attendu.code) codes.add(item.attendu.code);
    }
  }
  for (const code of codes) assert.ok(typeof LIBELLES_ERREURS[code] === 'string' && LIBELLES_ERREURS[code].length > 3, `libellé manquant : ${code}`);
});
