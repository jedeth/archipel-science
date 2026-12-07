// test/adaptatif.test.js — l'engin : fenêtre, maîtrise, déblocage, tirage, bilan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { construireItem, GABARITS, NIVEAUX, LIBELLES_COMPETENCES } from '../client/js/gabarits.js';
import {
  CONFIG, MODES, creerProgression, etatCompetence, niveauxDebloques, choisirItem, enregistrerTentative, bilanSession,
  poidsCompetence, choisirMode, chasseEligible,
} from '../client/js/adaptatif.js';

/** Enregistre n tentatives justes ou fausses sur un item du niveau 1. */
function jouer(progression, n, juste, code = null) {
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < n; i++) {
    enregistrerTentative(progression, item, juste ? { juste: true } : { juste: false, code }, 1000);
  }
}

/** Maîtrise une compétence directement dans la fenêtre : dix réussites datées. */
function maitriserCode(progression, code) {
  const date = new Date().toISOString();
  progression.competences[code] = { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 500, mode: 'trous', date })) };
}

test('une progression neuve', () => {
  const p = creerProgression();
  assert.equal(p.version, 2); // tranche 7 : la version 2, avec physique et routage_en_cours
  assert.deepEqual(p.physique, {});
  assert.equal(p.routage_en_cours, null);
  assert.equal(p.nomApp, null);
  assert.equal(p.serie, 0);
  assert.deepEqual(p.competences, {});
  assert.deepEqual(p.historique, []);
  assert.deepEqual(p.creature, { nom: null, stade: 0 });
  assert.deepEqual(niveauxDebloques(p), [1]);
  assert.deepEqual(etatCompetence(p, 'DIST'), { taux: 0, maitrisee: false, nbTentatives: 0 });
});

test('enregistrerTentative remplit la fenêtre, l’historique et la série', () => {
  const p = creerProgression();
  jouer(p, 3, true);
  assert.equal(p.serie, 3);
  assert.equal(p.competences.DIST.tentatives.length, 3);
  assert.equal(p.competences.SIGNE.tentatives.length, 3);
  assert.equal(p.historique.length, 3);
  assert.equal(p.historique[0].gabarit, 'N1_DIST_DEV');
  assert.deepEqual(p.historique[0].coefficients, { k: 2, a: 3, b: 4 });
  // Version 2 : chaque tentative dit sa forme ; l'algèbre est toujours nue.
  assert.equal(p.competences.DIST.tentatives[0].forme, 'nue');
  assert.equal(p.historique[0].forme, 'nue');
  assert.equal('modele' in p.historique[0], false, 'pas de modèle hors physique');
  jouer(p, 1, false, 'SIGNE_MANGE');
  assert.equal(p.serie, 0);
  assert.equal(p.competences.DIST.tentatives.at(-1).code, 'SIGNE_MANGE');
});

test('la fenêtre glissante est bornée', () => {
  const p = creerProgression();
  jouer(p, CONFIG.TAILLE_FENETRE + 5, true);
  assert.equal(p.competences.DIST.tentatives.length, CONFIG.TAILLE_FENETRE);
  jouer(p, 300, true);
  assert.equal(p.historique.length, CONFIG.TAILLE_HISTORIQUE);
});

test('maîtrise : seuil de réussites ET aucune erreur nommée récente', () => {
  const p = creerProgression();
  jouer(p, 2, false, 'DIST_PARTIELLE');
  jouer(p, 8, true);
  assert.equal(etatCompetence(p, 'DIST').taux, 0.8);
  assert.ok(etatCompetence(p, 'DIST').maitrisee);
  const q = creerProgression();
  jouer(q, 7, true);
  jouer(q, 1, false, 'DIST_PARTIELLE');
  jouer(q, 2, true);
  assert.ok(!etatCompetence(q, 'DIST').maitrisee, 'erreur nommée dans les 5 dernières');
  const r = creerProgression();
  jouer(r, 1, false, 'CALCUL');
  jouer(r, 9, true);
  assert.ok(etatCompetence(r, 'DIST').maitrisee, 'CALCUL n’est pas une erreur nommée');
});

test('déblocage : le niveau 2 s’ouvre quand DIST et SIGNE sont maîtrisées, et ne se referme pas', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  assert.deepEqual(niveauxDebloques(p), [1, 2]);
  jouer(p, 10, false, 'DIST_PARTIELLE');
  assert.ok(!etatCompetence(p, 'DIST').maitrisee);
  assert.deepEqual(niveauxDebloques(p), [1, 2], 'jamais de reverrouillage');
});

test('choisirItem reste dans les niveaux débloqués et respecte l’espacement', () => {
  const p = creerProgression();
  const h = creerHasard(9);
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h);
    // Cent réponses justes finissent par ouvrir le niveau 2 : l'item doit
    // seulement appartenir à un niveau ouvert.
    assert.ok(niveauxDebloques(p).includes(item.niveau), `niveau ${item.niveau} fermé`);
    const recents = p.historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
    assert.ok(!recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients)), 'mêmes coefficients trop tôt');
    enregistrerTentative(p, item, { juste: true }, 500);
  }
});

