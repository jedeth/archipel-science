// commun/commentaires.test.js — la forme d'un commentaire, et la vie d'un fil (30/12/2026).
//
// Un commentaire n'est PAS un fait du jeu : « aLaFormeDUnFait » garde la porte de ce qu'un
// appareil d'enfant peut écrire dans le journal d'un enfant, et cette porte ne s'élargit pas
// pour loger une fonction de relecture. D'où un prédicat à part, ici.
//
// La vie d'un commentaire ne se récrit jamais : changer d'état, c'est AJOUTER une ligne qui
// désigne la première. L'état courant se calcule donc en relisant le fil, comme le suivi des
// compétences se calcule en rejouant l'historique : aucune vérité dupliquée.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMENTAIRE, LU, CHANGE, REGLE, TOUJOURS_PAS, SORTES_D_UNE_LIGNE,
  ETIQUETTES, LIBELLES_DES_ETIQUETTES, SIGNES_DU_TEXTE,
  aLaFormeDUnCommentaire, etatDuFil, filsDesLignes,
} from '../commun/commentaires.js';

// La ligne de la conception (§ 5.3), telle que le jeu l'écrira.
const LIGNE = {
  id: 'c1',
  quand: '2026-12-30T08:00:00.000Z',
  qui: 'test',
  appareil: 'a1',
  sorte: 'commentaire',
  sur: 'etape:ep1',
  etiquette: 'ambigu',
  texte: 'La consigne est ambiguë.',
  contexte: { gabarit: 'DOUBLE', graine: 1234 },
  repond_a: null,
};

/** Une réponse à LIGNE : pas d'étiquette, pas de contexte, et un « repond_a ». */
const reponse = (id, sorte, quand, repond_a = 'c1') => ({
  ...LIGNE, id, sorte, quand, repond_a, etiquette: null, contexte: null, texte: 'Vu.',
});

// ---- Les sortes et les étiquettes ---------------------------------------------------------

test('les cinq sortes d’une ligne, dans l’ordre de la conception', () => {
  assert.deepEqual(SORTES_D_UNE_LIGNE, [COMMENTAIRE, LU, CHANGE, REGLE, TOUJOURS_PAS]);
  assert.deepEqual(SORTES_D_UNE_LIGNE, ['commentaire', 'lu', 'change', 'regle', 'toujours-pas']);
});

test('les cinq étiquettes, et leur libellé', () => {
  assert.deepEqual(ETIQUETTES, ['ca-bloque', 'ambigu', 'il-manque', 'une-idee', 'c-est-bien']);
  for (const etiquette of ETIQUETTES) {
    assert.equal(typeof LIBELLES_DES_ETIQUETTES[etiquette], 'string', `${etiquette} doit avoir un libellé`);
  }
  assert.equal(LIBELLES_DES_ETIQUETTES['ca-bloque'], 'Ça bloque');
});

// ---- La forme d'une ligne -----------------------------------------------------------------

test('aLaFormeDUnCommentaire : la ligne de la conception passe', () => {
  assert.equal(aLaFormeDUnCommentaire(LIGNE), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: null }), true, 'hors exercice, pas de contexte');
});

test('aLaFormeDUnCommentaire : une réponse passe, sans étiquette', () => {
  assert.equal(aLaFormeDUnCommentaire(reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z')), true);
});

test('aLaFormeDUnCommentaire : « sur » n’est jamais null, et c’est un nom d’item', () => {
  // Sans « sur », un commentaire ne dit pas de quoi il parle : il est illisible d'emblée.
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sur: null }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sur: 'ile:parts' }), false, 'une sorte non déclarée');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sur: 'etape ep1' }), false);
});

test('aLaFormeDUnCommentaire : une sorte ou une étiquette inconnue est refusée', () => {
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sorte: 'fait' }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sorte: 'etape-traversee' }), false, 'pas une sorte de fait du jeu');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, etiquette: 'urgent' }), false);
});

test('aLaFormeDUnCommentaire : un commentaire porte une étiquette, une réponse n’en porte pas', () => {
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, etiquette: null }), false, 'un commentaire est étiqueté');
  assert.equal(aLaFormeDUnCommentaire({ ...reponse('c2', LU, LIGNE.quand), etiquette: 'ambigu' }), false,
    'une réponse n’est pas étiquetée : l’étiquette appartient au fil, pas à chaque ligne');
});

