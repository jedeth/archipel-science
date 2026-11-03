// client/js/interface.js — la page de jeu : elle assemble les autres modules.
//
// Rôle : elle ne calcule rien elle-même. Elle demande un item à l'engin,
// l'affiche dans le mode de saisie que l'engin a choisi (trous, tuiles ou
// chasse l'erreur, dispatché sur item.mode), lit la réponse dans le composant
// de saisie, la fait juger par le diagnostic, enregistre le résultat et
// sauvegarde. Un réglage mémorisé sur l'appareil peut forcer le mode. Elle
// montre aussi le dragon (en-tête, Carte), demande son nom au premier
// lancement et ouvre le moment d'évolution quand un stade est gagné. Quatre écrans : le jeu, la
// carte de progression, les réglages, et le défi (ouvert depuis la Carte, porté par defi.js). Aucune horloge visible : le temps de
// réponse est mesuré en silence, pour l'engin et, plus tard, la page parent.
//
// À lire après saisie.js, creature.js et defi.js : ce fichier est le dernier de la couche cliente.

import { creerHasard } from './hasard.js';
import { NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';
import { diagnostiquer } from './erreurs.js';
import { CONFIG, MODES, choisirItem, enregistrerTentative, bilanSession, etatCompetence, niveauxDebloques } from './adaptatif.js';
import { creerStockage, ConflitProgression } from './stockage.js';
import { migrerProgression } from './migration.js';
import { consignePour, messageVidePour, enonceHtml, rendreSaisie, rendreRetour, figerSaisie } from './saisie.js';
import { mettreAJourStade, prochainSeuil, NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
import { lancerDefi, defisDe, enregistrerDefi } from './defi.js';
import { avancement, libelleDevoir, libellePerimetre } from './devoirs.js';

/** Les paliers de série salués par un petit effet. */
const PALIERS_SERIE = [5, 10, 20];
/** La clé locale du mode forcé : une commodité d'appareil, pas une donnée pédagogique. */
const CLE_MODE = 'algebre.modeForce';
/** La clé locale des devoirs : le dernier état lu, pour les afficher hors ligne. */
const CLE_DEVOIRS = (identifiant) => `algebre.devoirs.${identifiant}`;
const hasard = creerHasard();
let stockage = null; // créé au démarrage, une fois le compte connu
const $ = (id) => document.getElementById(id);

// L'état de la page : ce qu'on est en train de faire.
const etat = {
  progression: null,
  item: null,
  saisie: null,        // le composant de saisie courant
  debut: 0,            // horodatage de l'affichage de l'item
  session: [],         // tentatives de la session en cours, pour le bilan
  nomAppProvisoire: 'Algèbre',
  modeForce: null,     // 'trous' | 'tuiles' | 'chasse' | null (l'engin choisit)
  defi: null,          // le contrôleur du défi en cours (lancerDefi), ou null
  identifiant: null,   // le compte connecté, pour les clés locales
  devoirs: [],         // les devoirs donnés par le parent
  perimetre: null,     // { devoir, niveaux, competences } du devoir qu'on travaille, ou null
};

// ── Écrans ───────────────────────────────────────────────────────────────────

function montrerEcran(nom) {
  // Quitter l'écran défi suspend la partie (le monstre attend) ; y revenir la reprend.
  const avant = document.querySelector('.ecran:not([hidden])')?.id;
  if (avant === 'ecran-defi' && nom !== 'defi') etat.defi?.suspendre();
  for (const section of document.querySelectorAll('.ecran')) section.hidden = section.id !== `ecran-${nom}`;
  if (nom === 'defi') etat.defi?.reprendre();
  for (const bouton of document.querySelectorAll('.onglets button')) bouton.setAttribute('aria-pressed', String(bouton.dataset.ecran === nom));
  if (nom === 'jeu') chargerDevoirs(); // le parent a pu en donner un entre-temps
  if (nom === 'carte') rendreCarte();
  if (nom === 'reglages') {
    $('reglage-nom').value = etat.progression.nomApp ?? '';
    $('reglage-mode').value = etat.modeForce ?? 'engin';
    $('reglage-nom-creature').value = etat.progression.creature.nom ?? '';
  }
}

function rendreEntete() {
  $('nom-app').textContent = etat.progression.nomApp ?? etat.nomAppProvisoire;
  document.title = $('nom-app').textContent;
  const serie = etat.progression.serie;
  $('serie').textContent = serie >= 2 ? `${serie} d’affilée` : '';
  // Le dragon de l'en-tête : petit, sans respiration, le nom en infobulle.
  const { stade, nom } = etat.progression.creature ?? { stade: 0, nom: null };
  rendreCreature($('creature-entete'), stade, { nom: nomPropre(nom) });
  $('creature-entete').title = nomPropre(nom);
}

/** La carte de la créature, en haut de l'écran Carte : dragon qui respire, nom, stade, ce qu'il manque. */
function rendreCarteCreature() {
  const { stade, nom } = etat.progression.creature;
  rendreCreature($('carte-creature-dessin'), stade, { nom: nomPropre(nom), respire: true });
  $('carte-creature-nom').textContent = nomPropre(nom);
  $('carte-creature-stade').textContent = NOMS_STADES[stade];
  const manque = prochainSeuil(etat.progression);
  $('carte-creature-suite').textContent = manque === null
    ? 'Stade final atteint.'
    : `Encore ${manque} compétence${manque > 1 ? 's' : ''} avant le stade suivant.`;
}

/**
 * Enregistre la progression. Si le serveur en a une plus récente (autre
 * appareil, onglet resté ouvert, chargement raté), on reprend la sienne et on
 * repart sur un nouvel item : au pire une réponse est perdue, jamais le reste.
 */
async function sauvegarder() {
  try {
    await stockage.enregistrer(etat.progression);
  } catch (e) {
    if (!(e instanceof ConflitProgression)) throw e;
    // La version du serveur peut venir d'une réinitialisation : on la migre avant de la reprendre.
    etat.progression = migrerProgression(e.progressionServeur);
    mettreAJourStade(etat.progression); // une version sans champ creature reste lisible
    etat.session = [];
    rendreEntete();
    afficherRetour({ juste: false, message: 'Ta progression a avancé sur un autre appareil : on reprend à partir de là.' }, false);
    $('valider').hidden = true;
    $('suivant').hidden = false;
  }
}

// ── Boucle de jeu ────────────────────────────────────────────────────────────

/**
 * Demande un item à l'engin et l'affiche dans le mode choisi ; démarre la
 * mesure du temps. Les trois modes rendent le même contrat { lire, focus }.
 */
function nouvelItem() {
  etat.item = choisirItem(etat.progression, hasard, {
    modeForce: etat.modeForce,
    // Un devoir en cours restreint le tirage à son périmètre.
    niveaux: etat.perimetre?.niveaux ?? null,
    competences: etat.perimetre?.competences ?? null,
  });
  const { item } = etat;
  $('consigne').textContent = consignePour(item);
  $('enonce').innerHTML = enonceHtml(item);
  etat.saisie = rendreSaisie($('saisie'), item, hasard, valider); // par le mode, puis par la nature
  $('retour').hidden = true;
  $('retour').className = 'retour';
  $('valider').hidden = false;
  $('suivant').hidden = true;
  $('bilan').hidden = true;
  etat.debut = Date.now();
  etat.saisie.focus();
}

/** Lit la réponse, la fait juger, enregistre, affiche le verdict, sauvegarde. */
async function valider() {
  if ($('valider').hidden) return; // déjà validé
  const reponse = etat.saisie.lire();
  if (reponse === null) {
    afficherRetour({ juste: false, message: messageVidePour(etat.item) }, false);
    return;
  }
  const temps = Date.now() - etat.debut;
  const diagnostic = diagnostiquer(etat.item, reponse);
  const serieAvant = etat.progression.serie;
  enregistrerTentative(etat.progression, etat.item, diagnostic, temps);
  const evolution = mettreAJourStade(etat.progression); // le stade est dans la progression avant la sauvegarde
  etat.session.push({ competences: etat.item.competences, juste: diagnostic.juste });
  rendreDevoirs(); // l'avancement d'un devoir vient de bouger
  etat.saisie.apresVerdict?.(diagnostic); // la chasse annote ses propositions
  afficherRetour(diagnostic, true);
  rendreEntete();
  if (evolution.evolue) montrerEvolution(evolution.stade);
  if (diagnostic.juste && PALIERS_SERIE.includes(etat.progression.serie) && etat.progression.serie > serieAvant) {
    $('serie').classList.add('palier');
    setTimeout(() => $('serie').classList.remove('palier'), 800);
  }
  await sauvegarder();
}

/** Affiche le verdict. `fige` vaut faux pour un simple rappel (trou vide) : on peut encore répondre. */
function afficherRetour(diagnostic, fige) {
  rendreRetour({ retour: $('retour'), message: $('retour-message'), correction: $('retour-correction') }, diagnostic);
  if (!fige) return;
  // L'exercice est figé : on désactive la saisie, on propose la suite.
  figerSaisie($('saisie'));
  $('valider').hidden = true;
  if (etat.session.length >= CONFIG.ITEMS_PAR_SESSION) afficherBilan();
  else {
    $('suivant').hidden = false;
    $('suivant').focus();
  }
}

function afficherBilan() {
  const bilan = bilanSession(etat.session);
  $('bilan-phrase').textContent = bilan.phrase;
  $('bilan-suggestion').textContent = bilan.texteSuggestion;
  $('bilan').hidden = false;
  etat.progression.sessions.push({ date: new Date().toISOString(), nbItems: etat.session.length, nbJustes: etat.session.filter((t) => t.juste).length, suggestion: bilan.suggestion });
  etat.session = [];
  $('encore').focus();
}

/**
 * Le moment d'évolution : le dragon en grand, l'animation, une phrase, un
 * bouton. Pas de minuterie : il reste tant qu'on ne touche pas, pour le
 * montrer. À la fermeture, l'en-tête est redessiné et le focus revient au
 * bouton qui fait avancer (Suivant, ou Encore une série).
 */
function montrerEvolution(stade) {
  const dialogue = $('dialogue-evolution');
  const nom = nomPropre(etat.progression.creature.nom);
  const dessin = rendreCreature($('evolution-dessin'), stade, { nom });
  dessin.classList.add('evolue');
  // « sort de l'œuf » à l'éclosion, « devient un … » ensuite : un nom de
  // stade n'est pas une phrase.
  $('evolution-texte').textContent = stade === 1 ? `${nom} sort de l’œuf !` : `${nom} devient un ${NOMS_STADES[stade]} !`;
  dialogue.addEventListener('close', () => {
    rendreEntete();
    ($('suivant').hidden ? $('encore') : $('suivant')).focus();
  }, { once: true });
  dialogue.showModal();
}

// ── Carte de progression ─────────────────────────────────────────────────────

function rendreCarte() {
  rendreCarteCreature();
  const ouverts = niveauxDebloques(etat.progression);
  const carte = $('carte');
  carte.innerHTML = '';
  for (const niveau of NIVEAUX) {
    const ouvert = ouverts.includes(niveau.numero);
    const bloc = document.createElement('section');
    bloc.className = `niveau ${ouvert ? '' : 'verrouille'}`;
    // Le bonus s'annonce comme tel, sans numéro.
    bloc.innerHTML = `<h3><span>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}${ouvert ? '' : ' (verrouillé)'}</span></h3>`;
    // Le défi n'est proposé que sur un niveau dont toutes les compétences sont
    // maîtrisées (brief §8) ; il suit la maîtrise, le record reste.
    const maitrise = niveau.competences.every((c) => etatCompetence(etat.progression, c).maitrisee);
    // Une partie en cours sur ce niveau : on y retourne au lieu d'en relancer
    // une, même si la maîtrise a baissé entre-temps (jamais de perte).
    const enCours = etat.defi && !etat.defi.fini && etat.defi.niveau === niveau.numero;
    if (ouvert && (maitrise || enCours)) {
      const record = defisDe(etat.progression).records[niveau.numero]?.justes;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'defi';
      bouton.textContent = enCours ? 'Reprendre le défi' : record === undefined ? 'Défi' : `Défi · record ${record}`;
      bouton.addEventListener('click', () => (enCours ? montrerEcran('defi') : demarrerDefi(niveau.numero)));
      bloc.querySelector('h3').append(bouton);
    }
    for (const code of niveau.competences) {
      const { taux, maitrisee, nbTentatives } = etatCompetence(etat.progression, code);
      const ligne = document.createElement('div');
      ligne.className = `competence ${maitrisee ? 'maitrisee' : ''}`;
      let texte = 'pas encore';
      if (maitrisee) texte = 'maîtrisée';
      else if (nbTentatives > 0) texte = `${Math.round(taux * 100)} % sur ${nbTentatives}`;
      ligne.innerHTML = `<span>${LIBELLES_COMPETENCES[code]}</span><span class="etat">${texte}</span>`;
      bloc.append(ligne);
    }
    carte.append(bloc);
  }
}

// ── Devoirs ──────────────────────────────────────────────────────────────────

/** Lit les devoirs du serveur ; hors ligne, le dernier état gardé sur l'appareil. */
async function chargerDevoirs() {
  try {
    const r = await fetch('/api/devoirs');
    if (r.status === 401) return allerConnexion();
    if (r.ok) {
      etat.devoirs = await r.json();
      try { localStorage.setItem(CLE_DEVOIRS(etat.identifiant), JSON.stringify(etat.devoirs)); } catch { /* tant pis */ }
    }
  } catch {
    try { etat.devoirs = JSON.parse(localStorage.getItem(CLE_DEVOIRS(etat.identifiant)) ?? '[]'); } catch { etat.devoirs = []; }
  }
  rendreDevoirs();
}

/**
 * Le bloc « Devoirs » en haut de l'écran Jouer : un par devoir non clos, avec
 * son avancement recalculé depuis l'historique, et de quoi s'y mettre.
 */
function rendreDevoirs() {
  const bloc = $('devoirs');
  const ouverts = etat.devoirs.filter((d) => !d.clos);
  bloc.hidden = ouverts.length === 0;
  bloc.innerHTML = ouverts.length ? '<h2>Devoirs</h2>' : '';
  for (const d of ouverts) {
    const a = avancement(d, etat.progression);
    const article = document.createElement('article');
    article.className = `devoir ${a.etat.replace(' ', '-')}`;
    article.innerHTML = `<p>${libelleDevoir(d)}</p><p><strong>${a.fait} / ${d.nombre}</strong>${a.etat === 'fait' ? ' · fait !' : ''}</p>`;
    if (a.etat !== 'fait') {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.textContent = 'Travailler ce devoir';
      bouton.addEventListener('click', () => travaillerDevoir(d));
      article.append(bouton);
    }
    bloc.append(article);
  }
  // Le rappel du devoir en cours, avec son avancement ; caché s'il n'y en a pas.
  $('devoir-actif').hidden = !etat.perimetre;
  if (etat.perimetre) {
    const d = etat.perimetre.devoir;
    const a = avancement(d, etat.progression);
    $('devoir-actif-texte').textContent = `Devoir : ${libellePerimetre(d)} · ${a.fait} / ${d.nombre}`;
  }
}

/** Restreint l'engin au périmètre du devoir, à partir de l'item suivant. */
function travaillerDevoir(devoir) {
  etat.perimetre = { devoir, niveaux: devoir.niveaux, competences: devoir.competences };
  $('devoir-actif').hidden = false;
  rendreDevoirs();
  nouvelItem();
}

/** Revient au tirage ordinaire de l'engin. */
function quitterDevoir() {
  etat.perimetre = null;
  $('devoir-actif').hidden = true;
  nouvelItem();
}

// ── Défi ─────────────────────────────────────────────────────────────────────

/**
 * Enregistre une partie finie, puis sauvegarde. Si le serveur a une progression
 * plus récente (autre appareil), on la reprend et on y rejoue la partie : une
 * partie s'ajoute, un record ne fait que monter, donc rien ne se perd. Le
 * message de conflit n'a rien à faire sur l'écran calme : on n'y touche pas.
 */
async function enregistrerPartie(defi, duree) {
  enregistrerDefi(etat.progression, defi, duree);
  try {
    await stockage.enregistrer(etat.progression);
  } catch (e) {
    if (!(e instanceof ConflitProgression)) throw e;
    etat.progression = migrerProgression(e.progressionServeur);
    mettreAJourStade(etat.progression);
    enregistrerDefi(etat.progression, defi, duree);
    await stockage.enregistrer(etat.progression).catch(() => {}); // un second conflit : la version du serveur reste, l'envoi attendra
    etat.session = [];
    rendreEntete();
  }
}

/** Lance un défi sur un niveau et montre son écran. Une partie en cours est d'abord arrêtée (et enregistrée). */
function demarrerDefi(niveau) {
  if (etat.defi && !etat.defi.fini) etat.defi.arreter();
  etat.defi = lancerDefi({
    niveau,
    progression: etat.progression,
    hasard,
    section: $('ecran-defi'),
    stade: etat.progression.creature.stade,
    modeForce: etat.modeForce,
    surFin: enregistrerPartie,
  });
  montrerEcran('defi');
}

function brancherDefi() {
  $('defi-rejouer').addEventListener('click', () => demarrerDefi(etat.defi.niveau));
  $('defi-carte').addEventListener('click', () => montrerEcran('carte'));
  // L'onglet du navigateur caché : le monstre attend ; visible à nouveau sur l'écran défi : il repart.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') etat.defi?.suspendre();
    else if (!$('ecran-defi').hidden) etat.defi?.reprendre();
  });
}

