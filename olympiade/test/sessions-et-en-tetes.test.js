// test/sessions-et-en-tetes.test.js — la tranche « sessions et en-têtes » (08/12/2026).
//
// Chaque essai reproduit un constat de l'audit des routes (docs/audit-routes.md) : A1 à A3,
// la session que le serveur ne vérifiait pas ; B1, la limite d'essais ; B2, les en-têtes ;
// C1 à C5, le ménage. Chaque essai monte SON serveur, avec son dossier de données et son
// horloge : on y supprime des comptes et on y bloque des adresses sans gêner les autres.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import Keygrip from 'keygrip';
import { creerApplication } from '../serveur.js';
import { genererSecret, totp } from '../outils/securite.js';

const MINUTE = 60 * 1000;
const SECRET = 'essai';
/** Un secret TOTP pour le parent « mama », qui a activé son code d'application. */
const SECRET_TOTP = genererSecret();

/** Extrait les cookies d'une réponse ; réunis avec les précédents, le dernier d'un nom gagne. */
function reunir(avant, reponse) {
  const parNom = new Map();
  for (const morceau of [...avant.split('; '), ...reponse.headers.getSetCookie().map((c) => c.split(';')[0])]) {
    if (morceau) parNom.set(morceau.split('=')[0], morceau);
  }
  return [...parNom.values()].join('; ');
}

/**
 * Monte un serveur d'essai : trois élèves, un parent sans TOTP (« papa »), un parent avec
 * (« mama »), un faux jeu. Reçoit : les réglages à passer à creerApplication (limiteEssais).
 * Renvoie : de quoi l'interroger, avancer son horloge et réécrire ses comptes.
 */
async function monterServeur(reglages = {}) {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'sessions-'));
  const dossierJeu = fs.mkdtempSync(path.join(os.tmpdir(), 'jeu-'));
  fs.mkdirSync(path.join(dossierJeu, 'assets'));
  fs.writeFileSync(path.join(dossierJeu, 'index.html'), '<!doctype html><title>Jeu</title>');
  fs.writeFileSync(path.join(dossierJeu, 'assets', 'jeu.js'), 'console.log("jeu");');
  const cheminComptes = path.join(dossier, 'comptes.json');
  const h = (mdp) => bcrypt.hashSync(mdp, 4);
  fs.writeFileSync(cheminComptes, JSON.stringify([
    { identifiant: 'come', role: 'eleve', hachage: h('come-mdp') },
    { identifiant: 'saul', role: 'eleve', hachage: h('saul-mdp') },
    { identifiant: 'lelio', role: 'eleve', hachage: h('lelio-mdp') },
    { identifiant: 'papa', role: 'parent', hachage: h('papa-mdp') },
    { identifiant: 'mama', role: 'parent', hachage: h('mama-mdp'), totp: { secret: SECRET_TOTP } },
  ], null, 2));
  // Une heure ronde : la minute d'activité de la session tombe pile, les écarts sont nets.
  let maintenant = Date.parse('2026-12-08T10:00:00Z');
  const app = creerApplication({ dossierData: dossier, secret: SECRET, delaiEchecMs: 0, horloge: () => maintenant, dossierJeu, ...reglages });
  const serveur = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const base = `http://127.0.0.1:${serveur.address().port}`;

  /** Une requête ; `cookies` est la chaîne à envoyer. Rien n'est suivi : on lit les redirections. */
  const demander = (chemin, { cookies = '', methode = 'GET', corps, entetes = {} } = {}) => fetch(base + chemin, {
    method: methode,
    redirect: 'manual',
    headers: { cookie: cookies, ...(corps !== undefined ? { 'Content-Type': 'application/json' } : {}), ...entetes },
    body: corps === undefined ? undefined : (typeof corps === 'string' ? corps : JSON.stringify(corps)),
  });
  /** Le mot de passe ; rend la réponse et les cookies réunis. */
  const motDePasse = async (identifiant, mdp, cookies = '', entetes = {}) => {
    const r = await demander('/api/connexion', { methode: 'POST', corps: { identifiant, motDePasse: mdp }, cookies, entetes });
    return { r, cookies: reunir(cookies, r) };
  };
  /** Le second facteur, avec les cookies de la pré-session. */
  const secondFacteur = async (code, cookies, entetes = {}) => {
    const r = await demander('/api/connexion/second-facteur', { methode: 'POST', corps: { code }, cookies, entetes });
    return { r, cookies: reunir(cookies, r) };
  };
  /** Un code d'appareil pour un élève, demandé par « papa » (qui entre sans TOTP). */
  const codePour = async (eleve) => {
    const { cookies } = await motDePasse('papa', 'papa-mdp');
    return (await (await demander(`/api/parent/codes/${eleve}`, { methode: 'POST', cookies })).json()).code;
  };
  /** Une connexion complète : mot de passe, puis le code d'appareil ou le TOTP si on les demande. */
  const connexion = async (identifiant, mdp) => {
    const premiere = await motDePasse(identifiant, mdp);
    const reponse = await premiere.r.clone().json();
    if (reponse.secondFacteur === 'code') return secondFacteur(await codePour(identifiant), premiere.cookies);
    if (reponse.secondFacteur === 'totp') return secondFacteur(totp(SECRET_TOTP, maintenant), premiere.cookies);
    return premiere;
  };
  return {
    base, dossier, demander, motDePasse, secondFacteur, codePour, connexion,
    avancer: (ms) => { maintenant += ms; },
    maintenant: () => maintenant,
    /** Réécrit comptes.json, comme le ferait outils/compte.js à côté du serveur. */
    changerComptes: (changer) => fs.writeFileSync(cheminComptes, JSON.stringify(changer(JSON.parse(fs.readFileSync(cheminComptes, 'utf8'))), null, 2)),
    fermer: () => {
      serveur.close();
      fs.rmSync(dossier, { recursive: true, force: true });
      fs.rmSync(dossierJeu, { recursive: true, force: true });
    },
  };
}

