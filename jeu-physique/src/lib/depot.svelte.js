/*
  LE DÉPÔT DU JOURNAL : LA PARTIE VIVANTE
  =======================================
  Un seul objet, « depot », partagé par toute l'application :
    - App.svelte lui demande de synchroniser chaque fois que la carte s'affiche, et lui
      confie la surveillance de l'onglet ;
    - le bandeau « Cet appareil est-il à toi ? » y lit la question, et y porte la réponse ;
    - la liste des épisodes y lit la phrase qui dit où va le parcours.

  Toutes les règles sont dans depot.js, qui est testé : qui joue, quoi déposer, quoi
  recevoir. Ici, on branche : l'adresse de la page, le stockage du navigateur, le réseau,
  le journal, et les deux « doubles » à accorder quand des faits arrivent d'ailleurs (le
  carnet de la carte et la collection du laboratoire).

  Ce fichier porte tout de même UNE règle : UNE SYNCHRONISATION À LA FOIS. Deux qui se
  croiseraient liraient la même page du dépôt et s'écraseraient l'une l'autre. Les
  demandes font donc la queue (voir « lancer »). Vérifié par depot-vivant.test.js.

  DEPUIS LA RELECTURE DU 4 DÉCEMBRE 2026, quatre précautions de plus :
    - les doubles sont accordés À CHAQUE RÉCEPTION, pas à la fin. Une longue réception se
      fait en plusieurs réponses ; si l'onglet est fermé au milieu, ce qui est déjà
      arrivé est déjà accordé ;
    - avant de tout synchroniser, on RELIT le journal du stockage : un autre onglet du
      même navigateur a pu recevoir des faits à notre place ;
    - une panne ne fait pas oublier ce que l'on savait (le compte connecté, la question
      affichée) ;
    - un « Non » vaut pour toute la visite, même si l'appareil ne peut pas le retenir ; et
      quand un « Oui » ne peut pas aboutir, le jeu dit pourquoi (voir « avis »).

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state en dehors
  d'un composant.
*/
import { adresseDeRetour } from "./retour.js";
import { lireLeJoueur } from "./journal.js";
import {
  synchroniser, rattacher, detacher, retenirLeRefus, leLaboRepart, surveillerLeRetour, phraseDuDepot,
} from "./depot.js";
import { journal } from "./journal.svelte.js";
import { progression } from "./progression.svelte.js";
import { accorderLeLaboratoire } from "../carte/laboratoire.js";
import { envoyerLesReponsesGardees } from "../seance/chez-l-hote.js";
import { retenirLaClasse, classeRetenue } from "../../../commun/appareil.js";

// Ce que demande une synchronisation, du moins au plus (route A, H3) : seulement « qui joue ? »
// (au milieu d'un épisode), déposer sans rien recevoir (le retour du réseau au milieu d'une
// étape), tout faire (sur la carte). Deux demandes qui attendent se fondent dans la plus grande.
const QUI = 0;
const DEPOSER = 1;
const TOUT = 2;

// Le stockage du navigateur. Y accéder peut déjà échouer (certains réglages l'interdisent) :
// dans ce cas on rend null, et le dépôt s'en accommode.
function stockage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// L'adresse de retour vers l'hôte, lue une fois dans l'adresse de la page. Sans elle
// (dans l'APK, ou le jeu ouvert seul), il n'y a pas d'hôte : rien ne sera déposé.
const retour = adresseDeRetour(window.location.search);

// Ce que la dernière synchronisation a appris : { etat, compte, role, classe, joueur, question }
// (voir synchroniser, dans depot.js). Avant la première réponse : « attente ».
// $state.raw : on remplace l'objet entier à chaque fois, Svelte n'a qu'à surveiller cela.
let vue = $state.raw({
  etat: retour === null ? "sans-hote" : "attente",
  compte: null,
  role: null,
  classe: null,
  joueur: lireLeJoueur(stockage()),
  question: false,
});

// Un mot à dire au joueur quand sa réponse « Oui » n'a pas pu aboutir, ou null.
let avis = $state(null);

// Les comptes qui ont répondu « Non » pendant CETTE visite. La réponse est aussi écrite
// dans le stockage (retenirLeRefus), pour les visites suivantes ; mais si le stockage
// refuse d'écrire, cette liste en mémoire empêche au moins la question de revenir à
// chaque retour sur la carte.
const refusDeLaVisite = new Set();

// Des faits viennent d'arriver, d'un autre appareil ou d'un autre onglet : le journal les
// a déjà rangés. Il reste à accorder les deux doubles que le jeu tient à côté de lui.
// Reçoit : les faits nouveaux. Ne renvoie rien.
function accorderLesDoubles(recus) {
  if (recus.length === 0) return;
  // Un journal qui n'a pas pu être écrit : les doubles ne prennent pas d'avance sur lui.
  // Sinon, au démarrage suivant, la reprise croirait ces faits nés sur cet appareil.
  if (!journal.garde) return;
  // Le carnet de la carte redit les étapes du journal.
  progression.accorder();
  // La collection du laboratoire redit ses cartes ; et l'atelier repart de son premier
  // défi si c'est un « Tout effacer » fait ailleurs qui vient d'arriver.
  accorderLeLaboratoire(stockage(), journal.cartes, leLaboRepart(journal.faits, recus));
}

