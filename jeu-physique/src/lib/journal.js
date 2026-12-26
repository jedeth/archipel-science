/*
  LE JOURNAL DU JOUEUR : LES CALCULS
  ==================================
  Décision de Jérôme des 2 et 3 décembre 2026. Jusqu'ici, l'appareil retenait un ÉTAT :
  « voici la liste des étapes traversées » (progression.js). Un état se réécrit, et ce
  qu'il y avait avant est perdu. Désormais l'appareil tient un JOURNAL : une liste de
  FAITS, datés, que l'on ne fait qu'allonger.

      « le 5 décembre à 17 h 12, l'étape parts1 a été traversée »

  On ne corrige jamais un fait, on ne l'enlève jamais. L'état d'aujourd'hui (quelles étapes
  sont dorées sur la carte) se RECALCULE en relisant le journal : c'est une « vue ».

  POURQUOI UN JOURNAL ?
    - Rien ne se perd. Même « Tout effacer » est un fait de plus : la carte redevient
      grise, mais le journal se souvient de ce qui avait été fait avant.
    - Deux journaux se réunissent sans dispute. Un enfant joue sur son ordinateur et sur
      son téléphone : on met les deux listes ensemble, on enlève les doublons, c'est tout.
      Avec deux états, il aurait fallu choisir lequel a raison.

  UN FAIT, C'EST UNE FICHE :
    id       : un identifiant tiré au hasard, unique. C'est lui qui reconnaît un doublon.
    quand    : l'instant, à l'heure universelle : "2026-12-05T16:12:03.000Z".
    qui      : l'identifiant de l'enfant, ou null tant que l'appareil ne sait pas qui joue.
    appareil : l'identifiant de l'appareil, tiré au hasard à sa première ouverture.
    fait     : ce qui s'est passé, en un mot : "etape-traversee".
    sur      : sur quoi : le nom de l'étape ou de la carte. null si le fait n'en a pas.
    reprise  : true si le fait a été recopié de l'ancienne mémoire (voir plus bas).
               Sa date est alors celle de la recopie, pas celle du jour où il a été vécu.

  LES FAITS QUE LE JEU NOTE AUJOURD'HUI :
    "etape-traversee"  le joueur est arrivé à la porte d'une étape ;
    "carte-gagnee"     le joueur a gagné une carte du Chimiodex ;
    "parcours-efface"  le joueur a appuyé sur « Tout effacer » ;
    "carte-revisee"    le joueur a retourné une carte en révision et dit s'il savait
                       (16 décembre 2026 ; ce fait porte en plus « resultat ») ;
    "carte-lue"        le joueur a lu la carte d'une notion qui n'a pas encore d'étape
                       (26 décembre 2026 ; « sur » est la clé de la notion).
  Un fait d'une autre sorte, écrit par une version plus récente du jeu, est gardé tel quel.

  LA REPRISE. Personne ne repart de zéro : au démarrage, les étapes de l'ancien carnet et
  les cartes déjà gagnées entrent dans le journal, marquées « reprise ».

  OÙ : dans le stockage local du navigateur, comme l'ancien carnet. Le dépôt du journal
  dans l'appli de la famille est fait à part, par depot.js.

  LA FORME D'UN FAIT est écrite dans commun/journal.js, à la racine du dépôt : l'appli de
  la famille lit les mêmes faits, avec les mêmes règles.

  Ce fichier ne contient que des fonctions pures : le stockage, l'heure et le hasard sont
  passés en paramètre. On peut ainsi tout essayer sans navigateur (journal.test.js). La
  partie vivante est dans journal.svelte.js.
*/

// Les pages du stockage. Le « v1 » permettra de changer de format un jour.
export const CLE_DU_JOURNAL = "jeu-physique:journal:v1";
export const CLE_DE_L_APPAREIL = "jeu-physique:appareil:v1";
export const CLE_DU_JOUEUR = "jeu-physique:joueur:v1";
export const VERSION_DU_JOURNAL = 1;

// ---- Ce que le jeu partage avec l'appli de la famille --------------------------------------

