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

// ── Relecture de la tranche 18 ───────────────────────────────────────────────
// Le comportement lui-même est prouvé ailleurs : la réunion des étapes dorées dans
// adaptatif.test.js et stockage.test.js, l'écran par le banc de captures (conflit
// provoqué, réseau ralenti, adresse relue). Ici, on garde seulement les branchements
// de la page, qui se déferaient sans qu'aucun de ces tests ne le voie.

/** Le corps d'une fonction de interface.js, de sa déclaration à la première accolade fermante en début de ligne. */
function corpsDe(declaration) {
  const i = ecran.indexOf(declaration);
  assert.ok(i >= 0, `interface.js contient ${declaration}`);
  return ecran.slice(i, ecran.indexOf('\n}\n', i));
}

test('relecture T18 : après un conflit, la page renvoie les étapes dorées que le serveur n’a pas', () => {
  // Depuis la tranche E2, la version reprise porte aussi la réponse que la page vient de donner
  // (stockage.js y réunit les réponses) : elle est renvoyée à chaque conflit, sans condition.
  const envoi = corpsDe('async function envoyerProgression()');
  const reprise = envoi.indexOf('etat.progression = e.progressionServeur');
  const renvoi = envoi.indexOf('await stockage.enregistrer(etat.progression).catch(', reprise);
  assert.ok(reprise > 0 && renvoi > reprise, 'on reprend la version du serveur, PUIS on la lui renvoie complétée');
  assert.doesNotMatch(envoi.slice(reprise, renvoi), /\bif \(/, 'le renvoi n’attend aucune condition');
});

test('relecture T18 : un import garde les étapes dorées de la progression qu’il remplace', () => {
  const reunion = ecran.indexOf('reunirValidees(importee, etat.progression)');
  const remplacement = ecran.indexOf('etat.progression = importee');
  assert.ok(reunion > 0 && remplacement > reunion, 'la réunion se fait avant le remplacement');
});

test('relecture T18 : le retour à la carte ne se lance qu’une fois, et le dit pendant l’attente', () => {
  const retour = corpsDe('async function revenirALaCarte()');
  assert.match(retour, /retourCarteEnCours\) return/);
  assert.ok(retour.indexOf('montrerRetourCarteEnCours(true)') < retour.indexOf('await Promise.race'), 'le bouton s’éteint avant l’attente');
  // Revenue de la carte par « précédent », la page rallume ses boutons.
  assert.match(ecran, /addEventListener\('pageshow', \(evenement\) => \{ if \(evenement\.persisted\) montrerRetourCarteEnCours\(false\); \}\)/);
});

test('relecture T18 : quitter l’étape de la carte retire la porte de l’adresse, sans toucher au reste', () => {
  for (const sortie of ['function travaillerGeste(code, retourCarte = null)', 'function travaillerDevoir(devoir)', 'function travaillerDetour()', 'function quitterAtelier()']) {
    assert.match(corpsDe(sortie), /oublierLaPorte\(\)/, `${sortie} oublie la porte`);
  }
  const oubli = corpsDe('function oublierLaPorte()');
  assert.match(oubli, /if \(!etat\.porteDansLAdresse\) return;/, 'rien ne bouge si la page n’a pas été ouverte par la porte');
  assert.deepEqual(oubli.match(/searchParams\.delete\('(\w+)'\)/g), ["searchParams.delete('geste')", "searchParams.delete('retour')"], 'seuls les deux paramètres de la porte partent');
  // Le drapeau n'est levé qu'APRÈS l'ouverture par la porte : sinon elle s'effacerait elle-même.
  const demarrage = ecran.slice(ecran.indexOf('const porte = etat.apercu ? null : lireLaPorte'));
  assert.ok(demarrage.indexOf('travaillerGeste(porte.geste, porte.retour)') < demarrage.indexOf('etat.porteDansLAdresse = Boolean(porte)'));
});
