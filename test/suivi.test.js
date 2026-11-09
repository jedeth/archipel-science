// test/suivi.test.js — le calcul du suivi pour la page parent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression, enregistrerTentative, etatCompetence } from '../client/js/adaptatif.js';
import { construireItem } from '../client/js/gabarits.js';
import { competencesDuGabarit, competencesVoisines, echapperHtml, mediane, bilanCompetence, courbeMaitrise, resumeEleve, resumePhysique, dessinerCourbe } from '../client/js/suivi.js';

/** Joue n tentatives d'un item, justes ou fausses (le code d'erreur sinon). */
function jouer(p, id, coefficients, resultats, temps = 4000) {
  const item = construireItem(id, coefficients);
  for (const r of resultats) {
    enregistrerTentative(p, item, r === true ? { juste: true } : { juste: false, code: r }, temps);
  }
}

test('competencesDuGabarit : par le gabarit, vide si inconnu', () => {
  // Un gabarit entraîne souvent deux compétences : le niveau 1 travaille le
  // signe en même temps que la distributivité.
  assert.deepEqual(competencesDuGabarit('N1_DIST_DEV'), ['DIST', 'SIGNE']);
  assert.deepEqual(competencesDuGabarit('N1_SIGNE_DEV'), ['SIGNE', 'DIST']);
  assert.deepEqual(competencesDuGabarit('N3_FACT_K'), ['FACT_COMMUN']);
  assert.deepEqual(competencesDuGabarit('INCONNU'), []);
});

test('mediane : impair, pair, vide', () => {
  assert.equal(mediane([5, 1, 3]), 3);
  assert.equal(mediane([4, 1, 3, 2]), 2.5);
  assert.equal(mediane([]), null);
});

test('bilanCompetence : taux et maîtrise comme l’engin, erreurs par type et temps médian sur l’historique', () => {
  const p = creerProgression();
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, [true, 'DIST_PARTIELLE', true, 'DIST_PARTIELLE', 'CALCUL', true], 3000);
  jouer(p, 'N1_DIST_DEV', { k: 3, a: 2, b: 5 }, [true], 9000);
  const b = bilanCompetence(p, 'DIST');
  const e = etatCompetence(p, 'DIST');
  assert.equal(b.taux, e.taux);
  assert.equal(b.maitrisee, e.maitrisee);
  assert.equal(b.nbTentatives, 7);
  assert.equal(b.nbItems, 7);
  assert.deepEqual(b.erreurs, { DIST_PARTIELLE: 2, CALCUL: 1 });
  assert.equal(b.tempsMedian, 3, 'médiane de six 3000 et un 9000, en secondes');
  const vide = bilanCompetence(p, 'CANONIQUE'); // jamais jouée ici
  assert.deepEqual([vide.nbTentatives, vide.nbItems, vide.erreurs, vide.tempsMedian], [0, 0, {}, null]);
});

test('courbeMaitrise : un point par item de la compétence, taux glissant sur dix, dates croissantes (Review Focus 4)', () => {
  const p = creerProgression();
  assert.deepEqual(courbeMaitrise(p, 'DIST'), []);
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, [true, true, 'CALCUL', true]);
  jouer(p, 'N3_FACT_K', { k: 2, a: 3, b: 4 }, [true]); // une autre compétence : pas dans la courbe de DIST
  const courbe = courbeMaitrise(p, 'DIST');
  assert.equal(courbe.length, 4);
  assert.deepEqual(courbe.map((pt) => pt.taux), [1, 1, 2 / 3, 3 / 4]);
  for (let i = 1; i < courbe.length; i++) assert.ok(courbe[i].date >= courbe[i - 1].date);
  // Au-delà de dix items, la fenêtre glisse.
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, Array(10).fill(true));
  assert.equal(courbeMaitrise(p, 'DIST').at(-1).taux, 1);
});

test('resumeEleve : dragon, compétences maîtrisées, niveaux, dernière session, records ; neuf sans planter', () => {
  const p = creerProgression();
  const r = resumeEleve(p);
  assert.deepEqual([r.stade, r.maitrisees, r.total, r.niveauxOuverts, r.derniereSession, r.records], [0, 0, 16, [1], null, {}]);
  p.sessions.push({ date: '2026-10-12T10:00:00.000Z', nbItems: 10, nbJustes: 8, suggestion: 'SIGNE' });
  p.creature = { nom: 'Zog', stade: 2 };
  p.defis = { records: { 1: { justes: 5, date: 'd' } }, parties: [] };
  const r2 = resumeEleve(p);
  assert.equal(r2.nom, 'Zog');
  assert.equal(r2.derniereSession.nbJustes, 8);
  assert.equal(r2.records[1].justes, 5);
});

test('dessinerCourbe : un SVG accessible, autant de points que fournis, vide gracieux', () => {
  const vide = dessinerCourbe([]);
  assert.ok(vide.startsWith('<svg class="courbe"') && vide.includes('aria-label="Pas encore de tentative"'));
  const svg = dessinerCourbe([{ date: 'a', taux: 0.5 }, { date: 'b', taux: 1 }, { date: 'c', taux: 0.75 }]);
  assert.ok(svg.includes('<polyline'));
  assert.equal((svg.match(/points="([^"]+)"/)[1].trim().split(/\s+/)).length, 3);
  assert.ok(svg.includes('75 %'), 'le dernier taux est dans le libellé');
  const seul = dessinerCourbe([{ date: 'a', taux: 1 }]);
  assert.ok(seul.includes('<circle'), 'un seul point : un point, pas une ligne');
});

test('competencesVoisines : celles qu’une réinitialisation emporte avec elle (relecture)', () => {
  // Les gabarits du niveau 1 entraînent DIST et SIGNE : effacer l'un touche l'autre.
  assert.deepEqual(competencesVoisines('DIST'), ['SIGNE']);
  assert.deepEqual(competencesVoisines('SIGNE').sort(), ['DIST', 'DOUBLE']);
  assert.deepEqual(competencesVoisines('FACT_COMMUN'), [], 'seule sur ses gabarits');
  assert.deepEqual(competencesVoisines('CANONIQUE'), []);
  assert.deepEqual(competencesVoisines('INCONNUE'), []);
});

test('echapperHtml : ce qui vient des fichiers ne peut pas devenir une balise (relecture)', () => {
  assert.equal(echapperHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(echapperHtml('a & "b"'), 'a &amp; &quot;b&quot;');
  assert.equal(echapperHtml(null), '');
  assert.equal(echapperHtml('la distributivité'), 'la distributivité');
});

test('resumePhysique : les exercices, les détours, et le geste qui en provoque le plus (tranche 11)', () => {
  assert.deepEqual(resumePhysique(creerProgression()), { exercices: [], detours: 0, gesteDetours: null });
  const p = creerProgression();
  p.physique = {
    exercices: {
      E1_TEMPS_DE_CHUTE: { tentatives: 3, sans_faute: 1, echecs: {}, detours: { declenches: 2, reussis: 1, echoues: 1, partiels: 0, items: 9 } },
      E3_HAUTEUR: { tentatives: 1, sans_faute: 1, echecs: {} },
    },
    detours_par_geste: { G_ISOLER_CARRE: 2, G_CARRE: 1 },
  };
  const r = resumePhysique(p);
  assert.equal(r.detours, 3);
  assert.deepEqual(r.gesteDetours, { code: 'G_ISOLER_CARRE', nombre: 2 });
  assert.deepEqual(r.exercices[1], { id: 'E3_HAUTEUR', tentatives: 1, sansFaute: 1, detours: null });
});