test('choisirItem favorise la compétence faible', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST et SIGNE maîtrisées → niveau 2 ouvert, DOUBLE à 0
  const h = creerHasard(10);
  // On n'enregistre rien : les poids restent fixes (DOUBLE à 1,1 ; DIST et SIGNE à 0,1).
  let nbDouble = 0;
  for (let i = 0; i < 100; i++) {
    if (choisirItem(p, h).competences.includes('DOUBLE')) nbDouble++;
  }
  assert.ok(nbDouble > 60, `DOUBLE tirée ${nbDouble} fois sur 100`);
});

test('choisirItem monte les paliers du niveau 4 avec le taux', () => {
  const p = creerProgression();
  // On ouvre tout jusqu'au niveau 4 en maîtrisant les compétences des niveaux 1 à 3.
  for (const id of ['N1_DIST_DEV', 'N2_DOUBLE_DEV', 'N3_FACT_K']) {
    const g = GABARITS.find((x) => x.id === id);
    const item = construireItem(id, g.tirer(creerHasard(1)));
    for (let i = 0; i < 10; i++) enregistrerTentative(p, item, { juste: true }, 500);
  }
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  const h = creerHasard(12);
  const paliers = new Set();
  for (let i = 0; i < 300; i++) {
    const item = choisirItem(p, h);
    if (item.niveau === 4) {
      paliers.add(item.coefficients.second === 'y' ? 3 : item.coefficients.a === 1 ? 1 : 2);
      enregistrerTentative(p, item, { juste: true }, 500);
    }
  }
  assert.ok(paliers.has(1) && paliers.has(3), [...paliers].join());
});

test('bilanSession : phrase et suggestion unique', () => {
  const b = bilanSession([
    { competences: ['DIST', 'SIGNE'], juste: true },
    { competences: ['DIST', 'SIGNE'], juste: false },
    { competences: ['DOUBLE', 'SIGNE'], juste: false },
    { competences: ['DIST', 'SIGNE'], juste: true },
  ]);
  assert.ok(b.phrase.includes('2') && b.phrase.includes('4'));
  assert.equal(b.suggestion, 'DOUBLE');
  assert.ok(b.texteSuggestion.includes('la double distributivité'));
  const parfait = bilanSession([{ competences: ['DIST'], juste: true }]);
  assert.equal(parfait.suggestion, null);
});

// ── Tranche 2 : le mode de saisie ───────────────────────────────────────────

const JOUR = 86400000;
const itemN1 = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });

/** Date toutes les tentatives de la progression au même instant. */
function dater(progression, instant) {
  const date = new Date(instant).toISOString();
  for (const c of Object.values(progression.competences)) for (const t of c.tentatives) t.date = date;
}

test('choisirMode : trous tant que la compétence est neuve ou faible', () => {
  const p = creerProgression();
  const h = creerHasard(20);
  assert.equal(choisirMode(p, itemN1, h), 'trous');
  jouer(p, 2, true);
  assert.equal(choisirMode(p, itemN1, h), 'trous', 'moins de MODE_MIN_TENTATIVES');
  jouer(p, 4, false, 'SIGNE_MANGE'); // 2/6
  assert.equal(choisirMode(p, itemN1, h), 'trous');
});

test('choisirMode : tuiles en progrès, chasse près de la maîtrise, mélange une fois maîtrisée', () => {
  const p = creerProgression();
  const h = creerHasard(21);
  jouer(p, 5, true);
  jouer(p, 5, false, 'CALCUL'); // 5/10
  assert.equal(choisirMode(p, itemN1, h), 'tuiles');
  const q = creerProgression();
  jouer(q, 1, false, 'CALCUL');
  jouer(q, 9, true); // 9/10, mais CALCUL n'empêche pas la maîtrise : on le place avant les 5 dernières
  assert.ok(etatCompetence(q, 'DIST').maitrisee);
  const vus = new Set();
  for (let i = 0; i < 200; i++) vus.add(choisirMode(q, itemN1, h));
  assert.deepEqual([...vus].sort(), [...MODES].sort());
  const r = creerProgression();
  jouer(r, 9, true);
  jouer(r, 1, false, 'SIGNE_MANGE'); // 9/10, mais une erreur nommée récente : pas maîtrisée, taux 0,9
  assert.ok(!etatCompetence(r, 'DIST').maitrisee);
  assert.equal(choisirMode(r, itemN1, h), 'chasse');
});

test('choisirMode : la compétence la plus faible de l’item décide', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST et SIGNE à 10/10
  // DOUBLE neuve : l'item de niveau 2 porte DOUBLE et SIGNE → trous.
  const item2 = construireItem('N2_DOUBLE_DEV', { a: 1, b: 2, c: 3, d: 4 });
  assert.equal(choisirMode(p, item2, creerHasard(22)), 'trous');
});

test('mode forcé : respecté, sauf la garde de la chasse (Review Focus 4)', () => {
  const p = creerProgression();
  const h = creerHasard(23);
  assert.equal(choisirMode(p, itemN1, h, 'tuiles'), 'tuiles');
  assert.equal(choisirMode(p, itemN1, h, 'chasse'), 'chasse');
  const itemX = construireItem('N3_FACT_X', { a: 3, b: 4 }); // une seule erreur nommée
  assert.equal(chasseEligible(itemX, h), false);
  assert.equal(choisirMode(p, itemX, h, 'chasse'), 'tuiles');
  assert.equal(choisirMode(p, itemN1, h, 'engin'), 'trous', '« engin » vaut null');
});

