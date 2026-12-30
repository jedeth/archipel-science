// test/compte.test.js — les fonctions pures du script de comptes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { PassThrough } from 'node:stream';
import path from 'node:path';
import { ajouterCompte, changerMotDePasse, changerClasse, demanderSansEcho, cheminComptes } from '../outils/compte.js';
import { modeleAccessible, CLASSES } from '../client/js/classes.js';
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
  // path.join : le séparateur est « / » sous Linux et « \ » sous Windows (16/12/2026, le travail sur le PC).
  assert.ok(cheminComptes({}).endsWith(path.join('data', 'comptes.json')));
  assert.equal(cheminComptes({ DATA: '/tmp/essai' }), path.join('/tmp/essai', 'comptes.json'));
  assert.equal(cheminComptes({ DATA: '' }).endsWith(path.join('data', 'comptes.json')), true, 'une variable vide ne compte pas');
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
  assert.equal(cheminAppareils({ DATA: '/tmp/x' }), path.join('/tmp/x', 'appareils.json'));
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

// La séance commune (20/12/2026) : Lélio est en CE2, et l'appli commençait au CM1.
test('changerClasse : les classes du primaire, du CP au CM2, dans l’ordre de l’école', () => {
  const comptes = [{ identifiant: 'lelio', role: 'eleve', hachage: 'x' }];
  for (const classe of ['CP', 'CE1', 'CE2', 'CM1', 'CM2']) assert.equal(changerClasse(comptes, 'lelio', classe)[0].classe, classe);
  assert.deepEqual(CLASSES.slice(0, 6), ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e']);
  assert.throws(() => changerClasse(comptes, 'lelio', 'ce2'), /Classe inconnue/);
  // Une classe du primaire ne voit pas la chute libre (2nde).
  assert.equal(modeleAccessible(CHUTE_LIBRE, 'CE2'), false);
});

test('modeleAccessible : la chute libre est de 2nde ; sans classe, tout est visible', () => {
  assert.equal(modeleAccessible(CHUTE_LIBRE, '4e'), false);
  assert.equal(modeleAccessible(CHUTE_LIBRE, '2nde'), true);
  assert.equal(modeleAccessible(CHUTE_LIBRE, 'Tle'), true);
  assert.equal(modeleAccessible(CHUTE_LIBRE, null), true);
  assert.equal(modeleAccessible({}, '4e'), true);
});

// ── La remise à neuf d'un compte (04/12/2026) ───────────────────────────────
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { remettreANeuf, cheminProgression, cheminJournal, cheminAvantRemise, APPAREIL_DE_L_OUTIL } from '../outils/compte.js';
import { creerProgression } from '../client/js/adaptatif.js';
import { pourLeParent, raisonDuRefus, OCTETS_PAR_JOURNAL } from '../outils/journal-du-jeu.js';
import { depuisLeDernierEffacement, PARCOURS_EFFACE } from '../../commun/journal.js';

const COMPTES_ESSAI = [{ identifiant: 'essai', role: 'eleve', hachage: 'x' }, { identifiant: 'papa', role: 'parent', hachage: 'y' }];
const MIDI = Date.parse('2026-12-04T12:00:00.000Z');
/** Une ligne de journal comme le serveur les range. */
const ligne = (id, fait, sur, quand) => `${JSON.stringify({ id, quand, qui: 'essai', appareil: 'tablette', fait, sur, recu: quand })}\n`;

test('remettreANeuf : une progression de premier lancement, datée ; refuse un parent et un inconnu', () => {
  const ancienne = JSON.stringify({ ...creerProgression(), serie: 12, nomApp: 'Zéphyr', modifieLe: '2026-12-03T10:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z' } });
  const r = remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: ancienne, journal: '', maintenant: MIDI, tirer: () => 'id-1' });
  assert.equal(r.date, '2026-12-04T12:00:00.000Z');
  assert.deepEqual(r.progression, { ...creerProgression(), modifieLe: r.date, neuveDepuis: r.date }, 'tout repart de zéro, étapes dorées comprises');
  // Jamais de fichier : la progression est écrite quand même, pour porter la date de la remise à neuf.
  assert.deepEqual(remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: null, journal: '', maintenant: MIDI }).progression.neuveDepuis, r.date);
  // Un fichier illisible ne bloque pas : c'est justement ce qu'on remplace.
  assert.equal(remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: '{pas du json', journal: '', maintenant: MIDI }).date, r.date);
  assert.throws(() => remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'papa', maintenant: MIDI }), /élève/);
  assert.throws(() => remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'fantome', maintenant: MIDI }), /inconnu/);
  assert.throws(() => remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: '../comptes', maintenant: MIDI }), /inconnu/);
});

