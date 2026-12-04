// test/physique.test.js — le déroulé d'un exercice de physique (client/js/physique.js).
//
// Ce que ce test protège :
//   · chaque exercice tiré a des valeurs réalistes, se rejoue à l'identique
//     depuis son tirage, et chacune de ses étapes est un item que les natures
//     savent juger, avec les erreurs du gabarit RECONNUES sous leur code ;
//   · la correction d'une étape ne donne jamais la réponse d'une étape suivante ;
//   · le déroulé : fiche au premier échec de lecture, réponse donnée au second,
//     un second essai pour une valeur trop arrondie, rien dans la fenêtre d'un
//     geste pour une lecture ;
//   · ce que l'exercice écrit dans progression.physique, et le bilan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { creerProgression, CONFIG } from '../client/js/adaptatif.js';
import { formaterNombre } from '../client/js/formules.js';
import {
  IDS_EXERCICES, tirerExercice, construireExercice, jugerEtape, reponseJusteEtape,
  creerDeroule, avancer, ordreSession, enregistrerExercice, bilanPhysique, marquerFicheVue,
} from '../client/js/physique.js';

/** Fait réussir une étape au premier coup : la bonne réponse, jugée. */
function reussir(deroule) {
  const etape = deroule.exercice.etapes[deroule.index];
  return avancer(deroule, jugerEtape(etape, reponseJusteEtape(etape)));
}

/** Une mauvaise réponse à une étape : une option fausse, ou une valeur sans rapport. */
function rater(deroule) {
  const etape = deroule.exercice.etapes[deroule.index];
  if (etape.item.sens === 'choisir') return avancer(deroule, jugerEtape(etape, { choix: etape.item.options.find((o) => o.code).id }));
  if (etape.item.sens === 'isoler') return avancer(deroule, jugerEtape(etape, { forme: 'sans_racine', coefficients: etape.item.attendu.coefficients }));
  return avancer(deroule, jugerEtape(etape, { valeur: 123456 }));
}

test('quatre exercices, quatre par session (CONFIG)', () => {
  assert.deepEqual(IDS_EXERCICES, ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']);
  assert.equal(CONFIG.EXERCICES_PHYSIQUE_PAR_SESSION, 4);
});

for (const id of ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']) {
  test(`${id} : cent tirages réalistes, rejouables, chaque étape jugeable et chaque erreur nommée`, () => {
    const h = creerHasard(7);
    for (let i = 0; i < 100; i++) {
      const ex = tirerExercice(id, h);
      // Des valeurs réalistes : de 2 à 120 m, de 0,5 à 5 s environ, au dixième.
      if (ex.tirage.h !== undefined) assert.ok(Number.isInteger(ex.tirage.h) && ex.tirage.h >= 2 && ex.tirage.h <= 120, `h = ${ex.tirage.h}`);
      if (ex.tirage.t !== undefined) {
        assert.ok(ex.tirage.t >= 0.5 && ex.tirage.t <= 5, `t = ${ex.tirage.t}`);
        assert.ok(Math.abs(ex.tirage.t * 10 - Math.round(ex.tirage.t * 10)) < 1e-9, 't au dixième');
      }
      assert.ok(!ex.situation.includes('{'), `situation remplie : ${ex.situation}`);
      // Rejouable : le même tirage redonne le même exercice.
      assert.deepEqual(JSON.stringify(construireExercice(id, ex.tirage)), JSON.stringify(ex));
      for (const etape of ex.etapes) {
        assert.ok(!etape.item.enonceHtml.includes('{'), `${id} : question remplie (${etape.item.enonceHtml})`);
        assert.deepEqual(jugerEtape(etape, reponseJusteEtape(etape)).juste, true, `${id} ${etape.cle} : la bonne réponse est juste`);
        if (etape.type === 'lecture') {
          for (const o of etape.item.options.filter((x) => x.code)) {
            const v = jugerEtape(etape, { choix: o.id });
            assert.equal(v.code, o.code, `${id} ${etape.cle} ${o.id}`);
            assert.ok(v.message.length > 0);
          }
        } else {
          assert.equal(etape.item.modele, 'chute_libre');
          assert.equal(etape.item.exercice, id);
          assert.equal(etape.item.habille, true);
          for (const e of etape.table) {
            assert.equal(jugerEtape(etape, e.reponse).code, e.code, `${id} ${etape.cle} : ${e.code} reconnue (${JSON.stringify(e.reponse)})`);
          }
        }
      }
    }
  });
}

test('la correction de « isoler » ne donne pas la valeur que « calculer » demande ensuite', () => {
  for (const id of ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT']) {
    const ex = tirerExercice(id, creerHasard(3));
    const isoler = ex.etapes.find((e) => e.role === 'isoler');
    const calculer = ex.etapes.find((e) => e.role === 'calculer');
    const reponse = formaterNombre(calculer.item.attendu.valeur, 2);
    const texte = isoler.correction.join(' ');
    assert.ok(!texte.includes(` ${reponse} `) && !texte.endsWith(reponse), `${id} : « ${texte} » contient ${reponse}`);
    assert.equal(isoler.item.valeurs, undefined, 'pas de champ de calcul dans l’isolation');
  }
});

test('une valeur réaliste : l’arrondi à deux chiffres est juste, même à plus de 2 % ; trop arrondie, c’est ARRONDI', () => {
  // h = 6 m : t = √(12/9,8) = 1,1066 s.
  const ex = construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'balcon', h: 6 });
  const calculer = ex.etapes.find((e) => e.role === 'calculer');
  assert.equal(jugerEtape(calculer, { valeur: 1.1 }).juste, true);
  assert.equal(jugerEtape(calculer, { valeur: 1.11 }).juste, true);
  assert.equal(jugerEtape(calculer, { valeur: 1 }).code, 'ARRONDI');
  // h = 37 m : t = 2,748 s ; 3 est trop arrondi, 2,7 juste.
  const ex2 = construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'puits', h: 37 });
  const c2 = ex2.etapes.find((e) => e.role === 'calculer');
  assert.equal(jugerEtape(c2, { valeur: 2.7 }).juste, true);
  assert.equal(jugerEtape(c2, { valeur: 3 }).code, 'ARRONDI');
  // La racine oubliée : 2z/g = 7,55, nommée.
  assert.equal(jugerEtape(c2, { valeur: 7.6 }).code, 'RACINE_OUBLIEE');
  assert.equal(jugerEtape(c2, { valeur: 99 }).code, 'CALCUL');
});

