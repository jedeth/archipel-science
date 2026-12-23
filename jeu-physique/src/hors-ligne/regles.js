/*
  LES RÈGLES DE LA COPIE
  ======================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.3 et § 5.6.

  Deux sortes de règles, toutes pures :
    · pour le SERVICE WORKER : que faire d'une requête (quoiFaire), et pourquoi une préparation
      a échoué (raisonDeLEchec) ;
    · pour la PAGE : faut-il garder une copie sur cet appareil (doitGarder), où en est-elle
      (etatDeLaCopie), quelle phrase l'écrire (phraseDeLaCopie), et la ligne de la version.

  CE FICHIER EST RECOPIÉ DANS LE SERVICE WORKER par outils/hors-ligne/fabriquer.mjs, ses « export »
  retirés. Il n'importe donc RIEN, et n'exporte que des « const » et des « function »
  (regles.test.js le vérifie). La page, elle, l'importe comme un module ordinaire.
*/

// Les débuts d'adresse que le service worker ne touche JAMAIS, quoi qu'on lui demande : l'API, la
// connexion, la page du parent, l'aperçu de l'écran d'un enfant. Les mêmes que ceux de la liste
// (ADRESSES_INTERDITES, liste.js : regles.test.js vérifie qu'elles sont égales).
export const INTERDITES = ["/api/", "/connexion", "/parent", "/apercu/"];

// L'adresse où le serveur envoie un élève qui ouvre le site (olympiade/serveur.js, la même) :
// sans réseau, le service worker fait pareil. Depuis le retrait de l'ancienne appli (23/12/2026), le jeu
// est l'appli, et son adresse de retour est « / ».
export const ACCUEIL_DU_JEU = "/jeu-physique/?retour=/";

/*
  L'accueil du jeu pour une adresse ancienne (23/12/2026) : « ?geste=DIST » (l'ancienne porte d'une étape
  des parenthèses) est gardé, pour que le jeu ouvre la série de cette étape ; le reste de la question est
  oublié, comme le serveur le fait (olympiade/serveur.js, versLaBonnePage).
  Reçoit : la question (« ?geste=DIST&retour=… », ou ""). Renvoie : l'adresse du jeu.
*/
function accueilPour(recherche) {
  const geste = new URLSearchParams(recherche).get("geste");
  return typeof geste === "string" && /^[A-Z][A-Z0-9_]{0,39}$/.test(geste) ? `${ACCUEIL_DU_JEU}&geste=${geste}` : ACCUEIL_DU_JEU;
}

/**
  QUE FAIRE D'UNE REQUÊTE.
  Reçoit :
    requete : { methode ("GET"), mode ("navigate" pour une page, sinon "cors", "no-cors"…),
                chemin (l'adresse sans la question : "/exercices"),
                recherche (la question, "?geste=DIST&retour=…", ou "") } ;
    chemins : l'ensemble (Set) des adresses de la copie.
  Renvoie une seule de ces réponses :
    { sorte: "fichier", cle }        : un fichier de la copie, servi depuis elle ;
    { sorte: "page", cle, renvoi }   : une page de jeu. Le réseau d'abord ; sans réseau, la page
                                       gardée sous « cle », ou un renvoi vers « renvoi » ;
    { sorte: "tete-du-jeu" }         : la question « le jeu est-il là ? » de la page des exercices
                                       (HEAD /jeu-physique/) ;
    { sorte: "passer" }              : le service worker n'intervient pas.
*/
export function quoiFaire({ methode, mode, chemin, recherche }, chemins) {
  const passer = { sorte: "passer" };
  if (INTERDITES.some((debut) => chemin.startsWith(debut))) return passer;
  if (methode === "HEAD") return chemin === "/jeu-physique/" ? { sorte: "tete-du-jeu" } : passer;
  if (methode !== "GET") return passer;
  if (mode === "navigate") {
    if (chemin === "/jeu-physique/") {
      // Sans adresse de retour, le jeu ne saurait pas qui joue : le serveur le renvoie vers
      // celui de l'élève ; sans réseau, on fait de même.
      const avecRetour = new URLSearchParams(recherche).has("retour");
      return avecRetour ? { sorte: "page", cle: "/jeu-physique/index.html", renvoi: null } : { sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU };
    }
    // L'accueil, et « /exercices », qui reste une adresse vivante depuis le retrait de l'ancienne appli
    // (23/12/2026 : des favoris, des icônes installées y mènent) : le serveur envoie l'élève vers le jeu ;
    // sans réseau, on fait de même, « ?geste=… » compris.
    if (chemin === "/" || chemin === "/exercices" || chemin === "/index.html") return { sorte: "page", cle: null, renvoi: accueilPour(recherche) };
    // Une autre page de la copie, ouverte directement (« /jeu-physique/imprimer-les-cartes.html ») :
    // comme une page, le réseau d'abord. En ligne, sans session, le serveur mène à la connexion :
    // rien ne s'ouvre depuis la copie en ligne sans session (D3 ; relecture de H1, point 7).
    return chemins.has(chemin) ? { sorte: "page", cle: chemin, renvoi: null } : passer;
  }
  if (recherche === "" && chemins.has(chemin)) return { sorte: "fichier", cle: chemin };
  return passer;
}

