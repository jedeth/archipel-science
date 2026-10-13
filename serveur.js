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
import { fileURLToPath } from 'node:url';

const RACINE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(RACINE, 'client');
const MINUTE = 60 * 1000;
/** La durée d'une session sans activité : une heure. */
const DUREE_SESSION = 60 * MINUTE;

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