/*
  Les sortes de faits, la forme d'un fait bien écrit, l'ordre des faits et la règle du
  « Tout effacer » sont écrits dans commun/journal.js, à la racine du dépôt. Le serveur de
  l'appli et la page du parent importent le même fichier : la règle ne peut plus être
  changée d'un côté sans l'être de l'autre.

  « export { … } » : ce fichier les rend à son tour sous les mêmes noms. Le reste du jeu
  continue donc d'écrire « import { estUnFait } from "./journal.js" », sans rien savoir du
  dossier commun.
*/
import {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, FORME_D_UN_IDENTIFIANT,
  CARTE_REVISEE, SU, A_MOITIE, OUBLIE, RESULTATS_D_UNE_REVISION, ETAPE_EN_CONSTRUCTION, CARTE_LUE,
  estUnInstant, estUnFait, duPlusAncienAuPlusRecent, depuisLeDernierEffacement, jourLocal,
} from "../../../commun/journal.js";

// Une sorte de fait de plus, écrite par le jeu depuis le 14 décembre 2026 : une série de
// l'Olympiade finie. « sur » porte le domaine et le score : « vecteurs:7/10 ».
export const SERIE_OLYMPIADE = "serie-olympiade";

// Une autre, depuis la séance commune (20 décembre 2026) : « Ma séance » allée jusqu'au bilan. « sur »
// porte le programme et le compte, comme une série : « vecteurs:7/10 ». L'écran « Ta séance » s'en sert
// pour dire que l'entraînement du jour est fait (src/seance/aujourdhui.js).
export const SEANCE_FINIE = "seance-finie";

// Une autre, depuis la salle d'arcade (23 décembre 2026, V2-E·b·1) : une partie bonus des astéroïdes
// finie. « sur » porte le score et le nombre d'exercices résolus : « 120:4 » (../arcade/arcade.js,
// surDUnePartie). Le record de la salle se relit dans ces faits ; la partie n'écrit rien d'autre.
export const PARTIE_ARCADE = "partie-arcade";

export {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE,
  CARTE_REVISEE, SU, A_MOITIE, OUBLIE, RESULTATS_D_UNE_REVISION, ETAPE_EN_CONSTRUCTION, CARTE_LUE,
  estUnInstant, estUnFait, depuisLeDernierEffacement, jourLocal,
};

// ---- Réunir deux journaux ----------------------------------------------------------------

/**
 * Réunit deux listes de faits : tous les faits de l'une et de l'autre, chacun une seule
 * fois, du plus ancien au plus récent.
 * Reçoit : deux listes de faits. Renvoie : une nouvelle liste. Les deux reçues ne sont pas
 * modifiées. Peu importe l'ordre dans lequel on les donne : reunir(a, b) = reunir(b, a).
 */
export function reunir(a, b) {
  const parId = new Map();
  for (const fait of [...a, ...b]) {
    if (!parId.has(fait.id)) parId.set(fait.id, fait);
  }
  return [...parId.values()].sort(duPlusAncienAuPlusRecent);
}

// ---- Lire et écrire ----------------------------------------------------------------------

/**
 * Lit le journal dans le stockage, avec méfiance.
 * Reçoit : le stockage (window.localStorage), ou null s'il n'y en a pas.
 * Renvoie : { faits, propre }
 *   faits  : les faits bien écrits, du plus ancien au plus récent ;
 *   propre : faux si la page existe mais qu'on n'a pas pu tout relire (texte abîmé, ou
 *            lignes qui ne sont pas des faits). Voir ecrireLeJournal.
 * Ne lève jamais d'erreur.
 */
export function lireLeJournal(stockage) {
  let texte = null;
  try {
    texte = stockage?.getItem(CLE_DU_JOURNAL) ?? null;
  } catch {
    return { faits: [], propre: true };     // le stockage refuse : rien à lire, rien d'abîmé
  }
  if (texte === null || texte === "") return { faits: [], propre: true };
  try {
    const lu = JSON.parse(texte);
    if (!Array.isArray(lu?.faits)) return { faits: [], propre: false };
    const bons = lu.faits.filter(estUnFait);
    return { faits: reunir(bons, []), propre: bons.length === lu.faits.length };
  } catch {
    return { faits: [], propre: false };
  }
}

