/*
  LA RELECTURE : LES RÈGLES, SANS RIEN DE VIVANT
  ===============================================
  Jérôme relit le parcours EN JOUANT : il appuie sur une poignée posée à côté d'un item, écrit
  une phrase, et continue. Ce fichier tient ce qui se range sur l'appareil — la file des
  commentaires qui n'ont pas encore pu partir, et l'interrupteur qui montre ou cache le
  mobilier — et la fabrique d'une ligne. Rien de vivant ici : tout reçoit son « stockage » en
  argument, comme depot.js, et s'éprouve sans navigateur.

  DEUX CHOSES À NE PAS PERDRE DE VUE :

  1. LA FILE SURVIT À UNE DÉCONNEXION. L'appli efface la note du jeu (jeu-physique:hote:…) à
     chaque connexion et déconnexion (note-du-jeu.js, 28/11). Les clés d'ici nomment la
     RELECTURE, pas l'hôte : un commentaire écrit avant une déconnexion part après.

  2. UN STOCKAGE N'EST JAMAIS SÛR. Il peut être absent (réglages stricts), fermé (navigation
     privée), ou contenir ce qu'une autre version y a laissé. Chaque lecture rend une valeur
     utilisable dans tous les cas, et aucune écriture ne lève : perdre un commentaire est
     fâcheux, faire tomber le jeu de l'enfant serait pire.
*/
import { aLaFormeDUnCommentaire } from "../../../commun/commentaires.js";

/** Où la file attend. La clé nomme la relecture : l'appli ne l'efface pas. */
export const CLE_DE_LA_FILE = "jeu-physique:relecture:file:v1";

/** Où l'interrupteur se range. */
export const CLE_DE_L_INTERRUPTEUR = "jeu-physique:relecture:montrer:v1";

/** Lit une clé sans jamais lever. Renvoie le texte rangé, ou null. */
function lire(stockage, cle) {
  try {
    return stockage?.getItem(cle) ?? null;
  } catch {
    return null;
  }
}

/** Écrit une clé sans jamais lever. Renvoie vrai si c'est passé. */
function ecrire(stockage, cle, texte) {
  try {
    stockage?.setItem(cle, texte);
    return true;
  } catch {
    return false;
  }
}

/**
  La file des commentaires qui attendent de partir.
  Reçoit : le stockage du navigateur (ou null).
  Renvoie : la liste des lignes BIEN FORMÉES, dans l'ordre où elles ont été écrites. Une ligne
            abîmée est laissée de côté plutôt que de faire tomber le jeu ; un stockage absent,
            fermé ou illisible rend une liste vide.
*/
export function lireLaFile(stockage) {
  const texte = lire(stockage, CLE_DE_LA_FILE);
  if (texte === null) return [];
  let valeur = null;
  try {
    valeur = JSON.parse(texte);
  } catch {
    return [];
  }
  if (!Array.isArray(valeur)) return [];
  return valeur.filter(aLaFormeDUnCommentaire);
}

/**
  Range la file.
  Reçoit : le stockage, et la liste des lignes.
  Renvoie : vrai si c'est passé (faux sur un stockage fermé : le jeu continue sans).
*/
export function ecrireLaFile(stockage, lignes) {
  return ecrire(stockage, CLE_DE_LA_FILE, JSON.stringify(lignes));
}

/**
  Ajoute une ligne au bout de la file. Une ligne déjà là (même identifiant) n'entre pas deux
  fois : un double appui ne fait pas deux commentaires.
  Reçoit : le stockage, et la ligne.
*/
export function ajouterALaFile(stockage, ligne) {
  const file = lireLaFile(stockage);
  if (file.some((autre) => autre.id === ligne.id)) return;
  ecrireLaFile(stockage, [...file, ligne]);
}

/**
  Retire de la file les lignes que l'hôte a reçues.
  Reçoit : le stockage, et la liste des identifiants à retirer. Un identifiant inconnu est
           ignoré, sans erreur.
*/
export function retirerDeLaFile(stockage, ids) {
  const aRetirer = new Set(ids);
  ecrireLaFile(stockage, lireLaFile(stockage).filter((ligne) => !aRetirer.has(ligne.id)));
}

/**
  Le mobilier de relecture se montre-t-il ?
  Reçoit : le stockage (ou null).
  Renvoie : VRAI PAR DÉFAUT. Décision de Jérôme du 30/12 (forme A, un bouton sur la carte
            d'accueil) : le droit « relecteur » est ce qui coûte cher à poser ; une fois posé,
            on relit. Un stockage absent, fermé ou abîmé rend vrai lui aussi.
*/
export function lireLInterrupteur(stockage) {
  return lire(stockage, CLE_DE_L_INTERRUPTEUR) !== "non";
}