/** Fabrique le cookie d'une session, signé comme cookie-session le signe. Pour imiter une session d'avant la tranche. */
function sessionForgee(contenu, secret = SECRET) {
  const valeur = Buffer.from(JSON.stringify(contenu)).toString('base64');
  return `session=${valeur}; session.sig=${new Keygrip([secret]).sign(`session=${valeur}`)}`;
}

// ── A1 : l'âge ────────────────────────────────────────────────────────────────

test('A1 : une session meurt une heure après sa dernière activité, côté serveur aussi', async () => {
  const s = await monterServeur();
  try {
    const { cookies: copie } = await s.connexion('come', 'come-mdp'); // le cookie tel qu'il est à l'entrée
    // 59 minutes plus tard, la copie vaut encore : l'heure n'est pas passée.
    s.avancer(59 * MINUTE);
    const r59 = await s.demander('/api/compte', { cookies: copie });
    assert.equal(r59.status, 200);
    const prolonge = reunir(copie, r59); // le navigateur, lui, reçoit le cookie prolongé
    // 62 minutes après l'entrée : la copie, jamais prolongée, est morte ; le navigateur, prolongé, vit.
    s.avancer(3 * MINUTE);
    assert.equal((await s.demander('/api/compte', { cookies: copie })).status, 401);
    const page = await s.demander('/exercices', { cookies: copie });
    assert.equal(page.status, 302);
    assert.equal(page.headers.get('location'), '/connexion');
    assert.equal((await s.demander('/api/compte', { cookies: prolonge })).status, 200);
    // Trente jours après : toujours morte (avant la tranche, elle valait encore).
    s.avancer(30 * 24 * 60 * MINUTE);
    assert.equal((await s.demander('/api/compte', { cookies: copie })).status, 401);
  } finally {
    s.fermer();
  }
});