test('choisirItem pose item.mode et accepte les options', () => {
  const p = creerProgression();
  const h = creerHasard(24);
  for (let i = 0; i < 20; i++) assert.equal(choisirItem(p, h).mode, 'trous');
  assert.equal(choisirItem(p, h, { modeForce: 'tuiles' }).mode, 'tuiles');
});

test('rappel espacé : le poids d’une compétence maîtrisée monte avec les jours, plafonné', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  const t0 = Date.parse('2026-10-11T10:00:00Z');
  dater(p, t0);
  assert.equal(poidsCompetence(p, 'DIST', t0), CONFIG.POIDS_RAPPEL);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 2 * JOUR), CONFIG.POIDS_RAPPEL);
  assert.ok(Math.abs(poidsCompetence(p, 'DIST', t0 + 3 * JOUR) - (CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER)) < 1e-9);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 15 * JOUR), CONFIG.RAPPEL_MAX);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 300 * JOUR), CONFIG.RAPPEL_MAX);
  // Une tentative du jour ramène le rappel au plancher.
  jouer(p, 1, true);
  dater(p, t0 + 300 * JOUR);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 300 * JOUR), CONFIG.POIDS_RAPPEL);
  // Non maîtrisée : la formule de la tranche 1, sans rappel.
  const q = creerProgression();
  jouer(q, 5, true);
  jouer(q, 5, false, 'SIGNE_MANGE');
  assert.ok(Math.abs(poidsCompetence(q, 'DIST', t0 + 300 * JOUR) - (0.5 + CONFIG.POIDS_PLANCHER)) < 1e-9);
});

test('rappel espacé : une tentative sans date compte comme du jour (Review Focus 5)', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  for (const t of p.competences.DIST.tentatives) delete t.date;
  const poids = poidsCompetence(p, 'DIST', Date.parse('2027-01-01T00:00:00Z'));
  assert.ok(Number.isFinite(poids));
  assert.equal(poids, CONFIG.POIDS_RAPPEL);
});

test('choisirItem : une compétence maîtrisée oubliée revient plus souvent', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST, SIGNE maîtrisées → niveau 2 ouvert, DOUBLE neuve (poids 1,1)
  const t0 = Date.parse('2026-10-11T10:00:00Z');
  dater(p, t0);
  const compter = (maintenant) => {
    const h = creerHasard(25);
    let n = 0;
    for (let i = 0; i < 300; i++) if (choisirItem(p, h, { maintenant }).competences.includes('DIST')) n++;
    return n;
  };
  const frais = compter(t0);
  const oublie = compter(t0 + 30 * JOUR);
  assert.ok(oublie > frais + 20, `${frais} → ${oublie}`);
});

test('une progression de tranche 1 joue sans erreur', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  for (const t of p.competences.DIST.tentatives) delete t.mode;
  const h = creerHasard(26);
  for (let i = 0; i < 30; i++) {
    const item = choisirItem(p, h);
    assert.ok(MODES.includes(item.mode));
    enregistrerTentative(p, item, { juste: true }, 500);
  }
});

test('CONFIG : les seuils de la créature sont des parts croissantes de 0 à 1', () => {
  const s = CONFIG.STADES_CREATURE;
  assert.equal(s.length, 6);
  assert.equal(s[0], 0);
  assert.equal(s.at(-1), 1);
  for (let i = 1; i < s.length; i++) assert.ok(s[i] > s[i - 1]);
});

// ── Tranche 4 : sept niveaux, déblocage par prérequis ───────────────────────

test('NIVEAUX : sept niveaux, onze compétences, le bonus a ses prérequis', () => {
  assert.equal(NIVEAUX.length, 7);
  assert.deepEqual(NIVEAUX.map((n) => n.numero), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(NIVEAUX[6].prerequis, [4, 5]);
  assert.equal(NIVEAUX[6].bonus, true);
  assert.equal(Object.keys(LIBELLES_COMPETENCES).length, 11);
  for (const n of NIVEAUX) for (const c of n.competences) assert.ok(LIBELLES_COMPETENCES[c], `libellé manquant : ${c}`);
});

test('déblocage : la chaîne 1 à 6 reste linéaire', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  for (const code of ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5]);
  maitriserCode(p, 'RECO');
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5, 6, 7], 'le bonus s’ouvre avec 4 et 5, en même temps que le 6');
});

test('déblocage : le bonus demande 4 ET 5, pas le 6 ; le 6 demande le 5 (Review Focus 5)', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN', 'IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5], 'RECO pas maîtrisée : ni 6 ni bonus');
  maitriserCode(p, 'RECO');
  const ouverts = niveauxDebloques(p);
  assert.deepEqual(ouverts, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(new Set(p.niveauxOuverts).size, p.niveauxOuverts.length, 'sans doublon');
  // Perdre RECO ne referme rien.
  p.competences.RECO.tentatives = p.competences.RECO.tentatives.map(() => ({ juste: false, code: 'RECO_FAUX_CARRE', temps: 500, mode: 'trous', date: 'x' }));
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5, 6, 7]);
});

test('déblocage : une progression de tranche 3 avec niveauxOuverts [1, 2] continue', () => {
  const p = creerProgression();
  p.niveauxOuverts = [1, 2];
  assert.deepEqual(niveauxDebloques(p), [1, 2]);
});