/**
  LES PAGES DE JEU : celles auxquelles la copie sert ses fichiers (le jeu, la page des exercices).
  Une autre page (la page du parent, la connexion, l'aperçu) charge aussi des fichiers de la liste
  (/style.css, /js/gabarits.js, /commun/…) ; elle les reçoit du réseau, comme sa page, pour ne pas
  mêler deux versions (relecture de H1, point 5).
  Reçoit : l'adresse de la page qui demande, sans la question ("/parent"). Renvoie : true ou false.
*/
export function estUnePageDeJeu(chemin) {
  // (Jusqu'au 23/12/2026, la page des exercices, « /exercices », en était une aussi.)
  return chemin.startsWith("/jeu-physique/");
}

/**
  POURQUOI UNE PRÉPARATION A ÉCHOUÉ.
  Reçoit : l'erreur levée pendant la préparation. Le service worker pose lui-même « raison » sur
           les siennes : "session" (le serveur a renvoyé vers la connexion), "empreinte" (un
           fichier reçu n'est pas celui de la liste).
  Renvoie : "stockage" (la mémoire de l'appareil est pleine), "session", "empreinte", ou
            "reseau" (tout le reste : le réseau a manqué).
*/
export function raisonDeLEchec(erreur) {
  if (erreur?.name === "QuotaExceededError") return "stockage";
  if (erreur?.raison === "session" || erreur?.raison === "empreinte") return erreur.raison;
  return "reseau";
}

/**
  FAUT-IL GARDER UNE COPIE SUR CET APPAREIL ? (conception, D2 ; élargie le 20/12/2026, « rendre
  l'appli installable partout », journal/2026-12-20-installable-et-synchro.md)
  Jusqu'au 20/12, seulement un appareil RATTACHÉ à un enfant, et ouvert par l'appli (avec une
  adresse de retour). Un compte parent, un appareil où l'enfant avait répondu « Non », un jeu ouvert
  seul n'avaient donc pas de service worker, et le navigateur ne pouvait pas installer l'appli
  (Jérôme, sur son téléphone : « installation pas possible »). Depuis, TOUT APPAREIL où le jeu
  s'ouvre garde la copie : elle ne contient que des fichiers de code et d'images, les mêmes pour
  tous, aucune donnée d'un enfant. Les données, elles, restent rattachées comme avant (« Cet appareil
  est-il à toi ? », lib/depot.js) ; le bouton de retour vers l'exerciseur suit toujours l'adresse de
  retour.
  Une condition reste : que la page soit servie PAR LE SITE, sous « /jeu-physique/ », le seul endroit
  où le serveur sert sw.js avec sa portée « / » (l'en-tête Service-Worker-Allowed, olympiade/
  serveur.js). L'APK (« https://localhost/ », sans sw.js : « npm run android » ne le fabrique pas) et
  le jeu ouvert par « vite preview » n'en ont pas ; ils n'essaient donc rien, comme avant, quand
  l'absence d'adresse de retour les écartait.
  Reçoit : { developpement (vrai sous « npm run dev »), possible (le navigateur sait-il le faire),
           chemin (le chemin de la page, window.location.pathname) }.
  Renvoie : true sur une page du jeu servie par le site, hors développement, si le navigateur sait.
*/
export function doitGarder({ developpement, possible, chemin }) {
  return !developpement && possible === true && typeof chemin === "string" && chemin.startsWith("/jeu-physique/");
}

/**
  OÙ EN EST LA COPIE.
  Reçoit : { garder (doitGarder), pret (le service worker en service a dit sa copie complète),
           arret (c'est le service worker d'arrêt : il n'y a pas de copie), avance ({ fait,
           total } : la dernière nouvelle d'une préparation, ou null), echec (la raison du
           dernier échec, ou null) }.
  Renvoie : { sorte: "aucune" } | { sorte: "prete" } | { sorte: "echec", raison }
            | { sorte: "preparation", pourcent }. Sans nouvelle (avance null), rien : « aucune ».
  Une copie complète en service l'emporte : la préparation d'une nouvelle version se fait sans
  bruit. « Prêt » ne se dit que sur la parole du service worker, qui a compté sa copie : une
  inscription active ne suffit pas (relecture de H1, points 1, 2 et 4).
*/
export function etatDeLaCopie({ garder, pret, arret, avance, echec }) {
  if (!garder || arret) return { sorte: "aucune" };
  if (pret) return { sorte: "prete" };
  if (echec !== null && echec !== undefined) return { sorte: "echec", raison: echec };
  // Aucune nouvelle encore (ni du service worker, ni du canal) : rien à dire. Sinon, après le
  // service worker d'arrêt, la page annoncerait une préparation qui n'a pas lieu.
  if (avance === null || avance === undefined) return { sorte: "aucune" };
  const { fait = 0, total = 0 } = avance;
  return { sorte: "preparation", pourcent: total > 0 ? Math.floor((100 * fait) / total) : 0 };
}

