// test/case-vide.test.js — UNE CASE VIDE N'EST JAMAIS UNE FAUTE (23/12/2026, PROCHAINE-TRANCHE.md partie D).
//
// Le défaut : pour z = ½·g·t², l'élève choisissait √(☐·z / ☐·g), écrivait 2 devant z et laissait vide la
// case devant g (il n'y a rien à y mettre) ; un trou vide valait 0, la case attendait 1 : compté faux.
// L'audit de claude.ai en a trouvé vingt gabarits. La règle : une réponse où il reste une case vide n'est
// pas jugée (trous.js : caseVide), et l'écran le dit (saisie.js : MESSAGE_CASE_VIDE).
//
// L'ESSAI GÉNÉRAL, pour tous les gabarits à cases, présents et à venir : pour chaque tirage, la réponse
// complète (avec ses 1 écrits) est juste ; la même réponse privée d'UNE case quelconque n'est pas une
// réponse qu'on juge, c'est une case vide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOUS_GABARITS } from '../client/js/graphe.js';
import { construireItem } from '../client/js/gabarits.js';
import { fabriquerItem } from '../client/js/gabarits-physique.js';
import { creerHasard } from '../client/js/hasard.js';
import { polynome } from '../client/js/moteur.js';
import { diagnostiquer } from '../client/js/erreurs.js';
import { reponseDesTrous, solutionsDepuis, canoniqueDepuis, affineDepuis, isolationDepuis, estUneCaseVide } from '../client/js/trous.js';

// Les vingt gabarits de l'audit (le brief les nomme).
const AUDIT = ['GN_ISOLER_K', 'GN_ISOLER_DEMI', 'GH_ISOLER_T', 'N4_CARRE_PLUS_DEV', 'N4_CARRE_MOINS_DEV', 'N4_DIFF_DEV', 'N4_CARRE_PLUS_FACT', 'N4_CARRE_MOINS_FACT', 'N4_DIFF_FACT',
  'N6_COMPOSE_DIFF', 'N6_COMPOSE_COMMUN', 'N5_RECO_CARRE_PLUS', 'N5_RECO_CARRE_MOINS', 'N5_RECO_DIFF', 'N3_FACT_X', 'N3_FACT_K', 'N3_FACT_KX', 'N2_DOUBLE_DEV', 'N1_SIGNE_DEV', 'N1_DIST_DEV'];

// Les natures à cases.
const A_CASES = new Set(['developper', 'factoriser', 'isoler', 'canonique', 'resoudre', 'affine']);

const itemDe = (g, c) => (g.niveau !== undefined ? construireItem(g.id, c) : fabriquerItem(g, c));

/*
  Les cases de la réponse attendue, dans l'ordre : [{ nom, valeur }], et la fonction qui les relit comme
  le composant de saisie (même lecture que trous.js : les fonctions pures, puis la réponse jugée).
*/
function casesEtLecture(item) {
  const a = item.attendu;
  switch (item.sens) {
    case 'developper':
      return { cases: item.structure.map((m) => ({ nom: m, valeur: a[m] ?? 0 })), lire: (cs) => { const r = reponseDesTrous(cs); return r === null || estUneCaseVide(r) ? r : polynome(r); } };
    case 'factoriser':
      return { cases: Object.entries(a.coefficients).map(([nom, valeur]) => ({ nom, valeur })), lire: (cs) => { const r = reponseDesTrous(cs); return r === null || estUneCaseVide(r) ? r : { forme: a.forme, coefficients: r }; } };
    case 'isoler': {
      const cases = Object.entries(a.coefficients).map(([nom, valeur]) => ({ nom, valeur }));
      const texte = a.valeur === undefined ? null : String(a.valeur);
      return { cases, lire: (cs) => isolationDepuis(a.forme, cs.length === 0 ? undefined : reponseDesTrous(cs), texte, a.valeur !== undefined) };
    }
    case 'canonique':
      return { cases: [{ nom: 'p', valeur: a.p }, { nom: 'q', valeur: a.q }], lire: (cs) => canoniqueDepuis(cs[0].valeur, cs[1].valeur) };
    case 'resoudre':
      return { cases: a.solutions.map((valeur, i) => ({ nom: `s${i}`, valeur })), lire: (cs) => solutionsDepuis(cs[0].valeur, cs[1].valeur) };
    case 'affine':
      return { cases: [{ nom: 'a', valeur: a.a }, { nom: 'b', valeur: a.b }], lire: (cs) => affineDepuis(cs[0].valeur, cs[1].valeur) };
    default:
      throw new Error(item.sens);
  }
}

test('les vingt gabarits de l\'audit existent et ont des cases', () => {
  for (const id of AUDIT) {
    const g = TOUS_GABARITS.find((x) => x.id === id);
    assert.ok(g, id);
    assert.ok(A_CASES.has(g.sens), `${id} : ${g.sens}`);
  }
});

test('tous les gabarits à cases, 60 tirages chacun : la réponse complète est juste, une case vidée n\'est jamais jugée', () => {
  const vus = new Set();
  let avecUnUn = 0, casesVidees = 0;
  for (const g of TOUS_GABARITS) {
    const modes = g.modes ?? ['trous'];
    if (!modes.includes('trous') || !A_CASES.has(g.sens)) continue;
    const h = creerHasard(2026);
    for (let i = 0; i < 60; i++) {
      const item = itemDe(g, g.tirer(h, {}));
      if (item.attendu?.forme === 'aucune') continue;   // « aucune identité » n'a pas de case
      const { cases, lire } = casesEtLecture(item);
      if (cases.length === 0) continue;
      vus.add(g.id);
      if (cases.some((c) => c.valeur === 1 || c.valeur === -1)) avecUnUn++;
      // Complète, 1 compris : juste.
      assert.equal(diagnostiquer(item, lire(cases)).juste, true, `${g.id} : la réponse complète ${JSON.stringify(cases)}`);
      // Une case vidée, n'importe laquelle : une case vide (pas une réponse jugée), s'il en reste une remplie.
      if (cases.length < 2) continue;
      for (let k = 0; k < cases.length; k++) {
        const r = lire(cases.map((c, j) => (j === k ? { ...c, valeur: null } : c)));
        assert.equal(estUneCaseVide(r), true, `${g.id} : la case ${cases[k].nom} vidée → ${JSON.stringify(r)}`);
        casesVidees++;
      }
    }
  }
  for (const id of AUDIT) assert.ok(vus.has(id), `${id} passe l'essai`);
  assert.ok(avecUnUn > 200, `des réponses avec un 1 devant une lettre (${avecUnUn})`);
  assert.ok(casesVidees > 2000, `des cases vidées (${casesVidees})`);
});

test('GH_ISOLER_T : 2 et une case vide n\'est pas jugé ; 2 et 1, c\'est juste', () => {
  const g = TOUS_GABARITS.find((x) => x.id === 'GH_ISOLER_T');
  const item = itemDe(g, g.tirer(creerHasard(7), {}));
  assert.equal(item.attendu.forme, 'racine_tout');
  const { lire } = casesEtLecture(item);
  const vide = lire([{ nom: 'a', valeur: 2 }, { nom: 'b', valeur: null }]);
  assert.equal(estUneCaseVide(vide), true);
  assert.equal(diagnostiquer(item, lire([{ nom: 'a', valeur: 2 }, { nom: 'b', valeur: 1 }])).juste, true);
});