test('choisirMode respecte les modes admis par le gabarit, forcé compris (Review Focus 4)', () => {
  const p = creerProgression();
  const h = creerHasard(30);
  const item = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), modes: ['trous', 'chasse'] };
  assert.equal(choisirMode(p, item, h, 'tuiles'), 'trous', 'tuiles non admises → trous');
  assert.equal(choisirMode(p, item, h, 'chasse'), 'chasse');
  jouer(p, 5, true);
  jouer(p, 5, false, 'CALCUL'); // taux 0,5 : l'échelle dirait tuiles
  assert.equal(choisirMode(p, item, h), 'trous');
  const itemX = { ...construireItem('N3_FACT_X', { a: 3, b: 4 }), modes: ['trous', 'chasse'] };
  assert.equal(choisirMode(p, itemX, h, 'chasse'), 'trous', 'chasse non éligible, tuiles non admises → trous');
});

// ── Tranche 5 : le défi ─────────────────────────────────────────────────────

test('CONFIG : les réglages du défi sont là et cohérents', () => {
  assert.equal(CONFIG.DEFI_DISTANCE, 6);
  assert.ok(CONFIG.DEFI_SECONDES_PAR_PAS > CONFIG.DEFI_PLANCHER_SECONDES);
  assert.ok(CONFIG.DEFI_ACCELERATION > 0 && CONFIG.DEFI_ACCELERATION < 1);
  assert.ok(CONFIG.DEFI_PARTIES_MAX >= 10);
});

test('choisirItem : niveaux restreint le tirage, historique propre règle l’espacement', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  const h = creerHasard(50);
  const joues = [];
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h, { niveaux: [3], historique: joues });
    assert.equal(item.niveau, 3, `niveau ${item.niveau} tiré`);
    // L'espacement des coefficients se lit dans l'historique fourni, pas dans
    // celui de la progression (vide) : jamais le même item dans les 20 derniers.
    const recents = joues.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
    assert.ok(!recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients)), 'item répété trop tôt');
    joues.push({ gabarit: item.gabarit, coefficients: item.coefficients });
  }
  assert.equal(p.historique.length, 0, 'la progression n’est pas touchée');
  // Un niveau demandé mais fermé : on retombe sur les niveaux ouverts demandés… ou tous si aucun.
  const item7 = choisirItem(p, h, { niveaux: [7] });
  assert.ok([1, 2, 3, 4].includes(item7.niveau));
});

test('choisirItem : competences restreint dans les niveaux ; un périmètre vide retombe sur les niveaux ouverts (Review Focus 5)', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  const h = creerHasard(60);
  // DOUBLE n'est portée que par N2_DOUBLE_DEV : si le périmètre était ignoré,
  // les gabarits du niveau 1 sortiraient aussi (ils portent tous SIGNE).
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h, { niveaux: [1, 2], competences: ['DOUBLE'] });
    assert.equal(item.gabarit, 'N2_DOUBLE_DEV', `${item.gabarit} tiré hors périmètre`);
  }
  const item = choisirItem(p, h, { niveaux: [1], competences: ['FACT_COMMUN'] });
  assert.ok([1, 2, 3, 4].includes(item.niveau), 'périmètre vide : on retombe sur tout');
});

test('enregistrerTentative : un item habillé, joué dans un exercice de physique, le dit (version 2)', () => {
  const p = creerProgression();
  // Un item de physique a la même forme qu'un item d'algèbre, plus `habille`, `modele`, `exercice`.
  const item = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), habille: true, modele: 'chute_libre', exercice: 'E1_TEMPS_DE_CHUTE' };
  enregistrerTentative(p, item, { juste: true }, 800);
  const t = p.competences.DIST.tentatives[0];
  assert.equal(t.forme, 'habillee');
  assert.equal(t.modele, 'chute_libre');
  assert.equal(t.exercice, 'E1_TEMPS_DE_CHUTE');
  assert.equal(p.historique[0].forme, 'habillee');
  assert.equal(p.historique[0].exercice, 'E1_TEMPS_DE_CHUTE');
});

// ── Tranche 8 : l'atelier d'un geste ─────────────────────────────────────────
test('CONFIG : les réglages de l’atelier sont là', () => {
  assert.equal(CONFIG.ATELIER_NU_MIN, 3);
  assert.ok(CONFIG.ATELIER_PART_HABILLEE > 0 && CONFIG.ATELIER_PART_HABILLEE < 1);
});

test('choisirItemGeste : forme nue tant que le geste a moins de trois tentatives nues (Review Focus 5)', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const { gabaritsDuGeste } = await import('../client/js/graphe.js');
  const p = creerProgression();
  const h = creerHasard(5);
  const nus = gabaritsDuGeste('G_ISOLER_CARRE').nus.map((g) => g.id);
  for (let i = 0; i < 40; i++) {
    const item = choisirItemGeste(p, h, 'G_ISOLER_CARRE');
    assert.equal(item.habille, false);
    assert.ok(nus.includes(item.gabarit), item.gabarit);
    assert.deepEqual(item.competences, ['G_ISOLER_CARRE']);
    assert.ok(['trous', 'chasse'].includes(item.mode));
  }
  // Deux tentatives habillées venues d'ailleurs ne comptent pas : il faut des nues.
  const habille = { ...choisirItemGeste(p, h, 'G_ISOLER_CARRE'), habille: true };
  enregistrerTentative(p, habille, { juste: true }, 1000);
  enregistrerTentative(p, habille, { juste: true }, 1000);
  for (let i = 0; i < 20; i++) assert.equal(choisirItemGeste(p, h, 'G_ISOLER_CARRE').habille, false);
});