test('A1 : la minute de marge, à sa limite (relecture)', async () => {
  const s = await monterServeur();
  try {
    const { cookies: copie } = await s.connexion('come', 'come-mdp'); // à 10 h 00 pile : la minute d'activité tombe juste
    s.avancer(61 * MINUTE);
    assert.equal((await s.demander('/api/compte', { cookies: copie })).status, 200, 'une heure et une minute : encore bonne');
    s.avancer(1);
    assert.equal((await s.demander('/api/compte', { cookies: copie })).status, 401, 'une milliseconde de plus : morte');
  } finally {
    s.fermer();
  }
});

test('relecture : un fichier de comptes ou d’appareils illisible vide la session, sans faire tomber les pages', async () => {
  const s = await monterServeur();
  const signaler = console.error;
  console.error = () => {}; // le serveur signale le fichier illisible : on ne veut pas le voir ici
  try {
    const { cookies: come } = await s.connexion('come', 'come-mdp');
    const cheminComptes = path.join(s.dossier, 'comptes.json');
    const comptes = fs.readFileSync(cheminComptes, 'utf8');
    fs.writeFileSync(cheminComptes, '{ abîmé à la main');
    assert.equal((await s.demander('/connexion', { cookies: come })).status, 200, 'la page de connexion reste servie');
    assert.equal((await s.demander('/api/deconnexion', { methode: 'POST', cookies: come })).status, 200, 'on peut se déconnecter');
    assert.equal((await s.demander('/api/compte', { cookies: come })).status, 401);
    fs.writeFileSync(cheminComptes, comptes);
    // Le fichier des appareils abîmé : même règle (lireAppareils le lit comme vide).
    const { cookies: saul } = await s.connexion('saul', 'saul-mdp');
    fs.writeFileSync(path.join(s.dossier, 'appareils.json'), 'pas du json');
    assert.equal((await s.demander('/api/compte', { cookies: saul })).status, 401);
  } finally {
    console.error = signaler;
    s.fermer();
  }
});

test('A1 : une session morte ne gêne pas la connexion suivante, et son cookie est vidé', async () => {
  const s = await monterServeur();
  try {
    const { cookies } = await s.connexion('come', 'come-mdp');
    s.avancer(2 * 60 * MINUTE);
    const morte = await s.demander('/api/compte', { cookies });
    assert.equal(morte.status, 401);
    // Le serveur renvoie un cookie de session sans identifiant : le navigateur cesse de présenter l'ancien.
    const vide = morte.headers.getSetCookie().find((c) => c.startsWith('session='));
    assert.ok(vide, 'un cookie de session est renvoyé');
    const contenu = JSON.parse(Buffer.from(vide.split(';')[0].slice('session='.length), 'base64').toString() || '{}');
    assert.equal(contenu.identifiant, undefined);
    // Avec ce vieux cookie, le mot de passe ouvre une session neuve (l'appareil est toujours connu).
    const { r, cookies: neufs } = await s.motDePasse('come', 'come-mdp', cookies);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).identifiant, 'come');
    assert.equal((await s.demander('/api/compte', { cookies: neufs })).status, 200);
  } finally {
    s.fermer();
  }
});

// ── A2, A3 : l'appareil, le compte ────────────────────────────────────────────

test('A2 : retirer un appareil coupe sa session à la requête suivante', async () => {
  const s = await monterServeur();
  try {
    const { cookies: come } = await s.connexion('come', 'come-mdp');
    assert.equal((await s.demander('/api/compte', { cookies: come })).status, 200);
    const { cookies: papa } = await s.motDePasse('papa', 'papa-mdp');
    const { appareils } = await (await s.demander('/api/parent/appareils', { cookies: papa })).json();
    const sien = appareils.find((a) => a.compte === 'come');
    assert.equal((await s.demander(`/api/parent/appareils/${sien.id}`, { methode: 'DELETE', cookies: papa })).status, 200);
    assert.equal((await s.demander('/api/compte', { cookies: come })).status, 401);
    assert.equal((await s.demander('/api/progression', { methode: 'PUT', cookies: come, corps: { serie: 1 }, entetes: { 'X-Progression-Compte': 'come' } })).status, 401);
  } finally {
    s.fermer();
  }
});

