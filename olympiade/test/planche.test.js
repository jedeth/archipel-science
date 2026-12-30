// test/planche.test.js — ce qui est apparu depuis le repère (30/12/2026, visite guidée T6).
//
// LA PLANCHE dit à Jérôme, sur sa page : « depuis ta dernière visite : 2 îles, 14 notions,
// 3 cartes, 9 figures ». Tout le calcul est ici, pur, à partir de deux choses : l'index
// d'apparition écrit à l'assemblage (jeu-physique/outils/visite/index-d-apparition.mjs), et le
// repère du parent.
//
// LES ÉTAPES SE COMPTENT DANS LEUR ÎLE, JAMAIS À PART (plan T6). Une étape neuve sur une île que
// Jérôme connaît déjà ne fait pas une cinquième colonne : elle s'ajoute à la ligne de son île.
// C'est ce qui empêche la planche de devenir un inventaire.
//
// L'ÉCHANTILLON EST FIGÉ TANT QUE LE REPÈRE NE BOUGE PAS. Sans cela, la page montrerait trois
// noms différents à chaque rechargement, et Jérôme ne pourrait pas y revenir.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laPlanche, TAILLE_DE_L_ECHANTILLON, AU_DELA_DE } from '../outils/planche.js';

/** Un index d'apparition pour de faux : trois versions, et des clés semées dedans. */
const INDEX = {
  versions: [{ commit: 'v1', instant: '2026-12-01T10:00:00Z' },
             { commit: 'v2', instant: '2026-12-15T10:00:00Z' },
             { commit: 'v3', instant: '2026-12-30T10:00:00Z' }],
  apparitions: {
    'ile:parts': 'v1', 'ile:zero': 'v3',
    'etape:parts/La dernière part': 'v1', 'etape:parts/Deux pizzas': 'v3', 'etape:zero/Le parking': 'v3',
    'carte:produit-cartesien': 'v1', 'carte:encadrement-decimal': 'v3',
    'figure:parts1': 'v1', 'figure:zero1': 'v3',
    'notion:entiers': 'v1', 'notion:addition': 'v3',
  },
};

test('depuis la dernière version, on ne compte que ce qui est né après', () => {
  const planche = laPlanche(INDEX, { vuJusquAuCommit: 'v2', nouveautesVues: [] });
  assert.equal(planche.muette, false);
  assert.equal(planche.sortes.notion.nombre, 1);
  assert.deepEqual(planche.sortes.notion.noms, ['addition']);
  assert.equal(planche.sortes.carte.nombre, 1);
  assert.equal(planche.sortes.figure.nombre, 1);
});

test('une étape neuve se compte DANS son île, et ne fait pas une colonne de plus', () => {
  const planche = laPlanche(INDEX, { vuJusquAuCommit: 'v2', nouveautesVues: [] });
  assert.deepEqual(Object.keys(planche.sortes).sort(), ['carte', 'figure', 'ile', 'notion']);
  // « zero » est neuve, « parts » ne l'est pas mais gagne une étape : les deux paraissent.
  const iles = planche.sortes.ile.noms;
  assert.deepEqual(iles.map((i) => i.cle).sort(), ['parts', 'zero']);
  assert.equal(iles.find((i) => i.cle === 'parts').neuve, false);
  assert.equal(iles.find((i) => i.cle === 'parts').etapesNeuves, 1);
  assert.equal(iles.find((i) => i.cle === 'zero').neuve, true);
  assert.equal(iles.find((i) => i.cle === 'zero').etapesNeuves, 1);
});

test('rien depuis le repère : la planche se tait, mais elle n’est pas « muette »', () => {
  // Nuance : « muette » veut dire « je ne sais pas », et c'est autre chose que « rien de neuf ».
  const planche = laPlanche(INDEX, { vuJusquAuCommit: 'v3', nouveautesVues: [] });
  assert.equal(planche.muette, false);
  assert.equal(planche.rien, true);
  for (const sorte of Object.values(planche.sortes)) assert.equal(sorte.nombre, 0);
});

test('un repère que l’index ne connaît pas : la planche est MUETTE, jamais menteuse', () => {
  // Le cas réel : un jeu reconstruit depuis une archive, un repère écrit par une version d'avant,
  // un index vide parce qu'il n'y avait pas de dépôt. Compter depuis le début du monde
  // annoncerait 1 852 nouveautés — mieux vaut muet que menteur.
  for (const repere of [{ vuJusquAuCommit: 'inconnu', nouveautesVues: [] },
                        { vuJusquAuCommit: null, nouveautesVues: [] }]) {
    assert.equal(laPlanche(INDEX, repere).muette, true, JSON.stringify(repere));
  }
  assert.equal(laPlanche({ versions: [], apparitions: {} }, { vuJusquAuCommit: 'v1', nouveautesVues: [] }).muette, true);
  assert.equal(laPlanche(null, { vuJusquAuCommit: 'v1', nouveautesVues: [] }).muette, true);
});

test('en dessous de six, la liste entière ; au-delà, un échantillon et « + N autres »', () => {
  const beaucoup = { versions: INDEX.versions, apparitions: {} };
  for (let n = 0; n < 420; n += 1) beaucoup.apparitions[`notion:n${n}`] = 'v3';
  const planche = laPlanche(beaucoup, { vuJusquAuCommit: 'v2', nouveautesVues: [] });
  assert.equal(planche.sortes.notion.nombre, 420);
  assert.equal(planche.sortes.notion.noms.length, TAILLE_DE_L_ECHANTILLON);
  assert.equal(planche.sortes.notion.autres, 420 - TAILLE_DE_L_ECHANTILLON);

  // Juste en dessous du seuil : tout est montré, et rien n'est « en plus ».
  const peu = { versions: INDEX.versions, apparitions: {} };
  for (let n = 0; n < AU_DELA_DE; n += 1) peu.apparitions[`notion:n${n}`] = 'v3';
  const petite = laPlanche(peu, { vuJusquAuCommit: 'v2', nouveautesVues: [] });
  assert.equal(petite.sortes.notion.noms.length, AU_DELA_DE);
  assert.equal(petite.sortes.notion.autres, 0);
});

test('l’échantillon NE BOUGE PAS tant que le repère ne bouge pas, et change quand il bouge', () => {
  const beaucoup = { versions: INDEX.versions, apparitions: {} };
  for (let n = 0; n < 420; n += 1) beaucoup.apparitions[`notion:n${n}`] = 'v3';
  const avec = (commit) => laPlanche(beaucoup, { vuJusquAuCommit: commit, nouveautesVues: [] }).sortes.notion.noms;
  assert.deepEqual(avec('v2'), avec('v2'), 'deux fois de suite : le même échantillon');
  assert.notDeepEqual(avec('v2'), avec('v1'), 'un autre repère, un autre échantillon');
});

test('la planche ne porte AUCUNE donnée d’enfant : des clés du jeu, et des nombres', () => {
  // L'anti-but de la conception. Le texte entier de la planche est inspecté.
  const planche = laPlanche(INDEX, { vuJusquAuCommit: 'v1', nouveautesVues: ['commenter-en-jouant'] });
  const texte = JSON.stringify(planche);
  for (const interdit of ['come', 'saul', 'lelio', 'progression', 'serie', 'reponses', 'commenter-en-jouant']) {
    assert.equal(texte.includes(interdit), false, interdit);
  }
});