test('choisirItemGeste : après trois tentatives nues, la forme habillée arrive environ une fois sur deux', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  const h = creerHasard(11);
  for (let i = 0; i < 3; i++) enregistrerTentative(p, choisirItemGeste(p, h, 'G_ISOLER_CARRE'), { juste: true }, 1000);
  let habilles = 0;
  for (let i = 0; i < 200; i++) {
    const item = choisirItemGeste(p, h, 'G_ISOLER_CARRE');
    if (item.habille) {
      habilles++;
      assert.deepEqual(item.modes, ['trous'], 'un item habillé avec calcul : trous seulement');
      assert.equal(item.mode, 'trous');
    }
  }
  assert.ok(habilles > 60 && habilles < 140, `${habilles} habillés sur 200`);
});

test('choisirItemGeste : espacement des gabarits, modes admis, mode forcé « tuiles » retombe sur trous', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  const h = creerHasard(3);
  const historique = [];
  for (let i = 0; i < 30; i++) {
    const item = choisirItemGeste(p, h, 'G_PROD_QUOT', { historique, modeForce: 'tuiles' });
    assert.equal(item.mode, 'trous', 'pas de tuiles en physique');
    const recents = historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
    if (recents.length < 3) assert.ok(!recents.includes(item.gabarit), `${item.gabarit} vient d'être joué`);
    historique.push({ gabarit: item.gabarit, coefficients: item.coefficients });
  }
});

test('choisirItemGeste : un geste d’algèbre est choisirItem restreint à cette compétence ; un geste sans gabarit lève', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  const h = creerHasard(9);
  for (let i = 0; i < 20; i++) {
    const item = choisirItemGeste(p, h, 'DIST');
    assert.ok(item.competences.includes('DIST'));
    assert.equal(item.niveau, 1);
  }
  assert.throws(() => choisirItemGeste(p, h, 'G_INCONNU'), /inconnu/);
  assert.equal(choisirItemGeste(p, h, 'G_AFFINE').competences[0], 'G_AFFINE', 'depuis la tranche 9, la loi affine a ses gabarits');
});

test('bilanSession nomme un geste de physique par son nom du registre', () => {
  const bilan = bilanSession([{ competences: ['G_ISOLER_CARRE'], juste: false }, { competences: ['DIST'], juste: true }]);
  assert.equal(bilan.suggestion, 'G_ISOLER_CARRE');
  assert.equal(bilan.texteSuggestion, 'La prochaine fois, on travaille isoler sous un carré.');
});

// ── Tranche 18 : plus de verrou pour un geste choisi, et ce qui est validé le reste ──

test('tranche 18 : un geste d’un niveau fermé se joue, dans son propre niveau', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const p = creerProgression(); // seul le niveau 1 est ouvert
  const h = creerHasard(18);
  const niveauDe = { DOUBLE: 2, FACT_COMMUN: 3, IR_CARRE_PLUS: 4, IR_CARRE_MOINS: 4, IR_DIFF: 4, RECO: 5, COMPOSE: 6, PRODUIT_NUL: 6, CANONIQUE: 7 };
  for (const [code, niveau] of Object.entries(niveauDe)) {
    for (let i = 0; i < 20; i++) {
      const item = choisirItemGeste(p, h, code);
      assert.ok(item.competences.includes(code), `${code} : ${item.gabarit}`);
      assert.equal(item.niveau, niveau, `${code} : ${item.gabarit}`);
      assert.ok(MODES.includes(item.mode));
    }
  }
  assert.deepEqual(p.niveauxOuverts, [1], 'jouer un geste hors du sentier n’ouvre aucun niveau');
});

test('tranche 18 : un geste qui a un niveau ouvert reste sur le sentier', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  // Le signe devant la parenthèse s'entraîne aux niveaux 1 et 2. Tant que le 2 est
  // fermé, on ne sert pas de double distributivité à qui vient travailler le signe.
  const p = creerProgression();
  const h = creerHasard(4);
  for (let i = 0; i < 60; i++) assert.equal(choisirItemGeste(p, h, 'SIGNE').niveau, 1);
  // Le niveau 2 ouvert : les deux niveaux servent.
  p.niveauxOuverts = [1, 2];
  const vus = new Set();
  for (let i = 0; i < 200; i++) vus.add(choisirItemGeste(p, h, 'SIGNE').niveau);
  assert.deepEqual([...vus].sort(), [1, 2]);
});

