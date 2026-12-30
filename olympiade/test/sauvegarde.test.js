// test/sauvegarde.test.js — outils/sauvegarde.sh, essayé pour de vrai.
//
// Ce script est en shell, pas en JavaScript : on ne peut pas importer ses
// fonctions. On le LANCE donc, comme le ferait cron, sur des dossiers jetables
// créés pour l'essai, et on regarde ce qu'il a laissé sur le disque. Aucun de
// ces essais ne touche aux vraies données : tout vit dans le dossier temporaire
// du système, et tout est retiré à la fin.
import { test as essaiDeNode } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, '..', 'outils', 'sauvegarde.sh');
const QUARANTE_JOURS = 40 * 24 * 3600 * 1000;

// Le script est fait pour le serveur (Linux) : sous Windows, il n'y a pas de « sh » à lancer.
// Les essais de ce fichier y sont donc sautés ; ils tournent sur GitHub et sur le serveur.
// (16/12/2026, le travail sur le PC)
const SAUTER = process.platform === 'win32' ? 'sauvegarde.sh ne se lance que sous Linux' : false;
const test = (nom, essai) => essaiDeNode(nom, { skip: SAUTER }, essai);

/**
 * Prépare un dossier jetable, le prête à l'essai, puis le retire.
 * Reçoit : une fonction qui reçoit le chemin du dossier jetable.
 */
function dansUnDossierJetable(essai) {
  const jetable = fs.mkdtempSync(path.join(os.tmpdir(), 'sauvegarde-'));
  try {
    essai(jetable);
  } finally {
    fs.rmSync(jetable, { recursive: true, force: true });
  }
}

/**
 * Lance le script.
 * Reçoit : les variables DATA et SAUVEGARDES à lui donner, et le dossier d'où on le lance.
 * Renvoie : { code, sortie } — le code de fin (0 = réussi) et tout ce qu'il a écrit.
 */
function lancer(variables, depuis) {
  const env = { PATH: process.env.PATH, ...variables };
  const r = spawnSync('sh', [SCRIPT], { env, cwd: depuis, encoding: 'utf8' });
  return { code: r.status, sortie: r.stdout + r.stderr };
}

/** Fabrique un dossier de données qui ressemble à un vrai : un comptes.json, une progression. */
function fabriquerDesDonnees(dossier) {
  fs.mkdirSync(path.join(dossier, 'progression'), { recursive: true });
  fs.writeFileSync(path.join(dossier, 'comptes.json'), '[]');
  fs.writeFileSync(path.join(dossier, 'progression', 'essai.json'), '{}');
}

/** Vieillit un dossier : sa date de modification recule de quarante jours. */
function vieillir(dossier) {
  const avant = new Date(Date.now() - QUARANTE_JOURS);
  fs.utimesSync(dossier, avant, avant);
}

/** Le seul dossier au nom de date que le script vient de créer dans les copies. */
function leJourCopie(copies) {
  const jours = fs.readdirSync(copies).filter((nom) => /^\d{4}-\d{2}-\d{2}$/.test(nom));
  assert.equal(jours.length, 1, `un seul dossier daté attendu, trouvé : ${jours.join(', ')}`);
  return path.join(copies, jours[0]);
}

test('sauvegarde.sh : un dossier sans comptes.json est refusé, et rien n\'est créé', () => {
  dansUnDossierJetable((jetable) => {
    const data = path.join(jetable, 'data');
    const copies = path.join(jetable, 'copies');
    fs.mkdirSync(data);
    const r = lancer({ DATA: data, SAUVEGARDES: copies }, jetable);
    assert.equal(r.code, 1);
    assert.match(r.sortie, /Rien à sauvegarder/);
    assert.equal(fs.existsSync(copies), false);
  });
});

test('sauvegarde.sh : les données sont copiées dans un dossier au nom du jour', () => {
  dansUnDossierJetable((jetable) => {
    const data = path.join(jetable, 'data');
    const copies = path.join(jetable, 'copies');
    fabriquerDesDonnees(data);
    const r = lancer({ DATA: data, SAUVEGARDES: copies }, jetable);
    assert.equal(r.code, 0, r.sortie);
    const jour = leJourCopie(copies);
    assert.equal(fs.readFileSync(path.join(jour, 'comptes.json'), 'utf8'), '[]');
    assert.equal(fs.existsSync(path.join(jour, 'progression', 'essai.json')), true);
  });
});

