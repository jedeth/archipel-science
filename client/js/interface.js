// client/js/interface.js — la page de jeu : elle assemble les autres modules.
//
// Rôle : elle ne calcule rien elle-même. Elle demande un item à l'engin,
// l'affiche, lit la réponse dans le composant de saisie, la fait juger par le
// diagnostic, enregistre le résultat et sauvegarde. Trois écrans : le jeu, la
// carte de progression, les réglages. Aucune horloge visible : le temps de
// réponse est mesuré en silence, pour l'engin et, plus tard, la page parent.
//
// À lire après trous.js : ce fichier est le dernier de la couche cliente.

import { creerHasard } from './hasard.js';
import { versHtml } from './moteur.js';
import { NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';
import { diagnostiquer } from './erreurs.js';
import { CONFIG, choisirItem, enregistrerTentative, bilanSession, etatCompetence, niveauxDebloques } from './adaptatif.js';
import { creerStockage } from './stockage.js';
import { rendreDeveloppement, rendreFactorisation } from './trous.js';

/** Les paliers de série salués par un petit effet. */
const PALIERS_SERIE = [5, 10, 20];
const hasard = creerHasard();
const stockage = creerStockage();
const $ = (id) => document.getElementById(id);

// L'état de la page : ce qu'on est en train de faire.
const etat = {
  progression: null,
  item: null,
  saisie: null,        // le composant de saisie courant
  debut: 0,            // horodatage de l'affichage de l'item
  session: [],         // tentatives de la session en cours, pour le bilan
  nomAppProvisoire: 'Algèbre',
};

// ── Écrans ───────────────────────────────────────────────────────────────────

function montrerEcran(nom) {
  for (const section of document.querySelectorAll('.ecran')) section.hidden = section.id !== `ecran-${nom}`;
  for (const bouton of document.querySelectorAll('.onglets button')) bouton.setAttribute('aria-pressed', String(bouton.dataset.ecran === nom));
  if (nom === 'carte') rendreCarte();
  if (nom === 'reglages') $('reglage-nom').value = etat.progression.nomApp ?? '';
}

function rendreEntete() {
  $('nom-app').textContent = etat.progression.nomApp ?? etat.nomAppProvisoire;
  document.title = $('nom-app').textContent;
  const serie = etat.progression.serie;
  $('serie').textContent = serie >= 2 ? `${serie} d’affilée` : '';
}

// ── Boucle de jeu ────────────────────────────────────────────────────────────

/** Demande un item à l'engin et l'affiche ; démarre la mesure du temps. */
function nouvelItem() {
  etat.item = choisirItem(etat.progression, hasard);
  const { item } = etat;
  $('consigne').textContent = item.sens === 'developper' ? 'Développe et réduis :' : 'Factorise :';
  $('enonce').innerHTML = versHtml(item.enonce);
  const conteneur = $('saisie');
  etat.saisie = item.sens === 'developper'
    ? rendreDeveloppement(conteneur, item.structure, valider)
    : rendreFactorisation(conteneur, item.second, valider);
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
    afficherRetour({ juste: false, message: 'Remplis au moins un trou (et choisis la forme, pour une factorisation).' }, false);
    return;
  }
  const temps = Date.now() - etat.debut;
  const diagnostic = diagnostiquer(etat.item, reponse);
  const serieAvant = etat.progression.serie;
  enregistrerTentative(etat.progression, etat.item, diagnostic, temps);
  etat.session.push({ competences: etat.item.competences, juste: diagnostic.juste });
  afficherRetour(diagnostic, true);
  rendreEntete();
  if (diagnostic.juste && PALIERS_SERIE.includes(etat.progression.serie) && etat.progression.serie > serieAvant) {
    $('serie').classList.add('palier');
    setTimeout(() => $('serie').classList.remove('palier'), 800);
  }
  await stockage.enregistrer(etat.progression);
}

/** Affiche le verdict. `fige` vaut faux pour un simple rappel (trou vide) : on peut encore répondre. */
function afficherRetour(diagnostic, fige) {
  const retour = $('retour');
  retour.hidden = false;
  retour.className = `retour ${diagnostic.juste ? 'juste' : 'faux'}`;
  $('retour-message').textContent = diagnostic.juste ? 'Juste.' : diagnostic.message;
  const correction = $('retour-correction');
  correction.innerHTML = '';
  for (const ligne of diagnostic.correction ?? []) {
    const li = document.createElement('li');
    li.innerHTML = ligne;
    correction.append(li);
  }
  if (!fige) return;
  // L'exercice est figé : on désactive la saisie, on propose la suite.
  for (const champ of $('saisie').querySelectorAll('input, button')) champ.disabled = true;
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

// ── Carte de progression ─────────────────────────────────────────────────────

function rendreCarte() {
  const ouverts = niveauxDebloques(etat.progression);
  const carte = $('carte');
  carte.innerHTML = '';
  for (const niveau of NIVEAUX) {
    const ouvert = ouverts.includes(niveau.numero);
    const bloc = document.createElement('section');
    bloc.className = `niveau ${ouvert ? '' : 'verrouille'}`;
    bloc.innerHTML = `<h3>Niveau ${niveau.numero} — ${niveau.titre}${ouvert ? '' : ' (verrouillé)'}</h3>`;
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

// ── Réglages ─────────────────────────────────────────────────────────────────

async function enregistrerNom(nom) {
  const propre = nom.trim().slice(0, 24);
  if (!propre) return;
  etat.progression.nomApp = propre;
  rendreEntete();
  await stockage.enregistrer(etat.progression);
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
  $('reglage-enregistrer-nom').addEventListener('click', () => enregistrerNom($('reglage-nom').value));
  $('exporter').addEventListener('click', () => telecharger('progression-algebre.json', stockage.exporter(etat.progression)));
  $('importer').addEventListener('change', async (evenement) => {
    const fichier = evenement.target.files[0];
    if (!fichier) return;
    try {
      const importee = stockage.importer(await fichier.text());
      if (!confirm('Remplacer la progression actuelle par celle du fichier ?')) return;
      etat.progression = importee;
      await stockage.enregistrer(etat.progression);
      rendreEntete();
      montrerEcran('jeu');
      nouvelItem();
    } catch (e) {
      alert(e.message);
    }
  });
  $('deconnexion').addEventListener('click', async () => {
    await fetch('/api/deconnexion', { method: 'POST' });
    location.href = '/connexion';
  });
}

// ── Démarrage ────────────────────────────────────────────────────────────────

async function demarrer() {
  try {
    const compte = await (await fetch('/api/compte')).json();
    etat.nomAppProvisoire = compte.nomAppProvisoire ?? etat.nomAppProvisoire;
  } catch { /* hors ligne : le nom provisoire par défaut suffit */ }
  etat.progression = await stockage.charger();
  rendreEntete();

  for (const bouton of document.querySelectorAll('.onglets button')) {
    bouton.addEventListener('click', () => montrerEcran(bouton.dataset.ecran));
  }
  $('valider').addEventListener('click', valider);
  $('suivant').addEventListener('click', nouvelItem);
  $('encore').addEventListener('click', nouvelItem);
  brancherReglages();
  window.addEventListener('online', () => stockage.renvoyerSiAttente());

  if (!etat.progression.nomApp) {
    const dialogue = $('dialogue-nom');
    dialogue.addEventListener('close', () => enregistrerNom($('dialogue-nom-champ').value || etat.nomAppProvisoire), { once: true });
    dialogue.showModal();
  }
  nouvelItem();
}

demarrer();
