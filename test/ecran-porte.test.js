// test/ecran-porte.test.js — la porte de la carte sur la page de jeu (tranche 18).
//
// La page se vérifie à l'œil (captures à 390 px, clair et sombre). Ce fichier garde
// ce qui se casse sans se voir, en lisant les fichiers comme des textes, à la manière
// de onglets.test.js :
//   - les boutons de retour à la carte existent, cachés au départ, et ce sont des
//     BOUTONS : un lien quitterait la page sans attendre la sauvegarde, et l'étape
//     qu'on vient de valider ne serait pas dorée à l'arrivée ;
//   - l'algèbre n'a plus de verrou : plus aucun bouton « à ouvrir d'abord », plus de
//     niveau « verrouillé » ;
//   - le stade du dragon et les compétences validées se mettent à jour ensemble, par
//     une seule fonction : un appel oublié, et une étape resterait grise sur la carte.
// Le tri de l'adresse (quel geste, quel retour) est testé dans porte.test.js ; le
// tirage hors sentier et `validees`, dans adaptatif.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lire = (chemin) => fs.readFileSync(new URL(`../client/${chemin}`, import.meta.url), 'utf8');
const page = lire('index.html');
const ecran = lire('js/interface.js');
const style = lire('style.css');

/** Le morceau de la page qui commence à `debut` et finit à la première `fin` qui suit. */
function morceau(debut, fin) {
  const i = page.indexOf(debut);
  assert.ok(i >= 0, `la page contient ${debut}`);
  return page.slice(i, page.indexOf(fin, i));
}

/** Combien de fois `motif` apparaît dans `texte`. */
const compter = (texte, motif) => texte.split(motif).length - 1;

test('le bandeau de l’atelier porte le retour à la carte : un bouton, caché au départ', () => {
  const bandeau = morceau('<p id="atelier-actif"', '</p>');
  assert.match(bandeau, /<button type="button" id="retour-carte" hidden>Revenir à la carte<\/button>/);
  assert.match(bandeau, /<button type="button" id="quitter-atelier">/, 'on peut toujours quitter l’atelier');
});

test('le bilan propose le retour à la carte : un bouton caché au départ, à côté de « Encore une série »', () => {
  const bilan = morceau('<div id="bilan"', '</div>');
  assert.match(bilan, /<button type="button" id="bilan-carte" class="secondaire" hidden>Revenir à la carte<\/button>/);
  assert.match(bilan, /<p id="bilan-etape" hidden>/);
  assert.match(bilan, /<button type="button" id="encore" class="principal">Encore une série<\/button>/);
});

test('aucun LIEN ne ramène à la carte depuis l’écran de jeu : le retour attend la sauvegarde', () => {
  const jeu = morceau('<section id="ecran-jeu"', '</section>');
  assert.equal(compter(jeu, '<a '), 0);
  assert.equal(compter(page, 'id="retour-carte"'), 1);
  assert.equal(compter(page, 'id="bilan-carte"'), 1);
  // Et le retour attend bien la sauvegarde avant de changer de page.
  const retour = ecran.slice(ecran.indexOf('async function revenirALaCarte'));
  assert.ok(retour.indexOf('sauvegardeEnCours') > 0 && retour.indexOf('sauvegardeEnCours') < retour.indexOf('location.href'), 'la sauvegarde d’abord, la navigation ensuite');
});

test('plus de verrou en algèbre : ni bouton « à ouvrir d’abord », ni niveau « verrouillé »', () => {
  // (Le mot seul ne suffit pas : un commentaire parle d'un téléphone « déverrouillé ».)
  for (const texte of ['ouvrir d’abord', 'ouvrir d\'abord', '(verrouillé)', '\'verrouille\'']) {
    assert.equal(compter(ecran, texte), 0, `interface.js ne dit plus « ${texte} »`);
  }
  assert.equal(compter(style, 'verrouille'), 0, 'style.css n’a plus de classe pour un niveau verrouillé');
  assert.equal(compter(ecran, 'plus loin sur le sentier'), 1, 'la Carte dit seulement que le niveau est plus loin');
});

test('le dragon et les compétences validées se mettent à jour ensemble, par mettreAJourAcquis', () => {
  // Un seul appel direct de chacun : celui de mettreAJourAcquis. Partout ailleurs, la page passe par elle.
  assert.equal(compter(ecran, 'mettreAJourStade('), 1);
  assert.equal(compter(ecran, 'noterValidees('), 1);
  const corps = ecran.slice(ecran.indexOf('function mettreAJourAcquis('));
  const fin = corps.indexOf('\n}\n');
  assert.ok(corps.slice(0, fin).includes('mettreAJourStade(') && corps.slice(0, fin).includes('noterValidees('));
  // Chargement, conflit de sauvegarde, réponse, étape de physique, conflit du défi, import : six endroits.
  assert.equal(compter(ecran, 'mettreAJourAcquis(etat.progression)'), 6);
});

test('la porte est lue au démarrage, et l’aperçu du parent ne l’ouvre pas', () => {
  assert.match(ecran, /import \{ lireLaPorte \} from '\.\/porte\.js';/);
  assert.match(ecran, /etat\.apercu \? null : lireLaPorte\(location\.search\)/);
});
