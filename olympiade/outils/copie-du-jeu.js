// outils/copie-du-jeu.js — la copie hors ligne du jeu et l'appli viennent-elles du même commit ?
//
// Route A, relecture de H1 (15/12/2026). Conception :
// docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.2.
//
// Sur les appareils rattachés à un enfant, le service worker du jeu (dist/sw.js, fabriqué par
// « npm run build » dans jeu-physique/) garde une copie de la page des exercices, et porte
// l'empreinte de chacun de ses fichiers. Ces fichiers-là, c'est ce conteneur qui les sert. Si
// l'appli est reconstruite (« docker compose up --build ») sans que le jeu soit recompilé, sw.js
// ne change pas : les appareils rattachés gardent l'ancienne page des exercices, en ligne comme
// hors ligne, sans limite. Le serveur le vérifie à son démarrage et le dit dans son journal.

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// L'empreinte d'un contenu, comme jeu-physique/outils/hors-ligne/fabriquer.mjs.
const empreinte = (contenu) => createHash('sha256').update(contenu).digest('hex').slice(0, 16);

/**
 * Lit la liste de la copie dans le texte de sw.js (la ligne « const LISTE = […]; »).
 * Renvoie : [{ chemin, empreinte }], ou null (pas de liste, ou illisible).
 */
export function lireLaListe(texte) {
  const ligne = /^const LISTE = (\[.*\]);$/m.exec(texte);
  if (!ligne) return null;
  try {
    const liste = JSON.parse(ligne[1]);
    return Array.isArray(liste) ? liste : null;
  } catch {
    return null;
  }
}

// Le fichier qui sert une adresse de la page des exercices, ou undefined pour une adresse du jeu
// (dist/, pas ce conteneur), ou null pour une adresse qui sortirait de son dossier.
function fichierDe(chemin, client, commun) {
  const dans = (dossier, relatif) => {
    const fichier = path.resolve(dossier, relatif);
    return fichier.startsWith(path.resolve(dossier) + path.sep) ? fichier : null;
  };
  // La page des exercices (« /exercices », « /js/… ») n'est plus dans la copie depuis le retrait de l'ancienne
  // appli (23/12/2026). Une copie fabriquée avant la cite encore : ses fichiers sont cherchés où ils étaient,
  // et, partis, ils font un écart (le jeu est à reconstruire).
  if (chemin === '/exercices') return path.join(client, 'index.html');
  if (chemin === '/style.css') return path.join(client, 'style.css');
  if (chemin.startsWith('/js/') || chemin.startsWith('/donnees/')) return dans(client, chemin.slice(1));
  if (chemin.startsWith('/commun/')) return dans(commun, chemin.slice('/commun/'.length));
  return undefined;
}

/**
 * Compare la copie du jeu aux fichiers de cette appli.
 * Reçoit : { dossierJeu (le dist/ du jeu), client (olympiade/client), commun (commun/) }.
 * Renvoie : { etat: 'sans-copie' } (pas de sw.js, ou sans liste) ;
 *           { etat: 'accord' | 'ecart', nombre, ecarts } : « nombre » fichiers de l'appli dans la
 *           copie, « ecarts » les adresses dont le fichier manque ou a changé, triées.
 */
export function verifierLaCopie({ dossierJeu, client, commun }) {
  let texte;
  try {
    texte = fs.readFileSync(path.join(dossierJeu, 'sw.js'), 'utf8');
  } catch {
    return { etat: 'sans-copie' };
  }
  const liste = lireLaListe(texte);
  if (liste === null) return { etat: 'sans-copie' };
  let nombre = 0;
  const ecarts = [];
  for (const { chemin, empreinte: attendue } of liste) {
    if (typeof chemin !== 'string') continue;
    const fichier = fichierDe(chemin, client, commun);
    if (fichier === undefined) continue;
    nombre += 1;
    let lue = null;
    try {
      if (fichier !== null) lue = empreinte(fs.readFileSync(fichier));
    } catch {
      lue = null;
    }
    if (lue !== attendue) ecarts.push(chemin);
  }
  return { etat: ecarts.length === 0 ? 'accord' : 'ecart', nombre, ecarts: ecarts.sort() };
}

// ── La version du jeu servi (la synchro pour un serveur intermittent, 20/12/2026) ──────────────
// Le serveur n'est allumé qu'un jour par semaine environ. L'appli installée le sonde (GET /api/etat,
// serveur.js) et compare la version qu'il sert à la sienne : si elle diffère, son service worker
// prépare la copie neuve. « npm run build » écrit cette version dans dist/version.json : la même que
// celle gravée dans le jeu (__VERSION_DU_JEU__, jeu-physique/vite.config.js), { date, commit }.
// La route est PUBLIQUE : on ne redit qu'une version de forme connue, jamais le fichier tel quel.
const DATE_DE_VERSION = /^\d{2}\/\d{2}$/;
const COMMIT = /^[0-9a-f]{7,40}$/;

/**
 * Lit la version du jeu servi.
 * Reçoit : le dossier dist/ du jeu, ou null (pas de jeu installé).
 * Renvoie : { date: "20/12", commit: "e314020" }, ou null (pas de jeu, pas de fichier, ou un fichier
 *           qui n'a pas la forme attendue).
 */
export function lireLaVersionDuJeu(dossierJeu) {
  if (!dossierJeu) return null;
  try {
    const { date, commit } = JSON.parse(fs.readFileSync(path.join(dossierJeu, 'version.json'), 'utf8'));
    if (typeof date !== 'string' || typeof commit !== 'string') return null;
    return DATE_DE_VERSION.test(date) && COMMIT.test(commit) ? { date, commit } : null;
  } catch {
    return null;
  }
}

/**
 * Lit l'index d'apparition écrit par l'assemblage du jeu (30/12/2026, visite guidée T5).
 * Reçoit : le dossier du jeu servi (dist), ou null.
 * Renvoie : { versions, apparitions, porteurs, nomsDesIles }, ou NULL s'il n'y en a pas, ou s'il
 *           est illisible. Null veut dire « je ne sais pas » : la planche se taira plutôt que de
 *           compter depuis le début du monde. Mieux muet que menteur.
 * Ne lève jamais : ni un jeu assemblé sans dépôt git, ni un fichier tronqué ne doivent faire
 * tomber la page du parent.
 */
export function lireLIndexDApparition(dossierJeu) {
  if (!dossierJeu) return null;
  try {
    const lu = JSON.parse(fs.readFileSync(path.join(dossierJeu, 'index-d-apparition.json'), 'utf8'));
    return Array.isArray(lu?.versions) ? lu : null;
  } catch {
    return null;
  }
}
