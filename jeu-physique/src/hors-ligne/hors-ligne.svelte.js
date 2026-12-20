/*
  LA COPIE POUR JOUER SANS RÉSEAU : LA PARTIE VIVANTE
  ===================================================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.6 et D2.

  Un seul objet, « horsLigne », partagé par le jeu :
    · App.svelte lui demande, à l'ouverture, de préparer la copie (accorder) ;
    · la liste (Accueil.svelte) lit la phrase de la copie, celle d'une nouvelle version qui attend
      (tranche H3), la ligne de la version, et le bouton « Installer le jeu sur cet appareil »
      (tranche H2, 20/12/2026) ; « Ta séance » (Aujourd-hui.svelte) lit aussi la nouvelle version ;
    · la sonde du serveur (lib/sonde.js, la synchro pour un serveur intermittent, 20/12/2026) lui
      dit quelle version le serveur sert (voirLaVersionDuServeur).

  Il inscrit le service worker de la copie (./sw.js, fabriqué au build par
  outils/hors-ligne/fabriquer.mjs), avec la portée « / » : il couvre ainsi le jeu, la page des
  exercices et l'accueil, et c'est lui dont le navigateur a besoin pour installer l'appli.
  DEPUIS LE 20/12/2026 (« rendre l'appli installable partout », journal/2026-12-20-installable-et-
  synchro.md), il le fait sur TOUT appareil où le site sert le jeu et où le navigateur sait le
  faire : un enfant rattaché ou non, un compte parent, un jeu ouvert sans adresse de retour. Jusque-là, seulement sur un appareil
  rattaché à un enfant, ouvert par l'appli ; « Ce n'est pas mon appareil » désinscrivait et effaçait
  la copie. Mettre en cache les fichiers du jeu n'est pas réclamer le parcours d'un enfant : la
  copie n'a aucune donnée d'un enfant, et le rattachement des données ne change pas (lib/depot.js).
  Hors du site (l'APK, « vite preview ») ou en développement, il ne fait rien (regles.js,
  doitGarder).

  Les règles (faut-il garder une copie, où en est-elle, quelle phrase) sont dans regles.js, qui est
  testé. Cette partie-ci est vérifiée au banc, dans un vrai navigateur (essais/hors_ligne.py).
*/
import { PHRASE_INSTALLE, doitGarder, etatDeLaCopie, faireRevoirLaCopie, ligneDeLaVersion, phraseDeLaCopie, phraseDeLaNouvelleVersion, proposerDInstaller, suivreLesNouvellesVersions } from "./regles.js";
import { laVersionDiffere } from "../lib/sonde.js";

const developpement = import.meta.env.DEV;
// Le chemin de la page : le site sert le jeu sous « /jeu-physique/ » ; l'APK, à « / » (doitGarder).
const chemin = typeof window !== "undefined" ? window.location?.pathname : undefined;
// Le navigateur sait-il garder une copie ? (un service worker, et le stockage des réponses)
const possible = typeof navigator !== "undefined" && "serviceWorker" in navigator && typeof caches !== "undefined";
// La version, posée au build par vite.config.js : { date, commit }, ou null.
// eslint-disable-next-line no-undef
const version = typeof __VERSION_DU_JEU__ === "undefined" ? null : __VERSION_DU_JEU__;

let garder = $state(false); // cet appareil doit-il garder une copie ?
let pret = $state(false); // le service worker en service a-t-il dit sa copie complète ?
let arret = $state(false); // est-ce le service worker d'arrêt (pas de copie) ?
let avance = $state(null); // la dernière nouvelle de la préparation : { fait, total }, ou null
let echec = $state(null); // la raison du dernier échec de la préparation, ou null
let nouvelle = $state(false); // une version installée attend-elle la fermeture des pages ? (H3)

// L'INSTALLATION (tranche H2, 20/12/2026). Le navigateur qui sait installer le site (Chrome, Edge,
// sur Android et sur PC) l'offre par l'évènement « beforeinstallprompt ». On le garde, sans laisser
// le navigateur afficher son propre bandeau : « Installer le jeu sur cet appareil » ne se propose
// qu'une fois la copie prête, pour que le jeu installé s'ouvre aussi sans réseau (conception § 2,
// point 2). Le menu du navigateur (« Installer l'application », « Ajouter à l'écran d'accueil »)
// reste possible à tout moment.
let invitation = $state.raw(null); // l'évènement gardé (un objet du navigateur : pas de proxy), ou null
let installe = $state(false); // le jeu vient d'être installé (évènement « appinstalled »)
// Le jeu tourne-t-il déjà installé, dans sa fenêtre à lui ?
const autonome = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches;
// Depuis le 20/12/2026, sans condition d'adresse de retour ni de compte : seulement une page du jeu
// servie par le site (doitGarder), là où le navigateur peut installer.
if (typeof window !== "undefined" && doitGarder({ developpement, possible, chemin })) {
  window.addEventListener("beforeinstallprompt", (evenement) => {
    evenement.preventDefault();
    invitation = evenement;
  });
  window.addEventListener("appinstalled", () => {
    invitation = null;
    installe = true;
    garderLaCopie();
  });
}

