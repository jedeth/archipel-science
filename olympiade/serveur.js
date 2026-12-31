// serveur.js — le serveur, et il fait exprès de faire peu.
//
// Rôle : trois responsabilités, pas une de plus. Reconnaître un compte
// (identifiant + mot de passe, et depuis la tranche sécurité un second
// facteur la première fois sur un appareil inconnu : voir outils/securite.js),
// rendre le fichier de progression du compte connecté, l'enregistrer. Il ne
// génère aucun exercice et ne corrige rien : tout cela vit dans client/js,
// dans le navigateur.
//
// L'ORDRE DES MONTAGES EST LA SÉCURITÉ : ce qui est monté avant la garde est
// public, tout ce qui vient après exige une session. Ne pas déplacer.
//
// Dernier fichier du chemin de lecture : on le comprend mieux quand on sait
// ce que le client attend de lui (voir client/js/stockage.js).

import express from 'express';
import cookieSession from 'cookie-session';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
// Les niveaux sont des données pures, sans DOM : le serveur les lit pour
// valider un devoir. Le registre des gestes (par graphe.js) lui dit quels
// codes existent et quels gabarits entraînent un geste, pour réinitialiser.
import { NIVEAUX } from './client/js/gabarits.js';
import { CODES_GESTES, competencesDuGabarit } from './client/js/graphe.js';
import { VERSION_PROGRESSION, aLaFormeDUneProgression, migrerProgression } from './client/js/migration.js';
import { neuveDepuis, reunirValidees, reunirReponses } from './client/js/adaptatif.js';
import { ENTETE_DU_COMPTE } from './client/js/compte-de-la-page.js';
import { ENTETE_DU_JOURNAL, erreurDeLEnvoi, deposer, lireDepuis, pourLeParent } from './outils/journal-du-jeu.js';
import { estUnEnTeteDesCartes } from '../commun/en-tete-des-cartes.js';
import { lireLesChapitres, chapitreParCle } from '../commun/chapitres-du-moment.js';
import { lesReglagesDe, remettreLesReglages } from './outils/reglages-du-parent.js';
import { comptesVisiblesPar, peutVoir } from './outils/familles.js';
import { estRelecteur } from './outils/relecture.js';
import { laVisiteAuChoixEstOuverte } from './outils/visite.js';
import { repereParDefaut, repereLisible, marquerVues, avancerLaVersion } from './outils/repere-du-parent.js';
import { laPlanche } from './outils/planche.js';
import { NOUVEAUTES, visiteDesNouveautes } from '../commun/nouveautes.js';
import {
  ENTETE_DES_COMMENTAIRES, erreurDeLEnvoi as erreurDunEnvoiDeCommentaires,
  deposer as deposerDesCommentaires, tousLesFils,
} from './outils/fichier-des-commentaires.js';
import { avancement, competencesAdmises, libelleDevoir } from './client/js/devoirs.js';
import { lireLaVersionDuJeu, verifierLaCopie, lireLIndexDApparition } from './outils/copie-du-jeu.js';
import { ecrireLaRemiseANeuf } from './outils/compte.js';
import { confirmationValable } from './client/js/repartir-de-zero.js';
import {
  verifierTotp, hacherCode, codesEgaux, genererCodeAutorisation,
  genererIdAppareil, signerAppareil, lireCookieAppareil, nomAppareil,
} from './outils/securite.js';

const RACINE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(RACINE, 'client');
// Le dossier commun au jeu et à l'appli, à côté de celui-ci dans le dépôt : les
// règles que les deux lisent (commun/journal.js) et les titres du jeu.
const COMMUN = path.join(RACINE, '..', 'commun');
// La page parent vit HORS du dossier servi statiquement : sinon un élève
// l'obtiendrait par un chemin encodé (/parent%2Ehtml), qu'express.static
// décode mais qu'une garde sur le chemin brut ne reconnaît pas.
const PRIVE = path.join(RACINE, 'prive');
const MINUTE = 60 * 1000;
/** La durée d'une session sans activité : une heure. */
const DUREE_SESSION = 60 * MINUTE;
// ── Le second facteur (tranche sécurité) ──
/**
 * Le cookie qui dit « cet appareil est connu » : UN PAR COMPTE (« appareil_come »,
 * « appareil_saul »), pour qu'un téléphone partagé entre deux enfants reste
 * connu pour chacun ; 400 jours, le plafond des navigateurs, reposé à chaque connexion.
 */
const nomCookieAppareil = (identifiant) => `appareil_${identifiant}`;
/** Après cinq TOTP faux, le compte attend dix minutes (compteur dans le fichier des comptes, pas dans un cookie). */
const BLOCAGE_TOTP = 10 * MINUTE;
const DUREE_COOKIE_APPAREIL = 400 * 24 * 60 * MINUTE;
/** Entre le mot de passe juste et le second facteur, on attend au plus dix minutes. */
const DUREE_PRE_SESSION = 10 * MINUTE;
/** Un code d'autorisation d'appareil vit dix minutes, et meurt au cinquième mauvais essai. */
const DUREE_CODE = 10 * MINUTE;
const ESSAIS_MAX = 5;
// ── La limite d'essais à la connexion (tranche « sessions et en-têtes », 08/12/2026) ──
// On compte les échecs (mauvais mot de passe, mauvais second facteur) par adresse IP.
// Une famille partage la même box : dix échecs en un quart d'heure, c'est large pour
// des humains, et c'est assez pour arrêter un programme qui essaie des mots de passe.
/** Au-delà de ce nombre d'échecs depuis une même adresse… */
const ECHECS_PAR_ADRESSE = 10;
/** … dans ce quart d'heure glissant, la connexion répond 429 à cette adresse. */
const FENETRE_DES_ECHECS = 15 * MINUTE;
/** Le compteur vit en mémoire : au-delà de tant d'adresses suivies, on y fait le ménage. */
const ADRESSES_SUIVIES_MAX = 10000;

/**
 * Une date de devoir : « AAAA-MM-JJ », et un jour qui existe dans ce mois-là.
 * Reçoit : n'importe quoi. Renvoie : un booléen. Sert à la création ET à la
 * modification d'un devoir (avant le 08/12, la modification oubliait le calendrier).
 * On fabrique la date, puis on relit année, mois et jour : le moteur de dates reporte
 * sans rien dire un « 31 février » au 3 mars, et la relecture le voit.
 */