/**
  Montre ou cache le mobilier.
  Reçoit : le stockage, et vrai pour montrer.
*/
export function ecrireLInterrupteur(stockage, montrer) {
  return ecrire(stockage, CLE_DE_L_INTERRUPTEUR, montrer ? "oui" : "non");
}

/** Un identifiant tiré au hasard, de la forme que le serveur accepte. */
function identifiantAuHasard() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replaceAll("-", "");
  }
  // Un très vieux navigateur : deux tirages valent mieux qu'un identifiant prévisible.
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

/**
  Le contexte d'une ligne : de quoi REFAIRE l'écran, pas le décrire.
  Reçoit : l'exercice ({ gabarit, graine }) ou null ; la taille de l'écran ({ largeur, hauteur })
           ou null ; la version du jeu ({ date, commit }) ou null.
  Renvoie : un objet des champs présents, ou null s'il n'y a rien à dire.
*/
function leContexte(exercice, ecran, version) {
  const contexte = {};
  if (exercice) {
    contexte.gabarit = exercice.gabarit;
    contexte.graine = exercice.graine;
  }
  if (ecran) {
    contexte.largeur = ecran.largeur;
    contexte.hauteur = ecran.hauteur;
  }
  // LA VERSION ÉVITE UN TOUR DE RELECTURE PERDU : sans elle, Jérôme vérifie un « change » sur
  // une copie hors ligne pas encore remplacée (hors-ligne.svelte.js laisse une version installée
  // ATTENDRE la fermeture des pages) et répond « toujours pas » à tort.
  if (version) contexte.version = version;
  return Object.keys(contexte).length === 0 ? null : contexte;
}

/**
  Fabrique une ligne de commentaire (la forme du § 5.3).
  Reçoit : { sorte, sur, etiquette, texte, contexte, repond_a, compte, appareil, quand, version,
            ecran } — « contexte » est l'exercice ({ gabarit, graine }) ou rien ; « version » la
            version du jeu ; « ecran » sa taille. L'étiquette n'appartient qu'à un
            « commentaire » : sur une réponse, elle est mise à null, car elle appartient au fil.
  Renvoie : la ligne, prête à ranger dans la file et à envoyer.
*/
export function nouvelleLigne({
  sorte, sur, etiquette = null, texte, contexte = null, repond_a = null,
  compte = null, appareil, quand = new Date().toISOString(), version = null, ecran = null,
}) {
  return {
    id: identifiantAuHasard(),
    quand,
    qui: compte,
    appareil,
    sorte,
    sur,
    etiquette: sorte === "commentaire" ? etiquette : null,
    texte,
    contexte: leContexte(contexte, ecran, version),
    repond_a,
  };
}

// ---- LE BATTEMENT ----------------------------------------------------------------------------
//
// POURQUOI. Jusqu'au 30 décembre 2026, la relecture n'allait chercher les fils qu'à trois
// moments : au démarrage, au changement d'écran, et juste après un envoi. Une réponse écrite en
// session n'arrivait donc jamais toute seule — Jérôme a dû recharger la page pour la lire, et
// l'a signalé. Le battement comble ce trou : toutes les vingt secondes, la relecture redemande
// les fils, et la conversation se suit comme un fil de discussion, sans rien recharger.
//
// VINGT SECONDES, pourquoi ce chiffre : une réponse s'écrit en session, elle met au mieux une
// minute à venir. Plus court ne la ferait pas arriver plus tôt et pèserait sur le téléphone ;
// plus long ferait douter qu'elle arrive.
export const BATTEMENT_MS = 20000;

/**
 * Le battement sert-il à quelque chose, en ce moment ?
 *
 * Reçoit  : { droit, visible } — le compte porte-t-il « relecteur », la page est-elle sous les
 *           yeux (le navigateur ralentit déjà un onglet caché, mais mieux vaut ne rien demander
 *           que compter sur lui).
 * Renvoie : true seulement si les deux sont vrais.
 *
 * L'ANTI-BUT TENU ICI : aucun enfant ne bat. Sans le droit, la route répondrait 404 de toute
 * façon, mais une requête toutes les vingt secondes sur son téléphone, pour une fonction qu'il
 * ne voit jamais, serait déjà de trop. Le droit se vérifie donc AVANT de poser le minuteur.
 *
 * L'interrupteur du mobilier (« montre ») n'entre PAS dans ce calcul : éteint, Jérôme ne voit
 * rien, mais une file qui attendait doit quand même pouvoir partir — c'est la règle posée le
 * 30 décembre avec l'interrupteur.
 */
export function leBattementEstUtile({ droit, visible } = {}) {
  return droit === true && visible === true;
}
