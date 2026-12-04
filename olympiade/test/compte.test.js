// test/compte.test.js — les fonctions pures du script de comptes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { PassThrough } from 'node:stream';
import path from 'node:path';
import { ajouterCompte, changerMotDePasse, changerClasse, demanderSansEcho, cheminComptes } from '../outils/compte.js';
import { modeleAccessible } from '../client/js/classes.js';
import { CHUTE_LIBRE } from '../client/donnees/chute_libre.js';

test('ajouterCompte hache le mot de passe et refuse les doublons et les identifiants invalides', () => {
  const comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  assert.equal(comptes.length, 1);
  assert.equal(comptes[0].identifiant, 'eleve');
  assert.equal(comptes[0].role, 'eleve');
  assert.ok(bcrypt.compareSync('secret123', comptes[0].hachage));
  assert.throws(() => ajouterCompte(comptes, 'eleve', 'parent', 'x'), /existe/);
  assert.throws(() => ajouterCompte(comptes, 'Élève!', 'eleve', 'secret123'), /identifiant/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'admin', 'secret123'), /rôle/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'parent', 'court'), /8/);
});

test('changerMotDePasse', () => {
  let comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  comptes = changerMotDePasse(comptes, 'eleve', 'nouveau123');
  assert.ok(bcrypt.compareSync('nouveau123', comptes[0].hachage));
  assert.throws(() => changerMotDePasse(comptes, 'inconnu', 'nouveau123'), /inconnu/);
});

test('demanderSansEcho lit deux lignes arrivées par un tube en un seul paquet', async () => {
  // Quand on fait « printf "abc\nabc\n" | node outils/compte.js creer … »,
  // les deux lignes arrivent d'un seul bloc : chaque appel doit en prendre une.
  const entree = new PassThrough();
  const sortie = new PassThrough();
  entree.end('abc\nabc\n');
  const premiere = await demanderSansEcho('Mot de passe : ', entree, sortie);
  const seconde = await demanderSansEcho('Encore : ', entree, sortie);
  assert.equal(premiere, 'abc');
  assert.equal(seconde, 'abc');
});

test('cheminComptes : data/ du dépôt par défaut, le dossier de DATA sinon (pour ne pas toucher les vrais comptes)', () => {
  assert.ok(cheminComptes({}).endsWith('/data/comptes.json'));
  assert.equal(cheminComptes({ DATA: '/tmp/essai' }), '/tmp/essai/comptes.json');
  assert.equal(cheminComptes({ DATA: '' }).endsWith('/data/comptes.json'), true, 'une variable vide ne compte pas');
});

// ── Tranche sécurité ────────────────────────────────────────────────────────
import { activerTotp, revoquerAppareils, genererCodeEleve, cheminAppareils } from '../outils/compte.js';
import { totp, hacherCode } from '../outils/securite.js';

test('activerTotp : un secret base32, huit codes de secours hachés, réservé au parent ; réactiver remplace tout', () => {
  let comptes = ajouterCompte(ajouterCompte([], 'papa', 'parent', 'papa1234'), 'enfant', 'eleve', 'enfant12');
  const { comptes: nouveaux, secret, codesSecours } = activerTotp(comptes, 'papa', 1762300000000);
  assert.match(secret, /^[A-Z2-7]{32}$/);
  assert.equal(codesSecours.length, 8);
  const papa = nouveaux.find((c) => c.identifiant === 'papa');
  assert.equal(papa.totp.secret, secret);
  assert.equal(papa.totp.dernierPas, 0);
  assert.equal(papa.totp.creeLe, '2025-11-04T23:46:40.000Z');
  assert.equal(papa.codesSecours.length, 8);
  assert.ok(papa.codesSecours.every((h, i) => bcrypt.compareSync(codesSecours[i], h)), 'hachés, pas en clair');
  assert.ok(!JSON.stringify(nouveaux).includes(codesSecours[0]));
  assert.match(totp(secret), /^\d{6}$/, 'le secret sert au TOTP');
  assert.equal(nouveaux.find((c) => c.identifiant === 'enfant').totp, undefined);
  assert.equal(comptes.find((c) => c.identifiant === 'papa').totp, undefined, 'la liste d’origine n’a pas bougé');
  const encore = activerTotp(nouveaux, 'papa');
  assert.notEqual(encore.secret, secret, 'un téléphone perdu : tout change');
  assert.throws(() => activerTotp(comptes, 'enfant'), /parent/);
  assert.throws(() => activerTotp(comptes, 'inconnu'), /inconnu/);
});