function dateValide(texte) {
  if (typeof texte !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  const [annee, mois, jour] = texte.split('-').map(Number);
  const date = new Date(Date.UTC(annee, mois - 1, jour));
  return date.getUTCFullYear() === annee && date.getUTCMonth() === mois - 1 && date.getUTCDate() === jour;
}

/**
 * Lit data/appareils.json : { appareils: [...], codes: [...] }. Absent ou
 * abîmé : vide (on ne plante pas : on redemandera un second facteur).
 */
export function lireAppareils(chemin) {
  try {
    const lu = JSON.parse(fs.readFileSync(chemin, 'utf8'));
    return { appareils: Array.isArray(lu.appareils) ? lu.appareils : [], codes: Array.isArray(lu.codes) ? lu.codes : [] };
  } catch {
    return { appareils: [], codes: [] };
  }
}

/** Écrit data/appareils.json, en purgeant les codes expirés. */
export function ecrireAppareils(chemin, fichier, maintenant) {
  const codes = fichier.codes.filter((c) => Date.parse(c.expireLe) > maintenant);
  ecrireAtomique(chemin, JSON.stringify({ appareils: fichier.appareils, codes }, null, 2));
}

/**
 * La valeur d'un cookie de la requête, par son nom ; undefined s'il n'y est
 * pas ou s'il est mal encodé (Express ne parse pas les cookies sans module ;
 * un cookie abîmé ne doit pas faire un 500 : il vaut « absent »).
 */
function cookieDe(req, nom) {
  for (const morceau of String(req.headers.cookie ?? '').split(';')) {
    const [cle, ...reste] = morceau.trim().split('=');
    if (cle !== nom) continue;
    try { return decodeURIComponent(reste.join('=')); } catch { return undefined; }
  }
  return undefined;
}

/** Un texte pour le journal : tronqué, sans saut de ligne (rien ne doit pouvoir y forger une ligne). */
const pourJournal = (texte) => String(texte ?? '?').replace(/[\r\n\t]/g, ' ').slice(0, 40);

/** Lit un fichier de devoirs ; un tableau vide s'il n'existe pas ou n'est pas un tableau. */
export function lireDevoirs(chemin) {
  if (!fs.existsSync(chemin)) return [];
  try {
    const liste = JSON.parse(fs.readFileSync(chemin, 'utf8'));
    return Array.isArray(liste) ? liste : [];
  } catch {
    return []; // fichier abîmé : on repart d'une liste vide plutôt que de planter
  }
}

/** Les compétences des niveaux donnés (par leur numéro). */
function competencesDesNiveaux(niveaux) {
  return NIVEAUX.filter((n) => niveaux.includes(n.numero)).flatMap((n) => n.competences);
}

/**
 * Valide le corps d'un devoir à la création.
 * Reçoit : le corps de la requête. Renvoie : une chaîne d'erreur, ou null si
 * tout va bien. Les niveaux doivent exister, les compétences (optionnelles)
 * appartenir à ces niveaux, le nombre aller de 1 à 100, la date être
 * AAAA-MM-JJ et lisible.
 */
function erreurDevoir(corps) {
  if (!corps || typeof corps !== 'object') return 'Un devoir est un objet JSON.';
  const { niveaux, competences, nombre, echeance, chapitres } = corps;
  const numeros = NIVEAUX.map((n) => n.numero);
  // Les chapitres du jeu (23/12/2026, les devoirs dans le jeu) : facultatifs, des clés connues, chacune
  // une fois. Avec au moins un chapitre, les niveaux peuvent manquer (un devoir de chapitres seuls).
  if (chapitres !== undefined && chapitres !== null) {
    if (!Array.isArray(chapitres) || chapitres.length === 0 || !chapitres.every((c) => chapitreParCle(c) !== null) || new Set(chapitres).size !== chapitres.length) return 'Les chapitres doivent être des chapitres du jeu.';
  }
  const avecChapitres = Array.isArray(chapitres) && chapitres.length > 0;
  if (!Array.isArray(niveaux) || !niveaux.every((n) => numeros.includes(n))) return 'Il faut au moins un niveau connu.';
  if (niveaux.length === 0 && !avecChapitres) return 'Il faut au moins un niveau ou un chapitre.';
  if (competences !== undefined && competences !== null) {
    const admises = competencesDesNiveaux(niveaux);
    if (!Array.isArray(competences) || competences.length === 0 || !competences.every((c) => admises.includes(c))) return 'Les compétences doivent être celles des niveaux choisis.';
  }
  if (!Number.isInteger(nombre) || nombre < 1 || nombre > 100) return 'Le nombre d’exercices va de 1 à 100.';
  if (!dateValide(echeance)) return 'La date doit être AAAA-MM-JJ.';
  return null;
}

/**
 * Un identifiant sert de nom de fichier (data/progression/<identifiant>.json) :
 * lettres minuscules, chiffres, - et _ seulement, 32 caractères au plus.
 * Ainsi « ../comptes » ne peut jamais devenir un chemin.
 */
export const IDENTIFIANT_VALIDE = /^[a-z0-9_-]{1,32}$/;

/** Lit data/comptes.json ; une liste vide s'il n'existe pas encore. */
export function lireComptes(chemin) {
  if (!fs.existsSync(chemin)) return [];
  return JSON.parse(fs.readFileSync(chemin, 'utf8'));
}

/**
 * Écrit dans un fichier temporaire puis renomme. Le renommage est atomique :
 * on ne lit jamais un fichier à moitié écrit, même si le serveur s'arrête
 * au milieu de l'écriture.
 */
export function ecrireAtomique(chemin, contenu) {
  const temporaire = `${chemin}.${process.pid}.tmp`;
  // 600 : ces fichiers portent des mots de passe hachés, le secret du parent et
  // les données des enfants. Le chmod couvre un temporaire resté d'un arrêt brutal.
  fs.writeFileSync(temporaire, contenu, { mode: 0o600 });
  fs.chmodSync(temporaire, 0o600);
  fs.renameSync(temporaire, chemin);
}

/**
 * Construit l'application Express, sans l'écouter : les tests la lancent
 * sur un port libre, le démarrage en bas de ce fichier sur le port voulu.
 * Reçoit : { dossierData, secret, nomAppProvisoire, enProduction, delaiEchecMs,
 *           horloge, dossierJeu, limiteEssais } (horloge : l'heure courante en ms,
 *           injectable par les tests ; limiteEssais : { echecs, fenetreMs, adressesMax },
 *           la limite d'essais à la connexion, que les tests resserrent pour l'essayer
 *           vite ; adressesMax, facultatif, plafonne la mémoire du compteur).
 * Renvoie : l'application.
 */
export function creerApplication({ dossierData, secret, nomAppProvisoire = 'Algèbre', enProduction = false, delaiEchecMs = 500, horloge = Date.now, dossierJeu = null, limiteEssais = { echecs: ECHECS_PAR_ADRESSE, fenetreMs: FENETRE_DES_ECHECS } }) {
  const cheminComptes = path.join(dossierData, 'comptes.json');
  const dossierProgression = path.join(dossierData, 'progression');
  fs.mkdirSync(dossierProgression, { recursive: true, mode: 0o700 });
  const cheminProgression = (identifiant) => path.join(dossierProgression, `${identifiant}.json`);
  /** Répond la progression d'un compte telle qu'elle est sur le disque ; un objet vide s'il n'en a pas encore. */
  const envoyerLaProgression = (res, identifiant) => {
    const chemin = cheminProgression(identifiant);
    if (!fs.existsSync(chemin)) return res.json({});
    res.type('json').send(fs.readFileSync(chemin, 'utf8'));
  };
  const dossierDevoirs = path.join(dossierData, 'devoirs');
  fs.mkdirSync(dossierDevoirs, { recursive: true, mode: 0o700 });
  const cheminDevoirs = (eleve) => path.join(dossierDevoirs, `${eleve}.json`);
  // LE REPÈRE DE CHAQUE PARENT (30/12/2026, visite guidée T4) : où il en est de ses nouveautés.
  // Un fichier par parent, deux champs, écrit par DEUX routes et rien d'autre (outils/repere-du-parent.js).
  const dossierReperes = path.join(dossierData, 'parents');
  fs.mkdirSync(dossierReperes, { recursive: true, mode: 0o700 });
  const cheminRepere = (parent) => path.join(dossierReperes, `${parent}.json`);
  // Le journal du jeu de sciences (chantier 3) : un fichier par enfant, une ligne par fait.
  const dossierJournal = path.join(dossierData, 'journal');
  fs.mkdirSync(dossierJournal, { recursive: true, mode: 0o700 });
  const cheminJournal = (compte) => path.join(dossierJournal, `${compte}.jsonl`);
  const lireJournal = (compte) => (fs.existsSync(cheminJournal(compte)) ? fs.readFileSync(cheminJournal(compte), 'utf8') : '');
  // Les commentaires de relecture (30/12/2026) : un fichier par compte relecteur, une ligne par
  // ligne de conversation. À PART du journal, et jamais dedans : « Tout effacer » masquerait les
  // commentaires, et la page du parent les afficherait dans « Jeu de sciences ».
  const dossierCommentaires = path.join(dossierData, 'commentaires');
  fs.mkdirSync(dossierCommentaires, { recursive: true, mode: 0o700 });
  const cheminCommentaires = (compte) => path.join(dossierCommentaires, `${compte}.jsonl`);
  const lireCommentaires = (compte) => (fs.existsSync(cheminCommentaires(compte)) ? fs.readFileSync(cheminCommentaires(compte), 'utf8') : '');
  const cheminAppareils = path.join(dossierData, 'appareils.json');

  const app = express();
  app.set('trust proxy', 1); // derrière Traefik : adresse source et cookie Secure corrects
  app.disable('x-powered-by'); // inutile d'annoncer à tous que le serveur est Express

  // ── Les en-têtes de sécurité (audit des routes, B2) : sur TOUTES les réponses ──
  // Posés en premier, ils accompagnent aussi les redirections, les 401 et les fichiers du jeu.
  app.use((req, res, next) => {
    res.set({
      // Un fichier n'est lu que pour ce qu'il dit être : un texte ne devient jamais un script.
      'X-Content-Type-Options': 'nosniff',
      // Aucune page ne peut être mise dans un cadre d'un autre site (aucune page d'ici n'en utilise).
      'X-Frame-Options': 'DENY',
      // Les adresses d'ici (« ?apercu=come »…) ne partent pas vers d'autres sites.
      'Referrer-Policy': 'same-origin',
      // Un an durant, le navigateur ne vient plus ici qu'en HTTPS. Sans « includeSubDomains » :
      // les autres sous-domaines d'etabl-ia.fr ne sont pas à nous.
      'Strict-Transport-Security': 'max-age=31536000',
    });
    next();
  });
  // Ce que l'API répond (progression, journal, devoirs, comptes) ne reste pas dans le cache
  // du navigateur : sur un appareil partagé, rien d'un enfant ne doit y traîner (audit, C2).
  app.use(['/api', '/apercu'], (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  // ── L'état du serveur (la synchro pour un serveur intermittent, 20/12/2026) ──
  // Le serveur n'est allumé qu'un jour par semaine environ. Éteint, il ne peut prévenir personne :
  // c'est l'appli installée qui le SONDE (jeu-physique/src/lib/sonde.js). S'il répond, elle lance
  // la synchronisation et compare la version du jeu. Quand il dort, cette route ne répond pas, et
  // c'est tout ce que l'appli a besoin de savoir.
  // PUBLIQUE, et posée AVANT la session : elle ne lit ni n'écrit aucun cookie. Une sonde toutes les
  // quelques minutes ne fait donc pas « glisser » la session d'un enfant (une heure sans activité,
  // demande de Jérôme). Elle ne dit rien d'un enfant : « je suis là », et la version du jeu servi
  // ({ date, commit }, écrite par le build du jeu dans dist/version.json), comme le manifeste.
  app.get('/api/etat', (req, res) => res.json({ enLigne: true, version: lireLaVersionDuJeu(dossierJeu) }));

  // Le corps d'une requête (du JSON) n'est PAS lu ici, avant la garde : un inconnu pourrait
  // faire lire un mégaoctet au serveur à chaque requête (audit, C1). Les deux routes publiques
  // qui en ont besoin lisent au plus 10 Ko ; le reste, après la garde, jusqu'à 1 Mo.
  const lirePetitCorps = express.json({ limit: '10kb' });

  // La session est un cookie signé qui porte { identifiant, role, vu, appareil } :
  // aucun magasin côté serveur, les connexions survivent aux redémarrages. Elle
  // dure UNE HEURE sans activité : une adresse restée dans le navigateur ne
  // rouvre pas le jeu le lendemain sans mot de passe (demande de Jérôme).
  app.use(cookieSession({
    name: 'session',
    secret,
    httpOnly: true,
    secure: enProduction,
    sameSite: 'strict',
    maxAge: DUREE_SESSION,
  }));
  // Prolonger la session à chaque visite (elle « glisse ») : cookie-session
  // ne renvoie le cookie que si la session change, d'où cette minute courante
  // qui change… une fois par minute. Le cookie repart alors pour une heure.
  const marquerVu = (req) => { req.session.vu = Math.floor(horloge() / MINUTE); };

  /** Un parent a-t-il activé son code d'application ? */
  const totpConfigure = (compte) => compte.role === 'parent' && typeof compte.totp?.secret === 'string';
  /** Un compte qui n'entre que par un appareil de confiance : un élève, ou un parent qui a activé son TOTP. */
  const exigeUnAppareil = (compte) => compte.role === 'eleve' || totpConfigure(compte);

  // ── La session vérifiée (audit des routes, A1 à A3 ; 08/12/2026) ──────────
  // Le cookie est signé : le serveur sait qu'il l'a émis, mais avant cette tranche il
  // ne regardait rien d'autre. Un cookie copié valait alors pour toujours, et ni retirer
  // un appareil ni supprimer un compte ne coupait rien. Désormais, À CHAQUE REQUÊTE qui
  // présente une session, trois vérifications ; si l'une échoue, la session est vidée et
  // la requête continue comme celle d'un inconnu (la garde, plus bas, fera le reste).
  /**
   * La session de cette requête vaut-elle encore ?
   * Reçoit : la requête, dont la session porte un identifiant. Renvoie : un booléen.
   */
  const sessionValable = (req) => {
    const { identifiant, role, vu, appareil } = req.session;
    // 1. L'âge : la dernière minute d'activité date de moins d'une heure. Plus une minute
    //    de marge : « vu » est arrondie à la minute, et le navigateur compte son heure
    //    depuis le dernier cookie reçu ; sans cette marge, le serveur couperait avant lui.
    if (!Number.isInteger(vu) || horloge() - vu * MINUTE > DUREE_SESSION + MINUTE) return false;
    // 2. Le compte : il existe toujours, avec le même rôle. Relu à chaque fois, comme à la
    //    connexion : outils/compte.js le change sans redémarrer le serveur.
    const compte = lireComptes(cheminComptes).find((c) => c.identifiant === identifiant);
    if (!compte || compte.role !== role) return false;
    // 3. L'appareil : s'il en faut un, la session dit lequel (posé par ouvrirSession), et
    //    il est toujours connu pour ce compte. La page du parent peut l'avoir retiré.
    if (!exigeUnAppareil(compte)) return true;
    return typeof appareil === 'string' && lireAppareils(cheminAppareils).appareils.some((a) => a.id === appareil && a.compte === compte.identifiant);
  };
  /**
   * Vide la session, champ par champ. Pas « req.session = null » : la requête continue, et
   * la connexion doit pouvoir y écrire une session neuve. Le navigateur reçoit en retour
   * un cookie vide, et cesse de présenter l'ancien.
   */
  const viderLaSession = (req) => {
    for (const cle of Object.keys(req.session)) delete req.session[cle];
  };
  // La vérification passe AVANT la minute d'activité : marquer d'abord, c'était rajeunir
  // n'importe quel vieux cookie (c'est ainsi qu'un cookie d'un mois valait encore).
  // Un fichier des comptes illisible (abîmé à la main : les écritures du serveur et de
  // compte.js sont atomiques) ne fait pas tomber toutes les pages en erreur 500, pas même
  // la connexion ou la déconnexion : la session ne vaut pas, elle est vidée, comme quand
  // le fichier des appareils est illisible (lireAppareils le lit alors comme vide). Le
  // journal le signale, une fois par minute au plus.
  let dernierSignalement = -Infinity;
  app.use((req, res, next) => {
    if (req.session.identifiant) {
      let valable = false;
      try {
        valable = sessionValable(req);
      } catch (erreur) {
        if (horloge() - dernierSignalement > MINUTE) {
          dernierSignalement = horloge();
          console.error(`Session refusée : ${cheminComptes} est illisible (${erreur.message}).`);
        }
      }
      if (valable) marquerVu(req);
      else viderLaSession(req);
    }
    next();
  });

  // ── La limite d'essais à la connexion (audit, B1) ─────────────────────────
  // En mémoire : pour chaque adresse IP, ses échecs récents, du plus ancien au plus récent,
  // chacun avec son instant et l'identifiant visé. L'identifiant sert à une seule chose :
  // une connexion réussie efface les échecs de SON compte, et seulement ceux-là (relecture,
  // I1 : effacer tous ceux de l'adresse laissait un enfant qui a un compte essayer sans fin
  // les mots de passe des autres, en se connectant au sien entre deux salves). Un redémarrage
  // efface tout, et c'est assumé : le second facteur reste.
  const echecsParAdresse = new Map();
  const adressesMax = limiteEssais.adressesMax ?? ADRESSES_SUIVIES_MAX;
  /** Les échecs de cette adresse encore dans la fenêtre ; une adresse sans échec récent sort de la carte. */
  const echecsRecents = (adresse) => {
    const depuis = horloge() - limiteEssais.fenetreMs;
    const recents = (echecsParAdresse.get(adresse) ?? []).filter((e) => e.instant > depuis);
    if (recents.length > 0) echecsParAdresse.set(adresse, recents);
    else echecsParAdresse.delete(adresse);
    return recents;
  };
  /** Note un échec pour l'adresse de la requête, avec l'identifiant visé. */
  const noterUnEchec = (req, identifiant) => {
    const recents = [...echecsRecents(req.ip), { instant: horloge(), identifiant: String(identifiant ?? '') }];
    // Retirer puis remettre : l'adresse passe en dernière place, la carte reste rangée de
    // la moins récemment active à la plus récente (voir le plafond, ci-dessous).
    echecsParAdresse.delete(req.ip);
    echecsParAdresse.set(req.ip, recents);
    // Une seule ligne de journal par blocage, au moment où il commence : les refus qui
    // suivent ne coûtent rien au serveur, ils ne doivent pas non plus remplir son journal.
    if (recents.length === limiteEssais.echecs) {
      console.warn(`Adresse ${req.ip} bloquée : trop d'essais (${recents.length} échecs en ${Math.round(limiteEssais.fenetreMs / MINUTE)} min).`);
    }
    // Le plafond de la mémoire : au-delà de dix mille adresses, on retire d'abord celles dont
    // les échecs sont périmés, puis, s'il en reste trop, les moins récemment actives.
    if (echecsParAdresse.size > adressesMax) {
      for (const adresse of [...echecsParAdresse.keys()]) echecsRecents(adresse);
      for (const adresse of echecsParAdresse.keys()) {
        if (echecsParAdresse.size <= adressesMax) break;
        echecsParAdresse.delete(adresse);
      }
    }
  };
  /** Une connexion réussie : les échecs de CE compte, depuis cette adresse, sont effacés. */
  const oublierLesEchecsDe = (req, identifiant) => {
    const restants = echecsRecents(req.ip).filter((e) => e.identifiant !== identifiant);
    if (restants.length > 0) echecsParAdresse.set(req.ip, restants);
    else echecsParAdresse.delete(req.ip);
  };
  /**
   * Si l'adresse de la requête a épuisé ses essais : répond 429 et renvoie true. Sinon :
   * ne répond rien et renvoie false. Appelée en TÊTE des deux routes de connexion, avant
   * bcrypt : une rafale d'essais ne coûte plus de calcul au serveur. (Des requêtes lancées
   * toutes en même temps passent la vérification avant que la première ait échoué : la
   * limite peut déborder d'un ou deux essais. Relecture, consigné.)
   */
  const tropDEssais = (req, res) => {
    const recents = echecsRecents(req.ip);
    if (recents.length < limiteEssais.echecs) return false;
    // L'adresse retrouve un essai quand assez d'échecs sont sortis de la fenêtre glissante :
    // ce sera à l'expiration de celui-ci (le plus ancien, s'il y en a juste assez).
    const libere = recents[recents.length - limiteEssais.echecs].instant + limiteEssais.fenetreMs;
    res.set('Retry-After', String(Math.max(1, Math.ceil((libere - horloge()) / 1000))));
    res.status(429).json({ erreur: 'Trop d’essais depuis cette connexion : attends un quart d’heure.' });
    return true;
  };

  // ── Public ────────────────────────────────────────────────────────────────
  app.get('/connexion', (req, res) => res.sendFile(path.join(CLIENT, 'connexion.html')));
  app.get('/style.css', (req, res) => res.sendFile(path.join(CLIENT, 'style.css')));
  // L'installation du jeu (route A, tranche H2, 20/12/2026 ; conception, § 5.5) : le navigateur
  // va chercher le manifeste SANS cookie, puis les icônes qu'il nomme. Derrière la garde, il
  // tomberait sur la page de connexion, et l'installation échouerait. Ces seuls fichiers sont donc
  // servis ici, avant la garde : un nom et des images, les mêmes pour tous, rien d'un enfant
  // (conception, § 7). Le reste du jeu (sa page, ses modules, sw.js) reste derrière la garde.
  if (dossierJeu) {
    app.get('/jeu-physique/manifest.webmanifest', (req, res, next) => res.sendFile(path.join(dossierJeu, 'manifest.webmanifest'), (erreur) => { if (erreur && !res.headersSent) next(); }));
    app.use('/jeu-physique/icones', express.static(path.join(dossierJeu, 'icones'), { index: false, redirect: false }));
  }

  /**
   * Ouvre la session d'un compte : c'est la seule porte.
   * Reçoit : la requête, le compte, et l'id de l'appareil de confiance par lequel il entre
   * (null pour un parent sans TOTP, qui n'en a pas). La garde vérifiera à chaque requête
   * que cet appareil est toujours connu.
   */
  const ouvrirSession = (req, compte, idAppareil = null) => {
    delete req.session.enAttente;
    req.session.identifiant = compte.identifiant;
    req.session.role = compte.role;
    if (idAppareil) req.session.appareil = idAppareil;
    else delete req.session.appareil;
    marquerVu(req); // la minute de connexion, pour que la session glisse dès maintenant
    // Une connexion réussie efface les échecs de SON compte : un enfant qui s'est trompé
    // quelques fois, puis a réussi, ne bloque pas son frère derrière la même box.
    oublierLesEchecsDe(req, compte.identifiant);
  };
  /** Pose (ou repose) le cookie d'appareil du compte : signé, quatre cents jours, aux mêmes drapeaux que la session. */
  const poserCookieAppareil = (res, identifiant, id) => {
    res.cookie(nomCookieAppareil(identifiant), signerAppareil(id, secret), { httpOnly: true, secure: enProduction, sameSite: 'strict', maxAge: DUREE_COOKIE_APPAREIL, path: '/' });
  };
  /** L'id d'appareil que ce navigateur présente pour un compte, s'il est signé juste. */
  const idAppareilPour = (req, identifiant) => lireCookieAppareil(cookieDe(req, nomCookieAppareil(identifiant)), secret);
  /**
   * Un échec compte pour la limite d'essais de son adresse, attend un peu, et se note dans
   * le journal du conteneur (« docker compose logs »). Rien ne lit ce journal aujourd'hui :
   * fail2ban ne surveille que SSH sur ce serveur ; c'est la limite d'essais qui arrête.
   */
  const echec = async (req, res, message, quoi, qui, complement = {}) => {
    noterUnEchec(req, qui);
    console.warn(`${quoi} pour « ${pourJournal(qui)} » depuis ${req.ip}`);
    await new Promise((r) => setTimeout(r, delaiEchecMs));
    res.status(401).json({ erreur: message, ...complement });
  };

  app.post('/api/connexion', lirePetitCorps, async (req, res) => {
    if (tropDEssais(req, res)) return; // avant bcrypt : une rafale ne coûte rien
    const { identifiant, motDePasse } = req.body ?? {};
    // On ne relit les comptes que si l'identifiant a une forme acceptable, et
    // on les relit à chaque fois : le script outils/compte.js agit sans redémarrage.
    const compte = typeof identifiant === 'string' && IDENTIFIANT_VALIDE.test(identifiant)
      ? lireComptes(cheminComptes).find((c) => c.identifiant === identifiant)
      : null;
    if (!(compte && typeof motDePasse === 'string' && await bcrypt.compare(motDePasse, compte.hachage))) {
      return echec(req, res, 'Identifiant ou mot de passe incorrect.', 'Connexion refusée', identifiant);
    }
    // Le mot de passe est juste. SEULEMENT MAINTENANT on regarde le cookie
    // d'appareil de ce compte : il ne dit rien à qui n'a pas le mot de passe.
    const maintenant = horloge();
    const fichier = lireAppareils(cheminAppareils);
    const idAppareil = idAppareilPour(req, compte.identifiant);
    const appareil = idAppareil ? fichier.appareils.find((a) => a.id === idAppareil && a.compte === compte.identifiant) : null;
    if (appareil) {
      // Appareil connu pour CE compte : on entre, et le cookie repart pour quatre cents jours.
      appareil.dernierUsage = new Date(maintenant).toISOString();
      ecrireAppareils(cheminAppareils, fichier, maintenant);
      poserCookieAppareil(res, compte.identifiant, appareil.id);
      ouvrirSession(req, compte, appareil.id);
      return res.json({ identifiant: compte.identifiant, role: compte.role });
    }
    if (compte.role === 'parent' && !totpConfigure(compte)) {
      // Un parent qui n'a pas encore activé son code d'application entre comme
      // avant la tranche sécurité : la mise à jour n'enferme personne dehors.
      // Sa page lui dira de l'activer (avertissement dans /api/compte).
      ouvrirSession(req, compte);
      return res.json({ identifiant: compte.identifiant, role: compte.role });
    }
    // Appareil inconnu : pas de session, une pré-session de dix minutes dans le
    // cookie signé (la garde ne regarde que `identifiant` : rien ne s'ouvre),
    // et on dit au client quel second facteur demander.
    req.session.enAttente = { identifiant: compte.identifiant, role: compte.role, essais: 0, expire: maintenant + DUREE_PRE_SESSION };
    res.json({ secondFacteur: compte.role === 'parent' ? 'totp' : 'code' });
  });

  /**
   * La seconde étape : le code d'autorisation (élève) ou le TOTP / un code de
   * secours (parent). Réussi : l'appareil est créé et devient de confiance,
   * la session s'ouvre. Cinq échecs : on recommence depuis le mot de passe.
   */
  app.post('/api/connexion/second-facteur', lirePetitCorps, async (req, res) => {
    if (tropDEssais(req, res)) return; // la limite vaut pour les codes aussi
    const maintenant = horloge();
    const attente = req.session.enAttente;
    if (!attente) {
      // Pas de pré-session (un onglet de connexion oublié, ou une session déjà
      // ouverte dans ce navigateur) : on refuse sans toucher à la session.
      return res.status(401).json({ erreur: 'Recommence depuis le mot de passe.', recommencer: true });
    }
    if (attente.expire < maintenant) {
      delete req.session.enAttente;
      return res.status(401).json({ erreur: 'Trop tard : recommence depuis le mot de passe.', recommencer: true });
    }
    // Le code tel que l'humain l'a tapé : « 123 456 » (comme il s'affiche chez le parent) vaut « 123456 ».
    const code = typeof req.body?.code === 'string' ? req.body.code.replace(/\s+/g, '') : '';
    const comptes = lireComptes(cheminComptes);
    const compte = comptes.find((c) => c.identifiant === attente.identifiant);
    let ok = false;
    let bloque = false;
    if (compte && attente.role === 'parent' && totpConfigure(compte)) {
      // Cinq TOTP faux : le compte attend dix minutes. Le compteur est dans le
      // FICHIER des comptes, pas dans le cookie : rejouer la pré-session ou
      // envoyer des requêtes en parallèle ne le remet pas à zéro.
      if (compte.totp.bloqueJusqua && Date.parse(compte.totp.bloqueJusqua) > maintenant) {
        bloque = true;
      } else {
        // Le TOTP de l'instant (± trente secondes), jamais deux fois le même pas…
        const v = verifierTotp(compte.totp.secret, code, { maintenant, dernierPas: compte.totp.dernierPas ?? 0 });
        if (v.ok) {
          compte.totp.dernierPas = v.pas; // écrit AVANT de répondre : le rejeu est refusé même si tout redémarre
          ok = true;
        } else if (!/^\d{6}$/.test(code)) {
          // … ou un code de secours (jamais six chiffres), consommé. bcrypt en
          // asynchrone : huit comparaisons ne doivent pas geler le serveur.
          for (let i = 0; i < (compte.codesSecours ?? []).length && !ok; i++) {
            if (await bcrypt.compare(code, compte.codesSecours[i])) {
              compte.codesSecours.splice(i, 1);
              ok = true;
            }
          }
        }
        if (ok) {
          compte.totp.echecs = 0;
        } else {
          compte.totp.echecs = (compte.totp.echecs ?? 0) + 1;
          if (compte.totp.echecs >= ESSAIS_MAX) {
            compte.totp.bloqueJusqua = new Date(maintenant + BLOCAGE_TOTP).toISOString();
            compte.totp.echecs = 0;
          }
        }
        ecrireAtomique(cheminComptes, JSON.stringify(comptes, null, 2));
      }
    } else if (compte) {
      // Le code d'autorisation vivant de cet élève, haché dans le fichier.
      const fichier = lireAppareils(cheminAppareils);
      const entree = fichier.codes.find((c) => c.compte === compte.identifiant && Date.parse(c.expireLe) > maintenant);
      if (entree) {
        if (codesEgaux(hacherCode(code, secret), entree.hachage)) {
          ok = true;
          fichier.codes = fichier.codes.filter((c) => c !== entree); // une seule utilisation
        } else {
          entree.essais = (entree.essais ?? 0) + 1;
          if (entree.essais >= ESSAIS_MAX) fichier.codes = fichier.codes.filter((c) => c !== entree); // au cinquième, le code meurt
        }
        ecrireAppareils(cheminAppareils, fichier, maintenant); // le compteur d'essais survit à un redémarrage
      }
    }
    if (bloque) {
      req.session = null;
      return echec(req, res, 'Trop d’essais : ce compte attend dix minutes.', 'Second facteur bloqué', attente.identifiant, { recommencer: true });
    }
    if (!ok) {
      // Le compteur de la pré-session (dans le cookie signé) guide l'humain ;
      // ce sont les compteurs dans les fichiers qui arrêtent un attaquant.
      attente.essais += 1;
      if (attente.essais >= ESSAIS_MAX) {
        req.session = null;
        return echec(req, res, 'Trop d’essais : recommence depuis le mot de passe.', 'Second facteur refusé', attente.identifiant, { recommencer: true });
      }
      return echec(req, res, 'Code incorrect.', 'Second facteur refusé', attente.identifiant, { essaisRestants: ESSAIS_MAX - attente.essais });
    }
    // Réussi : l'appareil devient de confiance pour ce compte.
    const fichier = lireAppareils(cheminAppareils);
    const id = genererIdAppareil();
    const date = new Date(maintenant).toISOString();
    fichier.appareils.push({ id, compte: compte.identifiant, nom: nomAppareil(req.get('user-agent')), creeLe: date, dernierUsage: date });
    ecrireAppareils(cheminAppareils, fichier, maintenant);
    poserCookieAppareil(res, compte.identifiant, id);
    ouvrirSession(req, compte, id);
    res.json({ identifiant: compte.identifiant, role: compte.role });
  });

  app.post('/api/deconnexion', (req, res) => {
    req.session = null;
    res.json({ ok: true });
  });

  // ── La garde ──────────────────────────────────────────────────────────────
  // Une session vidée plus haut (trop vieille, compte ou appareil disparu) n'a plus
  // d'identifiant : elle s'arrête ici, comme une absence de session.
  app.use((req, res, next) => {
    if (req.session.identifiant) return next();
    if (req.path.startsWith('/api/')) return res.status(401).json({ erreur: 'Non connecté.' });
    res.redirect('/connexion');
  });

  // ── Derrière la garde ─────────────────────────────────────────────────────

  // Le corps des requêtes, lu seulement maintenant (audit, C1) : la progression et le journal
  // peuvent peser lourd, un mégaoctet au plus.
  app.use(express.json({ limit: '1mb' }));

  /**
   * La question d'une adresse, telle qu'elle a été tapée : « ?geste=DIST&retour=… », ou ''.
   * Sert aux redirections des adresses anciennes, qui doivent la garder intacte.
   */
  const laQuestion = (req) => {
    const i = req.originalUrl.indexOf('?');
    return i === -1 ? '' : req.originalUrl.slice(i);
  };

  // ── L'accueil (14/12/2026) ────────────────────────────────────────────────
  // L'adresse du site, « / », est le point d'entrée. Sans session, la garde mène à
  // la connexion. Un ÉLÈVE arrive sur l'Archipel-science : le jeu, qui s'ouvre sur ses
  // trois portes (Explorer, S'entraîner, Réviser), avec « /exercices » pour adresse de
  // retour. Un parent arrive sur sa page. La page des exercices (l'atelier de calcul,
  // les devoirs, le suivi) garde une adresse à elle, « /exercices » : c'est là que le
  // jeu renvoie (« ← Exercices »), que les gestes de l'île des parenthèses s'ouvrent
  // (« /exercices?geste=DIST&retour=… », lu par js/porte.js) et que le parent regarde
  // l'écran d'un enfant (« /exercices?apercu=come »).
  // Une page, UNE adresse (audit, C3, 08/12/2026) : « / » suivi d'une question (une adresse
  // ancienne gardée par un navigateur, « /?geste=… ») et « /index.html » renvoient sur
  // « /exercices », question comprise ; les anciens favoris marchent encore.
  //
  // LE RETRAIT DE L'ANCIENNE APPLI (23/12/2026, PROCHAINE-TRANCHE.md § 6). La page des exercices n'existe
  // plus : le jeu est l'appli, et son adresse de retour est « / ». « /exercices » reste une adresse vivante
  // (des favoris, des icônes installées y mènent) : comme « / » et « /index.html », elle mène l'élève au
  // jeu, le parent à sa page. Une question d'avant est comprise : « ?geste=DIST » ouvre dans le jeu la série
  // de l'étape de cette compétence ; « ?apercu=come », pour un parent, l'aperçu de l'enfant.
  const ACCUEIL_DU_JEU = '/jeu-physique/?retour=/';
  const versLaBonnePage = (req, res) => {
    if (req.session.role === 'parent') {
      const apercu = req.query.apercu;
      return res.redirect(typeof apercu === 'string' && IDENTIFIANT_VALIDE.test(apercu) ? `/apercu/${apercu}/` : '/parent');
    }
    const geste = req.query.geste;
    res.redirect(typeof geste === 'string' && /^[A-Z][A-Z0-9_]{0,39}$/.test(geste) ? `${ACCUEIL_DU_JEU}&geste=${geste}` : ACCUEIL_DU_JEU);
  };
  app.get('/', versLaBonnePage);
  app.get('/index.html', versLaBonnePage);
  app.get('/exercices', versLaBonnePage);

  // ── La page parent et ses routes (rôle parent) ────────────────────────────
  const estParent = (req) => req.session.role === 'parent';
  // La page : un élève qui tape l'adresse retourne au jeu. Le fichier n'étant
  // pas dans client/, aucun autre chemin ne peut l'atteindre. « /parent.html »,
  // l'adresse d'avant, renvoie sur « /parent » (audit, C3).
  app.get('/parent', (req, res) => (estParent(req) ? res.sendFile(path.join(PRIVE, 'parent.html')) : res.redirect('/')));
  app.get('/parent.html', (req, res) => res.redirect(`/parent${laQuestion(req)}`));
  app.use('/api/parent', (req, res, next) => (estParent(req) ? next() : res.status(403).json({ erreur: 'Réservé au parent.' })));
  // L'élève visé : identifiant de forme sûre, compte existant, de rôle élève, ET de la famille de
  // celui qui demande (27/12/2026 : un parent ne voit que ses enfants ; le super admin, tous ;
  // outils/familles.js). Vaut pour toute route qui porte :eleve, donc jamais pour /api/devoirs :
  // c'est le seul point de passage des dix-sept routes qui nomment un élève.
  // L'enfant d'une autre famille répond « inconnu », pas « interdit » : le parent d'à côté
  // n'apprend même pas qu'il existe.
  app.param('eleve', (req, res, next, eleve) => {
    const comptes = lireComptes(cheminComptes);
    const compte = IDENTIFIANT_VALIDE.test(eleve) ? comptes.find((c) => c.identifiant === eleve && c.role === 'eleve') : null;
    if (!compte || !peutVoir(comptes, req.session.identifiant, eleve)) return res.status(404).json({ erreur: 'Élève inconnu.' });
    next();
  });

  // « Voir l'écran de Côme » (14/12/2026) : le parent ouvre l'Archipel-science comme
  // l'enfant, avec « /apercu/come/ » pour adresse de retour. Le jeu lit son hôte À CÔTÉ
  // de cette adresse (api/progression, api/compte, api/journal : voir
  // jeu-physique/src/lib/hote.js et depot.js) : ici, c'est la progression de l'enfant
  // qu'il reçoit (ses étapes dorées), et un parent, qui ne dépose jamais de journal. Le
  // bouton « ← Exercices » du jeu mène à « /apercu/come/ », qui renvoie sur l'aperçu de
  // la page des exercices. Rien n'est en session : l'adresse dit tout, et un élève qui
  // la tape retourne à l'accueil.
  app.use('/apercu', (req, res, next) => (estParent(req) ? next() : res.redirect('/')));
  // Depuis le retrait de l'ancienne appli (23/12/2026), l'aperçu ouvre le jeu, « /apercu/come/ » pour adresse de
  // retour : le jeu y lit la progression de l'enfant, n'y écrit rien (le parent n'enregistre ni réponse ni
  // journal), et son lien « ← Ma page » ramène le parent à sa page.
  app.get('/apercu/:eleve/', (req, res) => res.redirect(`/jeu-physique/?retour=/apercu/${req.params.eleve}/`));
  app.get('/apercu/:eleve/api/progression', (req, res) => envoyerLaProgression(res, req.params.eleve));
  // La classe de l'enfant aussi (25/12/2026) : le jeu choisit la séance d'après elle. Sans elle, le parent
  // voyait la séance d'un élève sans classe (dix exercices de vecteurs) au lieu de celle de son enfant de 4e.
  app.get('/apercu/:eleve/api/compte', (req, res) => {
    const classe = lireComptes(cheminComptes).find((c) => c.identifiant === req.params.eleve)?.classe;
    res.json({ identifiant: req.session.identifiant, role: 'parent', nomAppProvisoire, apercu: req.params.eleve, ...(classe ? { classe } : {}) });
  });
  app.post('/apercu/:eleve/api/journal', (req, res) => res.status(403).json({ erreur: 'Seul un élève dépose son journal.' }));

  /*
    LE REPÈRE DU PARENT (30/12/2026, visite guidée T4) : deux routes, et deux seulement.

    GET lit, et POSE LE REPÈRE S'IL N'EN A PAS — à la version servie (décision 13 de la
    conception). Oui, une lecture écrit, une fois : sans cela la première planche annoncerait
    toutes les îles et 835 notions, et surtout le défaut serait à nouveau « la version du jour » à
    chaque ouverture, si bien qu'aucune mise en ligne ne serait jamais comptée. Ce qui est écrit
    ne contient aucune donnée d'enfant : une version et une liste vide.

    POST /vu est LE SEUL geste qui avance la version. C'est la règle du 25/12/2026, « le serveur
    est maître des réglages du parent », née d'un vrai dégât : une copie plus ancienne de la page
    effaçait la lecture à voix haute et le chapitre du moment. Un repère que le dépôt d'une
    progression ferait avancer ferait disparaître l'avis SANS QUE PERSONNE N'AIT RIEN VU.

    La garde est celle, partagée, de /api/parent : un élève reçoit 403 avant d'arriver ici.
  */
  const lireLeRepere = (parent) => {
    const chemin = cheminRepere(parent);
    const version = lireLaVersionDuJeu(dossierJeu)?.commit ?? null;
    if (!fs.existsSync(chemin)) {
      const neuf = repereParDefaut(version);
      ecrireAtomique(chemin, JSON.stringify(neuf));
      return neuf;
    }
    return repereLisible(fs.readFileSync(chemin, 'utf8'), version);
  };

  app.get('/api/parent/nouveautes', (req, res) => {
    const repere = lireLeRepere(req.session.identifiant);
    // Les nouveautés que le repère n'a pas marquées vues, la plus récente d'abord, quatre au plus.
    const visite = visiteDesNouveautes(NOUVEAUTES, repere.nouveautesVues);
    // LA PLANCHE : ce qui est apparu dans le jeu depuis le repère. L'index est relu à chaque
    // appel — c'est une page ouverte une fois par jour, et un index relu est un index à jour
    // après une mise en ligne, sans redémarrer le serveur.
    const index = lireLIndexDApparition(dossierJeu);
    /*
      L'AVIS SE TAIT SUR UNE COPIE EN ÉCART (plan T6, « mieux muet que menteur »).
      verifierLaCopie compare la copie hors ligne du jeu aux fichiers de l'appli. En écart, le jeu
      servi N'EST PAS celui qu'on vient d'assembler : il n'a pas été recompilé avec cette version.
      Le repère, lui, parle de la version servie. Compter « depuis le repère » annoncerait alors
      des nouveautés que personne ne peut voir, ou en cacherait qui sont là. Une planche fausse
      est pire qu'une planche absente : elle se croit.
      LES NOUVEAUTÉS, ELLES, RESTENT : elles ne se comptent pas, elles se nomment, et leurs clés
      ne dépendent d'aucune version. Taire tout serait taire plus que nécessaire.
    */
    const copie = dossierJeu ? verifierLaCopie({ dossierJeu, client: CLIENT, commun: COMMUN }) : { etat: 'sans-copie' };
    const planche = copie.etat === 'ecart'
      ? { ...laPlanche(null, repere), raisonDuSilence: 'copie-en-ecart' }
      : laPlanche(index, repere);
    res.json({
      vuJusquAuCommit: repere.vuJusquAuCommit,
      versionServie: lireLaVersionDuJeu(dossierJeu)?.commit ?? null,
      nouveautes: visite.arrets,
      restent: visite.restent,
      // Les noms des îles et les porteurs voyagent AVEC la planche : la page lie chaque chose à
      // l'île qui la porte, et n'a pas à connaître le catalogue du jeu pour cela.
      planche: { ...planche, nomsDesIles: index?.nomsDesIles ?? {}, porteurs: index?.porteurs ?? {} },
    });
  });

  app.post('/api/parent/nouveautes/vu', lirePetitCorps, (req, res) => {
    // Les clés viennent du navigateur : marquerVues n'avale que des chaînes, et ignore le reste
    // plutôt que de refuser — une nouveauté qu'on ne sait pas nommer n'a pas à faire échouer les
    // autres. Rien d'étranger n'entre donc dans le fichier.
    const repere = lireLeRepere(req.session.identifiant);
    const version = lireLaVersionDuJeu(dossierJeu)?.commit ?? null;
    const apres = avancerLaVersion(marquerVues(repere, req.body?.cles), version);
    ecrireAtomique(cheminRepere(req.session.identifiant), JSON.stringify(apres));
    res.json(apres);
  });

  app.get('/api/parent/eleves', (req, res) => {
    // Les enfants de sa famille seulement (le super admin : tous les élèves du serveur).
    // La classe aussi : l'aperçu montre au parent l'écran de l'enfant, onglets compris.
    const visibles = comptesVisiblesPar(lireComptes(cheminComptes), req.session.identifiant);
    res.json(visibles.filter((c) => c.role === 'eleve').map((c) => ({ identifiant: c.identifiant, ...(c.classe ? { classe: c.classe } : {}) })));
  });

  // Les identifiants des comptes que celui qui demande a le droit de voir : lui-même et sa
  // famille, ou tout le serveur s'il est super admin. Un Set : on y cherche un compte par appareil.
  const comptesDeSaFamille = (req) => new Set(comptesVisiblesPar(lireComptes(cheminComptes), req.session.identifiant).map((c) => c.identifiant));

  // ── Les appareils de confiance (tranche sécurité) ──
  // Les appareils des comptes de sa famille, pour la page parent (le super admin : tous) ; jamais
  // un code (le serveur n'en a que le hachage). Le nom d'un appareil dit souvent le prénom de son
  // propriétaire : la liste entière apprenait au parent d'à côté qui d'autre joue ici.
  // `courant` : l'appareil d'où le parent regarde, pour qu'il sache lequel ne pas retirer par mégarde.
  app.get('/api/parent/appareils', (req, res) => {
    const fichier = lireAppareils(cheminAppareils);
    const siens = comptesDeSaFamille(req);
    const courant = idAppareilPour(req, req.session.identifiant); // le cookie du parent, pas celui d'un enfant sur le même navigateur
    res.json({ appareils: fichier.appareils.filter((a) => siens.has(a.compte)).map((a) => ({ ...a, courant: a.id === courant && a.compte === req.session.identifiant })) });
  });
  app.delete('/api/parent/appareils/:id', (req, res) => {
    const fichier = lireAppareils(cheminAppareils);
    const siens = comptesDeSaFamille(req);
    // L'appareil d'une autre famille est « inconnu » : les identifiants d'appareils sont lisibles
    // dans la liste ci-dessus, un parent pouvait couper l'appareil de l'enfant d'à côté.
    if (!fichier.appareils.some((a) => a.id === req.params.id && siens.has(a.compte))) return res.status(404).json({ erreur: 'Appareil inconnu.' });
    const reste = fichier.appareils.filter((a) => a.id !== req.params.id);
    ecrireAppareils(cheminAppareils, { ...fichier, appareils: reste }, horloge());
    res.json({ ok: true });
  });
  // Un code d'autorisation pour un élève : rendu UNE fois, en clair, ici ; le
  // fichier n'en garde que le hachage. Un nouveau code remplace le précédent.
  app.post('/api/parent/codes/:eleve', (req, res) => {
    const maintenant = horloge();
    const fichier = lireAppareils(cheminAppareils);
    const code = genererCodeAutorisation();
    const expireLe = new Date(maintenant + DUREE_CODE).toISOString();
    fichier.codes = fichier.codes.filter((c) => c.compte !== req.params.eleve);
    fichier.codes.push({ compte: req.params.eleve, hachage: hacherCode(code, secret), expireLe, essais: 0 });
    ecrireAppareils(cheminAppareils, fichier, maintenant);
    res.json({ code, expireLe });
  });

  app.get('/api/parent/progression/:eleve', (req, res) => envoyerLaProgression(res, req.params.eleve));

  // Le journal du jeu de sciences d'un enfant, en entier : la page du parent en tire
  // les étapes traversées, les cartes gagnées et la date du dernier dépôt.
  app.get('/api/parent/journal/:eleve', (req, res) => res.json(pourLeParent(lireJournal(req.params.eleve))));

  // Les fils ouverts de la relecture, pour la section de la page du parent (30/12/2026).
  // Deux gardes, puisque cette page est atteinte par plusieurs parents depuis le 27/12 :
  //   – le parent doit lui-même porter le droit, sinon 404 (Rodolphe n'apprend rien) ;
  //   – on ne rend que les comptes qu'il a le droit de voir ET qui portent le droit.
  // (La garde partagée de /api/parent, antérieure, répond déjà 403 à qui n'est pas parent.)
  app.get('/api/parent/commentaires', (req, res) => {
    const comptes = lireComptes(cheminComptes);
    const qui = comptes.find((c) => c.identifiant === req.session.identifiant);
    if (!estRelecteur(qui)) return res.status(404).json({ erreur: 'Inconnu.' });
    const relecteurs = comptesVisiblesPar(comptes, req.session.identifiant).filter(estRelecteur);
    res.json({
      comptes: relecteurs.map(({ identifiant }) => {
        const { fils, plein } = tousLesFils(lireCommentaires(identifiant));
        return { compte: identifiant, fils, plein };
      }),
    });
  });

  // Recomptés avant d'être lus (23/12/2026) : le parent voit le meilleur compte et la date de fin.
  app.get('/api/parent/devoirs/:eleve', (req, res) => res.json(tenirLesDevoirs(req.params.eleve).devoirs));

  app.post('/api/parent/devoirs/:eleve', (req, res) => {
    const erreur = erreurDevoir(req.body);
    if (erreur) return res.status(400).json({ erreur });
    const { niveaux, competences = null, nombre, echeance, chapitres = null } = req.body;
    const devoir = { id: randomUUID(), niveaux: [...niveaux].sort((a, b) => a - b), competences, nombre, creeLe: new Date().toISOString(), echeance, clos: false };
    // Les chapitres du jeu (23/12/2026), seulement s'il y en a : un devoir d'avant s'écrit comme avant.
    if (Array.isArray(chapitres) && chapitres.length > 0) devoir.chapitres = [...chapitres];
    const chemin = cheminDevoirs(req.params.eleve);
    ecrireAtomique(chemin, JSON.stringify([...lireDevoirs(chemin), devoir], null, 2));
    res.status(201).json(devoir);
  });

  app.put('/api/parent/devoirs/:eleve/:id', (req, res) => {
    const chemin = cheminDevoirs(req.params.eleve);
    const liste = lireDevoirs(chemin);
    const devoir = liste.find((d) => d.id === req.params.id);
    if (!devoir) return res.status(404).json({ erreur: 'Devoir inconnu.' });
    // Seuls le nombre, l'échéance et la clôture se modifient ; le périmètre est
    // figé, sinon l'avancement déjà affiché changerait de sens.
    const { nombre, echeance, clos } = req.body ?? {};
    if (nombre !== undefined) {
      if (!Number.isInteger(nombre) || nombre < 1 || nombre > 100) return res.status(400).json({ erreur: 'Le nombre d’exercices va de 1 à 100.' });
      devoir.nombre = nombre;
    }
    if (echeance !== undefined) {
      // La même vérification qu'à la création (audit, C5) : « 2026-13-45 » est refusée.
      if (!dateValide(echeance)) return res.status(400).json({ erreur: 'La date doit être AAAA-MM-JJ.' });
      devoir.echeance = echeance;
    }
    if (clos !== undefined) devoir.clos = clos === true;
    ecrireAtomique(chemin, JSON.stringify(liste, null, 2));
    res.json(devoir);
  });

  app.delete('/api/parent/devoirs/:eleve/:id', (req, res) => {
    const chemin = cheminDevoirs(req.params.eleve);
    const liste = lireDevoirs(chemin);
    if (!liste.some((d) => d.id === req.params.id)) return res.status(404).json({ erreur: 'Devoir inconnu.' });
    ecrireAtomique(chemin, JSON.stringify(liste.filter((d) => d.id !== req.params.id), null, 2));
    res.json({ ok: true });
  });

  /**
   * Réinitialise une compétence (sa fenêtre et ses items d'historique) ou tout
   * (une progression neuve qui garde le nom, le dragon, les défis, les
   * niveaux ouverts et les étapes dorées de la carte : jamais de perte de ce
   * qui a été gagné). Réinitialiser une seule compétence ne touche pas
   * `validees` non plus : l'étape reste dorée, la série repart. `modifieLe` est
   * daté maintenant, et strictement après l'ancien, pour que l'appareil de
   * l'enfant reprenne la version du serveur à son prochain enregistrement.
   * `confirme: true` est exigé : la page confirme deux fois avant d'appeler.
   * Depuis la tranche E2 (10/12/2026), une marque datée dit ce qui a été effacé :
   * `effacements` = { tout: date } ou { competences: { CODE: date, … } }. L'appli
   * réunit les réponses de deux copies qui ont divergé (reunirReponses, dans
   * client/js/adaptatif.js) : sans cette marque, une copie restée ouverte
   * rapporterait au serveur les réponses que le parent vient d'effacer. Le
   * serveur l'écrit ; il ne la lit que pour y ajouter la suivante.
   */
  /**
   * « Repartir de zéro » (20/12/2026, pré-version V2) : la VRAIE remise à neuf d'un enfant, par la
   * même fonction que la commande « node outils/compte.js remettre-a-neuf » (ecrireLaRemiseANeuf) :
   * un fait daté « parcours effacé » au bout de son journal du jeu (tous ses appareils repartent de
   * zéro, cartes gagnées et révisions comprises), une progression neuve pour les exercices,
   * l'ancienne gardée dans data/avant-remise-a-neuf/. Confirmation ferme : le nom de l'enfant,
   * retapé ; la page le vérifie, le serveur le revérifie (client/js/repartir-de-zero.js).
   * Ne bougent pas : le mot de passe, les appareils, les devoirs.
   */
  app.post('/api/parent/remettre-a-neuf/:eleve', (req, res) => {
    const eleve = req.params.eleve;
    if (!confirmationValable(req.body?.confirmation, eleve)) {
      return res.status(400).json({ erreur: 'Pour confirmer, retape le nom de l’enfant, tel que l’écrit son onglet.' });
    }
    try {
      const { date, sauvegarde } = ecrireLaRemiseANeuf({ comptes: lireComptes(cheminComptes), identifiant: eleve, env: { DATA: dossierData }, maintenant: horloge() });
      console.log(`Remise à neuf de « ${eleve} » depuis la page du parent (${date}).`);
      res.json({ ok: true, date, sauvegarde: sauvegarde !== null });
    } catch (erreur) {
      // Un journal plein : rien n'a été écrit, la page le dit.
      res.status(409).json({ erreur: erreur.message });
    }
  });

  app.post('/api/parent/reinitialiser/:eleve', (req, res) => {
    const { competence, tout, confirme } = req.body ?? {};
    if (confirme !== true) return res.status(400).json({ erreur: 'Confirmation requise.' });
    if (tout !== true && !(typeof competence === 'string' && CODES_GESTES.includes(competence))) return res.status(400).json({ erreur: 'Compétence inconnue.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.json({ ok: true }); // rien à réinitialiser
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : ''; // lu avant d'être remplacé
    // Les marques d'effacement des compétences déjà réinitialisées, lues avant que p soit
    // remplacé. Seules les dates (des textes) sont gardées : une marque abîmée n'est pas recopiée.
    const toutEfface = typeof p.effacements?.tout === 'string' ? p.effacements.tout : null;
    const marques = p.effacements?.competences;
    const marquesDesCompetences = {};
    if (marques && typeof marques === 'object' && !Array.isArray(marques)) {
      for (const [code, date] of Object.entries(marques)) if (typeof date === 'string') marquesDesCompetences[code] = date;
    }
    if (tout === true) {
      // Version 2 (tranche 7) : la physique repart de zéro elle aussi, et aucun
      // détour vers l'atelier n'est en attente. Ce qui a été gagné reste,
      // dont `validees` (tranche 18) : recopié tel quel si c'est bien un
      // objet, vide sinon. Le serveur n'en lit pas le contenu.
      const validees = p.validees && typeof p.validees === 'object' && !Array.isArray(p.validees) ? p.validees : {};
      const remiseANeuf = neuveDepuis(p); // lue avant que p soit remplacé ; '' s'il n'y en a pas eu
      // Les réglages du parent (en-tête des cartes, étapes en préparation, lecture à voix haute, chapitre
      // du moment), lus avant que p soit remplacé : ce ne sont pas des tentatives, ils restent. Leur liste
      // est écrite une seule fois, dans outils/reglages-du-parent.js (25/12/2026).
      const reglages = lesReglagesDe(p);
      p = {
        version: VERSION_PROGRESSION, modifieLe: null, nomApp: p.nomApp ?? null, serie: 0, competences: {}, historique: [], sessions: [],
        niveauxOuverts: p.niveauxOuverts ?? [1], creature: p.creature ?? { nom: null, stade: 0 }, defis: p.defis ?? { records: {}, parties: [] },
        physique: {}, routage_en_cours: null, validees,
      };
      remettreLesReglages(p, reglages);
      // La date d'une remise à neuf (outils/compte.js) suit la progression : sans
      // elle, un appareil resté sur une copie d'avant ramènerait ses anciennes
      // étapes dorées. Un compte qui n'en a pas n'en reçoit pas.
      if (remiseANeuf !== '') p.neuveDepuis = remiseANeuf;
    } else {
      if (p.competences) delete p.competences[competence];
      // Les items de l'historique joués sur un gabarit qui entraîne ce geste,
      // toutes familles confondues (le graphe réunit algèbre et physique).
      p.historique = (p.historique ?? []).filter((t) => !competencesDuGabarit(t.gabarit).includes(competence));
    }
    // Strictement après l'ancienne version, même si l'horloge n'a pas bougé.
    let date = new Date().toISOString();
    if (date <= ancien) date = new Date(Date.parse(ancien) + 1).toISOString();
    p.modifieLe = date;
    // La marque de cette réinitialisation. « Tout » couvre toutes les précédentes : une seule
    // marque suffit. Une compétence s'ajoute à celles déjà réinitialisées, et à la marque
    // « tout » s'il y en a une (elle protège encore de ce qui datait d'avant elle).
    const marqueDeLaCompetence = { competences: { ...marquesDesCompetences, [competence]: date } };
    p.effacements = tout === true ? { tout: date } : toutEfface ? { tout: toutEfface, ...marqueDeLaCompetence } : marqueDeLaCompetence;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, modifieLe: date });
  });

  /**
   * L'en-tête des cartes du jeu (16/12/2026, PROCHAINE-TRANCHE.md de 20 h 15, réponse 5) : ce
   * que le parent veut lire en tête des briques de cet enfant, « classe », « cycle », « les-deux »
   * ou « rien » (commun/en-tete-des-cartes.js). Rangé dans la progression, clé
   * `enTeteDesCartes` : le jeu la lit avec le reste (api/progression). Comme la réinitialisation,
   * `modifieLe` est daté maintenant, strictement après l'ancien, pour que l'appareil de l'enfant
   * reprenne la version du serveur à son prochain enregistrement (un 409 : il la reprend, avec ce
   * réglage, et y réunit ses réponses). Le serveur n'écrit que cette clé et `modifieLe`.
   * Un enfant qui n'a jamais joué n'a pas de progression : le réglage attend sa première partie
   * (409), plutôt que d'écrire un fichier qui n'aurait pas la forme d'une progression.
   */
  app.post('/api/parent/en-tete/:eleve', (req, res) => {
    const valeur = req.body?.enTeteDesCartes;
    if (!estUnEnTeteDesCartes(valeur)) return res.status(400).json({ erreur: 'Réglage inconnu.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.status(409).json({ erreur: 'L’enfant doit d’abord avoir joué une fois.' });
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    if (!p || typeof p !== 'object' || Array.isArray(p)) return res.status(500).json({ erreur: 'Progression illisible.' });
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : '';
    let date = new Date().toISOString();
    if (date <= ancien) date = new Date(Date.parse(ancien) + 1).toISOString();
    p.enTeteDesCartes = valeur;
    p.modifieLe = date;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, enTeteDesCartes: valeur, modifieLe: date });
  });

  /**
   * Les étapes en préparation du jeu (17/12/2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif C) : le
   * jeu cache à un enfant les étapes du lycée que seuls des parcours en préparation contiennent
   * (la dérivation, la trigonométrie de première…), tant que le parent ne les lui ouvre pas. Rangé
   * dans la progression, clé `montrerEnPreparation` (un booléen), daté comme l'en-tête des cartes,
   * pour que l'appareil de l'enfant reprenne la version du serveur. 409 avant la première partie.
   */
  app.post('/api/parent/en-preparation/:eleve', (req, res) => {
    const valeur = req.body?.montrerEnPreparation;
    if (typeof valeur !== 'boolean') return res.status(400).json({ erreur: 'Réglage inconnu.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.status(409).json({ erreur: 'L’enfant doit d’abord avoir joué une fois.' });
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    if (!p || typeof p !== 'object' || Array.isArray(p)) return res.status(500).json({ erreur: 'Progression illisible.' });
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : '';
    let date = new Date().toISOString();
    if (date <= ancien) date = new Date(Date.parse(ancien) + 1).toISOString();
    // Faux : la clé disparaît (la progression d'un enfant qui ne l'a jamais eue reste la même).
    if (valeur) p.montrerEnPreparation = true; else delete p.montrerEnPreparation;
    p.modifieLe = date;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, montrerEnPreparation: valeur, modifieLe: date });
  });

  /**
   * La lecture à voix haute (21/12/2026, V2-J, PROCHAINE-TRANCHE.md) : le jeu montre un 🔊 sur
   * les consignes à un enfant dont le parent l'a demandé (Lélio, qui lit encore lentement). Même
   * chemin que les étapes en préparation : rangé dans la progression, clé `lectureAVoixHaute` (un
   * booléen ; faux, la clé disparaît), daté pour que l'appareil de l'enfant reprenne la version du
   * serveur, gardé par « tout réinitialiser ». 409 avant la première partie.
   */
  app.post('/api/parent/lecture-a-voix-haute/:eleve', (req, res) => {
    const valeur = req.body?.lectureAVoixHaute;
    if (typeof valeur !== 'boolean') return res.status(400).json({ erreur: 'Réglage inconnu.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.status(409).json({ erreur: 'L’enfant doit d’abord avoir joué une fois.' });
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    if (!p || typeof p !== 'object' || Array.isArray(p)) return res.status(500).json({ erreur: 'Progression illisible.' });
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : '';
    let date = new Date().toISOString();
    if (date <= ancien) date = new Date(Date.parse(ancien) + 1).toISOString();
    if (valeur) p.lectureAVoixHaute = true; else delete p.lectureAVoixHaute;
    p.modifieLe = date;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, lectureAVoixHaute: valeur, modifieLe: date });
  });

  /**
   * Le chapitre du moment (23/12/2026, l'entraînement de 4e, PROCHAINE-TRANCHE.md partie A) : pour un
   * élève de 4e, le chapitre que la classe étudie (« en-ce-moment », un seul) et ceux qu'elle a vus
   * (« vu ») ; la séance du jeu en tire 7 exercices et 3 rappels. Même chemin que la lecture à voix
   * haute : rangé dans la progression, clé `chapitresDuMoment`, relu par lireLesChapitres
   * (commun/chapitres-du-moment.js : une clé ou un état inconnu est ignoré, un seul « en ce moment ») ;
   * vide, la clé disparaît (la séance redevient celle d'avant). Daté pour que l'appareil de l'enfant
   * reprenne la version du serveur, gardé par « tout réinitialiser ». 409 avant la première partie.
   */
  app.post('/api/parent/chapitres/:eleve', (req, res) => {
    const valeur = req.body?.chapitresDuMoment;
    if (!valeur || typeof valeur !== 'object' || Array.isArray(valeur)) return res.status(400).json({ erreur: 'Réglage inconnu.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.status(409).json({ erreur: 'L’enfant doit d’abord avoir joué une fois.' });
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    if (!p || typeof p !== 'object' || Array.isArray(p)) return res.status(500).json({ erreur: 'Progression illisible.' });
    const chapitres = lireLesChapitres(valeur);
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : '';
    let date = new Date().toISOString();
    if (date <= ancien) date = new Date(Date.parse(ancien) + 1).toISOString();
    if (Object.keys(chapitres).length > 0) p.chapitresDuMoment = chapitres; else delete p.chapitresDuMoment;
    p.modifieLe = date;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, chapitresDuMoment: chapitres, modifieLe: date });
  });

  /*
    UN DEVOIR FINI LE RESTE (23/12/2026, PROCHAINE-TRANCHE.md § 1 ; commun/devoirs.js). Recompte les devoirs
    d'un élève sur sa progression, et garde dans leur fichier le plus haut compte atteint (« meilleur ») et,
    au quota, la date de fin (« faitLe »). Appelé à chaque lecture des devoirs et à chaque dépôt de la
    progression : le compte est pris avant que l'historique (200 réponses) ne coupe les plus anciennes.
    Un devoir clos ne bouge plus. « Tout réinitialiser » ne touche pas aux devoirs : un devoir fini le reste.
    Reçoit : l'élève, et sa progression si on l'a déjà (sinon, elle est lue sur le disque).
    Renvoie : { devoirs, progression } : la liste à jour, et la progression lue.
  */
  function tenirLesDevoirs(eleve, progressionDonnee = null) {
    let progression = progressionDonnee;
    if (progression === null) {
      progression = { historique: [] };
      try {
        const chemin = cheminProgression(eleve);
        if (fs.existsSync(chemin)) progression = JSON.parse(fs.readFileSync(chemin, 'utf8'));
      } catch { /* une progression abîmée : on compte sur une progression vide */ }
    }
    const chemin = cheminDevoirs(eleve);
    const devoirs = lireDevoirs(chemin);
    const maintenant = Date.now();
    let change = false;
    for (const d of devoirs) {
      if (d.clos) continue;
      const a = avancement(d, progression, maintenant);
      if (a.fait > (Number.isInteger(d.meilleur) ? d.meilleur : 0)) { d.meilleur = a.fait; change = true; }
      if (a.fait >= d.nombre && typeof d.faitLe !== 'string') { d.faitLe = a.faitLe ?? new Date(maintenant).toISOString(); change = true; }
    }
    if (change) ecrireAtomique(chemin, JSON.stringify(devoirs, null, 2));
    return { devoirs, progression };
  }

  // L'élève lit ses propres devoirs (jamais ceux d'un autre : le chemin vient de la session).
  // Depuis le 23/12/2026 (les devoirs dans le jeu), chaque devoir arrive avec ce que le jeu ne sait pas
  // calculer seul, faute de connaître les gabarits de l'appli : « libelle » (« Niveau 4 · 20 exercices
  // avant le vendredi 17 octobre »), « admises » (les compétences de l'appli que ses niveaux admettent) et
  // « avancement » (compté maintenant, sur la progression du serveur), avec « luLe », l'instant du compte.
  // Rien de cela n'est écrit dans le fichier des devoirs ; l'appli, elle, ignore ces champs.
  app.get('/api/devoirs', (req, res) => {
    const { devoirs, progression } = tenirLesDevoirs(req.session.identifiant);
    const maintenant = Date.now();
    const luLe = new Date(maintenant).toISOString();
    res.json(devoirs.map((d) => ({
      ...d, libelle: libelleDevoir(d), admises: competencesAdmises(d), avancement: avancement(d, progression, maintenant), luLe,
    })));
  });

  // Le dossier client, servi tel quel. Sans sa page d'index : la page des exercices n'a
  // qu'une adresse, « /exercices » (audit, C3). Un essai veille à ce que ce dossier ne
  // contienne que des pages, des styles, des modules, des données et des images.
  app.use(express.static(CLIENT, { index: false }));

  // ── Le dossier commun au jeu et à l'appli (réunion des deux dépôts, 04/12/2026) ──
  // Le serveur importe lui-même commun/journal.js (outils/journal-du-jeu.js). La
  // page du parent en a besoin aussi, dans le navigateur : on lui sert le même
  // dossier, derrière la garde. Il ne contient que des règles et des titres,
  // aucune donnée d'enfant.
  // On ne sert que ses MODULES (les .js, sans les essais) : son mode d'emploi et
  // son package.json n'ont rien à faire dans un navigateur, et un fichier posé là
  // un jour par mégarde ne devient pas lisible par tous les comptes. Pour tout
  // autre nom, next() passe la main à la suite, qui répondra « introuvable ».
  const servirLeCommun = express.static(COMMUN);
  app.use('/commun', (req, res, next) => {
    const estUnModule = req.path.endsWith('.js') && !req.path.endsWith('.test.js');
    return estUnModule ? servirLeCommun(req, res, next) : next();
  });

  // ── Le jeu de physique (tranche 16) ──
  // Le jeu de Jérôme (dossier jeu-physique/ de ce même dépôt, archipel-science,
  // autrefois APK_math_physique), assemblé par Vite dans son dossier dist/. On le
  // sert tel quel sous /jeu-physique/, DERRIÈRE la garde : seuls les comptes de
  // l'appli l'ouvrent (décision du 19/11).
  // Le dossier vient de la variable JEU_PHYSIQUE (docker-compose.yml le relie, en
  // lecture seule, au dist/ du projet du jeu) : relancer « npm run build » dans le
  // projet du jeu suffit à le mettre à jour, sans reconstruire l'appli.
  // express.static renvoie « /jeu-physique » vers « /jeu-physique/ » : les adresses
  // relatives du jeu (« ./assets/… ») se lisent alors au bon endroit.
  // Le jeu ouvert sans adresse de retour (tapée à la main, ou un signet) ne saurait pas
  // qui est connecté : on lui donne la sienne (14/12/2026). Le « #… » survit à la redirection.
  // (« /jeu-physique » sans barre passe d'abord par le 301 d'express.static : req.path le dit.)
  if (dossierJeu) app.get('/jeu-physique/', (req, res, next) => (req.path === '/jeu-physique/' && req.query.retour === undefined ? res.redirect(ACCUEIL_DU_JEU) : next()));
  // Jouer sans réseau (route A, 15/12/2026) : le service worker de la copie vit dans le jeu, mais
  // il couvre aussi la page des exercices et l'accueil, où un enfant joue. Cet en-tête l'y
  // autorise ; il n'est posé que sur ce fichier, qui reste derrière la garde. Le service worker ne
  // touche jamais l'API, la connexion, la page du parent ni l'aperçu (jeu-physique/src/hors-ligne/).
  if (dossierJeu) app.get('/jeu-physique/sw.js', (req, res, next) => { res.set('Service-Worker-Allowed', '/'); next(); });
  if (dossierJeu) app.use('/jeu-physique', express.static(dossierJeu));
  app.use('/jeu-physique', (req, res) => res.status(404).type('html').send(
    '<!doctype html><meta charset="utf-8"><title>Jeu de physique</title><p>Le jeu de physique n’est pas encore installé sur ce serveur. <a href="/">Revenir à l’appli</a></p>',
  ));

  app.get('/api/compte', (req, res) => {
    const reponse = { identifiant: req.session.identifiant, role: req.session.role, nomAppProvisoire };
    // La classe d'un élève (« 4e ») : elle décide des modèles physiques montrés.
    if (req.session.role === 'eleve') {
      const classe = lireComptes(cheminComptes).find((c) => c.identifiant === req.session.identifiant)?.classe;
      if (classe) reponse.classe = classe;
    }
    // Le droit de relecture (30/12/2026) : c'est par là que le jeu et la page du parent
    // l'apprennent. Le champ est ABSENT quand le compte ne l'a pas — pas « false » : une page
    // ancienne ne doit rien pouvoir en déduire.
    if (estRelecteur(lireComptes(cheminComptes).find((c) => c.identifiant === req.session.identifiant))) {
      reponse.relecteur = true;
    }
    // La porte « une visite au choix » (30/12/2026, visite guidée T3). Comme le droit de relecture
    // juste au-dessus : le serveur tranche — il est seul à connaître les familles — et le champ est
    // ABSENT quand la porte est fermée, jamais « false ». Le jeu ne doit rien pouvoir déduire du
    // silence, et un élève n'a pas à apprendre le nom de la famille d'un autre.
    if (laVisiteAuChoixEstOuverte(lireComptes(cheminComptes).find((c) => c.identifiant === req.session.identifiant))) {
      reponse.visiteAuChoix = true;
    }
    // Un parent sans code d'application : sa page le lui rappelle en rouge.
    if (req.session.role === 'parent') {
      const compte = lireComptes(cheminComptes).find((c) => c.identifiant === req.session.identifiant);
      if (compte && !totpConfigure(compte)) reponse.avertissement = 'totp';
    }
    res.json(reponse);
  });

  app.get('/api/progression', (req, res) => envoyerLaProgression(res, req.session.identifiant));

  app.put('/api/progression', (req, res) => {
    const corps = req.body;
    if (!corps || typeof corps !== 'object' || Array.isArray(corps)) {
      return res.status(400).json({ erreur: 'Une progression est un objet JSON.' });
    }
    // Garde-fou contre le mélange de deux comptes (relecture de la tâche 12) :
    // la page dit, dans X-Progression-Compte, pour quel compte elle enregistre.
    // Sur un appareil partagé, l'écran d'un enfant peut rester affiché (autre
    // onglet, « page précédente ») alors que la session est passée à un autre ;
    // sans ce contrôle, son enregistrement atterrissait dans le fichier de
    // l'autre. On refuse AVANT de regarder la base : un 409 rendrait à cette
    // page la progression du compte connecté, et elle y mêlerait la sienne.
    // L'en-tête est OBLIGATOIRE depuis le 08/12/2026 (audit, C4) : les pages d'avant
    // le 28/11, qui ne l'envoyaient pas, n'ont plus de session valable. Reste un cas
    // rare : une page qui n'a pas su qui est connecté (/api/compte a échoué, et rien de
    // noté dans le navigateur) n'envoie pas l'en-tête et reçoit 400. Ce qu'elle a joué
    // reste dans le navigateur, sous la clé « inconnu », que rien ne pousse ensuite
    // (relecture, consigné ; avant, c'était déjà presque perdu, par un 409). Le détail
    // est dans client/js/compte-de-la-page.js.
    const annonce = req.get(ENTETE_DU_COMPTE);
    if (annonce === undefined) return res.status(400).json({ erreur: `L'en-tête ${ENTETE_DU_COMPTE} manque.` });
    if (annonce !== req.session.identifiant) {
      return res.status(403).json({ erreur: 'autre-compte' });
    }
    // Garde-fou contre l'écrasement : le client dit, dans X-Progression-Base,
    // quelle version (`modifieLe`) il a chargée. Si le fichier a changé depuis
    // (autre appareil, onglet ancien, chargement raté), on refuse et on rend la
    // version du serveur, que le client reprend. C'est le SEUL champ de la
    // progression que le serveur regarde : il ne connaît pas le reste de la
    // structure, et c'est voulu.
    const chemin = cheminProgression(req.session.identifiant);
    // Les réglages du parent que le serveur a déjà (25/12/2026, outils/reglages-du-parent.js) : aucun
    // si l'élève n'a pas encore de progression, ou si son fichier est illisible.
    let reglages = {};
    if (fs.existsSync(chemin)) {
      let actuelle = '';
      try {
        const lue = JSON.parse(fs.readFileSync(chemin, 'utf8'));
        actuelle = lue?.modifieLe ?? '';
        reglages = lesReglagesDe(lue);
      } catch { /* fichier illisible : on laisse écrire */ }
      const base = req.get('X-Progression-Base') ?? '';
      if (actuelle !== base) return res.status(409).type('json').send(fs.readFileSync(chemin, 'utf8'));
    }
    // Le serveur est maître des réglages du parent : ceux qui arrivent sont ignorés, ceux qu'il a sont
    // remis. Une page restée sur une vieille version ne rallume ni n'éteint rien. C'est la seule
    // exception à « le serveur écrit ce qu'il reçoit » ; le reste de la progression reste opaque.
    remettreLesReglages(corps, reglages);
    ecrireAtomique(chemin, JSON.stringify(corps, null, 2));
    // Les devoirs sont recomptés à chaque dépôt (23/12/2026, « un devoir fini le reste ») : leur meilleur
    // compte est pris avant que les dépôts suivants ne coupent l'historique. Le serveur lit pour cela
    // l'historique et « comptesDesDevoirs » ; il n'y écrit rien. Une panne ici ne fait pas échouer le dépôt.
    try { tenirLesDevoirs(req.session.identifiant, corps); } catch { /* recompté à la prochaine lecture */ }
    res.json({ ok: true });
  });

  /*
    LA COPIE QUE L'ANCIENNE PAGE DES EXERCICES A LAISSÉE EN ATTENTE (23/12/2026, le retrait de l'ancienne
    appli : PROCHAINE-TRANCHE.md § 7). Sur un appareil mis à jour, la page des exercices n'existe plus, mais
    sa copie de la progression, faite sans réseau et marquée « en attente » (client/js/stockage.js, avant le
    retrait), est restée dans le navigateur. Le jeu la dépose ici (jeu-physique/src/seance/chez-l-hote.js),
    et le serveur la réunit avec la sienne par la règle que la page appliquait à son chargement (stockage.js,
    charger) : la plus récente des deux gagne, et reçoit les réponses et les étapes dorées de l'autre
    (reunirReponses, reunirValidees), sauf celles qu'une réinitialisation ou une remise à neuf a effacées
    depuis ; une copie d'avant une remise à neuf ne gagne jamais. Rien ne se perd, rien n'est réécrit qui
    vient d'être effacé.
    Reçoit : la copie (une progression), l'en-tête X-Progression-Compte. Renvoie : la progression réunie,
    écrite.
  */
  app.post('/api/progression/copie-de-l-appli', (req, res) => {
    const annonce = req.get(ENTETE_DU_COMPTE);
    if (annonce === undefined) return res.status(400).json({ erreur: `L'en-tête ${ENTETE_DU_COMPTE} manque.` });
    if (annonce !== req.session.identifiant) return res.status(403).json({ erreur: 'autre-compte' });
    if (!aLaFormeDUneProgression(req.body)) return res.status(400).json({ erreur: 'Une progression est un objet JSON.' });
    const locale = migrerProgression(req.body);
    const chemin = cheminProgression(req.session.identifiant);
    let serveur = null;
    // Les réglages du parent que le serveur a déjà, lus sur le fichier tel qu'il est (25/12/2026) : aucun
    // si l'élève n'a pas encore de progression, ou si son fichier est illisible.
    let reglages = {};
    try {
      if (fs.existsSync(chemin)) {
        const lue = JSON.parse(fs.readFileSync(chemin, 'utf8'));
        reglages = lesReglagesDe(lue);
        if (aLaFormeDUneProgression(lue)) serveur = migrerProgression(lue);
      }
    } catch { /* un fichier illisible : la copie le remplace, comme la page l'aurait fait */ }
    let gardee = locale;
    if (serveur !== null) {
      const localeDAvantLaRemise = neuveDepuis(serveur) > neuveDepuis(locale);
      if (!localeDAvantLaRemise && (locale.modifieLe ?? '') > (serveur.modifieLe ?? '')) {
        reunirValidees(locale, serveur);
        reunirReponses(locale, serveur);
      } else {
        reunirValidees(serveur, locale);
        reunirReponses(serveur, locale);
        gardee = serveur;
      }
    }
    // Quelle que soit la copie gardée, les réglages du parent sont ceux du serveur (25/12/2026) : la copie
    // de l'ancienne page, souvent plus récente, ne les connaissait pas, et les effaçait en gagnant.
    remettreLesReglages(gardee, reglages);
    gardee.modifieLe = new Date().toISOString();
    ecrireAtomique(chemin, JSON.stringify(gardee, null, 2));
    try { tenirLesDevoirs(req.session.identifiant, gardee); } catch { /* recompté à la prochaine lecture */ }
    res.json(gardee);
  });

  // ── Le journal du jeu de sciences (chantier 3, 04/12/2026) ─────────────────
  // Le jeu, servi sous /jeu-physique/, tient un journal de faits datés dans le
  // navigateur. Quand un ÉLÈVE est connecté, il le dépose ici : l'appli le garde
  // dans data/journal/<compte>.jsonl, une ligne par fait, et rend au jeu les
  // faits que cet appareil n'a pas encore (ceux d'un autre appareil du même enfant).
  //
  // Une seule route fait les deux, le dépôt et la réception : la page envoie
  //     { faits: [ses faits pas encore déposés], depuis: le rang où elle s'était arrêtée }
  // et reçoit
  //     { curseur, faits, encore, reparti, lignes, recus, connus, refuses, plein }.
  // Les calculs sont dans outils/journal-du-jeu.js ; ici, on lit et on écrit.
  //
  // Trois choses à savoir :
  //   – on n'écrit QU'À LA FIN du fichier (appendFileSync), jamais ailleurs : un
  //     fait rangé n'est plus ni corrigé ni retiré. C'est la différence avec la
  //     progression, qu'on réécrit en entier ;
  //   – lire puis écrire se fait d'une traite, sans « await » entre les deux : deux
  //     dépôts ne peuvent pas se croiser, le serveur n'en traite qu'un à la fois ;
  //   – le parent ne dépose jamais : ce qu'il essaie dans le jeu n'est le parcours
  //     d'aucun enfant ;
  //   – un journal a un plafond (OCTETS_PAR_JOURNAL, 2 Mo) : au-delà, les faits neufs
  //     sont refusés et la réponse dit « plein ». Le fichier est relu en entier à
  //     chaque dépôt : il ne doit pas pouvoir grossir sans fin.
  app.post('/api/journal', (req, res) => {
    const compte = req.session.identifiant;
    if (req.session.role !== 'eleve') return res.status(403).json({ erreur: 'Seul un élève dépose son journal.' });
    // Le nom du compte sert de nom de fichier : on le revérifie ici, par prudence,
    // bien qu'il vienne d'un cookie signé par le serveur.
    if (!IDENTIFIANT_VALIDE.test(compte)) return res.status(403).json({ erreur: 'Compte invalide.' });
    // Même garde-fou que pour la progression (X-Progression-Compte) : la page dit
    // pour quel compte elle dépose. Sur un appareil partagé, le jeu d'un enfant peut
    // rester affiché alors que la session est passée à un autre. Ici l'en-tête est
    // OBLIGATOIRE : la route est neuve, aucune page ancienne ne s'en passe.
    const annonce = req.get(ENTETE_DU_JOURNAL);
    if (annonce === undefined) return res.status(400).json({ erreur: `L'en-tête ${ENTETE_DU_JOURNAL} manque.` });
    if (annonce !== compte) return res.status(403).json({ erreur: 'autre-compte' });
    const erreur = erreurDeLEnvoi(req.body);
    if (erreur) return res.status(400).json({ erreur });
    const avant = lireJournal(compte);
    const depot = deposer(avant, req.body.faits, compte, new Date(horloge()).toISOString());
    if (depot.ajout !== '') fs.appendFileSync(cheminJournal(compte), depot.ajout, { mode: 0o600 });
    const lecture = lireDepuis(avant + depot.ajout, req.body.depuis, depot.envoyes);
    res.json({ ...lecture, recus: depot.recus, connus: depot.connus, refuses: depot.refuses, plein: depot.plein });
  });

  // ── Les commentaires de relecture (30/12/2026) ──────────────────────────────
  //
  // Jérôme relit le parcours en jouant et dépose un commentaire sur l'item affiché ; Claude Code
  // les lit en session et y répond. Les calculs sont dans outils/fichier-des-commentaires.js ;
  // ici, on lit et on écrit.
  //
  // SANS LE DROIT, 404 — jamais 403, comme pour les familles. Un 403 dirait « cette route
  // existe, mais pas pour toi », et c'est déjà trop : ni un enfant ni le parent d'à côté ne doit
  // apprendre qu'une boucle de relecture existe.
  //
  // Le droit est relu dans comptes.json À CHAQUE REQUÊTE, comme celui des familles : une session
  // ouverte ne garde pas un droit qu'on vient de retirer avec outils/compte.js.
  const leRelecteurDe = (req) => {
    const compte = req.session.identifiant;
    if (!IDENTIFIANT_VALIDE.test(compte)) return null;
    return estRelecteur(lireComptes(cheminComptes).find((c) => c.identifiant === compte)) ? compte : null;
  };
  const sansLeDroit = (res) => res.status(404).json({ erreur: 'Inconnu.' });

  app.post('/api/commentaires', (req, res) => {
    const compte = leRelecteurDe(req);
    if (compte === null) return sansLeDroit(res);
    // Même garde-fou que pour le journal : sur un appareil partagé, une page peut rester
    // affichée alors que la session est passée à un autre compte.
    const annonce = req.get(ENTETE_DES_COMMENTAIRES);
    if (annonce === undefined) return res.status(400).json({ erreur: `L'en-tête ${ENTETE_DES_COMMENTAIRES} manque.` });
    if (annonce !== compte) return res.status(403).json({ erreur: 'autre-compte' });
    const erreur = erreurDunEnvoiDeCommentaires(req.body);
    if (erreur) return res.status(400).json({ erreur });
    // Lire puis écrire d'une traite, sans « await » entre les deux : deux dépôts ne peuvent pas
    // se croiser. On n'écrit QU'À LA FIN : une ligne rangée n'est plus ni corrigée ni retirée.
    const avant = lireCommentaires(compte);
    const depot = deposerDesCommentaires(avant, req.body.lignes, compte, new Date(horloge()).toISOString());
    if (depot.ajout !== '') fs.appendFileSync(cheminCommentaires(compte), depot.ajout, { mode: 0o600 });
    // On rend TOUS les fils : chaque appareil doit avoir la conversation entière, sans curseur.
    const { fils, plein } = tousLesFils(avant + depot.ajout);
    res.json({ recus: depot.recus, connus: depot.connus, refuses: depot.refuses, plein: depot.plein || plein, fils });
  });

  app.get('/api/commentaires', (req, res) => {
    const compte = leRelecteurDe(req);
    if (compte === null) return sansLeDroit(res);
    res.json(tousLesFils(lireCommentaires(compte)));
  });

  // ── Un envoi refusé par le lecteur de JSON (08/12/2026) ──
  // express.json signale par une erreur un corps trop gros, illisible, ou d'un jeu de
  // caractères inconnu. Sans ce gestionnaire, Express répondrait par sa page d'erreur et
  // écrirait toute la pile dans le journal à chaque envoi refusé (audit, C1). Ici : une
  // réponse JSON, comme le reste de l'API, que la page de connexion sait afficher. On
  // reconnaît ces erreurs à leur statut 4xx « à montrer » (expose) ; toute autre erreur
  // suit son cours (next) : Express répond 500, sans détail en production.
  app.use((erreur, req, res, next) => {
    if (erreur?.type === 'entity.too.large') return res.status(413).json({ erreur: 'Envoi trop gros.' });
    if (erreur?.type === 'entity.parse.failed') return res.status(400).json({ erreur: 'Envoi illisible : ce n’est pas du JSON.' });
    if (erreur?.expose === true && erreur.status >= 400 && erreur.status < 500) return res.status(erreur.status).json({ erreur: 'Envoi refusé.' });
    next(erreur);
  });

  return app;
}

// ── Démarrage, seulement si ce fichier est lancé directement ─────────────────
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    console.error('SESSION_SECRET manque : voir .env.example');
    process.exit(1);
  }
  const app = creerApplication({
    dossierData: path.join(RACINE, 'data'),
    secret,
    nomAppProvisoire: process.env.NOM_APP_PROVISOIRE ?? 'Algèbre',
    enProduction: process.env.NODE_ENV === 'production',
    dossierJeu: process.env.JEU_PHYSIQUE ?? null, // le dist/ du jeu de physique, s'il est installé
  });
  app.listen(port, () => console.log(`Algèbre écoute sur http://localhost:${port}`));
  // Jouer sans réseau (route A) : la copie du jeu doit venir du même commit que cette appli.
  // Sinon, les appareils rattachés gardent l'ancienne page des exercices (outils/copie-du-jeu.js).
  if (process.env.JEU_PHYSIQUE) {
    const copie = verifierLaCopie({ dossierJeu: process.env.JEU_PHYSIQUE, client: CLIENT, commun: COMMUN });
    if (copie.etat === 'accord') console.log(`Copie hors ligne : le jeu et l'appli s'accordent (${copie.nombre} fichiers de l'appli).`);
    if (copie.etat === 'ecart') {
      console.error(`COPIE HORS LIGNE EN RETARD : le jeu n'a pas été recompilé avec cette version de l'appli (${copie.ecarts.length} fichiers sur ${copie.nombre} diffèrent : ${copie.ecarts.slice(0, 5).join(', ')}). Les appareils rattachés gardent l'ancienne page des exercices. Lancer « npm run build » dans jeu-physique/.`);
    }
  }
}
