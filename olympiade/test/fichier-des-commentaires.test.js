// test/fichier-des-commentaires.test.js — le fichier des commentaires de relecture (30/12/2026).
//
// Le pendant de journal-du-jeu.js, mais BEAUCOUP plus simple : ni rattachement d'appareil, ni
// négociation de curseur. On n'écrit qu'à la fin du fichier ; changer d'état, c'est ajouter une
// ligne. Le fichier est à part de data/journal/ — c'est ce qui fait que « Tout effacer » ne le
// touche pas, que la page du parent ne l'affiche pas, et que le plafond du journal n'est pas
// entamé.
//
// L'essai du « plus gros commentaire possible » compte autant que les autres : la conception
// affirme que 400 signes de texte et un contexte tiennent sous les 1 000 signes du serveur. On
// le VÉRIFIE ici plutôt que de s'en remettre à cette phrase.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ENTETE_DES_COMMENTAIRES, LIGNES_PAR_ENVOI, OCTETS_PAR_FICHIER, SIGNES_PAR_LIGNE, CHAMPS_PAR_LIGNE,
  raisonDuRefus, erreurDeLEnvoi, lireLeFichier, deposer, tousLesFils,
} from '../outils/fichier-des-commentaires.js';
import { SORTES_D_UNE_LIGNE } from '../../commun/commentaires.js';

const RECU = '2026-12-30T08:00:05.000Z';
const PLUS_TARD = '2026-12-30T09:00:00.000Z';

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

const reponse = (id, sorte, quand, repond_a = 'c1') => ({
  ...LIGNE, id, sorte, quand, repond_a, etiquette: null, contexte: null, texte: 'Vu.',
});

/** Le texte d'un fichier qui contient ces lignes, comme deposer l'aurait écrit. */
const fichierAvec = (...lignes) => lignes.map((l) => JSON.stringify({ ...l, recu: RECU })).join('\n') + '\n';

// ---- Ce qu'on refuse ----------------------------------------------------------------------

test('raisonDuRefus : une ligne bien formée passe', () => {
  assert.equal(raisonDuRefus(LIGNE, 'test'), null);
  assert.equal(raisonDuRefus({ ...LIGNE, qui: null }, 'test'), null, 'le serveur y mettra le compte');
});

test('raisonDuRefus : « autre » quand la ligne porte le nom d’un autre compte', () => {
  assert.equal(raisonDuRefus({ ...LIGNE, qui: 'come' }, 'test'), 'autre');
});

test('raisonDuRefus : « forme » pour ce qui n’est pas un commentaire', () => {
  assert.equal(raisonDuRefus({ ...LIGNE, sur: null }, 'test'), 'forme');
  assert.equal(raisonDuRefus({ ...LIGNE, sorte: 'etape-traversee' }, 'test'), 'forme');
  assert.equal(raisonDuRefus('bonjour', 'test'), 'forme');
  assert.equal(raisonDuRefus(null, 'test'), 'forme');
  assert.equal(raisonDuRefus([LIGNE], 'test'), 'forme');
});

test('raisonDuRefus : « champs » pour un champ de trop ou mal nommé', () => {
  const trop = { ...LIGNE };
  for (let i = 0; i < CHAMPS_PAR_LIGNE; i += 1) trop[`champ${i}`] = 1;
  assert.equal(raisonDuRefus(trop, 'test'), 'champs');
  assert.equal(raisonDuRefus({ ...LIGNE, 'Champ-Bizarre': 1 }, 'test'), 'champs');
});

test('le plus gros commentaire possible tient sous les plafonds (§ 5.3)', () => {
  // 400 signes accentués (deux octets chacun), le plus long contexte plausible, les dix champs,
  // un identifiant et un appareil de 64 signes : la ligne doit rester sous SIGNES_PAR_LIGNE et
  // sous CHAMPS_PAR_LIGNE une fois que deposer y aura ajouté « recu ».
  const gros = {
    id: 'i'.repeat(64),
    quand: '2026-12-30T08:00:00.000Z',
    qui: 'test',
    appareil: 'a'.repeat(64),
    sorte: 'commentaire',
    sur: `figure:${'k'.repeat(64)}`,
    etiquette: 'ca-bloque',
    texte: 'é'.repeat(400),
    contexte: { gabarit: 'IR_CARRE_PLUS_DEUX_AB_PLUS_B_CARRE', graine: 2147483647 },
    repond_a: 'r'.repeat(64),
  };
  assert.equal(raisonDuRefus(gros, 'test'), null, 'le plus gros commentaire doit passer');
  const rangee = JSON.stringify({ ...gros, qui: 'test', recu: RECU });
  assert.ok(rangee.length <= SIGNES_PAR_LIGNE, `la ligne rangée pèse ${rangee.length} signes, plafond ${SIGNES_PAR_LIGNE}`);
  assert.ok(Object.keys(JSON.parse(rangee)).length <= CHAMPS_PAR_LIGNE, 'onze champs, plafond douze');
});

