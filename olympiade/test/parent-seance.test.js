// test/parent-seance.test.js — la page du parent montre « Ma séance » (tranche E4, 11/12/2026 ;
// conception docs/superpowers/specs/2026-12-11-e4-page-parent-design.md, § 1).
// La page elle-même se vérifie dans le navigateur (le banc de la tranche) ; ici, ce que Node peut
// voir : la migration garde les réponses de la séance, la page porte la section, parent.js ne
// lit que ce qui est servi, et les libellés se trouvent sans se laisser tromper.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enregistrerTentative } from '../../commun/adaptatif.js';
import { creerProgression } from '../client/js/adaptatif.js';
import { migrerProgression } from '../client/js/migration.js';
import { libelleDansLesTables } from '../client/js/suivi.js';
import { TITRES_DU_JEU } from '../../commun/titres-du-jeu.js';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

test('la migration garde les réponses de « Ma séance » (ce que la page du parent relit)', () => {
  const p = creerProgression();
  enregistrerTentative(p, { gabarit: 'vec-somme', coefficients: {}, competences: ['vec-somme'], mode: 'tuiles' }, { juste: true, code: null }, 4000, '2026-12-11T08:00:00.000Z');
  const migree = migrerProgression(JSON.parse(JSON.stringify(p)));
  assert.equal(migree.competences['vec-somme'].tentatives.length, 1);
  assert.equal(migree.historique.at(-1).gabarit, 'vec-somme');
});

test('la page du parent porte la section « Ma séance », sous le résumé et avant le suivi', () => {
  const html = lire('../prive/parent.html');
  for (const id of ['seance', 'seance-bilan', 'seance-competences']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.ok(html.indexOf('id="resume"') < html.indexOf('id="seance"'));
  assert.ok(html.indexOf('id="seance"') < html.indexOf('id="suivi"'));
  assert.match(html, /<h2>Ma séance<\/h2>/);
});

test('parent.js ne lit que ce qui est servi : ses voisins et commun/, jamais les fichiers du jeu', () => {
  // [\s\S]*? : n'importe quels caractères, retours à la ligne compris, le moins possible. Un import
  // écrit sur plusieurs lignes (celui de suivi.js) doit être vu lui aussi (relecture d'E4, M2).
  const imports = [...lire('../client/js/parent.js').matchAll(/^import\s[\s\S]*?\sfrom\s+'([^']+)';/gm)].map((m) => m[1]);
  assert.ok(imports.length > 5);
  assert.ok(imports.includes('./suivi.js'), 'l’import de suivi.js, écrit sur plusieurs lignes, est vu');
  for (const chemin of imports) assert.match(chemin, /^\.\/[a-z-]+\.js$|^\.\.\/\.\.\/\.\.\/commun\/[a-z-]+\.js$/, chemin);
});

test('les noms de la séance sont dans commun/titres-du-jeu.js : chaque compétence nommée, avec son programme', () => {
  const seance = TITRES_DU_JEU.seance;
  const ids = Object.keys(seance);
  // Les neuf de vecteurs, puis, depuis la séance commune (20/12/2026), les quatorze du calcul de 4e
  // et les douze du CE2.
  assert.equal(ids.filter((id) => seance[id].programme?.cle === 'vecteurs').length, 9);
  assert.equal(ids.filter((id) => seance[id].programme?.cle === 'quatrieme').length, 14);
  assert.equal(ids.filter((id) => seance[id].programme?.cle === 'ce2').length, 12);
  for (const [id, c] of Object.entries(seance)) {
    assert.match(c.nom, /\S/, id);
    // Des cases, sauf « aff-nature » (23/12/2026) : proportionnelle, affine, ou ni l'une ni l'autre se choisit.
    assert.ok(c.facons.includes('trous') || (id === 'aff-nature' && c.facons.includes('chasse')), id);
    assert.ok(Object.keys(c.erreurs).length > 0, id);
    assert.match(c.programme.nom, /\S/, id);
  }
});

test('libelleDansLesTables : la première table qui a ce code en propre, sinon le code lui-même', () => {
  const vecteurs = { SIGNE: 'A − B au lieu de B − A' };
  const appli = { CALCUL: 'erreur de calcul (sans nom)', SIGNE: 'autre chose' };
  assert.equal(libelleDansLesTables('SIGNE', vecteurs, appli), 'A − B au lieu de B − A');
  assert.equal(libelleDansLesTables('CALCUL', vecteurs, appli), 'erreur de calcul (sans nom)');
  assert.equal(libelleDansLesTables('INCONNU', vecteurs, appli), 'INCONNU');
  // Un code venu d'un fichier retouché ne va pas chercher ce qu'un objet hérite.
  assert.equal(libelleDansLesTables('constructor', vecteurs, appli), 'constructor');
  assert.equal(libelleDansLesTables('__proto__', vecteurs), '__proto__');
  assert.equal(libelleDansLesTables(null, vecteurs), 'null');
});

test('les deux notes disent les limites qui les concernent (relecture d’E4, M6)', () => {
  const html = lire('../prive/parent.html');
  // Le texte de la note qui suit un titre donné.
  const noteApres = (titre) => html.slice(html.indexOf(titre)).match(/<p class="note">([^<]*)<\/p>/)[1];
  const seance = noteApres('<h2>Ma séance');
  const suivi = noteApres('<h2>Suivi');
  for (const note of [seance, suivi]) assert.match(note, /200 derniers exercices/);
  // Une compétence d'algèbre se réinitialise seule ; un vecteur, seulement avec « Tout réinitialiser ».
  assert.match(suivi, /Une compétence réinitialisée repart de zéro/);
  assert.doesNotMatch(seance, /Une compétence réinitialisée/);
  assert.match(seance, /« Tout réinitialiser »/);
});