/**
 * Écrit des faits dans le journal, sans jamais en perdre.
 * Reçoit : stockage : le stockage ;
 *          faits    : les faits que le jeu a en mémoire (les anciens et les nouveaux) ;
 *          quand    : l'instant, pour nommer la copie de secours s'il en faut une.
 * Renvoie : { faits, ecrit }
 *   faits : la liste réunie : ceux qu'on a donnés, plus ceux que le stockage avait déjà ;
 *   ecrit : faux si le stockage a refusé. Le jeu continue alors avec sa liste en mémoire.
 *
 * DEUX PRÉCAUTIONS.
 *   1. On relit toujours le stockage avant d'écrire. Si le jeu est ouvert dans deux
 *      onglets, chacun ajoute ses faits à ceux de l'autre, au lieu de les écraser.
 *   2. Si ce qui est dans le stockage est abîmé, on le recopie d'abord tel quel sur une
 *      page à part ("…:abime:" suivi de la date). Si la copie échoue, on n'écrit pas.
 */
export function ecrireLeJournal(stockage, faits, quand) {
  const deja = lireLeJournal(stockage);
  const reunis = reunir(deja.faits, faits);
  try {
    if (!deja.propre) {
      stockage.setItem(CLE_DU_JOURNAL + ":abime:" + quand, stockage.getItem(CLE_DU_JOURNAL));
    }
    stockage.setItem(CLE_DU_JOURNAL, JSON.stringify({ version: VERSION_DU_JOURNAL, faits: reunis }));
    return { faits: reunis, ecrit: true };
  } catch {
    return { faits: reunis, ecrit: false };
  }
}

// ---- L'appareil, le joueur, le hasard ----------------------------------------------------

/**
 * Tire un identifiant au hasard.
 * Le navigateur sait en tirer de très bons (« randomUUID » : 36 signes, jamais deux fois
 * le même). S'il ne sait pas, on en fabrique un avec l'heure et deux nombres au hasard.
 */
export function tirerUnIdentifiant() {
  try {
    const tire = globalThis.crypto?.randomUUID?.();
    if (typeof tire === "string") return tire;
  } catch { /* on passe au plan B */ }
  const auHasard = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  return "h-" + Date.now().toString(16) + "-" + auHasard() + "-" + auHasard();
}

/**
 * L'identifiant de cet appareil. Tiré au hasard la première fois, relu ensuite.
 * Reçoit : le stockage, et la fonction qui tire un identifiant.
 * Renvoie : un identifiant. Si le stockage refuse d'écrire, il ne vaut que pour cette visite.
 */
export function identifiantDeLAppareil(stockage, tirer = tirerUnIdentifiant) {
  try {
    const lu = stockage?.getItem(CLE_DE_L_APPAREIL);
    if (typeof lu === "string" && FORME_D_UN_IDENTIFIANT.test(lu)) return lu;
  } catch { /* stockage fermé : on tire un identifiant pour la visite */ }
  const neuf = tirer();
  try { stockage.setItem(CLE_DE_L_APPAREIL, neuf); } catch { /* tant pis */ }
  return neuf;
}

/**
 * L'enfant à qui cet appareil est rattaché, ou null.
 * Aujourd'hui, rien n'écrit encore cette page : le rattachement d'un appareil à un enfant
 * est un chantier à venir. Les faits sont donc notés sans nom, et le recevront alors.
 */
export function lireLeJoueur(stockage) {
  try {
    const lu = stockage?.getItem(CLE_DU_JOUEUR);
    return typeof lu === "string" && FORME_D_UN_IDENTIFIANT.test(lu) ? lu : null;
  } catch {
    return null;
  }
}

// ---- Fabriquer des faits -----------------------------------------------------------------

