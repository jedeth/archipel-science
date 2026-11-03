// serveur.js — le serveur, et il fait exprès de faire peu.
//
// Rôle : trois responsabilités, pas une de plus. Reconnaître un compte
// (identifiant + mot de passe), rendre le fichier de progression du compte
// connecté, l'enregistrer. Il ne génère aucun exercice et ne corrige rien :
// tout cela vit dans client/js, dans le navigateur.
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
import { VERSION_PROGRESSION } from './client/js/migration.js';

const RACINE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(RACINE, 'client');
// La page parent vit HORS du dossier servi statiquement : sinon un élève
// l'obtiendrait par un chemin encodé (/parent%2Ehtml), qu'express.static
// décode mais qu'une garde sur le chemin brut ne reconnaît pas.
const PRIVE = path.join(RACINE, 'prive');
const MINUTE = 60 * 1000;
/** La durée d'une session sans activité : une heure. */
const DUREE_SESSION = 60 * MINUTE;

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
  const { niveaux, competences, nombre, echeance } = corps;
  const numeros = NIVEAUX.map((n) => n.numero);
  if (!Array.isArray(niveaux) || niveaux.length === 0 || !niveaux.every((n) => numeros.includes(n))) return 'Il faut au moins un niveau connu.';
  if (competences !== undefined && competences !== null) {
    const admises = competencesDesNiveaux(niveaux);
    if (!Array.isArray(competences) || competences.length === 0 || !competences.every((c) => admises.includes(c))) return 'Les compétences doivent être celles des niveaux choisis.';
  }
  if (!Number.isInteger(nombre) || nombre < 1 || nombre > 100) return 'Le nombre d’exercices va de 1 à 100.';
  if (typeof echeance !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(echeance) || Number.isNaN(Date.parse(`${echeance}T12:00:00`))) return 'La date doit être AAAA-MM-JJ.';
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
  fs.writeFileSync(temporaire, contenu);
  fs.renameSync(temporaire, chemin);
}

/**
 * Construit l'application Express, sans l'écouter : les tests la lancent
 * sur un port libre, le démarrage en bas de ce fichier sur le port voulu.
 * Reçoit : { dossierData, secret, nomAppProvisoire, enProduction, delaiEchecMs,
 *           horloge } (horloge : l'heure courante en ms, injectable par les tests).
 * Renvoie : l'application.
 */
