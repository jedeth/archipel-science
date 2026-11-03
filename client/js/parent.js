// client/js/parent.js — la page parent : un onglet par enfant, le suivi, les devoirs.
//
// Rôle : lire les données par les routes /api/parent/* et les afficher ;
// donner, clore et supprimer des devoirs ; réinitialiser une compétence ou
// tout. Elle ne calcule rien elle-même : suivi.js et devoirs.js font les
// calculs, testés en Node. Elle n'écrit jamais la progression d'un enfant :
// seule la réinitialisation la touche, et c'est le serveur qui la fait.
// Dernier fichier de la couche cliente, avec interface.js.

import { NIVEAUX, LIBELLES_COMPETENCES, LIBELLES_ERREURS } from './gabarits.js';
import { NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
import { bilanCompetence, competencesVoisines, courbeMaitrise, echapperHtml, resumeEleve, dessinerCourbe } from './suivi.js';
import { avancement, libelleDevoir } from './devoirs.js';
import { migrerProgression } from './migration.js';

const $ = (id) => document.getElementById(id);

// L'état de la page : l'enfant choisi et ce qu'on a lu pour lui.
const etat = { eleves: [], eleve: null, progression: null, devoirs: [] };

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
  [etat.progression, etat.devoirs] = await Promise.all([
    api(`/api/parent/progression/${etat.eleve}`),
    api(`/api/parent/devoirs/${etat.eleve}`),
  ]);
  // Un compte neuf n'a pas encore de fichier : on part d'une progression vide
  // plutôt que de laisser les calculs trébucher. Et le fichier d'un enfant n'a
  // jamais été migré par le serveur : on le lit en version 2 ici.
  if (!etat.progression.version) {
    etat.progression = { version: 2, competences: {}, historique: [], sessions: [], niveauxOuverts: [1], creature: { nom: null, stade: 0 }, defis: { records: {}, parties: [] }, physique: {}, routage_en_cours: null };
  }
  etat.progression = migrerProgression(etat.progression);
  for (const id of ['resume', 'suivi', 'sessions', 'devoirs', 'reinitialisation']) $(id).hidden = false;
  rendreResume();
  rendreSuivi();
  rendreSessions();
  rendreDevoirs();
}

// ── Suivi ────────────────────────────────────────────────────────────────────

function rendreResume() {
  const r = resumeEleve(etat.progression);
  rendreCreature($('resume-dessin'), r.stade, { nom: nomPropre(r.nom) });
  $('resume-titre').textContent = `${etat.eleve} · ${nomPropre(r.nom)}, ${NOMS_STADES[r.stade]}`;
  $('resume-texte').textContent = `${r.maitrisees} compétence${r.maitrisees > 1 ? 's' : ''} maîtrisée${r.maitrisees > 1 ? 's' : ''} sur ${r.total} · niveaux ouverts : ${r.niveauxOuverts.join(', ')}`;
  $('resume-session').textContent = r.derniereSession
    ? `Dernière session : ${dateCourte(r.derniereSession.date)}, ${r.derniereSession.nbJustes} justes sur ${r.derniereSession.nbItems}.`
    : 'Pas encore de session.';
  const records = Object.entries(r.records).map(([n, rec]) => `niveau ${n} : ${rec.justes}`);
  $('resume-records').textContent = records.length ? `Records de défi : ${records.join(' · ')}.` : 'Pas encore de défi.';
}

function rendreSuivi() {
  const conteneur = $('niveaux');
  conteneur.innerHTML = '';
  for (const niveau of NIVEAUX) {
    const bloc = document.createElement('section');
    bloc.className = 'niveau';
    bloc.innerHTML = `<h3>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}</h3>`;
    for (const code of niveau.competences) {
      const b = bilanCompetence(etat.progression, code);
      const ligne = document.createElement('div');
      ligne.className = `competence-parent ${b.maitrisee ? 'maitrisee' : ''}`;
      // Le taux de l'engin : des réussites sur la fenêtre, pas un pourcentage abstrait.
      const taux = b.nbTentatives === 0 ? 'pas encore' : `${Math.round(b.taux * b.nbTentatives)} / ${b.nbTentatives}${b.maitrisee ? ', maîtrisée' : ''}`;
      const temps = b.tempsMedian === null ? '' : ` · ${b.tempsMedian} s en médiane`;
      // Les erreurs les plus fréquentes d'abord : c'est ce qu'on travaille.
      // Un code inconnu vient du fichier de l'enfant : on l'échappe avant de l'écrire.
      const erreurs = Object.entries(b.erreurs).sort((a, c) => c[1] - a[1]).map(([e, n]) => `${LIBELLES_ERREURS[e] ?? echapperHtml(e)} × ${n}`).join(', ');
      ligne.innerHTML = `<div class="ligne"><span>${LIBELLES_COMPETENCES[code]}</span><span class="etat">${taux}${temps}</span></div>`
        + (erreurs ? `<p class="erreurs">${erreurs}</p>` : '')
        + dessinerCourbe(courbeMaitrise(etat.progression, code));
      bloc.append(ligne);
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
  const corps = {
    niveaux: niveauxCoches(),
    competences: competences.length ? competences : null, // aucune cochée : tout le niveau
    nombre: Number(f.elements.nombre.value),
    echeance: f.elements.echeance.value,
  };
  try {
    await api(`/api/parent/devoirs/${etat.eleve}`, { method: 'POST', body: JSON.stringify(corps) });
    await recharger();
  } catch (e) {
    erreur.textContent = e.message;
    erreur.hidden = false;
  }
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
      + `<p><strong>${a.fait} / ${d.nombre}</strong>, ${a.justes} juste${a.justes > 1 ? 's' : ''} · ${a.etat}</p>`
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

// ── Démarrage ────────────────────────────────────────────────────────────────

async function demarrer() {
  const compte = await api('/api/compte');
  $('compte-nom').textContent = `Connecté : ${compte.identifiant}`;
  $('deconnexion').addEventListener('click', async () => {
    await fetch('/api/deconnexion', { method: 'POST' });
    location.href = '/connexion';
  });
  $('actualiser').addEventListener('click', recharger);
  $('formulaire-devoir').addEventListener('submit', donnerDevoir);
  rendreFormulaire();
  rendreReinitialisation();
  etat.eleves = await api('/api/parent/eleves');
  if (etat.eleves.length === 0) { $('vide').hidden = false; return; }
  await choisirEleve(etat.eleves[0].identifiant);
}

demarrer();