// Les quatre gestes que la synchronisation attend du journal de l'appareil.
const gestesDuJournal = {
  faits: () => journal.faits,
  // Recevoir, ET ACCORDER AUSSITÔT. Une longue réception se fait en plusieurs réponses :
  // si l'on attendait la dernière pour accorder, un onglet fermé au milieu laisserait un
  // journal qui sait l'effacement à côté d'un carnet qui l'ignore.
  recevoir: (faits) => {
    const neufs = journal.recevoir(faits);
    accorderLesDoubles(neufs);
    return neufs;
  },
  direQuiJoue: (nom) => journal.direQuiJoue(nom),
  garde: () => journal.garde,
};

// Les réponses de « Ma séance » qui attendent dans le carnet d'un élève partent dès qu'il est
// connecté et que son journal est déposé, même si la séance n'est pas ouverte (route A, H3).
// Une seule fois à la fois ; sans attendre : la file des synchronisations ne patiente pas.
let envoiDeLaSeance = null;
function envoyerLaSeance(compte) {
  if (envoiDeLaSeance !== null) return;
  envoiDeLaSeance = envoyerLesReponsesGardees({
    chercher: (adresse, options) => window.fetch(adresse, options),
    carnet: stockage(),
    retour,
    compte,
  }).catch(() => {}).finally(() => { envoiDeLaSeance = null; });
}

// Une synchronisation, du début à la fin. Reçoit : QUI, DEPOSER ou TOUT (voir plus haut).
// Ne renvoie rien, ne lève jamais d'erreur.
async function unTour(mode) {
  const complet = mode !== QUI;
  try {
    // Un autre onglet du même navigateur a pu recevoir des faits pendant que celui-ci
    // dormait. L'hôte ne les rendra pas une deuxième fois (le rang de lecture est commun
    // aux deux onglets) : on les prend donc dans le stockage. Seulement pour un tour
    // complet : au milieu d'un épisode, la carte ne change pas dans le dos du joueur.
    if (complet) accorderLesDoubles(journal.relire());
    let resultat = null;
    // Deux essais au plus : si l'hôte répond « autre-compte » (un autre enfant vient de se
    // connecter dans un autre onglet), on repose aussitôt la question « qui joue ? ».
    for (let essai = 0; essai < 2; essai += 1) {
      resultat = await synchroniser({
        retour,
        stockage: stockage(),
        chercher: (adresse, options) => window.fetch(adresse, options),
        journal: gestesDuJournal,
        complet,
        recevoir: mode === TOUT,
      });
      if (resultat.etat !== "autre-compte") break;
    }
    const { etat, compte, role, classe = null, joueur, question } = resultat;
    // La classe d'un élève, dite par l'hôte, est retenue pour les visites sans réseau (route A, H3).
    if (role === "eleve" && compte !== null) retenirLaClasse(stockage(), compte, classe);
    if (etat === "injoignable" && compte === null) {
      // L'hôte n'a même pas dit qui joue. Une panne ne dit pas que le joueur est parti :
      // on garde le compte et la question que l'on connaissait. La classe : celle qu'on
      // connaissait, sinon celle que l'appareil a retenue pour ce compte, ou pour son propriétaire.
      const classeConnue = vue.classe ?? classeRetenue(stockage(), vue.compte ?? joueur);
      vue = { ...vue, etat, classe: classeConnue, joueur, question: vue.question && joueur === null };
    } else if (etat === "personne") {
      // Personne n'est connecté : l'appareil compte pour son propriétaire, et sa classe aussi.
      vue = { etat, compte, role, classe: classeRetenue(stockage(), joueur), joueur, question: question && !refusDeLaVisite.has(compte) };
    } else {
      vue = { etat, compte, role, classe, joueur, question: question && !refusDeLaVisite.has(compte) };
    }
    if (etat === "depose" && role === "eleve" && compte !== null) envoyerLaSeance(compte);
  } catch {
    // Une surprise ne doit ni casser le jeu, ni bloquer la file des synchronisations.
  }
}

// LA FILE. « fil » est la promesse de la dernière synchronisation demandée : la suivante
// attend qu'elle soit finie. « attendue » est la demande qui attend son tour, ou null.
let fil = Promise.resolve();
let attendue = null;

// Demande une synchronisation. Si une demande attend déjà son tour, on ne l'empile pas :
// on la complète (la plus grande des deux l'emporte : TOUT, puis DEPOSER, puis QUI).
// Reçoit : QUI, DEPOSER ou TOUT. Renvoie : une promesse, tenue quand cette synchronisation
// est finie.
function lancer(mode) {
  if (retour === null) return Promise.resolve();
  if (attendue !== null) {
    attendue.mode = Math.max(attendue.mode, mode);
    return fil;
  }
  const demande = { mode };
  attendue = demande;
  fil = fil.then(() => {
    attendue = null;
    return unTour(demande.mode);
  });
  return fil;
}

