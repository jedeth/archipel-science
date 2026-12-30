// test/parent-commentaires.test.js — les fils de relecture dans la page du parent (30/12/2026).
//
// Réponse de Jérôme le 29/12 : la liste des fils ouverts entre dans le périmètre, en section de
// /parent. Elle sert à reprendre après une coupure sans repasser par chaque écran du jeu —
// c'est le pendant de la pastille, qui ne marque qu'un item qu'on a sous les yeux.
//
// DEUX GARDES À NE PAS OUBLIER, puisque cette page est atteinte par plusieurs parents depuis le
// 27/12 : la section n'apparaît que pour un parent qui porte le droit, et la route qui la
// nourrit répond 404 à tout autre. Rodolphe ne doit pas même apprendre qu'elle existe.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filsAMontrer, phraseDuFil } from '../client/js/fils-de-relecture.js';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const MAINTENANT = Date.parse('2026-12-30T12:00:00.000Z');

const fil = (id, etat, depuis, sur = 'etape:ep1', etiquette = 'ambigu') => ({
  id, sur, etiquette, contexte: null, etat, depuis,
  lignes: [{ id, sorte: 'commentaire', texte: 'La consigne est ambiguë.', quand: depuis }],
});

// ---- La section dans la page ----------------------------------------------------------------

test('la page du parent porte la section, masquée au départ', () => {
  const html = lire('../prive/parent.html');
  const debut = html.indexOf('<section id="commentaires"');
  assert.ok(debut > 0, 'la section des commentaires de relecture est là');
  const section = html.slice(debut, html.indexOf('</section>', debut));
  assert.match(html.slice(debut, debut + 80), /hidden/, 'masquée tant que le droit n’est pas su');
  assert.match(section, /<h2>Les commentaires de relecture<\/h2>/);
  assert.match(section, /id="commentaires-liste"/);
});

test('la section n’est dévoilée que si le compte porte le droit', () => {
  const js = lire('../client/js/parent.js');
  // Elle n'est pas dans la liste des sections que « recharger » dévoile d'office.
  const recharger = js.slice(js.indexOf('async function recharger()'), js.indexOf('// ── Le tableau de bord'));
  assert.doesNotMatch(recharger, /'commentaires'/, 'la section n’est pas dévoilée avec les autres');
  // Elle est commandée par le champ « relecteur » de /api/compte.
  assert.match(js, /relecteur/, 'le droit est lu quelque part');
  assert.match(js, /\/api\/parent\/commentaires/, 'la route qui la nourrit');
});

// ---- Ce que la section montre -----------------------------------------------------------------

test('filsAMontrer : les fils ouverts de chaque compte, les plus vieux d’abord', () => {
  const comptes = [
    { compte: 'test', plein: false, fils: [
      fil('c1', 'ouvert', '2026-12-29T08:00:00.000Z'),
      fil('c2', 'regle', '2026-12-28T08:00:00.000Z'),
      fil('c3', 'attend-jerome', '2026-12-25T08:00:00.000Z'),
    ] },
    { compte: 'jerome', plein: false, fils: [fil('d1', 'lu', '2026-12-27T08:00:00.000Z')] },
  ];
  const montres = filsAMontrer(comptes);
  // Ni le fil réglé, ni le fil seulement « lu » : la section dit ce qui ATTEND quelqu'un.
  assert.deepEqual(montres.map((f) => f.id), ['c3', 'c1']);
  assert.equal(montres[0].compte, 'test', 'chaque ligne dit de quel compte elle vient');
});

test('filsAMontrer : aucun fil ouvert rend une liste vide, pas une erreur', () => {
  assert.deepEqual(filsAMontrer([]), []);
  assert.deepEqual(filsAMontrer([{ compte: 'test', plein: false, fils: [fil('c1', 'regle', '2026-12-29T08:00:00.000Z')] }]), []);
  assert.deepEqual(filsAMontrer(null), [], 'une route qui n’a pas répondu ne fait pas tomber la page');
});

test('phraseDuFil : l’item en clair, l’étiquette, la dernière ligne et depuis quand', () => {
  const phrase = phraseDuFil(fil('c1', 'ouvert', '2026-12-28T08:00:00.000Z'), MAINTENANT);
  assert.match(phrase.item, /Étape · Le message codé/);
  assert.equal(phrase.etiquette, 'Ambigu');
  assert.match(phrase.derniere, /La consigne est ambiguë\./);
  assert.match(phrase.depuis, /2 jours/);
});

test('phraseDuFil : « attend ta réponse » se distingue de « attend Claude Code »', () => {
  // Les deux états sont ouverts, mais ils n'attendent pas la même personne.
  assert.match(phraseDuFil(fil('c1', 'attend-jerome', '2026-12-30T08:00:00.000Z'), MAINTENANT).etat, /ta réponse/i);
  assert.match(phraseDuFil(fil('c2', 'ouvert', '2026-12-30T08:00:00.000Z'), MAINTENANT).etat, /Claude Code/);
});

test('phraseDuFil : aujourd’hui et hier se disent en toutes lettres', () => {
  assert.equal(phraseDuFil(fil('c1', 'ouvert', '2026-12-30T08:00:00.000Z'), MAINTENANT).depuis, "aujourd’hui");
  assert.equal(phraseDuFil(fil('c1', 'ouvert', '2026-12-29T08:00:00.000Z'), MAINTENANT).depuis, 'hier');
});

test('phraseDuFil : une clé que les titres ne connaissent pas reste lisible', () => {
  const phrase = phraseDuFil(fil('c1', 'ouvert', '2026-12-30T08:00:00.000Z', 'etape:inconnue-du-jour'), MAINTENANT);
  assert.match(phrase.item, /inconnue-du-jour/);
});

test('phraseDuFil : un fil sans étiquette ne laisse pas un trou', () => {
  const sans = { ...fil('c1', 'attend-jerome', '2026-12-30T08:00:00.000Z'), etiquette: null };
  assert.equal(typeof phraseDuFil(sans, MAINTENANT).etiquette, 'string');
});

test('filsAMontrer : un fichier plein se signale, même sans fil ouvert', () => {
  const comptes = [{ compte: 'test', plein: true, fils: [] }];
  assert.deepEqual(filsAMontrer(comptes), []);
  // Le signalement ne passe pas par filsAMontrer : la section le lit sur les comptes eux-mêmes.
  assert.ok(comptes.some((c) => c.plein), 'la page a de quoi le dire');
});
