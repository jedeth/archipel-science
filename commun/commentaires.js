// commun/commentaires.js — la forme d'un commentaire de relecture, et la vie d'un fil
// (30/12/2026).
//
// Rôle : Jérôme relit le parcours en jouant, et dépose un commentaire là où il voit quelque
// chose. Claude Code lit ces commentaires en session et y répond. Ce fichier dit ce qu'est une
// ligne de cette conversation, et comment on calcule où elle en est.
//
// POURQUOI UN FICHIER À PART, et pas une sorte de fait de plus dans commun/journal.js :
//
//  1. « aLaFormeDUnFait » garde la porte de ce qu'un appareil d'ENFANT peut écrire dans le
//     journal d'un enfant. Élargir ce prédicat pour loger un commentaire élargirait cette
//     porte-là. C'est l'anti-but de la conception (§ 2), et il ne se négocie pas.
//  2. « Tout effacer » masque les faits antérieurs du journal (depuisLeDernierEffacement) : un
//     commentaire y serait masqué avec eux.
//  3. La page du parent affiche le journal d'un enfant : les commentaires y auraient fui.
//
// LA VIE D'UN COMMENTAIRE NE SE RÉCRIT JAMAIS. Le fichier ne fait que s'allonger : changer
// d'état, c'est ajouter une ligne qui désigne la première par « repond_a ». L'état courant se
// calcule en relisant le fil, comme client/js/suivi.js recalcule l'état d'une compétence en
// rejouant l'historique : aucune vérité dupliquée, donc rien à remettre d'accord.
//
// Pur, sans dépendance hors de commun/ : le jeu, le serveur, l'outil de session et la page du
// parent l'importent tous.

import { estUnNomDItem } from './items.js';

// ---- Les sortes de ligne ------------------------------------------------------------------
//
// Qui écrit quoi :
//   commentaire   Jérôme, depuis le jeu   le commentaire d'origine
//   lu            Claude Code, en session « vu, je m'en occupe »
//   change        Claude Code, en session ce qui a été changé, en une phrase, à revérifier
//   regle         Jérôme, depuis le jeu   « c'est réglé »
//   toujours-pas  Jérôme, depuis le jeu   ça ne va toujours pas, et pourquoi

export const COMMENTAIRE = 'commentaire';
export const LU = 'lu';
export const CHANGE = 'change';
export const REGLE = 'regle';
export const TOUJOURS_PAS = 'toujours-pas';

/** Les cinq, dans l'ordre de la conception. On ajoute, on ne renomme jamais. */
export const SORTES_D_UNE_LIGNE = [COMMENTAIRE, LU, CHANGE, REGLE, TOUJOURS_PAS];

/*
  LES TROIS QU'UNE PAGE A LE DROIT D'ÉCRIRE (audit du 30/12/2026).

  « lu » et « change » sont les mots de Claude Code, et il les écrit en session, à même le
  fichier : AUCUNE page n'a de raison de les envoyer. Tant que la route les acceptait, le compte
  relecteur — qui est aussi celui des démonstrations — pouvait fabriquer une réponse signée
  Claude Code, et surtout faire passer un fil à « attend-jerome », donc le SORTIR de
  « commentaires.js lister --ouverts » : un vrai commentaire disparaissait de la liste sans que
  personne l'ait traité.

  Pourquoi la garde n'est pas dans aLaFormeDUnCommentaire : ce prédicat relit AUSSI les lignes de
  l'outil de session, qui portent ces deux sortes à bon droit. La forme d'une ligne et le droit
  de l'écrire sont deux questions différentes ; celle-ci se tranche à la porte.
*/
export const SORTES_D_UNE_PAGE = [COMMENTAIRE, REGLE, TOUJOURS_PAS];

// ---- Les étiquettes -----------------------------------------------------------------------

/**
 * Ce qu'un commentaire dit en un mot. Elles viennent du testeur élève (TESTEUR-ELEVE.md § 4) :
 * à quarante commentaires, c'est ce qui dit lequel est urgent.
 */
export const ETIQUETTES = ['ca-bloque', 'ambigu', 'il-manque', 'une-idee', 'c-est-bien'];

/** Ce que le bandeau écrit sur chaque bouton d'étiquette. */
export const LIBELLES_DES_ETIQUETTES = {
  'ca-bloque': 'Ça bloque',
  'ambigu': 'Ambigu',
  'il-manque': 'Il manque',
  'une-idee': 'Une idée',
  'c-est-bien': "C'est bien",
};

