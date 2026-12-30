// test/note-du-jeu.test.js — la note que le jeu de sciences garde sur l'appareil (tranche 18, livraison 2).
//
// Le jeu note dans le navigateur les étapes dorées qu'il a lues dans le compte. Sur un
// appareil partagé, cette note ne doit pas passer d'un enfant à l'autre : l'appli l'efface
// à chaque connexion et à chaque déconnexion (client/js/note-du-jeu.js).
//
// Deux sortes de tests ici :
//   - la fonction elle-même, sur un faux carnet (un Storage de navigateur, en plus petit) ;
//   - les trois endroits qui doivent l'appeler : la page de connexion, la déconnexion de
//     l'élève, celle du parent. Leur code est EXÉCUTÉ, pas seulement lu : le script de la
//     page de connexion tourne dans un bac à sable (node:vm) avec une fausse page, et les
//     deux gestes de déconnexion sont extraits de leur fichier puis lancés avec des témoins.
//     La première version de ces tests lisait les textes ; la relecture a montré qu'un
//     appel mis en commentaire, ou placé après le départ, passait quand même.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { oublierLaNoteDuJeu } from '../client/js/note-du-jeu.js';

/**
 * Un faux carnet, avec les quatre gestes d'un Storage de navigateur dont la fonction a besoin.
 * Reçoit : un objet { clé: texte }. Renvoie : { length, key, getItem, removeItem, cles }.
 */
function fauxCarnet(contenu) {
  const pages = new Map(Object.entries(contenu));
  return {
    get length() { return pages.size; },
    key: (rang) => [...pages.keys()][rang] ?? null,
    getItem: (cle) => pages.get(cle) ?? null,
    removeItem: (cle) => { pages.delete(cle); },
    cles: () => [...pages.keys()],
  };
}

const lire = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');

// Le nom de la note vient du dépôt du jeu : src/lib/hote.js, CLE_DE_LA_LECTURE =
// "jeu-physique:hote:v1". Les tests l'écrivent en toutes lettres, sans passer par la
// constante de note-du-jeu.js : une constante changée par erreur doit les faire tomber.
const NOTE = 'jeu-physique:hote:v1';

test('la note est effacée', () => {
  const carnet = fauxCarnet({ [NOTE]: '{"version":1,"validees":["DIST"],"comptes":{}}' });
  oublierLaNoteDuJeu(carnet);
  assert.deepEqual(carnet.cles(), []);
});

test('rien d’autre n’est effacé : ni ce que l’enfant a gagné dans le jeu, ni les réglages de l’appli', () => {
  const autres = {
    'jeu-physique:parcours:v1': '{"traverses":["ep1"]}',
    'jeu-physique:chimiodex:v1': '{"cartes":["H2O"]}',
    'jeu-physique:page:v1:a1': '3',
    'jeu-physique:atelier-formules:v1': '{}',
    'algebre.dernierCompte': 'come',
    'jeu-physique:hote': 'un nom voisin, sans les deux-points : pas la note',
  };
  const carnet = fauxCarnet({ ...autres, 'jeu-physique:hote:v1': '{"noms":[]}' });
  oublierLaNoteDuJeu(carnet);
  assert.deepEqual(carnet.cles(), Object.keys(autres));
});

test('une note d’une version à venir du jeu est effacée aussi, et deux notes d’un coup', () => {
  // Retirer une page pendant qu'on feuillette décale les rangs : la seconde note ne doit pas en réchapper.
  const carnet = fauxCarnet({ 'jeu-physique:hote:v1': 'a', 'jeu-physique:hote:v2': 'b', 'algebre.dernierCompte': 'saul' });
  oublierLaNoteDuJeu(carnet);
  assert.deepEqual(carnet.cles(), ['algebre.dernierCompte']);
});

test('un carnet qui refuse ne casse ni la connexion ni la déconnexion', () => {
  const quiRefuse = { get length() { throw new Error('carnet interdit'); } };
  assert.doesNotThrow(() => oublierLaNoteDuJeu(quiRefuse));
  const quiRefuseDEffacer = { ...fauxCarnet({}), length: 1, key: () => 'jeu-physique:hote:v1', removeItem: () => { throw new Error('non'); } };
  assert.doesNotThrow(() => oublierLaNoteDuJeu(quiRefuseDEffacer));
});