/**
 * L'instant à écrire sur un fait nouveau.
 * Reçoit : les faits déjà notés (du plus ancien au plus récent), et l'heure de l'appareil.
 * Renvoie : cette heure, écrite "2026-12-05T16:12:03.000Z".
 *
 * UNE PRÉCAUTION. Le journal se relit dans l'ordre des dates : un « Tout effacer » efface
 * ce qui est daté avant lui. Un fait nouveau doit donc toujours être daté APRÈS le dernier
 * fait connu. Ce n'est pas garanti par l'horloge : deux faits peuvent tomber dans la même
 * milliseconde, et l'horloge d'un appareil peut être remise en arrière. Dans ces cas, on
 * écrit l'instant du dernier fait, plus une milliseconde.
 */
export function instantDUnNouveauFait(faits, maintenant) {
  const heure = maintenant.toISOString();
  const dernier = faits.length > 0 ? faits[faits.length - 1].quand : null;
  if (dernier === null || dernier < heure) return heure;
  return new Date(Date.parse(dernier) + 1).toISOString();
}

/**
 * Fabrique un fait.
 * Reçoit : sorte    : "etape-traversee", "carte-gagnee"… ;
 *          sur      : le nom de l'étape ou de la carte, ou null ;
 *          contexte : { quand, qui, appareil, tirer } : l'instant, l'enfant (ou null),
 *                     l'appareil, et la fonction qui tire un identifiant ;
 *          reprise  : true si le fait est recopié de l'ancienne mémoire.
 * Renvoie : le fait.
 */
export function nouveauFait(sorte, sur, contexte, reprise = false) {
  const fait = {
    id: (contexte.tirer ?? tirerUnIdentifiant)(),
    quand: contexte.quand,
    qui: contexte.qui ?? null,
    appareil: contexte.appareil,
    fait: sorte,
    sur,
  };
  if (reprise) fait.reprise = true;
  return fait;
}

// ---- Les vues : ce que le journal dit d'aujourd'hui --------------------------------------

// Les faits qui comptent pour la carte d'aujourd'hui sont ceux qui suivent le dernier
// « Tout effacer » : c'est depuisLeDernierEffacement, du dossier commun (voir plus haut).

// Les « sur » des faits d'une sorte, chacun une fois, dans l'ordre où ils sont arrivés.
function sujetsDe(faits, sorte) {
  const sujets = depuisLeDernierEffacement(faits)
    .filter((fait) => fait.fait === sorte && fait.sur !== null)
    .map((fait) => fait.sur);
  return [...new Set(sujets)];
}

/**
 * Les étapes traversées, d'après le journal.
 * Reçoit : la liste des faits. Renvoie : la liste des noms d'étape, sans doublon.
 */
export function etapesTraversees(faits) {
  return sujetsDe(faits, ETAPE_TRAVERSEE);
}

/**
 * Les cartes gagnées, d'après le journal.
 * Reçoit : la liste des faits. Renvoie : la liste des identifiants de carte, sans doublon.
 */
export function cartesGagnees(faits) {
  return sujetsDe(faits, CARTE_GAGNEE);
}

/**
 * Les notions dont la carte a été lue (26 décembre 2026), d'après le journal.
 * Reçoit : la liste des faits. Renvoie : la liste des clés de notion, sans doublon.
 */
export function cartesLues(faits) {
  return sujetsDe(faits, CARTE_LUE);
}

// ---- Ce qu'il faut ajouter au journal ----------------------------------------------------
// Ces trois fonctions ne modifient rien : elles rendent la liste des faits à AJOUTER, qui
// peut être vide.

/**
 * Le joueur arrive à la porte d'une étape.
 * On note un fait par étape et par jour, pas plus : un écran qui se redessine appelle
 * cette fonction plusieurs fois, et rejouer trois fois la même étape dans l'après-midi
 * n'est pas trois événements. Rejouer l'étape un autre jour, en revanche, est un fait
 * nouveau : c'est une révision, et le journal la retient.
 * (Le jour est compté à l'heure universelle, celle de « quand ».)
 * Depuis le 4 décembre 2026, le compte se fait PAR JOUEUR : si un autre enfant a traversé
 * l'étape aujourd'hui sur cet appareil, celui qui joue maintenant a quand même son fait à
 * lui, qui ira dans son journal à lui (voir depot.js).
 */