test('A2 : un parent avec TOTP qui retire son propre appareil perd sa session', async () => {
  const s = await monterServeur();
  try {
    const { r, cookies: mama } = await s.connexion('mama', 'mama-mdp');
    assert.equal(r.status, 200);
    const { appareils } = await (await s.demander('/api/parent/appareils', { cookies: mama })).json();
    const sien = appareils.find((a) => a.compte === 'mama');
    assert.ok(sien.courant, 'la page le marque « celui-ci »');
    assert.equal((await s.demander(`/api/parent/appareils/${sien.id}`, { methode: 'DELETE', cookies: mama })).status, 200);
    assert.equal((await s.demander('/api/parent/eleves', { cookies: mama })).status, 401);
  } finally {
    s.fermer();
  }
});

test('A3 : un compte supprimé n’écrit plus rien ; un rôle changé coupe la session', async () => {
  const s = await monterServeur();
  try {
    const { cookies: saul } = await s.connexion('saul', 'saul-mdp');
    const { cookies: come } = await s.connexion('come', 'come-mdp');
    s.changerComptes((comptes) => comptes.filter((c) => c.identifiant !== 'saul'));
    const put = await s.demander('/api/progression', { methode: 'PUT', cookies: saul, corps: { serie: 1 }, entetes: { 'X-Progression-Compte': 'saul' } });
    assert.equal(put.status, 401);
    assert.ok(!fs.existsSync(path.join(s.dossier, 'progression', 'saul.json')), 'rien d’écrit');
    const journal = await s.demander('/api/journal', { methode: 'POST', cookies: saul, corps: { faits: [], depuis: 0 }, entetes: { 'X-Journal-Compte': 'saul' } });
    assert.equal(journal.status, 401);
    // Côme devient parent dans le fichier : sa session d'élève ne vaut plus.
    s.changerComptes((comptes) => comptes.map((c) => (c.identifiant === 'come' ? { ...c, role: 'parent' } : c)));
    assert.equal((await s.demander('/api/compte', { cookies: come })).status, 401);
  } finally {
    s.fermer();
  }
});

test('une session sans appareil ne vaut que pour un parent sans TOTP', async () => {
  const s = await monterServeur();
  try {
    // Une session d'élève comme celles d'avant la tranche : identifiant, rôle, minute, pas d'appareil.
    const ancienne = sessionForgee({ identifiant: 'come', role: 'eleve', vu: Math.floor(s.maintenant() / MINUTE) });
    assert.equal((await s.demander('/api/compte', { cookies: ancienne })).status, 401);
    // La même, signée d'un autre secret : refusée aussi (cookie-session l'ignorait déjà).
    const fausse = sessionForgee({ identifiant: 'come', role: 'eleve', vu: Math.floor(s.maintenant() / MINUTE) }, 'autre');
    assert.equal((await s.demander('/api/compte', { cookies: fausse })).status, 401);
    // Le parent sans TOTP entre sans appareil, et sa session vaut…
    const { cookies: papa } = await s.motDePasse('papa', 'papa-mdp');
    assert.equal((await s.demander('/api/parent/eleves', { cookies: papa })).status, 200);
    // … jusqu'à ce qu'il active son TOTP : son compte exige alors un appareil.
    s.changerComptes((comptes) => comptes.map((c) => (c.identifiant === 'papa' ? { ...c, totp: { secret: genererSecret() } } : c)));
    assert.equal((await s.demander('/api/parent/eleves', { cookies: papa })).status, 401);
  } finally {
    s.fermer();
  }
});

