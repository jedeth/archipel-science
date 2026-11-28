// test/migration.test.js — la progression passe en version 2 sans rien perdre.
//
// Ce que ce test protège : un profil enregistré avant l'extension (version 1,
// ou même sans numéro de version) doit se charger, et l'élève doit retrouver
// EXACTEMENT ce qu'il avait — fenêtres, historique, dragon, défis, niveaux
// ouverts. Les fixtures sont deux profils réels anonymisés : c'est sur eux
// que la promesse « rien ne se perd » se vérifie, pas sur un objet inventé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { migrerProgression, VERSION_PROGRESSION } from '../client/js/migration.js';
import { creerProgression } from '../client/js/adaptatif.js';
import { mettreAJourStade, TOTAL_CATALOGUE } from '../client/js/creature.js';

/** Une copie profonde d'une fixture, pour que chaque test parte du fichier intact. */
function fixture(nom) {
  return JSON.parse(fs.readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8'));
}

/** Les champs que la migration AJOUTE ; tout le reste doit être intact. */
const AJOUTS_RACINE = ['version', 'physique', 'routage_en_cours', 'validees', 'niveauxOuverts', 'creature', 'defis', 'sessions'];

/**
 * La progression migrée, débarrassée de ce que la migration ajoute : les
 * champs nouveaux à la racine, et `forme` sur chaque tentative et chaque
 * ligne d'historique. Comparée à l'original, elle doit être identique.
 */
function sansLesAjouts(p, original) {
  const copie = JSON.parse(JSON.stringify(p));
  for (const champ of AJOUTS_RACINE) if (!(champ in original)) delete copie[champ];
  delete copie.version;
  for (const c of Object.values(copie.competences)) for (const t of c.tentatives) delete t.forme;
  for (const t of copie.historique) delete t.forme;
  return copie;
}

for (const nom of ['progression-v1-eleve.json', 'progression-v1-parent.json']) {
  test(`${nom} : migrée en version ${VERSION_PROGRESSION}, rien de perdu`, () => {
    const original = fixture(nom);
    const migree = migrerProgression(fixture(nom));
    assert.equal(migree.version, VERSION_PROGRESSION);
    assert.deepEqual(migree.physique, {});
    assert.equal(migree.routage_en_cours, null);
    assert.deepEqual(migree.validees, {}); // tranche 18 : le champ naît vide, le rattrapage se fait au chargement
    // Chaque tentative et chaque ligne d'historique sont des formes nues.
    for (const c of Object.values(migree.competences)) for (const t of c.tentatives) assert.equal(t.forme, 'nue');
    for (const t of migree.historique) assert.equal(t.forme, 'nue');
    // Tout ce qui existait est encore là, à l'identique.
    const originalSansVersion = { ...original };
    delete originalSansVersion.version;
    assert.deepEqual(sansLesAjouts(migree, original), originalSansVersion);
  });

  test(`${nom} : le stade du dragon ne descend pas quand le catalogue grandit (vingt gestes depuis la tranche 12)`, () => {
    const migree = migrerProgression(fixture(nom));
    const avant = migree.creature.stade;
    assert.equal(TOTAL_CATALOGUE, 20);
    const { stade, evolue } = mettreAJourStade(migree);
    assert.ok(stade >= avant, `${stade} < ${avant}`);
    assert.equal(evolue, false); // la migration ne fait pas évoluer : rien de nouveau n'a été maîtrisé
  });
}

test('le profil parent garde ses sept compétences, ses 91 items, son stade 3 et ses défis', () => {
  const migree = migrerProgression(fixture('progression-v1-parent.json'));
  assert.equal(Object.keys(migree.competences).length, 7);
  assert.equal(migree.historique.length, 91);
  assert.equal(migree.creature.stade, 3);
  assert.equal(migree.defis.records['3'].justes, 8);
  assert.deepEqual(migree.niveauxOuverts, [1, 2, 3, 4]);
});

test('idempotente : migrer deux fois donne exactement le même objet', () => {
  const une = migrerProgression(fixture('progression-v1-parent.json'));
  const deux = migrerProgression(JSON.parse(JSON.stringify(une)));
  assert.equal(JSON.stringify(deux), JSON.stringify(une));
});

test('travaille sur place et renvoie le même objet', () => {
  const p = fixture('progression-v1-eleve.json');
  assert.equal(migrerProgression(p), p);
  assert.equal(p.version, VERSION_PROGRESSION);
});

test('un profil vierge est déjà en version 2, et la migration n’y change rien', () => {
  const neuf = creerProgression();
  assert.equal(neuf.version, VERSION_PROGRESSION);
  assert.deepEqual(neuf.physique, {});
  assert.equal(neuf.routage_en_cours, null);
  assert.equal(JSON.stringify(migrerProgression(JSON.parse(JSON.stringify(neuf)))), JSON.stringify(neuf));
});

test('appel direct : une progression des premières tranches, sans version, sans creature, sans defis, sans niveauxOuverts (le chargement est testé dans stockage.test.js)', () => {
  const ancienne = { modifieLe: null, nomApp: 'Vieille', serie: 2, competences: { DIST: { tentatives: [{ juste: true, code: null, temps: 1000 }] } }, historique: [], sessions: [] };
  const migree = migrerProgression(ancienne);
  assert.equal(migree.version, VERSION_PROGRESSION);
  assert.deepEqual(migree.creature, { nom: null, stade: 0 });
  assert.deepEqual(migree.defis, { records: {}, parties: [] });
  assert.deepEqual(migree.niveauxOuverts, [1]);
  // La tentative sans date ni mode reçoit `forme`, et rien d'autre.
  assert.deepEqual(migree.competences.DIST.tentatives[0], { juste: true, code: null, temps: 1000, forme: 'nue' });
});

test('une tentative déjà habillée garde sa forme', () => {
  const p = { version: 2, competences: { G_CARRE: { tentatives: [{ juste: true, code: null, temps: 1, forme: 'habillee', modele: 'chute_libre' }] } }, historique: [], sessions: [] };
  assert.equal(migrerProgression(p).competences.G_CARRE.tentatives[0].forme, 'habillee');
});

test('ce qui n’est pas une progression est rendu tel quel', () => {
  assert.equal(migrerProgression(null), null);
  assert.equal(migrerProgression(undefined), undefined);
  const texte = 'pas un objet';
  assert.equal(migrerProgression(texte), texte);
  assert.deepEqual(migrerProgression({}), {}); // ni competences ni historique : estProgression refusera
});

// ── Tranche 18 : `validees`, les étapes dorées de la carte ──────────────────
test('validees : créé vide s’il manque, jamais touché s’il existe (une étape dorée le reste)', () => {
  const ancienne = fixture('progression-v1-parent.json');
  assert.equal('validees' in ancienne, false, 'la fixture date d’avant la tranche 18');
  assert.deepEqual(migrerProgression(ancienne).validees, {});
  const doree = { ...fixture('progression-v1-eleve.json'), validees: { DIST: '2026-11-27T10:00:00.000Z', CODE_D_UNE_AUTRE_VERSION: 'x' } };
  assert.deepEqual(migrerProgression(doree).validees, { DIST: '2026-11-27T10:00:00.000Z', CODE_D_UNE_AUTRE_VERSION: 'x' });
});
