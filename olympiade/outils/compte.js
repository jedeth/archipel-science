#!/usr/bin/env node
// outils/compte.js — créer un compte, changer un mot de passe, lister ; et,
// depuis la tranche sécurité, le second facteur : activer le code
// d'application d'un parent, voir et retirer les appareils de confiance,
// générer un code d'autorisation en dépannage.
//
//   node outils/compte.js creer <identifiant> <eleve|parent>
//   node outils/compte.js mot-de-passe <identifiant>
//   node outils/compte.js lister
//   node outils/compte.js famille <identifiant> <famille|aucune>   range le compte dans une famille
//   node outils/compte.js super-admin <parent> <oui|non>           lui donne (ou retire) la vue sur toutes les familles
//   node outils/compte.js totp <parent>          active (ou remplace) le code d'application, montre la clé et les codes de secours
//   node outils/compte.js appareils [identifiant] liste les appareils de confiance
//   node outils/compte.js revoquer <id|tout> [identifiant]   retire un appareil (ou tous ceux d'un compte)
//   node outils/compte.js code <eleve>            un code d'autorisation, sans passer par la page parent
//   node outils/compte.js remettre-a-neuf <eleve> tout le parcours de cet élève repart de zéro (fait pour le compte d'essai)
// Les fichiers visés sont data/comptes.json et data/appareils.json du dépôt
// (et, pour la remise à neuf, data/progression/ et data/journal/) ;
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
import { creerProgression, neuveDepuis } from '../client/js/adaptatif.js';
import { PARCOURS_EFFACE } from '../../commun/journal.js';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { lireComptes, ecrireAtomique, IDENTIFIANT_VALIDE, lireAppareils, ecrireAppareils } from '../serveur.js';
import { genererSecret, genererCodesSecours, genererCodeAutorisation, hacherCode, lienOtpauth } from './securite.js';
import { changerFamille, changerSuperAdmin, laFamilleDe, estSuperAdmin } from './familles.js';
import { changerRelecteur, estRelecteur } from './relecture.js';
import { deposer } from './journal-du-jeu.js';
import { CE_QUI_REPART, CE_QUI_RESTE } from '../client/js/repartir-de-zero.js';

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

// ── La remise à neuf d'un compte (04/12/2026) ──
// Faite pour le compte d'essai : après un essai, tout son parcours repart de zéro,
// dans l'appli comme dans le jeu de sciences. Deux choses la rendent solide :
//   – la progression neuve porte la DATE de la remise à neuf (champ neuveDepuis).
//     Sans elle, un appareil resté sur une copie d'avant ramènerait ses étapes
//     dorées, ou réécrirait tout sur le serveur (voir neuveDepuis et reunirValidees
//     dans client/js/adaptatif.js, et charger() dans client/js/stockage.js) ;
//   – le journal du jeu n'est PAS vidé : on y ajoute un fait « parcours effacé »,
//     le même que le bouton « Tout effacer » du jeu. Un fichier vidé serait
//     regarni par le premier appareil qui redéposerait ses faits ; un effacement
//     daté, lui, est lu par tous les appareils, qui repartent de zéro eux aussi.

/**
 * Le nom d'appareil que porte le fait d'effacement écrit par cet outil. Sur la
 * page du parent, il compte comme un appareil de plus dans le journal de l'élève :
 * c'est exact, l'effacement ne vient d'aucun des siens.
 */
export const APPAREIL_DE_L_OUTIL = 'outil-du-serveur';

/** Le dossier des données : data/ du dépôt, ou celui que donne DATA (comme cheminComptes). */
const dossierDesDonnees = (env) => path.dirname(cheminComptes(env));

/** La progression d'un élève : data/progression/<identifiant>.json (DATA honoré). */
export function cheminProgression(identifiant, env = process.env) {
  return path.join(dossierDesDonnees(env), 'progression', `${identifiant}.json`);
}

/** Le journal du jeu d'un élève : data/journal/<identifiant>.jsonl (DATA honoré). */
export function cheminJournal(identifiant, env = process.env) {
  return path.join(dossierDesDonnees(env), 'journal', `${identifiant}.jsonl`);
}