// LE STOCKAGE PERSISTANT (H2) : demander au navigateur de ne pas effacer la copie quand l'appareil
// manque de place. Chrome l'accorde de lui-même à un site installé, sans rien demander à
// l'enfant ; ailleurs, la demande peut rester sans effet, et la copie se refait à la visite
// suivante (D5). On ne le demande que pour un jeu installé, ou qu'on installe : un navigateur qui
// poserait la question (Firefox) ne la pose pas à chaque visite.
let persistanceDemandee = false;
function garderLaCopie() {
  if (persistanceDemandee || typeof navigator === "undefined" || typeof navigator.storage?.persist !== "function") return;
  persistanceDemandee = true;
  navigator.storage.persist().catch(() => {});
}

// SUIT LA NOUVELLE VERSION (tranche H3) : une version installée qui attend (« waiting »), pendant
// que cette page est servie par la version en service. Elle s'ouvrira au prochain lancement (D4).
// À la toute première installation, il n'y a pas de version en service : rien à annoncer.
let suivie = null;
function suivreLaNouvelle(inscription) {
  if (!inscription || suivie === inscription) return;
  suivie = inscription;
  suivreLesNouvellesVersions(inscription, () => navigator.serviceWorker.controller !== null, (oui) => { nouvelle = oui; });
}

// Le canal où le service worker annonce sa préparation (hors-ligne/sw.js, annoncer).
let canal = null;
function ecouter() {
  if (canal !== null || typeof BroadcastChannel !== "function") return;
  canal = new BroadcastChannel("archipel-hors-ligne");
  canal.onmessage = ({ data }) => {
    if (data?.sorte === "avance") {
      avance = { fait: data.fait, total: data.total };
      echec = null; // une préparation qui reprend efface l'échec d'avant
    } else if (data?.sorte === "echec") {
      echec = data.raison;
    } else if (data?.sorte === "prete") {
      // Une copie vient d'être complétée : on redemande au service worker en service où en est
      // la sienne (c'est peut-être celle d'une version qui attend encore).
      demanderLEtat();
    }
  };
}

// DEMANDE au service worker en service si sa copie est complète (hors-ligne/sw.js, « état ? »).
// « Prêt à jouer sans réseau » ne se dit que sur sa réponse : une inscription active ne prouve
// pas qu'il y a une copie (relecture de H1, points 1, 2 et 4). S'il manque des fichiers, il les
// redemande, et l'avancement arrive sur le canal.
async function demanderLEtat() {
  const inscription = await navigator.serviceWorker.ready;
  const enService = inscription.active;
  if (!enService) return;
  const reponse = await new Promise((resoudre) => {
    const voie = new MessageChannel();
    const minuteur = setTimeout(() => resoudre(null), 5000);
    voie.port1.onmessage = ({ data }) => {
      clearTimeout(minuteur);
      resoudre(data);
    };
    enService.postMessage({ sorte: "etat?" }, [voie.port2]);
  });
  arret = reponse?.sorte === "arret";
  pret = reponse?.sorte === "prete";
  if (pret && autonome) garderLaCopie(); // le jeu installé, sa copie prête : qu'elle reste (H2)
  // Une copie incomplète se refait : la préparation commence, même avant sa première nouvelle.
  if (reponse?.sorte === "incomplete" && avance === null) avance = { fait: 0, total: 0 };
}

// Inscrit le service worker de la copie. Le navigateur le retélécharge à chaque inscription, et
// prépare une nouvelle copie s'il a changé (une nouvelle version du jeu).
async function inscrire() {
  ecouter();
  try {
    suivreLaNouvelle(await navigator.serviceWorker.register("./sw.js", { scope: "/" }));
  } catch {
    // Sans réseau, l'inscription échoue, mais le service worker déjà en service le reste.
    const inscription = await navigator.serviceWorker.getRegistration("/").catch(() => undefined);
    if (!inscription?.active) {
      echec = "reseau";
      return;
    }
    suivreLaNouvelle(inscription);
  }
  // Sans attendre : à la première installation, la réponse ne vient qu'une fois la copie faite.
  demanderLEtat();
}

