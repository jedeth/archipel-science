// L'appli lit ce que le jeu écrit (tranche E2, 10/12/2026).
//
// Depuis la tranche E2, « Ma séance », dans le jeu de sciences, range ses réponses de vecteurs
// dans la progression de l'appli (jeu-physique/src/seance/). Elle peut aussi en créer une, de
// forme minimale, pour un élève qui n'en avait pas. Ces essais vérifient que l'appli :
//   · ouvre ces deux progressions sans erreur, et complète la minimale ;
//   · n'en tire rien pour son dragon, ses niveaux, ses étapes dorées, ses devoirs ;
//   · garde les réponses du jeu quand elle réécrit la progression ;
//   · ne perd plus de réponses quand sa copie et celle du jeu ont divergé (relecture de E2).
// La forme des réponses du jeu est écrite ici à la main, comme le jeu l'écrit (ses propres
// essais, seance.test.js, vérifient qu'il l'écrit ainsi). Le même chemin a été fait avec le
// vrai jeu et le vrai serveur par le banc de bout en bout de la tranche E2 (un script hors du
// dépôt, dont le registre d'exécution donne les résultats).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockage, cleLocale } from '../client/js/stockage.js';
import { CONFIG, creerProgression, choisirItem, enregistrerTentative, noterValidees, niveauxDebloques, etatCompetence } from '../client/js/adaptatif.js';
import { mettreAJourStade, nombreMaitrisees } from '../client/js/creature.js';
import { resumeEleve, bilanCompetence } from '../client/js/suivi.js';
import { avancement } from '../client/js/devoirs.js';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS } from '../client/js/gabarits.js';
// Le cœur, pour ranger une réponse à une date choisie (l'appli date toujours « maintenant »).
import { enregistrerTentative as rangerALaDate } from '../../commun/adaptatif.js';

// Les neuf compétences de « Ma séance » (jeu-physique/src/seance/seance.js).
const DU_JEU = ['vec-coordonnees', 'vec-somme', 'vec-difference', 'vec-produit', 'vec-milieu', 'vec-distance', 'vec-gravite', 'vec-point', 'vec-parallelogramme'];

// Une réponse du jeu, telle qu'il la range : dans la fenêtre de la compétence et dans l'historique.
function rangerCommeLeJeu(p, code, juste, rang) {
  const date = new Date(Date.UTC(2026, 11, 10, 8, 0, rang)).toISOString();
  const tentative = { juste, code: juste ? null : 'CALCUL', temps: 7000, mode: 'trous', date, forme: 'nue' };
  p.competences[code] ??= { tentatives: [] };
  p.competences[code].tentatives.push(tentative);
  p.competences[code].tentatives.splice(0, Math.max(0, p.competences[code].tentatives.length - CONFIG.TAILLE_FENETRE));
  p.historique.push({ gabarit: code, coefficients: { A: { x: rang % 7, y: 1 }, B: { x: 2, y: -3 } }, juste, code: tentative.code, temps: 7000, date, forme: 'nue' });
  p.serie = juste ? p.serie + 1 : 0;
}

// Ce que le jeu écrit pour un élève sans progression : la forme minimale, puis ses réponses.
// Ici, dix réponses justes dans chacune des neuf compétences : toutes « maîtrisées ».
function progressionNeuveDuJeu() {
  const p = { version: 2, modifieLe: '2026-12-10T08:30:00.000Z', serie: 0, competences: {}, historique: [] };
  let rang = 0;
  for (const code of DU_JEU) for (let i = 0; i < 10; i += 1) rangerCommeLeJeu(p, code, true, rang++);
  return p;
}

