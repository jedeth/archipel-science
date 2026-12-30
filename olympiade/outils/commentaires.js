#!/usr/bin/env node
// outils/commentaires.js — lire les commentaires de relecture, et y répondre (30/12/2026).
//
// Rôle : Jérôme relit le parcours en jouant et dépose des commentaires ; cet outil est le bout
// par où Claude Code les lit, en session sur le serveur, et y répond. Route tranchée par Jérôme
// le 28/12 : rien ne descend sur le PC, c'est le travail qui monte.
//
//     node outils/commentaires.js lister [--ouverts]
//     node outils/commentaires.js repondre <id> <lu|change> "une phrase"
//
// DEUX SORTES SEULEMENT. « regle » et « toujours-pas » appartiennent à Jérôme, et s'écrivent
// depuis le jeu. Sans cela, Claude Code pourrait fermer un fil tout seul, et la boucle de
// relecture n'aurait plus de juge : c'est Jérôme qui dit si le changement convient.
//
// COMME TOUT OUTIL QUI ÉCRIT DANS data/, il honore DATA. C'est le piège du 13/10, où compte.js
// a écrit des comptes de test en production ; REPRISE.md dit de vérifier ce point pour tout
// nouvel outil.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { TITRES_DU_JEU } from '../../commun/titres-du-jeu.js';
import { libelleDeLItem } from '../../commun/items.js';
import { LIBELLES_DES_ETIQUETTES, SIGNES_DU_TEXTE } from '../../commun/commentaires.js';
import { tousLesFils, deposer } from './fichier-des-commentaires.js';

/** Les sortes que cet outil sait écrire. Les deux autres appartiennent à Jérôme. */
const SORTES_DE_L_OUTIL = ['lu', 'change'];

/** L'appareil que porte une ligne écrite ici : c'est à cela qu'on la reconnaît dans un fil. */
const APPAREIL_DE_L_OUTIL = 'serveur';

/** Le dossier des données : data/ du dépôt, ou celui que donne DATA (comme outils/compte.js). */
function dossierDesDonnees(env = process.env) {
  return env.DATA ? env.DATA : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
}

/**
 * Le fichier des commentaires d'un compte : data/commentaires/<compte>.jsonl (DATA honoré).
 * Reçoit : un identifiant de compte, et l'environnement. Renvoie : un chemin.
 */
export function cheminDesCommentaires(compte, env = process.env) {
  return path.join(dossierDesDonnees(env), 'commentaires', `${compte}.jsonl`);
}

/** Les comptes qui ont un fichier de commentaires, par ordre alphabétique. */
function comptesQuiCommentent(env = process.env) {
  const dossier = path.join(dossierDesDonnees(env), 'commentaires');
  if (!fs.existsSync(dossier)) return [];
  return fs.readdirSync(dossier).filter((n) => n.endsWith('.jsonl')).map((n) => n.slice(0, -'.jsonl'.length)).sort();
}

/** Ce qu'on écrit devant un fil, pour qu'il se lise d'un coup d'œil. */
const MARQUE_DE_L_ETAT = {
  'ouvert': '●  OUVERT       ',
  'lu': '·  LU           ',
  'attend-jerome': '▲  ATTEND JÉRÔME',
  'regle': '✓  RÉGLÉ        ',
};

/** « il y a 3 jours », à partir d'un instant et de maintenant. */
function depuisQuand(instant, maintenant) {
  const jours = Math.floor((maintenant - Date.parse(instant)) / 86_400_000);
  if (jours <= 0) return "aujourd’hui";
  return jours === 1 ? 'hier' : `il y a ${jours} jours`;
}

/** Écrit un fil, bloc par bloc. */
function ecrireLeFil(fil, maintenant) {
  const etiquette = fil.etiquette ? LIBELLES_DES_ETIQUETTES[fil.etiquette] ?? fil.etiquette : '—';
  console.log(`${MARQUE_DE_L_ETAT[fil.etat] ?? fil.etat}  ${libelleDeLItem(fil.sur, TITRES_DU_JEU)}`);
  console.log(`   ${fil.id}  ·  ${etiquette}  ·  ${depuisQuand(fil.depuis, maintenant)}`);
  if (fil.contexte) console.log(`   contexte : gabarit ${fil.contexte.gabarit}, graine ${fil.contexte.graine}`);
  for (const ligne of fil.lignes) {
    console.log(`   [${ligne.sorte}] ${ligne.texte}`);
  }
  console.log('');
}

