// test/routage.test.js — le détour par l'atelier et le retour (client/js/routage.js).
//
// Ce que ce test protège (brief §11 : « machine à états du routage ») :
//   · un échec sur un geste non maîtrisé propose le détour, sans la correction ;
//     après « je retente », un second échec l'impose ; un geste maîtrisé, jamais ;
//   · le critère de retour : 3 réussites d'affilée, dont une en forme habillée ;
//     8 items sans y arriver : retour partiel ;
//   · le retour : même exercice, mêmes valeurs, même étape ; réussi ou échoué ;
//     jamais deux détours sur la même étape ;
//   · tout passe par du JSON : fermer l'application au milieu ne perd rien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { CONFIG, creerProgression, choisirItemGeste } from '../client/js/adaptatif.js';
import { construireExercice, creerDeroule, avancer, jugerEtape, reponseJusteEtape, enregistrerExercice, inscrireDetour, inscrireResultatDetour } from '../client/js/physique.js';
import { demarrerRoutage, noterItemDetour, reprendreExercice } from '../client/js/routage.js';

const NON_MAITRISE = { gesteMaitrise: false };

/** Un exercice E1 arrêté à son étape « isoler » (index 2), les deux lectures réussies. */
function e1AIsoler() {
  const d = creerDeroule(construireExercice('E1_TEMPS_DE_CHUTE', { situation: 'puits', h: 37 }));
  for (let i = 0; i < 2; i++) avancer(d, jugerEtape(d.exercice.etapes[d.index], reponseJusteEtape(d.exercice.etapes[d.index])));
  return d;
}
const fausse = { forme: 'sans_racine', coefficients: { a: 2, b: 1 } };
const rater = (d, opts = NON_MAITRISE) => avancer(d, jugerEtape(d.exercice.etapes[d.index], fausse), opts);
const reussir = (d, opts = NON_MAITRISE) => avancer(d, jugerEtape(d.exercice.etapes[d.index], reponseJusteEtape(d.exercice.etapes[d.index])), opts);
/** Un item du détour, réduit à ce que noterItemDetour lit. */
const item = (habille, competence = 'G_ISOLER_CARRE') => ({ competences: [competence], habille });
const SESSION = { ordre: ['E1_TEMPS_DE_CHUTE', 'E3_HAUTEUR'], rang: 0, finis: [] };

test('les réglages du brief, dans CONFIG', () => {
  assert.equal(CONFIG.ROUTAGE_PART_HABILLEE, 0.6);
  assert.equal(CONFIG.ROUTAGE_REUSSITES_POUR_RETOUR, 3);
  assert.equal(CONFIG.ROUTAGE_MAX_ITEMS, 8);
});

test('un premier échec sur un geste non maîtrisé propose le détour, sans la correction ; l’essai compte', () => {
  const d = e1AIsoler();
  const r = rater(d);
  assert.equal(r.action, 'proposer');
  assert.deepEqual(r.verdict.correction, [], 'retenter ne doit pas être recopier');
  assert.equal(r.verdict.code, 'RACINE_OUBLIEE');
  assert.equal(r.enregistrer, true);
  assert.equal(d.index, 2, 'on reste sur l’étape');
});

test('« je retente », puis un second échec : le détour s’impose', () => {
  const d = e1AIsoler();
  rater(d);
  const r = rater(d);
  assert.equal(r.action, 'detour');
  assert.equal(r.geste, 'G_ISOLER_CARRE');
  assert.equal(d.index, 2);
});

test('« je retente » et réussir : on continue, sans détour, mais pas « du premier coup »', () => {
  const d = e1AIsoler();
  rater(d);
  assert.equal(reussir(d).action, 'suivant');
  assert.equal(d.index, 3);
  assert.equal(d.journal[2].premier, false);
});

test('un geste maîtrisé ne route jamais : la correction, on continue (comme en tranche 10)', () => {
  const d = e1AIsoler();
  const r = rater(d, { gesteMaitrise: true });
  assert.equal(r.action, 'suivant');
  assert.ok(r.verdict.correction.length > 0);
});

