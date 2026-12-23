// test/imports-presents.test.js — après le retrait de l'ancienne appli (23/12/2026, PROCHAINE-TRANCHE.md § 7),
// le serveur, ses outils et la page du parent n'importent aucun fichier absent.
//
// La page des exercices est partie avec ses modules (interface.js, stockage.js, defi.js…). Un import oublié
// vers l'un d'eux ne casserait rien en Node pour la page du parent (elle tourne dans le navigateur) : elle
// s'ouvrirait blanche. Cet essai suit donc, à la main, chaque import relatif depuis chaque point d'entrée, et
// vérifie que chaque fichier atteint existe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const OLYMPIADE = path.resolve(ICI, '..');

// Les imports relatifs d'un module (« from './x.js' », « import('./x.js') »).
const importsDe = (fichier) => [...fs.readFileSync(fichier, 'utf8').matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)]
  .map((m) => m[1] ?? m[2]).filter((s) => s.startsWith('.'));

// Tous les fichiers atteints depuis des points d'entrée ; et ceux qui manquent, avec qui les demande.
function suivre(entrees) {
  const vus = new Set();
  const manquants = [];
  const pile = entrees.map((f) => [f, '(entrée)']);
  while (pile.length) {
    const [f, depuis] = pile.pop();
    if (vus.has(f)) continue;
    vus.add(f);
    if (!fs.existsSync(f)) { manquants.push(`${path.relative(OLYMPIADE, f)} (demandé par ${depuis})`); continue; }
    for (const i of importsDe(f)) pile.push([path.resolve(path.dirname(f), i), path.relative(OLYMPIADE, f)]);
  }
  return { vus, manquants };
}

// Les scripts qu'une page HTML charge depuis le site (« /js/parent.js ») : servis depuis client/.
const scriptsDe = (page) => [...fs.readFileSync(page, 'utf8').matchAll(/<script[^>]*src="\/(js\/[^"]+)"/g)].map((m) => path.join(OLYMPIADE, 'client', m[1]));

test('le serveur et ses outils n’importent aucun fichier absent', () => {
  const outils = fs.readdirSync(path.join(OLYMPIADE, 'outils')).filter((f) => f.endsWith('.js')).map((f) => path.join(OLYMPIADE, 'outils', f));
  const { vus, manquants } = suivre([path.join(OLYMPIADE, 'serveur.js'), ...outils]);
  assert.deepEqual(manquants, []);
  assert.ok(vus.size > 20, `des modules suivis (${vus.size})`);
});

test('la page du parent et la page de connexion n’importent aucun fichier absent', () => {
  const entrees = [...scriptsDe(path.join(OLYMPIADE, 'prive', 'parent.html')), ...scriptsDe(path.join(OLYMPIADE, 'client', 'connexion.html'))];
  assert.ok(entrees.some((f) => f.endsWith('parent.js')), 'la page du parent charge parent.js');
  const { manquants } = suivre(entrees);
  assert.deepEqual(manquants, []);
});

test('la page des exercices et ses modules sont partis ; la page du parent ne charge plus l’écran de saisie', () => {
  for (const parti of ['index.html', 'js/interface.js', 'js/stockage.js', 'js/defi.js', 'js/saisie.js', 'js/trous.js', 'js/tuiles.js', 'js/porte.js', 'js/routage.js', 'js/fiche.js', 'js/ecran-physique.js', 'js/asteroides.js']) {
    assert.equal(fs.existsSync(path.join(OLYMPIADE, 'client', parti)), false, parti);
  }
  const { vus } = suivre(scriptsDe(path.join(OLYMPIADE, 'prive', 'parent.html')));
  assert.ok(![...vus].some((f) => /[\\/](saisie|trous|tuiles|defi)\.js$/.test(f)), 'ni saisie, ni trous, ni tuiles, ni defi');
});