/** La commande « lister ». */
function lister({ ouvertsSeulement }, env = process.env, maintenant = Date.now()) {
  const comptes = comptesQuiCommentent(env);
  let combien = 0;
  for (const compte of comptes) {
    const texte = fs.readFileSync(cheminDesCommentaires(compte, env), 'utf8');
    const { fils, plein, illisibles } = tousLesFils(texte);
    // Le fichier plein est dit en tête : au-delà, les commentaires neufs sont refusés, et
    // personne ne le saurait.
    if (plein) console.log(`FICHIER PLEIN — ${compte} : les commentaires neufs sont refusés.`);
    if (illisibles > 0) console.log(`${compte} : ${illisibles} ligne(s) abîmée(s), laissées de côté.`);
    const aMontrer = ouvertsSeulement ? fils.filter((f) => f.etat === 'ouvert' || f.etat === 'attend-jerome') : fils;
    if (aMontrer.length === 0) continue;
    console.log(`── ${compte} ──────────────────────────────────────────`);
    for (const fil of aMontrer) ecrireLeFil(fil, maintenant);
    combien += aMontrer.length;
  }
  if (combien === 0) console.log(ouvertsSeulement ? 'Aucun fil ouvert.' : 'Aucun commentaire.');
}

/** La commande « repondre ». */
function repondre(id, sorte, texte, env = process.env, maintenant = Date.now()) {
  if (!SORTES_DE_L_OUTIL.includes(sorte)) {
    throw new Error(`Sorte attendue : ${SORTES_DE_L_OUTIL.join(' ou ')}. « regle » et « toujours-pas » appartiennent à Jérôme, depuis le jeu.`);
  }
  if (typeof texte !== 'string' || texte === '' || texte.length > SIGNES_DU_TEXTE) {
    throw new Error(`Une phrase, de 1 à ${SIGNES_DU_TEXTE} signes.`);
  }
  // On cherche le fil dans le fichier de chaque compte : un identifiant suffit à le désigner.
  for (const compte of comptesQuiCommentent(env)) {
    const chemin = cheminDesCommentaires(compte, env);
    const avant = fs.readFileSync(chemin, 'utf8');
    const fil = tousLesFils(avant).fils.find((f) => f.id === id);
    if (!fil) continue;
    // UNE RÉPONSE NE PRÉCÈDE JAMAIS CE À QUOI ELLE RÉPOND. L'état d'un fil se calcule en
    // rangeant ses lignes par « quand » ; or le « quand » d'un commentaire vient de l'horloge du
    // TÉLÉPHONE, et celui-ci peut être en avance sur celle du serveur. Sans cette précaution, la
    // réponse de Claude Code se rangerait avant le commentaire et le fil resterait « ouvert »
    // alors qu'il attend Jérôme. On prend donc l'instant le plus tardif des deux.
    const quand = new Date(Math.max(maintenant, Date.parse(fil.depuis) + 1)).toISOString();
    const ligne = {
      id: crypto.randomUUID().replaceAll('-', ''),
      quand,
      qui: compte,            // le fichier est celui de ce compte : sa ligne porte son nom
      appareil: APPAREIL_DE_L_OUTIL,
      sorte,
      sur: fil.sur,           // la réponse porte sur le même item que le fil
      etiquette: null,        // l'étiquette appartient au fil, pas à chaque ligne
      texte,
      contexte: null,
      repond_a: id,
    };
    const depot = deposer(avant, [ligne], compte, new Date(maintenant).toISOString());
    if (depot.ajout === '') throw new Error(`La ligne n’a pas pu être rangée (refusées : ${depot.refuses}${depot.plein ? ', fichier plein' : ''}).`);
    fs.appendFileSync(chemin, depot.ajout, { mode: 0o600 });
    console.log(`${sorte} ajouté au fil ${id} (${compte}).`);
    return;
  }
  throw new Error(`Fil inconnu : ${id}.`);
}

function principal() {
  const [commande, ...mots] = process.argv.slice(2);
  if (commande === 'lister') {
    lister({ ouvertsSeulement: mots.includes('--ouverts') });
    return;
  }
  if (commande === 'repondre' && mots.length >= 3) {
    repondre(mots[0], mots[1], mots.slice(2).join(' '));
    return;
  }
  console.log('Usage :\n  lister [--ouverts]\n  repondre <id> <lu|change> "une phrase"');
}

// Seulement si ce fichier est lancé directement : les essais importent cheminDesCommentaires.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    principal();
  } catch (erreur) {
    console.error(erreur.message);
    process.exit(1);
  }
}