// ── B1 : la limite d'essais ───────────────────────────────────────────────────

const PETITE_LIMITE = { limiteEssais: { echecs: 3, fenetreMs: 15 * MINUTE } };

test('B1 : trop d’échecs depuis une adresse : 429, même avec le bon mot de passe, jusqu’à la fin de la fenêtre', async () => {
  const s = await monterServeur(PETITE_LIMITE);
  try {
    for (let i = 0; i < 3; i++) assert.equal((await s.motDePasse('come', 'faux')).r.status, 401);
    const bloque = (await s.motDePasse('come', 'come-mdp')).r;
    assert.equal(bloque.status, 429);
    const attente = Number(bloque.headers.get('retry-after'));
    assert.ok(attente > 0 && attente <= 15 * 60, `Retry-After en secondes, pas ${bloque.headers.get('retry-after')}`);
    assert.match((await bloque.json()).erreur, /Trop d’essais/);
    // Une autre adresse (un autre foyer) n'est pas bloquée.
    assert.equal((await s.motDePasse('come', 'faux', '', { 'X-Forwarded-For': '203.0.113.7' })).r.status, 401);
    // La fenêtre passée, on peut réessayer.
    s.avancer(15 * MINUTE + 1000);
    assert.equal((await s.motDePasse('come', 'come-mdp')).r.status, 200);
  } finally {
    s.fermer();
  }
});

test('B1 : le second facteur compte aussi, et un succès efface les échecs de SON compte', async () => {
  const s = await monterServeur(PETITE_LIMITE);
  try {
    // « papa » se trompe deux fois, puis entre : ses deux échecs s'effacent.
    assert.equal((await s.motDePasse('papa', 'faux')).r.status, 401);
    assert.equal((await s.motDePasse('papa', 'faux')).r.status, 401);
    const code = await s.codePour('come'); // « papa » entre
    assert.equal((await s.motDePasse('papa', 'faux')).r.status, 401);
    assert.equal((await s.motDePasse('papa', 'faux')).r.status, 401); // sans l'effacement : 429 (quatrième échec)
    // Le mot de passe juste de Côme n'est pas un échec : deux au compteur. Un code faux fait le troisième…
    const { r, cookies } = await s.motDePasse('come', 'come-mdp');
    assert.equal(r.status, 200);
    const faux = code === '000000' ? '111111' : '000000';
    assert.equal((await s.secondFacteur(faux, cookies)).r.status, 401);
    // … et la suite est refusée avant d'être regardée, même le bon code.
    assert.equal((await s.secondFacteur(code, cookies)).r.status, 429);
  } finally {
    s.fermer();
  }
});

test('relecture I1 : réussir avec son propre compte n’efface pas les échecs sur le compte d’un autre', async () => {
  const s = await monterServeur(PETITE_LIMITE);
  try {
    // Côme essaie deux mots de passe pour Saul…
    assert.equal((await s.motDePasse('saul', 'essai-1')).r.status, 401);
    assert.equal((await s.motDePasse('saul', 'essai-2')).r.status, 401);
    // … entre avec le sien (« papa » ici : un compte qui entre sans second facteur)…
    assert.equal((await s.motDePasse('papa', 'papa-mdp')).r.status, 200);
    // … et recommence : ses essais sur Saul comptent toujours.
    assert.equal((await s.motDePasse('saul', 'essai-3')).r.status, 401);
    assert.equal((await s.motDePasse('saul', 'saul-mdp')).r.status, 429, 'avant la correction : 200, et l’alternance permettait d’essayer sans fin');
  } finally {
    s.fermer();
  }
});

