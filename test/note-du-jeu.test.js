// test/note-du-jeu.test.js — la note que le jeu de sciences garde sur l'appareil (tranche 18, livraison 2).
//
// Le jeu note dans le navigateur les étapes dorées qu'il a lues dans le compte. Sur un
// appareil partagé, cette note ne doit pas passer d'un enfant à l'autre : l'appli l'efface
// à chaque connexion et à chaque déconnexion (client/js/note-du-jeu.js).
//
// Deux sortes de tests ici :
//   - la fonction elle-même, sur un faux carnet (un Storage de navigateur, en plus petit) ;
//   - les trois endroits qui doivent l'appeler, lus comme des textes à la manière de
//     ecran-porte.test.js : la page de connexion, la déconnexion de l'élève, celle du parent.
//     Aucun de ces trois fichiers n'a de banc d'essai ; un appel retiré ne se verrait pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PREFIXE_DE_LA_NOTE_DU_JEU, oublierLaNoteDuJeu } from '../client/js/note-du-jeu.js';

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

test('la note du jeu porte le nom que le jeu lui donne', () => {
  // Dans le dépôt du jeu : src/lib/hote.js, CLE_DE_LA_LECTURE = "jeu-physique:hote:v1".
  assert.equal(PREFIXE_DE_LA_NOTE_DU_JEU, 'jeu-physique:hote:');
  assert.ok('jeu-physique:hote:v1'.startsWith(PREFIXE_DE_LA_NOTE_DU_JEU));
});

test('la note est effacée', () => {
  const carnet = fauxCarnet({ 'jeu-physique:hote:v1': '{"noms":["DIST"],"date":"2026-11-28"}' });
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

/** Le morceau de `texte` qui va de `debut` à la première `fin` qui suit. */
function morceau(texte, debut, fin) {
  const i = texte.indexOf(debut);
  assert.ok(i >= 0, `on trouve « ${debut} »`);
  const j = texte.indexOf(fin, i);
  assert.ok(j > i, `puis « ${fin} »`);
  return texte.slice(i, j);
}

test('à la connexion : la page efface la note avant d’entrer, élève ou parent', () => {
  // La page de connexion est servie avant la garde : elle ne peut charger aucun module,
  // elle recopie donc le préfixe. Ce test tient les deux copies ensemble.
  const entrer = morceau(lire('client/connexion.html'), 'function entrer(corps) {', 'location.href');
  assert.ok(entrer.includes(`'${PREFIXE_DE_LA_NOTE_DU_JEU}'`), 'le même préfixe que note-du-jeu.js');
  assert.ok(entrer.includes('removeItem'), 'et il efface');
});

test('à la connexion : les deux chemins (mot de passe seul, puis code) passent par entrer()', () => {
  const script = morceau(lire('client/connexion.html'), '<script>', '</script>');
  assert.equal([...script.matchAll(/location\.href\s*=/g)].length, 1, 'un seul départ de la page, dans entrer()');
  assert.equal([...script.matchAll(/\bentrer\(corps\);/g)].length, 2);
});

test('à la déconnexion de l’élève : la note est effacée avant de quitter la page', () => {
  const geste = morceau(lire('client/js/interface.js'), "$('deconnexion').addEventListener", "location.href = '/connexion'");
  assert.ok(geste.includes('oublierLaNoteDuJeu()'));
});

test('à la déconnexion du parent aussi', () => {
  const geste = morceau(lire('client/js/parent.js'), "$('deconnexion').addEventListener", "location.href = '/connexion'");
  assert.ok(geste.includes('oublierLaNoteDuJeu()'));
});