test('le critère : 3 réussites d’affilée, dont une habillée ; un échec remet la série à zéro', () => {
  const routage = demarrerRoutage({ deroule: e1AIsoler(), geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'en_cours');
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'en_cours');
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'en_cours', 'trois nues ne suffisent pas');
  assert.equal(noterItemDetour(routage, item(false), { juste: false }), 'en_cours');
  assert.equal(noterItemDetour(routage, item(true), { juste: true }), 'en_cours');
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'en_cours');
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'pret');
  assert.equal(routage.items, 7);
});

test('un item d’un autre geste ne compte pas dans le détour', () => {
  const routage = demarrerRoutage({ deroule: e1AIsoler(), geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  noterItemDetour(routage, item(true, 'DIST'), { juste: true });
  assert.equal(routage.items, 0);
});

test('8 items sans critère : partiel ; continuer reste possible, et le critère atteint ensuite rend « pret »', () => {
  const routage = demarrerRoutage({ deroule: e1AIsoler(), geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  let statut;
  for (let i = 0; i < 8; i++) statut = noterItemDetour(routage, item(true), { juste: i % 2 === 0 });
  assert.equal(statut, 'partiel');
  noterItemDetour(routage, item(true), { juste: true });
  noterItemDetour(routage, item(true), { juste: true });
  assert.equal(noterItemDetour(routage, item(true), { juste: true }), 'pret');
});

test('fermeture au milieu du détour, puis reprise : même exercice, mêmes valeurs, même étape, même journal, même session', () => {
  const d = e1AIsoler();
  rater(d); rater(d);
  const routage = demarrerRoutage({ deroule: d, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  noterItemDetour(routage, item(true), { juste: true });
  const relu = JSON.parse(JSON.stringify(routage)); // ce que garde le serveur
  const { deroule, session } = reprendreExercice(relu);
  assert.equal(JSON.stringify(deroule.exercice), JSON.stringify(d.exercice), 'même exercice, mêmes valeurs');
  assert.equal(deroule.index, 2);
  assert.deepEqual(deroule.journal, d.journal);
  assert.deepEqual(session, SESSION);
  assert.deepEqual(deroule.detours, [{ geste: 'G_ISOLER_CARRE', items: 1, partiel: false, resultat: null }]);
});

test('retour réussi : l’étape passe, le détour est compté réussi', () => {
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const { deroule: d } = reprendreExercice(demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' }));
  assert.equal(reussir(d).action, 'suivant');
  assert.equal(d.detours[0].resultat, 'reussi');
});

test('retour échoué : jamais deux détours sur la même étape — la correction, et on continue', () => {
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const { deroule: d } = reprendreExercice(demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' }));
  const r = rater(d);
  assert.equal(r.action, 'suivant', 'pas de second détour');
  assert.ok(r.verdict.correction.length > 0, 'la correction complète');
  assert.equal(d.detours[0].resultat, 'echoue');
  assert.equal(d.index, 3);
});

test('retour partiel puis réussi : l’exercice garde la trace des deux', () => {
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const routage = demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  for (let i = 0; i < 8; i++) noterItemDetour(routage, item(true), { juste: false });
  const { deroule: d } = reprendreExercice(routage);
  const p = creerProgression();
  inscrireDetour(p, d.exercice.id, d.detours.at(-1));
  inscrireResultatDetour(p, d.exercice.id, reussir(d).retourDetour);
  while (!d.fini) reussir(d);
  enregistrerExercice(p, d);
  assert.deepEqual(p.physique.exercices.E1_TEMPS_DE_CHUTE.detours, { declenches: 1, reussis: 1, echoues: 0, partiels: 1, items: 8 });
  assert.deepEqual(p.physique.detours_par_geste, { G_ISOLER_CARRE: 1 });
});

test('l’atelier du détour tire 60 % d’habillé dès le premier item ; l’atelier ordinaire ne change pas', () => {
  const p = creerProgression();
  let habilles = 0;
  const h = creerHasard(3);
  for (let i = 0; i < 400; i++) if (choisirItemGeste(p, h, 'G_ISOLER_CARRE', { partHabillee: CONFIG.ROUTAGE_PART_HABILLEE }).habille) habilles++;
  assert.ok(habilles > 200 && habilles < 280, `${habilles} sur 400`);
  // L'atelier ordinaire, sans tentative nue : toujours nu (ATELIER_NU_MIN), et le même tirage qu'avant.
  const a = choisirItemGeste(p, creerHasard(5), 'G_ISOLER_CARRE');
  assert.equal(a.habille, false);
});

test('au retour, une valeur trop arrondie garde son second essai', () => {
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const { deroule: d } = reprendreExercice(demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' }));
  reussir(d); // l'isolation, au retour
  assert.equal(d.detours[0].resultat, 'reussi');
  // L'étape suivante (calculer) n'est pas l'étape du détour : comportement ordinaire.
  const calcul = d.exercice.etapes[d.index];
  assert.equal(avancer(d, jugerEtape(calcul, { valeur: 3 }), NON_MAITRISE).action, 'reessayer');
});

// ── Les suites de la relecture (chaque « Important » reproduit avant d'être corrigé) ──

test('relecture 1 : « pret » se recalcule — après une reprise, un échec n’affiche plus « pret »', () => {
  const routage = demarrerRoutage({ deroule: e1AIsoler(), geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  noterItemDetour(routage, item(false), { juste: true });
  noterItemDetour(routage, item(true), { juste: true });
  assert.equal(noterItemDetour(routage, item(false), { juste: true }), 'pret');
  const relu = JSON.parse(JSON.stringify(routage));
  assert.equal(noterItemDetour(relu, item(true), { juste: false }), 'en_cours');
});

test('relecture 3 : le détour est inscrit dès le retour, son résultat dès l’étape jugée (une fermeture ensuite ne l’efface pas)', () => {
  const p = creerProgression();
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const routage = demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  for (let i = 0; i < 6; i++) noterItemDetour(routage, item(true), { juste: false });
  const { deroule: d } = reprendreExercice(routage);
  inscrireDetour(p, d.exercice.id, d.detours.at(-1));
  assert.deepEqual(p.physique.exercices.E1_TEMPS_DE_CHUTE.detours, { declenches: 1, reussis: 0, echoues: 0, partiels: 0, items: 6 });
  assert.deepEqual(p.physique.detours_par_geste, { G_ISOLER_CARRE: 1 });
  const r = reussir(d);
  assert.equal(r.retourDetour, 'reussi');
  inscrireResultatDetour(p, d.exercice.id, r.retourDetour);
  assert.equal(p.physique.exercices.E1_TEMPS_DE_CHUTE.detours.reussis, 1);
  // La fin de l'exercice ne recompte pas le détour.
  while (!d.fini) reussir(d);
  enregistrerExercice(p, d);
  assert.equal(p.physique.exercices.E1_TEMPS_DE_CHUTE.detours.declenches, 1);
  assert.equal(p.physique.exercices.E1_TEMPS_DE_CHUTE.tentatives, 1);
});

test('relecture, mineur : un détour qui atteint le critère après « continuer » n’est pas compté partiel', () => {
  const d0 = e1AIsoler();
  rater(d0); rater(d0);
  const routage = demarrerRoutage({ deroule: d0, geste: 'G_ISOLER_CARRE', session: SESSION, date: '2026-11-09' });
  for (let i = 0; i < 8; i++) noterItemDetour(routage, item(true), { juste: false });
  for (let i = 0; i < 3; i++) noterItemDetour(routage, item(true), { juste: true });
  assert.equal(reprendreExercice(routage).deroule.detours.at(-1).partiel, false);
});

test('relecture, mineur : « Je retente » garde le second essai d’une valeur trop arrondie, et l’inverse', () => {
  // Une étape « calculer » d'E1, h = 37 m : t = 2,75 s ; « 3 » est trop arrondi.
  const versCalcul = () => { const d = e1AIsoler(); reussir(d); return d; };
  const d = versCalcul();
  const calcul = d.exercice.etapes[d.index];
  assert.equal(avancer(d, jugerEtape(calcul, { valeur: 99 }), NON_MAITRISE).action, 'proposer');
  assert.equal(avancer(d, jugerEtape(calcul, { valeur: 3 }), NON_MAITRISE).action, 'reessayer', 'retenter puis arrondir : encore un essai');
  const d2 = versCalcul();
  assert.equal(avancer(d2, jugerEtape(calcul, { valeur: 3 }), NON_MAITRISE).action, 'reessayer');
  assert.equal(avancer(d2, jugerEtape(calcul, { valeur: 99 }), NON_MAITRISE).action, 'proposer', 'arrondir puis rater : le choix, pas le détour imposé');
});
