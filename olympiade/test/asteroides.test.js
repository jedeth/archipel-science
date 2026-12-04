// test/asteroides.test.js — la partie bonus des astéroïdes (client/js/asteroides.js), ses règles.
//
// Ce que ce test protège (décisions de Jérôme du 16/11) :
//   · la partie est PROPOSÉE quand la série atteint 15 justes d'affilée (et 30, 45…),
//     jamais imposée, jamais deux fois pour la même série ;
//   · les astéroïdes portent des MORCEAUX de la réponse (un terme par trou) : le
//     bon et des pièges tirés des erreurs connues — on construit, on ne reconnaît pas ;
//   · arcade : la vitesse monte avec les questions réussies, trois mauvais
//     astéroïdes finissent la partie, et rien ne se perd : le record ne fait que monter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { CONFIG, creerProgression } from '../client/js/adaptatif.js';
import { construireItem } from '../client/js/gabarits.js';
import { polynome } from '../client/js/moteur.js';
import { bonusPropose, preparerManche, creerPartie, attraper, vitesse, enregistrerPartieBonus, tirerItemBonus, modeDeJeu, tirTouche, bornerVaisseau } from '../client/js/asteroides.js';

test('les réglages du jeu sont dans CONFIG', () => {
  assert.equal(CONFIG.BONUS_SERIE, 15);
  assert.equal(CONFIG.ASTEROIDES_VIES, 3);
  assert.ok(CONFIG.ASTEROIDES_PAR_TROU >= 3);
  assert.ok(CONFIG.ASTEROIDES_VITESSE > 0 && CONFIG.ASTEROIDES_ACCELERATION > 0);
});

test('bonusPropose : à 15, 30, 45 justes d’affilée, au moment où la série y arrive', () => {
  assert.equal(bonusPropose(14, 15), true);
  assert.equal(bonusPropose(29, 30), true);
  assert.equal(bonusPropose(15, 15), false, 'pas deux fois pour la même série');
  assert.equal(bonusPropose(13, 14), false);
  assert.equal(bonusPropose(15, 16), false);
  assert.equal(bonusPropose(14, 0), false);
});

test('preparerManche : un trou par terme ; le bon morceau et des pièges distincts, dont les erreurs connues', () => {
  // 3(2x − 5) : la réponse 6x − 15 ; SIGNE_MANGE et DIST_PARTIELLE donnent des pièges nommés.
  const h = creerHasard(4);
  let vu = 0;
  for (let i = 0; i < 100; i++) {
    const item = tirerItemBonus(creerProgression(), h);
    assert.equal(item.sens, 'developper');
    const manche = preparerManche(item, h);
    assert.equal(manche.trous.length, item.structure.length);
    for (const trou of manche.trous) {
      const valeurs = trou.choix.map((c) => c.valeur);
      assert.equal(new Set(valeurs).size, valeurs.length, 'des morceaux distincts');
      assert.equal(trou.choix.filter((c) => c.valeur === trou.juste).length, 1, 'un seul bon morceau');
      assert.ok(trou.choix.length >= 3 && trou.choix.length <= CONFIG.ASTEROIDES_PAR_TROU);
      for (const c of trou.choix.filter((x) => x.valeur !== trou.juste)) {
        assert.ok(c.code && c.message, 'chaque piège dit quelle erreur il est');
        if (c.code !== 'CALCUL') vu++;
      }
      assert.ok(trou.html.length > 0);
    }
    assert.ok(manche.enonceHtml.includes('='));
  }
  assert.ok(vu > 50, `des erreurs connues parmi les pièges (${vu})`);
});

test('preparerManche à la main : 3(2x − 5) → 6x et −15, avec le signe mangé parmi les pièges', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const manche = preparerManche(item, creerHasard(1));
  assert.deepEqual(manche.trous.map((t) => t.juste), [6, -15]);
  const codes = manche.trous.flatMap((t) => t.choix.map((c) => c.code));
  assert.ok(codes.includes('DIST_PARTIELLE'), codes.join(','));
});

test('attraper : le bon morceau remplit le trou, rapporte des points ; la question finie fait monter le niveau et la vitesse', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const manche = preparerManche(item, creerHasard(1));
  const p = creerPartie();
  const v0 = vitesse(p);
  const r1 = attraper(p, manche, 0, 6);
  assert.deepEqual([r1.juste, r1.questionFinie], [true, false]);
  assert.equal(p.score, 10);
  attraper(p, manche, 1, -15);
  assert.equal(p.questions, 1);
  const m2 = preparerManche(item, creerHasard(2));
  attraper(p, m2, 0, 6); const r = attraper(p, m2, 1, -15);
  assert.equal(r.questionFinie, true);
  assert.equal(p.questions, 2);
  assert.equal(p.niveau, 2);
  assert.ok(vitesse(p) > v0, 'plus vite');
});

test('attraper : un mauvais morceau coûte une vie et nomme l’erreur ; trois, la partie est finie', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const manche = preparerManche(item, creerHasard(1));
  const piege = manche.trous[0].choix.find((c) => c.valeur !== 6);
  const p = creerPartie();
  const r = attraper(p, manche, 0, piege.valeur);
  assert.equal(r.juste, false);
  assert.equal(r.code, piege.code);
  assert.equal(p.vies, CONFIG.ASTEROIDES_VIES - 1);
  attraper(p, manche, 0, piege.valeur);
  assert.equal(p.fini, false);
  attraper(p, manche, 0, piege.valeur);
  assert.equal(p.fini, true);
  assert.equal(p.erreurs[piege.code], 3);
  assert.throws(() => attraper(p, manche, 0, 6), /finie/);
});