test('tranche 18 : pour un geste d’un niveau ouvert, le tirage est exactement celui d’avant', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  // Avant la tranche 18, un geste d'algèbre était choisirItem restreint à sa compétence.
  // Même graine, même progression : mêmes items, donc même consommation du hasard.
  for (const [code, ouverts] of [['DIST', [1]], ['SIGNE', [1, 2]], ['IR_DIFF', [1, 2, 3, 4]], ['CANONIQUE', [1, 2, 3, 4, 5, 6, 7]]]) {
    const a = creerProgression(); a.niveauxOuverts = [...ouverts];
    const b = creerProgression(); b.niveauxOuverts = [...ouverts];
    const ha = creerHasard(77);
    const hb = creerHasard(77);
    for (let i = 0; i < 30; i++) {
      const attendu = choisirItem(a, ha, { competences: [code] });
      const obtenu = choisirItemGeste(b, hb, code);
      assert.equal(obtenu.gabarit, attendu.gabarit, code);
      assert.deepEqual(obtenu.coefficients, attendu.coefficients, code);
      assert.equal(obtenu.mode, attendu.mode, code);
    }
  }
});

test('tranche 18 : le mélange ordinaire reste dans les niveaux ouverts, même après un geste essayé plus loin', async () => {
  const { choisirItemGeste } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  const h = creerHasard(5);
  // L'élève essaie (a + b)² par curiosité et se trompe cinq fois : la compétence est fragile.
  for (let i = 0; i < 5; i++) enregistrerTentative(p, choisirItemGeste(p, h, 'IR_CARRE_PLUS'), { juste: false, code: 'DOUBLE_PRODUIT' }, 1000);
  assert.equal(etatCompetence(p, 'IR_CARRE_PLUS').nbTentatives, 5);
  // Le mélange de l'écran Jouer ne la fait pas revenir : il suit les niveaux gagnés.
  for (let i = 0; i < 200; i++) {
    const item = choisirItem(p, h, { historique: [] });
    assert.equal(item.niveau, 1, item.gabarit);
  }
  assert.deepEqual(niveauxDebloques(p), [1]);
});

test('tranche 18 : une progression neuve n’a rien de validé', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  assert.deepEqual(p.validees, {});
  assert.deepEqual(noterValidees(p), []);
  assert.deepEqual(p.validees, {});
});

test('tranche 18 : un geste maîtrisé est noté validé, une fois, avec sa date', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  jouer(p, 9, true);
  assert.deepEqual(noterValidees(p, '2026-11-28T10:00:00.000Z'), [], 'neuf réussites : la fenêtre n’est pas pleine');
  jouer(p, 1, true); // N1_DIST_DEV entraîne DIST et SIGNE
  assert.deepEqual(noterValidees(p, '2026-11-28T10:05:00.000Z').sort(), ['DIST', 'SIGNE']);
  assert.deepEqual(p.validees, { DIST: '2026-11-28T10:05:00.000Z', SIGNE: '2026-11-28T10:05:00.000Z' });
  // Un second passage ne renvoie rien de neuf et ne touche pas aux dates.
  assert.deepEqual(noterValidees(p, '2026-12-01T08:00:00.000Z'), []);
  assert.equal(p.validees.DIST, '2026-11-28T10:05:00.000Z');
});

test('tranche 18 : ce qui est validé le reste quand la maîtrise baisse (rien ne se perd)', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  jouer(p, 10, true);
  noterValidees(p, '2026-11-28T10:00:00.000Z');
  jouer(p, 10, false, 'SIGNE_MOINS'); // la fenêtre se remplit d'erreurs
  assert.equal(etatCompetence(p, 'DIST').maitrisee, false);
  assert.deepEqual(noterValidees(p, '2026-11-29T10:00:00.000Z'), []);
  assert.deepEqual(Object.keys(p.validees).sort(), ['DIST', 'SIGNE']);
  assert.equal(p.validees.DIST, '2026-11-28T10:00:00.000Z');
  // Même si la fenêtre est vidée (réinitialisation d'une compétence par le parent).
  delete p.competences.DIST;
  noterValidees(p);
  assert.equal(p.validees.DIST, '2026-11-28T10:00:00.000Z');
});

test('tranche 18 : un geste maîtrisé hors du sentier est validé lui aussi, sans ouvrir de niveau', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  maitriserCode(p, 'IR_CARRE_PLUS');
  maitriserCode(p, 'G_ISOLER_CARRE'); // un geste de physique : même règle
  assert.deepEqual(noterValidees(p, '2026-11-28T10:00:00.000Z').sort(), ['G_ISOLER_CARRE', 'IR_CARRE_PLUS']);
  assert.deepEqual(p.niveauxOuverts, [1]);
});

test('tranche 18 : rattrapage : un niveau ouvert prouve que ses prérequis ont été maîtrisés un jour', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  // L'état de Saul le 27/11 : trois niveaux ouverts. Ici la fenêtre est vide : seuls les niveaux parlent.
  const saul = creerProgression();
  saul.niveauxOuverts = [1, 2, 3];
  delete saul.validees; // une progression d'avant la tranche 18
  assert.deepEqual(noterValidees(saul, '2026-11-28T10:00:00.000Z').sort(), ['DIST', 'DOUBLE', 'SIGNE']);
  assert.equal(saul.validees.FACT_COMMUN, undefined, 'le niveau 3 est ouvert, pas encore maîtrisé');
  // Le bonus (niveau 7) demande les niveaux 4 et 5.
  const avance = creerProgression();
  avance.niveauxOuverts = [1, 2, 3, 4, 5, 7];
  noterValidees(avance, '2026-11-28T10:00:00.000Z');
  assert.deepEqual(Object.keys(avance.validees).sort(), ['DIST', 'DOUBLE', 'FACT_COMMUN', 'IR_CARRE_MOINS', 'IR_CARRE_PLUS', 'IR_DIFF', 'RECO', 'SIGNE']);
  // L'état de Côme le 27/11 : le niveau 1 seul, neuf réussites. Rien encore.
  const come = creerProgression();
  jouer(come, 9, true);
  assert.deepEqual(noterValidees(come), []);
});