// ── Réglages ─────────────────────────────────────────────────────────────────

async function enregistrerNom(nom) {
  const propre = nom.trim().slice(0, 24);
  if (!propre) return;
  etat.progression.nomApp = propre;
  rendreEntete();
  await sauvegarder();
}

/** Enregistre le nom du dragon (nettoyé, jamais vide) et redessine. */
async function enregistrerNomCreature(nom) {
  etat.progression.creature.nom = nomPropre(nom);
  rendreEntete();
  await sauvegarder();
}

/** Demande le nom du dragon, une fois, avec le dragon dessiné au stade atteint. */
function demanderNomCreature() {
  const dialogue = $('dialogue-nom-creature');
  rendreCreature($('dialogue-nom-creature-dessin'), etat.progression.creature.stade, { respire: true });
  dialogue.addEventListener('close', () => enregistrerNomCreature($('dialogue-nom-creature-champ').value), { once: true });
  dialogue.showModal();
}

/** Fait télécharger un texte comme fichier, par un lien créé à la volée. */
function telecharger(nomFichier, texte) {
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  lien.download = nomFichier;
  lien.click();
  URL.revokeObjectURL(lien.href);
}

function brancherReglages() {
  $('reglage-mode').addEventListener('change', (evenement) => {
    const valeur = evenement.target.value;
    etat.modeForce = MODES.includes(valeur) ? valeur : null;
    try { localStorage.setItem(CLE_MODE, valeur); } catch { /* tant pis */ }
    // S'applique à l'item suivant, jamais à celui en cours.
  });
  $('reglage-enregistrer-nom').addEventListener('click', () => enregistrerNom($('reglage-nom').value));
  $('reglage-enregistrer-nom-creature').addEventListener('click', () => enregistrerNomCreature($('reglage-nom-creature').value));
  $('exporter').addEventListener('click', () => telecharger('progression-algebre.json', stockage.exporter(etat.progression)));
  $('importer').addEventListener('change', async (evenement) => {
    const fichier = evenement.target.files[0];
    if (!fichier) return;
    try {
      const importee = stockage.importer(await fichier.text());
      if (!confirm('Remplacer la progression actuelle par celle du fichier ?')) return;
      etat.progression = importee;
      mettreAJourStade(etat.progression); // un export sans champ creature reste lisible
      await sauvegarder();
      rendreEntete();
      montrerEcran('jeu');
      nouvelItem();
    } catch (e) {
      alert(e.message);
    }
  });
  $('deconnexion').addEventListener('click', async () => {
    stockage.oublierLocal(); // la copie locale ne doit pas rester pour le compte suivant
    await fetch('/api/deconnexion', { method: 'POST' });
    location.href = '/connexion';
  });
}