test('relecture : une adresse bloquée ne fait plus calculer bcrypt, et ne remplit pas le journal', async () => {
  const s = await monterServeur(PETITE_LIMITE);
  const compare = bcrypt.compare;
  const avertir = console.warn;
  let calculs = 0;
  const lignes = [];
  bcrypt.compare = (...args) => { calculs += 1; return compare(...args); };
  console.warn = (texte) => lignes.push(String(texte));
  try {
    for (let i = 0; i < 3; i++) await s.motDePasse('come', 'faux');
    assert.equal(calculs, 3);
    for (let i = 0; i < 5; i++) assert.equal((await s.motDePasse('come', 'come-mdp')).r.status, 429);
    assert.equal(calculs, 3, 'aucun bcrypt pour une adresse bloquée');
    // Trois lignes pour les trois échecs, UNE pour le blocage, aucune pour les cinq refus.
    assert.equal(lignes.filter((l) => /trop d.essais/i.test(l)).length, 1, lignes.join('\n'));
    assert.equal(lignes.length, 4, lignes.join('\n'));
  } finally {
    bcrypt.compare = compare;
    console.warn = avertir;
    s.fermer();
  }
});

test('relecture : la mémoire du compteur est plafonnée, les adresses les plus anciennes sont oubliées', async () => {
  const s = await monterServeur({ limiteEssais: { echecs: 2, fenetreMs: 15 * MINUTE, adressesMax: 3 } });
  try {
    const depuis = (ip) => ({ 'X-Forwarded-For': ip });
    // La première adresse se bloque…
    await s.motDePasse('come', 'faux', '', depuis('198.51.100.1'));
    await s.motDePasse('come', 'faux', '', depuis('198.51.100.1'));
    assert.equal((await s.motDePasse('come', 'faux', '', depuis('198.51.100.1'))).r.status, 429);
    // … trois autres adresses échouent une fois : la carte dépasse trois, la plus ancienne en sort.
    for (const ip of ['198.51.100.2', '198.51.100.3', '198.51.100.4']) await s.motDePasse('come', 'faux', '', depuis(ip));
    assert.equal((await s.motDePasse('come', 'faux', '', depuis('198.51.100.1'))).r.status, 401, 'oubliée : la carte ne grossit pas sans fin');
  } finally {
    s.fermer();
  }
});

// ── B2, C2 : les en-têtes ─────────────────────────────────────────────────────

test('B2 : les en-têtes de sécurité sur toutes les réponses ; C2 : l’API ne se garde pas en cache', async () => {
  const s = await monterServeur();
  try {
    const { cookies: come } = await s.connexion('come', 'come-mdp');
    const { cookies: papa } = await s.motDePasse('papa', 'papa-mdp');
    const reponses = {
      'la page de connexion': await s.demander('/connexion'),
      'la feuille de style': await s.demander('/style.css'),
      'une redirection sans session': await s.demander('/'),
      'un 401 de l’API': await s.demander('/api/compte'),
      'la page des exercices': await s.demander('/exercices', { cookies: come }),
      'un fichier du jeu': await s.demander('/jeu-physique/assets/jeu.js', { cookies: come }),
      'la progression': await s.demander('/api/progression', { cookies: come }),
      'l’aperçu du parent': await s.demander('/apercu/come/api/progression', { cookies: papa }),
    };
    for (const [quoi, r] of Object.entries(reponses)) {
      assert.equal(r.headers.get('x-content-type-options'), 'nosniff', quoi);
      assert.equal(r.headers.get('x-frame-options'), 'DENY', quoi);
      assert.equal(r.headers.get('referrer-policy'), 'same-origin', quoi);
      assert.equal(r.headers.get('strict-transport-security'), 'max-age=31536000', quoi);
      assert.equal(r.headers.get('x-powered-by'), null, quoi);
    }
    for (const quoi of ['un 401 de l’API', 'la progression', 'l’aperçu du parent']) {
      assert.equal(reponses[quoi].headers.get('cache-control'), 'no-store', quoi);
    }
    assert.equal((await s.motDePasse('come', 'come-mdp')).r.headers.get('cache-control'), 'no-store', 'la connexion');
  } finally {
    s.fermer();
  }
});