test('revoquerAppareils : par id (ou son début), ou tous ceux d’un compte ; refuse l’ambigu et le vide', () => {
  const fichier = { appareils: [
    { id: 'aaaa1111', compte: 'come', nom: 'A' }, { id: 'aaaa2222', compte: 'come', nom: 'B' }, { id: 'bbbb3333', compte: 'saul', nom: 'C' },
  ], codes: [{ compte: 'come' }] };
  const un = revoquerAppareils(fichier, { id: 'aaaa1' });
  assert.equal(un.retires, 1);
  assert.deepEqual(un.fichier.appareils.map((a) => a.id), ['aaaa2222', 'bbbb3333']);
  assert.deepEqual(un.fichier.codes, fichier.codes, 'les codes restent');
  const tous = revoquerAppareils(fichier, { compte: 'come' });
  assert.equal(tous.retires, 2);
  assert.deepEqual(tous.fichier.appareils.map((a) => a.id), ['bbbb3333']);
  assert.throws(() => revoquerAppareils(fichier, { id: 'aaaa' }), /2 appareils/);
  assert.throws(() => revoquerAppareils(fichier, { id: 'zzzz' }), /Aucun/);
  assert.throws(() => revoquerAppareils(fichier, { compte: 'lelio' }), /Aucun/);
  assert.equal(fichier.appareils.length, 3, 'le fichier d’origine n’a pas bougé');
});

test('genererCodeEleve : six chiffres, dix minutes, haché avec le secret, remplace le code vivant', () => {
  const fichier = { appareils: [], codes: [{ compte: 'come', hachage: 'vieux', expireLe: 'x', essais: 3 }, { compte: 'saul', hachage: 'autre', expireLe: 'y', essais: 0 }] };
  const { fichier: nouveau, code, expireLe } = genererCodeEleve(fichier, 'come', 'secret', 1762300000000);
  assert.match(code, /^\d{6}$/);
  assert.equal(expireLe, '2025-11-04T23:56:40.000Z');
  assert.equal(nouveau.codes.length, 2);
  const entree = nouveau.codes.find((c) => c.compte === 'come');
  assert.deepEqual(entree, { compte: 'come', hachage: hacherCode(code, 'secret'), expireLe, essais: 0 });
  assert.ok(nouveau.codes.some((c) => c.compte === 'saul' && c.hachage === 'autre'), 'l’autre code reste');
  assert.equal(fichier.codes[0].hachage, 'vieux', 'le fichier d’origine n’a pas bougé');
});

test('cheminAppareils suit cheminComptes, DATA compris', () => {
  assert.equal(cheminAppareils({ DATA: '/tmp/x' }), '/tmp/x/appareils.json');
  assert.ok(cheminAppareils({}).endsWith(path.join('data', 'appareils.json')));
});

test('changerClasse : un élève reçoit une classe connue, la perd avec « aucune » ; jamais un parent', () => {
  let comptes = [{ identifiant: 'saul', role: 'eleve', hachage: 'x' }, { identifiant: 'papa', role: 'parent', hachage: 'y' }];
  comptes = changerClasse(comptes, 'saul', '4e');
  assert.equal(comptes[0].classe, '4e');
  assert.throws(() => changerClasse(comptes, 'saul', '4eme'), /Classe inconnue/);
  assert.throws(() => changerClasse(comptes, 'papa', '4e'), /Seul un élève/);
  assert.throws(() => changerClasse(comptes, 'fantome', '4e'), /inconnu/);
  assert.equal('classe' in changerClasse(comptes, 'saul', 'aucune')[0], false);
});

test('modeleAccessible : la chute libre est de 2nde ; sans classe, tout est visible', () => {
  assert.equal(modeleAccessible(CHUTE_LIBRE, '4e'), false);
  assert.equal(modeleAccessible(CHUTE_LIBRE, '2nde'), true);
  assert.equal(modeleAccessible(CHUTE_LIBRE, 'Tle'), true);
  assert.equal(modeleAccessible(CHUTE_LIBRE, null), true);
  assert.equal(modeleAccessible({}, '4e'), true);
});