// ── Démarrage ────────────────────────────────────────────────────────────────

/** Renvoie à la page de connexion : la session (une heure sans activité) a expiré. */
function allerConnexion() {
  location.href = '/connexion';
}

/**
 * Quand on revient sur l'onglet (téléphone déverrouillé, navigateur rouvert),
 * on demande au serveur si la session tient encore ; sinon, page de
 * connexion. Hors ligne, on ne sait pas : on reste.
 */
function surveillerSession() {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const r = await fetch('/api/compte');
      if (r.status === 401) allerConnexion();
    } catch { /* hors ligne : on continue en local */ }
  });
}

async function demarrer() {
  // Le compte connecté : il donne le nom provisoire et la clé locale. Hors
  // ligne, on se rabat sur le dernier compte vu sur cet appareil.
  let identifiant = null;
  try {
    const reponse = await fetch('/api/compte');
    if (reponse.status === 401) return allerConnexion(); // page sortie du cache sans session
    const compte = await reponse.json();
    etat.nomAppProvisoire = compte.nomAppProvisoire ?? etat.nomAppProvisoire;
    identifiant = compte.identifiant;
    $('lien-parent').hidden = compte.role !== 'parent'; // le parent peut jouer aussi
    try { localStorage.setItem('algebre.dernierCompte', identifiant); } catch { /* tant pis */ }
  } catch {
    try { identifiant = localStorage.getItem('algebre.dernierCompte'); } catch { /* tant pis */ }
  }
  $('compte-nom').textContent = identifiant ? `Connecté : ${identifiant}` : '';
  etat.identifiant = identifiant ?? 'inconnu';
  stockage = creerStockage({ identifiant: identifiant ?? 'inconnu', surDeconnexion: allerConnexion });
  surveillerSession();
  etat.progression = await stockage.charger();
  try {
    const memorise = localStorage.getItem(CLE_MODE);
    etat.modeForce = MODES.includes(memorise) ? memorise : null;
  } catch { /* pas de localStorage : l'engin choisit */ }
  mettreAJourStade(etat.progression); // en silence : pas de cérémonie au chargement
  rendreEntete();

  for (const bouton of document.querySelectorAll('.onglets button')) {
    bouton.addEventListener('click', () => montrerEcran(bouton.dataset.ecran));
  }
  $('valider').addEventListener('click', valider);
  $('suivant').addEventListener('click', nouvelItem);
  $('encore').addEventListener('click', nouvelItem);
  brancherReglages();
  brancherDefi();
  $('quitter-devoir').addEventListener('click', quitterDevoir);
  await chargerDevoirs(); // après stockage.charger : l'avancement lit l'historique
  window.addEventListener('online', () => stockage.renvoyerSiAttente());

  // Les dialogues du premier lancement, enchaînés : le nom de l'application,
  // puis celui du dragon, chacun seulement s'il manque.
  const sansNomCreature = !etat.progression.creature.nom;
  if (!etat.progression.nomApp) {
    const dialogue = $('dialogue-nom');
    dialogue.addEventListener('close', async () => {
      await enregistrerNom($('dialogue-nom-champ').value || etat.nomAppProvisoire);
      if (sansNomCreature) demanderNomCreature();
    }, { once: true });
    dialogue.showModal();
  } else if (sansNomCreature) {
    demanderNomCreature();
  }
  nouvelItem();
}

demarrer();