test('aLaFormeDUnCommentaire : le texte est plafonné à 400 signes', () => {
  assert.equal(SIGNES_DU_TEXTE, 400);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, texte: 'é'.repeat(400) }), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, texte: 'a'.repeat(401) }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, texte: '' }), false, 'un commentaire vide ne dit rien');
});

test('aLaFormeDUnCommentaire : le contexte n’accepte que les champs qui refont l’écran', () => {
  // Le contexte sert à REFAIRE l'écran, pas à le décrire : on refuse un champ inconnu, qui
  // serait le début d'une description, et chaque champ connu est typé.
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 'D', graine: 1, de_trop: 1 } }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 'D', graine: 1.5 } }), false, 'une graine est entière');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 3, graine: 1 } }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: [] }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: {} }), true, 'un contexte vide est permis');
});

test('aLaFormeDUnCommentaire : le gabarit et la graine vont ensemble, ou pas du tout', () => {
  // L'un sans l'autre ne refait aucun écran : c'est une demi-donnée, qui tromperait.
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 'D' } }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { graine: 1 } }), false);
});

test('le contexte porte la version du jeu, dedans comme hors d’un exercice (30/12/2026)', () => {
  // SANS ELLE, Jérôme vérifie un « change » sur une copie hors ligne pas encore remplacée
  // (hors-ligne.svelte.js laisse une version installée ATTENDRE la fermeture des pages) et
  // répond « toujours pas » à tort. C'est le tour de relecture perdu que ce champ évite.
  const version = { date: '2026-12-30', commit: 'abc1234' };
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { ...LIGNE.contexte, version } }), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { version } }), true, 'hors exercice aussi');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { version: 'abc1234' } }), false, 'une date et un commit');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { version: { commit: 'abc1234' } } }), false);
});

test('le contexte porte la taille de l’écran : « coupée en bas » ne se reproduit pas sans elle', () => {
  const ecran = { largeur: 390, hauteur: 844 };
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: ecran }), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { largeur: 390 } }), false, 'les deux, ou rien');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { ...ecran, largeur: 0 } }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { ...ecran, hauteur: 12.5 } }), false);
});

test('une ligne « change » porte la version où le changement est entré', () => {
  // Même champ, sens qui suit la sorte : pour un commentaire, la version qu'on JOUAIT ;
  // pour un « change », celle où la correction EST ENTRÉE. C'est ce que le bandeau compare
  // à la version qui tourne, pour dire « changé dans X, tu joues Y ».
  const change = { ...LIGNE, id: 'c2', sorte: 'change', etiquette: null, repond_a: 'c1',
    texte: 'Consigne récrite.', contexte: { version: { date: '2026-12-30', commit: 'def5678' } } };
  assert.equal(aLaFormeDUnCommentaire(change), true);
});

test('aLaFormeDUnCommentaire : « repond_a » vaut null ou un identifiant', () => {
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, repond_a: 'c0' }), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, repond_a: '' }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, repond_a: 3 }), false);
});

test('aLaFormeDUnCommentaire : un champ qui manque, un instant qui n’existe pas', () => {
  for (const champ of Object.keys(LIGNE)) {
    const ampute = { ...LIGNE };
    delete ampute[champ];
    assert.equal(aLaFormeDUnCommentaire(ampute), false, `sans « ${champ} », ce n’est pas un commentaire`);
  }
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, quand: '2026-02-30T08:00:00.000Z' }), false, 'le 30 février');
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, quand: '2026-12-30' }), false);
  assert.equal(aLaFormeDUnCommentaire(null), false);
  assert.equal(aLaFormeDUnCommentaire([LIGNE]), false);
});

test('aLaFormeDUnCommentaire n’accepte pas un fait du jeu, et réciproquement', () => {
  // Les deux portes restent distinctes : c'est l'anti-but du § 2.
  const fait = { id: 'f1', quand: LIGNE.quand, qui: 'come', appareil: 'a1', fait: 'etape-traversee', sur: 'ep1' };
  assert.equal(aLaFormeDUnCommentaire(fait), false);
});

// ---- La vie d'un fil ----------------------------------------------------------------------