test('enregistrerPartieBonus : la partie est gardée, le record ne fait que monter', () => {
  const prog = creerProgression();
  assert.deepEqual(enregistrerPartieBonus(prog, { score: 120, questions: 4 }, '2026-11-16T10:00:00Z'), { record: 120, nouveauRecord: true });
  assert.deepEqual(enregistrerPartieBonus(prog, { score: 80, questions: 3 }, '2026-11-16T10:05:00Z'), { record: 120, nouveauRecord: false });
  assert.equal(prog.bonus.parties.length, 2);
  for (let i = 0; i < 40; i++) enregistrerPartieBonus(prog, { score: 1, questions: 0 }, '2026-11-16T11:00:00Z');
  assert.equal(prog.bonus.parties.length, CONFIG.ASTEROIDES_PARTIES_MAX);
  assert.equal(prog.bonus.record, 120);
  assert.equal(prog.version, 2, 'la progression reste en version 2 : un champ de plus');
});

test('tirerItemBonus : un développement des niveaux ouverts de l’élève', () => {
  const prog = creerProgression();
  const h = creerHasard(9);
  for (let i = 0; i < 30; i++) {
    const item = tirerItemBonus(prog, h);
    assert.equal(item.sens, 'developper');
    assert.ok(prog.niveauxOuverts.includes(item.niveau ?? 1));
    assert.ok(polynome(item.attendu));
  }
});

// ── Tranche 14 : le vaisseau ─────────────────────────────────────────────────

test('modeDeJeu : on touche les bulles, puis le vaisseau arrive après deux exercices résolus dans la partie', () => {
  const p = creerPartie();
  assert.equal(modeDeJeu(p), 'bulles');
  p.questions = 1;
  assert.equal(modeDeJeu(p), 'bulles');
  p.questions = CONFIG.ASTEROIDES_VAISSEAU_APRES;
  assert.equal(modeDeJeu(p), 'vaisseau');
  assert.equal(CONFIG.ASTEROIDES_VAISSEAU_APRES, 2);
});

test('tirTouche : un tir touche l’astéroïde quand sa pointe entre dans son disque', () => {
  const a = { x: 100, y: 50 }; // centre vers (100, 76)
  assert.equal(tirTouche({ x: 100, y: 76 }, a), true);
  assert.equal(tirTouche({ x: 130, y: 76 }, a), true);
  assert.equal(tirTouche({ x: 140, y: 76 }, a), false);
  assert.equal(tirTouche({ x: 100, y: 130 }, a), false, 'encore trop bas : il n’y est pas arrivé');
});

test('bornerVaisseau : le vaisseau ne sort pas du ciel', () => {
  assert.equal(bornerVaisseau(-50, 340), 24);
  assert.equal(bornerVaisseau(400, 340), 316);
  assert.equal(bornerVaisseau(170, 340), 170);
});

// ── Les suites de la relecture des tranches 12 à 14 (chaque « Important » reproduit) ──

import { installerDom } from './fixtures/dom-minimal.js';
import { lancerAsteroides, atteignable } from '../client/js/asteroides.js';
import { creerHasard as hasardScene } from '../client/js/hasard.js';

/** Une partie à l'écran (faux DOM), jouée jusqu'à l'arrivée du vaisseau. */
function partieAuVaisseau(graine) {
  const dom = installerDom();
  const jeu = lancerAsteroides({ section: dom.section, progression: () => creerProgression(), hasard: hasardScene(graine), surFin: () => {} });
  const bon = () => dom.els['ast-ciel'].children.filter((e) => e.tag === 'button')[jeu.manche.trous[jeu.trou].choix.findIndex((c) => c.valeur === jeu.manche.trous[jeu.trou].juste)];
  while (!jeu.vaisseau) { bon().click(); dom.avancer(16); }
  return { dom, jeu };
}

test('relecture 1 : un second tir en vol ne prend pas un astéroïde de la vague suivante', () => {
  let viesPerdues = 0;
  for (let graine = 1; graine <= 60; graine++) {
    const { dom, jeu } = partieAuVaisseau(graine);
    const cible = jeu.positions.find((p) => p.valeur === jeu.manche.trous[jeu.trou].juste);
    dom.els['ast-ciel'].onpointerdown({ clientX: cible.x, clientY: 370, pointerId: 1 }); // glisser sous le bon morceau
    dom.els['ast-ciel'].onpointerup();
    const vies = jeu.partie.vies;
    dom.els['ast-feu'].onclick();
    dom.avancer(260);
    dom.els['ast-feu'].onclick();
    for (let i = 0; i < 80; i++) dom.avancer(16);
    viesPerdues += vies - jeu.partie.vies;
    jeu.arreter();
  }
  assert.equal(viesPerdues, 0);
});

test('relecture 2 : un tir ne touche qu’un astéroïde visible, ni au-dessus du ciel ni derrière le vaisseau', () => {
  assert.equal(atteignable({ x: 0, y: -70 }), false, 'entièrement au-dessus du ciel');
  assert.equal(atteignable({ x: 0, y: 330 }), false, 'derrière le nez du vaisseau');
  assert.equal(atteignable({ x: 0, y: 100 }), true);
  assert.equal(atteignable({ x: 0, y: -20 }), true, 'encore à moitié visible');
});

test('relecture, mineur : pas de trou « +0 » (la différence de deux carrés n’a pas de terme en x)', () => {
  const item = construireItem('N4_DIFF_DEV', { a: 1, b: 7, second: '1', palier: 1 });
  const manche = preparerManche(item, creerHasard(1));
  assert.ok(manche.trous.every((t) => t.juste !== 0), manche.trous.map((t) => t.juste).join(','));
});
