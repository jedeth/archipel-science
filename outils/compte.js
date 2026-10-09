#!/usr/bin/env node
// outils/compte.js — créer un compte, changer un mot de passe, lister.
//
//   node outils/compte.js creer <identifiant> <eleve|parent>
//   node outils/compte.js mot-de-passe <identifiant>
//   node outils/compte.js lister
//
// Le mot de passe est demandé au clavier, sans écho, et haché avec bcrypt :
// data/comptes.json ne contient jamais un mot de passe en clair. En production :
//   docker compose exec algebre node outils/compte.js creer <identifiant> eleve
//
// Les deux fonctions exportées sont pures (elles reçoivent et rendent une
// liste de comptes) : ce sont elles que les tests vérifient.

import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lireComptes, ecrireAtomique, IDENTIFIANT_VALIDE } from '../serveur.js';

const ROLES = ['eleve', 'parent'];
const COUT_BCRYPT = 10; // 2^10 tours : lent pour un attaquant, imperceptible pour nous
const LONGUEUR_MIN = 8;

function verifierMotDePasse(motDePasse) {
  if (typeof motDePasse !== 'string' || motDePasse.length < LONGUEUR_MIN) {
    throw new Error(`Le mot de passe doit faire au moins ${LONGUEUR_MIN} caractères.`);
  }
}

/** Renvoie une nouvelle liste avec le compte ajouté ; lève une erreur si quelque chose cloche. */
export function ajouterCompte(comptes, identifiant, role, motDePasse) {
  if (!IDENTIFIANT_VALIDE.test(identifiant)) throw new Error('Identifiant invalide : minuscules, chiffres, - et _ (32 au plus).');
  if (!ROLES.includes(role)) throw new Error(`Rôle inconnu : ${role} (attendu : ${ROLES.join(' ou ')}).`);
  if (comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Le compte ${identifiant} existe déjà.`);
  verifierMotDePasse(motDePasse);
  return [...comptes, { identifiant, hachage: bcrypt.hashSync(motDePasse, COUT_BCRYPT), role }];
}

/** Renvoie une nouvelle liste où le compte a un nouveau hachage. */
export function changerMotDePasse(comptes, identifiant, motDePasse) {
  if (!comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Compte inconnu : ${identifiant}.`);
  verifierMotDePasse(motDePasse);
  return comptes.map((c) => (c.identifiant === identifiant ? { ...c, hachage: bcrypt.hashSync(motDePasse, COUT_BCRYPT) } : c));
}

/**
 * Lit une ligne au clavier sans l'afficher. En mode « brut », le terminal
 * nous envoie chaque touche sans l'écrire : on accumule, on gère Entrée,
 * Retour arrière et Ctrl+C nous-mêmes.
 */
function demanderSansEcho(invite) {
  return new Promise((resoudre) => {
    process.stdout.write(invite);
    const entree = process.stdin;
    if (entree.isTTY) entree.setRawMode(true);
    entree.resume();
    entree.setEncoding('utf8');
    let saisie = '';
    const ecouter = (touche) => {
      if (touche === '\r' || touche === '\n') {
        if (entree.isTTY) entree.setRawMode(false);
        entree.pause();
        entree.off('data', ecouter);
        process.stdout.write('\n');
        resoudre(saisie);
      } else if (touche === '\u0003') {
        process.exit(1);
      } else if (touche === '\u007f' || touche === '\b') {
        saisie = saisie.slice(0, -1);
      } else {
        saisie += touche;
      }
    };
    entree.on('data', ecouter);
  });
}

async function principal() {
  const [commande, identifiant, role] = process.argv.slice(2);
  const chemin = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'comptes.json');
  const comptes = lireComptes(chemin);
  if (commande === 'lister') {
    for (const c of comptes) console.log(`${c.identifiant}\t${c.role}`);
    return;
  }
  if (commande === 'creer' && identifiant && role) {
    const mdp = await demanderSansEcho(`Mot de passe pour ${identifiant} : `);
    const confirmation = await demanderSansEcho('Encore une fois : ');
    if (mdp !== confirmation) throw new Error('Les deux saisies diffèrent.');
    ecrireAtomique(chemin, JSON.stringify(ajouterCompte(comptes, identifiant, role, mdp), null, 2));
    console.log(`Compte ${identifiant} (${role}) créé.`);
    return;
  }
  if (commande === 'mot-de-passe' && identifiant) {
    const mdp = await demanderSansEcho(`Nouveau mot de passe pour ${identifiant} : `);
    ecrireAtomique(chemin, JSON.stringify(changerMotDePasse(comptes, identifiant, mdp), null, 2));
    console.log(`Mot de passe de ${identifiant} changé.`);
    return;
  }
  console.log('Usage :\n  creer <identifiant> <eleve|parent>\n  mot-de-passe <identifiant>\n  lister');
  process.exit(2);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(e.message); process.exit(1); });
}
