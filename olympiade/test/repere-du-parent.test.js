// test/repere-du-parent.test.js — le repère de Jérôme (30/12/2026, visite guidée T4).
//
// LE REPÈRE DIT OÙ IL EN EST DE SES PROPRES NOUVEAUTÉS : jusqu'à quelle version du jeu il a
// regardé la planche, et quelles nouveautés il a marquées vues. Il vit dans
// data/parents/<identifiant>.json, et **une seule route l'avance** : celle du bouton « vu ».
//
// POURQUOI UNE SEULE ROUTE. C'est la règle du 25/12/2026, « le serveur est maître des réglages du
// parent » : avant elle, une copie plus ancienne de la page effaçait la lecture à voix haute et le
// chapitre du moment. Un repère que le dépôt d'une progression ferait avancer ferait disparaître
// l'avis sans que personne n'ait rien vu — et personne ne repasserait derrière.
//
// DEUX CHAMPS, ET DE DEUX NATURES DIFFÉRENTES, c'est voulu (décision 9) :
//   · vuJusquAuCommit : la version du jeu où il a regardé la planche. Elle sert au COMPTAGE de ce
//     qui est apparu depuis (les îles, les notions, les cartes) ;
//   · nouveautesVues  : des CLÉS, jamais des dates. Une branche poussée le 27 et fusionnée le 2
//     janvier, alors qu'une mise en ligne a eu lieu le 28, naîtrait « déjà vue » si l'on comparait
//     des dates, et ne s'afficherait jamais.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  repereParDefaut, aLaFormeDUnRepere, marquerVues, avancerLaVersion, repereLisible,
} from '../outils/repere-du-parent.js';

test('sans repère, on en pose un à la version servie, et il ne montre rien', () => {
  // DÉCISION 13 : la première ouverture ne doit pas annoncer 835 notions et toutes les îles.
  const neuf = repereParDefaut('e4e121a');
  assert.deepEqual(neuf, { vuJusquAuCommit: 'e4e121a', nouveautesVues: [] });
  assert.equal(aLaFormeDUnRepere(neuf), true);
});

test('sans version servie non plus (le jeu n’est pas assemblé), le repère reste posable', () => {
  // Le serveur tourne sans dossier de jeu dans les essais, et lireLaVersionDuJeu rend alors null.
  assert.deepEqual(repereParDefaut(null), { vuJusquAuCommit: null, nouveautesVues: [] });
  assert.equal(aLaFormeDUnRepere(repereParDefaut(null)), true);
});

test('marquer des nouveautés vues les AJOUTE, sans jamais en retirer ni en répéter', () => {
  const repere = { vuJusquAuCommit: 'aaaaaaa', nouveautesVues: ['commenter-en-jouant'] };
  const apres = marquerVues(repere, ['visite-guidee', 'commenter-en-jouant']);
  assert.deepEqual(apres.nouveautesVues, ['commenter-en-jouant', 'visite-guidee']);
  assert.equal(apres.vuJusquAuCommit, 'aaaaaaa', 'marquer « vu » ne touche PAS à la version');
  assert.notEqual(apres, repere, 'le repère reçu n’est pas modifié');
  assert.deepEqual(repere.nouveautesVues, ['commenter-en-jouant']);
});

test('marquer n’avale que des clés : le reste est ignoré', () => {
  // La route recevra ce que le navigateur envoie. Rien d'autre que des chaînes n'entre.
  const repere = repereParDefaut('aaaaaaa');
  assert.deepEqual(marquerVues(repere, ['bonne', 12, null, { eleve: 'come' }, '']).nouveautesVues, ['bonne']);
  assert.deepEqual(marquerVues(repere, 'pas une liste').nouveautesVues, []);
  assert.deepEqual(marquerVues(repere, null).nouveautesVues, []);
});

test('la version n’avance que par avancerLaVersion, et seulement vers une vraie version', () => {
  const repere = { vuJusquAuCommit: 'aaaaaaa', nouveautesVues: ['a'] };
  assert.equal(avancerLaVersion(repere, 'bbbbbbb').vuJusquAuCommit, 'bbbbbbb');
  assert.deepEqual(avancerLaVersion(repere, 'bbbbbbb').nouveautesVues, ['a'], 'les clés vues restent');
  // Pas de version servie : on ne RECULE pas le repère à null, on le laisse où il est.
  assert.equal(avancerLaVersion(repere, null).vuJusquAuCommit, 'aaaaaaa');
  assert.equal(avancerLaVersion(repere, '').vuJusquAuCommit, 'aaaaaaa');
  assert.equal(avancerLaVersion(repere, 12).vuJusquAuCommit, 'aaaaaaa');
});

test('un fichier abîmé vaut une absence de repère : on repart de la version servie', () => {
  // Jamais d'erreur 500 pour un repère : il ne vaut pas la peine de casser la page du parent.
  for (const abime of ['', 'pas du json', '[]', '"une chaîne"', '{"vuJusquAuCommit":12}',
                       '{"nouveautesVues":"a"}', '{"vuJusquAuCommit":"a","nouveautesVues":[1]}',
                       '{"vuJusquAuCommit":"a","nouveautesVues":[],"enPlus":true}']) {
    assert.deepEqual(repereLisible(abime, 'e4e121a'), repereParDefaut('e4e121a'), abime);
  }
});

test('un fichier sain se relit tel quel', () => {
  const bon = { vuJusquAuCommit: 'aaaaaaa', nouveautesVues: ['commenter-en-jouant'] };
  assert.deepEqual(repereLisible(JSON.stringify(bon), 'e4e121a'), bon);
});
