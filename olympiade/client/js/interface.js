// client/js/interface.js — la page de jeu : elle assemble les autres modules.
//
// Rôle : elle ne calcule rien elle-même. Elle demande un item à l'engin,
// l'affiche dans le mode de saisie que l'engin a choisi (trous, tuiles ou
// chasse l'erreur, dispatché sur item.mode), lit la réponse dans le composant
// de saisie, la fait juger par le diagnostic, enregistre le résultat et
// sauvegarde. Un réglage mémorisé sur l'appareil peut forcer le mode. Elle
// montre aussi le dragon (en-tête, Carte), demande son nom au premier
// lancement et ouvre le moment d'évolution quand un stade est gagné. Huit écrans : le jeu, la
// physique (des exercices de chute libre en étapes, et la fiche du modèle : tranche 10, portés
// par ecran-physique.js), la carte de progression, les gestes (la liste des gestes, et
// l'atelier d'un geste, qui rejoue l'écran de jeu restreint à ce geste, tranche 8), les
// réglages, le jeu de sciences (une simple porte vers un autre projet, servi sous /jeu-physique/ :
// montrerOngletSciences), et le défi (ouvert depuis la Carte, porté par defi.js). Aucune horloge visible : le temps de
// réponse est mesuré en silence, pour l'engin et, plus tard, la page parent.
// Tranche 18 : la page peut aussi s'ouvrir par la porte de la carte du jeu de sciences
// (« /?geste=DIST&retour=/jeu-physique/ », lue par porte.js) : elle démarre alors dans
// l'atelier de ce geste, et propose de revenir à la carte.
//
// À lire après saisie.js, creature.js et defi.js : ce fichier est le dernier de la couche cliente.

