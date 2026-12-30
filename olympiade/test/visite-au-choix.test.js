// test/visite-au-choix.test.js — la porte « une visite au choix » (30/12/2026, visite guidée T3).
//
// DÉCISION 12 DE LA CONCEPTION, et c'est elle que ce fichier garde : la porte s'ouvre pour la
// famille `demo`, PAS pour un rôle. Le compte `test` est un élève, du même rôle que Côme, Saul et
// Lélio : une garde posée sur le rôle montrerait la porte aux enfants, ce qu'un non-but interdit
// (« aucune visite n'est proposée aux enfants »). Et elle ne se lit pas sur un nom de compte écrit
// en dur — aucune garde de ce dépôt ne l'est : elle se lit DANS LES DONNÉES, la clé `famille`.
//
// Le serveur décide, le jeu obéit : /api/compte porte « visiteAuChoix: true », et le champ est
// ABSENT quand la porte est fermée — jamais « false ». Même règle que le droit `relecteur`
// (30/12) : une page ancienne ne doit rien pouvoir déduire d'un champ absent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAMILLE_DE_DEMONSTRATION, laVisiteAuChoixEstOuverte } from '../outils/visite.js';

test('la porte s’ouvre pour la famille de démonstration', () => {
  assert.equal(laVisiteAuChoixEstOuverte({ identifiant: 'test', role: 'eleve', famille: FAMILLE_DE_DEMONSTRATION }), true);
  assert.equal(laVisiteAuChoixEstOuverte({ identifiant: 'demo', role: 'parent', famille: FAMILLE_DE_DEMONSTRATION }), true);
});

test('elle reste fermée pour les enfants, quel que soit leur rôle', () => {
  // L'essai qui dit pourquoi la règle n'est pas posée sur le rôle : ces trois-là sont des élèves,
  // exactement comme `test`.
  for (const enfant of [
    { identifiant: 'come', role: 'eleve', famille: 'molina' },
    { identifiant: 'saul', role: 'eleve', famille: 'molina' },
    { identifiant: 'garance', role: 'eleve', famille: 'rodolphe' },
  ]) {
    assert.equal(laVisiteAuChoixEstOuverte(enfant), false, enfant.identifiant);
  }
});

test('elle reste fermée pour un parent d’une autre famille, et pour le super admin', () => {
  assert.equal(laVisiteAuChoixEstOuverte({ identifiant: 'rodolphe', role: 'parent', famille: 'rodolphe' }), false);
  // Jérôme a les pleins pouvoirs sur les comptes, mais la porte n'est pas un pouvoir : elle est
  // une place. Il se connecte en `demo` pour montrer.
  assert.equal(laVisiteAuChoixEstOuverte({ identifiant: 'jerome', role: 'parent', famille: 'molina', superAdmin: true }), false);
});

test('un compte sans famille, ou pas un compte du tout, ne l’ouvre pas', () => {
  for (const rien of [{ identifiant: 'test', role: 'eleve' }, {}, null, undefined, 'demo', 12]) {
    assert.equal(laVisiteAuChoixEstOuverte(rien), false, JSON.stringify(rien));
  }
});