test('remettreANeuf : la date est strictement après l’ancienne, même si l’horloge du serveur retarde', () => {
  // L'appareil de l'enfant avance d'une heure : son dernier enregistrement est « dans le futur ».
  const ancienne = JSON.stringify({ ...creerProgression(), modifieLe: '2026-12-04T13:00:00.000Z' });
  const r = remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: ancienne, journal: '', maintenant: MIDI });
  assert.equal(r.date, '2026-12-04T13:00:00.001Z');
  assert.equal(r.progression.modifieLe, r.date);
  assert.equal(r.progression.neuveDepuis, r.date);
  // Une date illisible dans l'ancien fichier : on prend l'heure du serveur.
  const bizarre = JSON.stringify({ ...creerProgression(), modifieLe: 'hier' });
  assert.equal(remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: bizarre, journal: '', maintenant: MIDI }).date, '2026-12-04T12:00:00.000Z');
});

test('remettreANeuf : le journal du jeu n’est pas coupé, il reçoit un « parcours effacé »', () => {
  const journal = ligne('a1', 'etape-traversee', 'parts1', '2026-12-04T10:00:00.000Z') + ligne('a2', 'carte-gagnee', 'H', '2026-12-04T10:05:00.000Z');
  const r = remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', progression: null, journal, maintenant: MIDI, tirer: () => 'id-de-l-effacement' });
  assert.ok(r.ajoutAuJournal.endsWith('\n'));
  assert.equal(r.ajoutAuJournal.trim().split('\n').length, 1, 'une seule ligne ajoutée');
  const fait = JSON.parse(r.ajoutAuJournal);
  assert.deepEqual(fait, { id: 'id-de-l-effacement', quand: r.date, qui: 'essai', appareil: APPAREIL_DE_L_OUTIL, fait: PARCOURS_EFFACE, sur: null, recu: r.date });
  // C'est un fait que le serveur aurait accepté d'un appareil : les lecteurs le liront.
  const { recu, ...sansRecu } = fait;
  assert.equal(raisonDuRefus(sansRecu, 'essai'), null);
  // Après lui, plus rien ne compte : la carte du jeu redevient grise, la page du parent repart de zéro.
  const lu = pourLeParent(journal + r.ajoutAuJournal);
  assert.equal(lu.faits.length, 3, 'les anciens faits restent dans le fichier');
  assert.equal(lu.illisibles, 0);
  assert.deepEqual(depuisLeDernierEffacement(lu.faits), []);
  // Un journal vide en reçoit un aussi : un appareil peut avoir des faits pas encore déposés.
  assert.equal(JSON.parse(remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', journal: '', maintenant: MIDI }).ajoutAuJournal).fait, PARCOURS_EFFACE);
  // Un fichier coupé net (pas de retour à la ligne final) est refermé d'abord.
  const coupe = remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', journal: journal + '{"id":"a3","qua', maintenant: MIDI });
  assert.ok(coupe.ajoutAuJournal.startsWith('\n'));
  assert.equal(pourLeParent(journal + '{"id":"a3","qua' + coupe.ajoutAuJournal).faits.length, 3);
  // Sans « tirer », l'identifiant est tiré au hasard, et il a la forme d'un identifiant de fait.
  const auHasard = JSON.parse(remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', journal, maintenant: MIDI }).ajoutAuJournal);
  assert.match(auHasard.id, /^[A-Za-z0-9_-]{8,64}$/);
});

test('remettreANeuf : un journal plein arrête tout, plutôt que de remettre à neuf à moitié', () => {
  const plein = 'x'.repeat(OCTETS_PAR_JOURNAL) + '\n';
  assert.throws(() => remettreANeuf({ comptes: COMPTES_ESSAI, identifiant: 'essai', journal: plein, maintenant: MIDI }), /plein/);
});

test('les chemins de la remise à neuf suivent DATA, comme celui des comptes (le piège du 13/10)', () => {
  assert.equal(cheminProgression('essai', { DATA: '/tmp/x' }), path.join('/tmp/x', 'progression', 'essai.json'));
  assert.equal(cheminJournal('essai', { DATA: '/tmp/x' }), path.join('/tmp/x', 'journal', 'essai.jsonl'));
  assert.equal(cheminAvantRemise('essai', '2026-12-04T12:00:00.000Z', { DATA: '/tmp/x' }), path.join('/tmp/x', 'avant-remise-a-neuf', 'essai-2026-12-04T12-00-00-000Z.json'));
  assert.ok(cheminProgression('essai', {}).endsWith(path.join('data', 'progression', 'essai.json')));
  assert.ok(cheminJournal('essai', {}).endsWith(path.join('data', 'journal', 'essai.jsonl')));
});

test('la commande remettre-a-neuf, de bout en bout, dans un dossier jetable', () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'remise-a-neuf-'));
  const outil = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outils', 'compte.js');
  const lancer = (identifiant, saisie) => spawnSync(process.execPath, [outil, 'remettre-a-neuf', identifiant], { env: { ...process.env, DATA: dossier }, input: saisie, encoding: 'utf8' });
  try {
    fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify(COMPTES_ESSAI));
    fs.mkdirSync(path.join(dossier, 'progression'));
    fs.mkdirSync(path.join(dossier, 'journal'));
    const ancienne = JSON.stringify({ ...creerProgression(), serie: 12, modifieLe: '2026-12-03T10:00:00.000Z', validees: { DIST: '2026-11-20T10:00:00.000Z' } });
    const journal = ligne('a1', 'etape-traversee', 'parts1', '2026-12-04T10:00:00.000Z');
    fs.writeFileSync(path.join(dossier, 'progression', 'essai.json'), ancienne);
    fs.writeFileSync(path.join(dossier, 'journal', 'essai.jsonl'), journal);
    // Une confirmation qui ne redit pas l'identifiant : rien n'est touché.
    const refus = lancer('essai', 'oui\n');
    assert.equal(refus.status, 1);
    assert.match(refus.stderr, /Rien n’a été touché/);
    assert.equal(fs.readFileSync(path.join(dossier, 'progression', 'essai.json'), 'utf8'), ancienne);
    assert.equal(fs.readFileSync(path.join(dossier, 'journal', 'essai.jsonl'), 'utf8'), journal);
    // Un parent, un inconnu : refusés avant même la question.
    assert.equal(lancer('papa', 'papa\n').status, 1);
    assert.equal(lancer('fantome', 'fantome\n').status, 1);
    assert.equal(fs.existsSync(path.join(dossier, 'avant-remise-a-neuf')), false);
    // La bonne confirmation.
    const fait = lancer('essai', 'essai\n');
    assert.equal(fait.status, 0, fait.stderr);
    const neuve = JSON.parse(fs.readFileSync(path.join(dossier, 'progression', 'essai.json'), 'utf8'));
    assert.deepEqual(neuve, { ...creerProgression(), modifieLe: neuve.neuveDepuis, neuveDepuis: neuve.neuveDepuis });
    assert.ok(neuve.neuveDepuis > '2026-12-03T10:00:00.000Z');
    const lu = pourLeParent(fs.readFileSync(path.join(dossier, 'journal', 'essai.jsonl'), 'utf8'));
    assert.equal(lu.faits.length, 2);
    assert.equal(lu.faits[1].fait, PARCOURS_EFFACE);
    assert.equal(lu.faits[1].quand, neuve.neuveDepuis);
    // L'ancienne progression est gardée à côté : une erreur de nom se rattrape.
    const gardes = fs.readdirSync(path.join(dossier, 'avant-remise-a-neuf'));
    assert.equal(gardes.length, 1);
    assert.equal(fs.readFileSync(path.join(dossier, 'avant-remise-a-neuf', gardes[0]), 'utf8'), ancienne);
    // Les comptes n'ont pas bougé : ni mot de passe, ni appareils de confiance.
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8')), COMPTES_ESSAI);
    assert.equal(fs.existsSync(path.join(dossier, 'appareils.json')), false);
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
});

test('la commande relecteur, de bout en bout, et « lister » qui le dit (30/12/2026)', () => {
  // Le droit de relecture se pose à la main, compte par compte, comme la famille : rien ne le
  // déduit du rôle. « lister » doit le dire, sinon on ne sait plus qui l'a.
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'relecteur-'));
  const outil = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outils', 'compte.js');
  const lancer = (...mots) => spawnSync(process.execPath, [outil, ...mots], { env: { ...process.env, DATA: dossier }, encoding: 'utf8' });
  const comptes = () => JSON.parse(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8'));
  try {
    fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
      { identifiant: 'essai', role: 'eleve' },
      { identifiant: 'papa', role: 'parent' },
    ]));
    // Un élève peut porter le droit : la relecture se fait en jouant.
    const pose = lancer('relecteur', 'essai', 'oui');
    assert.equal(pose.status, 0, pose.stderr);
    assert.equal(comptes().find((c) => c.identifiant === 'essai').relecteur, true);
    // Un parent aussi : c'est lui qui lit la liste des fils ouverts dans sa page.
    assert.equal(lancer('relecteur', 'papa', 'oui').status, 0);
    assert.equal(comptes().find((c) => c.identifiant === 'papa').relecteur, true);
    // « lister » le dit, à côté de la famille et du super admin.
    const liste = lancer('lister');
    assert.equal(liste.status, 0, liste.stderr);
    assert.match(liste.stdout, /essai.*relecteur/);
    assert.match(liste.stdout, /papa.*relecteur/);
    // Retirer enlève la clé, il ne pose pas « false ».
    assert.equal(lancer('relecteur', 'essai', 'non').status, 0);
    assert.equal('relecteur' in comptes().find((c) => c.identifiant === 'essai'), false);
    assert.doesNotMatch(lancer('lister').stdout.split('\n').find((l) => l.startsWith('essai')), /relecteur/);
    // Un dernier mot qui n'est ni oui ni non, et un compte inconnu : refusés, rien n'est écrit.
    const avant = fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8');
    assert.equal(lancer('relecteur', 'papa', 'peut-etre').status, 1);
    assert.equal(lancer('relecteur', 'fantome', 'oui').status, 1);
    assert.equal(fs.readFileSync(path.join(dossier, 'comptes.json'), 'utf8'), avant);
    // La ligne d'usage nomme la commande : sinon personne ne la retrouve dans six mois.
    assert.match(lancer().stdout, /relecteur <identifiant> <oui\|non>/);
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
});