test('sans carnet du tout (Node, ou un navigateur qui le retire), la fonction ne fait rien', () => {
  assert.equal(globalThis.localStorage, undefined, 'ce test suppose Node sans localStorage');
  assert.doesNotThrow(() => oublierLaNoteDuJeu());
});

// ── Les trois endroits qui effacent ─────────────────────────────────────────

/** Ce que l'enfant a gagné dans le jeu et les réglages de l'appli : rien de tout cela ne doit partir. */
const AUTRES_PAGES = {
  'jeu-physique:parcours:v1': '{"traverses":["ep1"]}',
  'jeu-physique:chimiodex:v1': '{"cartes":["H2O"]}',
  'algebre.dernierCompte': 'come',
};

/**
 * Ouvre la page de connexion dans un bac à sable : son script (le vrai, lu dans
 * client/connexion.html) tourne avec une fausse page, un faux serveur et un faux carnet.
 * Reçoit : { carnet : le faux Storage ; reponses : ce que le serveur répond, dans l'ordre,
 *            chaque fois { status, corps } }.
 * Renvoie : { soumettre(id) : valide le formulaire `id` comme le ferait un clic ;
 *             departs : chaque départ de la page, { vers, cles } où `cles` est le contenu
 *                       du carnet À CET INSTANT (ce qu'on vérifie, c'est l'ordre) ;
 *             appels : les adresses demandées au serveur }.
 */
function ouvrirLaPageDeConnexion({ carnet, reponses, search = '' }) {
  const scripts = [...lire('client/connexion.html').matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1, 'la page n’a qu’un script, écrit dans la page');
  const elements = new Map();
  const element = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        hidden: false, textContent: '', value: ' 123456 ', ecouteurs: {},
        addEventListener(nom, f) { this.ecouteurs[nom] = f; },
        focus() {}, select() {}, elements: { motDePasse: { focus() {} } },
      });
    }
    return elements.get(id);
  };
  const departs = [];
  const partir = (vers) => { departs.push({ vers, cles: (() => { try { return carnet.cles(); } catch { return null; } })() }); };
  // Les trois façons de quitter une page : toutes sont notées, pour qu'un départ par
  // location.replace() ou location.assign() ne contourne pas le test.
  const location = { set href(vers) { partir(vers); }, get href() { return '/connexion' + search; }, search, replace: partir, assign: partir };
  const appels = [];
  const fetch = async (chemin) => {
    appels.push(chemin);
    const { status, corps } = reponses.shift();
    return { ok: status === 200, status, json: async () => corps };
  };
  /** Le formulaire rempli : ce que `new FormData(formulaire)` donne dans un navigateur. */
  class FormData { * [Symbol.iterator]() { yield ['identifiant', 'saul']; yield ['motDePasse', 'secret123']; } }
  vm.runInNewContext(scripts[0][1], { document: { getElementById: element }, localStorage: carnet, fetch, location, FormData, URLSearchParams });
  return { soumettre: (id) => element(id).ecouteurs.submit({ preventDefault() {} }), departs, appels };
}

test('connexion au mot de passe seul : la note est effacée avant d’entrer, rien d’autre', async () => {
  const carnet = fauxCarnet({ ...AUTRES_PAGES, [NOTE]: '{"version":1,"validees":["DIST"],"comptes":{}}' });
  const page = ouvrirLaPageDeConnexion({ carnet, reponses: [{ status: 200, corps: { identifiant: 'saul', role: 'eleve' } }] });
  await page.soumettre('formulaire');
  assert.deepEqual(page.appels, ['/api/connexion']);
  assert.deepEqual(page.departs, [{ vers: '/', cles: Object.keys(AUTRES_PAGES) }], 'au moment du départ, la note n’est plus là et le reste y est');
});

test('connexion avec un code (appareil nouveau) : la note est effacée aussi, pour l’élève comme pour le parent', async () => {
  for (const [role, arrivee] of [['eleve', '/'], ['parent', '/parent']]) {
    const carnet = fauxCarnet({ ...AUTRES_PAGES, [NOTE]: 'a', 'jeu-physique:hote:v2': 'une note d’une version à venir' });
    const page = ouvrirLaPageDeConnexion({ carnet, reponses: [{ status: 200, corps: { secondFacteur: role === 'parent' ? 'totp' : 'code' } }, { status: 200, corps: { identifiant: 'x', role } }] });
    await page.soumettre('formulaire');
    assert.deepEqual(page.departs, [], 'le mot de passe seul ne suffit pas : on reste sur la page');
    await page.soumettre('formulaire-code');
    assert.deepEqual(page.appels, ['/api/connexion', '/api/connexion/second-facteur']);
    assert.deepEqual(page.departs, [{ vers: arrivee, cles: Object.keys(AUTRES_PAGES) }]);
  }
});