export function faitsDUneTraversee(faits, etape, contexte) {
  const jour = contexte.quand.slice(0, 10);
  const joueur = contexte.qui ?? null;
  const dejaNote = depuisLeDernierEffacement(faits).some(
    (fait) => fait.fait === ETAPE_TRAVERSEE && fait.sur === etape && fait.qui === joueur
      && fait.quand.slice(0, 10) === jour,
  );
  return dejaNote ? [] : [nouveauFait(ETAPE_TRAVERSEE, etape, contexte)];
}

/**
 * Le joueur finit une série de l'Olympiade (14 décembre 2026). Chaque série compte : rien
 * n'est dédoublonné. Reçoit : le domaine (« vecteurs »), les justes, le total, le contexte.
 */
export function faitsDUneSerie(faits, domaine, justes, total, contexte) {
  return [nouveauFait(SERIE_OLYMPIADE, `${domaine}:${justes}/${total}`, contexte)];
}

/**
 * Le joueur a fini « Ma séance » : elle est allée jusqu'au bilan (la séance commune, 20 décembre 2026).
 * Reçoit : le journal, la clé du programme (« vecteurs »), les justes, le total, le contexte.
 * Renvoie : un fait, toujours : deux séances le même jour sont deux faits.
 */
export function faitsDUneSeance(faits, programme, justes, total, contexte) {
  return [nouveauFait(SEANCE_FINIE, `${programme}:${justes}/${total}`, contexte)];
}

/**
 * Le joueur a fini une partie de la salle d'arcade (23 décembre 2026). Chaque partie compte.
 * Reçoit : le journal, le « sur » de la partie (« 120:4 »), le contexte. Renvoie : un fait.
 */
export function faitsDUnePartieDArcade(faits, sur, contexte) {
  return [nouveauFait(PARTIE_ARCADE, sur, contexte)];
}

/**
 * Le joueur gagne une carte. Une carte se gagne une fois : si le journal la connaît déjà,
 * il n'y a rien à ajouter.
 */
export function faitsDUneCarteGagnee(faits, carte, contexte) {
  return cartesGagnees(faits).includes(carte) ? [] : [nouveauFait(CARTE_GAGNEE, carte, contexte)];
}

/**
 * Le joueur a lu la carte d'une notion (26 décembre 2026).
 * Reçoit : le journal, la clé de la notion (« produit-cartesien »), le contexte.
 * Renvoie : les faits à ajouter. Un seul par notion ET PAR JOUEUR, pour toujours (jusqu'à un « Tout
 * effacer ») : sur un appareil partagé, le frère qui lit la même carte a son fait à lui.
 */
export function faitsDUneCarteLue(faits, notion, contexte) {
  if (typeof notion !== "string" || notion === "") return [];
  const joueur = contexte.qui ?? null;
  const dejaNote = depuisLeDernierEffacement(faits).some((fait) => fait.fait === CARTE_LUE && fait.sur === notion && fait.qui === joueur);
  return dejaNote ? [] : [nouveauFait(CARTE_LUE, notion, contexte)];
}

// jourLocal (le jour d'un instant, à l'heure de l'appareil) vient du dossier commun, comme les
// autres règles du journal : la page du parent compte les jours de la même façon.

/**
 * Le joueur a retourné une carte en révision, et dit s'il savait (16 décembre 2026).
 * Reçoit : faits    : le journal ;
 *          carte    : l'identifiant de la carte (pour une carte de l'océan, le nom de son étape) ;
 *          resultat : SU, A_MOITIE ou OUBLIE ;
 *          contexte : l'instant, l'enfant, l'appareil, le hasard.
 * Renvoie : les faits à ajouter. Le fait porte un champ de plus que les autres : « resultat ».
 * Un fait de révision au plus par carte, par jour (à l'heure de l'appareil) et par joueur,
 * comme pour une traversée : un écran qui se redessine, un bouton touché deux fois, ne font
 * pas deux révisions. Une réponse inconnue n'écrit rien.
 */
