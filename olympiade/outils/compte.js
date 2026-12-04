#!/usr/bin/env node
// outils/compte.js — créer un compte, changer un mot de passe, lister ; et,
// depuis la tranche sécurité, le second facteur : activer le code
// d'application d'un parent, voir et retirer les appareils de confiance,
// générer un code d'autorisation en dépannage.
//
//   node outils/compte.js creer <identifiant> <eleve|parent>
//   node outils/compte.js mot-de-passe <identifiant>
//   node outils/compte.js lister
//   node outils/compte.js totp <parent>          active (ou remplace) le code d'application, montre la clé et les codes de secours
//   node outils/compte.js appareils [identifiant] liste les appareils de confiance
//   node outils/compte.js revoquer <id|tout> [identifiant]   retire un appareil (ou tous ceux d'un compte)
//   node outils/compte.js code <eleve>            un code d'autorisation, sans passer par la page parent
// Les fichiers visés sont data/comptes.json et data/appareils.json du dépôt ;
// DATA=<dossier> en vise d'autres. `code` a besoin de SESSION_SECRET (le
// serveur hache les codes avec lui) : dans le conteneur, il vient de .env.
//
// Le mot de passe est demandé au clavier, sans écho, et haché avec bcrypt :
// data/comptes.json ne contient jamais un mot de passe en clair. En production :
//   docker compose exec algebre node outils/compte.js creer <identifiant> eleve
//
// Les fonctions exportées sont pures (elles reçoivent et rendent une liste de
// comptes, ou un fichier d'appareils) : ce sont elles que les tests vérifient.

import { CLASSES } from '../client/js/classes.js';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lireComptes, ecrireAtomique, IDENTIFIANT_VALIDE, lireAppareils, ecrireAppareils } from '../serveur.js';
import { genererSecret, genererCodesSecours, genererCodeAutorisation, hacherCode, lienOtpauth } from './securite.js';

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

/**
 * Renvoie une nouvelle liste où l'élève a une classe (« 4e »), ou n'en a plus
 * (classe « aucune »). La classe décide des modèles physiques montrés (classes.js).
 */
export function changerClasse(comptes, identifiant, classe) {
  const compte = comptes.find((c) => c.identifiant === identifiant);
  if (!compte) throw new Error(`Compte inconnu : ${identifiant}.`);
  if (compte.role !== 'eleve') throw new Error('Seul un élève a une classe.');
  if (classe === 'aucune') return comptes.map((c) => (c.identifiant === identifiant ? (({ classe: _ancienne, ...reste }) => reste)(c) : c));
  if (!CLASSES.includes(classe)) throw new Error(`Classe inconnue : ${classe} (attendu : ${CLASSES.join(', ')} ou aucune).`);
  return comptes.map((c) => (c.identifiant === identifiant ? { ...c, classe } : c));
}