/**
 * Où l'on garde la progression d'avant une remise à neuf, pour rattraper une erreur
 * de nom : data/avant-remise-a-neuf/<identifiant>-<date>.json. Dans la date, « : »
 * et « . » deviennent « - » : tous les systèmes de fichiers ne les aiment pas.
 */
export function cheminAvantRemise(identifiant, date, env = process.env) {
  return path.join(dossierDesDonnees(env), 'avant-remise-a-neuf', `${identifiant}-${date.replace(/[:.]/g, '-')}.json`);
}

/**
 * Prépare la remise à neuf d'un élève, sans rien écrire : c'est principal() qui écrit.
 * Reçoit : { comptes — la liste des comptes ;
 *            identifiant — l'élève à remettre à neuf ;
 *            progression — le TEXTE de son fichier de progression, ou null s'il n'en a pas ;
 *            journal — le TEXTE de son journal du jeu ('' s'il n'en a pas) ;
 *            maintenant — l'heure du serveur, en millisecondes ;
 *            tirer — fabrique l'identifiant du fait d'effacement (au hasard par défaut) }.
 * Renvoie : { date — la date de la remise à neuf (texte ISO) ;
 *             progression — la progression neuve à écrire, celle d'un premier lancement,
 *                           datée (modifieLe) et marquée (neuveDepuis) ;
 *             ajoutAuJournal — le texte à ajouter À LA FIN du journal du jeu }.
 * Lève une erreur, et rien ne doit alors être écrit : compte inconnu, compte de
 * parent, journal plein.
 */
export function remettreANeuf({ comptes, identifiant, progression = null, journal = '', maintenant = Date.now(), tirer = randomUUID }) {
  const compte = IDENTIFIANT_VALIDE.test(String(identifiant)) ? comptes.find((c) => c.identifiant === identifiant) : undefined;
  if (!compte) throw new Error(`Compte inconnu : ${identifiant}.`);
  if (compte.role !== 'eleve') throw new Error(`Seul un élève se remet à neuf : ${identifiant} est un compte de ${compte.role}.`);

  // La date : l'heure du serveur. Mais elle doit tomber APRÈS le dernier
  // enregistrement connu, sinon une page restée ouverte passerait pour plus récente
  // que la remise à neuf. Si l'appareil de l'élève avance (son dernier
  // enregistrement est « dans le futur »), on prend cet instant plus une milliseconde.
  let ancienne = null;
  try { ancienne = JSON.parse(progression ?? 'null'); } catch { /* fichier illisible : c'est justement ce qu'on remplace */ }
  const instant = (texte) => (typeof texte === 'string' && !Number.isNaN(Date.parse(texte)) ? Date.parse(texte) : -Infinity);
  const estUnObjet = Boolean(ancienne) && typeof ancienne === 'object';
  const dernierEnregistrement = estUnObjet ? instant(ancienne.modifieLe) : -Infinity;
  const remisePrecedente = estUnObjet ? instant(neuveDepuis(ancienne)) : -Infinity;
  const date = new Date(Math.max(maintenant, dernierEnregistrement + 1, remisePrecedente + 1)).toISOString();

  // Le fait d'effacement passe par deposer(), comme un fait venu d'un appareil : même
  // forme, même plafond, et un fichier coupé net est refermé avant notre ligne.
  const fait = { id: tirer(), quand: date, qui: identifiant, appareil: APPAREIL_DE_L_OUTIL, fait: PARCOURS_EFFACE, sur: null };
  const depot = deposer(journal, [fait], identifiant, date);
  if (depot.plein) throw new Error(`Le journal du jeu de ${identifiant} est plein : l’effacement n’y entre pas. Rien n’a été touché.`);
  if (depot.recus !== 1) throw new Error(`Le fait d’effacement n’a pas pu être préparé pour ${identifiant}. Rien n’a été touché.`);

  return { date, progression: { ...creerProgression(), modifieLe: date, neuveDepuis: date }, ajoutAuJournal: depot.ajout };
}