test('tranche 18 : un champ validees abîmé est remis d’aplomb, ses bonnes lignes gardées', async () => {
  const { noterValidees } = await import('../client/js/adaptatif.js');
  for (const abime of [null, 'oui', 12, ['DIST'], undefined]) {
    const p = creerProgression();
    p.validees = abime;
    jouer(p, 10, true);
    noterValidees(p, '2026-11-28T10:00:00.000Z');
    assert.deepEqual(p.validees, { DIST: '2026-11-28T10:00:00.000Z', SIGNE: '2026-11-28T10:00:00.000Z' }, JSON.stringify(abime));
  }
  // Un objet sain n'est jamais remplacé : ce qu'il contient reste, même un code que cette version ne connaît pas.
  const p = creerProgression();
  p.validees = { DIST: '2026-01-01T00:00:00.000Z', GESTE_DE_DEMAIN: '2027-01-01T00:00:00.000Z' };
  noterValidees(p);
  assert.deepEqual(p.validees, { DIST: '2026-01-01T00:00:00.000Z', GESTE_DE_DEMAIN: '2027-01-01T00:00:00.000Z' });
});

// ── Relecture de la tranche 18 : les deux « Important », reproduits ici ──────

test('relecture T18 (I2) : une étape essayée hors du sentier ne compte que pour son geste', async () => {
  const { choisirItemGeste, poidsCompetence } = await import('../client/js/adaptatif.js');
  const p = creerProgression(); // niveau 1 seul
  const h = creerHasard(11);
  // Huit réponses justes au niveau 1 : « le signe » se porte bien.
  for (let i = 0; i < 8; i++) enregistrerTentative(p, choisirItemGeste(p, h, 'SIGNE'), { juste: true }, 1000);
  const avant = JSON.stringify(p.competences.SIGNE);
  const poidsAvant = poidsCompetence(p, 'SIGNE');
  // L'élève touche l'étape « double distributivité » sur la carte (niveau 2, fermé) et se trompe quatre fois.
  // Le seul gabarit de ce geste entraîne aussi « le signe », une compétence du niveau 1.
  for (let i = 0; i < 4; i++) {
    const item = choisirItemGeste(p, h, 'DOUBLE');
    assert.equal(item.niveau, 2);
    assert.deepEqual(item.competences, ['DOUBLE'], 'hors du sentier, l’item ne compte que pour le geste choisi');
    enregistrerTentative(p, item, { juste: false, code: 'SIGNE_OUBLIE' }, 1000);
  }
  assert.equal(JSON.stringify(p.competences.SIGNE), avant, 'la fenêtre du signe n’a pas bougé');
  assert.equal(poidsCompetence(p, 'SIGNE'), poidsAvant, 'le mélange de Jouer pèse le signe comme avant');
  assert.equal(etatCompetence(p, 'DOUBLE').nbTentatives, 4, 'le geste essayé, lui, garde ses essais');
  // Le gabarit du registre n'est pas abîmé par l'item : il entraîne toujours les deux.
  assert.deepEqual(GABARITS.find((g) => g.id === 'N2_DOUBLE_DEV').competences, ['DOUBLE', 'SIGNE']);
  // Sur le sentier (niveau 2 ouvert), rien ne change : l'item compte pour ses deux compétences.
  p.niveauxOuverts = [1, 2];
  assert.deepEqual(choisirItemGeste(p, h, 'DOUBLE').competences, ['DOUBLE', 'SIGNE']);
});

test('relecture T18 (I1) : reunirValidees ajoute, garde la date la plus ancienne, ne retire jamais', async () => {
  const { reunirValidees } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  p.validees = { DIST: '2026-11-10T10:00:00.000Z', SIGNE: '2026-11-20T10:00:00.000Z' };
  const autre = { validees: { SIGNE: '2026-11-12T10:00:00.000Z', DOUBLE: '2026-11-27T10:00:00.000Z', DIST: '2026-11-25T10:00:00.000Z' } };
  assert.deepEqual(reunirValidees(p, autre), ['DOUBLE'], 'renvoie les codes que la progression n’avait pas');
  assert.deepEqual(p.validees, { DIST: '2026-11-10T10:00:00.000Z', SIGNE: '2026-11-12T10:00:00.000Z', DOUBLE: '2026-11-27T10:00:00.000Z' });
  assert.deepEqual(autre.validees.DIST, '2026-11-25T10:00:00.000Z', 'l’autre n’est pas modifiée');
  // Un champ abîmé, d'un côté ou de l'autre, ne casse rien et ne retire rien.
  for (const casse of [undefined, null, [], 'oui', 3, { validees: null }, { validees: ['DIST'] }, { validees: { FACT_COMMUN: 12, IR_DIFF: null } }]) {
    assert.deepEqual(reunirValidees(p, casse), []);
    assert.equal(Object.keys(p.validees).length, 3);
  }
  const abimee = creerProgression(); abimee.validees = 'oui';
  assert.deepEqual(reunirValidees(abimee, autre).sort(), ['DIST', 'DOUBLE', 'SIGNE']);
  assert.equal(abimee.validees.DIST, '2026-11-25T10:00:00.000Z');
});

