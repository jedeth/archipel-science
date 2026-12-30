// commun/items.test.js — nommer un item du parcours (30/12/2026).
//
// Un commentaire se pose « sur » quelque chose. Ce quelque chose porte un NOM, pas une adresse :
// la visite guidée a tranché le 28/12 que le vocabulaire des adresses s'arrête à l'île, et ce
// chantier-ci ne le remet pas en cause. Un nom désigne, il ne mène nulle part.
//
// Ces essais fixent la forme d'un nom, et la phrase que le bandeau écrit au-dessus de la zone de
// texte. Le dernier compte autant que les autres : une clé que les titres ne connaissent plus
// (une île retirée, une clé d'un commit plus récent) ne doit pas vider la phrase.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORTES_D_ITEM, FORME_D_UN_NOM, ECRANS, estUnNomDItem, sorteEtCle, libelleDeLItem } from '../commun/items.js';

// Des titres réduits à ce que chaque essai regarde : la forme de TITRES_DU_JEU, pas son contenu.
const TITRES = {
  etapes: { ep1: 'Le message codé' },
  cartes: { distributivite: 'La distributivité' },
  iles: { parts: 'Les parts' },
};
const SANS_TITRES = { etapes: {}, cartes: {}, iles: {} };

test('les cinq sortes sont déclarées, dans l’ordre', () => {
  assert.deepEqual(SORTES_D_ITEM, ['etape', 'carte', 'notion', 'figure', 'ecran']);
});

test('estUnNomDItem : les cinq sortes, et rien d’autre', () => {
  assert.equal(estUnNomDItem('etape:ep1'), true);
  assert.equal(estUnNomDItem('carte:distributivite'), true);
  assert.equal(estUnNomDItem('notion:distributivite'), true);
  assert.equal(estUnNomDItem('figure:ep1'), true);
  assert.equal(estUnNomDItem('ecran:ma-seance'), true);
  // Une sorte qu'on n'a pas déclarée n'est pas un nom : on ajoute, on ne devine pas.
  assert.equal(estUnNomDItem('ile:parts'), false, 'une sorte non déclarée n’est pas un nom');
  assert.equal(estUnNomDItem('etape'), false, 'il faut les deux parts');
  assert.equal(estUnNomDItem('etape:'), false);
  assert.equal(estUnNomDItem(':ep1'), false);
  assert.equal(estUnNomDItem('etape:ep 1'), false, 'pas d’espace dans une clé');
  assert.equal(estUnNomDItem('etape:ep1:bis'), false, 'une seule séparation');
});

test('estUnNomDItem : un nom tient TOUJOURS dans les 80 signes de « sur »', () => {
  // « sur » est plafonné à 80 signes côté serveur (SIGNES_DU_SUJET) : un nom plus long serait
  // refusé au dépôt. La clé, elle, est plafonnée à 64 signes (la forme d'un identifiant du
  // dépôt). Le plus long nom possible est donc « figure: » + 64 = 71 signes : le plafond de
  // « sur » ne peut pas être atteint. C'est l'invariant sur lequel la conception s'appuie
  // quand elle dit qu'un nom « tient dans les 80 signes de sur » (§ 5.2).
  const laPlusLongueSorte = SORTES_D_ITEM.reduce((a, b) => (b.length > a.length ? b : a));
  const leePlusLongNom = `${laPlusLongueSorte}:${'a'.repeat(64)}`;
  assert.equal(estUnNomDItem(leePlusLongNom), true);
  assert.ok(leePlusLongNom.length <= 80, `le plus long nom possible (${leePlusLongNom.length}) doit tenir dans « sur »`);
  // Une clé de 65 signes n'est plus un identifiant du dépôt : ce n'est plus un nom.
  assert.equal(estUnNomDItem(`${laPlusLongueSorte}:${'a'.repeat(65)}`), false, 'une clé de plus de 64 signes n’est pas un identifiant');
});

test('estUnNomDItem : ce qui n’est pas une chaîne n’est pas un nom', () => {
  assert.equal(estUnNomDItem(null), false);
  assert.equal(estUnNomDItem(undefined), false);
  assert.equal(estUnNomDItem(3), false);
  assert.equal(estUnNomDItem(''), false);
  assert.equal(estUnNomDItem({ sorte: 'etape', cle: 'ep1' }), false);
});