// Un localStorage en mémoire, et un serveur factice qui suit les règles du vrai (en-tête, base).
function faireLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function faireServeur(progression) {
  const etat = { serveur: progression, envois: [] };
  etat.fetch = async (url, options = {}) => {
    if (url === '/api/progression' && (options.method ?? 'GET') === 'GET') return { ok: true, status: 200, json: async () => structuredClone(etat.serveur) };
    if (url === '/api/progression' && options.method === 'PUT') {
      if ((options.headers?.['X-Progression-Base'] ?? '') !== (etat.serveur?.modifieLe ?? '')) return { ok: false, status: 409, json: async () => structuredClone(etat.serveur) };
      etat.serveur = JSON.parse(options.body);
      etat.envois.push(etat.serveur);
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
  return etat;
}

// Ce que fait la page de l'appli au chargement, et pendant une partie : charger, noter les acquis,
// tirer un item, en ranger la réponse, enregistrer.
async function ouvrirDansLAppli(serveur) {
  const stockage = creerStockage({ fetch: serveur.fetch, localStorage: faireLocalStorage(), identifiant: 'come' });
  const p = await stockage.charger();
  mettreAJourStade(p);
  noterValidees(p, '2026-12-10T09:00:00.000Z');
  return { stockage, p };
}

test('une progression neuve écrite par le jeu s\'ouvre dans l\'appli, complétée des champs qui lui manquent', async () => {
  const serveur = faireServeur(progressionNeuveDuJeu());
  const { p } = await ouvrirDansLAppli(serveur);
  assert.deepEqual(p.sessions, []);
  assert.deepEqual(p.niveauxOuverts, [1]);
  assert.deepEqual(p.defis, { records: {}, parties: [] });
  assert.deepEqual(p.physique, {});
  assert.equal(p.routage_en_cours, null);
  // Les champs que l'appli crée elle-même sont tous là (comme pour une progression neuve de
  // l'appli), sauf `nomApp` : l'appli le lit toujours avec « ?? » ou comme « vide »
  // (interface.js), et l'absent vaut null. Elle demandera son nom, comme à un compte neuf.
  for (const cle of Object.keys(creerProgression()).filter((c) => c !== 'nomApp')) assert.ok(cle in p, `il manque ${cle}`);
  assert.equal(p.nomApp ?? null, null);
});

test('les compétences du jeu ne comptent ni pour le dragon, ni pour les niveaux, ni pour les étapes dorées', async () => {
  const serveur = faireServeur(progressionNeuveDuJeu());
  const { p } = await ouvrirDansLAppli(serveur);
  for (const code of DU_JEU) assert.equal(etatCompetence(p, code).maitrisee, true, code);
  assert.equal(nombreMaitrisees(p), 0);
  assert.equal(p.creature.stade, 0);
  assert.deepEqual(niveauxDebloques(p), [1]);
  assert.deepEqual(p.validees, {});
  assert.equal(resumeEleve(p).maitrisees, 0);
});

test('l\'appli tire, juge et suit ses propres compétences sans trébucher sur les lignes du jeu', async () => {
  const serveur = faireServeur(progressionNeuveDuJeu());
  const { p } = await ouvrirDansLAppli(serveur);
  const hasard = creerHasard(20261210);
  for (let i = 0; i < 30; i += 1) {
    const item = choisirItem(p, hasard);
    assert.ok(GABARITS.some((g) => g.id === item.gabarit), item.gabarit);
  }
  assert.equal(bilanCompetence(p, 'DIST').nbItems, 0);
  const devoir = { id: 'd1', niveaux: [1], competences: null, nombre: 10, echeance: '2026-12-20', creeLe: '2026-12-01T08:00:00.000Z' };
  assert.equal(avancement(devoir, p, Date.parse('2026-12-10T09:00:00.000Z')).fait, 0);
});

test('quand l\'appli réécrit la progression, les réponses du jeu y restent', async () => {
  const depart = progressionNeuveDuJeu();
  const serveur = faireServeur(structuredClone(depart));
  const { stockage, p } = await ouvrirDansLAppli(serveur);
  const item = choisirItem(p, creerHasard(3));
  enregistrerTentative(p, item, { juste: true, code: null }, 4000);
  assert.equal(await stockage.enregistrer(p), true);
  const ecrite = serveur.envois.at(-1);
  for (const code of DU_JEU) assert.deepEqual(ecrite.competences[code], depart.competences[code], code);
  assert.deepEqual(ecrite.historique.slice(0, depart.historique.length), depart.historique);
  assert.equal(ecrite.historique.length, Math.min(CONFIG.TAILLE_HISTORIQUE, depart.historique.length + 1));
});

test('une progression complète de l\'appli, où le jeu a rangé ses réponses, garde tout ce que l\'appli y avait', async () => {
  const p0 = creerProgression();
  p0.modifieLe = '2026-12-09T18:00:00.000Z';
  p0.creature = { nom: 'Pif', stade: 2 };
  p0.niveauxOuverts = [1, 2];
  p0.validees = { DIST: '2026-12-01T10:00:00.000Z' };
  rangerCommeLeJeu(p0, 'vec-milieu', false, 1);
  rangerCommeLeJeu(p0, 'vec-milieu', true, 2);
  p0.modifieLe = '2026-12-10T08:00:03.000Z';
  const serveur = faireServeur(structuredClone(p0));
  const { p } = await ouvrirDansLAppli(serveur);
  assert.equal(p.creature.nom, 'Pif');
  assert.ok(p.creature.stade >= 2, 'le dragon ne recule jamais');
  assert.ok(p.niveauxOuverts.includes(2));
  assert.equal(p.validees.DIST, '2026-12-01T10:00:00.000Z');
  assert.equal(p.competences['vec-milieu'].tentatives.length, 2);
  assert.equal(p.serie, 1);
});

// ── Relecture de E2 (I1, I2) : deux copies qui ont divergé ne perdent plus de réponses ─────────
// L'appli et « Ma séance » écrivent la même progression. Avant le correctif, quand leurs copies
// divergeaient, la plus récente gagnait tout. Trois scénarios, reproduits par le relecteur :
//   I1 : un onglet de l'appli reçoit un conflit, l'enfant le ferme, le rouvre plus tard ;
//   I2 : au retour du réseau, un conflit que personne ne traite (l'écouteur « online ») ;
//   (c) : l'appli jouée hors ligne pendant que la séance écrit.
// Et ce que réunir ne doit jamais faire : ramener des réponses effacées par le parent.

// Un serveur factice qui peut tomber en panne, et un navigateur (un localStorage pour tous ses onglets).
function faireServeurEnPanne(progression) {
  const etat = faireServeur(progression);
  const fetchServeur = etat.fetch;
  etat.panne = false;
  etat.fetch = async (url, options) => {
    if (etat.panne) throw new TypeError('Failed to fetch');
    return fetchServeur(url, options);
  };
  return etat;
}
// Ce que fait « Ma séance » (jeu-physique/src/seance/chez-l-hote.js) : elle lit la progression du
// serveur, y range ses réponses, l'envoie avec la date de son horloge.
function laSeanceRange(serveur, code, combien, dateDeLaSeance) {
  const p = structuredClone(serveur.serveur);
  for (let i = 0; i < combien; i += 1) rangerCommeLeJeu(p, code, true, 40 + i);
  p.modifieLe = dateDeLaSeance;
  serveur.serveur = p;
}
const vecMilieu = (p) => p.competences['vec-milieu']?.tentatives.length ?? 0;
const reponsesDeLAppli = (p) => p.historique.filter((t) => GABARITS.some((g) => g.id === t.gabarit)).length;
// Une date juste après maintenant : la séance écrit après l'appli.
const dansUneMinute = () => new Date(Date.now() + 60_000).toISOString();
// Une progression de l'appli d'hier, avec une réponse.
function progressionDHier() {
  const p = creerProgression();
  rangerALaDate(p, choisirItem(p, creerHasard(5)), { juste: true, code: null }, 4000, '2026-12-09T18:00:00.000Z');
  p.modifieLe = '2026-12-09T18:00:01.000Z';
  return p;
}

test('relecture E2, I1 : l’onglet de l’appli qui a reçu un conflit, fermé puis rouvert, n’efface pas la séance', async () => {
  const serveur = faireServeurEnPanne(progressionDHier());
  const navigateur = faireLocalStorage();
  const appli = creerStockage({ fetch: serveur.fetch, localStorage: navigateur, identifiant: 'come' });
  const p = await appli.charger();
  laSeanceRange(serveur, 'vec-milieu', 3, '2026-12-10T08:00:00.000Z'); // dans un autre onglet
  enregistrerTentative(p, choisirItem(p, creerHasard(6)), { juste: true, code: null }, 3000);
  const conflit = await appli.enregistrer(p).catch((e) => e);
  assert.ok(conflit instanceof Error, 'la page reçoit le conflit');
  assert.equal(vecMilieu(conflit.progressionServeur), 3);
  assert.equal(reponsesDeLAppli(conflit.progressionServeur), 2, 'la reprise garde aussi la réponse que la page venait de donner');
  // L'enfant ferme l'onglet. Plus tard, l'appli se rouvre dans le même navigateur.
  const rouverte = await creerStockage({ fetch: serveur.fetch, localStorage: navigateur, identifiant: 'come' }).charger();
  assert.equal(vecMilieu(rouverte), 3);
  assert.equal(vecMilieu(serveur.serveur), 3, 'le serveur garde la séance');
  assert.equal(reponsesDeLAppli(serveur.serveur), 2, 'et reçoit la réponse de l’appli');
});

test('relecture E2, I2 : un conflit que personne ne traite (retour du réseau) ne laisse pas l’envoi suivant effacer la séance', async () => {
  const serveur = faireServeurEnPanne(progressionDHier());
  const appli = creerStockage({ fetch: serveur.fetch, localStorage: faireLocalStorage(), identifiant: 'come' });
  const p = await appli.charger();
  serveur.panne = true;
  enregistrerTentative(p, choisirItem(p, creerHasard(7)), { juste: true, code: null }, 3000);
  assert.equal(await appli.enregistrer(p), false, 'hors ligne : l’envoi attend');
  serveur.panne = false;
  laSeanceRange(serveur, 'vec-point', 3, dansUneMinute());
  // Le réseau revient : interface.js appelle renvoyerSiAttente, et n'attrape pas le conflit.
  await appli.renvoyerSiAttente().catch(() => {});
  // La page continue avec SA progression, qui n'a pas la séance.
  enregistrerTentative(p, choisirItem(p, creerHasard(8)), { juste: true, code: null }, 3000);
  await appli.enregistrer(p).catch(async (e) => appli.enregistrer(e.progressionServeur)); // ce que fait la page sur un conflit
  assert.equal(serveur.serveur.competences['vec-point']?.tentatives.length, 3, 'la séance est toujours chez le serveur');
  assert.equal(reponsesDeLAppli(serveur.serveur), 3, 'les deux réponses de l’appli aussi');
});

test('relecture E2, (c) : l’appli jouée hors ligne pendant que la séance écrit garde ses réponses', async () => {
  const serveur = faireServeurEnPanne(progressionDHier());
  const navigateur = faireLocalStorage();
  const appli = creerStockage({ fetch: serveur.fetch, localStorage: navigateur, identifiant: 'come' });
  const p = await appli.charger();
  serveur.panne = true;
  for (let i = 0; i < 4; i += 1) {
    enregistrerTentative(p, choisirItem(p, creerHasard(10 + i)), { juste: true, code: null }, 3000);
    await appli.enregistrer(p);
    // Deux millisecondes entre deux réponses. Une réponse est reconnue à sa date (à la
    // milliseconde), son verdict, son code et son temps (reunirReponses, adaptatif.js). Sur une
    // machine rapide (celle de GitHub), deux réponses de la boucle tombaient dans la même
    // milliseconde : identiques en tout, elles n'en faisaient plus qu'une (4 au lieu de 5,
    // constaté les 12 et 13/12/2026, PR #60 et #61). Un enfant ne répond jamais deux fois dans la
    // même milliseconde : c'est l'essai qu'on corrige, pas l'appli.
    await new Promise((fini) => setTimeout(fini, 2));
  }
  serveur.panne = false;
  laSeanceRange(serveur, 'vec-milieu', 2, dansUneMinute()); // sur un autre appareil, en ligne
  const rouverte = await creerStockage({ fetch: serveur.fetch, localStorage: navigateur, identifiant: 'come' }).charger();
  assert.equal(reponsesDeLAppli(rouverte), 5, 'les quatre réponses hors ligne, et celle d’hier');
  assert.equal(vecMilieu(rouverte), 2);
  assert.equal(reponsesDeLAppli(serveur.serveur), 5, 'envoyées au serveur au chargement');
  assert.equal(vecMilieu(serveur.serveur), 2);
});

test('relecture E2 : une copie restée ouverte ne ramène pas ce que le parent a effacé', async () => {
  const serveur = faireServeurEnPanne(progressionDHier());
  const appli = creerStockage({ fetch: serveur.fetch, localStorage: faireLocalStorage(), identifiant: 'come' });
  const p = await appli.charger();
  // Le parent réinitialise tout (comme la route du serveur : une progression vidée, une marque).
  const reinitialisee = { ...structuredClone(serveur.serveur), competences: {}, historique: [], serie: 0 };
  reinitialisee.modifieLe = dansUneMinute();
  reinitialisee.effacements = { tout: reinitialisee.modifieLe };
  serveur.serveur = reinitialisee;
  // L'onglet resté ouvert enregistre sa vieille copie (une réponse d'hier, et une de maintenant).
  rangerALaDate(p, choisirItem(p, creerHasard(9)), { juste: true, code: null }, 3000, new Date(Date.now() + 120_000).toISOString());
  const conflit = await appli.enregistrer(p).catch((e) => e);
  assert.equal(reponsesDeLAppli(conflit.progressionServeur), 1, 'seule la réponse d’après la réinitialisation reste');
  assert.ok(conflit.progressionServeur.historique.every((t) => t.date >= reinitialisee.effacements.tout));
  // Et l'envoi suivant de la vieille copie, sans reprise (personne ne traite le conflit), non plus.
  rangerALaDate(p, choisirItem(p, creerHasard(11)), { juste: true, code: null }, 3000, new Date(Date.now() + 180_000).toISOString());
  await appli.enregistrer(p).catch(() => {});
  assert.ok(serveur.serveur.historique.every((t) => t.date >= reinitialisee.effacements.tout), 'rien d’avant la réinitialisation chez le serveur');
});