/** Renvoie une nouvelle liste où le compte a un nouveau hachage. */
export function changerMotDePasse(comptes, identifiant, motDePasse) {
  if (!comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Compte inconnu : ${identifiant}.`);
  verifierMotDePasse(motDePasse);
  return comptes.map((c) => (c.identifiant === identifiant ? { ...c, hachage: bcrypt.hashSync(motDePasse, COUT_BCRYPT) } : c));
}

/**
 * Active (ou remplace) le code d'application d'un parent : un secret neuf,
 * huit codes de secours neufs (les anciens ne valent plus rien).
 * Reçoit : la liste des comptes et l'identifiant d'un parent.
 * Renvoie : { comptes (nouvelle liste), secret (base32), codesSecours (en
 *           clair, à montrer une fois : la liste ne garde que les hachages) }.
 */
export function activerTotp(comptes, identifiant, maintenant = Date.now()) {
  const compte = comptes.find((c) => c.identifiant === identifiant);
  if (!compte) throw new Error(`Compte inconnu : ${identifiant}.`);
  if (compte.role !== 'parent') throw new Error(`${identifiant} n’est pas un parent : le code d’application est réservé au parent.`);
  const secret = genererSecret();
  const codesSecours = genererCodesSecours();
  const nouveau = {
    ...compte,
    totp: { secret, creeLe: new Date(maintenant).toISOString(), dernierPas: 0 },
    codesSecours: codesSecours.map((c) => bcrypt.hashSync(c, COUT_BCRYPT)),
  };
  return { comptes: comptes.map((c) => (c.identifiant === identifiant ? nouveau : c)), secret, codesSecours };
}

/**
 * Retire des appareils de confiance.
 * Reçoit : le fichier d'appareils et { id } (un appareil, par son id ou le
 *          début de son id) ou { compte } (tous ceux d'un compte).
 * Renvoie : { fichier (nouveau), retires (le nombre) }. Lève si rien ne correspond.
 */
export function revoquerAppareils(fichier, { id = null, compte = null }) {
  const vise = (a) => (id ? a.id.startsWith(id) : a.compte === compte);
  const retires = fichier.appareils.filter(vise).length;
  if (retires === 0) throw new Error(id ? `Aucun appareil dont l’id commence par ${id}.` : `Aucun appareil pour ${compte}.`);
  if (id && retires > 1) throw new Error(`${retires} appareils commencent par ${id} : donne plus de caractères.`);
  return { fichier: { ...fichier, appareils: fichier.appareils.filter((a) => !vise(a)) }, retires };
}

/**
 * Un code d'autorisation pour un élève, comme la page parent le fait : six
 * chiffres, dix minutes, haché avec le secret du serveur ; il remplace le
 * code vivant de cet élève.
 * Reçoit : le fichier d'appareils, l'identifiant, le secret du serveur, l'instant.
 * Renvoie : { fichier (nouveau), code (en clair, à dire une fois), expireLe }.
 */
export function genererCodeEleve(fichier, eleve, secret, maintenant = Date.now()) {
  const code = genererCodeAutorisation();
  const expireLe = new Date(maintenant + 10 * 60 * 1000).toISOString();
  const codes = [...fichier.codes.filter((c) => c.compte !== eleve), { compte: eleve, hachage: hacherCode(code, secret), expireLe, essais: 0 }];
  return { fichier: { ...fichier, codes }, code, expireLe };
}

/**
 * Lit une ligne sans l'afficher, depuis `entree` (le clavier par défaut).
 *
 * Deux cas. Au clavier, le terminal est passé en mode « brut » : il nous
 * envoie chaque touche sans l'écrire, on accumule et on gère Entrée, Retour
 * arrière et Ctrl+C nous-mêmes. Par un tube (`printf "mdp\nmdp\n" | …`),
 * tout arrive d'un seul bloc : on garde ce qui dépasse la première ligne
 * dans `reste` pour que l'appel suivant (la confirmation) le retrouve.
 */
let reste = '';
export function demanderSansEcho(invite, entree = process.stdin, sortie = process.stdout) {
  return new Promise((resoudre) => {
    sortie.write(invite);
    const terminer = (saisie) => {
      if (entree.isTTY) entree.setRawMode(false);
      entree.pause();
      entree.off('data', ecouter);
      sortie.write('\n');
      resoudre(saisie);
    };
    // Une ligne complète attend déjà dans le reliquat du paquet précédent.
    const ligneEnAttente = reste.indexOf('\n');
    if (ligneEnAttente !== -1) {
      const ligne = reste.slice(0, ligneEnAttente);
      reste = reste.slice(ligneEnAttente + 1);
      sortie.write('\n');
      resoudre(ligne);
      return;
    }
    let saisie = reste;
    reste = '';
    const ecouter = (paquet) => {
      // Un paquet peut contenir une touche (clavier) ou plusieurs lignes (tube).
      for (let i = 0; i < paquet.length; i++) {
        const touche = paquet[i];
        if (touche === '\r' || touche === '\n') {
          reste = paquet.slice(i + 1);
          terminer(saisie);
          return;
        } else if (touche === '\u0003') {
          process.exit(1);
        } else if (touche === '\u007f' || touche === '\b') {
          saisie = saisie.slice(0, -1);
        } else {
          saisie += touche;
        }
      }
    };
    if (entree.isTTY) entree.setRawMode(true);
    entree.setEncoding('utf8');
    entree.on('data', ecouter);
    entree.resume();
  });
}

/**
 * Où vit le fichier des comptes : `data/comptes.json` du dépôt, ou le dossier
 * que donne la variable d'environnement DATA (le serveur de test en utilise
 * un autre ; sans cela, un essai écrirait dans les vrais comptes).
 * Reçoit : l'environnement (process.env par défaut). Renvoie : un chemin.
 */
export function cheminComptes(env = process.env) {
  const racine = env.DATA ? env.DATA : path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
  return path.join(racine, 'comptes.json');
}

/** Le fichier des appareils de confiance, à côté de celui des comptes (DATA honoré de la même façon). */
export function cheminAppareils(env = process.env) {
  return path.join(path.dirname(cheminComptes(env)), 'appareils.json');
}

/** « a1b2c3d4… » : les huit premiers caractères d'un id, ce qu'on tape pour révoquer. */
const idCourt = (id) => id.slice(0, 8);

async function principal() {
  const [commande, identifiant, role] = process.argv.slice(2);
  const chemin = cheminComptes();
  const comptes = lireComptes(chemin);
  if (commande === 'lister') {
    for (const c of comptes) console.log(`${c.identifiant}\t${c.role}${c.classe ? `\t${c.classe}` : ''}`);
    return;
  }
  if (commande === 'classe' && identifiant && role) {
    // `classe <eleve> <classe>` : le troisième mot est la classe (« 4e », ou « aucune »).
    ecrireAtomique(chemin, JSON.stringify(changerClasse(comptes, identifiant, role), null, 2));
    console.log(role === 'aucune' ? `${identifiant} n’a plus de classe.` : `${identifiant} est en ${role}.`);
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
  // ── Le second facteur ──
  const fichierAppareils = lireAppareils(cheminAppareils());
  if (commande === 'totp' && identifiant) {
    const { comptes: nouveaux, secret, codesSecours } = activerTotp(comptes, identifiant);
    ecrireAtomique(chemin, JSON.stringify(nouveaux, null, 2));
    console.log(`Code d’application activé pour ${identifiant}. Dans l’application d’authentification, ajoute un compte avec cette clé (ou le lien) :`);
    console.log(`\n  ${secret.match(/.{1,4}/g).join(' ')}\n  ${lienOtpauth(secret, identifiant)}\n`);
    console.log('Codes de secours, à ranger (chacun ne sert qu’une fois, ils ne seront plus affichés) :');
    for (const c of codesSecours) console.log(`  ${c}`);
    return;
  }
  if (commande === 'appareils') {
    const liste = fichierAppareils.appareils.filter((a) => !identifiant || a.compte === identifiant);
    if (liste.length === 0) { console.log('Aucun appareil de confiance.'); return; }
    const jour = (iso) => String(iso ?? '?').slice(0, 10); // un fichier édité à la main peut manquer d'une date
    for (const a of liste) console.log(`${idCourt(a.id)}\t${a.compte}\t${a.nom}\tcréé ${jour(a.creeLe)}\tvu ${jour(a.dernierUsage)}`);
    return;
  }
  if (commande === 'revoquer' && identifiant) {
    // `revoquer tout <identifiant>` retire tous les appareils d'un compte ; sinon l'id (court) d'un appareil.
    const { fichier, retires } = identifiant === 'tout' ? revoquerAppareils(fichierAppareils, { compte: role }) : revoquerAppareils(fichierAppareils, { id: identifiant });
    ecrireAppareils(cheminAppareils(), fichier, Date.now());
    console.log(`${retires} appareil(s) retiré(s).`);
    return;
  }
  if (commande === 'code' && identifiant) {
    const secret = process.env.SESSION_SECRET;
    if (!secret) throw new Error('SESSION_SECRET manque : le serveur hache les codes avec lui (dans le conteneur, il vient de .env).');
    if (!comptes.some((c) => c.identifiant === identifiant && c.role === 'eleve')) throw new Error(`Élève inconnu : ${identifiant}.`);
    const { fichier, code, expireLe } = genererCodeEleve(fichierAppareils, identifiant, secret);
    ecrireAppareils(cheminAppareils(), fichier, Date.now());
    console.log(`Code pour ${identifiant} : ${code} (valable dix minutes, jusqu’à ${expireLe.slice(11, 16)} UTC, une seule fois).`);
    return;
  }
  console.log('Usage :\n  creer <identifiant> <eleve|parent>\n  mot-de-passe <identifiant>\n  lister\n  classe <eleve> <classe|aucune>\n  totp <parent>\n  appareils [identifiant]\n  revoquer <id|tout> [identifiant]\n  code <eleve>');
  process.exit(2);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(e.message); process.exit(1); });
}