/**
 * La remise à neuf ÉCRITE : relit les fichiers de l'élève, la prépare (remettreANeuf), puis
 * écrit, dans cet ordre :
 *   1. l'ancienne progression, gardée telle quelle dans data/avant-remise-a-neuf/ ;
 *   2. le fait « parcours effacé », au bout du journal du jeu (on n'écrit qu'à la fin du
 *      fichier, comme le serveur) ;
 *   3. la progression neuve. (Si cette écriture échouait, le jeu serait effacé et pas l'appli :
 *      il suffirait de recommencer.)
 * Une seule façon de faire, pour la commande « remettre-a-neuf » et pour la case « Repartir de
 * zéro » de la page du parent (20/12/2026, pré-version V2) : le serveur l'appelle avec son
 * dossier de données. Tout est synchrone : dans le serveur, aucune requête ne s'intercale.
 * Reçoit : { comptes, identifiant, env (DATA y donne le dossier des données), maintenant }.
 * Renvoie : { date, sauvegarde (le chemin de l'ancienne progression gardée, ou null s'il n'y en
 *           avait pas) }. Lève une erreur, sans rien écrire, comme remettreANeuf.
 */
export function ecrireLaRemiseANeuf({ comptes, identifiant, env = process.env, maintenant = Date.now() }) {
  const fichiers = { progression: lireSiPresent(cheminProgression(identifiant, env), null), journal: lireSiPresent(cheminJournal(identifiant, env), '') };
  const { date, progression, ajoutAuJournal } = remettreANeuf({ comptes, identifiant, ...fichiers, maintenant });
  let sauvegarde = null;
  if (fichiers.progression !== null) {
    sauvegarde = cheminAvantRemise(identifiant, date, env);
    fs.mkdirSync(path.dirname(sauvegarde), { recursive: true, mode: 0o700 });
    fs.writeFileSync(sauvegarde, fichiers.progression, { mode: 0o600 });
  }
  fs.mkdirSync(path.dirname(cheminJournal(identifiant, env)), { recursive: true, mode: 0o700 });
  fs.appendFileSync(cheminJournal(identifiant, env), ajoutAuJournal, { mode: 0o600 });
  fs.mkdirSync(path.dirname(cheminProgression(identifiant, env)), { recursive: true, mode: 0o700 });
  ecrireAtomique(cheminProgression(identifiant, env), JSON.stringify(progression, null, 2));
  return { date, sauvegarde };
}

/**
 * Pose une question et rend la ligne tapée (elle s'affiche, contrairement à un mot
 * de passe). Par un tube (`printf "test\n" | …`), la première ligne répond. Si
 * l'entrée se ferme sans réponse, rend '' : pour une confirmation, cela vaut « non ».
 */
function demander(invite) {
  return new Promise((resoudre) => {
    const lecteur = readline.createInterface({ input: process.stdin, output: process.stdout });
    let reponse = '';
    lecteur.question(invite, (ligne) => { reponse = ligne; lecteur.close(); });
    lecteur.on('close', () => resoudre(reponse));
  });
}