test('connexion refusée : on reste sur la page, et la note de celui qui est encore connecté n’est pas touchée', async () => {
  const carnet = fauxCarnet({ [NOTE]: 'a' });
  const page = ouvrirLaPageDeConnexion({ carnet, reponses: [{ status: 401, corps: { erreur: 'Identifiant ou mot de passe incorrect.' } }] });
  await page.soumettre('formulaire');
  assert.deepEqual(page.departs, []);
  assert.deepEqual(carnet.cles(), [NOTE]);
});

// Depuis le retrait de l'ancienne appli (23/12/2026), « ?suite=/exercices » mène au jeu, comme « / ».
test('route A, H3, puis le retrait : « ?suite=/exercices » mène l’élève au jeu (« / »), le parent à sa page ; aucune autre suite n’est suivie', async () => {
  const entrer = async (search, role = 'eleve') => {
    const page = ouvrirLaPageDeConnexion({ carnet: fauxCarnet({}), reponses: [{ status: 200, corps: { identifiant: 'saul', role } }], search });
    await page.soumettre('formulaire');
    return page.departs.map((d) => d.vers);
  };
  assert.deepEqual(await entrer('?suite=/exercices'), ['/']);
  assert.deepEqual(await entrer('?suite=/exercices', 'parent'), ['/parent'], 'le parent va toujours à sa page');
  for (const autre of ['?suite=//ailleurs.example', '?suite=https://ailleurs.example/', '?suite=/parent', '?suite=/api/compte', '?suite=/exercices/../parent', '?suite=', '?autre=1', '']) {
    assert.deepEqual(await entrer(autre), ['/'], autre);
  }
});

test('un carnet qui refuse n’empêche pas d’entrer', async () => {
  const quiRefuse = { get length() { throw new Error('carnet interdit'); }, cles: () => null };
  const page = ouvrirLaPageDeConnexion({ carnet: quiRefuse, reponses: [{ status: 200, corps: { identifiant: 'saul', role: 'eleve' } }] });
  await page.soumettre('formulaire');
  assert.deepEqual(page.departs, [{ vers: '/', cles: null }]);
});

/**
 * Le texte entre la parenthèse qui suit `debut` et celle qui la referme : les arguments
 * d'un appel. Les chaînes et les commentaires sont sautés, pour qu'une parenthèse dans un
 * commentaire ne fausse pas le compte.
 */
function argumentsDeLAppel(texte, debut) {
  const depart = texte.indexOf(debut);
  assert.ok(depart >= 0, `on trouve « ${debut} »`);
  let i = depart + debut.length;
  assert.equal(texte[i], '(', 'le repère est suivi d’une parenthèse');
  const premier = i + 1;
  let profondeur = 0;
  for (; i < texte.length; i += 1) {
    const c = texte[i];
    if (c === '/' && texte[i + 1] === '/') { i = texte.indexOf('\n', i); continue; }
    if (c === '/' && texte[i + 1] === '*') { i = texte.indexOf('*/', i) + 1; continue; }
    if (c === "'" || c === '"' || c === '`') {
      for (i += 1; texte[i] !== c; i += 1) if (texte[i] === '\\') i += 1;
      continue;
    }
    if (c === '(') profondeur += 1;
    if (c === ')') { profondeur -= 1; if (profondeur === 0) return texte.slice(premier, i); }
  }
  throw new Error('parenthèse jamais refermée');
}

/**
 * Lance le geste « Se déconnecter » d'un fichier de page, tel qu'il y est écrit, avec des
 * témoins à la place du stockage, de la note, du serveur et de l'adresse.
 * Reçoit : le chemin du fichier. Renvoie : une promesse du journal, la liste des témoins
 * touchés dans l'ordre ('local', 'note', 'serveur:<adresse>', 'depart:<adresse>').
 */