test('raisonDuRefus : « poids » au-delà de SIGNES_PAR_LIGNE', () => {
  // La forme plafonne le texte (400) et la clé d'un item (64), mais PAS le gabarit du
  // contexte : c'est le poids total qui borne la ligne, et c'est lui qui protège le fichier.
  // Une ligne bien formée mais démesurée doit donc être refusée pour son poids, pas sa forme.
  const lourde = { ...LIGNE, texte: 'é'.repeat(400), contexte: { gabarit: 'G'.repeat(2000), graine: 1 } };
  assert.ok(JSON.stringify(lourde).length > SIGNES_PAR_LIGNE, 'l’essai doit bien dépasser le plafond');
  assert.equal(raisonDuRefus(lourde, 'test'), 'poids');
  // Juste en dessous du plafond, la même ligne passe : le refus vient du poids, de rien d'autre.
  const justeEnDessous = { ...LIGNE, texte: 'a'.repeat(400), contexte: { gabarit: 'G'.repeat(300), graine: 1 } };
  assert.ok(JSON.stringify(justeEnDessous).length <= SIGNES_PAR_LIGNE);
  assert.equal(raisonDuRefus(justeEnDessous, 'test'), null);
});

test('erreurDeLEnvoi : la forme { lignes }, cinquante au plus', () => {
  assert.equal(erreurDeLEnvoi({ lignes: [LIGNE] }), null);
  assert.equal(erreurDeLEnvoi({ lignes: [] }), null);
  assert.match(erreurDeLEnvoi({}), /lignes/);
  assert.match(erreurDeLEnvoi({ lignes: 'une' }), /lignes/);
  assert.match(erreurDeLEnvoi(null), /lignes/);
  assert.match(erreurDeLEnvoi({ lignes: new Array(LIGNES_PAR_ENVOI + 1).fill(LIGNE) }), new RegExp(String(LIGNES_PAR_ENVOI)));
  assert.equal(LIGNES_PAR_ENVOI, 50);
});

test('l’en-tête porte le nom attendu', () => {
  assert.equal(ENTETE_DES_COMMENTAIRES, 'X-Commentaires-Compte');
});

// ---- Lire le fichier ----------------------------------------------------------------------

test('lireLeFichier : une ligne abîmée garde sa case', () => {
  // Le rang d'une ligne ne change jamais : c'est ce qui permet de relire un fichier dont une
  // écriture a été coupée net sans décaler tout ce qui suit.
  const texte = `${JSON.stringify(LIGNE)}\nceci n'est pas du JSON\n${JSON.stringify(reponse('c2', 'lu', PLUS_TARD))}\n`;
  const lignes = lireLeFichier(texte);
  assert.equal(lignes.length, 3);
  assert.equal(lignes[0].id, 'c1');
  assert.equal(lignes[1], null);
  assert.equal(lignes[2].id, 'c2');
  assert.deepEqual(lireLeFichier(''), []);
});

// ---- Déposer ------------------------------------------------------------------------------

test('deposer : une ligne neuve s’ajoute à la fin, avec « qui » et « recu »', () => {
  const depot = deposer('', [{ ...LIGNE, qui: null }], 'test', RECU);
  assert.equal(depot.recus, 1);
  assert.equal(depot.connus, 0);
  assert.equal(depot.refuses, 0);
  assert.equal(depot.plein, false);
  const rangee = JSON.parse(depot.ajout.trim());
  assert.equal(rangee.qui, 'test', 'une ligne sans nom reçoit celui du compte connecté');
  assert.equal(rangee.recu, RECU);
  assert.equal(rangee.id, 'c1');
  assert.ok(depot.ajout.endsWith('\n'));
});

test('deposer : le même commentaire deux fois — connu, et le fichier ne grossit pas', () => {
  // Deux appareils, ou un envoi rejoué après une coupure : l'identifiant reconnaît le doublon.
  const premier = deposer('', [LIGNE], 'test', RECU);
  const second = deposer(premier.ajout, [LIGNE], 'test', PLUS_TARD);
  assert.equal(second.recus, 0);
  assert.equal(second.connus, 1);
  assert.equal(second.ajout, '', 'rien n’est réécrit');
});