/**
  LA PHRASE DE LA COPIE, en bas de la liste du jeu, sous celle du dépôt.
  Reçoit : un état (etatDeLaCopie). Renvoie : la phrase, ou null s'il n'y a rien à dire.
*/
export function phraseDeLaCopie(etat) {
  switch (etat?.sorte) {
    case "preparation": return `Préparation pour jouer sans réseau : ${etat.pourcent} %.`;
    case "prete": return "Prêt à jouer sans réseau.";
    case "echec":
      if (etat.raison === "stockage") return "Cet appareil n'a pas pu garder le jeu pour jouer sans réseau : sa mémoire est pleine.";
      if (etat.raison === "session") return "La préparation pour jouer sans réseau reprendra à ta prochaine connexion.";
      return "La préparation pour jouer sans réseau s'est arrêtée : elle reprendra à ta prochaine visite.";
    default: return null;
  }
}

/**
  LA LIGNE DE LA VERSION (conception, D4).
  Reçoit : { date ("15/12"), commit ("54552c7") }, posé au build par vite.config.js, ou null.
  Renvoie : « Version du jeu : 15/12, 54552c7 », ou « Version du jeu : inconnue ».
*/
export function ligneDeLaVersion(version) {
  const { date, commit } = version ?? {};
  if (typeof date !== "string" || typeof commit !== "string" || date === "" || commit === "") return "Version du jeu : inconnue";
  return `Version du jeu : ${date}, ${commit}`;
}

/*
  Suit une inscription de service worker, et dit à chaque changement si une nouvelle version est
  prête et attend (route A, H3, § 5.6).
  Reçoit : l'inscription (ServiceWorkerRegistration) ; aEnService() : vrai si une version est déjà
           en service (navigator.serviceWorker.controller) : à la toute première installation, il
           n'y a rien à annoncer ; dire(vrai ou faux).
  Écoute le service worker qui s'installe DÉJÀ (relecture de H3 : la mise à jour lancée par la
  navigation peut avoir commencé avant l'inscription, et son « updatefound » être passé), puis
  ceux que « updatefound » annoncera.
*/
export function suivreLesNouvellesVersions(inscription, aEnService, dire) {
  const voir = () => dire(inscription.waiting != null && aEnService());
  const suivre = (sw) => sw?.addEventListener("statechange", voir);
  voir();
  suivre(inscription.installing);
  inscription.addEventListener("updatefound", () => suivre(inscription.installing));
}

/**
  LA NOUVELLE VERSION ANNONCÉE (route A, tranche H3 ; conception § 2, point 5, et § 5.6).
  Reçoit : { garder (doitGarder), nouvelle (une version installée attend la fermeture de toutes
           les pages) }.
  Renvoie : la phrase, ou null. Rien ne change au milieu d'une étape : elle s'ouvre au prochain
            lancement (D4).
*/
export function phraseDeLaNouvelleVersion({ garder, nouvelle }) {
  return garder && nouvelle ? "Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement." : null;
}

/**
  FAUT-IL REVOIR LA COPIE quand le serveur répond à la sonde ? (la synchro pour un serveur
  intermittent, 20/12/2026 ; jeu-physique/src/lib/sonde.js)
  L'appli a pu rester ouverte pendant que le serveur dormait : son service worker n'a pas vu la
  nouvelle version, que le navigateur ne cherche qu'à l'ouverture d'une page. On le réinscrit donc
  quand la sonde trouve le serveur.
  Reçoit : { differe (le serveur sert une autre version que cette page), nouvelle (une version
           installée attend déjà la fermeture des pages), echec (la raison du dernier échec de la
           préparation, ou null), enCours (un service worker s'installe en ce moment) }.
  Renvoie : true pour une autre version que rien n'attend encore, ou pour une copie que le réseau
            avait fait échouer ; jamais pendant une installation.
*/
export function faireRevoirLaCopie({ differe, nouvelle, echec, enCours }) {
  if (enCours === true) return false;
  return (differe === true && nouvelle !== true) || echec === "reseau";
}

/**
  FAUT-IL PROPOSER « INSTALLER LE JEU SUR CET APPAREIL » ? (route A, tranche H2, 20/12/2026 ;
  conception § 2, point 2)
  Reçoit : { etat (etatDeLaCopie), invitation (le navigateur a-t-il offert d'installer le site :
           l'évènement « beforeinstallprompt », gardé ; vrai ou faux), autonome (le jeu tourne-t-il
           déjà installé, dans sa fenêtre à lui, sans barre du navigateur) }.
  Renvoie : true seulement quand la copie est prête (installé, le jeu doit s'ouvrir sans réseau),
            que le navigateur sait installer, et que ce n'est pas déjà fait.
*/
export function proposerDInstaller({ etat, invitation, autonome }) {
  return etat?.sorte === "prete" && invitation === true && autonome !== true;
}

// Ce que dit le bouton, et la phrase une fois le jeu installé (H2).
export const BOUTON_INSTALLER = "Installer le jeu sur cet appareil";
export const PHRASE_INSTALLE = "Le jeu est installé : son icône « Archipel » est sur l'écran de cet appareil.";
