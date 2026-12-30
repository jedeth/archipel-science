// client/js/parent.js — la page parent : un onglet par enfant, le suivi, les devoirs.
//
// Rôle : lire les données par les routes /api/parent/* et les afficher ;
// donner, clore et supprimer des devoirs ; réinitialiser une compétence ou
// tout ; voir et retirer les appareils de confiance, générer le code qui
// autorise un nouvel appareil (tranche sécurité). Elle ne calcule rien elle-même : suivi.js et devoirs.js font les
// calculs, testés en Node. Elle n'écrit jamais la progression d'un enfant :
// seuls la réinitialisation et l'en-tête des cartes la touchent, et c'est le serveur qui le fait.
// Dernier fichier de la couche cliente, avec interface.js.

import { NIVEAUX, LIBELLES_COMPETENCES, LIBELLES_ERREURS } from './gabarits.js';
import { NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
import {
  bilanCompetence, competencesVoisines, courbeMaitrise, echapperHtml, resumeEleve, resumePhysique, dessinerCourbe,
  competencesDuGabarit, suiviDUneCompetence, faconVisee, bilanDesEtats, htmlDUneCompetence, libelleDansLesTables,
} from './suivi.js';
import { GESTES } from './graphe.js';
import { exerciceParId } from './physique.js';
import { avancement, libelleDevoir } from './devoirs.js';
import { migrerProgression, aLaFormeDUneProgression } from './migration.js';
import { creerProgression } from './adaptatif.js';
import { oublierLaNoteDuJeu } from './note-du-jeu.js';
import { resumeDuJournal, revisionsDeLEnfant, phraseDesRevisions, ligneDesCartes } from './journal-du-jeu.js';
// Le tableau de bord (19/12/2026, V2-F) : la semaine de l'enfant, calculée sans DOM, testée en Node.
import { tableauDeBord, duree } from './tableau-de-bord.js';
import { filsAMontrer, phraseDuFil } from './fils-de-relecture.js';
import { confirmationValable, CE_QUI_REPART, CE_QUI_RESTE } from './repartir-de-zero.js';
// Les titres des étapes et des cartes, écrits par le jeu (npm run titres, dans
// jeu-physique). Le navigateur demande /commun/titres-du-jeu.js, que serveur.js sert.
import { TITRES_DU_JEU } from '../../../commun/titres-du-jeu.js';
// Les quatre réglages de l'en-tête des cartes du jeu (tranche M4b), écrits une fois dans commun/.
import { EN_TETES_DES_CARTES, lireLEnTeteDesCartes } from '../../../commun/en-tete-des-cartes.js';
// L'AVIS (30/12/2026, visite guidée T6). La note de visite est dans commun/ parce que les deux
// bouts en ont besoin et qu'ils ne se parlent pas autrement : cette page POSE, le jeu PREND.
import { poserLaNote } from '../../../commun/note-de-visite.js';
import { lignesDeLaPlanche, lAvisAQuelqueChoseADire } from './avis.js';
import { ETATS_DES_CHAPITRES, EN_CE_MOMENT, VU_EN_CLASSE, CHAPITRES_DU_MOMENT, chapitresDeLaClasse, lireLesChapitres } from '../../../commun/chapitres-du-moment.js';

const $ = (id) => document.getElementById(id);

// Les compétences de « Ma séance » (tranche E4) : la partie « seance » des titres du jeu, dans
// l'ordre du chapitre, avec leur nom, leurs façons de répondre et les libellés de leurs erreurs.
const SEANCE = TITRES_DU_JEU.seance ?? {};
// Dans la séance, un exercice est sa propre compétence (« vec-somme » travaille « vec-somme »).
// Object.hasOwn : seulement les neuf de la liste, jamais une clé inconnue de la progression.
const competencesDeLaSeance = (gabarit) => (Object.hasOwn(SEANCE, gabarit) ? [gabarit] : []);

// L'état de la page : l'enfant choisi et ce qu'on a lu pour lui.
// `journal` : ce que le jeu de sciences a déposé ({ faits, lignes, illisibles, plein }),
// ou null si la lecture a échoué.
const etat = { eleves: [], eleve: null, progression: null, devoirs: [], journal: null, compte: null };

/**
 * Un appel à l'API. Renvoie le JSON ; lève avec le message du serveur en cas
 * d'erreur ; renvoie à la connexion si la session a expiré (401).
 */
async function api(chemin, options = {}) {
  const r = await fetch(chemin, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (r.status === 401) { location.href = '/connexion'; throw new Error('Non connecté.'); }
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(corps.erreur ?? `Erreur ${r.status}`);
  return corps;
}

/** « lundi 13 octobre, 14:05 » ; un tiret si la date est illisible. */
function dateCourte(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

// ── Onglets ──────────────────────────────────────────────────────────────────

function rendreOnglets() {
  const nav = $('onglets-eleves');
  nav.innerHTML = '';
  for (const { identifiant } of etat.eleves) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = identifiant;
    b.setAttribute('aria-pressed', String(identifiant === etat.eleve));
    b.addEventListener('click', () => choisirEleve(identifiant));
    nav.append(b);
  }
}

async function choisirEleve(identifiant) {
  etat.eleve = identifiant;
  rendreOnglets();
  await recharger();
}

/** Relit la progression et les devoirs de l'enfant choisi, puis redessine tout. */
async function recharger() {
  [etat.progression, etat.devoirs, etat.journal] = await Promise.all([
    api(`/api/parent/progression/${etat.eleve}`),
    api(`/api/parent/devoirs/${etat.eleve}`),
    // Le journal du jeu de sciences. S'il ne se lit pas, le reste de la page
    // s'affiche quand même : `null` fera écrire « n'a pas pu être lu ».
    api(`/api/parent/journal/${etat.eleve}`).catch(() => null),
  ]);
  // Un compte neuf n'a pas encore de fichier (le serveur répond `{}`) : on
  // part d'une progression neuve plutôt que de laisser les calculs trébucher.
  // Un fichier qui existe est migré ici, jamais remplacé : le serveur ne migre
  // rien, et un fichier sans numéro de version est un fichier, pas un vide.
  etat.progression = aLaFormeDUneProgression(etat.progression) ? migrerProgression(etat.progression) : creerProgression();
  for (const id of ['tableau', 'inventaire', 'resume', 'seance', 'suivi', 'sessions', 'jeu-sciences', 'devoirs', 'reinitialisation']) $(id).hidden = false;
  // L'instant présent, lu une seule fois : toute la page compte les jours depuis le même moment.
  const maintenant = Date.now();
  rendreTableau(maintenant);
  rendreResume();
  rendreSeance(maintenant);
  rendreSuivi(maintenant);
  rendreSessions();
  rendreJeuDeSciences();
  rendreEnTete();
  rendreEnPreparation();
  rendreVoixHaute();
  rendreChapitres();
  rendreDevoirs();
  rendreRepartirDeZero();
}

// ── Le tableau de bord (19/12/2026, V2-F) ────────────────────────────────────

/** « 3 étapes », « 1 étape » : le nombre et son nom accordé (le pluriel par défaut ajoute un s). */
const nombreDe = (nombre, singulier, pluriel = `${singulier}s`) => `${nombre} ${nombre > 1 ? pluriel : singulier}`;

/** « lundi 14 décembre » pour un jour écrit « 2026-12-14 », ou pour un instant. */
function jourEnToutesLettres(jourOuInstant) {
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(jourOuInstant) ? `${jourOuInstant}T00:00:00` : jourOuInstant);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Ajoute à une liste une ligne de texte (textContent : les noms viennent du fichier de l'enfant). */
function ajouterUneLigne(liste, texte) {
  const li = document.createElement('li');
  li.textContent = texte;
  liste.append(li);
}

/**
 * Le haut de l'onglet : la semaine de l'enfant en trois chiffres, quelques lignes, où il en est,
 * ce qu'il a croisé en construction. Les calculs sont dans tableau-de-bord.js.
 * Reçoit : l'instant présent, en millisecondes (lu une fois par recharger).
 */
function rendreTableau(maintenant) {
  // L'état de chaque compétence, pour dire lesquelles sont « à revoir » : celles de « Ma séance »,
  // puis celles de l'algèbre, chacune une fois.
  const codesDeLAlgebre = [...new Set(NIVEAUX.flatMap((niveau) => niveau.competences))];
  const suivis = [
    ...Object.keys(SEANCE).map((code) => ({ nom: SEANCE[code].nom, etat: suiviDUneCompetence(etat.progression, code, competencesDeLaSeance, maintenant).etat })),
    ...codesDeLAlgebre.map((code) => ({ nom: LIBELLES_COMPETENCES[code] ?? code, etat: suiviDUneCompetence(etat.progression, code, competencesDuGabarit, maintenant).etat })),
  ];
  const t = tableauDeBord({ faits: etat.journal?.faits ?? null, progression: etat.progression, titres: TITRES_DU_JEU, suivis, maintenant: new Date(maintenant) });
  const { semaine } = t;

  $('tableau-titre').textContent = `La semaine de ${etat.eleve}`;
  $('tableau-depuis').textContent = `Depuis ${jourEnToutesLettres(t.depuis)}.`;
  $('inventaire-titre').textContent = `Tout le détail de ${etat.eleve}`;

  // Les trois chiffres.
  const chiffres = $('tableau-chiffres');
  chiffres.innerHTML = '';
  for (const { cle, nombre, libelle } of t.chiffres) {
    const li = document.createElement('li');
    li.dataset.cle = cle;
    const fort = document.createElement('strong');
    fort.textContent = String(nombre);
    const mot = document.createElement('span');
    mot.textContent = libelle;
    li.append(fort, mot);
    chiffres.append(li);
  }
  $('tableau-journal').hidden = t.journalLu;
  $('tableau-journal').textContent = t.journalLu ? '' : 'Le journal du jeu n’a pas pu être lu : ce qui vient du jeu manque.';

  // Une ligne pour le reste de la semaine ; rien d'écrit pour ce qui vaut zéro.
  const morceaux = [];
  if (semaine.cartes > 0) morceaux.push(nombreDe(semaine.cartes, 'carte gagnée', 'cartes gagnées'));
  if (semaine.minutes > 0) morceaux.push(`${duree(semaine.minutes)} à répondre aux exercices`);
  if (semaine.series > 0) morceaux.push(nombreDe(semaine.series, 'série de l’Olympiade', 'séries de l’Olympiade'));
  if (semaine.revisions.dues > 0) morceaux.push(nombreDe(semaine.revisions.dues, 'carte à revoir', 'cartes à revoir') + ' aujourd’hui');
  const rien = morceaux.length === 0 && semaine.etapes.length === 0 && semaine.revisions.faites === 0 && semaine.exercices === 0;
  $('tableau-semaine').textContent = rien ? 'Rien de neuf cette semaine pour l’instant.' : morceaux.length > 0 ? `${morceaux.join(' · ')}.` : '';

  // Les étapes découvertes, par leur titre et leur île.
  const etapes = $('tableau-etapes');
  etapes.innerHTML = '';
  for (const e of semaine.etapes) ajouterUneLigne(etapes, `Découverte : «\u00a0${e.titre}\u00a0»${e.ile ? `, ${e.ile}` : ''}`);

  // Où il en est : ses îles, et ses compétences à revoir.
  $('tableau-titre-iles').textContent = `Où en est ${etat.eleve}`;
  const iles = $('tableau-iles');
  iles.innerHTML = '';
  if (t.iles.length === 0) ajouterUneLigne(iles, 'Aucune étape traversée pour l’instant.');
  for (const ile of t.iles) ajouterUneLigne(iles, `${ile.nom} : ${nombreDe(ile.traversees, 'étape')} sur ${ile.total}`);
  $('tableau-fragiles').textContent = t.fragiles.length > 0 ? `À revoir dans les exercices : ${t.fragiles.join(', ')}.` : 'Aucune compétence à revoir dans les exercices.';

  // Croisé en construction.
  const construction = $('tableau-construction');
  construction.innerHTML = '';
  if (t.enConstruction.length === 0) ajouterUneLigne(construction, 'Rien pour l’instant.');
  for (const c of t.enConstruction) {
    ajouterUneLigne(construction, `«\u00a0${c.titre}\u00a0»${c.ile ? `, ${c.ile}` : ''} : touchée ${nombreDe(c.jours, 'jour')}, la dernière fois ${jourEnToutesLettres(c.derniere)}`);
  }
}

// ── Les étapes en préparation (17/12/2026) ───────────────────────────────────

/** Coche la case si l'enfant choisi voit les étapes en préparation (décochée par défaut). */
function rendreEnPreparation() {
  $('choix-en-preparation').checked = etat.progression?.montrerEnPreparation === true;
  $('etat-en-preparation').textContent = '';
}

/** Le parent coche ou décoche : le serveur le range ; la page dit si c'est fait. */
async function changerLEnPreparation() {
  const valeur = $('choix-en-preparation').checked;
  const eleve = etat.eleve;
  $('etat-en-preparation').textContent = 'Enregistrement…';
  try {
    await api(`/api/parent/en-preparation/${eleve}`, { method: 'POST', body: JSON.stringify({ montrerEnPreparation: valeur }) });
    if (etat.progression) { if (valeur) etat.progression.montrerEnPreparation = true; else delete etat.progression.montrerEnPreparation; }
    $('etat-en-preparation').textContent = `Enregistré : ${eleve} le verra à sa prochaine ouverture du jeu.`;
  } catch (erreur) {
    // Refusé (pas encore de partie, réseau) : la case revient au réglage connu, et la page dit pourquoi.
    $('choix-en-preparation').checked = etat.progression?.montrerEnPreparation === true;
    $('etat-en-preparation').textContent = `Non enregistré : ${erreur.message}`;
  }
}

// ── La lecture à voix haute (21/12/2026, V2-J) ──────────────────────────────
// Le même chemin que les étapes en préparation, juste au-dessus.

/** Coche la case si le jeu lit les consignes à voix haute pour l'enfant choisi (décochée par défaut). */
function rendreVoixHaute() {
  $('choix-voix-haute').checked = etat.progression?.lectureAVoixHaute === true;
  $('etat-voix-haute').textContent = '';
}

/** Le parent coche ou décoche : le serveur le range ; la page dit si c'est fait. */
async function changerLaVoixHaute() {
  const valeur = $('choix-voix-haute').checked;
  const eleve = etat.eleve;
  $('etat-voix-haute').textContent = 'Enregistrement…';
  try {
    await api(`/api/parent/lecture-a-voix-haute/${eleve}`, { method: 'POST', body: JSON.stringify({ lectureAVoixHaute: valeur }) });
    if (etat.progression) { if (valeur) etat.progression.lectureAVoixHaute = true; else delete etat.progression.lectureAVoixHaute; }
    $('etat-voix-haute').textContent = `Enregistré : ${eleve} le verra à sa prochaine ouverture du jeu.`;
  } catch (erreur) {
    // Refusé (pas encore de partie, réseau) : la case revient au réglage connu, et la page dit pourquoi.
    $('choix-voix-haute').checked = etat.progression?.lectureAVoixHaute === true;
    $('etat-voix-haute').textContent = `Non enregistré : ${erreur.message}`;
  }
}

// ── Le chapitre du moment (23/12/2026, l'entraînement de 4e) ─────────────────
// Le même chemin que la lecture à voix haute. Pour un élève de 4e, une liste par chapitre : pas encore,
// en ce moment (un seul), vu en classe. Choisir « en ce moment » pour un chapitre range l'ancien chapitre
// du moment parmi les « vus en classe » : la classe est passée au suivant.

/** Le réglage de l'enfant choisi, ou rien s'il n'est pas d'une classe qui a des chapitres. */
function rendreChapitres() {
  const classe = etat.eleves.find((e) => e.identifiant === etat.eleve)?.classe ?? null;
  const chapitres = chapitresDeLaClasse(classe);
  $('formulaire-chapitres').hidden = chapitres.length === 0;
  const liste = $('liste-chapitres');
  liste.innerHTML = '';
  const reglage = lireLesChapitres(etat.progression?.chapitresDuMoment);
  for (const { cle, nom } of chapitres) {
    const ligne = document.createElement('label');
    ligne.className = 'chapitre';
    const texte = document.createElement('span');
    texte.textContent = nom.charAt(0).toUpperCase() + nom.slice(1);
    const select = document.createElement('select');
    select.dataset.chapitre = cle;
    for (const { valeur, libelle } of ETATS_DES_CHAPITRES) {
      const option = document.createElement('option');
      option.value = valeur;
      option.textContent = libelle;
      select.append(option);
    }
    select.value = reglage[cle] ?? '';
    select.addEventListener('change', () => changerLesChapitres(cle, select.value));
    ligne.append(texte, ' ', select);
    liste.append(ligne);
  }
  $('etat-chapitres').textContent = '';
}

/** Le parent change l'état d'un chapitre : le serveur range tout le réglage ; la page dit si c'est fait. */
async function changerLesChapitres(cle, valeur) {
  const eleve = etat.eleve;
  const reglage = { ...lireLesChapitres(etat.progression?.chapitresDuMoment) };
  // Un seul chapitre en ce moment : l'ancien passe parmi les chapitres vus.
  if (valeur === EN_CE_MOMENT) for (const [autre, etatDuChapitre] of Object.entries(reglage)) if (autre !== cle && etatDuChapitre === EN_CE_MOMENT) reglage[autre] = VU_EN_CLASSE;
  if (valeur === '') delete reglage[cle]; else reglage[cle] = valeur;
  $('etat-chapitres').textContent = 'Enregistrement…';
  try {
    const reponse = await api(`/api/parent/chapitres/${eleve}`, { method: 'POST', body: JSON.stringify({ chapitresDuMoment: reglage }) });
    if (etat.progression) { if (Object.keys(reponse.chapitresDuMoment).length > 0) etat.progression.chapitresDuMoment = reponse.chapitresDuMoment; else delete etat.progression.chapitresDuMoment; }
    rendreChapitres();
    $('etat-chapitres').textContent = `Enregistré : ${eleve} le verra à sa prochaine séance.`;
  } catch (erreur) {
    // Refusé (pas encore de partie, réseau) : les listes reviennent au réglage connu, et la page dit pourquoi.
    rendreChapitres();
    $('etat-chapitres').textContent = `Non enregistré : ${erreur.message}`;
  }
}

// ── L'en-tête des cartes du jeu (tranche M4b) ────────────────────────────────

/** Remplit la liste du réglage avec celui de l'enfant choisi (la classe s'il n'en a pas). */
function rendreEnTete() {
  const select = $('choix-en-tete');
  select.innerHTML = '';
  for (const { valeur, libelle } of EN_TETES_DES_CARTES) {
    const option = document.createElement('option');
    option.value = valeur;
    option.textContent = libelle;
    select.append(option);
  }
  select.value = lireLEnTeteDesCartes(etat.progression?.enTeteDesCartes);
  montrerLExemple();
  $('etat-en-tete').textContent = '';
}

/** Sous la liste : ce que l'enfant lira en tête d'une carte de seconde, avec le réglage choisi. */
function montrerLExemple() {
  const choisi = EN_TETES_DES_CARTES.find((e) => e.valeur === $('choix-en-tete').value);
  $('exemple-en-tete').textContent = choisi ? `Par exemple : ${choisi.exemple}.` : '';
}

/** Le parent change le réglage : le serveur le range ; la page dit si c'est fait. */
async function changerLEnTete() {
  const valeur = $('choix-en-tete').value;
  const eleve = etat.eleve;
  montrerLExemple();
  $('etat-en-tete').textContent = 'Enregistrement…';
  try {
    await api(`/api/parent/en-tete/${eleve}`, { method: 'POST', body: JSON.stringify({ enTeteDesCartes: valeur }) });
    if (etat.progression) etat.progression.enTeteDesCartes = valeur;
    $('etat-en-tete').textContent = `Enregistré : ${eleve} le verra à sa prochaine ouverture du jeu.`;
  } catch (erreur) {
    // Refusé (pas encore de partie, réseau) : la liste revient au réglage connu, et la page dit pourquoi.
    $('choix-en-tete').value = lireLEnTeteDesCartes(etat.progression?.enTeteDesCartes);
    montrerLExemple();
    $('etat-en-tete').textContent = `Non enregistré : ${erreur.message}`;
  }
}

// ── Suivi ────────────────────────────────────────────────────────────────────

function rendreResume() {
  const r = resumeEleve(etat.progression);
  rendreCreature($('resume-dessin'), r.stade, { nom: nomPropre(r.nom) });
  $('resume-titre').textContent = `${etat.eleve} · ${nomPropre(r.nom)}, ${NOMS_STADES[r.stade]}`;
  // L'aperçu (14/12/2026) : l'Archipel-science comme l'enfant le voit, avec sa progression,
  // sans rien enregistrer ; depuis le retrait de l'ancienne appli (23/12/2026), son lien « ← Ma page »
  // ramène ici. Les adresses « /apercu/… » sont dans serveur.js.
  $('voir-ecran').href = `/jeu-physique/?retour=${encodeURIComponent(`/apercu/${etat.eleve}/`)}`;
  $('voir-ecran').textContent = `Voir l’écran de ${etat.eleve}`;
  $('resume-texte').textContent = `${r.maitrisees} compétence${r.maitrisees > 1 ? 's' : ''} maîtrisée${r.maitrisees > 1 ? 's' : ''} sur ${r.total} · niveaux ouverts : ${r.niveauxOuverts.join(', ')}`;
  $('resume-session').textContent = r.derniereSession
    ? `Dernière session : ${dateCourte(r.derniereSession.date)}, ${r.derniereSession.nbJustes} justes sur ${r.derniereSession.nbItems}.`
    : 'Pas encore de session.';
  const records = Object.entries(r.records).map(([n, rec]) => `niveau ${n} : ${rec.justes}`);
  $('resume-records').textContent = records.length ? `Records de défi : ${records.join(' · ')}.` : 'Pas encore de défi.';
  // La physique (tranche 11, version minimale) : les exercices faits, les
  // détours par l'atelier et comment ils ont fini, le geste qui en coûte le plus.
  const ph = resumePhysique(etat.progression);
  if (ph.exercices.length === 0) {
    $('resume-physique').textContent = 'Pas encore de problème (chute libre, Pythagore…).';
  } else {
    const faits = ph.exercices.reduce((n, e) => n + e.tentatives, 0);
    const lignes = ph.exercices.filter((e) => e.detours).map((e) => {
      const d = e.detours;
      const moyenne = Math.round((d.items / d.declenches) * 10) / 10;
      let titre = e.id;
      try { titre = exerciceParId(e.id).exercice.titre; } catch { /* un exercice disparu : l'identifiant */ }
      return `${titre} : ${d.declenches} détour${d.declenches > 1 ? 's' : ''}, ${d.reussis} retour${d.reussis > 1 ? 's' : ''} réussi${d.reussis > 1 ? 's' : ''}, ${d.echoues} échoué${d.echoues > 1 ? 's' : ''}${d.partiels ? `, ${d.partiels} partiel${d.partiels > 1 ? 's' : ''}` : ''}, ${String(moyenne).replace('.', ',')} items par détour`;
    });
    const geste = ph.gesteDetours ? ` Le geste qui provoque le plus de détours : ${GESTES[ph.gesteDetours.code]?.nom ?? ph.gesteDetours.code} (${ph.gesteDetours.nombre}).` : ' Aucun détour.';
    $('resume-physique').textContent = `Problèmes : ${faits} exercice${faits > 1 ? 's' : ''} fait${faits > 1 ? 's' : ''}.${geste}${lignes.length ? ` ${lignes.join(' · ')}.` : ''}`;
  }
}

/**
 * « Ma séance — les vecteurs » (tranche E4) : le bilan des états, puis une ligne par compétence
 * de la séance (état, chiffres, façon visée, phrase, erreurs, courbe). Un enfant qui n'a encore
 * répondu à aucun exercice de vecteurs (Saul, Lélio) voit une phrase seule, pas neuf « jamais vue ».
 * Reçoit : l'instant présent, en millisecondes (lu une fois par recharger).
 */
function rendreSeance(maintenant) {
  // Depuis la séance commune (20/12/2026), la séance a plusieurs programmes (les vecteurs, le calcul
  // de 4e…) : on les montre un par un, et seulement ceux que l'enfant a commencés.
  const programmes = groupesDeLaSeance(Object.keys(SEANCE));
  const conteneur = $('seance-competences');
  conteneur.innerHTML = '';
  const commences = [];
  for (const { nom, codes } of programmes) {
    const suivis = codes.map((code) => suiviDUneCompetence(etat.progression, code, competencesDeLaSeance, maintenant));
    if (suivis.every((s) => s.etat === 'jamais-vue')) continue;
    commences.push(...suivis);
    // Un titre par programme, avec une majuscule : « Les vecteurs », « Le calcul de 4e ».
    const titre = document.createElement('h3');
    titre.textContent = nom.charAt(0).toUpperCase() + nom.slice(1);
    conteneur.append(titre);
    codes.forEach((code, i) => {
      // Le libellé d'une erreur : celui de la compétence (écrit dans le jeu), sinon celui de
      // l'appli (« erreur de calcul (sans nom) » pour un nombre mal recopié), sinon le code.
      const libelleDe = (e) => libelleDansLesTables(e, SEANCE[code].erreurs, LIBELLES_ERREURS);
      // insertAdjacentHTML('beforeend', …) : ajoute le HTML à la fin du conteneur.
      conteneur.insertAdjacentHTML('beforeend', htmlDUneCompetence({
        nom: SEANCE[code].nom,
        suivi: suivis[i],
        bilan: bilanCompetence(etat.progression, code, competencesDeLaSeance),
        libelleDe,
        facon: faconVisee(etat.progression, code, SEANCE[code].facons),
        courbe: dessinerCourbe(courbeMaitrise(etat.progression, code, undefined, competencesDeLaSeance)),
      }));
    });
  }
  // La carte des compétences ne s'affiche que s'il y a quelque chose à y mettre.
  conteneur.hidden = commences.length === 0;
  $('seance-bilan').textContent = conteneur.hidden ? 'Pas encore de séance.' : bilanDesEtats(commences);
}

/**
 * Les compétences de la séance, groupées par programme, dans l'ordre où elles viennent.
 * Reçoit : les codes des compétences (les clés de TITRES_DU_JEU.seance).
 * Renvoie : [{ nom: "les vecteurs", codes: ["vec-coordonnees", …] }, …]. Une compétence sans
 *           programme (des titres d'avant le 20/12/2026) va avec les vecteurs : c'était le seul.
 */
function groupesDeLaSeance(codes) {
  const groupes = new Map();
  for (const code of codes) {
    const nom = SEANCE[code].programme?.nom ?? 'les vecteurs';
    if (!groupes.has(nom)) groupes.set(nom, []);
    groupes.get(nom).push(code);
  }
  return [...groupes].map(([nom, codesDuGroupe]) => ({ nom, codes: codesDuGroupe }));
}

/**
 * Le suivi de l'algèbre, niveau par niveau : pour chaque compétence, son état (tranche E4), ses
 * chiffres, ses erreurs et sa courbe. La façon visée n'y est pas montrée (conception E4, § 1).
 * Reçoit : l'instant présent, en millisecondes.
 */
function rendreSuivi(maintenant) {
  const conteneur = $('niveaux');
  conteneur.innerHTML = '';
  const libelleDe = (e) => libelleDansLesTables(e, LIBELLES_ERREURS);
  for (const niveau of NIVEAUX) {
    const bloc = document.createElement('section');
    bloc.className = 'niveau';
    bloc.innerHTML = `<h3>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}</h3>`;
    for (const code of niveau.competences) {
      bloc.insertAdjacentHTML('beforeend', htmlDUneCompetence({
        nom: LIBELLES_COMPETENCES[code],
        suivi: suiviDUneCompetence(etat.progression, code, competencesDuGabarit, maintenant),
        bilan: bilanCompetence(etat.progression, code),
        libelleDe,
        courbe: dessinerCourbe(courbeMaitrise(etat.progression, code)),
      }));
    }
    conteneur.append(bloc);
  }
}

function rendreSessions() {
  const liste = $('liste-sessions');
  liste.innerHTML = '';
  const sessions = (etat.progression.sessions ?? []).slice(-20).reverse(); // les plus récentes d'abord
  if (sessions.length === 0) liste.innerHTML = '<li>Pas encore de session.</li>';
  for (const s of sessions) {
    const li = document.createElement('li');
    // textContent, pas innerHTML : la suggestion vient du fichier de l'enfant.
    li.textContent = `${dateCourte(s.date)} : ${s.nbJustes} justes sur ${s.nbItems}${s.suggestion ? ` · à travailler : ${LIBELLES_COMPETENCES[s.suggestion] ?? s.suggestion}` : ''}`;
    liste.append(li);
  }
}

// ── Jeu de sciences ──────────────────────────────────────────────────────────

/** « 1 étape traversée », « 3 étapes traversées » : le nombre, le nom et son accord. */
function compter(nombre, singulier, pluriel) {
  return `${nombre} ${nombre > 1 ? pluriel : singulier}`;
}

/**
 * Le journal du jeu de sciences de l'enfant choisi (chantier 3). Les calculs sont
 * dans journal-du-jeu.js ; ici on écrit des phrases. textContent partout : les
 * noms d'étapes et de cartes viennent du fichier de l'enfant.
 * Depuis la réunion des dépôts (chantier 4), une étape est montrée par son titre
 * (« Le verre retourné ») et non plus par son nom de programme (air1).
 */
function rendreJeuDeSciences() {
  const liste = $('jeu-faits');
  liste.innerHTML = '';
  for (const id of ['jeu-cartes', 'jeu-revisions', 'jeu-depot']) $(id).textContent = '';
  for (const id of ['jeu-inconnus', 'jeu-effacement', 'jeu-illisibles', 'jeu-plein']) $(id).hidden = true;
  if (etat.journal === null) {
    $('jeu-etapes').textContent = 'Le journal du jeu n’a pas pu être lu.';
    return;
  }
  const r = resumeDuJournal(etat.journal.faits, TITRES_DU_JEU);
  if (etat.journal.illisibles > 0) {
    $('jeu-illisibles').hidden = false;
    $('jeu-illisibles').textContent = `${compter(etat.journal.illisibles, 'ligne illisible', 'lignes illisibles')} dans le fichier du journal : elles sont ignorées.`;
  }
  // Le journal a un plafond (2 Mo, des années de jeu). S'il est atteint, mieux vaut le
  // savoir : ce que l'enfant fait de neuf dans le jeu n'entre plus dans le fichier.
  if (etat.journal.plein === true) {
    $('jeu-plein').hidden = false;
    $('jeu-plein').textContent = 'Le journal du jeu est plein : ce que l’enfant fait de neuf n’y entre plus. Ce qui est déjà rangé reste gardé.';
  }
  // Une seule ligne pour toutes les cartes gagnées : celles de l'océan, du Chimiodex et de
  // l'île des parenthèses (16/12/2026). Elle s'écrit AVANT de savoir si le jeu a déposé
  // quelque chose : un enfant dont l'appli a validé des parenthèses a des cartes, même si
  // son jeu n'a encore rien déposé. Sans carte ni dépôt, la ligne reste vide.
  $('jeu-cartes').textContent = ligneDesCartes(etat.journal.faits, TITRES_DU_JEU, etat.progression?.validees);
  if (r.vide) {
    $('jeu-etapes').textContent = 'Rien de déposé pour l’instant.';
    return;
  }
  $('jeu-etapes').textContent = r.etapes.length > 0
    ? `${compter(r.etapes.length, 'étape traversée', 'étapes traversées')} : ${r.nomsDesEtapes.join(', ')}.`
    : 'Aucune étape traversée.';
  // La révision (REVISION.md, tranche A3) : combien de cartes l'enfant a revues depuis lundi,
  // et combien l'attendent aujourd'hui. Deux nombres, calculés depuis les faits.
  $('jeu-revisions').textContent = phraseDesRevisions(revisionsDeLEnfant(etat.journal.faits, TITRES_DU_JEU, new Date()));
  // L'appli range ce que le jeu dépose sans savoir ce qu'est une étape. Un nom qu'elle
  // ne reconnaît pas n'est donc pas refusé : il est montré ici, pour qu'on le voie.
  if (r.inconnus.length > 0) {
    $('jeu-inconnus').hidden = false;
    $('jeu-inconnus').textContent = `${compter(r.inconnus.length, 'nom que le jeu ne connaît pas', 'noms que le jeu ne connaît pas')} : ${r.inconnus.join(', ')}. Soit la liste des titres n’est pas à jour, soit l’étape a été retirée du jeu depuis, soit ce fait n’a pas été écrit par le jeu.`;
  }
  $('jeu-depot').textContent = `Dernier dépôt : ${dateCourte(r.dernierDepot)} · ${compter(r.appareils, 'appareil', 'appareils')}.`;
  if (r.effacements > 0) {
    $('jeu-effacement').hidden = false;
    $('jeu-effacement').textContent = `Parcours effacé ${compter(r.effacements, 'fois', 'fois')}, la dernière ${dateCourte(r.dernierEffacement)}. Les étapes et les cartes ci-dessus sont celles d’après ; le journal garde tout.`;
  }
  for (const fait of r.recents) {
    const li = document.createElement('li');
    li.textContent = `${dateCourte(fait.quand)} : ${fait.phrase}${fait.reprise ? ' (repris d’un ancien enregistrement, date d’origine inconnue)' : ''}`;
    liste.append(li);
  }
}

// ── Devoirs ──────────────────────────────────────────────────────────────────

/** Les cases à cocher des niveaux, et l'échéance par défaut (dans sept jours). */
function rendreFormulaire() {
  const niveaux = $('choix-niveaux');
  niveaux.innerHTML = '';
  for (const n of NIVEAUX) {
    niveaux.insertAdjacentHTML('beforeend', `<label><input type="checkbox" name="niveaux" value="${n.numero}"> ${n.bonus ? 'Bonus' : n.numero} — ${n.titre}</label>`);
  }
  niveaux.addEventListener('change', rendreCompetences);
  rendreCompetences();
  // Les chapitres du jeu (23/12/2026, les devoirs dans le jeu), avec leur classe : « 4e — les puissances ».
  const chapitres = $('choix-chapitres');
  chapitres.innerHTML = '';
  for (const c of CHAPITRES_DU_MOMENT) {
    chapitres.insertAdjacentHTML('beforeend', `<label><input type="checkbox" name="chapitres" value="${c.cle}"> ${c.classe} — ${c.nom}</label>`);
  }
  const dans7Jours = new Date(Date.now() + 7 * 86400000);
  // Le fuseau : on prend la date locale, pas celle d'un ISO en heure universelle.
  const iso = `${dans7Jours.getFullYear()}-${String(dans7Jours.getMonth() + 1).padStart(2, '0')}-${String(dans7Jours.getDate()).padStart(2, '0')}`;
  $('formulaire-devoir').elements.echeance.value = iso;
}

function niveauxCoches() {
  return [...$('choix-niveaux').querySelectorAll('input:checked')].map((i) => Number(i.value));
}

/** Les compétences proposées : seulement celles des niveaux cochés. */
function rendreCompetences() {
  const conteneur = $('choix-competences');
  const codes = [...new Set(NIVEAUX.filter((n) => niveauxCoches().includes(n.numero)).flatMap((n) => n.competences))];
  conteneur.innerHTML = codes.length ? '' : '<p class="note">Coche d’abord un niveau.</p>';
  for (const c of codes) conteneur.insertAdjacentHTML('beforeend', `<label><input type="checkbox" name="competences" value="${c}"> ${LIBELLES_COMPETENCES[c]}</label>`);
}

async function donnerDevoir(evenement) {
  evenement.preventDefault();
  const erreur = $('erreur-devoir');
  erreur.hidden = true;
  const f = $('formulaire-devoir');
  const competences = [...$('choix-competences').querySelectorAll('input:checked')].map((i) => i.value);
  const chapitres = [...$('choix-chapitres').querySelectorAll('input:checked')].map((i) => i.value);
  const corps = {
    niveaux: niveauxCoches(),
    competences: competences.length ? competences : null, // aucune cochée : tout le niveau
    nombre: Number(f.elements.nombre.value),
    echeance: f.elements.echeance.value,
    // Les chapitres du jeu (23/12/2026) : seulement s'il y en a de cochés.
    ...(chapitres.length ? { chapitres } : {}),
  };
  try {
    await api(`/api/parent/devoirs/${etat.eleve}`, { method: 'POST', body: JSON.stringify(corps) });
    await recharger();
  } catch (e) {
    erreur.textContent = e.message;
    erreur.hidden = false;
  }
}

/*
  L'état d'un devoir, en mots (23/12/2026, « un devoir fini le reste ») : un devoir fini dit sa date de fin,
  sans autre mot (« fait le mardi 22 décembre »), qu'il ait été fini à temps ou après l'échéance.
  Reçoit : son avancement (devoirs.js). Renvoie : du texte.
*/
function etatDuDevoir(a) {
  if (a.etat !== 'fait' || !a.faitLe) return a.etat;
  const date = new Date(a.faitLe).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `fait le ${date}`;
}

function rendreDevoirs() {
  const liste = $('liste-devoirs');
  liste.innerHTML = '';
  const ouverts = etat.devoirs.filter((d) => !d.clos);
  const clos = etat.devoirs.filter((d) => d.clos);
  if (etat.devoirs.length === 0) liste.innerHTML = '<p>Aucun devoir.</p>';
  for (const d of [...ouverts, ...clos]) {
    const a = avancement(d, etat.progression);
    const bloc = document.createElement('article');
    bloc.className = `devoir ${a.etat.replace(' ', '-')}`;
    const erreurs = Object.entries(a.erreurs).sort((x, y) => y[1] - x[1]).map(([e, n]) => `${LIBELLES_ERREURS[e] ?? echapperHtml(e)} × ${n}`).join(', ');
    bloc.innerHTML = `<h3>${libelleDevoir(d)}</h3>`
      + `<p><strong>${a.fait} / ${d.nombre}</strong>, ${a.justes} juste${a.justes > 1 ? 's' : ''} · ${etatDuDevoir(a)}</p>`
      + (erreurs ? `<p class="erreurs">${erreurs}</p>` : '')
      + `<p class="actions-devoir">${d.clos ? '' : '<button type="button" data-action="clore">Clore</button> '}<button type="button" data-action="supprimer">Supprimer</button></p>`;
    bloc.querySelector('[data-action="clore"]')?.addEventListener('click', async () => {
      await api(`/api/parent/devoirs/${etat.eleve}/${d.id}`, { method: 'PUT', body: JSON.stringify({ clos: true }) });
      await recharger();
    });
    bloc.querySelector('[data-action="supprimer"]').addEventListener('click', async () => {
      if (!confirm('Supprimer ce devoir ?')) return;
      await api(`/api/parent/devoirs/${etat.eleve}/${d.id}`, { method: 'DELETE' });
      await recharger();
    });
    liste.append(bloc);
  }
}

// ── Réinitialisation ─────────────────────────────────────────────────────────

function rendreReinitialisation() {
  const select = $('choix-reinit');
  select.innerHTML = '';
  for (const [code, libelle] of Object.entries(LIBELLES_COMPETENCES)) {
    select.insertAdjacentHTML('beforeend', `<option value="${code}">${libelle}</option>`);
  }
  $('reinit-competence').addEventListener('click', () => {
    // Les exercices d'une compétence en entraînent souvent une autre : on le
    // dit avant d'effacer, sinon le suivi de la voisine change sans prévenir.
    const voisines = competencesVoisines(select.value).map((c) => LIBELLES_COMPETENCES[c] ?? c);
    const avec = voisines.length ? ` Leurs exercices entraînent aussi : ${voisines.join(', ')} ; l’historique d’erreurs et de temps de ces compétences en sera réduit d’autant.` : '';
    reinitialiser({ competence: select.value }, `Effacer les tentatives de « ${LIBELLES_COMPETENCES[select.value]} » pour ${etat.eleve} ?${avec}`);
  });
  $('reinit-tout').addEventListener('click', () => reinitialiser({ tout: true }, `Effacer TOUTES les tentatives de ${etat.eleve} ? Le nom, le dragon, les records et les niveaux ouverts restent.`));
}

/** Confirmation en deux temps : une question, puis le mot « oui » à taper. */
async function reinitialiser(corps, question) {
  if (!confirm(question)) return;
  if (prompt('Pour confirmer, tape : oui') !== 'oui') return;
  await api(`/api/parent/reinitialiser/${etat.eleve}`, { method: 'POST', body: JSON.stringify({ ...corps, confirme: true }) });
  await recharger();
}

// ── Repartir de zéro (20/12/2026, pré-version V2) ───────────────────────────
// La vraie remise à neuf de l'enfant choisi (outils/compte.js, ecrireLaRemiseANeuf). Le bouton ne
// s'allume que quand son nom est retapé ; le serveur le revérifie.

/** Redit, pour l'enfant choisi, ce qui repart de zéro ; vide la saisie ; éteint le bouton. */
function rendreRepartirDeZero() {
  $('zero-explication').textContent = `Tout le parcours de ${etat.eleve} repart de zéro : ${CE_QUI_REPART}. Ne bougent pas : ${CE_QUI_RESTE}. L’ancienne progression est gardée sur le serveur (data/avant-remise-a-neuf/).`;
  $('zero-nom').textContent = `« ${etat.eleve} »`;
  $('zero-confirmation').value = '';
  $('zero-repartir').disabled = true;
}

/** Les écouteurs, posés une fois. */
function brancherRepartirDeZero() {
  $('zero-confirmation').addEventListener('input', () => {
    $('zero-repartir').disabled = !confirmationValable($('zero-confirmation').value, etat.eleve);
  });
  $('zero-repartir').addEventListener('click', async () => {
    const eleve = etat.eleve;
    const confirmation = $('zero-confirmation').value;
    if (!confirmationValable(confirmation, eleve)) return;
    $('zero-repartir').disabled = true;
    $('zero-etat').textContent = 'Remise à zéro…';
    try {
      await api(`/api/parent/remettre-a-neuf/${eleve}`, { method: 'POST', body: JSON.stringify({ confirmation }) });
      await recharger();
      $('zero-etat').textContent = `${eleve} repart de zéro. Sur ses appareils, le jeu repartira de zéro à sa prochaine ouverture (avec le réseau).`;
    } catch (erreur) {
      $('zero-etat').textContent = `Rien n’a été effacé : ${erreur.message}`;
      $('zero-repartir').disabled = !confirmationValable($('zero-confirmation').value, etat.eleve);
    }
  });
}

// ── Appareils de confiance ───────────────────────────────────────────────────

/** « 13 oct. 14:05 » pour une liste serrée ; un tiret si la date est illisible. */
function dateBreve(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

/** Les comptes à montrer : les enfants, puis le parent lui-même. */
function comptesPourAppareils() {
  return [...etat.eleves.map((e) => e.identifiant), etat.compte.identifiant];
}

/**
 * La section Appareils : pour chaque compte, ses appareils (nom, dates, un
 * bouton Retirer) et, pour un enfant, le bouton qui génère un code. Le code
 * s'affiche en gros, avec un compte à rebours de dix minutes ; le serveur ne
 * le rend qu'une fois, on ne le redemande jamais sans le dire.
 */
async function rendreAppareils() {
  const { appareils } = await api('/api/parent/appareils');
  const conteneur = $('liste-appareils');
  conteneur.innerHTML = '';
  for (const compte of comptesPourAppareils()) {
    const bloc = document.createElement('section');
    bloc.className = 'niveau';
    const estMoi = compte === etat.compte.identifiant;
    bloc.innerHTML = `<h3>${echapperHtml(compte)}${estMoi ? ' (toi)' : ''}</h3>`;
    const miens = appareils.filter((a) => a.compte === compte);
    if (miens.length === 0) bloc.insertAdjacentHTML('beforeend', '<p class="note">Aucun appareil connu.</p>');
    for (const a of miens) {
      const ligne = document.createElement('div');
      ligne.className = 'appareil';
      ligne.innerHTML = `<div class="ligne"><span>${echapperHtml(a.nom)}${a.courant ? ' <strong>· celui-ci</strong>' : ''}</span><span class="etat">vu ${dateBreve(a.dernierUsage)}</span></div><p class="details">connu depuis le ${dateBreve(a.creeLe)}</p>`;
      const retirer = document.createElement('button');
      retirer.type = 'button';
      retirer.className = 'retirer';
      retirer.textContent = 'Retirer';
      retirer.addEventListener('click', async () => {
        const question = a.courant ? 'Retirer CET appareil ? Ta prochaine connexion demandera ton code d’application.' : `Retirer cet appareil de ${compte} ? Sa prochaine connexion demandera un code.`;
        if (!confirm(question)) return;
        await api(`/api/parent/appareils/${a.id}`, { method: 'DELETE' });
        await rendreAppareils();
      });
      ligne.append(retirer);
      bloc.append(ligne);
    }
    if (!estMoi) {
      const zone = document.createElement('div');
      zone.className = 'zone-code';
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'autoriser';
      bouton.textContent = 'Autoriser un nouvel appareil';
      const affichage = document.createElement('p');
      affichage.className = 'code-autorisation';
      affichage.hidden = true;
      const detail = document.createElement('p');
      detail.className = 'note';
      detail.hidden = true;
      let minuterie = null;
      bouton.addEventListener('click', async () => {
        const { code, expireLe } = await api(`/api/parent/codes/${compte}`, { method: 'POST' });
        affichage.textContent = `${code.slice(0, 3)} ${code.slice(3)}`;
        affichage.hidden = false;
        detail.hidden = false;
        bouton.textContent = 'Un autre code';
        clearInterval(minuterie);
        // Le compte à rebours : dix minutes, puis le code ne vaut plus rien.
        const tic = () => {
          const reste = Math.max(0, Math.round((Date.parse(expireLe) - Date.now()) / 1000));
          detail.textContent = reste > 0
            ? `${compte} le tape après son mot de passe. Une seule fois ; encore ${Math.floor(reste / 60)} min ${String(reste % 60).padStart(2, '0')} s.`
            : 'Ce code a expiré : génère-en un autre.';
          if (reste === 0) clearInterval(minuterie);
        };
        tic();
        minuterie = setInterval(tic, 1000);
      });
      zone.append(bouton, affichage, detail);
      bloc.append(zone);
    }
    conteneur.append(bloc);
  }
  $('appareils').hidden = false;
}

// ── Les commentaires de relecture (30/12/2026) ───────────────────────────────
//
// La section ne paraît que si le compte connecté porte le droit « relecteur ». Sans lui, la
// route répond 404 et on ne la demande même pas : Rodolphe n'apprend pas qu'elle existe.
// Elle ne dépend d'aucun enfant choisi : on la dessine une fois, au démarrage.

async function rendreCommentairesDeRelecture() {
  if (etat.compte?.relecteur !== true) return;
  // Si la route ne répond pas, le reste de la page s'affiche quand même, comme pour le journal.
  const reponse = await api('/api/parent/commentaires').catch(() => null);
  if (reponse === null) return;
  const maintenant = Date.now();
  const liste = $('commentaires-liste');
  liste.replaceChildren();
  const fils = filsAMontrer(reponse.comptes);
  for (const fil of fils) {
    const { item, etiquette, etat: quiAttend, derniere, depuis } = phraseDuFil(fil, maintenant);
    const li = document.createElement('li');
    const titre = document.createElement('strong');
    titre.textContent = item;
    const detail = document.createElement('span');
    detail.textContent = ` — ${etiquette} · ${quiAttend} · ${depuis}`;
    const dit = document.createElement('p');
    dit.className = 'note';
    dit.textContent = derniere;
    li.append(titre, detail, dit);
    liste.append(li);
  }
  if (fils.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Aucun fil n’attend.';
    liste.append(li);
  }
  // Un fichier plein se dit : au-delà, les commentaires neufs sont refusés en silence.
  const pleins = (reponse.comptes ?? []).filter((c) => c.plein).map((c) => c.compte);
  $('commentaires-plein').hidden = pleins.length === 0;
  if (pleins.length > 0) $('commentaires-plein').textContent = `Fichier plein : ${pleins.join(', ')}. Les commentaires neufs sont refusés.`;
  $('commentaires').hidden = false;
}

// ── L'avis : ce qui a changé dans le jeu depuis la dernière fois (30/12/2026) ─
//
// Il ne dépend d'aucun enfant choisi : il parle DU JEU, et on le dessine une fois, au démarrage.
// Il ne paraît que s'il a quelque chose à dire (avis.js). Tout le calcul est ailleurs : ici, on
// ne fait que poser des éléments.

/** Un nom de la planche : un lien vers l'île qui le porte, ou du texte si nulle île ne le porte. */
function nomDeLaPlanche({ texte, ile }) {
  if (ile === null) {
    // SANS PORTEUR, PAS DE LIEN. C'est le cas le plus fréquent (835 notions pour 26 cartes), et
    // un lien qui mène nulle part serait pire qu'un nom seul.
    const mot = document.createElement('span');
    mot.textContent = texte;
    return mot;
  }
  const lien = document.createElement('a');
  // L'aperçu, et non le jeu nu : le parent voit l'île comme l'enfant la voit. « #ocean-ile-<clé> »
  // est l'une des dix adresses que le jeu reconnaît (jeu-physique/src/visite/adresses.js).
  lien.href = `/jeu-physique/?retour=/#ocean-ile-${encodeURIComponent(ile)}`;
  lien.textContent = texte;
  return lien;
}

async function rendreLAvis() {
  // Si la route ne répond pas, le reste de la page s'affiche quand même, comme pour le journal.
  const reponse = await api('/api/parent/nouveautes').catch(() => null);
  if (reponse === null || !lAvisAQuelqueChoseADire(reponse)) return;

  const planche = $('avis-planche');
  planche.replaceChildren();
  for (const ligne of lignesDeLaPlanche(reponse.planche)) {
    const li = document.createElement('li');
    const compte = document.createElement('strong');
    compte.textContent = ligne.compte;
    li.append(compte, document.createTextNode(' : '));
    ligne.noms.forEach((nom, rang) => {
      if (rang > 0) li.append(document.createTextNode(', '));
      li.append(nomDeLaPlanche(nom));
    });
    if (ligne.autres !== null) li.append(document.createTextNode(` ${ligne.autres}`));
    planche.append(li);
  }

  const nouveautes = reponse.nouveautes ?? [];
  $('avis-nouveautes').hidden = nouveautes.length === 0;
  const liste = $('avis-nouveautes-liste');
  liste.replaceChildren();
  for (const entree of nouveautes) {
    const li = document.createElement('li');
    li.textContent = entree.phrase;
    liste.append(li);
  }
  $('avis-restent').hidden = !(reponse.restent > 0);
  if (reponse.restent > 0) {
    $('avis-restent').textContent = `Et ${reponse.restent} autre${reponse.restent > 1 ? 's' : ''} à voir la prochaine fois.`;
  }

  // LE BOUTON QUI EMMÈNE DANS LE JEU. Il POSE LA NOTE, puis part : le jeu la prendra au montage,
  // et l'effacera en la prenant. C'est le seul chemin possible — le jeu ne connaît pas le repère,
  // et ne le connaîtra jamais pour un compte élève.
  $('avis-visiter').onclick = () => {
    poserLaNote(window.localStorage, nouveautes.map((n) => n.cle));
    window.location.href = '/jeu-physique/?retour=/';
  };

  // ET LE BOUTON « VU », LE SEUL GESTE QUI AVANCE LE REPÈRE. Les nouveautés au-delà du plafond ne
  // sont PAS marquées vues : elles reviendront, et c'est voulu.
  $('avis-vu').onclick = async () => {
    $('avis-vu').disabled = true;
    try {
      await api('/api/parent/nouveautes/vu', { method: 'POST', body: JSON.stringify({ cles: nouveautes.map((n) => n.cle) }) });
      $('avis').hidden = true;
    } catch {
      // Le réseau a manqué : on rend le bouton, rien n'est perdu — le repère n'a pas bougé.
      $('avis-vu').disabled = false;
    }
  };

  $('avis').hidden = false;
}

// ── Démarrage ────────────────────────────────────────────────────────────────

async function demarrer() {
  const compte = await api('/api/compte');
  etat.compte = compte;
  $('compte-nom').textContent = `Connecté : ${compte.identifiant}`;
  // Un parent sans code d'application : le bandeau, avec la commande à lancer.
  if (compte.avertissement === 'totp') {
    $('avertissement-compte').textContent = compte.identifiant;
    $('avertissement-totp').hidden = false;
  }
  $('deconnexion').addEventListener('click', async () => {
    oublierLaNoteDuJeu(); // la note du jeu de sciences ne passe pas au compte suivant (note-du-jeu.js)
    await fetch('/api/deconnexion', { method: 'POST' });
    location.href = '/connexion';
  });
  $('actualiser').addEventListener('click', recharger);
  $('formulaire-devoir').addEventListener('submit', donnerDevoir);
  $('choix-en-tete').addEventListener('change', changerLEnTete);
  $('formulaire-en-tete').addEventListener('submit', (evenement) => evenement.preventDefault());
  $('choix-en-preparation').addEventListener('change', changerLEnPreparation);
  $('formulaire-en-preparation').addEventListener('submit', (evenement) => evenement.preventDefault());
  $('choix-voix-haute').addEventListener('change', changerLaVoixHaute);
  $('formulaire-voix-haute').addEventListener('submit', (evenement) => evenement.preventDefault());
  $('formulaire-chapitres').addEventListener('submit', (evenement) => evenement.preventDefault());
  rendreFormulaire();
  rendreReinitialisation();
  brancherRepartirDeZero();
  etat.eleves = await api('/api/parent/eleves');
  await rendreAppareils(); // avant tout : même sans enfant, le parent voit ses appareils
  await rendreCommentairesDeRelecture(); // ne fait rien sans le droit de relecture
  await rendreLAvis();                   // ne paraît que s'il a quelque chose à dire
  if (etat.eleves.length === 0) { $('vide').hidden = false; return; }
  await choisirEleve(etat.eleves[0].identifiant);
}

demarrer();
