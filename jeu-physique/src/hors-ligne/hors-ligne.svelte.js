/*
  LA COPIE POUR JOUER SANS RÉSEAU : LA PARTIE VIVANTE
  ===================================================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.6 et D2.

  Un seul objet, « horsLigne », partagé par le jeu :
    · App.svelte lui dit, à l'ouverture et à chaque changement, à qui l'appareil est rattaché
      (accorder) ;
    · la liste (Accueil.svelte) lit la phrase de la copie, celle d'une nouvelle version qui attend
      (tranche H3) et la ligne de la version.

  Sur un appareil RATTACHÉ à un enfant, ouvert par l'appli, il inscrit le service worker de la
  copie (./sw.js, fabriqué au build par outils/hors-ligne/fabriquer.mjs), avec la portée « / » :
  il couvre ainsi le jeu, la page des exercices et l'accueil. Sur un appareil qui ne l'est pas, ou
  plus (« Ce n'est pas mon appareil »), il le désinscrit et efface les copies. Sans appli (l'APK, le
  jeu ouvert seul) ou en développement, il ne fait rien.

  Les règles (faut-il garder une copie, où en est-elle, quelle phrase) sont dans regles.js, qui est
  testé. Cette partie-ci est vérifiée au banc, dans un vrai navigateur (essais/hors_ligne.py).
*/
import { adresseDeRetour } from "../lib/retour.js";
import { doitGarder, etatDeLaCopie, ligneDeLaVersion, phraseDeLaCopie, phraseDeLaNouvelleVersion } from "./regles.js";

const PREFIXE = "archipel-copie-";
const retour = adresseDeRetour(window.location.search);
const developpement = import.meta.env.DEV;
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

// SUIT LA NOUVELLE VERSION (tranche H3) : une version installée qui attend (« waiting »), pendant
// que cette page est servie par la version en service. Elle s'ouvrira au prochain lancement (D4).
// À la toute première installation, il n'y a pas de version en service : rien à annoncer.
let suivie = null;
function suivreLaNouvelle(inscription) {
  if (!inscription || suivie === inscription) return;
  suivie = inscription;
  const voir = () => { nouvelle = inscription.waiting !== null && navigator.serviceWorker.controller !== null; };
  voir();
  inscription.addEventListener("updatefound", () => {
    inscription.installing?.addEventListener("statechange", voir);
  });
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

// Désinscrit le service worker du site et efface les copies. Les pages ouvertes gardent le leur
// jusqu'à leur fermeture ; il passe alors au réseau ce qui manque à la copie effacée.
async function oublier() {
  pret = false;
  arret = false;
  nouvelle = false;
  suivie = null;
  avance = null;
  echec = null;
  try {
    const inscription = await navigator.serviceWorker.getRegistration("/");
    if (inscription) await inscription.unregister();
    for (const nom of await caches.keys()) if (nom.startsWith(PREFIXE)) await caches.delete(nom);
  } catch {
    // Un navigateur qui refuse : il n'y a rien à oublier.
  }
}

// Les demandes passent l'une après l'autre : un rattachement suivi d'un détachement ne se
// croisent pas.
let fil = Promise.resolve();

export const horsLigne = {
  /**
    Accorde la copie à l'appareil.
    Reçoit : l'enfant à qui l'appareil est rattaché (depot.vue.joueur), ou null.
    Renvoie : une promesse, tenue quand c'est fait.
  */
  accorder(joueur) {
    garder = doitGarder({ retour, joueur, developpement, possible });
    // Sans appli, en développement, ou si le navigateur ne sait pas : on ne touche à rien.
    if (retour === null || developpement || !possible) return fil;
    const voulu = garder;
    fil = fil.then(() => (voulu ? inscrire() : oublier()));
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
};