export function faitsDUneRevision(faits, carte, resultat, contexte) {
  if (!RESULTATS_D_UNE_REVISION.includes(resultat)) return [];
  const jour = jourLocal(contexte.quand);
  const joueur = contexte.qui ?? null;
  const dejaNote = depuisLeDernierEffacement(faits).some(
    (fait) => fait.fait === CARTE_REVISEE && fait.sur === carte && fait.qui === joueur && jourLocal(fait.quand) === jour,
  );
  return dejaNote ? [] : [{ ...nouveauFait(CARTE_REVISEE, carte, contexte), resultat }];
}

/**
 * Le joueur a touché, sur la carte, une étape en construction (19 décembre 2026, V2-F) : la
 * fiche lui a dit qu'elle arrivera bientôt. Le parent lit ces faits sur son tableau de bord.
 * Reçoit : faits    : le journal ;
 *          etape    : le nom de l'étape (« air5 ») ;
 *          contexte : l'instant, l'enfant, l'appareil, le hasard.
 * Renvoie : les faits à ajouter. Un fait au plus par étape, par jour (à l'heure de l'appareil)
 * et par joueur : revenir dix fois sur la même fiche dans la journée ne fait pas dix faits.
 */
export function faitsDUneEtapeEnConstruction(faits, etape, contexte) {
  if (typeof etape !== "string" || etape === "") return [];
  const jour = jourLocal(contexte.quand);
  const joueur = contexte.qui ?? null;
  const dejaNote = depuisLeDernierEffacement(faits).some(
    (fait) => fait.fait === ETAPE_EN_CONSTRUCTION && fait.sur === etape && fait.qui === joueur && jourLocal(fait.quand) === jour,
  );
  return dejaNote ? [] : [nouveauFait(ETAPE_EN_CONSTRUCTION, etape, contexte)];
}

/**
 * LA REPRISE : ce que l'ancienne mémoire savait et que le journal ne sait pas encore.
 * Reçoit : faits    : le journal ;
 *          ancien   : { etapes, cartes } : les étapes de l'ancien carnet (progression.js)
 *                     et les cartes gagnées de la collection du Chimiodex, cartes de
 *                     départ non comprises ;
 *          contexte : l'instant, l'enfant, l'appareil, le hasard.
 * Renvoie : les faits à ajouter, marqués « reprise ». Leur date est celle d'aujourd'hui :
 * l'ancienne mémoire ne retenait pas quand les choses avaient été faites.
 * On peut la relancer à chaque démarrage : la deuxième fois, il n'y a plus rien à ajouter.
 */
export function faitsDeLaReprise(faits, ancien, contexte) {
  const etapes = new Set(etapesTraversees(faits));
  const cartes = new Set(cartesGagnees(faits));
  return [
    ...[...new Set(ancien.etapes)].filter((etape) => !etapes.has(etape)).map((etape) => nouveauFait(ETAPE_TRAVERSEE, etape, contexte, true)),
    ...[...new Set(ancien.cartes)].filter((carte) => !cartes.has(carte)).map((carte) => nouveauFait(CARTE_GAGNEE, carte, contexte, true)),
  ];
}

/**
 * Le joueur appuie sur « Tout effacer ». La carte redevient grise ; le journal garde tout
 * ce qui précède, et note l'effacement.
 */
export function faitsDUnEffacement(contexte) {
  return [nouveauFait(PARCOURS_EFFACE, null, contexte)];
}

// ---- Ce qui arrive d'ailleurs ------------------------------------------------------------

/**
 * Les faits à RECEVOIR : ceux qui arrivent de l'appli de la famille (voir depot.js) et que
 * le journal de l'appareil n'a pas encore.
 * Reçoit : faits : le journal de l'appareil ;
 *          recus : ce que le réseau a rendu, lu avec méfiance : n'importe quoi peut s'y
 *                  trouver.
 * Renvoie : les faits bien écrits dont l'identifiant est inconnu ici, chacun une fois.
 * Un fait déjà connu n'est jamais remplacé : le premier écrit reste.
 */
export function faitsARecevoir(faits, recus) {
  const connus = new Set(faits.map((fait) => fait.id));
  const neufs = [];
  for (const recu of Array.isArray(recus) ? recus : []) {
    if (!estUnFait(recu) || connus.has(recu.id)) continue;
    connus.add(recu.id);
    neufs.push(recu);
  }
  return neufs;
}
