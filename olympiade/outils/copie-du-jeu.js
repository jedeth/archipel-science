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