test('E4 : la conversion porte sur la vitesse juste arrondie à deux chiffres, celle qu’on affiche', () => {
  // t = 2,3 s : v = 22,54 m/s, affichée 23 m/s ; 23 × 3,6 = 82,8 km/h.
  const ex = construireExercice('E4_VITESSE_APRES_T', { situation: 'pont', t: 2.3 });
  const convertir = ex.etapes.find((e) => e.role === 'convertir');
  assert.ok(convertir.item.enonceHtml.includes('23 m/s'), convertir.item.enonceHtml);
  assert.equal(convertir.item.attendu.valeur, 82.8);
  assert.equal(jugerEtape(convertir, { valeur: 23 / 3.6 }).code, 'KMH_MS_INVERSE');
  assert.equal(convertir.item.competences[0], 'G_UNITES');
});

test('déroulé sans faute : chaque étape passe, les gestes s’enregistrent, pas les lectures', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  const actions = [];
  while (!d.fini) actions.push(reussir(d));
  assert.deepEqual(actions.map((a) => a.action), ['suivant', 'suivant', 'suivant', 'suivant', 'suivant']);
  assert.deepEqual(actions.map((a) => a.enregistrer), [false, false, true, true, false]);
  assert.ok(d.journal.every((j) => j.reussie && j.premier));
});

test('lecture : fiche à l’ancre au premier échec, même étape ; au second, la réponse donnée et on continue', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  const premier = rater(d);
  assert.equal(premier.action, 'fiche');
  assert.equal(premier.ancre, 'loi-z');
  assert.equal(d.index, 0, 'on reste sur l’étape');
  const second = rater(d);
  assert.equal(second.action, 'donnee');
  assert.equal(second.enregistrer, false, 'une lecture n’entre dans la fenêtre d’aucun geste');
  assert.ok(second.verdict.correction.some((l) => l.includes('z = ½·g·t²')), 'l’explication et la réponse');
  assert.equal(d.index, 1);
  assert.deepEqual(d.journal[0], { cle: 'LOI', type: 'lecture', reussie: false, premier: false, code: 'LOI_LINEAIRE' });
});