import { creerHasard } from './hasard.js';
import { NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';
import { diagnostiquer } from './erreurs.js';
import { CONFIG, MODES, choisirItem, choisirItemGeste, enregistrerTentative, bilanSession, etatCompetence, niveauxDebloques, noterValidees, reunirValidees } from './adaptatif.js';
import { GESTES, CODES_GESTES, modelesDuGeste, gabaritsDuGeste } from './graphe.js';
import { creerStockage, creerStockageApercu, ConflitProgression } from './stockage.js';
import { consignePour, messageVidePour, enonceHtml, rendreSaisie, rendreRetour, figerSaisie, retourCaseVide, avecRemarqueDesUns } from './saisie.js';
import { estUneCaseVide } from './trous.js';
import { mettreAJourStade, prochainSeuil, NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
import { lancerDefi, defisDe, enregistrerDefi } from './defi.js';
import { avancement, libelleDevoir, libellePerimetre, seFaitDansLAppli } from './devoirs.js';
import { preparerPhysique } from './ecran-physique.js';
import { noterItemDetour } from './routage.js';
import { bonusPropose, lancerAsteroides, enregistrerPartieBonus } from './asteroides.js';
import { exerciceParId, modelesAccessibles } from './physique.js';
import { lireLaPorte } from './porte.js';
import { oublierLaNoteDuJeu } from './note-du-jeu.js';
import { COMPTE_INCONNU, CLE_DU_DERNIER_COMPTE, surveillerLeCompte, compteHorsLigne } from './compte-de-la-page.js';
import { retenirLaClasse, classeRetenue } from '../../../commun/appareil.js';
import { leServeurRepond, statutDuServeur, PAS_DE_RESEAU } from '../../../commun/sortie.js';

/** Les paliers de série salués par un petit effet. */
const PALIERS_SERIE = [5, 10, 20];
/** La clé locale du mode forcé : une commodité d'appareil, pas une donnée pédagogique. */
const CLE_MODE = 'algebre.modeForce';
/** La clé locale des devoirs : le dernier état lu, pour les afficher hors ligne. */
const CLE_DEVOIRS = (identifiant) => `algebre.devoirs.${identifiant}`;
/** Le retour à la carte attend la sauvegarde en cours, mais pas plus longtemps que ça (en millisecondes). */
const ATTENTE_RETOUR_CARTE_MS = 4000;
const hasard = creerHasard();
let stockage = null; // créé au démarrage, une fois le compte connu
let physique = null; // l'onglet Physique (ecran-physique.js), préparé au démarrage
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
  perimetre: null,     // { devoir, niveaux, competences } du devoir qu'on travaille, { geste } de l'atelier d'un geste, { geste, porte } de l'atelier ouvert depuis la carte du jeu de sciences (tranche 18 : `porte` est l'adresse du retour), { geste, detour: true } du détour d'un exercice (tranche 11), ou null
  apercu: null,        // l'identifiant de l'enfant dont le parent regarde l'écran (rien ne s'enregistre), ou null
  classe: null,        // la classe de l'élève (« 4e »), ou null : elle décide des modèles physiques montrés
  asteroides: null,    // la partie bonus en cours (asteroides.js), ou null
  porteDansLAdresse: false, // vrai tant que l'adresse porte encore « ?geste=… » lu au démarrage (tranche 18) : oublierLaPorte l'en retire
};

// ── Écrans ───────────────────────────────────────────────────────────────────

function montrerEcran(nom) {
  // Quitter l'écran défi suspend la partie (le monstre attend) ; y revenir la reprend.
  const avant = document.querySelector('.ecran:not([hidden])')?.id;
  if (avant === 'ecran-defi' && nom !== 'defi') etat.defi?.suspendre();
  // Quitter la partie bonus la termine (elle est courte, et elle n'a pas d'onglet où revenir).
  if (avant === 'ecran-asteroides' && nom !== 'asteroides') etat.asteroides?.arreter();
  for (const section of document.querySelectorAll('.ecran')) section.hidden = section.id !== `ecran-${nom}`;
  if (nom === 'defi') etat.defi?.reprendre();
  // La fiche s'ouvre depuis la physique : c'est l'onglet Physique qui reste allumé.
  const onglet = nom === 'fiche' ? 'physique' : nom;
  for (const bouton of document.querySelectorAll('.onglets button')) bouton.setAttribute('aria-pressed', String(bouton.dataset.ecran === onglet));
  if (nom === 'jeu') { chargerDevoirs(); rendreReprise(); } // le parent a pu donner un devoir entre-temps
  if (nom === 'carte') rendreCarte();
  if (nom === 'gestes') rendreGestes();
  if (nom === 'reglages') {
    $('reglage-nom').value = etat.progression.nomApp ?? '';
    $('reglage-mode').value = etat.modeForce ?? 'engin';
    $('reglage-nom-creature').value = etat.progression.creature.nom ?? '';
  }
  if (nom === 'physique') physique.ouvrir(); // l'onglet Problèmes : l'accueil à jour, ou le détour en cours
}

/**
 * L'onglet « Jeu de sciences » (27/11/2026) : la porte du jeu de sciences, un autre
 * projet de Jérôme que le serveur sert sous /jeu-physique/. L'onglet est caché au
 * départ (index.html) et n'apparaît que si le serveur a bien le jeu : on le lui
 * demande une fois, par une requête HEAD (elle ne télécharge pas la page, elle dit
 * seulement si elle existe). Il apparaît pour TOUTES les classes : le jeu n'est pas
 * rangé par classe, et un élève de CM2 n'avait aucune porte tant que la carte du jeu
 * était dans l'onglet Problèmes, que sa classe ne voit pas.
 * Reçoit : rien. Renvoie : une promesse, tenue quand la réponse est connue (hors
 * ligne ou jeu absent : l'onglet reste caché, rien d'autre ne change).
 */
async function montrerOngletSciences() {
  const present = await fetch('/jeu-physique/', { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
  if (!present) return;
  document.querySelector('.onglets button[data-ecran="sciences"]').hidden = false;
  // Un onglet de plus, et un nom long : les onglets passent sur deux rangées (style.css).
  document.querySelector('.onglets').classList.add('deux-rangees');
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
 * Met à jour ce que la progression garde pour toujours : le stade du dragon
 * (creature.js : il ne redescend jamais) et les compétences validées un jour
 * (adaptatif.js, tranche 18 : ce sont les étapes dorées de la carte). Les deux
 * se lisent sur les mêmes fenêtres de maîtrise, au même moment : la page passe
 * donc toujours par ici, jamais par l'un sans l'autre (un appel oublié, et une
 * étape resterait grise sur la carte).
 * Reçoit : la progression (modifiée sur place).
 * Renvoie : { stade, evolue } pour le dragon, et `validees`, la liste des
 *           codes validés à cet appel (vide le plus souvent).
 */
function mettreAJourAcquis(progression) {
  return { ...mettreAJourStade(progression), validees: noterValidees(progression) };
}

/**
 * La sauvegarde en cours, ou la dernière finie. Le retour à la carte l'attend
 * avant de quitter la page (revenirALaCarte). Elle ne porte jamais d'erreur :
 * qui l'attend veut seulement savoir que l'envoi est fini.
 */
let sauvegardeEnCours = Promise.resolve();

/**
 * Enregistre la progression et garde la trace de l'envoi (sauvegardeEnCours).
 * Reçoit : rien. Renvoie : une promesse, tenue quand l'envoi est fini.
 */
function sauvegarder() {
  const envoi = envoyerProgression();
  sauvegardeEnCours = envoi.catch(() => {});
  return envoi;
}

/**
 * L'envoi lui-même. Si le serveur a une progression plus récente (autre
 * appareil, onglet resté ouvert, « Ma séance » du jeu, chargement raté), on
 * reprend la sienne et on repart sur un nouvel item. Depuis la tranche E2, la
 * version reprise contient aussi les réponses de la page (stockage.js les y a
 * réunies) : aucune réponse n'est perdue, même celle qu'on vient de donner.
 */
async function envoyerProgression() {
  try {
    await stockage.enregistrer(etat.progression);
  } catch (e) {
    if (!(e instanceof ConflitProgression)) throw e;
    // Déjà migrée par stockage.js (une réinitialisation peut la laisser en version 1).
    etat.progression = e.progressionServeur;
    mettreAJourAcquis(etat.progression); // une version sans champ creature ou sans validees reste lisible
    etat.session = [];
    rendreEntete();
    afficherRetour({ juste: false, message: 'Ta progression a avancé sur un autre appareil : on reprend à partir de là.' }, false);
    $('valider').hidden = true;
    $('suivant').hidden = false;
    // La version reprise contient ce que le serveur n'a pas encore : les étapes
    // dorées que la page avait (relecture de la tranche 18 : une étape dorée ne
    // redevient jamais grise, et c'est chez le serveur que la carte du jeu les
    // lit), et, depuis la tranche E2, la réponse que la page vient de donner. On
    // la renvoie donc tout de suite. Le retour à la carte attend cet envoi
    // (sauvegardeEnCours le couvre). Un second conflit : stockage.js réunit de
    // nouveau, la page garde cette version, le prochain envoi réglera.
    await stockage.enregistrer(etat.progression).catch(() => {});
  }
}

// ── Boucle de jeu ────────────────────────────────────────────────────────────

/**
 * Demande un item à l'engin et l'affiche dans le mode choisi ; démarre la
 * mesure du temps. Les trois modes rendent le même contrat { lire, focus }.
 */
function nouvelItem() {
  // L'atelier d'un geste a son propre tirage ; un devoir en cours restreint
  // le tirage ordinaire à son périmètre.
  // Le détour (tranche 11) tire comme l'atelier, mais en habillé 6 fois sur 10 dès le premier item.
  const partHabillee = etat.perimetre?.detour ? CONFIG.ROUTAGE_PART_HABILLEE : null;
  etat.item = etat.perimetre?.geste
    ? choisirItemGeste(etat.progression, hasard, etat.perimetre.geste, { modeForce: etat.modeForce, partHabillee })
    : choisirItem(etat.progression, hasard, {
      modeForce: etat.modeForce,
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
  $('suivant').textContent = 'Suivant'; // un détour partiel l'avait renommé
  $('retour-exercice').hidden = true;
  $('bonus-proposition').hidden = true;
  $('bilan').hidden = true;
  rendreReprise();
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
  // Une case vide (23/12/2026) : la réponse n'est pas jugée, rien ne s'enregistre, la série continue.
  if (estUneCaseVide(reponse)) {
    afficherRetour(retourCaseVide(reponse), false);
    return;
  }
  const temps = Date.now() - etat.debut;
  const diagnostic = avecRemarqueDesUns(diagnostiquer(etat.item, reponse), etat.saisie);
  const serieAvant = etat.progression.serie;
  enregistrerTentative(etat.progression, etat.item, diagnostic, temps);
  const evolution = mettreAJourAcquis(etat.progression); // le stade et les compétences validées sont dans la progression avant la sauvegarde
  // En détour, l'item fait avancer le détour (avant la sauvegarde : il voyage avec
  // la progression) ; il n'entre pas dans une série de 10 : le détour n'a pas de bilan.
  const detour = etat.perimetre?.detour && etat.progression.routage_en_cours;
  const statutDetour = detour ? noterItemDetour(etat.progression.routage_en_cours, etat.item, diagnostic) : null;
  if (!detour) etat.session.push({ competences: etat.item.competences, juste: diagnostic.juste });
  rendreDevoirs(); // l'avancement d'un devoir vient de bouger
  etat.saisie.apresVerdict?.(diagnostic); // la chasse annote ses propositions
  afficherRetour(diagnostic, true);
  if (statutDetour) afficherSuiteDetour(statutDetour);
  // Venu par la porte de la carte : la réponse qui valide l'étape le dit tout de suite.
  if (etat.perimetre?.porte && evolution.validees.includes(etat.perimetre.geste)) $('retour-message').append(' Étape validée : elle est dorée sur la carte.');
  // 15 justes d'affilée (et 30, 45…) : on PROPOSE la partie bonus. Pas pendant un
  // détour : on est là pour revenir à un exercice. Pas en aperçu : rien n'y compte.
  if (!detour && !etat.apercu && bonusPropose(serieAvant, etat.progression.serie)) $('bonus-proposition').hidden = false;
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
  // Venu par la porte de la carte : on peut y revenir, et on sait si l'étape y est dorée.
  const porte = etat.perimetre?.porte ?? null;
  $('bilan-carte').hidden = !porte;
  $('bilan-etape').hidden = !(porte && Object.hasOwn(etat.progression.validees, etat.perimetre.geste));
  $('bilan').hidden = false;
  etat.progression.sessions.push({ date: new Date().toISOString(), nbItems: etat.session.length, nbJustes: etat.session.filter((t) => t.juste).length, suggestion: bilan.suggestion });
  etat.session = [];
  $('encore').focus();
}

/**
 * Le moment d'évolution : le dragon en grand, l'animation, une phrase, un
 * bouton. Pas de minuterie : il reste tant qu'on ne touche pas, pour le
 * montrer. À la fermeture, l'en-tête est redessiné et le focus revient au
 * bouton qui fait avancer : `cible` s'il est donné (l'onglet Physique a le
 * sien), sinon Suivant, ou Encore une série.
 */
function montrerEvolution(stade, cible = null) {
  const dialogue = $('dialogue-evolution');
  const nom = nomPropre(etat.progression.creature.nom);
  const dessin = rendreCreature($('evolution-dessin'), stade, { nom });
  dessin.classList.add('evolue');
  // « sort de l'œuf » à l'éclosion, « devient un … » ensuite : un nom de
  // stade n'est pas une phrase.
  $('evolution-texte').textContent = stade === 1 ? `${nom} sort de l’œuf !` : `${nom} devient un ${NOMS_STADES[stade]} !`;
  dialogue.addEventListener('close', () => {
    rendreEntete();
    // Le premier bouton visible qui fait avancer (en détour, ce peut être « Revenir à l'exercice »).
    (cible ?? ['suivant', 'retour-exercice', 'encore'].map($).find((b) => !b.hidden) ?? $('encore')).focus();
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
    // Un niveau pas encore ouvert est estompé, rien de plus : ses gestes se jouent quand même (onglet Gestes, carte du jeu).
    bloc.className = `niveau ${ouvert ? '' : 'plus-loin'}`;
    // Le bonus s'annonce comme tel, sans numéro.
    bloc.innerHTML = `<h3><span>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}${ouvert ? '' : ' (plus loin sur le sentier)'}</span></h3>`;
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
  // En aperçu : les devoirs de l'enfant, par la route parent, sans copie locale.
  if (etat.apercu) {
    try {
      const r = await fetch(`/api/parent/devoirs/${encodeURIComponent(etat.apercu)}`);
      etat.devoirs = r.ok ? await r.json() : [];
    } catch { etat.devoirs = []; }
    return rendreDevoirs();
  }
  try {
    const r = await fetch('/api/devoirs');
    if (r.status === 401) return sessionTerminee();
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
    // Un devoir de chapitres seuls (23/12/2026) n'a pas d'exercice ici : il se fait dans le jeu.
    if (a.etat !== 'fait' && !seFaitDansLAppli(d)) {
      article.insertAdjacentHTML('beforeend', '<p class="note">Ce devoir se fait dans le jeu de sciences.</p>');
    } else if (a.etat !== 'fait') {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.textContent = 'Travailler ce devoir';
      bouton.addEventListener('click', () => travaillerDevoir(d));
      article.append(bouton);
    }
    bloc.append(article);
  }
  // Le rappel du devoir en cours, avec son avancement ; caché s'il n'y en a pas
  // (l'atelier d'un geste a son propre bandeau).
  $('devoir-actif').hidden = !etat.perimetre?.devoir;
  if (etat.perimetre?.devoir) {
    const d = etat.perimetre.devoir;
    const a = avancement(d, etat.progression);
    $('devoir-actif-texte').textContent = `Devoir : ${libellePerimetre(d)} · ${a.fait} / ${d.nombre}`;
  }
}

/** Restreint l'engin au périmètre du devoir, à partir de l'item suivant. */
function travaillerDevoir(devoir) {
  etat.perimetre = { devoir, niveaux: devoir.niveaux, competences: devoir.competences };
  oublierLaPorte();
  $('atelier-actif').hidden = true;
  rendreDevoirs();
  nouvelItem();
}

/** Revient au tirage ordinaire de l'engin. */
function quitterDevoir() {
  etat.perimetre = null;
  $('devoir-actif').hidden = true;
  nouvelItem();
}

// ── Gestes et atelier (tranche 8) ────────────────────────────────────────────

/** Le nom d'un geste, pour l'élève : le libellé d'algèbre s'il existe, sinon celui du registre. */
function nomDuGeste(code) {
  return LIBELLES_COMPETENCES[code] ?? GESTES[code].nom;
}

/** L'état d'un geste en une courte phrase, comme sur la Carte. */
function etatDuGeste(code) {
  const { taux, maitrisee, nbTentatives } = etatCompetence(etat.progression, code);
  if (maitrisee) return 'maîtrisée';
  if (nbTentatives > 0) return `${Math.round(taux * 100)} % sur ${nbTentatives}`;
  return 'pas encore';
}

/**
 * L'onglet Gestes : les gestes, famille par famille, avec leur état, les
 * modèles où ils servent, les prérequis à voir avant (un conseil, jamais un
 * verrou), et un bouton « S'entraîner ». Depuis la tranche 18, un geste
 * d'algèbre se travaille même si son niveau n'est pas encore ouvert : le
 * sentier des niveaux conseille un ordre, il n'interdit rien (le tirage se
 * fait alors dans les niveaux du geste, sans en ouvrir aucun : adaptatif.js).
 * Seul un geste sans gabarit encore est « bientôt ».
 */
function rendreGestes() {
  const bloc = $('gestes');
  bloc.innerHTML = '';
  for (const famille of [['algebre', 'Algèbre'], ['geometrie', 'Géométrie'], ['physique', 'Physique']]) {
    const section = document.createElement('section');
    section.className = 'niveau';
    section.innerHTML = `<h3><span>${famille[1]}</span></h3>`;
    for (const code of CODES_GESTES.filter((c) => GESTES[c].famille === famille[0])) {
      const geste = GESTES[code];
      const { maitrisee } = etatCompetence(etat.progression, code);
      const ligne = document.createElement('div');
      ligne.className = `geste ${maitrisee ? 'maitrisee' : ''}`;
      const details = [];
      const modeles = modelesDuGeste(code);
      // Le nom du modèle (« Chute libre », « Pythagore »), pas son identifiant.
      if (modeles.length) details.push(`sert dans : ${modeles.map((m) => (modelesAccessibles(null).find((x) => x.id === m)?.nom ?? m).toLowerCase()).join(', ')}`);
      // Les prérequis DIRECTS non maîtrisés (les transitifs feraient une liste
      // sans fin pour l'algèbre, dont les niveaux disent déjà l'ordre).
      const prerequis = (geste.prerequis ?? []).filter((p) => !etatCompetence(etat.progression, p).maitrisee);
      if (prerequis.length) details.push(`conseillé avant : ${prerequis.map(nomDuGeste).join(', ')}`);
      ligne.innerHTML = `<div class="ligne"><span>${nomDuGeste(code)}</span><span class="etat">${etatDuGeste(code)}</span></div>`
        + (details.length ? `<p class="details">${details.join(' · ')}</p>` : '');
      const { nus, habilles } = gabaritsDuGeste(code);
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'entrainer';
      if (nus.length + habilles.length === 0) {
        bouton.textContent = 'Bientôt';
        bouton.disabled = true;
      } else {
        bouton.textContent = 'S’entraîner';
        bouton.addEventListener('click', () => travaillerGeste(code));
      }
      ligne.append(bouton);
      section.append(ligne);
    }
    bloc.append(section);
  }
}

/**
 * Ouvre l'atelier d'un geste : l'écran Jouer, restreint à ce geste, avec son
 * bandeau. Ouvert depuis la carte du jeu de sciences (tranche 18), l'atelier
 * s'appelle « Étape de la carte » et propose d'y revenir.
 * Reçoit : code (le geste), et retourCarte, l'adresse du retour à la carte
 *          telle que porte.js l'a acceptée, ou null (onglet Gestes, physique,
 *          ou porte sans retour sûr : un atelier ordinaire).
 * Renvoie : rien.
 */
function travaillerGeste(code, retourCarte = null) {
  etat.perimetre = retourCarte ? { geste: code, porte: retourCarte } : { geste: code };
  oublierLaPorte(); // sans effet à l'ouverture par la porte elle-même (demarrer ne lève le drapeau qu'après)
  $('devoir-actif').hidden = true;
  $('atelier-actif').hidden = false;
  $('atelier-actif-texte').textContent = `${retourCarte ? 'Étape de la carte' : 'Atelier'} : ${nomDuGeste(code)}`;
  $('retour-carte').hidden = !retourCarte;
  montrerEcran('jeu');
  nouvelItem();
}

/** Vrai entre l'appui sur « Revenir à la carte » et le départ de la page. */
let retourCarteEnCours = false;

/**
 * Revient à la carte du jeu de sciences, par l'adresse que la porte a acceptée.
 * On attend d'abord la sauvegarde en cours : quitter la page pendant l'envoi
 * pourrait l'annuler, et l'étape qu'on vient de valider ne serait pas dorée à
 * l'arrivée (la carte lit la progression gardée par le serveur). L'attente
 * est bornée : un réseau qui ne répond pas ne doit pas enfermer l'élève ici.
 * Rien n'est perdu dans ce cas : la copie locale est déjà écrite, et le
 * prochain chargement de la page la renvoie.
 * Reçoit : rien. Renvoie : une promesse (la page change avant qu'elle serve).
 */
async function revenirALaCarte() {
  const adresse = etat.perimetre?.porte;
  if (!adresse || retourCarteEnCours) return; // un second appui pendant l'attente ne fait rien
  montrerRetourCarteEnCours(true);
  await Promise.race([sauvegardeEnCours, new Promise((suite) => setTimeout(suite, ATTENTE_RETOUR_CARTE_MS))]);
  location.href = adresse;
}

/**
 * Montre, ou efface, l'attente du retour à la carte sur ses deux boutons (le
 * bandeau et le bilan) : pendant l'envoi, qui peut durer quatre secondes sur
 * un mauvais réseau, l'élève voit que son appui a été pris.
 * On l'efface quand le navigateur ressort cette page de sa mémoire (touche
 * « précédent » depuis la carte) : sans cela, les boutons resteraient éteints.
 * Reçoit : enCours (booléen). Renvoie : rien.
 */
function montrerRetourCarteEnCours(enCours) {
  retourCarteEnCours = enCours;
  for (const id of ['retour-carte', 'bilan-carte']) {
    $(id).disabled = enCours;
    $(id).textContent = enCours ? 'Retour à la carte…' : 'Revenir à la carte';
  }
}

/**
 * Retire la porte de l'adresse (« ?geste=…&retour=… ») dès que l'élève quitte
 * l'étape de la carte pour autre chose : sans cela, recharger la page le
 * ramènerait dans l'étape qu'il vient de quitter. Les autres paramètres de
 * l'adresse ne sont pas touchés, et rien ne se passe si la page n'a pas été
 * ouverte par la porte.
 * Reçoit : rien. Renvoie : rien.
 */
function oublierLaPorte() {
  if (!etat.porteDansLAdresse) return;
  etat.porteDansLAdresse = false;
  const adresse = new URL(location.href);
  adresse.searchParams.delete('geste');
  adresse.searchParams.delete('retour');
  history.replaceState(null, '', adresse.pathname + adresse.search + adresse.hash);
}

// ── Le détour d'un exercice de physique (tranche 11) ─────────────────────────

/** Le titre de l'exercice d'où vient le détour en cours, entre guillemets (espaces insécables : ils ne se séparent pas du titre). */
function titreDuDetour(routage) {
  let titre = routage.exercice;
  try { titre = exerciceParId(routage.exercice).exercice.titre; } catch { /* un exercice disparu : l'identifiant */ }
  return `«\u00a0${titre}\u00a0»`;
}

/**
 * Ouvre le détour en cours (progression.routage_en_cours) : l'écran Jouer,
 * restreint au geste, avec son bandeau. Appelé par l'onglet Physique (départ,
 * ou « Reprendre le détour ») et par le bandeau de reprise de Jouer.
 */
function travaillerDetour() {
  const routage = etat.progression.routage_en_cours;
  if (!routage) return;
  etat.perimetre = { geste: routage.geste, detour: true };
  oublierLaPorte();
  $('devoir-actif').hidden = true;
  $('atelier-actif').hidden = true;
  $('detour-actif').hidden = false;
  $('detour-actif-texte').textContent = `Détour : ${nomDuGeste(routage.geste)} — retour vers ${titreDuDetour(routage)}`;
  montrerEcran('jeu');
  nouvelItem();
  // Un détour repris alors qu'on pouvait déjà revenir (critère atteint, ou plafond
  // d'items) : le bouton de retour tout de suite, à côté du nouvel item.
  if (routage.statut !== 'en_cours') {
    $('retour-exercice').textContent = routage.statut === 'pret' ? 'Revenir à l’exercice' : 'Revenir à l’exercice quand même';
    $('retour-exercice').hidden = false;
  }
}

/**
 * Quitte le détour sans le finir : il attend, et le bandeau « Reprendre » de
 * Jouer le propose. Jouer revient au tirage ordinaire (relecture du 09/11 :
 * sans ce bouton, Jouer restait coincé dans le détour).
 */
function quitterDetour() {
  etat.perimetre = null;
  $('detour-actif').hidden = true;
  nouvelItem();
}

/**
 * Après un item du détour : selon le statut, le bouton de retour.
 *   'pret'    : le critère est atteint : on revient (Suivant disparaît) ;
 *   'partiel' : 8 items sans le critère : la correction est déjà affichée ;
 *               « Revenir à l'exercice quand même » ou continuer (Suivant).
 */
function afficherSuiteDetour(statut) {
  if (statut === 'en_cours') {
    $('retour-exercice').hidden = true; // un échec après « pret » : il faut retrouver le critère
    return;
  }
  const titre = titreDuDetour(etat.progression.routage_en_cours);
  if (statut === 'pret') {
    $('retour-message').append(` Tu tiens le geste : on retourne à ${titre}.`);
    $('suivant').hidden = true;
    $('retour-exercice').textContent = 'Revenir à l’exercice';
  } else {
    $('retour-message').append(' Tu peux revenir à l’exercice quand même, ou continuer à t’entraîner.');
    $('retour-exercice').textContent = 'Revenir à l’exercice quand même';
    $('suivant').textContent = 'Continuer à m’entraîner';
  }
  $('retour-exercice').hidden = false;
  $('retour-exercice').focus();
}

/** Revient à l'exercice : l'onglet Physique le reconstruit (ecran-physique.revenir). */
function revenirALExercice() {
  etat.perimetre = null;
  $('detour-actif').hidden = true;
  physique.revenir();
}

/**
 * Le bandeau de reprise en haut de Jouer : un détour attend (fermeture de
 * l'application, autre onglet, autre atelier), et on n'est pas dedans.
 */
function rendreReprise() {
  const routage = etat.progression?.routage_en_cours;
  const visible = Boolean(routage) && !etat.perimetre?.detour;
  $('reprise-detour').hidden = !visible;
  if (visible) $('reprise-detour-texte').textContent = `Un détour est en cours : ${nomDuGeste(routage.geste)}, pour revenir à ${titreDuDetour(routage)}.`;
  if (!etat.perimetre?.detour) $('detour-actif').hidden = true;
}

/** Quitte l'atelier : retour au tirage ordinaire. */
function quitterAtelier() {
  etat.perimetre = null;
  oublierLaPorte();
  $('atelier-actif').hidden = true;
  nouvelItem();
}

// ── La partie bonus des astéroïdes (tranche 13) ──────────────────────────────

/** Lance une partie : l'écran des astéroïdes, et la fin qui inscrit le score. */
function jouerAsteroides() {
  $('bonus-proposition').hidden = true;
  $('ast-fin').hidden = true;
  montrerEcran('asteroides');
  etat.asteroides = lancerAsteroides({
    section: $('ecran-asteroides'),
    progression: () => etat.progression,
    hasard,
    surFin: finirAsteroides,
  });
}

/** La fin d'une partie : le score inscrit (le record ne fait que monter), sauvegardé, montré. */
async function finirAsteroides(partie) {
  // Une partie quittée sans avoir rien attrapé n'encombre pas l'historique (relecture du 16/11).
  if (partie.pieces === 0 && partie.questions === 0 && partie.vies === CONFIG.ASTEROIDES_VIES) {
    $('ast-fin').hidden = true;
    return;
  }
  const { record, nouveauRecord } = enregistrerPartieBonus(etat.progression, partie, new Date().toISOString());
  const q = partie.questions;
  $('ast-fin-texte').textContent = `Partie finie : ${partie.score} points, ${q} question${q > 1 ? 's' : ''} réussie${q > 1 ? 's' : ''}.`;
  $('ast-fin-record').textContent = nouveauRecord ? 'Nouveau record !' : `Ton record : ${record}.`;
  $('ast-fin').hidden = false;
  $('ast-rejouer').focus();
  await sauvegarder();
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
    etat.progression = e.progressionServeur; // déjà migrée par stockage.js
    mettreAJourAcquis(etat.progression);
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
      // Le fichier remplace tout, sauf les étapes dorées : celles de la
      // progression qu'on quitte sont gardées, comme après une réinitialisation
      // (une étape dorée le reste pour toujours, choix du 27/11).
      reunirValidees(importee, etat.progression);
      etat.progression = importee;
      mettreAJourAcquis(etat.progression); // un export sans champ creature ou sans validees reste lisible
      await sauvegarder();
      rendreEntete();
      montrerEcran('jeu');
      nouvelItem();
    } catch (e) {
      alert(e.message);
    }
  });
  $('deconnexion').addEventListener('click', async () => {
    // Route A, H3. Sans réseau, on ne peut pas se déconnecter, et il ne faut surtout pas effacer
    // la copie locale : elle porte ce qui a été fait sans réseau.
    const statut = await statutDuServeur();
    if (statut === null) {
      alert(PAS_DE_RESEAU);
      return;
    }
    // La session est déjà éteinte (relecture de H3) : rien à déconnecter, et la copie locale
    // attend sans doute d'être envoyée. On va à la connexion, qui ramène ici ; rien n'est effacé.
    if (statut === 401) {
      location.href = '/connexion?suite=/exercices';
      return;
    }
    // Ce qui attend part d'abord ; ce qui n'a pas pu partir reste sur l'appareil, sous la clé de
    // ce compte (il partira à sa prochaine connexion). Le reste ne doit pas rester pour le compte suivant.
    await stockage.renvoyerSiAttente().catch(() => {});
    if (!stockage.oublierLocal()) alert('Tes réponses n’ont pas encore pu partir : elles restent sur cet appareil, et partiront à ta prochaine connexion.');
    oublierLaNoteDuJeu(); // ni les étapes dorées que le jeu de sciences a notées pour ce compte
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
 * La session a pris fin pendant que la page était ouverte (un envoi, le retour sur l'onglet ou
 * le retour du réseau ont reçu un 401). Route A, H3 : on ne part plus vers la connexion au milieu
 * d'un exercice. Un bandeau le dit, et « Me connecter » y mène quand le serveur répond ; la page
 * de connexion ramène ici, et la copie locale part alors (stockage.js, charger).
 */
function sessionTerminee() {
  $('session-terminee').hidden = false;
}

/** Un envoi est de nouveau accepté (une connexion faite dans un autre onglet) : le bandeau s'en va. */
function sessionRetrouvee() {
  $('session-terminee').hidden = true;
}

async function meConnecter() {
  $('me-connecter-avis').textContent = '';
  if (await leServeurRepond()) location.href = '/connexion?suite=/exercices';
  else $('me-connecter-avis').textContent = PAS_DE_RESEAU;
}

/**
 * La session est passée à un autre compte pendant que cette page restait
 * affichée (autre onglet, « page précédente ») : on la recharge. Elle redémarre
 * alors sur le compte connecté, avec sa progression à lui. Rien n'est perdu :
 * stockage.js a déjà écrit la copie locale du compte que la page montrait.
 */
function repartirSurLeCompteConnecte() {
  location.reload();
}

async function demarrer() {
  // Le compte connecté : il donne le nom provisoire et la clé locale. Hors
  // ligne, on se rabat sur le dernier compte vu sur cet appareil.
  let identifiant = null;
  let role = null; // hors ligne, inconnu : pas d'aperçu possible
  try {
    const reponse = await fetch('/api/compte');
    if (reponse.status === 401) return allerConnexion(); // page sortie du cache sans session
    const compte = await reponse.json();
    etat.nomAppProvisoire = compte.nomAppProvisoire ?? etat.nomAppProvisoire;
    identifiant = compte.identifiant;
    role = compte.role;
    etat.classe = compte.classe ?? null;
    $('lien-parent').hidden = compte.role !== 'parent'; // le parent peut jouer aussi
    try { localStorage.setItem(CLE_DU_DERNIER_COMPTE, identifiant); } catch { /* tant pis */ }
    // La classe, retenue pour les visites sans réseau (route A, H3) : le jeu la lit aussi.
    if (role === 'eleve') retenirLaClasse(localStorage, identifiant, etat.classe);
  } catch {
    // Sans réseau (route A, H3) : sur un appareil rattaché, son propriétaire ; sinon le dernier
    // compte vu. Et sa classe retenue : sans elle, tous les onglets se montraient.
    identifiant = compteHorsLigne(localStorage);
    etat.classe = classeRetenue(localStorage, identifiant);
  }
  $('me-connecter').addEventListener('click', meConnecter);
  // Le lien vers la page du parent (un parent connecté en ligne) : sans réseau, la page du parent
  // n'est pas dans la copie ; on le dit au lieu d'ouvrir une page d'erreur (route A, H3, § 5.9).
  $('lien-parent').addEventListener('click', async (evenement) => {
    evenement.preventDefault();
    if (await leServeurRepond()) location.href = '/parent';
    else alert(PAS_DE_RESEAU);
  });
  $('compte-nom').textContent = identifiant ? `Connecté : ${identifiant}` : '';
  etat.identifiant = identifiant ?? COMPTE_INCONNU;
  stockage = creerStockage({ identifiant: etat.identifiant, surDeconnexion: sessionTerminee, surAutreCompte: repartirSurLeCompteConnecte, surEnvoiReussi: sessionRetrouvee });
  // L'aperçu (« /?apercu=come », depuis la page parent) : le parent voit l'écran
  // de l'enfant avec SA progression, et rien ne s'enregistre nulle part. Le
  // serveur ne sert la progression d'un élève qu'au parent : pour un élève, ce
  // paramètre est ignoré ici, et le serveur refuserait de toute façon.
  const eleveApercu = new URLSearchParams(location.search).get('apercu');
  if (eleveApercu && role === 'parent') {
    etat.apercu = eleveApercu;
    stockage = creerStockageApercu({ eleve: eleveApercu, oublierLocal: stockage.oublierLocal });
    $('apercu-eleve').textContent = eleveApercu;
    $('apercu').hidden = false;
    $('compte-nom').textContent = `Connecté : ${identifiant} · aperçu de ${eleveApercu}`;
    // L'écran de l'enfant, onglets compris : sa classe, pas celle du parent.
    try {
      const eleves = await (await fetch('/api/parent/eleves')).json();
      etat.classe = eleves.find((e) => e.identifiant === eleveApercu)?.classe ?? null;
    } catch { /* hors ligne : tout reste visible */ }
  }
  // L'onglet Physique n'apparaît que si un modèle convient à la classe de l'élève
  // (décision du 16/11 : pas de chute libre en 4e). Sans classe, rien ne change.
  // L'onglet Problèmes (tranche 15) : visible dès qu'un modèle convient à la classe.
  document.querySelector('.onglets button[data-ecran="physique"]').hidden = modelesAccessibles(etat.classe).length === 0;
  montrerOngletSciences(); // sans attendre : la page continue de se préparer pendant que le serveur répond
  // Quand on revient sur la page (téléphone déverrouillé, onglet rouvert, « page
  // précédente »), on demande au serveur qui est connecté. Plus de session :
  // bandeau « Ta session est terminée » (route A, H3 ; avant : la page de connexion, au milieu
  // d'un exercice). Un autre compte : on recharge. Hors ligne, on ne sait pas : on reste. Le
  // détail est dans compte-de-la-page.js.
  surveillerLeCompte({ identifiant: () => etat.identifiant, surDeconnexion: sessionTerminee, surAutreCompte: repartirSurLeCompteConnecte });
  etat.progression = await stockage.charger();
  try {
    const memorise = localStorage.getItem(CLE_MODE);
    etat.modeForce = MODES.includes(memorise) ? memorise : null;
  } catch { /* pas de localStorage : l'engin choisit */ }
  // En silence : pas de cérémonie au chargement. C'est aussi ici que se fait le
  // rattrapage de la tranche 18 (les compétences des niveaux déjà franchis sont
  // notées validées) ; s'il a noté quelque chose, on l'enregistre plus bas.
  const acquisAuChargement = mettreAJourAcquis(etat.progression);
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
  $('quitter-atelier').addEventListener('click', quitterAtelier);
  $('retour-carte').addEventListener('click', revenirALaCarte);
  $('bilan-carte').addEventListener('click', revenirALaCarte);
  window.addEventListener('pageshow', (evenement) => { if (evenement.persisted) montrerRetourCarteEnCours(false); });
  physique = preparerPhysique({
    hasard,
    progression: () => etat.progression, // une fonction : un conflit de sauvegarde la remplace
    montrerEcran,
    nomDuGeste,
    // Une étape de geste s'inscrit comme un item de l'atelier : la fenêtre du
    // geste (avec le modèle et l'exercice), le dragon, l'en-tête.
    surTentative(item, verdict, temps, cible) {
      enregistrerTentative(etat.progression, item, verdict, temps);
      const evolution = mettreAJourAcquis(etat.progression);
      rendreEntete();
      if (evolution.evolue) montrerEvolution(evolution.stade, cible);
    },
    sauvegarder,
    travaillerGeste,
    gesteMaitrise: (code) => etatCompetence(etat.progression, code).maitrisee,
    partirEnDetour: travaillerDetour,
    modeles: () => modelesAccessibles(etat.classe), // les modèles de la classe de l'élève
  });
  $('retour-exercice').addEventListener('click', revenirALExercice);
  $('reprendre-detour').addEventListener('click', travaillerDetour);
  $('quitter-detour').addEventListener('click', quitterDetour);
  $('bonus-jouer').addEventListener('click', jouerAsteroides);
  $('reglage-bonus').addEventListener('click', jouerAsteroides); // la partie à la demande, depuis les Réglages
  $('bonus-plus-tard').addEventListener('click', () => { $('bonus-proposition').hidden = true; $('suivant').focus(); });
  $('ast-rejouer').addEventListener('click', jouerAsteroides);
  $('ast-retour').addEventListener('click', () => { montrerEcran('jeu'); nouvelItem(); });
  // L'onglet du navigateur caché : les astéroïdes attendent ; visible à nouveau, ils repartent.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') etat.asteroides?.suspendre();
    else if (!$('ecran-asteroides').hidden) etat.asteroides?.reprendre();
  });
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
  // La porte de la carte (tranche 18) : « /?geste=DIST&retour=/jeu-physique/ »
  // ouvre tout de suite l'atelier de ce geste. L'aperçu du parent ne l'ouvre
  // pas : il montre l'écran ordinaire de l'enfant.
  const porte = etat.apercu ? null : lireLaPorte(location.search);
  if (porte) travaillerGeste(porte.geste, porte.retour);
  else nouvelItem();
  etat.porteDansLAdresse = Boolean(porte); // après l'ouverture : tout autre atelier, devoir ou détour retirera la porte de l'adresse
  // Le rattrapage a noté des compétences : la carte les lit sur le serveur, on
  // les y envoie maintenant. En pratique une seule fois par élève, au premier
  // chargement après la tranche 18 ; si cet envoi échoue, le chargement suivant
  // recommence (le rattrapage relit les mêmes fenêtres), et c'est sans effet
  // quand il n'y a plus rien à noter.
  if (acquisAuChargement.validees.length > 0) await sauvegarder();
}

demarrer();
