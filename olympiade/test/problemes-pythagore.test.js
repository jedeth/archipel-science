// test/problemes-pythagore.test.js — les problèmes rédigés de Pythagore (tranche 15).
//
// Ce que ce test protège : chaque exercice tiré se rejoue à l'identique ; aucun
// texte ne garde une {clé} non remplie ; chaque étape est jugeable (la bonne réponse
// est juste, chaque erreur connue reconnue sous son code) ; les longueurs sont
// cohérentes (Pythagore vérifié sur les valeurs) ; un exercice se déroule jusqu'au
// bout ; un détour revient au même exercice de Pythagore. Et la chute libre ne change pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { PYTHAGORE } from '../client/donnees/pythagore.js';
import {
  tirerExercice, construireExercice, jugerEtape, reponseJusteEtape, creerDeroule, avancer,
  idsExercices, modelesAccessibles, exerciceParId, ordreSession, marquerFicheVue, IDS_EXERCICES,
} from '../client/js/physique.js';
import { demarrerRoutage, reprendreExercice } from '../client/js/routage.js';
import { creerProgression } from '../client/js/adaptatif.js';

const IDS = ['P1_HYPOTENUSE', 'P2_COTE', 'P3_RECIPROQUE', 'P4_DEUX_TRIANGLES'];

/** Tous les textes d'un exercice construit, pour y chercher une {clé} oubliée. */
function textes(ex) {
  const t = [ex.situation, ex.question, ex.verification];
  for (const e of ex.etapes) {
    t.push(e.item.enonceHtml, ...(e.correction ?? []), e.explication ?? '');
    for (const o of e.item.options ?? []) t.push(o.html, o.message ?? '');
  }
  return t.join(' | ');
}

test('le modèle Pythagore : quatre exercices, de 4e ; la chute libre garde les siens', () => {
  assert.deepEqual(idsExercices('pythagore'), IDS);
  assert.deepEqual(IDS_EXERCICES, ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']);
  assert.deepEqual(modelesAccessibles('4e').map((m) => m.id), ['pythagore']);
  assert.deepEqual(modelesAccessibles(null).map((m) => m.id), ['chute_libre', 'pythagore']);
  assert.deepEqual(modelesAccessibles('CM2'), []);
  assert.equal(exerciceParId('P3_RECIPROQUE').idModele, 'pythagore');
  assert.deepEqual([...ordreSession(creerHasard(1), 'pythagore')].sort(), [...IDS].sort());
});

for (const id of IDS) {
  test(`${id} : cent tirages rejouables, sans {clé} oubliée, chaque étape jugeable`, () => {
    const h = creerHasard(15);
    for (let i = 0; i < 100; i++) {
      const ex = tirerExercice(id, h);
      assert.equal(ex.modele, 'pythagore');
      assert.equal(JSON.stringify(construireExercice(id, ex.tirage)), JSON.stringify(ex), 'rejouable');
      const tout = textes(ex);
      assert.ok(!/\{\w+\}/.test(tout), `${id} : clé non remplie dans « ${tout.match(/[^|]*\{\w+\}[^|]*/)?.[0]} »`);
      if (id === 'P3_RECIPROQUE') assert.equal(ex.figure, null);
      else assert.ok(ex.figure.startsWith('<svg'), `${id} : une figure`);
      for (const e of ex.etapes) {
        assert.equal(jugerEtape(e, reponseJusteEtape(e)).juste, true, `${id} ${e.cle} : la bonne réponse`);
        if (e.type === 'lecture') {
          const htmls = e.item.options.map((o) => o.html);
          assert.equal(new Set(htmls).size, htmls.length, `${id} ${e.cle} : options distinctes (${htmls.join(' / ')})`);
          for (const o of e.item.options.filter((x) => x.code)) {
            assert.equal(jugerEtape(e, { choix: o.id }).code, o.code);
            assert.ok(PYTHAGORE.erreurs_lecture[o.code], `${o.code} absent de erreurs_lecture`);
          }
        } else {
          assert.equal(e.item.modele, 'pythagore');
          for (const err of e.table) assert.equal(jugerEtape(e, err.reponse).code, err.code, `${id} ${e.cle} : ${err.code}`);
        }
      }
    }
  });
}

test('les longueurs sont celles de Pythagore', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 50; i++) {
    const p1 = tirerExercice('P1_HYPOTENUSE', h).valeurs;
    assert.equal(p1.c * p1.c, p1.a * p1.a + p1.b * p1.b);
    const p4 = tirerExercice('P4_DEUX_TRIANGLES', h).valeurs;
    assert.equal(p4.ac * p4.ac, p4.ab * p4.ab + p4.bc * p4.bc);
    assert.equal(p4.ad * p4.ad, p4.ac * p4.ac + p4.cd * p4.cd);
  }
});