// ── La remise à neuf d'un compte (04/12/2026) ───────────────────────────────
// outils/compte.js sait remettre un compte à neuf : il date la remise dans le champ
// « neuveDepuis ». Une étape validée AVANT cette date ne revient plus, d'où qu'elle vienne.

test('remise à neuf : reunirValidees ne ramène pas une étape validée avant « neuveDepuis »', async () => {
  const { reunirValidees } = await import('../client/js/adaptatif.js');
  // La copie qu'on garde est celle d'après la remise à neuf ; l'autre vient d'un appareil qui l'ignore.
  const neuve = creerProgression();
  neuve.neuveDepuis = '2026-12-04T15:00:00.000Z';
  const vieille = { validees: { DIST: '2026-11-10T10:00:00.000Z', SIGNE: '2026-12-04T16:00:00.000Z' } };
  assert.deepEqual(reunirValidees(neuve, vieille), ['SIGNE'], 'seule l’étape validée APRÈS la remise à neuf est reprise');
  assert.deepEqual(neuve.validees, { SIGNE: '2026-12-04T16:00:00.000Z' });
  assert.equal(neuve.neuveDepuis, '2026-12-04T15:00:00.000Z');
  assert.deepEqual(vieille, { validees: { DIST: '2026-11-10T10:00:00.000Z', SIGNE: '2026-12-04T16:00:00.000Z' } }, 'l’autre n’est pas modifiée');
});

test('remise à neuf : la copie qu’on garde apprend la remise à neuf de l’autre, et perd ses étapes d’avant', async () => {
  const { reunirValidees } = await import('../client/js/adaptatif.js');
  // Un fichier importé, par exemple : il ne sait rien de la remise à neuf que la page connaît.
  const importee = creerProgression();
  importee.validees = { DIST: '2026-11-10T10:00:00.000Z', DOUBLE: '2026-12-04T17:00:00.000Z' };
  const page = { neuveDepuis: '2026-12-04T15:00:00.000Z', validees: { SIGNE: '2026-12-04T16:00:00.000Z' } };
  assert.deepEqual(reunirValidees(importee, page), ['SIGNE']);
  assert.deepEqual(importee.validees, { DOUBLE: '2026-12-04T17:00:00.000Z', SIGNE: '2026-12-04T16:00:00.000Z' });
  assert.equal(importee.neuveDepuis, '2026-12-04T15:00:00.000Z', 'la date de la remise à neuf suit la progression');
  // Deux remises à neuf : la plus récente compte.
  const p = creerProgression();
  p.neuveDepuis = '2026-12-01T00:00:00.000Z';
  p.validees = { DIST: '2026-12-02T10:00:00.000Z' };
  reunirValidees(p, { neuveDepuis: '2026-12-04T15:00:00.000Z', validees: {} });
  assert.deepEqual(p.validees, {});
  assert.equal(p.neuveDepuis, '2026-12-04T15:00:00.000Z');
  reunirValidees(p, { neuveDepuis: '2026-12-01T00:00:00.000Z', validees: { DIST: '2026-12-02T10:00:00.000Z' } });
  assert.deepEqual(p.validees, {}, 'une remise à neuf plus ancienne ne fait pas reculer la date');
  assert.equal(p.neuveDepuis, '2026-12-04T15:00:00.000Z');
});

test('remise à neuf : SANS « neuveDepuis », rien ne change (les comptes des enfants n’en ont pas)', async () => {
  const { reunirValidees, neuveDepuis } = await import('../client/js/adaptatif.js');
  const p = creerProgression();
  assert.equal('neuveDepuis' in p, false, 'une progression neuve n’a pas ce champ');
  p.validees = { DIST: '2026-11-10T10:00:00.000Z' };
  assert.deepEqual(reunirValidees(p, { validees: { SIGNE: '2020-01-01T00:00:00.000Z' } }), ['SIGNE']);
  assert.deepEqual(p.validees, { DIST: '2026-11-10T10:00:00.000Z', SIGNE: '2020-01-01T00:00:00.000Z' });
  assert.equal('neuveDepuis' in p, false, 'la réunion ne crée pas le champ');
  // Un champ abîmé (fichier retouché à la main) ne compte pas : surtout, il n'efface rien.
  for (const abime of [null, '', 'zzz', 'demain', 3, true, [], {}, '2026-12-04', '2099-13-45T00:00:00.000Z']) {
    assert.equal(neuveDepuis({ neuveDepuis: abime }), '', JSON.stringify(abime));
    const q = creerProgression();
    q.neuveDepuis = abime;
    q.validees = { DIST: '2026-11-10T10:00:00.000Z' };
    reunirValidees(q, { neuveDepuis: abime, validees: { SIGNE: '2026-11-11T10:00:00.000Z' } });
    assert.deepEqual(Object.keys(q.validees).sort(), ['DIST', 'SIGNE'], JSON.stringify(abime));
  }
  assert.equal(neuveDepuis({ neuveDepuis: '2026-12-04T15:00:00.000Z' }), '2026-12-04T15:00:00.000Z');
  for (const rien of [undefined, null, 3, 'oui', []]) assert.equal(neuveDepuis(rien), '');
});
