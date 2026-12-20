// La copie hors ligne du jeu et l'appli viennent-elles du même commit ? (route A, relecture de H1)
// Le service worker du jeu (dist/sw.js) porte l'empreinte de chaque fichier de la page des
// exercices. Si l'appli est reconstruite sans que le jeu soit recompilé, les appareils rattachés
// restent sur l'ancienne page des exercices : le serveur le dit à son démarrage.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { lireLaListe, lireLaVersionDuJeu, verifierLaCopie } from '../outils/copie-du-jeu.js';

const empreinte = (texte) => createHash('sha256').update(texte).digest('hex').slice(0, 16);
let dossier;
const ecrire = (chemin, texte) => {
  fs.mkdirSync(path.dirname(path.join(dossier, chemin)), { recursive: true });
  fs.writeFileSync(path.join(dossier, chemin), texte);
};
const swAvec = (liste) => `/* fabriqué */\nconst VERSION = "abc";\nconst LISTE = ${JSON.stringify(liste)};\n\nconst INTERDITES = [];\n`;
const dossiers = () => ({ dossierJeu: path.join(dossier, 'dist'), client: path.join(dossier, 'client'), commun: path.join(dossier, 'commun') });

before(() => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'copie-du-jeu-'));
  ecrire('client/index.html', '<html>ex</html>');
  ecrire('client/style.css', 'body{}');
  ecrire('client/js/interface.js', 'export {}');
  ecrire('client/donnees/gestes.js', 'export {}');
  ecrire('commun/journal.js', 'export const j = 1;');
});
after(() => fs.rmSync(dossier, { recursive: true, force: true }));

const LISTE_JUSTE = () => [
  { chemin: '/commun/journal.js', empreinte: empreinte('export const j = 1;') },
  { chemin: '/donnees/gestes.js', empreinte: empreinte('export {}') },
  { chemin: '/exercices', empreinte: empreinte('<html>ex</html>') },
  { chemin: '/jeu-physique/index.html', empreinte: 'peu-importe' },
  { chemin: '/js/interface.js', empreinte: empreinte('export {}') },
  { chemin: '/style.css', empreinte: empreinte('body{}') },
];

test('lireLaListe : la liste du service worker fabriqué, ou null', () => {
  assert.deepEqual(lireLaListe(swAvec([{ chemin: '/exercices', empreinte: 'x' }])), [{ chemin: '/exercices', empreinte: 'x' }]);
  assert.equal(lireLaListe('self.addEventListener("fetch", () => {});'), null);
  assert.equal(lireLaListe('const LISTE = [pas du json];'), null);
});

test('verifierLaCopie : sans service worker, rien à vérifier', () => {
  assert.deepEqual(verifierLaCopie(dossiers()), { etat: 'sans-copie' });
});

test('verifierLaCopie : le jeu et l’appli s’accordent (les fichiers du jeu ne sont pas regardés)', () => {
  ecrire('dist/sw.js', swAvec(LISTE_JUSTE()));
  assert.deepEqual(verifierLaCopie(dossiers()), { etat: 'accord', nombre: 5, ecarts: [] });
});

test('verifierLaCopie : un fichier de l’appli changé ou absent est un écart', () => {
  const liste = LISTE_JUSTE();
  liste.find((f) => f.chemin === '/js/interface.js').empreinte = 'ancienne';
  liste.push({ chemin: '/js/disparu.js', empreinte: 'x' });
  ecrire('dist/sw.js', swAvec(liste));
  assert.deepEqual(verifierLaCopie(dossiers()), { etat: 'ecart', nombre: 6, ecarts: ['/js/disparu.js', '/js/interface.js'] });
});

test('verifierLaCopie : une adresse qui sortirait des dossiers est un écart, jamais lue', () => {
  // Avec la vraie empreinte du fichier atteint en sortant : seule la garde en fait un écart.
  ecrire('secret', 'chut');
  ecrire('dist/sw.js', swAvec([{ chemin: '/js/../../secret', empreinte: empreinte('chut') }, { chemin: '/commun/../client/index.html', empreinte: empreinte('<html>ex</html>') }]));
  assert.deepEqual(verifierLaCopie(dossiers()).ecarts, ['/commun/../client/index.html', '/js/../../secret']);
});

// La version du jeu servi (la synchro pour un serveur intermittent, 20/12/2026) : la route publique
// /api/etat la redit. Seule une version de forme connue sort ; tout le reste vaut « inconnue ».
test('lireLaVersionDuJeu : la version écrite par le build, ou null', () => {
  assert.equal(lireLaVersionDuJeu(null), null);
  const dist = path.join(dossier, 'dist-version');
  fs.mkdirSync(dist, { recursive: true });
  assert.equal(lireLaVersionDuJeu(dist), null, 'pas de fichier');
  const versionJson = path.join(dist, 'version.json');
  fs.writeFileSync(versionJson, JSON.stringify({ date: '20/12', commit: 'e314020' }));
  assert.deepEqual(lireLaVersionDuJeu(dist), { date: '20/12', commit: 'e314020' });
  // Un champ de plus n'est pas redit.
  fs.writeFileSync(versionJson, JSON.stringify({ date: '20/12', commit: 'e314020', secret: 'non' }));
  assert.deepEqual(lireLaVersionDuJeu(dist), { date: '20/12', commit: 'e314020' });
  for (const abime of ['pas du json', 'null', '[]', JSON.stringify({ date: '20/12' }), JSON.stringify({ date: '2026-12-20', commit: 'e314020' }), JSON.stringify({ date: '20/12', commit: '<script>' }), JSON.stringify({ date: 2012, commit: 'e314020' })]) {
    fs.writeFileSync(versionJson, abime);
    assert.equal(lireLaVersionDuJeu(dist), null, abime);
  }
});