test('sauvegarde.sh : un chemin relatif se lit depuis le dossier de celui qui lance le script', () => {
  dansUnDossierJetable((jetable) => {
    fabriquerDesDonnees(path.join(jetable, 'data'));
    // « DATA=data » lancé depuis le dossier jetable : ce sont SES données, pas
    // celles qui dorment à côté du script.
    const r = lancer({ DATA: 'data', SAUVEGARDES: 'copies' }, jetable);
    assert.equal(r.code, 0, r.sortie);
    const jour = leJourCopie(path.join(jetable, 'copies'));
    assert.equal(fs.existsSync(path.join(jour, 'comptes.json')), true);
  });
});

test('sauvegarde.sh : le ménage ne retire que les vieux dossiers au nom de date', () => {
  dansUnDossierJetable((jetable) => {
    const data = path.join(jetable, 'data');
    const copies = path.join(jetable, 'copies');
    fabriquerDesDonnees(data);
    // Trois dossiers dans les copies : une vieille sauvegarde, une récente, et
    // un vieux dossier qui n'a rien à voir (quelqu'un a rangé les copies dans
    // un dossier qui sert aussi à autre chose).
    const vieille = path.join(copies, '2026-01-01');
    const recente = path.join(copies, '2026-11-30');
    const autreChose = path.join(copies, 'photos-de-vacances');
    for (const d of [vieille, recente, autreChose]) {
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, 'fichier'), 'x');
    }
    vieillir(vieille);
    vieillir(autreChose);
    const r = lancer({ DATA: data, SAUVEGARDES: copies }, jetable);
    assert.equal(r.code, 0, r.sortie);
    assert.equal(fs.existsSync(vieille), false, 'la vieille sauvegarde devait partir');
    assert.equal(fs.existsSync(recente), true, 'la sauvegarde récente devait rester');
    assert.equal(fs.existsSync(path.join(autreChose, 'fichier')), true, 'un dossier qui n\'est pas une sauvegarde ne se supprime jamais');
  });
});

test('sauvegarde.sh : ranger les copies dans les données elles-mêmes est refusé', () => {
  dansUnDossierJetable((jetable) => {
    const data = path.join(jetable, 'data');
    fabriquerDesDonnees(data);
    // Copier un dossier dans lui-même ne peut pas finir : chaque copie contiendrait
    // la précédente. Le script doit le dire avant de commencer, pas s'arrêter au milieu.
    const dedans = lancer({ DATA: data, SAUVEGARDES: path.join(data, 'sauvegardes') }, jetable);
    assert.equal(dedans.code, 1);
    assert.match(dedans.sortie, /à l'intérieur/);
    assert.equal(fs.existsSync(path.join(data, 'sauvegardes')), false);
    const leMeme = lancer({ DATA: data, SAUVEGARDES: data }, jetable);
    assert.equal(leMeme.code, 1);
    assert.match(leMeme.sortie, /à l'intérieur/);
    assert.deepEqual(fs.readdirSync(data).sort(), ['comptes.json', 'progression']);
  });
});

test('sauvegarde.sh : TOUS les dossiers de données sont copiés, pas seulement ceux qu’on a en tête', () => {
  /*
    POURQUOI CET ESSAI EXISTE (30/12/2026, visite guidée T4). Le script copie « $source/. », donc
    tout — mais ce « tout » est une propriété de la façon dont il est écrit, et personne ne le
    vérifiait. Deux dossiers arrivés depuis méritent de la vérifier :

      · data/commentaires/ — les commentaires de relecture de Jérôme. C'est LA SEULE COPIE qui
        existe : rien d'autre ne les garde, ni le dépôt, ni une progression ;
      · data/parents/ — le repère de chaque parent.

    Si un jour le script passe à une liste de dossiers nommés un à un, cet essai tombera, et c'est
    exactement ce qu'on veut : un oubli silencieux coûterait des remarques et un repère.
  */
  dansUnDossierJetable((jetable) => {
    const data = path.join(jetable, 'data');
    const copies = path.join(jetable, 'copies');
    fabriquerDesDonnees(data);
    fs.mkdirSync(path.join(data, 'commentaires'), { recursive: true });
    fs.writeFileSync(path.join(data, 'commentaires', 'jerome.jsonl'), '{"sorte":"commentaire"}\n');
    fs.mkdirSync(path.join(data, 'parents'), { recursive: true });
    fs.writeFileSync(path.join(data, 'parents', 'jerome.json'), '{"vuJusquAuCommit":"e4e121a","nouveautesVues":[]}');
    const r = lancer({ DATA: data, SAUVEGARDES: copies }, jetable);
    assert.equal(r.code, 0, r.sortie);
    const jour = leJourCopie(copies);
    assert.equal(fs.readFileSync(path.join(jour, 'commentaires', 'jerome.jsonl'), 'utf8').trim(), '{"sorte":"commentaire"}');
    assert.equal(fs.existsSync(path.join(jour, 'parents', 'jerome.json')), true);
  });
});