/** Le texte d'un fichier, ou `sinon` s'il n'existe pas (toute autre erreur remonte). */
function lireSiPresent(chemin, sinon) {
  try { return fs.readFileSync(chemin, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return sinon; throw e; }
}

/** « a1b2c3d4… » : les huit premiers caractères d'un id, ce qu'on tape pour révoquer. */
const idCourt = (id) => id.slice(0, 8);

async function principal() {
  const [commande, identifiant, role] = process.argv.slice(2);
  const chemin = cheminComptes();
  const comptes = lireComptes(chemin);
  if (commande === 'lister') {
    // La famille est écrite en toutes lettres, et son absence crie : un compte sans famille n'est
    // visible d'aucun parent (sauf du super admin), ce qui s'oublie vite après une création.
    for (const c of comptes) {
      const famille = laFamilleDe(c) === null ? 'SANS FAMILLE' : `famille ${laFamilleDe(c)}`;
      console.log(`${c.identifiant}\t${c.role}${c.classe ? `\t${c.classe}` : ''}\t${famille}${estSuperAdmin(c) ? '\tsuper admin' : ''}${estRelecteur(c) ? '\trelecteur' : ''}`);
    }
    return;
  }
  if (commande === 'famille' && identifiant && role) {
    // `famille <identifiant> <famille>` : le troisième mot est la famille (un slug, ou « aucune »).
    ecrireAtomique(chemin, JSON.stringify(changerFamille(comptes, identifiant, role), null, 2));
    console.log(role === 'aucune' ? `${identifiant} n’est plus dans aucune famille.` : `${identifiant} est dans la famille ${role}.`);
    return;
  }
  if (commande === 'super-admin' && identifiant && role) {
    // `super-admin <parent> <oui|non>` : voir toutes les familles, ou seulement la sienne.
    if (role !== 'oui' && role !== 'non') throw new Error('Dernier mot attendu : oui ou non.');
    ecrireAtomique(chemin, JSON.stringify(changerSuperAdmin(comptes, identifiant, role === 'oui'), null, 2));
    console.log(role === 'oui' ? `${identifiant} voit toutes les familles.` : `${identifiant} ne voit plus que sa famille.`);
    return;
  }
  if (commande === 'relecteur' && identifiant && role) {
    // `relecteur <identifiant> <oui|non>` : prendre part à la boucle de relecture, ou non.
    // Un ÉLÈVE peut le porter — la relecture se fait en jouant — donc aucune vérification de
    // rôle ici, à la différence du super admin.
    if (role !== 'oui' && role !== 'non') throw new Error('Dernier mot attendu : oui ou non.');
    ecrireAtomique(chemin, JSON.stringify(changerRelecteur(comptes, identifiant, role === 'oui'), null, 2));
    console.log(role === 'oui'
      ? `${identifiant} prend part à la boucle de relecture.`
      : `${identifiant} ne prend plus part à la boucle de relecture.`);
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
  if (commande === 'remettre-a-neuf' && identifiant) {
    // Un premier passage, à blanc : un parent, un inconnu ou un journal plein sont
    // refusés avant même la question.
    const lire = () => ({ progression: lireSiPresent(cheminProgression(identifiant), null), journal: lireSiPresent(cheminJournal(identifiant), '') });
    remettreANeuf({ comptes, identifiant, ...lire() });
    console.log(`Remise à neuf du compte ${identifiant}.`);
    console.log(`  Repart de zéro : ${CE_QUI_REPART}.`);
    console.log(`  Ne bouge pas   : ${CE_QUI_RESTE}.`);
    const confirmation = await demander('Pour confirmer, retape l’identifiant du compte : ');
    if (confirmation.trim() !== identifiant) throw new Error('La confirmation ne redit pas l’identifiant. Rien n’a été touché.');
    // Les fichiers sont relus après la question (ecrireLaRemiseANeuf les relit) : le serveur
    // tourne, il a pu écrire entre-temps.
    const { date, sauvegarde } = ecrireLaRemiseANeuf({ comptes, identifiant });
    console.log(`Le compte ${identifiant} est remis à neuf (${date}).`);
    if (sauvegarde !== null) console.log(`L’ancienne progression est gardée dans ${sauvegarde}.`);
    console.log('Sur un appareil où le compte est déjà ouvert : recharger la page de l’appli, rouvrir le jeu.');
    console.log('Un appareil qui a répondu « Non » à « Cet appareil est-il à toi ? » ne reçoit pas l’effacement du jeu : y faire « Tout effacer » dans le jeu.');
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
  console.log('Usage :\n  creer <identifiant> <eleve|parent>\n  mot-de-passe <identifiant>\n  lister\n  classe <eleve> <classe|aucune>\n  famille <identifiant> <famille|aucune>\n  super-admin <parent> <oui|non>\n  relecteur <identifiant> <oui|non>\n  totp <parent>\n  appareils [identifiant]\n  revoquer <id|tout> [identifiant]\n  code <eleve>\n  remettre-a-neuf <eleve>');
  process.exit(2);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(e.message); process.exit(1); });
}
