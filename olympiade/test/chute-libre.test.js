// test/chute-libre.test.js — le modèle « chute libre » (client/donnees/chute_libre.js).
//
// Ce que ce test protège : le fichier est écrit à la main, par un professeur
// peut-être. Une option sans message, deux bonnes réponses, une ancre de
// fiche qui n'existe pas ou un gabarit mal orthographié casseraient un
// exercice en silence, devant l'élève. On le vérifie ici, avant lui.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHUTE_LIBRE } from '../client/donnees/chute_libre.js';
import { GABARITS_PHYSIQUE } from '../client/js/gabarits-physique.js';
import { gesteParCode, gestesDuModele } from '../client/js/graphe.js';

/** Les ancres que la fiche sait ouvrir : une par loi, et le tableau des grandeurs. */
const ANCRES = new Set([...CHUTE_LIBRE.fiche.lois.map((l) => l.ancre), 'unites']);

test('les gestes du modèle sont ceux que le registre rattache à la chute libre', () => {
  for (const code of CHUTE_LIBRE.gestes) assert.ok(gesteParCode(code).modeles.includes('chute_libre'), code);
  for (const code of CHUTE_LIBRE.gestes) assert.ok(gestesDuModele('chute_libre').includes(code), code);
});

test('les quatre exercices de l’étape 3, chacun avec une donnée, une question, une vérification', () => {
  assert.deepEqual(Object.keys(CHUTE_LIBRE.exercices), ['E1_TEMPS_DE_CHUTE', 'E2_VITESSE_IMPACT', 'E3_HAUTEUR', 'E4_VITESSE_APRES_T']);
  for (const [id, e] of Object.entries(CHUTE_LIBRE.exercices)) {
    assert.ok(['h', 't'].includes(e.donnee), id);
    for (const champ of ['titre', 'question', 'verification']) assert.ok(typeof e[champ] === 'string' && e[champ].length > 0, `${id}.${champ}`);
    assert.ok(e.etapes.length >= 3, id);
  }
});

test('chaque étape de lecture : une seule bonne option, des ids et des écritures distincts, un message par erreur', () => {
  for (const [id, e] of Object.entries(CHUTE_LIBRE.exercices)) {
    for (const etape of e.etapes.filter((x) => x.type === 'lecture')) {
      const nom = `${id} ${etape.code}`;
      assert.ok(['LOI', 'GRANDEUR', 'UNITE'].includes(etape.code), nom);
      assert.ok(ANCRES.has(etape.ancre), `${nom} : ancre ${etape.ancre} inconnue de la fiche`);
      assert.ok(etape.question && etape.explication, nom);
      assert.equal(etape.options.filter((o) => o.code === null).length, 1, `${nom} : une seule bonne option`);
      assert.equal(new Set(etape.options.map((o) => o.id)).size, etape.options.length, `${nom} : ids distincts`);
      assert.equal(new Set(etape.options.map((o) => o.html)).size, etape.options.length, `${nom} : écritures distinctes`);
      for (const o of etape.options.filter((x) => x.code !== null)) {
        assert.ok(CHUTE_LIBRE.erreurs_lecture[o.code], `${nom} : code ${o.code} absent de erreurs_lecture`);
        assert.ok(typeof o.message === 'string' && o.message.length > 0, `${nom} ${o.id} : un message`);
      }
    }
  }
});

test('chaque étape de geste cite un gabarit existant, du geste annoncé, et un rôle connu', () => {
  for (const [id, e] of Object.entries(CHUTE_LIBRE.exercices)) {
    for (const etape of e.etapes.filter((x) => x.type === 'geste')) {
      const g = GABARITS_PHYSIQUE.find((x) => x.id === etape.gabarit);
      assert.ok(g, `${id} : gabarit ${etape.gabarit} inconnu`);
      assert.ok(g.habille, `${id} ${g.id} : une étape d’exercice est en forme habillée`);
      assert.deepEqual(g.competences, [etape.geste], `${id} ${g.id} : le gabarit entraîne ${etape.geste}`);
      assert.ok(CHUTE_LIBRE.gestes.includes(etape.geste), `${id} : ${etape.geste} est un geste du modèle`);
      assert.ok(['isoler', 'calculer', 'convertir'].includes(etape.role), `${id} : rôle ${etape.role}`);
      assert.ok(etape.question, id);
    }
  }
});

test('décisions du 09/11 : le calcul de t et de v sous « isoler sous un carré », celui de la hauteur sous « manier un carré »', () => {
  const calcul = (id) => CHUTE_LIBRE.exercices[id].etapes.find((x) => x.role === 'calculer').geste;
  assert.equal(calcul('E1_TEMPS_DE_CHUTE'), 'G_ISOLER_CARRE');
  assert.equal(calcul('E2_VITESSE_IMPACT'), 'G_ISOLER_CARRE');
  assert.equal(calcul('E3_HAUTEUR'), 'G_CARRE');
});

test('E2 : les lois justes d’un autre chemin ne sont jamais proposées comme fausses', () => {
  const loi = CHUTE_LIBRE.exercices.E2_VITESSE_IMPACT.etapes.find((x) => x.code === 'LOI');
  const ecritures = loi.options.map((o) => o.html);
  assert.ok(!ecritures.includes('v = g·t'));
  assert.ok(!ecritures.includes('z = ½·g·t²'));
});

test('les situations : une plage de hauteurs réaliste et deux phrases à trou', () => {
  assert.ok(CHUTE_LIBRE.situations.length >= 6);
  for (const s of CHUTE_LIBRE.situations) {
    assert.ok(s.hauteur_min >= 2 && s.hauteur_max <= 120 && s.hauteur_min < s.hauteur_max, s.id);
    assert.ok(s.hauteur.includes('{h}'), s.id);
    assert.ok(s.duree.includes('{t}'), s.id);
  }
});

test('la fiche : trois lois, la troisième avec son calcul, et les quatre grandeurs des exercices', () => {
  const { fiche } = CHUTE_LIBRE;
  assert.deepEqual(fiche.lois.map((l) => l.ecriture), ['v = g·t', 'z = ½·g·t²', 'v² = 2·g·z']);
  assert.equal(fiche.lois[2].calcul.length, 3);
  assert.deepEqual(fiche.grandeurs.map((g) => g.lettre), ['t', 'z', 'v', 'g']);
  assert.ok(fiche.hypotheses.length >= 3 && fiche.ordres_de_grandeur.length >= 3 && fiche.galilee.length >= 1);
});