test('lecture ratée puis réussie : pas comptée échouée, mais pas sans faute', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  rater(d);
  assert.equal(reussir(d).action, 'suivant');
  assert.deepEqual(d.journal[0], { cle: 'LOI', type: 'lecture', reussie: true, premier: false, code: null });
});

test('geste raté : la correction, on continue, l’essai s’enregistre ; pas de second essai', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  reussir(d); reussir(d);
  const r = rater(d);
  assert.equal(r.action, 'suivant');
  assert.equal(r.enregistrer, true);
  assert.equal(r.verdict.code, 'RACINE_OUBLIEE');
  assert.ok(r.verdict.correction.length > 0);
  assert.equal(d.index, 3);
});

test('ARRONDI : un second essai, sans rien enregistrer ; trop arrondi deux fois, l’étape finit sans toucher la fenêtre', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'puits', h: 37 }));
  reussir(d); reussir(d); reussir(d);
  const etape = d.exercice.etapes[d.index];
  const premier = avancer(d, jugerEtape(etape, { valeur: 3 }));
  assert.deepEqual([premier.action, premier.enregistrer, d.index], ['reessayer', false, 3]);
  const second = avancer(d, jugerEtape(etape, { valeur: 3 }));
  assert.deepEqual([second.action, second.enregistrer, d.index], ['suivant', false, 4]);
  assert.equal(d.journal[3].code, 'ARRONDI');
});

test('ordreSession : les quatre exercices, chacun une fois, dans un ordre tiré', () => {
  const vus = new Set();
  for (let g = 1; g <= 20; g++) {
    const ordre = ordreSession(creerHasard(g));
    assert.deepEqual([...ordre].sort(), [...IDS_EXERCICES].sort());
    vus.add(ordre.join());
  }
  assert.ok(vus.size > 1, 'l’ordre varie');
});

test('enregistrerExercice : tentatives, sans faute, échecs par étape, dans progression.physique', () => {
  const p = creerProgression();
  const parfait = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  while (!parfait.fini) reussir(parfait);
  enregistrerExercice(p, parfait);
  const rate = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 30 }));
  rater(rate); rater(rate); // LOI échouée
  reussir(rate);
  rater(rate); // ISOLER échouée
  while (!rate.fini) reussir(rate);
  enregistrerExercice(p, rate);
  assert.deepEqual(p.physique.exercices.E1_TEMPS_DE_CHUTE, { tentatives: 2, sans_faute: 1, echecs: { LOI: 1, ISOLER: 1 } });
  assert.equal(p.version, 2, 'la progression reste en version 2');
});

test('marquerFicheVue : une date, la première fois seulement', () => {
  const p = creerProgression();
  assert.equal(marquerFicheVue(p, '2026-11-09'), true);
  assert.equal(marquerFicheVue(p, '2026-11-10'), false);
  assert.equal(p.physique.fiche_vue_le, '2026-11-09');
});

test('bilanPhysique : les exercices sans faute, et le geste qui a coûté le plus d’échecs', () => {
  const d1 = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 20 }));
  reussir(d1); reussir(d1); rater(d1); rater(d1); while (!d1.fini) reussir(d1);
  const d2 = creerDeroule(construireExercice('E3_HAUTEUR', { situation: 'pont', t: 2 }));
  while (!d2.fini) reussir(d2);
  const bilan = bilanPhysique([d1, d2]);
  assert.equal(bilan.sansFaute, 1);
  assert.equal(bilan.geste, 'G_ISOLER_CARRE');
  assert.ok(bilan.phrase.includes('1 exercice sur 2'), bilan.phrase);
  assert.equal(bilanPhysique([d2]).geste, null);
});

test('un calcul suivi d’une étape « quelle unité ? » n’affiche pas l’unité près de son champ (vu aux captures)', () => {
  for (const id of ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']) {
    const ex = tirerExercice(id, creerHasard(5));
    const calcul = ex.etapes.find((e) => e.role === 'calculer');
    assert.equal(calcul.item.unite, null, `${id} : l’unité est la réponse de l’étape suivante`);
    assert.ok(/ ≈ [\d,]+\.$/.test(calcul.correction.find((l) => l.startsWith('À 2'))), `${id} : la correction ne la dit pas non plus (relecture 2)`);
  }
  // La conversion de E4 vient après l'unité : km/h reste affiché, c'est la consigne.
  const conversion = tirerExercice('E4_VITESSE_APRES_T', creerHasard(5)).etapes.find((e) => e.role === 'convertir');
  assert.equal(conversion.item.unite, 'km/h');
});