test('etatDuFil : les quatre états', () => {
  assert.equal(etatDuFil([LIGNE]), 'ouvert');
  assert.equal(etatDuFil([LIGNE, reponse('c2', LU, '2026-12-30T09:00:00.000Z')]), 'lu');
  assert.equal(etatDuFil([LIGNE, reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z')]), 'attend-jerome');
  assert.equal(etatDuFil([LIGNE, reponse('c2', REGLE, '2026-12-30T09:00:00.000Z')]), 'regle');
  assert.equal(etatDuFil([]), 'ouvert', 'un fil vide attend encore');
});

test('etatDuFil : « toujours pas » rouvre le fil', () => {
  const lignes = [
    LIGNE,
    reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z'),
    reponse('c3', TOUJOURS_PAS, '2026-12-30T10:00:00.000Z'),
  ];
  assert.equal(etatDuFil(lignes), 'ouvert');
});

test('etatDuFil : l’ordre d’arrivée ne commande pas, c’est « quand » qui range', () => {
  // Deux appareils déposent dans le désordre : l'état ne doit pas dépendre de l'ordre du fichier.
  const tard = reponse('c3', REGLE, '2026-12-30T11:00:00.000Z');
  const tot = reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z');
  assert.equal(etatDuFil([LIGNE, tard, tot]), 'regle');
  assert.equal(etatDuFil([tard, tot, LIGNE]), 'regle');
});

test('filsDesLignes : un fil, son état, et depuis quand il attend', () => {
  const change = reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z');
  const fils = filsDesLignes([LIGNE, change]);
  assert.equal(fils.length, 1);
  assert.equal(fils[0].id, 'c1');
  assert.equal(fils[0].sur, 'etape:ep1');
  assert.equal(fils[0].etiquette, 'ambigu');
  assert.deepEqual(fils[0].contexte, { gabarit: 'DOUBLE', graine: 1234 });
  assert.equal(fils[0].etat, 'attend-jerome');
  assert.equal(fils[0].depuis, '2026-12-30T09:00:00.000Z');
  assert.deepEqual(fils[0].lignes.map((l) => l.id), ['c1', 'c2']);
});

test('filsDesLignes : une réponse à une réponse remonte jusqu’à la racine', () => {
  const change = reponse('c2', CHANGE, '2026-12-30T09:00:00.000Z');
  const regle = reponse('c3', REGLE, '2026-12-30T10:00:00.000Z', 'c2');
  const fils = filsDesLignes([LIGNE, change, regle]);
  assert.equal(fils.length, 1, 'un seul fil : c3 répond à c2, qui répond à c1');
  assert.equal(fils[0].etat, 'regle');
});

test('filsDesLignes : les fils sont rangés du plus ancien au plus récent', () => {
  const second = { ...LIGNE, id: 'd1', quand: '2026-12-31T08:00:00.000Z', sur: 'carte:distributivite' };
  assert.deepEqual(filsDesLignes([second, LIGNE]).map((f) => f.id), ['c1', 'd1']);
});

test('filsDesLignes : un « repond_a » qui ne désigne rien fait son propre fil', () => {
  // La ligne orpheline n'est pas perdue : un fichier remis d'une sauvegarde plus ancienne
  // peut très bien contenir une réponse dont la racine manque.
  const orpheline = reponse('c9', REGLE, '2026-12-30T12:00:00.000Z', 'jamais-vu');
  const fils = filsDesLignes([orpheline]);
  assert.equal(fils.length, 1);
  assert.equal(fils[0].id, 'c9');
  assert.equal(fils[0].etat, 'regle');
});

test('filsDesLignes : deux lignes qui se répondent ne font pas boucler', () => {
  const a = { ...LIGNE, id: 'a', repond_a: 'b' };
  const b = { ...LIGNE, id: 'b', repond_a: 'a', quand: '2026-12-30T09:00:00.000Z' };
  let fils;
  assert.doesNotThrow(() => { fils = filsDesLignes([a, b]); });
  // Aucune ligne n'est perdue : chacune se retrouve dans un fil.
  const vues = fils.flatMap((f) => f.lignes.map((l) => l.id)).sort();
  assert.deepEqual(vues, ['a', 'b']);
});

test('filsDesLignes : une ligne abîmée ne fait pas tomber les autres', () => {
  const fils = filsDesLignes([LIGNE, null, { id: 'bof' }, undefined]);
  assert.equal(fils.length, 1);
  assert.equal(fils[0].id, 'c1');
});
