// Lit les lots, les contrôle contre la carte du dépôt, et dit tout ce qui cloche.
// Usage : node audits/catalogue-v3-v4/outils-valider.mjs [dépôt] [--proches]   (le dépôt : celui où se trouve ce fichier, par défaut)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
export const ICI = path.dirname(fileURLToPath(import.meta.url));
const donne = process.argv.slice(2).find((a) => !a.startsWith('--'));
export const DEPOT = path.resolve(donne ?? path.join(ICI, '..', '..'));
export const duDepot = (chemin) => import(pathToFileURL(path.join(DEPOT, chemin)).href);
const N = await duDepot('jeu-physique/src/notions/notions.js');
const V = await duDepot('jeu-physique/src/notions/vocabulaire.js');
const ORDRE = V.CYCLES.map((c) => c.cle);
const SORTES = ['objet', 'operation', 'loi', 'instrument'];
const DISC = { maths: 'maths', physique: 'physique', chimie: 'chimie' };
export function lire(fichier) {
  const lignes = fs.readFileSync(fichier, 'utf8').split('\n');
  const lot = { titre: '', sections: [] }; let sec = null;
  for (const brut of lignes) {
    const l = brut.trim(); if (!l) continue;
    if (l.startsWith('= ')) { lot.titre = l.slice(2); continue; }
    if (l.startsWith('# ')) { const [d, t] = l.slice(2).split('|').map((x) => x.trim()); sec = { discipline: d, titre: t, notions: [] }; lot.sections.push(sec); continue; }
    const c = l.split('|').map((x) => x.trim());
    if (c.length < 7) throw new Error('ligne incomplète : ' + l.slice(0, 60));
    const [cle, nom, domaine, cycle, avant, sorte, source, filieres = ''] = c;
    sec.notions.push({ cle, nom, domaine, cycle, avant: avant ? avant.split(',').map((x) => x.trim()) : [], sorte, source, filieres: filieres ? filieres.split(',').map((x) => x.trim()) : [], discipline: sec.discipline });
  }
  return lot;
}
export const LOTS = ['lotA-lycee-general.txt', 'lotB-physique-appliquee.txt', 'lotC-licence.txt'].map((f) => ({ fichier: f, ...lire(path.join(ICI, f)) }));
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const neuves = LOTS.flatMap((l) => l.sections.flatMap((s) => s.notions));
  const parCle = Object.fromEntries(neuves.map((n) => [n.cle, n]));
  const cycleDe = (k) => parCle[k]?.cycle ?? N.NOTIONS[k]?.cycle;
  const d = [];
  const vues = new Set();
  let versees = 0;
  for (const n of neuves) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.cle)) d.push(`${n.cle} : clé mal formée`);
    // Une fois le lot versé, la notion est sur la carte : elle doit alors y être telle que le lot la décrit.
    const surLaCarte = N.NOTIONS[n.cle];
    if (surLaCarte) {
      const pareil = surLaCarte.nom === n.nom && surLaCarte.domaine === n.domaine && surLaCarte.cycle === n.cycle && surLaCarte.discipline === n.discipline && JSON.stringify(surLaCarte.avant ?? []) === JSON.stringify(n.avant);
      if (!pareil) d.push(`${n.cle} : la carte et le lot ne disent pas la même chose`);
      else versees++;
    }
    if (vues.has(n.cle)) d.push(`${n.cle} : écrite deux fois`); vues.add(n.cle);
    if (!DISC[n.discipline]) d.push(`${n.cle} : discipline ${n.discipline}`);
    else if (!V.DOMAINES[n.discipline][n.domaine]) d.push(`${n.cle} : domaine inconnu ${n.domaine} en ${n.discipline}`);
    if (!ORDRE.includes(n.cycle)) d.push(`${n.cle} : cycle ${n.cycle}`);
    if (!n.nom || [...n.nom].length > 120) d.push(`${n.cle} : nom vide ou trop long (${[...n.nom].length})`);
    if (!SORTES.includes(n.sorte)) d.push(`${n.cle} : sorte ${n.sorte}`);
    if (n.avant.length > 3) d.push(`${n.cle} : plus de trois avant`);
    if (n.avant.length === 0) d.push(`${n.cle} : aucun avant`);
    for (const a of n.avant) {
      const c = cycleDe(a);
      if (!c) d.push(`${n.cle} : avant inconnu « ${a} »`);
      else if (ORDRE.indexOf(c) > ORDRE.indexOf(n.cycle)) d.push(`${n.cle} (${n.cycle}) suppose ${a} (${c}) : inversion`);
      if (a === n.cle) d.push(`${n.cle} : se cite`);
    }
  }
  // boucles parmi les neuves
  const etat = {}; const visiter = (k, ch) => { if (etat[k] === 2) return; if (etat[k] === 1) { d.push('boucle : ' + [...ch, k].join(' → ')); return; } etat[k] = 1; for (const a of parCle[k]?.avant ?? []) if (parCle[a]) visiter(a, [...ch, k]); etat[k] = 2; };
  for (const n of neuves) visiter(n.cle, []);
  // voisins de nom : mots communs avec une notion existante
  const mots = (s) => new Set(s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((m) => m.length > 4));
  const proches = [];
  if (process.argv.includes('--proches')) for (const n of neuves) { const m = mots(n.cle.replace(/-/g, ' ')); for (const e of N.LISTE) { if (e.cle === n.cle) continue; const me = mots(e.cle.replace(/-/g, ' ')); const com = [...m].filter((x) => me.has(x)); if (com.length >= 2 || (com.length === 1 && m.size === 1 && me.size === 1)) proches.push(`${n.cle} ~ ${e.cle} (${e.cycle})`); } }
  const compte = {}; for (const l of LOTS) for (const s of l.sections) for (const n of s.notions) { const k = l.fichier.slice(0, 4) + ' ' + n.discipline + ' ' + n.cycle; compte[k] = (compte[k] ?? 0) + 1; }
  console.log(Object.entries(compte).map(([k, v]) => k + ':' + v).join(' | '));
  console.log('notions des lots', neuves.length, '| déjà sur la carte, identiques', versees, '| défauts', d.length); for (const x of d) console.log('  ' + x);
  if (proches.length) console.log('proches :\n  ' + proches.join('\n  '));
  if (d.length) process.exitCode = 1;
}