test('P1 à la main : la rédaction complète en six étapes, et ses réponses', () => {
  const ex = construireExercice('P1_HYPOTENUSE', { jeu: 0, droit: 0, swap: 0, miroir: 0, triplet: 0, sensTriplet: 0 });
  assert.deepEqual(ex.etapes.map((e) => e.cle), ['TRIANGLE', 'HYPOTENUSE', 'EGALITE', 'REMPLACER', 'CALCULER', 'CONCLUSION']);
  assert.equal(ex.situation, 'Sur la figure codée, AB = 3 cm et AC = 4 cm.');
  const remplacer = ex.etapes[3];
  assert.equal(remplacer.item.attendu.valeur, 25);
  assert.equal(jugerEtape(remplacer, { valeur: 7 }).code, 'CARRES_OUBLIES');
  assert.equal(jugerEtape(remplacer, { valeur: 49 }).code, 'CARRE_DE_LA_SOMME');
  assert.equal(jugerEtape(ex.etapes[4], { valeur: 25 }).code, 'RACINE_OUBLIEE');
  assert.equal(ex.etapes[4].item.unite, null, 'la conclusion demande l’unité : le champ ne la donne pas');
});

test('un exercice de Pythagore se déroule jusqu’au bout ; un détour revient au même exercice', () => {
  const d = creerDeroule(tirerExercice('P2_COTE', creerHasard(4)));
  while (d.index < 4) avancer(d, jugerEtape(d.exercice.etapes[d.index], reponseJusteEtape(d.exercice.etapes[d.index])));
  // L'étape « calculer » ratée deux fois sur un geste non maîtrisé : le détour.
  const etape = d.exercice.etapes[d.index];
  avancer(d, jugerEtape(etape, { valeur: 999 }), { gesteMaitrise: false });
  const r = avancer(d, jugerEtape(etape, { valeur: 999 }), { gesteMaitrise: false });
  assert.equal(r.action, 'detour');
  assert.equal(r.geste, 'G_PYTHA_COTE');
  const routage = JSON.parse(JSON.stringify(demarrerRoutage({ deroule: d, geste: r.geste, session: { ordre: IDS, rang: 0, finis: [] }, date: '2026-11-16' })));
  assert.equal(routage.modele, 'pythagore');
  const { deroule } = reprendreExercice(routage);
  assert.equal(JSON.stringify(deroule.exercice), JSON.stringify(d.exercice));
  avancer(deroule, jugerEtape(etape, reponseJusteEtape(etape)));
  while (!deroule.fini) avancer(deroule, jugerEtape(deroule.exercice.etapes[deroule.index], reponseJusteEtape(deroule.exercice.etapes[deroule.index])));
  assert.equal(deroule.fini, true);
});

test('la fiche vue se retient par modèle ; celle de la chute libre garde son champ', () => {
  const p = creerProgression();
  assert.equal(marquerFicheVue(p, '2026-11-16', 'pythagore'), true);
  assert.equal(marquerFicheVue(p, '2026-11-17', 'pythagore'), false);
  assert.equal(marquerFicheVue(p, '2026-11-16'), true, 'la chute libre, elle, n’a pas encore été vue');
  assert.deepEqual(p.physique.fiches_vues, { pythagore: '2026-11-16' });
  assert.equal(p.physique.fiche_vue_le, '2026-11-16');
});

// ── Les suites de la relecture de la tranche 15 (chaque « Important » reproduit) ──

test('relecture 2 : le message d’une lecture ratée ne donne pas la bonne option (la fiche d’abord, la réponse au second échec)', () => {
  const h = creerHasard(31);
  for (const id of IDS) {
    for (let i = 0; i < 40; i++) {
      for (const e of tirerExercice(id, h).etapes.filter((x) => x.type === 'lecture')) {
        const bonne = e.item.options.find((o) => o.code === null).html;
        for (const o of e.item.options.filter((x) => x.code)) {
          assert.ok(!jugerEtape(e, { choix: o.id }).message.includes(bonne), `${id} ${e.cle} : « ${o.message} » donne « ${bonne} »`);
        }
      }
    }
  }
});

test('relecture 3 : quand le détour est proposé, le message ne donne pas la réponse (retenter ne doit pas être recopier)', () => {
  const h = creerHasard(32);
  for (const id of [...IDS, 'E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']) {
    for (let i = 0; i < 20; i++) {
      const ex = tirerExercice(id, h);
      ex.etapes.forEach((e, k) => {
        if (e.type !== 'geste') return;
        for (const err of e.table) {
          const d = creerDeroule(ex);
          d.index = k;
          const r = avancer(d, jugerEtape(e, err.reponse), { gesteMaitrise: false });
          if (r.action !== 'proposer') continue;
          const juste = e.item.sens === 'choisir'
            ? [e.item.options.find((o) => o.code === null).html.replace(/^Oui, /, '')]
            : e.item.sens === 'calculer' ? [String(e.item.attendu.valeur).replace('.', ',')] : [];
          for (const j of juste) assert.ok(!r.verdict.message.includes(j), `${id} ${e.cle} ${err.code} : « ${r.verdict.message} » donne « ${j} »`);
        }
      });
    }
  }
});
