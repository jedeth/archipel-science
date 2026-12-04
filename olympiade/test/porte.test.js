// test/porte.test.js — la porte de l'appli (tranche 18) : une adresse ouvre l'atelier d'un geste.
//
// La carte du jeu de sciences ouvre « /?geste=IR_CARRE_PLUS&retour=/jeu-physique/… ».
// Ce fichier garde les deux promesses de la porte : elle n'ouvre que sur un geste que
// l'appli sait faire travailler, et son adresse de retour ne sort jamais du site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireLaPorte } from '../client/js/porte.js';

/** Fabrique la partie « ?… » d'une adresse à partir d'un objet, comme le ferait le jeu. */
const recherche = (parametres) => `?${new URLSearchParams(parametres)}`;

test('la porte lit le geste et l’adresse de retour', () => {
  const porte = lireLaPorte(recherche({ geste: 'IR_CARRE_PLUS', retour: '/jeu-physique/?retour=/' }));
  assert.deepEqual(porte, { geste: 'IR_CARRE_PLUS', retour: '/jeu-physique/?retour=/' });
});

test('la porte se lit avec ou sans le point d’interrogation de tête', () => {
  assert.deepEqual(lireLaPorte('geste=DIST'), { geste: 'DIST', retour: null });
  assert.deepEqual(lireLaPorte('?geste=DIST'), { geste: 'DIST', retour: null });
});

test('pas de porte : adresse nue, geste absent ou vide', () => {
  assert.equal(lireLaPorte(''), null);
  assert.equal(lireLaPorte('?'), null);
  assert.equal(lireLaPorte('?retour=/jeu-physique/'), null);
  assert.equal(lireLaPorte('?geste='), null);
  assert.equal(lireLaPorte(undefined), null);
  assert.equal(lireLaPorte(null), null);
});

test('un geste inconnu n’ouvre rien, même s’il porte le nom d’une propriété d’objet', () => {
  for (const geste of ['INCONNU', 'dist', 'DIST ', '__proto__', 'constructor', 'toString', 'hasOwnProperty', '<script>']) {
    assert.equal(lireLaPorte(recherche({ geste, retour: '/jeu-physique/' })), null, geste);
  }
});

test('un geste du registre sans gabarit n’ouvre rien', () => {
  // Un registre d'essai : un geste que rien ne fait encore travailler.
  const registre = { G_FUTUR: { nom: 'Un geste à venir', famille: 'physique', gabarits_nus: [], gabarits_habilles: [] } };
  assert.equal(lireLaPorte('?geste=G_FUTUR', registre), null);
});

test('la porte s’ouvre sur les onze compétences d’algèbre', () => {
  const codes = ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN', 'IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF', 'RECO', 'COMPOSE', 'PRODUIT_NUL', 'CANONIQUE'];
  for (const geste of codes) assert.equal(lireLaPorte(recherche({ geste }))?.geste, geste, geste);
});

test('sans adresse de retour, la porte s’ouvre quand même, sans chemin pour revenir', () => {
  assert.deepEqual(lireLaPorte('?geste=RECO'), { geste: 'RECO', retour: null });
});

test('une adresse de retour qui sort du site, ou du jeu, est oubliée', () => {
  const mauvaises = [
    'https://ailleurs.example/jeu-physique/',   // un autre site
    '//ailleurs.example/jeu-physique/',         // un autre site, sans le protocole
    '/\\ailleurs.example/jeu-physique/',        // le même, avec une barre à l'envers
    'javascript:alert(1)',                      // pas une adresse
    '/',                                        // le site, mais pas le jeu
    '/parent',                                  // la page parent
    '/jeu-physique',                            // sans la barre : ce n'est pas le dossier du jeu
    '/jeu-physiquement/',                       // un dossier qui commence pareil
    '/jeu-physique/../parent',                  // sort du jeu en remontant
    '/jeu-physique/..\\parent',                 // pareil, avec une barre à l'envers
    '/jeu-physique/%2e%2e/parent',              // pareil, les points écrits en code
    ' /jeu-physique/',                          // une espace devant
    'jeu-physique/',                            // un chemin relatif
    '',
  ];
  for (const retour of mauvaises) {
    assert.deepEqual(lireLaPorte(recherche({ geste: 'DIST', retour })), { geste: 'DIST', retour: null }, JSON.stringify(retour));
  }
});

test('une adresse de retour dans le jeu est gardée, avec ses paramètres', () => {
  for (const retour of ['/jeu-physique/', '/jeu-physique/?retour=/', '/jeu-physique/?retour=%2F#liste', '/jeu-physique/index.html']) {
    assert.equal(lireLaPorte(recherche({ geste: 'DIST', retour })).retour, retour, retour);
  }
});

test('des caractères de contrôle glissés dans le retour ne le font pas sortir du site', () => {
  // Le navigateur retire tabulations et retours à la ligne d'une adresse : « /\t/ailleurs » deviendrait « //ailleurs ».
  for (const retour of ['/jeu-physique/\t', '/jeu-physique/\n//ailleurs.example', '/\t/ailleurs.example/jeu-physique/']) {
    assert.equal(lireLaPorte(recherche({ geste: 'DIST', retour })).retour, null, JSON.stringify(retour));
  }
});
