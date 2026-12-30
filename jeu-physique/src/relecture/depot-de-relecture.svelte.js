/*
  LE DÉPÔT DES COMMENTAIRES DE RELECTURE : LA PARTIE VIVANTE
  ===========================================================
  Un seul objet, « relecture », partagé par toute l'application :
    - l'interrupteur de la carte d'accueil y lit « montre » et y porte « basculer » ;
    - la poignée posée à côté d'un item y lit « droit » et « montre », et y porte « envoyer » ;
    - le bandeau d'un fil y lit les fils, et y porte « repondre ».

  Toutes les règles sont dans relecture.js, qui est éprouvé : la file, l'interrupteur, la forme
  d'une ligne. Ici, on branche : l'adresse de la page, le stockage du navigateur, le réseau.

  CE FICHIER PORTE QUATRE RÈGLES À LUI :

  1. UNE SYNCHRONISATION À LA FOIS. Deux qui se croiseraient liraient la même file et
     s'écraseraient l'une l'autre. Les demandes font donc la queue, comme dans depot.svelte.js.

  2. LE JEU SE TAIT QUAND ÇA RATE. Un 404 (le droit retiré), une panne de réseau, un refus :
     rien ne s'affiche. C'est le jeu d'un enfant, et un commentaire de relecture n'est pas son
     affaire. La ligne reste dans la file, et repartira.

  3. UN ÉCHEC N'ENCHAÎNE PAS LES ESSAIS. Sans le droit, on ne redemande plus que « qui joue ? ».
     Sinon chaque écran rejouerait l'échec, et le serveur verrait une file d'envois perdus.

  4. RIEN NE SE PERD AVANT D'ÊTRE REÇU. Une ligne ne quitte la file que lorsque l'hôte a dit
     l'avoir reçue (ou déjà connue). Le reste attend le prochain tour.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state hors d'un composant.
*/
import { adresseDeRetour, estUnCheminDuSite } from "../lib/retour.js";
import { demander, DELAI_DU_RESEAU_MS } from "../lib/depot.js";
import { REGLE, TOUJOURS_PAS } from "../../../commun/commentaires.js";
import {
  lireLaFile, ajouterALaFile, retirerDeLaFile, lireLInterrupteur, ecrireLInterrupteur, nouvelleLigne,
  leBattementEstUtile,
} from "./relecture.js";

/** L'en-tête qui dit de quel compte l'envoi vient (le serveur refuse celui d'un autre). */
const ENTETE_DES_COMMENTAIRES = "X-Commentaires-Compte";

/*
  COMBIEN DE LIGNES PAR ENVOI. Le serveur refuse l'envoi ENTIER au-delà de ce nombre
  (olympiade/outils/fichier-des-commentaires.js, LIGNES_PAR_ENVOI). Sans ce découpage, une
  relecture longue hors ligne dépasserait le plafond, prendrait un 400 à chaque tour, et la
  file ne partirait PLUS JAMAIS : tous les commentaires seraient perdus.
*/
const LIGNES_PAR_ENVOI = 50;

/** Les deux sortes que Jérôme écrit depuis le jeu. « lu » et « change » sont à Claude Code. */
const SORTES_DE_JEROME = [REGLE, TOUJOURS_PAS];

/** La version du jeu, gravée à l'assemblage (vite.config.js). Null en développement. */
const VERSION = typeof __VERSION_DU_JEU__ === "undefined" ? null : __VERSION_DU_JEU__;

/** Le stockage du navigateur. Y accéder peut déjà échouer : on rend null, et l'on s'en passe. */
function stockage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** La taille de l'écran, pour refaire la scène. Null si la fenêtre ne la dit pas. */
function ecran() {
  const largeur = Math.round(window?.innerWidth ?? 0);
  const hauteur = Math.round(window?.innerHeight ?? 0);
  return largeur > 0 && hauteur > 0 ? { largeur, hauteur } : null;
}