export const depot = {
  // Vrai si une appli a ouvert le jeu : c'est chez elle que le journal est déposé.
  get present() {
    return retour !== null;
  },

  // Ce que la dernière synchronisation a appris (voir « vue », plus haut).
  get vue() {
    return vue;
  },

  // Faut-il demander « Cet appareil est-il à toi ? » ?
  get question() {
    return vue.question;
  },

  // La phrase qui dit où va le parcours, et le bouton à offrir avec (voir phraseDuDepot).
  get phrase() {
    return phraseDuDepot(vue);
  },

  // Un mot pour le joueur dont le « Oui » n'a pas abouti ("Pas de réseau…"), ou null.
  get avis() {
    return avis;
  },

  // Tout faire : demander qui joue, déposer, recevoir. Pour l'écran de la carte.
  synchroniser() {
    return lancer(TOUT);
  },

  // Seulement demander qui joue, pour que les faits portent le bon nom. Pour le milieu
  // d'un épisode : on n'y change pas la carte dans le dos du joueur.
  verifierQuiJoue() {
    return lancer(QUI);
  },

  // Déposer sans rien recevoir. Pour la révision (REVISION.md, tranche A4) : une carte revue
  // part tout de suite dans le compte, sans attendre que le joueur repasse par la carte ; et
  // rien n'arrive d'ailleurs pendant la séance, dont la liste de cartes ne bouge pas.
  // Sans réseau, cela ne fait rien : le fait attend sur l'appareil, et part au retour (H3).
  deposer() {
    return lancer(DEPOSER);
  },

  // Le joueur répond « Oui, c'est le mien » (ou touche « C'est mon appareil »).
  // On redemande d'abord à l'hôte qui joue : si le compte a changé depuis que la question
  // est affichée, on ne rattache pas l'appareil au mauvais enfant.
  // Si cela ne peut pas aboutir, on ne se tait pas : « avis » dit pourquoi, et la question
  // reste à l'écran pour qu'il puisse réessayer.
  async rattacher() {
    const compte = vue.compte;
    if (compte === null || vue.role !== "eleve" || vue.joueur !== null) return;
    avis = null;
    await lancer(QUI);
    if (vue.etat === "injoignable") {
      avis = "Pas de réseau : réessaie dans un instant.";
      return;
    }
    if (vue.compte !== compte || vue.role !== "eleve" || vue.joueur !== null) return;
    if (!rattacher(stockage(), compte)) {
      avis = "Cet appareil ne peut pas retenir ta réponse : son stockage est plein ou interdit.";
      return;
    }
    refusDeLaVisite.delete(compte);
    vue = { ...vue, joueur: compte, question: false };
    // Les faits sans nom partent dans son journal, et ce qu'il a fait ailleurs arrive ici.
    await lancer(TOUT);
  },

  // Le joueur répond « Non » : on retient sa réponse, la question ne reviendra pas.
  // Elle est retenue deux fois : dans le stockage, pour les prochaines visites ; et en
  // mémoire, pour celle-ci, au cas où le stockage refuserait d'écrire.
  refuser() {
    if (vue.compte === null) return;
    refusDeLaVisite.add(vue.compte);
    retenirLeRefus(stockage(), vue.compte);
    avis = null;
    vue = { ...vue, question: false };
  },

  // Le joueur touche « Ce n'est pas mon appareil ». Ce qui est déjà déposé le reste.
  detacher() {
    if (vue.compte === null) return;
    if (detacher(stockage(), vue.compte)) vue = { ...vue, joueur: null, question: false };
  },

  // Veille sur l'onglet tant que le jeu est ouvert (voir surveillerLeRetour, depot.js).
  // Reçoit : une fonction qui dit si la carte est à l'écran. Si oui, on synchronise tout ;
  //          au milieu d'un épisode, on demande seulement qui joue.
  // Et au RETOUR DU RÉSEAU (« online », route A, H3) : sur la carte, tout ; au milieu d'une
  // étape, on dépose sans rien recevoir, sans attendre la fin de l'étape.
  // Renvoie : la fonction qui arrête la surveillance. Sans hôte : rien n'est écouté.
  surveiller(surLaCarte) {
    if (retour === null) return () => {};
    const arreterLeRetour = surveillerLeRetour({
      document: window.document,
      fenetre: window,
      auRetour: () => { lancer(surLaCarte() ? TOUT : QUI); },
    });
    const auRetourDuReseau = () => { lancer(surLaCarte() ? TOUT : DEPOSER); };
    window.addEventListener("online", auRetourDuReseau);
    return () => {
      arreterLeRetour();
      window.removeEventListener("online", auRetourDuReseau);
    };
  },
};
