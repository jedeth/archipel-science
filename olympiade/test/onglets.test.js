// test/onglets.test.js — les onglets de la page de jeu et leurs écrans (client/index.html).
//
// La page elle-même se vérifie à l'œil (captures à 390 px). Ce fichier garde ce qui se
// casse sans se voir : un onglet sans écran, un écran en double, et la porte du jeu de
// sciences (27/11/2026), qui doit rester cachée tant que le serveur n'a pas dit qu'il a
// le jeu, et dont le lien doit donner au jeu une adresse de retour qu'il accepte.
//
// On lit le fichier HTML comme un texte : pas de navigateur ici, pas de dépendance.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync(new URL('../client/index.html', import.meta.url), 'utf8');

/** Le morceau de la page entre <nav class="onglets"> et </nav>. */
const barre = page.slice(page.indexOf('<nav class="onglets"'), page.indexOf('</nav>'));

/** Les boutons d'onglet, dans l'ordre : [{ ecran, cache, nom }]. */
const onglets = [...barre.matchAll(/<button type="button" data-ecran="([a-z]+)" aria-pressed="(?:true|false)"( hidden)?>([^<]+)<\/button>/g)]
  .map(([, ecran, cache, nom]) => ({ ecran, cache: Boolean(cache), nom }));

test('les onglets, dans l’ordre : le jeu de sciences après la Carte', () => {
  assert.deepEqual(onglets.map((o) => o.nom), ['Jouer', 'Problèmes', 'Carte', 'Jeu de sciences', 'Gestes', 'Réglages']);
});

test('chaque onglet a son écran, une seule fois', () => {
  for (const { ecran } of onglets) {
    const trouves = page.split(`<section id="ecran-${ecran}" class="ecran"`).length - 1;
    assert.equal(trouves, 1, `écran de l’onglet « ${ecran} »`);
  }
});

test('un seul écran est montré au départ : le jeu', () => {
  const sections = [...page.matchAll(/<section id="ecran-([a-z]+)" class="ecran"( hidden)?>/g)];
  assert.deepEqual(sections.filter(([, , cache]) => !cache).map(([, nom]) => nom), ['jeu']);
});

test('l’onglet Jeu de sciences est caché au départ : interface.js le montre si le serveur a le jeu', () => {
  assert.deepEqual(onglets.filter((o) => o.cache).map((o) => o.ecran), ['sciences']);
});

test('l’écran Jeu de sciences mène au jeu avec une adresse de retour du même site', () => {
  const debut = page.indexOf('<section id="ecran-sciences"');
  const ecran = page.slice(debut, page.indexOf('</section>', debut));
  const liens = [...ecran.matchAll(/href="([^"]+)"/g)].map(([, adresse]) => adresse);
  assert.deepEqual(liens, ['/jeu-physique/?retour=/exercices']);
  // Le jeu n'accepte qu'un chemin du même site : une seule barre au début (src/lib/retour.js, dans son dépôt).
  const retour = new URL(liens[0], 'https://exemple.test').searchParams.get('retour');
  assert.ok(retour.startsWith('/') && !retour.startsWith('//') && !retour.includes('\\'));
});

test('l’écran Jeu de sciences nomme les six îles de la carte, dans l’ordre où le jeu les range', () => {
  const debut = page.indexOf('<section id="ecran-sciences"');
  const ecran = page.slice(debut, page.indexOf('</section>', debut));
  const iles = [...ecran.matchAll(/<li><strong>([^<]+)<\/strong>/g)].map(([, nom]) => nom);
  // La liste recopie celle du jeu (src/carte/monde.js, dans son dépôt). La sixième île,
  // « Les parenthèses », est arrivée avec la livraison 2 de la tranche 18.
  assert.deepEqual(iles, ['Le ressort', 'La mesure', 'La vague', 'L’eau', 'Le laboratoire', 'Les parenthèses']);
});

test('l’écran Jeu de sciences dit où est gardé ce qu’on gagne : cinq îles sur l’appareil, les parenthèses dans le compte', () => {
  const debut = page.indexOf('<section id="ecran-sciences"');
  const ecran = page.slice(debut, page.indexOf('</section>', debut));
  // Les cinq premières îles gardent leurs gains sur l'appareil ; la sixième lit le compte.
  // Une seule phrase « gardé sur cet appareil » pour tout serait devenue fausse, et les
  // deux phrases échangées aussi : on regarde donc phrase par phrase qui va avec quoi.
  const phrases = ecran.replace(/<[^>]+>/g, ' ').split(/(?<=\.)\s+/);
  const appareil = phrases.filter((phrase) => phrase.includes('cet appareil'));
  const compte = phrases.filter((phrase) => phrase.includes('ton compte'));
  assert.equal(appareil.length, 1, 'une phrase parle de l’appareil');
  assert.equal(compte.length, 1, 'une phrase parle du compte');
  assert.match(appareil[0], /cinq premières îles/);
  assert.doesNotMatch(appareil[0], /parenthèses/);
  assert.match(appareil[0], /pas sur un autre/, 'elle dit ce que cela change : ailleurs, on ne le retrouve pas');
  assert.match(compte[0], /parenthèses/);
  assert.doesNotMatch(compte[0], /cinq premières îles/);
  assert.match(compte[0], /te suivent partout/);
});