async function lancerLaDeconnexion(chemin, { statut = 200, copieQuiAttend = false } = {}) {
  const ecrit = argumentsDeLAppel(lire(chemin), "$('deconnexion').addEventListener");
  const journal = [];
  const location = { set href(vers) { journal.push(`depart:${vers}`); } };
  const fabrique = vm.runInNewContext(`(function (stockage, oublierLaNoteDuJeu, fetch, location, statutDuServeur, alert, PAS_DE_RESEAU) { return [${ecrit}]; })`);
  const [evenement, geste] = fabrique(
    {
      renvoyerSiAttente: async () => { journal.push('renvoi'); return !copieQuiAttend; },
      oublierLocal: () => { journal.push(copieQuiAttend ? 'gardee' : 'local'); return !copieQuiAttend; },
    },
    () => { journal.push('note'); },
    async (adresse) => { journal.push(`serveur:${adresse}`); return { ok: true }; },
    location,
    async () => statut,
    (texte) => { journal.push(`alerte:${texte}`); },
    "Pas de réseau pour l'instant.",
  );
  assert.equal(evenement, 'click');
  await geste();
  return journal;
}

test('à la déconnexion du parent aussi', async () => {
  assert.deepEqual(await lancerLaDeconnexion('client/js/parent.js'), ['note', 'serveur:/api/deconnexion', 'depart:/connexion']);
});

test('la page du parent importe bien la fonction testée plus haut', () => {
  // La page des exercices (interface.js) est partie le 23/12/2026 avec l'ancienne appli ; reste la page du parent.
  for (const chemin of ['client/js/parent.js']) {
    assert.match(lire(chemin), /^import \{ oublierLaNoteDuJeu \} from '\.\/note-du-jeu\.js';$/m, chemin);
  }
});

test('la note de visite s’efface aussi, et la file de relecture non', () => {
  // LA NOTE DE VISITE (30/12/2026) : la page du parent la pose pour emmener Jérôme dans le jeu,
  // au premier arrêt de la visite des nouveautés. Elle n'expose aucune donnée d'enfant — rien que
  // des clés de nouveautés — mais elle s'efface aux mêmes moments que celle de l'hôte, pour une
  // raison simple : sur un téléphone partagé, une note oubliée lancerait une visite guidée dans
  // la figure de l'enfant qui se connecte ensuite.
  //
  // LA FILE DE RELECTURE, ELLE, RESTE. C'est une règle du rail : une remarque que Jérôme a tapée
  // hors réseau attend son tour, et une déconnexion ne la jette pas.
  const pages = fauxCarnet({
    'jeu-physique:hote:v1': 'la copie des étapes dorées',
    'jeu-physique:visite:v1': '["commenter-en-jouant"]',
    'jeu-physique:relecture:file': '[{"texte":"une remarque"}]',
    'jeu-physique:accueil': 'carte',
  });
  oublierLaNoteDuJeu(pages);
  assert.equal(pages.getItem('jeu-physique:hote:v1'), null);
  assert.equal(pages.getItem('jeu-physique:visite:v1'), null, 'la note de visite est effacée');
  assert.equal(pages.getItem('jeu-physique:relecture:file'), '[{"texte":"une remarque"}]', 'la file reste');
  assert.equal(pages.getItem('jeu-physique:accueil'), 'carte', 'ce que le jeu garde pour lui reste');
});

test('la page de connexion efface la note de visite elle aussi : les deux copies tiennent ensemble', async () => {
  // LA PAGE DE CONNEXION RECOPIE LE PRÉFIXE au lieu de charger note-du-jeu.js — un choix assumé,
  // qui épargne un aller-retour au serveur juste avant de partir. Le prix en est cet essai : une
  // liste allongée dans le module et pas dans la page laisserait la note de visite survivre À LA
  // CONNEXION, c'est-à-dire précisément au moment qui compte sur un téléphone partagé.
  const carnet = fauxCarnet({ ...AUTRES_PAGES, [NOTE]: 'la copie', 'jeu-physique:visite:v1': '["commenter-en-jouant"]' });
  const page = ouvrirLaPageDeConnexion({ carnet, reponses: [{ status: 200, corps: { identifiant: 'saul', role: 'eleve' } }] });
  await page.soumettre('formulaire');
  assert.equal(page.departs.length, 1);
  assert.equal(page.departs[0].cles.includes('jeu-physique:visite:v1'), false, 'la note de visite est effacée AVANT d’entrer');
  assert.equal(page.departs[0].cles.includes(NOTE), false);
});