// ── C1 : le corps ─────────────────────────────────────────────────────────────

test('C1 : 10 Ko au plus avant la garde, et un corps n’est pas lu pour un inconnu ; 1 Mo derrière', async () => {
  const s = await monterServeur();
  try {
    const vingtKo = { identifiant: 'come', motDePasse: 'x'.repeat(20 * 1024) };
    const trop = await s.demander('/api/connexion', { methode: 'POST', corps: vingtKo });
    assert.equal(trop.status, 413);
    assert.deepEqual(await trop.json(), { erreur: 'Envoi trop gros.' }, 'du JSON, que la page de connexion affiche');
    const illisible = await s.demander('/api/connexion', { methode: 'POST', corps: '{pas du json' });
    assert.equal(illisible.status, 400);
    assert.match((await illisible.json()).erreur, /illisible/);
    // Tout autre envoi refusé par le lecteur (ici un jeu de caractères inconnu : 415) répond en JSON aussi (relecture).
    const charset = await fetch(`${s.base}/api/connexion`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=klingon' }, body: '{}' });
    assert.equal(charset.status, 415);
    assert.match(charset.headers.get('content-type'), /json/);
    assert.ok((await charset.json()).erreur);
    assert.equal((await s.demander('/api/connexion/second-facteur', { methode: 'POST', corps: { code: 'x'.repeat(20 * 1024) } })).status, 413);
    // Deux mégaoctets sans session : la garde répond avant toute lecture (avant la tranche : 413, lu).
    const deuxMo = { serie: 'x'.repeat(2 * 1024 * 1024) };
    assert.equal((await s.demander('/api/progression', { methode: 'PUT', corps: deuxMo })).status, 401);
    // Derrière la garde, une progression de 500 Ko passe.
    const { cookies } = await s.connexion('come', 'come-mdp');
    const grosse = { version: 2, modifieLe: 'T1', notes: 'x'.repeat(500 * 1024) };
    assert.equal((await s.demander('/api/progression', { methode: 'PUT', cookies, corps: grosse, entetes: { 'X-Progression-Compte': 'come' } })).status, 200);
  } finally {
    s.fermer();
  }
});

// ── C3 : une adresse par page ─────────────────────────────────────────────────

// Depuis le retrait de l'ancienne appli (23/12/2026), les anciennes adresses mènent au jeu (l'élève) ou à la
// page du parent ; « ?geste=… » et « ?apercu=… » sont compris.
test('C3, puis le retrait : les anciennes adresses mènent au jeu ou à la page du parent', async () => {
  const s = await monterServeur();
  try {
    const { cookies: come } = await s.connexion('come', 'come-mdp');
    const { cookies: papa } = await s.motDePasse('papa', 'papa-mdp');
    const attendus = [
      [come, '/?geste=DIST&retour=%2Fjeu-physique%2F%3Fretour%3D%2Fexercices', '/jeu-physique/?retour=/&geste=DIST'],
      [papa, '/?apercu=come', '/apercu/come/'],
      [come, '/index.html', '/jeu-physique/?retour=/'],
      [come, '/index.html?a=1', '/jeu-physique/?retour=/'],
      [come, '/exercices?geste=DIST', '/jeu-physique/?retour=/&geste=DIST'],
      [papa, '/parent.html', '/parent'],
      [come, '/', '/jeu-physique/?retour=/'],
    ];
    for (const [cookies, avant, apres] of attendus) {
      const r = await s.demander(avant, { cookies });
      assert.equal(r.status, 302, avant);
      assert.equal(r.headers.get('location'), apres, avant);
    }
    // La page du parent, elle, est servie.
    assert.equal((await s.demander('/parent', { cookies: papa })).status, 200);
  } finally {
    s.fermer();
  }
});

// ── C4, C5 ────────────────────────────────────────────────────────────────────

test('C4 : enregistrer sans dire pour quel compte : 400, rien d’écrit', async () => {
  const s = await monterServeur();
  try {
    const { cookies } = await s.connexion('come', 'come-mdp');
    const r = await s.demander('/api/progression', { methode: 'PUT', cookies, corps: { version: 2, modifieLe: 'T1' } });
    assert.equal(r.status, 400);
    assert.match((await r.json()).erreur, /X-Progression-Compte/);
    assert.ok(!fs.existsSync(path.join(s.dossier, 'progression', 'come.json')), 'rien d’écrit');
  } finally {
    s.fermer();
  }
});

test('C5 : modifier un devoir refuse une date impossible, comme la création', async () => {
  const s = await monterServeur();
  try {
    const { cookies: papa } = await s.motDePasse('papa', 'papa-mdp');
    const cree = await s.demander('/api/parent/devoirs/come', { methode: 'POST', cookies: papa, corps: { niveaux: [1], nombre: 10, echeance: '2026-12-20' } });
    assert.equal(cree.status, 201);
    const { id } = await cree.json();
    assert.equal((await s.demander('/api/parent/devoirs/come', { methode: 'POST', cookies: papa, corps: { niveaux: [1], nombre: 10, echeance: '2026-13-45' } })).status, 400, 'la création refusait déjà');
    assert.equal((await s.demander(`/api/parent/devoirs/come/${id}`, { methode: 'PUT', cookies: papa, corps: { echeance: '2026-13-45' } })).status, 400);
    assert.equal((await s.demander(`/api/parent/devoirs/come/${id}`, { methode: 'PUT', cookies: papa, corps: { echeance: '2026-12-21' } })).status, 200);
    // Un jour qui n'existe pas dans ce mois-là (relecture) : le moteur de dates le reportait au mois suivant.
    for (const date of ['2026-02-31', '2026-04-31', '2026-02-29']) {
      assert.equal((await s.demander('/api/parent/devoirs/come', { methode: 'POST', cookies: papa, corps: { niveaux: [1], nombre: 10, echeance: date } })).status, 400, `création ${date}`);
      assert.equal((await s.demander(`/api/parent/devoirs/come/${id}`, { methode: 'PUT', cookies: papa, corps: { echeance: date } })).status, 400, `modification ${date}`);
    }
    assert.equal((await s.demander(`/api/parent/devoirs/come/${id}`, { methode: 'PUT', cookies: papa, corps: { echeance: '2028-02-29' } })).status, 200, 'un 29 février bissextile');
  } finally {
    s.fermer();
  }
});

// ── Le dossier client ─────────────────────────────────────────────────────────

test('le dossier client ne contient que des pages, des styles, des modules, des données et des images', () => {
  const PERMIS = new Set(['.html', '.css', '.js', '.json', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.ico']);
  // import.meta.dirname : le dossier de ce fichier. (Le chemin tiré de l'adresse du fichier
  // commençait par « /C:/… » sous Windows, et le dossier était introuvable. 16/12/2026)
  const CLIENT = path.join(import.meta.dirname, '..', 'client');
  const intrus = [];
  const parcourir = (dossier) => {
    for (const entree of fs.readdirSync(dossier, { withFileTypes: true })) {
      const chemin = path.join(dossier, entree.name);
      if (entree.name.startsWith('.')) intrus.push(path.relative(CLIENT, chemin)); // un fichier caché n'a rien à faire là
      else if (entree.isDirectory()) parcourir(chemin);
      else if (!PERMIS.has(path.extname(entree.name).toLowerCase())) intrus.push(path.relative(CLIENT, chemin));
    }
  };
  parcourir(CLIENT);
  assert.deepEqual(intrus, [], 'client/ est servi à tout compte connecté : rien d’autre ne doit y entrer');
});
