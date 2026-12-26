// Verse les trois lots dans une copie du dépôt : talons.js, sortes.js, filieres.js.
// Usage : node audits/catalogue-v3-v4/outils-appliquer.mjs [dépôt]
import fs from 'fs';
// Déjà fait dans la branche du 24/12 : l'outil refuse de verser deux fois. Il reste ici pour montrer comment les lots sont entrés.
import path from 'path';
import { LOTS, DEPOT, ICI } from './outils-valider.mjs';
const D = path.join(DEPOT, 'jeu-physique', 'src', 'notions') + path.sep;
if (fs.readFileSync(D + 'talons.js', 'utf8').includes('"produit-cartesien"')) { console.log('Le catalogue est déjà dans talons.js : rien à faire.'); process.exit(0); }
const q = (s) => JSON.stringify(s);
const DATE = '24/12/2026';

// ---- talons.js
let t = fs.readFileSync(D + 'talons.js', 'utf8');
const TETE = { maths: 'export const TALONS_MATHS = [', physique: 'export const TALONS_PHYSIQUE = [', chimie: 'export const TALONS_CHIMIE = [' };
for (const disc of ['chimie', 'physique', 'maths']) {   // de la fin vers le début : les positions restent justes
  let bloc = '';
  for (const lot of LOTS) {
    const secs = lot.sections.filter((s) => s.discipline === disc && s.notions.length);
    if (!secs.length) continue;
    bloc += `\n  // ======== ${lot.titre.split(' : ')[0]} (catalogue de claude.ai du ${DATE}, à la demande de Jérôme) ========\n`;
    for (const s of secs) {
      bloc += `  // ---- ${s.titre}\n`;
      for (const n of s.notions) bloc += `  [${q(n.cle)}, ${q(n.nom)}, ${q(n.domaine)}, ${q(n.cycle)}, [${n.avant.map(q).join(', ')}]],\n  //   ${n.sorte === 'operation' ? 'opération' : n.sorte} · ${n.source}\n`;
    }
  }
  const debut = t.indexOf(TETE[disc]); if (debut < 0) throw new Error('tableau introuvable : ' + disc);
  const fin = t.indexOf('\n];', debut); if (fin < 0) throw new Error('fin introuvable : ' + disc);
  t = t.slice(0, fin) + '\n' + bloc.replace(/\n$/, '') + t.slice(fin);
}
const REPERE = '  Le format est celui de maths.js';
if (!t.includes(REPERE)) throw new Error('repère de l\'en-tête introuvable');
const total = LOTS.flatMap((l) => l.sections.flatMap((s) => s.notions)).length;
const par = (f) => LOTS.find((l) => l.fichier.startsWith(f)).sections.flatMap((s) => s.notions).length;
t = t.replace(REPERE, `  Le ${DATE}, à la demande de Jérôme, claude.ai verse le catalogue de la V3 et de la V4 : ${total} talons de plus.\n  V3 : le lycée général complété sur les programmes de maths parus le 2 avril 2026 (${par('lotA')} talons), et la physique appliquée des\n  voies professionnelle et technologique (${par('lotB')}). V4 : de la terminale à la licence (${par('lotC')}). Rien n'est joué :\n  ce sont des talons. Les sources et les choix sont dans audits/V3-CATALOGUE-DES-NOTIONS.md et audits/V4-OCEAN-DES-NOTIONS.md.\n\n` + REPERE);
fs.writeFileSync(D + 'talons.js', t);

// ---- sortes.js
let s = fs.readFileSync(D + 'sortes.js', 'utf8');
const parSorte = { objet: [], operation: [], loi: [], instrument: [] };
for (const lot of LOTS) for (const sec of lot.sections) for (const n of sec.notions) parSorte[n.sorte].push(n.cle);
const lignes = (cles) => { const out = []; for (let i = 0; i < cles.length; i += 6) out.push('    ' + cles.slice(i, i + 6).map(q).join(', ') + ','); return out.join('\n'); };
const blocSortes = `// ---- Le catalogue de la V3 et de la V4 (${DATE}) : les talons du lycée complété, de la physique appliquée et de\n// la licence. Écrits à part pour ne rien déplacer dans les listes d'au-dessus ; l'essai vérifie toujours qu'une clé\n// n'est rangée qu'une fois.\nconst SORTES_DU_CATALOGUE_V3_V4 = {\n${Object.entries(parSorte).map(([k, v]) => `  ${k}: [\n${lignes(v)}\n  ],`).join('\n')}\n};\nfor (const [sorte, cles] of Object.entries(SORTES_DU_CATALOGUE_V3_V4)) PAR_SORTE[sorte].push(...cles);\n\n`;
const REPERE_S = '// La table inverse : clé → sorte.';
if (!s.includes(REPERE_S)) throw new Error('repère de sortes.js introuvable');
s = s.replace(REPERE_S, blocSortes + REPERE_S);
fs.writeFileSync(D + 'sortes.js', s);