test('deposer : une ligne refusée ne fait pas tomber les autres', () => {
  const depot = deposer('', [{ ...LIGNE, sur: null }, reponse('c2', 'regle', PLUS_TARD)], 'test', RECU);
  assert.equal(depot.refuses, 1);
  assert.equal(depot.recus, 1);
  assert.equal(JSON.parse(depot.ajout.trim()).id, 'c2');
});

test('deposer : « recu » est toujours celui du serveur, jamais celui de la page', () => {
  const depot = deposer('', [{ ...LIGNE, recu: '1999-01-01T00:00:00.000Z' }], 'test', RECU);
  // Le « recu » annoncé par la page compte comme un champ de plus : la ligne en a onze, ce qui
  // reste sous le plafond, et le serveur repose le sien.
  assert.equal(JSON.parse(depot.ajout.trim()).recu, RECU);
});

test('deposer : un fichier qui ne finit pas par un retour à la ligne est refermé d’abord', () => {
  // Une écriture coupée net : la ligne coupée restera abîmée, la nôtre sera lisible.
  const coupe = `${JSON.stringify(LIGNE)}\n{"id":"c2","sorte":"com`;
  // Ici c'est l'outil de session qui dépose (un « lu ») : il annonce ses sortes. L'essai porte
  // sur le retour à la ligne, pas sur le droit d'écrire cette sorte-là.
  const depot = deposer(coupe, [reponse('c3', 'lu', PLUS_TARD)], 'test', RECU, SORTES_D_UNE_LIGNE);
  assert.ok(depot.ajout.startsWith('\n'));
  const lignes = lireLeFichier(coupe + depot.ajout);
  assert.equal(lignes.length, 3);
  assert.equal(lignes[1], null, 'la ligne coupée reste abîmée');
  assert.equal(lignes[2].id, 'c3', 'la nôtre est lisible');
});

test('le fichier plein : les lignes neuves sont refusées et « plein » est vrai', () => {
  // Le plafond protège le disque ; au-delà, on refuse plutôt que de grossir sans fin.
  const presquePlein = 'x'.repeat(OCTETS_PAR_FICHIER - 10);
  const depot = deposer(presquePlein, [LIGNE], 'test', RECU);
  assert.equal(depot.recus, 0);
  assert.equal(depot.refuses, 1);
  assert.equal(depot.plein, true);
  assert.equal(depot.ajout, '');
});

test('deposer : le poids se compte en octets, pas en signes', () => {
  // « é » pèse deux octets : un plafond compté en signes laisserait le fichier déborder.
  const accents = { ...LIGNE, texte: 'é'.repeat(300) };
  const presquePlein = 'x'.repeat(OCTETS_PAR_FICHIER - 500);
  const depot = deposer(presquePlein, [accents], 'test', RECU);
  assert.equal(depot.plein, true, '300 « é » pèsent 600 octets : ils n’entrent pas dans 500');
});

// ---- Ce que les routes lisent ---------------------------------------------------------------

test('tousLesFils : les fils, leur état, et ce que le fichier pèse', () => {
  const texte = fichierAvec(LIGNE, reponse('c2', 'change', PLUS_TARD));
  const lu = tousLesFils(texte);
  assert.equal(lu.lignes, 2);
  assert.equal(lu.illisibles, 0);
  assert.equal(lu.plein, false);
  assert.equal(lu.fils.length, 1);
  assert.equal(lu.fils[0].etat, 'attend-jerome');
});

test('tousLesFils : les fils ouverts d’abord, puis les autres', () => {
  // Jérôme et Claude Code lisent tous les deux cette liste : ce qui attend vient en tête.
  const regle = { ...LIGNE, id: 'a1', quand: '2026-12-28T08:00:00.000Z', sur: 'carte:distributivite' };
  const ouvert = { ...LIGNE, id: 'b1', quand: '2026-12-29T08:00:00.000Z', sur: 'etape:ep2' };
  const attend = { ...LIGNE, id: 'd1', quand: '2026-12-30T08:00:00.000Z', sur: 'ecran:ma-seance' };
  const texte = fichierAvec(
    regle, { ...reponse('a2', 'regle', '2026-12-28T09:00:00.000Z', 'a1') },
    ouvert,
    attend, { ...reponse('d2', 'change', '2026-12-30T09:00:00.000Z', 'd1') },
  );
  const fils = tousLesFils(texte).fils;
  assert.deepEqual(fils.map((f) => f.id), ['b1', 'd1', 'a1']);
  assert.deepEqual(fils.map((f) => f.etat), ['ouvert', 'attend-jerome', 'regle']);
});

test('tousLesFils : les lignes abîmées sont comptées, pas cachées', () => {
  const texte = `${JSON.stringify({ ...LIGNE, recu: RECU })}\nbrr\n`;
  const lu = tousLesFils(texte);
  assert.equal(lu.lignes, 2);
  assert.equal(lu.illisibles, 1);
  assert.equal(lu.fils.length, 1);
});

