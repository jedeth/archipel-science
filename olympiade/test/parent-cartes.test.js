// test/parent-cartes.test.js — la page du parent mène aux cartes du jeu (15/12/2026).
// La planche de relecture est l'écran « #ocean-cartes » du jeu : aucun bouton du jeu n'y mène,
// c'est la page du parent qui y conduit. Les cartes à imprimer restent à côté.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

// La section « Les cartes du jeu », de son ouverture à sa fermeture.
function laSection(html) {
  const debut = html.indexOf('<section id="cartes-a-imprimer">');
  assert.ok(debut > 0, 'la section des cartes est là');
  return html.slice(debut, html.indexOf('</section>', debut));
}

test('la page du parent porte un lien vers la planche de relecture, dans la section des cartes', () => {
  const section = laSection(lire('../prive/parent.html'));
  assert.match(section, /<h2>Les cartes du jeu<\/h2>/);
  const lien = section.match(/<a id="planche-des-cartes" href="([^"]+)"([^>]*)>([^<]+)<\/a>/);
  assert.ok(lien, 'le lien de la planche');
  const [, adresse, attributs, texte] = lien;
  // Le jeu, servi sous /jeu-physique/, avec son adresse de retour (sans elle, le serveur
  // redirige) et l'écran de la planche après le « # », que le jeu lit au chargement.
  assert.equal(adresse, '/jeu-physique/?retour=/exercices#ocean-cartes');
  assert.match(attributs, /target="_blank"/);
  assert.match(attributs, /rel="noopener"/);
  assert.equal(texte, 'Ouvrir la planche de relecture');
});

test('les cartes à imprimer restent dans la même section, après la planche', () => {
  const section = laSection(lire('../prive/parent.html'));
  assert.ok(section.indexOf('#ocean-cartes') < section.indexOf('/jeu-physique/imprimer-les-cartes.html'));
});

test('la section des cartes ne se cache pas : elle ne dépend d’aucun enfant', () => {
  assert.doesNotMatch(lire('../prive/parent.html'), /<section id="cartes-a-imprimer"[^>]*hidden/);
});