// ---- filieres.js
let f = fs.readFileSync(D + 'filieres.js', 'utf8');
const NEUVES = `  // ---- ajoutées le ${DATE} avec le catalogue de la V3 (programmes de physique-chimie lus ce jour-là)
  "bac-pro-g4": { nom: "Bac pro, groupement 4", quoi: "optique lunetterie, photographie, microtechniques, communication visuelle, produits imprimés", sortie: "Tle" },
  "bac-pro-g5": { nom: "Bac pro, groupement 5", quoi: "procédés de la chimie et de l'eau, bio-industries, plastiques et composites, esthétique, coiffure, hygiène et stérilisation, traitements des matériaux", sortie: "Tle" },
  "cap": { nom: "CAP", quoi: "programme de physique-chimie de 2019, commun aux spécialités : sécurité, électricité, mécanique, chimie, acoustique, thermique", sortie: "2de" },
  "stl": { nom: "STL", quoi: "sciences et technologies de laboratoire : physique-chimie et mathématiques, sciences physiques et chimiques en laboratoire (2019)", sortie: "Tle" },
  "st2s": { nom: "ST2S", quoi: "sciences et technologies de la santé et du social : physique-chimie pour la santé (2019)", sortie: "Tle" },
  "std2a": { nom: "STD2A", quoi: "sciences et technologies du design et des arts appliqués : les matériaux, la lumière, la couleur, l'image (2019)", sortie: "Tle" },
  "sthr": { nom: "STHR", quoi: "sciences et technologies de l'hôtellerie et de la restauration : l'enseignement scientifique alimentation-environnement", sortie: "Tle" },
  "stav": { nom: "STAV", quoi: "sciences et technologies de l'agronomie et du vivant (enseignement agricole)", sortie: "Tle" },
  // ---- la physique des enseignements techniques, par famille de métiers (bac pro, CAP, brevets professionnels)
  "pro-vehicules": { nom: "Métiers des véhicules", quoi: "maintenance des véhicules et des matériels, carrosserie", sortie: "Tle" },
  "pro-aeronautique": { nom: "Métiers de l'aéronautique", quoi: "bac pro aéronautique et aviation générale, brevet d'initiation aéronautique", sortie: "Tle" },
  "pro-energetique": { nom: "Métiers du froid et de l'énergie", quoi: "froid et conditionnement de l'air, installation et maintenance des systèmes énergétiques et climatiques", sortie: "Tle" },
  "pro-batiment": { nom: "Métiers du bâtiment", quoi: "gros œuvre, bois, finition, travaux publics, géomètre-topographe", sortie: "Tle" },
  "pro-productique": { nom: "Métiers de la production mécanique", quoi: "usinage, chaudronnerie, soudage, fonderie, plasturgie, microtechniques", sortie: "Tle" },
  "pro-electricite": { nom: "Métiers de l'électricité", quoi: "l'enseignement professionnel de MELEC et des systèmes numériques, au-delà du programme de physique-chimie", sortie: "Tle" },
  "pro-image-son": { nom: "Métiers de l'image et du son", quoi: "optique lunetterie, photographie, audiovisuel", sortie: "Tle" },
  "pro-sante-beaute": { nom: "Métiers du soin et de la beauté", quoi: "accompagnement, soins et services à la personne ; esthétique, coiffure ; hygiène et stérilisation", sortie: "Tle" },
  "pro-alimentation": { nom: "Métiers de bouche", quoi: "cuisine, boulangerie-pâtisserie, bio-industries de transformation", sortie: "Tle" },
  "pro-agricole": { nom: "Métiers de l'agriculture", quoi: "bacs professionnels de l'enseignement agricole", sortie: "Tle" },
  "pro-maritime": { nom: "Métiers de la mer", quoi: "bacs professionnels maritimes, maintenance nautique, transport fluvial", sortie: "Tle" },
  "pro-transport": { nom: "Métiers du transport", quoi: "conducteur transport routier marchandises, logistique", sortie: "Tle" },
  "pro-securite": { nom: "Métiers de la sécurité", quoi: "métiers de la sécurité, sapeurs-pompiers", sortie: "Tle" },
`;
const finFilieres = f.indexOf('\n};', f.indexOf('export const FILIERES = {'));
f = f.slice(0, finFilieres) + '\n' + NEUVES.replace(/\n$/, '') + f.slice(finFilieres);
const ajouts = {};
const poser = (cle, fil) => { (ajouts[cle] ??= new Set()).add(fil); };
for (const lot of LOTS) for (const sec of lot.sections) for (const n of sec.notions) for (const x of n.filieres) poser(n.cle, x);
for (const l of fs.readFileSync(path.join(ICI, 'filieres-des-notions-existantes.txt'), 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue;
  const [fil, cles] = l.split(':'); for (const c of cles.split(',').map((x) => x.trim()).filter(Boolean)) poser(c, fil.trim());
}
const blocAjouts = `\n// ---- le catalogue de la V3 (${DATE}) : les filières des talons neufs, et les filières neuves (STL, ST2S, STD2A, CAP,\n// groupements 4 et 5, familles de métiers) posées sur les notions qui étaient déjà là.\nconst AJOUTS_V3 = {\n${Object.entries(ajouts).map(([c, v]) => `  ${q(c)}: [${[...v].map(q).join(', ')}],`).join('\n')}\n};\nfor (const [cle, f] of Object.entries(AJOUTS_V3)) {\n  OU_SE_RETROUVE[cle] = [...new Set([...(OU_SE_RETROUVE[cle] ?? []), ...f])];\n}\n`;
const REPERE_F = '\nexport const filieresDeLaNotion';
if (!f.includes(REPERE_F)) throw new Error('repère de filieres.js introuvable');
f = f.replace(REPERE_F, blocAjouts + REPERE_F);
fs.writeFileSync(D + 'filieres.js', f);
console.log('versé :', total, 'talons ;', Object.keys(ajouts).length, 'notions reçoivent une filière');