// (Jusqu'au 20/12/2026, « oublier » désinscrivait le service worker et effaçait les copies quand
// l'appareil n'était pas, ou plus, rattaché. Depuis que la copie est pour tout appareil, plus rien ne
// l'efface de la page : le service worker d'arrêt (npm run hors-ligne:arret) reste le moyen de tout
// retirer, partout.)

// Les demandes passent l'une après l'autre : elles ne se croisent pas.
let fil = Promise.resolve();

export const horsLigne = {
  /**
    Prépare la copie de l'appareil : inscrit le service worker, qui prépare ou complète sa copie.
    Sur tout appareil depuis le 20/12/2026 (voir doitGarder) ; hors du site, en développement, ou si
    le navigateur ne sait pas, rien.
    Renvoie : une promesse, tenue quand c'est fait.
  */
  accorder() {
    garder = doitGarder({ developpement, possible, chemin });
    if (!garder) return fil;
    fil = fil.then(() => inscrire());
    return fil;
  },

  /**
    Le serveur vient de répondre à la sonde (la synchro pour un serveur intermittent, 20/12/2026 ;
    lib/sonde.js). Le navigateur ne cherche une nouvelle version du service worker qu'à l'ouverture
    d'une page : une appli ouverte pendant que le serveur dormait ne la verrait pas. Si le serveur
    sert une autre version que cette page, et qu'aucune n'attend déjà, on le lui demande donc :
    « update() » fait retélécharger sw.js et, s'il a changé, préparer la copie neuve ; la phrase
    « Une nouvelle version du jeu est prête » vient quand elle attend (D4 : elle s'ouvre au prochain
    lancement). ATTENTION : « register() » ne suffit pas. Pour une inscription qui existe déjà avec
    la même adresse, il rend l'inscription sans rien retélécharger (la règle du navigateur ; le banc
    serveur_intermittent.py l'a montré). Une copie que le réseau avait fait échouer se refait :
    on redemande son état au service worker, qui reprend ce qui manque (faireRevoirLaCopie).
    Reçoit : la version du serveur, { date, commit }, ou null.
    Renvoie : une promesse, tenue quand c'est fait.
  */
  voirLaVersionDuServeur(versionDuServeur) {
    if (developpement || !possible || !garder) return fil;
    fil = fil.then(async () => {
      if (!garder) return;
      const inscription = await navigator.serviceWorker.getRegistration("/").catch(() => undefined);
      const differe = laVersionDiffere(versionDuServeur, version);
      if (!faireRevoirLaCopie({ differe, nouvelle, echec, enCours: Boolean(inscription?.installing) })) return;
      // Pas encore de service worker (la première visite s'était faite sans serveur) : l'inscrire.
      if (!inscription) return inscrire();
      ecouter();
      suivreLaNouvelle(inscription);
      // Sans session (redirigé vers la connexion), sw.js ne vient pas : on réessaiera à la sonde suivante.
      if (differe && !nouvelle) await inscription.update().catch(() => {});
      if (echec !== null) demanderLEtat();
    }).catch(() => {}); // une surprise ici ne doit pas arrêter les demandes suivantes de la file
    return fil;
  },

  // La phrase de la copie, ou null (rien à dire).
  get phrase() {
    return phraseDeLaCopie(etatDeLaCopie({ garder, pret, arret, avance, echec }));
  },

  // « Une nouvelle version du jeu est prête… », ou null (tranche H3).
  get nouvelle() {
    return phraseDeLaNouvelleVersion({ garder, nouvelle });
  },

  // « Version du jeu : 15/12, 54552c7 ».
  get version() {
    return ligneDeLaVersion(version);
  },

  // Faut-il montrer « Installer le jeu sur cet appareil » ? (H2)
  get peutInstaller() {
    return proposerDInstaller({ etat: etatDeLaCopie({ garder, pret, arret, avance, echec }), invitation: invitation !== null, autonome });
  },

  // La phrase une fois le jeu installé, ou null (H2).
  get installation() {
    return installe ? PHRASE_INSTALLE : null;
  },

  /**
    Installe le jeu : le navigateur montre sa fenêtre (« Installer Archipel science ? »). L'enfant
    peut refuser ; le bouton reste alors, tant que le navigateur l'offre (il ne l'offre qu'une fois
    par invitation : on attend la suivante).
    Renvoie : une promesse, tenue quand l'enfant a répondu.
  */
  async installer() {
    const offerte = invitation;
    if (offerte === null) return;
    invitation = null;
    try {
      await offerte.prompt();
      const { outcome } = await offerte.userChoice;
      if (outcome === "accepted") garderLaCopie();
    } catch {
      // Le navigateur a retiré son offre : rien à faire, son menu reste possible.
    }
  },
};