test('FORME_D_UN_NOM reconnaît la même chose qu’estUnNomDItem', () => {
  assert.equal(FORME_D_UN_NOM.test('etape:ep1'), true);
  assert.equal(FORME_D_UN_NOM.test('ile:parts'), false);
});

test('sorteEtCle : la sorte et la clé, séparées', () => {
  assert.deepEqual(sorteEtCle('carte:distributivite'), { sorte: 'carte', cle: 'distributivite' });
  assert.deepEqual(sorteEtCle('ecran:ocean-cartes'), { sorte: 'ecran', cle: 'ocean-cartes' });
  assert.equal(sorteEtCle('nimportequoi'), null);
  assert.equal(sorteEtCle(null), null);
});

test('ECRANS : la liste de départ nomme les écrans qui n’ont pas d’adresse', () => {
  // « Ma séance », l'atelier et la chasse n'ont aucune adresse dans le jeu. On leur donne un
  // nom : comme un nom ne mène nulle part, cela n'ajoute aucune navigation.
  assert.equal(ECRANS['ma-seance'], 'Ma séance');
  assert.equal(ECRANS['atelier'], "L'atelier");
  assert.equal(ECRANS['chasse'], "La chasse à l'erreur");
  // Chaque clé déclarée est elle-même un nom d'écran valable.
  for (const cle of Object.keys(ECRANS)) {
    assert.equal(estUnNomDItem(`ecran:${cle}`), true, `ecran:${cle} doit être un nom`);
  }
});

test('libelleDeLItem : l’étape et la figure se distinguent en clair', () => {
  // Commenter la figure, c'est parler de l'image ; commenter l'étape, c'est parler de ce
  // qu'elle demande. Une figure se range par clé d'étape, d'où le même titre, et le bandeau
  // doit dire lequel des deux.
  assert.equal(libelleDeLItem('etape:ep1', TITRES), 'Étape · Le message codé');
  assert.equal(libelleDeLItem('figure:ep1', TITRES), 'Figure · Le message codé');
});

test('libelleDeLItem : la carte, la notion et l’écran', () => {
  assert.equal(libelleDeLItem('carte:distributivite', TITRES), 'Carte de notion · La distributivité');
  assert.equal(libelleDeLItem('notion:distributivite', TITRES), 'Notion · La distributivité');
  assert.equal(libelleDeLItem('ecran:ma-seance', TITRES), 'Écran · Ma séance');
});

test('libelleDeLItem : une clé inconnue rend la clé brute', () => {
  // Une île retirée, une clé d'un commit plus récent : la phrase ne se vide pas, elle montre
  // la clé. Sans cela, un fil de trois semaines deviendrait illisible.
  assert.equal(libelleDeLItem('etape:parts3', SANS_TITRES), 'Étape · parts3');
  assert.equal(libelleDeLItem('figure:parts3', SANS_TITRES), 'Figure · parts3');
  assert.equal(libelleDeLItem('carte:inconnue', SANS_TITRES), 'Carte de notion · inconnue');
  assert.equal(libelleDeLItem('ecran:inconnu', SANS_TITRES), 'Écran · inconnu');
});

test('libelleDeLItem : ce qui n’est pas un nom est rendu tel quel', () => {
  assert.equal(libelleDeLItem('pas-un-nom', SANS_TITRES), 'pas-un-nom');
  assert.equal(libelleDeLItem('', SANS_TITRES), '');
});

test('libelleDeLItem : des titres incomplets ne font pas tomber le bandeau', () => {
  // La page du parent et le jeu n'ont pas forcément la même version des titres.
  assert.equal(libelleDeLItem('etape:ep1', {}), 'Étape · ep1');
  assert.equal(libelleDeLItem('etape:ep1', null), 'Étape · ep1');
});

test('les écrans du jeu que le filet de relecture peut nommer sont déclarés (30/12/2026)', () => {
  // Le filet du § 4.1 : « on peut commenter n'importe où ». Un nom d'écran absent d'ici donne
  // une ligne que le serveur refuse — le commentaire serait perdu en silence.
  for (const nom of ['portes', 'aujourd-hui', 'ocean', 'album', 'chapitres', 'liste', 'arcade']) {
    assert.ok(Object.hasOwn(ECRANS, nom), `l'écran « ${nom} » doit être déclaré`);
    assert.equal(estUnNomDItem(`ecran:${nom}`), true);
    assert.notEqual(libelleDeLItem(`ecran:${nom}`, {}), nom, `« ${nom} » doit avoir un libellé en clair`);
  }
});