export function creerApplication({ dossierData, secret, nomAppProvisoire = 'Algèbre', enProduction = false, delaiEchecMs = 500, horloge = Date.now }) {
  const cheminComptes = path.join(dossierData, 'comptes.json');
  const dossierProgression = path.join(dossierData, 'progression');
  fs.mkdirSync(dossierProgression, { recursive: true });
  const cheminProgression = (identifiant) => path.join(dossierProgression, `${identifiant}.json`);
  const dossierDevoirs = path.join(dossierData, 'devoirs');
  fs.mkdirSync(dossierDevoirs, { recursive: true });
  const cheminDevoirs = (eleve) => path.join(dossierDevoirs, `${eleve}.json`);

  const app = express();
  app.set('trust proxy', 1); // derrière Traefik : adresse source et cookie Secure corrects
  app.use(express.json({ limit: '1mb' }));
  // La session est un cookie signé qui porte { identifiant, role } : aucun
  // magasin côté serveur, les connexions survivent aux redémarrages. Elle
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
  app.use((req, res, next) => {
    if (req.session.identifiant) marquerVu(req);
    next();
  });

  // ── Public ────────────────────────────────────────────────────────────────
  app.get('/connexion', (req, res) => res.sendFile(path.join(CLIENT, 'connexion.html')));
  app.get('/style.css', (req, res) => res.sendFile(path.join(CLIENT, 'style.css')));

  app.post('/api/connexion', async (req, res) => {
    const { identifiant, motDePasse } = req.body ?? {};
    // On ne relit les comptes que si l'identifiant a une forme acceptable, et
    // on les relit à chaque fois : le script outils/compte.js agit sans redémarrage.
    const compte = typeof identifiant === 'string' && IDENTIFIANT_VALIDE.test(identifiant)
      ? lireComptes(cheminComptes).find((c) => c.identifiant === identifiant)
      : null;
    if (compte && typeof motDePasse === 'string' && await bcrypt.compare(motDePasse, compte.hachage)) {
      req.session.identifiant = compte.identifiant;
      req.session.role = compte.role;
      marquerVu(req); // la minute de connexion, pour que la session glisse dès maintenant
      return res.json({ identifiant: compte.identifiant, role: compte.role });
    }
    // Un échec attend un peu et se note dans le journal : fail2ban peut s'en servir.
    console.warn(`Connexion refusée pour « ${String(identifiant).slice(0, 40)} » depuis ${req.ip}`);
    await new Promise((r) => setTimeout(r, delaiEchecMs));
    res.status(401).json({ erreur: 'Identifiant ou mot de passe incorrect.' });
  });

  app.post('/api/deconnexion', (req, res) => {
    req.session = null;
    res.json({ ok: true });
  });

  // ── La garde ──────────────────────────────────────────────────────────────
  app.use((req, res, next) => {
    if (req.session.identifiant) return next();
    if (req.path.startsWith('/api/')) return res.status(401).json({ erreur: 'Non connecté.' });
    res.redirect('/connexion');
  });

  // ── Derrière la garde ─────────────────────────────────────────────────────

  // ── La page parent et ses routes (rôle parent) ────────────────────────────
  const estParent = (req) => req.session.role === 'parent';
  // La page : un élève qui tape l'adresse retourne au jeu. Le fichier n'étant
  // pas dans client/, aucun autre chemin ne peut l'atteindre.
  for (const chemin of ['/parent', '/parent.html']) {
    app.get(chemin, (req, res) => (estParent(req) ? res.sendFile(path.join(PRIVE, 'parent.html')) : res.redirect('/')));
  }
  app.use('/api/parent', (req, res, next) => (estParent(req) ? next() : res.status(403).json({ erreur: 'Réservé au parent.' })));
  // L'élève visé : identifiant de forme sûre, compte existant, de rôle élève.
  // Vaut pour toute route qui porte :eleve, donc jamais pour /api/devoirs.
  app.param('eleve', (req, res, next, eleve) => {
    const compte = IDENTIFIANT_VALIDE.test(eleve) ? lireComptes(cheminComptes).find((c) => c.identifiant === eleve && c.role === 'eleve') : null;
    if (!compte) return res.status(404).json({ erreur: 'Élève inconnu.' });
    next();
  });

  app.get('/api/parent/eleves', (req, res) => {
    res.json(lireComptes(cheminComptes).filter((c) => c.role === 'eleve').map((c) => ({ identifiant: c.identifiant })));
  });

  app.get('/api/parent/progression/:eleve', (req, res) => {
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.json({});
    res.type('json').send(fs.readFileSync(chemin, 'utf8'));
  });

  app.get('/api/parent/devoirs/:eleve', (req, res) => res.json(lireDevoirs(cheminDevoirs(req.params.eleve))));

  app.post('/api/parent/devoirs/:eleve', (req, res) => {
    const erreur = erreurDevoir(req.body);
    if (erreur) return res.status(400).json({ erreur });
    const { niveaux, competences = null, nombre, echeance } = req.body;
    const devoir = { id: randomUUID(), niveaux: [...niveaux].sort((a, b) => a - b), competences, nombre, creeLe: new Date().toISOString(), echeance, clos: false };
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
      if (typeof echeance !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(echeance)) return res.status(400).json({ erreur: 'La date doit être AAAA-MM-JJ.' });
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
   * (une progression neuve qui garde le nom, le dragon, les défis et les
   * niveaux ouverts : jamais de perte de ce qui a été gagné). `modifieLe` est
   * daté maintenant, et strictement après l'ancien, pour que l'appareil de
   * l'enfant reprenne la version du serveur à son prochain enregistrement.
   * `confirme: true` est exigé : la page confirme deux fois avant d'appeler.
   */
  app.post('/api/parent/reinitialiser/:eleve', (req, res) => {
    const { competence, tout, confirme } = req.body ?? {};
    if (confirme !== true) return res.status(400).json({ erreur: 'Confirmation requise.' });
    if (tout !== true && !(typeof competence === 'string' && CODES_GESTES.includes(competence))) return res.status(400).json({ erreur: 'Compétence inconnue.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.json({ ok: true }); // rien à réinitialiser
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    const ancien = typeof p.modifieLe === 'string' ? p.modifieLe : ''; // lu avant d'être remplacé
    if (tout === true) {
      // Version 2 (tranche 7) : la physique repart de zéro elle aussi, et aucun
      // détour vers l'atelier n'est en attente. Ce qui a été gagné reste.
      p = {
        version: VERSION_PROGRESSION, modifieLe: null, nomApp: p.nomApp ?? null, serie: 0, competences: {}, historique: [], sessions: [],
        niveauxOuverts: p.niveauxOuverts ?? [1], creature: p.creature ?? { nom: null, stade: 0 }, defis: p.defis ?? { records: {}, parties: [] },
        physique: {}, routage_en_cours: null,
      };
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
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, modifieLe: date });
  });

  // L'élève lit ses propres devoirs (jamais ceux d'un autre : le chemin vient de la session).
  app.get('/api/devoirs', (req, res) => res.json(lireDevoirs(cheminDevoirs(req.session.identifiant))));

  app.use(express.static(CLIENT));

  app.get('/api/compte', (req, res) => {
    res.json({ identifiant: req.session.identifiant, role: req.session.role, nomAppProvisoire });
  });

  app.get('/api/progression', (req, res) => {
    const chemin = cheminProgression(req.session.identifiant);
    if (!fs.existsSync(chemin)) return res.json({});
    res.type('json').send(fs.readFileSync(chemin, 'utf8'));
  });

  app.put('/api/progression', (req, res) => {
    const corps = req.body;
    if (!corps || typeof corps !== 'object' || Array.isArray(corps)) {
      return res.status(400).json({ erreur: 'Une progression est un objet JSON.' });
    }
    // Garde-fou contre l'écrasement : le client dit, dans X-Progression-Base,
    // quelle version (`modifieLe`) il a chargée. Si le fichier a changé depuis
    // (autre appareil, onglet ancien, chargement raté), on refuse et on rend la
    // version du serveur, que le client reprend. C'est le SEUL champ que le
    // serveur regarde : il ne connaît pas le reste de la structure, et c'est voulu.
    const chemin = cheminProgression(req.session.identifiant);
    if (fs.existsSync(chemin)) {
      let actuelle = '';
      try { actuelle = JSON.parse(fs.readFileSync(chemin, 'utf8')).modifieLe ?? ''; } catch { /* fichier illisible : on laisse écrire */ }
      const base = req.get('X-Progression-Base') ?? '';
      if (actuelle !== base) return res.status(409).type('json').send(fs.readFileSync(chemin, 'utf8'));
    }
    ecrireAtomique(chemin, JSON.stringify(corps, null, 2));
    res.json({ ok: true });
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
  });
  app.listen(port, () => console.log(`Algèbre écoute sur http://localhost:${port}`));
}