// ── Les suites de la relecture (chaque « Important » reproduit avant d'être corrigé) ──

test('relecture 1 : ni la situation ni la question n’écrivent l’unité que l’étape « quelle unité ? » demande', () => {
  for (const id of IDS_EXERCICES) {
    const ex = tirerExercice(id, creerHasard(9));
    const unite = ex.etapes.find((e) => e.cle === 'UNITE');
    if (!unite) continue;
    const bonne = unite.item.options.find((o) => o.code === null).html;
    assert.ok(!` ${ex.situation} ${ex.question} `.includes(` ${bonne} `), `${id} : « ${ex.question} » donne ${bonne}`);
  }
});

test('relecture 2 : la correction d’un calcul raté ne donne pas l’unité que l’étape suivante demande', () => {
  for (const id of IDS_EXERCICES) {
    const ex = tirerExercice(id, creerHasard(9));
    const calcul = ex.etapes.find((e) => e.role === 'calculer');
    const unite = ex.etapes.find((e) => e.cle === 'UNITE').item.options.find((o) => o.code === null).html;
    for (const ligne of calcul.correction) {
      assert.ok(!new RegExp(` ${unite.replace('/', '\\/')}\\.?$`).test(ligne), `${id} : « ${ligne} » donne ${unite}`);
    }
  }
});

test('relecture 3 : une erreur connue est nommée même quand elle tombe sur la bonne valeur arrondie à un chiffre', () => {
  // h = 10 m : t = 1,43 s ; sans le 2, √(10/9,8) = 1,01, tapé « 1 ».
  const e1 = construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 10 }).etapes.find((e) => e.role === 'calculer');
  assert.equal(jugerEtape(e1, { valeur: 1 }).code, 'FACTEUR_2_OUBLIE');
  // h = 11 m : v = 14,7 m/s ; sans le 2, 10,4, tapé « 10 ».
  const e2 = construireExercice('E2_VITESSE_IMPACT', { situation: 'pont', h: 11 }).etapes.find((e) => e.role === 'calculer');
  assert.equal(jugerEtape(e2, { valeur: 10 }).code, 'FACTEUR_2_OUBLIE');
});

test('relecture 4 : un résultat coupé au lieu d’arrondi est un ARRONDI (second essai), pas un échec du geste', () => {
  // h = 8 m : t = 1,278 s ; « 1,2 » est la calculatrice coupée, « 1,3 » l'arrondi.
  const ex = construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'pont', h: 8 });
  const etape = ex.etapes.find((e) => e.role === 'calculer');
  const v = jugerEtape(etape, { valeur: 1.2 });
  assert.equal(v.code, 'ARRONDI');
  assert.ok(v.message.includes('arrondi'), v.message);
  const d = creerDeroule(ex);
  reussir(d); reussir(d); reussir(d);
  assert.deepEqual([avancer(d, v).action, d.index], ['reessayer', 3]);
});

test('relecture, mineurs : les tirages où une erreur passerait pour juste sont écartés', () => {
  const h = creerHasard(11);
  for (let i = 0; i < 400; i++) {
    assert.notEqual(tirerExercice('E1_TEMPS_DE_CHUTE', h).tirage.h, 5);
    assert.notEqual(tirerExercice('E3_HAUTEUR', h).tirage.t, 1);
    assert.notEqual(tirerExercice('E4_VITESSE_APRES_T', h).tirage.t, 1);
  }
});

test('relecture, mineurs : un arrondi raté deux fois n’accuse pas le geste dans le bilan', () => {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'puits', h: 37 }));
  reussir(d); reussir(d); reussir(d);
  const etape = d.exercice.etapes[d.index];
  avancer(d, jugerEtape(etape, { valeur: 3 }));
  avancer(d, jugerEtape(etape, { valeur: 3 }));
  while (!d.fini) reussir(d);
  assert.equal(bilanPhysique([d]).geste, null);
});