test('tousLesFils : « plein » prévient avant que le fichier ne refuse tout', () => {
  assert.equal(tousLesFils('').plein, false);
  assert.equal(tousLesFils('x'.repeat(OCTETS_PAR_FICHIER - 10)).plein, true);
});

// ---- Les sortes qu'une page a le droit d'écrire (audit du 30/12/2026) ----------------------
//
// « lu » et « change » sont les mots de Claude Code : ils disent « vu, je m'en occupe » et « voilà
// ce qui a changé ». Une page qui pourrait les écrire fabriquerait une réponse de Claude Code —
// et le compte qui commente est AUSSI celui des démonstrations (`test`). Pire : un « change »
// fait sortir le fil de « lister --ouverts », donc le travail réel disparaîtrait de la liste.
//
// La garde ne peut pas vivre dans aLaFormeDUnCommentaire : ce prédicat relit aussi les lignes de
// l'outil de session, qui portent ces deux sortes à bon droit. Elle vit ici, du côté de la porte.

test('raisonDuRefus : une page ne peut pas écrire « lu » ni « change »', () => {
  assert.equal(raisonDuRefus(reponse('r1', 'lu', PLUS_TARD), 'test'), 'sorte');
  assert.equal(raisonDuRefus(reponse('r2', 'change', PLUS_TARD), 'test'), 'sorte');
});

test('raisonDuRefus : les trois sortes de Jérôme passent depuis une page', () => {
  assert.equal(raisonDuRefus(LIGNE, 'test'), null, 'commentaire');
  assert.equal(raisonDuRefus(reponse('r3', 'regle', PLUS_TARD), 'test'), null, 'regle');
  assert.equal(raisonDuRefus(reponse('r4', 'toujours-pas', PLUS_TARD), 'test'), null, 'toujours-pas');
});

test('raisonDuRefus : l’outil de session, lui, écrit bien « lu » et « change »', () => {
  // C'est le piège de cette correction : l'outil passe par le même deposer. S'il n'annonce pas
  // ses sortes, la garde le bâillonnerait lui aussi et la boucle de relecture serait muette.
  assert.equal(raisonDuRefus(reponse('r5', 'lu', PLUS_TARD), 'test', SORTES_D_UNE_LIGNE), null);
  assert.equal(raisonDuRefus(reponse('r6', 'change', PLUS_TARD), 'test', SORTES_D_UNE_LIGNE), null);
});

test('deposer : la ligne d’une sorte réservée est refusée seule, les autres passent', () => {
  const depot = deposer('', [reponse('r7', 'lu', PLUS_TARD), reponse('r8', 'regle', PLUS_TARD)], 'test', RECU);
  assert.equal(depot.recus, 1);
  assert.equal(depot.refuses, 1);
  assert.match(depot.ajout, /"sorte":"regle"/);
  assert.doesNotMatch(depot.ajout, /"sorte":"lu"/);
});

// ---- La version porte un instant (audit du 30/12/2026) ------------------------------------
//
// Le troisième champ sert à ORDONNER deux versions : ni le sha ni « date » (« 30/12 ») ne le
// peuvent. Le serveur doit donc l'accepter — sans quoi le jeu enverrait des commentaires que la
// route refuserait pour « forme » — mais ne rien gober : un instant qui n'en est pas un, ou un
// champ inventé, rendent le contexte faux, comme pour les cinq autres champs.

const avecVersion = (version) => ({ ...LIGNE, id: 'v1', contexte: { largeur: 384, hauteur: 694, version } });

test('raisonDuRefus : une version qui porte son instant est acceptée', () => {
  assert.equal(raisonDuRefus(avecVersion({ date: '30/12', commit: '3a89ce1', instant: '2026-12-30T04:32:00.000Z' }), 'test'), null);
});

test('raisonDuRefus : une version sans instant reste acceptée (les lignes déjà rangées)', () => {
  assert.equal(raisonDuRefus(avecVersion({ date: '30/12', commit: '3a89ce1' }), 'test'), null);
});

test('raisonDuRefus : un instant qui n’en est pas un, ou un champ inventé, sont refusés', () => {
  assert.equal(raisonDuRefus(avecVersion({ date: '30/12', commit: '3a89ce1', instant: 'hier' }), 'test'), 'forme');
  assert.equal(raisonDuRefus(avecVersion({ date: '30/12', commit: '3a89ce1', instant: 1767068000 }), 'test'), 'forme');
  assert.equal(raisonDuRefus(avecVersion({ date: '30/12', commit: '3a89ce1', branche: 'main' }), 'test'), 'forme');
});