/** L'identifiant de cet appareil : celui du dépôt du journal, pour ne pas en inventer un autre. */
function appareil() {
  // Un identifiant stable par appareil, tiré une fois. Il ne sert qu'à distinguer deux
  // téléphones dans un fil ; il ne nomme personne.
  const CLE = "jeu-physique:relecture:appareil:v1";
  const sac = stockage();
  try {
    const connu = sac?.getItem(CLE);
    if (connu) return connu;
    const neuf = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`)
      .replaceAll("-", "").slice(0, 16);
    sac?.setItem(CLE, neuf);
    return neuf;
  } catch {
    return "sans-nom";
  }
}

/** L'adresse d'un service chez l'hôte, à côté de l'adresse de retour (comme depot.js). */
function adresseChezLHote(retour, service) {
  if (!estUnCheminDuSite(retour)) return null;
  const chemin = new URL(retour, "https://un-site-qui-n-existe-pas.invalid").pathname;
  return chemin.slice(0, chemin.lastIndexOf("/") + 1) + service;
}

// ---- L'état vivant ---------------------------------------------------------------------------

let droit = $state(false);        // le compte connecté porte-t-il « relecteur » ?
let montre = $state(true);        // le mobilier se montre-t-il ? (vrai par défaut)
let fils = $state([]);            // les fils que l'hôte a rendus au dernier envoi
let enAttente = $state(0);        // combien de lignes attendent de partir
let ouvertSur = $state(null);     // l'item sur lequel le bandeau est ouvert, ou null
let contexteOuvert = $state(null); // l'exercice de cet item, s'il y en a un
let compte = null;                // le compte connecté, pour l'en-tête
let enCours = null;               // la synchronisation en route, s'il y en a une
let demande = false;              // a-t-on déjà demandé « qui joue ? » depuis l'ouverture ?

/** Relit la file et met à jour le compteur affiché. */
function compter() {
  enAttente = lireLaFile(stockage()).length;
}

/** Au chargement : l'interrupteur et la file, tels que l'appareil les a gardés. */
function reprendre() {
  montre = lireLInterrupteur(stockage());
  compter();
}

/**
  Une synchronisation : qui joue, puis la file s'il y a le droit.
  Renvoie : rien. Le jeu se tait quoi qu'il arrive (règle 2).
*/
async function unTour() {
  const retour = adresseDeRetour(window.location.search);
  const ouEstLeCompte = adresseChezLHote(retour, "api/compte");
  const ouSontLesCommentaires = adresseChezLHote(retour, "api/commentaires");
  if (ouEstLeCompte === null) return; // pas d'hôte : le jeu tourne seul

  // 1. QUI JOUE, ET PORTE-T-IL LE DROIT ? UNE SEULE FOIS PAR OUVERTURE DU JEU.
  //
  // La relecture se synchronise au même moment que le dépôt du journal, c'est-à-dire à CHAQUE
  // changement d'écran. Redemander ici à chaque fois ferait payer à TOUS LES ENFANTS une
  // requête de plus par écran, pour une fonction qu'ils ne voient jamais. Le serveur, lui,
  // revérifie le droit à chaque requête : un droit retiré prend effet tout de suite côté
  // serveur, et le prochain envoi reçoit un 404. Ce qu'on garde ici n'ouvre rien.
  if (!demande) {
    try {
      const reponse = await demander(fetch, ouEstLeCompte, { cache: "no-store", headers: { Accept: "application/json" } }, DELAI_DU_RESEAU_MS);
      if (!reponse.ok) { droit = false; compte = null; demande = true; return; }
      compte = reponse.corps?.identifiant ?? null;
      droit = reponse.corps?.relecteur === true;
      demande = true;
    } catch {
      // Pas de réseau : on ne retient rien, et l'on redemandera au tour suivant.
      return;
    }
  }
  // SANS LE DROIT, ON N'ENVOIE RIEN (règle 3) : la file reste, intacte, pour le jour où.
  if (!droit || compte === null || ouSontLesCommentaires === null) return;

  // 2. LES FILS SE LISENT, MÊME SANS RIEN À ENVOYER. La file est vide la plupart du temps,
  // et Jérôme ouvre le jeu justement pour voir où en sont ses remarques : si les fils
  // n'arrivaient qu'en réponse à un envoi, il n'aurait jamais de fil auquel répondre.
  const lignes = lireLaFile(stockage());
  if (lignes.length === 0) {
    try {
      const reponse = await demander(fetch, ouSontLesCommentaires, { cache: "no-store", headers: { Accept: "application/json" } }, DELAI_DU_RESEAU_MS);
      if (reponse.status === 404) droit = false;  // le droit retiré : on range le mobilier
      if (reponse.ok && Array.isArray(reponse.corps?.fils)) fils = reponse.corps.fils;
    } catch {
      // Pas de réseau : on garde les fils du dernier tour.
    }
    return;
  }

  // 3. LA FILE PART, par paquets d'au plus LIGNES_PAR_ENVOI. Un seul paquet par tour : un
  // échec n'enchaîne pas les essais, et le reste suit au tour d'après.
  const paquet = lignes.slice(0, LIGNES_PAR_ENVOI);
  try {
    const reponse = await demander(fetch, ouSontLesCommentaires, {
      method: "POST",
      cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", [ENTETE_DES_COMMENTAIRES]: compte },
      body: JSON.stringify({ lignes: paquet }),
    }, DELAI_DU_RESEAU_MS);
    if (!reponse.ok) {
      // UN 404 EST LE SIGNAL QUE LE DROIT A ÉTÉ RETIRÉ. C'est la route elle-même qui le dit,
      // et c'est plus sûr que de redemander /api/compte : le serveur revérifie le droit à
      // chaque requête. On range le mobilier ; la ligne, elle, RESTE dans la file.
      if (reponse.status === 404) droit = false;
      return; // 403, 400 : la ligne reste aussi, et le jeu se tait
    }
    // RIEN NE SE PERD AVANT D'ÊTRE REÇU (règle 4) : on ne retire que ce que l'hôte a pris.
    // Une ligne refusée reste, et sera retirée le jour où sa forme sera comprise — mais si
    // l'hôte a tout refusé, la garder tournerait en rond : on la retire aussi.
    const pris = (reponse.corps?.recus ?? 0) + (reponse.corps?.connus ?? 0) + (reponse.corps?.refuses ?? 0);
    if (pris > 0) retirerDeLaFile(stockage(), paquet.slice(0, pris).map((l) => l.id));
    if (Array.isArray(reponse.corps?.fils)) fils = reponse.corps.fils;
  } catch {
    // Pas de réseau : la file attend le prochain tour.
  } finally {
    compter();
  }
}

/*
  L'objet que le jeu utilise. « droit », « montre », « fils » et « enAttente » se lisent comme
  des valeurs ; les quatre gestes sont des fonctions.
*/
export const relecture = {
  get droit() { return droit; },
  get montre() { return montre; },
  get fils() { return fils; },
  get enAttente() { return enAttente; },
  get ouvertSur() { return ouvertSur; },
  get contexteOuvert() { return contexteOuvert; },

  /**
    Le battement doit-il tourner en ce moment ? Lu par App.svelte, qui pose et retire le
    minuteur. Sans le droit, il ne tourne JAMAIS : aucun enfant ne demande rien.
    La visibilité est relue à chaque fois — un onglet passé à l'arrière-plan arrête le
    battement, et le reprend en revenant, parce que cet accès est réactif (« droit » est
    un $state) et que le minuteur, lui, vérifie la page à chaque coup.
  */
  get battementUtile() { return leBattementEstUtile({ droit, visible: true }); },

  /**
    Un coup de battement : va chercher les fils, mais seulement si la page est sous les yeux.
    Posé ici plutôt que dans App.svelte pour que la règle vive avec le reste de la relecture.
  */
  unCoupDeBattement() {
    const visible = globalThis.document?.visibilityState !== "hidden";
    if (!leBattementEstUtile({ droit, visible })) return;
    return this.synchroniser();
  },

  /**
    Ouvre le bandeau sur un item. Sans le droit, rien ne s'ouvre : un enfant ne doit même
    pas pouvoir faire paraître le mobilier.
    Reçoit : le nom de l'item, et l'exercice en cours ({ gabarit, graine }) s'il y en a un.
  */
  ouvrir(sur, contexte = null) {
    if (!droit) return;
    ouvertSur = sur;
    contexteOuvert = contexte;
  },

  /** Ferme le bandeau, sans rien envoyer. */
  fermer() {
    ouvertSur = null;
    contexteOuvert = null;
  },

  /** Montre ou cache le mobilier, et le retient sur l'appareil. */
  basculer() {
    montre = !montre;
    ecrireLInterrupteur(stockage(), montre);
  },

  /**
    Range un commentaire dans la file. Il partira à la prochaine synchronisation.
    Reçoit : { sur, etiquette, texte, contexte } — « contexte » est l'exercice, s'il y en a un.
  */
  envoyer({ sur, etiquette, texte, contexte = null }) {
    // SANS LE DROIT, ON NE RANGE RIEN : une file qui se remplirait en silence ne partirait
    // jamais, et Jérôme croirait avoir commenté.
    if (!droit) return;
    ajouterALaFile(stockage(), nouvelleLigne({
      sorte: "commentaire", sur, etiquette, texte, contexte,
      compte, appareil: appareil(), version: VERSION, ecran: ecran(),
    }));
    // JÉRÔME RELIT EN JOUANT : le bandeau ne reste pas en travers de l'écran.
    this.fermer();
    compter();
    // ET LA LIGNE PART TOUT DE SUITE. Sans cela elle attendrait un changement d'écran : rien
    // ne serait perdu (la file tient sur l'appareil), mais le tour de relecture s'allongerait,
    // et une remarque écrite juste avant de fermer le jeu attendrait la prochaine ouverture.
    return this.synchroniser();
  },

  /**
    Répond à un fil : « C'est réglé » ou « Toujours pas ».
    Reçoit : l'identifiant du fil, et la sorte. Une sorte qui n'appartient pas à Jérôme est
             refusée : « lu » et « change » s'écrivent depuis le serveur, par Claude Code.
  */
  repondre(id, sorte) {
    if (!droit || !SORTES_DE_JEROME.includes(sorte)) return;
    // UN FIL QU'ON NE CONNAÎT PAS NE SE RÉPOND PAS : une réponse rangée sur le mauvais item
    // serait pire qu'une réponse perdue. On ne devine jamais le « sur ».
    const fil = fils.find((autre) => autre.id === id);
    if (!fil) return;
    ajouterALaFile(stockage(), nouvelleLigne({
      sorte, sur: fil.sur, texte: sorte === REGLE ? "C’est réglé." : "Toujours pas.",
      repond_a: id, compte, appareil: appareil(), version: VERSION, ecran: ecran(),
    }));
    this.fermer();
    compter();
    return this.synchroniser();
  },

  /** Synchronise, une à la fois : deux qui se croiseraient s'écraseraient (règle 1). */
  async synchroniser() {
    enCours = enCours ? enCours.then(unTour, unTour) : unTour();
    const laMienne = enCours;
    await laMienne;
    if (enCours === laMienne) enCours = null;
  },
};

reprendre();