// ---- Les plafonds -------------------------------------------------------------------------

/**
 * La longueur du texte d'un commentaire, au plus.
 * 400 signes laissent la ligne entière sous le plafond de 1 000 signes du serveur une fois
 * écrite en JSON, avec de la marge pour des accents (qui pèsent deux octets). Le calcul n'est
 * pas pris sur parole : un essai écrit le plus gros commentaire possible et le pèse
 * (olympiade/test/fichier-des-commentaires.test.js).
 */
export const SIGNES_DU_TEXTE = 400;

/** La même forme qu'un identifiant de fait (commun/journal.js). */
const FORME_D_UN_IDENTIFIANT = /^[A-Za-z0-9_-]{1,64}$/;

// ---- La forme d'une ligne -----------------------------------------------------------------

/** Vrai si la valeur est un objet ordinaire : ni null, ni une liste. */
function estUnObjet(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

/**
 * Vrai si le texte est un instant qui existe, écrit comme le jeu l'écrit :
 * "2026-12-30T08:00:00.000Z". On exige cette écriture exacte, comme pour un fait du jeu : ainsi
 * ranger les textes par ordre alphabétique, c'est ranger les instants du plus ancien au plus
 * récent. Le 30 février a la bonne forme et n'existe pas : on le reconnaît en faisant relire la
 * date par le langage, car une date qui n'existe pas ne se réécrit pas à l'identique.
 */
function estUnInstant(texte) {
  if (typeof texte !== 'string') return false;
  const date = new Date(texte);
  return !Number.isNaN(date.getTime()) && date.toISOString() === texte;
}

/** Les seuls champs qu'un contexte peut porter. Tout autre nom le rend faux. */
const CHAMPS_DU_CONTEXTE = ['gabarit', 'graine', 'largeur', 'hauteur', 'version'];

/*
  Vrai si la valeur est une version du jeu, telle que __VERSION_DU_JEU__ : { date, commit }, et
  depuis l'audit du 30/12/2026 un « instant » facultatif — la date du commit, à la seconde.

  POURQUOI CE TROISIÈME CHAMP : ni le sha ni « date » (« 30/12 », sans année ni heure) ne
  permettent de dire laquelle de deux versions est la plus récente. Nos trois mises en ligne du
  30/12 tombent toutes le même jour. Sans instant, phraseDeLaVersion (jeu-physique) ne pouvait
  que comparer par égalité, et mentait dès la mise en ligne suivante.

  Il est FACULTATIF, et c'est voulu : les lignes déjà rangées dans data/commentaires/ n'en ont
  pas, et doivent rester des lignes valides. On se tait plutôt que de les déclarer abîmées.
*/
function estUneVersion(valeur) {
  if (!estUnObjet(valeur)) return false;
  const champs = Object.keys(valeur);
  if (champs.some((champ) => !['date', 'commit', 'instant'].includes(champ))) return false;
  if ('instant' in valeur && !estUnInstant(valeur.instant)) return false;
  return typeof valeur.date === 'string' && valeur.date !== ''
    && typeof valeur.commit === 'string' && valeur.commit !== '';
}

/** Vrai si la valeur est un nombre de pixels : un entier strictement positif. */
const estDesPixels = (valeur) => Number.isInteger(valeur) && valeur > 0;

/**
 * Vrai si le contexte est celui de la conception : rien, ou de quoi REFAIRE l'écran.
 * Reçoit : la valeur du champ « contexte ».
 * Renvoie : vrai pour null, ou pour un objet dont CHAQUE champ est l'un des cinq connus, bien
 *           typé. Le contexte sert à refaire l'écran, pas à le décrire : un nom inconnu le rend
 *           faux, car il serait le début d'une description.
 *
 * Les champs vont par paires, parce qu'une demi-donnée trompe :
 *   gabarit + graine   refont l'exercice ; absents hors d'un exercice ;
 *   largeur + hauteur  l'écran d'où la ligne part — sans eux, « la figure est coupée en bas »
 *                      ne se reproduit pas ;
 *   version            { date, commit }. POUR UN COMMENTAIRE, la version qu'on JOUAIT ; POUR UN
 *                      « change », celle où la correction EST ENTRÉE. Sans elle, Jérôme vérifie
 *                      sur une copie hors ligne pas encore remplacée (hors-ligne.svelte.js
 *                      laisse une version installée ATTENDRE la fermeture des pages) et répond
 *                      « toujours pas » à tort : un tour de relecture perdu.
 */
function leContexteEstBon(contexte) {
  if (contexte === null) return true;
  if (!estUnObjet(contexte)) return false;
  if (!Object.keys(contexte).every((champ) => CHAMPS_DU_CONTEXTE.includes(champ))) return false;
  // L'exercice : les deux, ou aucun des deux.
  const aGabarit = 'gabarit' in contexte, aGraine = 'graine' in contexte;
  if (aGabarit !== aGraine) return false;
  if (aGabarit && !(typeof contexte.gabarit === 'string' && contexte.gabarit !== '' && Number.isInteger(contexte.graine))) return false;
  // L'écran : les deux, ou aucun des deux.
  const aLargeur = 'largeur' in contexte, aHauteur = 'hauteur' in contexte;
  if (aLargeur !== aHauteur) return false;
  if (aLargeur && !(estDesPixels(contexte.largeur) && estDesPixels(contexte.hauteur))) return false;
  // La version, quand elle est là.
  if ('version' in contexte && !estUneVersion(contexte.version)) return false;
  return true;
}

/**
 * Vrai si la valeur a la forme d'une ligne de commentaire.
 * Reçoit : n'importe quoi (ce qu'on relit dans un stockage ou sur le réseau n'est jamais sûr).
 * Renvoie : vrai pour les dix champs de la conception (§ 5.3), tous présents :
 *   id         un identifiant tiré au hasard, qui reconnaît un doublon ;
 *   quand      l'instant, à l'heure universelle ;
 *   qui        le compte qui écrit (null est permis : le serveur y mettra le compte connecté) ;
 *   appareil   l'appareil d'où la ligne part (« serveur » pour l'outil de session) ;
 *   sorte      l'une des cinq ;
 *   sur        le nom de l'item — JAMAIS null : sans lui, un commentaire ne dit pas de quoi il
 *              parle, et l'anti-but « un commentaire qu'on ne peut plus exploiter » est atteint
 *              d'emblée. C'est la différence avec un fait du jeu, dont le « sur » peut manquer ;
 *   etiquette  l'une des cinq pour un « commentaire », null pour une réponse : l'étiquette
 *              appartient au fil, pas à chaque ligne ;
 *   texte      400 signes au plus, jamais vide ;
 *   contexte   de quoi refabriquer l'écran (gabarit et graine, taille de l'écran, version du
 *              jeu), ou null ;
 *   repond_a   l'identifiant de la ligne à laquelle celle-ci répond, ou null.
 */
export function aLaFormeDUnCommentaire(valeur) {
  if (!estUnObjet(valeur)) return false;
  const estUnCommentaire = valeur.sorte === COMMENTAIRE;
  return typeof valeur.id === 'string' && FORME_D_UN_IDENTIFIANT.test(valeur.id)
    && estUnInstant(valeur.quand)
    && (valeur.qui === null || (typeof valeur.qui === 'string' && valeur.qui !== ''))
    && typeof valeur.appareil === 'string' && FORME_D_UN_IDENTIFIANT.test(valeur.appareil)
    && SORTES_D_UNE_LIGNE.includes(valeur.sorte)
    && estUnNomDItem(valeur.sur)
    && (estUnCommentaire ? ETIQUETTES.includes(valeur.etiquette) : valeur.etiquette === null)
    && typeof valeur.texte === 'string' && valeur.texte !== '' && valeur.texte.length <= SIGNES_DU_TEXTE
    && leContexteEstBon(valeur.contexte)
    && (valeur.repond_a === null || (typeof valeur.repond_a === 'string' && FORME_D_UN_IDENTIFIANT.test(valeur.repond_a)));
}

// ---- L'ordre, et la vie d'un fil ----------------------------------------------------------

/**
 * Range deux lignes : la plus ancienne d'abord, l'identifiant départageant à la même
 * milliseconde. Même règle que duPlusAncienAuPlusRecent (commun/journal.js) : l'ordre est ainsi
 * le même sur tous les appareils, dans l'outil de session et sur la page du parent.
 */
function laPlusAncienneDAbord(a, b) {
  if (a.quand !== b.quand) return a.quand < b.quand ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** À quel état mène chaque sorte de ligne, une fois qu'elle est la dernière du fil. */
const ETAT_APRES = {
  [COMMENTAIRE]: 'ouvert',
  [LU]: 'lu',
  [CHANGE]: 'attend-jerome',
  [REGLE]: 'regle',
  [TOUJOURS_PAS]: 'ouvert', // « ça ne va toujours pas » rouvre le fil
};

/**
 * Où en est un fil.
 * Reçoit : ses lignes, dans n'importe quel ordre.
 * Renvoie : 'ouvert' (il attend Claude Code), 'lu', 'attend-jerome' (un changement est à
 *           revérifier) ou 'regle'. Un fil vide attend encore : 'ouvert'.
 * L'état n'est jamais rangé nulle part : il se recalcule. C'est ce qui fait qu'une ligne
 * arrivée en retard d'un autre appareil remet l'état d'aplomb toute seule.
 */
export function etatDuFil(lignes) {
  if (!Array.isArray(lignes) || lignes.length === 0) return 'ouvert';
  const rangees = [...lignes].sort(laPlusAncienneDAbord);
  const derniere = rangees[rangees.length - 1];
  return ETAT_APRES[derniere.sorte] ?? 'ouvert';
}

/**
 * Remonte la chaîne des « repond_a » jusqu'à la racine d'un fil.
 * Reçoit : une ligne, et les lignes rangées par identifiant.
 * Renvoie : l'identifiant de la racine.
 * Deux cas tordus, tous deux possibles dans un fichier remis d'une sauvegarde plus ancienne :
 *   – un « repond_a » qui ne désigne RIEN : on s'arrête là, et la ligne est sa propre racine.
 *     Elle n'est donc jamais perdue ;
 *   – une chaîne qui BOUCLE (a répond à b, b répond à a) : le jeu des identifiants déjà vus
 *     l'arrête à la première répétition. Sans cela, la lecture tournerait sans fin.
 */
function racineDe(ligne, parIdentifiant) {
  const vues = new Set();
  let courante = ligne;
  while (courante.repond_a !== null && parIdentifiant.has(courante.repond_a) && !vues.has(courante.id)) {
    vues.add(courante.id);
    courante = parIdentifiant.get(courante.repond_a);
  }
  return courante.id;
}

/**
 * Groupe des lignes en fils.
 * Reçoit : des lignes, dans n'importe quel ordre, abîmées comprises (une ligne qui n'a pas la
 *          forme d'un commentaire est laissée de côté : le fichier peut contenir n'importe quoi).
 * Renvoie : une liste de fils, du plus ancien au plus récent, chacun :
 *   { id, sur, etiquette, contexte, lignes, etat, depuis }
 *   id, sur, etiquette, contexte venant de la ligne RACINE (ce sur quoi le fil porte) ;
 *   lignes rangées de la plus ancienne à la plus récente ;
 *   etat calculé par etatDuFil ;
 *   depuis : le « quand » de la dernière ligne, c'est-à-dire depuis quand le fil attend.
 */
export function filsDesLignes(lignes) {
  const bonnes = (Array.isArray(lignes) ? lignes : []).filter(aLaFormeDUnCommentaire);
  const parIdentifiant = new Map(bonnes.map((l) => [l.id, l]));
  const parRacine = new Map();
  for (const ligne of bonnes) {
    const racine = racineDe(ligne, parIdentifiant);
    if (!parRacine.has(racine)) parRacine.set(racine, []);
    parRacine.get(racine).push(ligne);
  }
  const fils = [...parRacine.entries()].map(([racine, duFil]) => {
    const rangees = [...duFil].sort(laPlusAncienneDAbord);
    // La racine est la ligne qui porte cet identifiant si elle est là ; sinon (une chaîne
    // qui bouclait) la plus ancienne du groupe fait l'affaire : le fil porte sur son sujet.
    const tete = parIdentifiant.get(racine) ?? rangees[0];
    return {
      id: tete.id,
      sur: tete.sur,
      etiquette: tete.etiquette,
      contexte: tete.contexte,
      lignes: rangees,
      etat: etatDuFil(rangees),
      depuis: rangees[rangees.length - 1].quand,
    };
  });
  return fils.sort((a, b) => laPlusAncienneDAbord(a.lignes[0], b.lignes[0]));
}
