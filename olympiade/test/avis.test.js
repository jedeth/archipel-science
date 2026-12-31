// test/avis.test.js — ce que l'avis DIT, sur la page du parent (30/12/2026, visite guidée T6).
//
// La logique d'affichage est ici, pure : parent.js n'a plus qu'à poser des éléments. C'est ce qui
// permet d'éprouver les phrases, les liens et les silences sans navigateur.
//
// TROIS SILENCES, QUI NE SE DISENT PAS DE LA MÊME FAÇON :
//   · la planche est MUETTE (on ne sait pas) → on ne montre pas la planche, mais les nouveautés
//     restent : elles ne se comptent pas, elles se nomment ;
//   · il n'y a RIEN de neuf (on sait) → la section entière disparaît ;
//   · une sorte est à zéro → elle ne fait pas de ligne, plutôt que « 0 île ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lignesDeLaPlanche, phraseDuCompte, lAvisAQuelqueChoseADire } from '../client/js/avis.js';

const planche = (sortes, reste = {}) => ({
  muette: false, rien: false, raisonDuSilence: null, depuis: 'aaaaaaa',
  nomsDesIles: { zero: 'Le zéro', parts: 'Les parts', robot: 'Le robot' },
  porteurs: { 'carte:produit': 'robot', 'notion:entiers': 'robot' },
  sortes: {
    ile: { nombre: 0, noms: [], autres: 0 },
    notion: { nombre: 0, noms: [], autres: 0 },
    carte: { nombre: 0, noms: [], autres: 0 },
    figure: { nombre: 0, noms: [], autres: 0 },
    ...sortes,
  },
  ...reste,
});

test('le compte se dit au singulier comme au pluriel, et jamais « 0 »', () => {
  assert.equal(phraseDuCompte('ile', 1), '1 île');
  assert.equal(phraseDuCompte('ile', 2), '2 îles');
  assert.equal(phraseDuCompte('notion', 1), '1 notion');
  assert.equal(phraseDuCompte('carte', 14), '14 cartes de notion');
  assert.equal(phraseDuCompte('figure', 1), '1 figure');
  assert.equal(phraseDuCompte('ile', 0), null, 'une sorte à zéro ne fait pas de ligne');
});

test('une île neuve et une île qui gagne des étapes ne se disent pas pareil', () => {
  // LES ÉTAPES SE COMPTENT DANS LEUR ÎLE, JAMAIS À PART (plan T6) : c'est ce qui empêche la
  // planche de redevenir un inventaire.
  const lignes = lignesDeLaPlanche(planche({
    ile: { nombre: 2, autres: 0, noms: [
      { cle: 'zero', neuve: true, etapesNeuves: 3 },
      { cle: 'parts', neuve: false, etapesNeuves: 1 },
    ] },
  }));
  const iles = lignes.find((l) => l.sorte === 'ile');
  assert.equal(iles.compte, '2 îles');
  assert.deepEqual(iles.noms.map((n) => n.texte), ['Le zéro, neuve, 3 étapes', 'Les parts, 1 étape de plus']);
  // Chaque nom mène à SON île : c'est le seul écran qui existe pour ces choses-là.
  assert.deepEqual(iles.noms.map((n) => n.ile), ['zero', 'parts']);
});

test('une île neuve sans étape ne parle pas d’étapes', () => {
  const lignes = lignesDeLaPlanche(planche({
    ile: { nombre: 1, autres: 0, noms: [{ cle: 'zero', neuve: true, etapesNeuves: 0 }] },
  }));
  assert.equal(lignes[0].noms[0].texte, 'Le zéro, neuve');
});

test('chaque nom mène à l’île qui le porte ; sans porteur, il n’est pas cliquable', () => {
  // 835 notions pour 26 cartes : le cas le plus fréquent est l'absence de porteur. Un lien qui
  // mène nulle part serait pire qu'un nom seul — « un arrêt qui casse en silence ».
  const lignes = lignesDeLaPlanche(planche({
    notion: { nombre: 2, autres: 0, noms: ['entiers', 'sans-porteur'] },
  }));
  const noms = lignes.find((l) => l.sorte === 'notion').noms;
  assert.deepEqual(noms, [
    { texte: 'entiers', ile: 'robot' },
    { texte: 'sans-porteur', ile: null },
  ]);
});

test('au-delà du seuil, l’échantillon et « + N autres »', () => {
  const lignes = lignesDeLaPlanche(planche({
    notion: { nombre: 419, autres: 416, noms: ['a', 'b', 'c'] },
  }));
  const ligne = lignes.find((l) => l.sorte === 'notion');
  assert.equal(ligne.compte, '419 notions');
  assert.equal(ligne.autres, '+ 416 autres');
  assert.equal(lignesDeLaPlanche(planche({ notion: { nombre: 2, autres: 0, noms: ['a', 'b'] } }))[0].autres, null);
});

test('une sorte à zéro ne fait aucune ligne : jamais « 0 carte de notion »', () => {
  const lignes = lignesDeLaPlanche(planche({ ile: { nombre: 1, autres: 0, noms: [{ cle: 'zero', neuve: true, etapesNeuves: 0 }] } }));
  assert.deepEqual(lignes.map((l) => l.sorte), ['ile']);
});

test('une planche muette ne donne AUCUNE ligne', () => {
  assert.deepEqual(lignesDeLaPlanche({ muette: true, raisonDuSilence: 'copie-en-ecart', sortes: {} }), []);
  assert.deepEqual(lignesDeLaPlanche(null), []);
});

test('l’avis ne paraît que s’il a quelque chose à dire', () => {
  const rien = { planche: planche({}, { rien: true }), nouveautes: [], restent: 0 };
  assert.equal(lAvisAQuelqueChoseADire(rien), false, 'rien de neuf : la section disparaît');

  // Une planche muette NE TAIT PAS les nouveautés : elles ne se comptent pas, elles se nomment,
  // et leurs clés ne dépendent d'aucune version.
  const muetteMaisDesNouveautes = {
    planche: { muette: true, raisonDuSilence: 'copie-en-ecart', sortes: {} },
    nouveautes: [{ cle: 'visite-guidee', phrase: 'Une visite.', adresse: '#portes' }], restent: 0,
  };
  assert.equal(lAvisAQuelqueChoseADire(muetteMaisDesNouveautes), true);

  const quelqueChose = { planche: planche({ ile: { nombre: 1, autres: 0, noms: [{ cle: 'zero', neuve: true, etapesNeuves: 0 }] } }), nouveautes: [], restent: 0 };
  assert.equal(lAvisAQuelqueChoseADire(quelqueChose), true);
  assert.equal(lAvisAQuelqueChoseADire(null), false);
});
