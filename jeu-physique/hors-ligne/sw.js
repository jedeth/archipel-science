/*
  LE SERVICE WORKER DE LA COPIE (le corps)
  ========================================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.3 et § 5.4.

  Un service worker est un petit programme que le navigateur garde pour un site, et qui voit
  passer toutes ses requêtes. Celui-ci tient une COPIE de tout ce qui se joue (le jeu, la page des
  exercices, les modules communs), pour qu'un enfant joue sans réseau. Depuis le 20/12/2026, il est
  inscrit sur tout appareil où le site sert le jeu, rattaché à un enfant ou non, compte parent
  compris : c'est aussi lui dont le navigateur a besoin pour installer l'appli
  (src/hors-ligne/hors-ligne.svelte.js ; jusque-là, seulement sur un appareil rattaché).

  CE FICHIER N'EST PAS SERVI TEL QUEL. outils/hors-ligne/fabriquer.mjs écrit dist/sw.js : d'abord
  VERSION et LISTE (les adresses de la copie et leurs empreintes), puis src/hors-ligne/regles.js
  (quoiFaire, raisonDeLEchec), puis ce corps. Essayé par src/hors-ligne/sw.test.js, sur le fichier
  assemblé.

  Les trois moments :
    · INSTALL : la préparation d'une copie neuve, d'un bloc. Chaque fichier est vérifié par son
      empreinte ; s'il en manque un, la copie n'est pas mise en service, et la préparation
      reprendra à la visite suivante, sans retélécharger ce qui est déjà vérifié ;
    · ACTIVATE : la copie neuve remplace l'ancienne. Cela n'arrive qu'au lancement suivant, quand
      plus aucune page du site n'est ouverte (D4) : jamais au milieu d'une étape ;
    · FETCH : chaque requête, selon quoiFaire. L'API, la connexion, la page du parent, l'aperçu ne
      sont jamais touchés.
*/

const PREFIXE = "archipel-copie-";
const NOM = "archipel-copie-" + VERSION;
const CHEMINS = new Set(LISTE.map((fichier) => fichier.chemin));
const EMPREINTES = new Map(LISTE.map((fichier) => [fichier.chemin, fichier.empreinte]));
// L'empreinte d'un fichier gardé voyage avec lui, dans cet en-tête : une version suivante sait
// ainsi, sans le relire, s'il a changé.
const ENTETE = "X-Archipel-Empreinte";
// Le temps laissé au réseau pour une page, avant de servir celle de la copie.
const DELAI_DE_LA_PAGE_MS = 4000;
// Les fichiers téléchargés en même temps pendant la préparation.
const A_LA_FOIS = 6;

// Le canal où la préparation annonce son avancement. La page l'écoute (hors-ligne.svelte.js).
const canal = typeof BroadcastChannel === "function" ? new BroadcastChannel("archipel-hors-ligne") : null;
function annoncer(message) {
  try {
    canal?.postMessage({ version: VERSION, ...message });
  } catch {
    // Une annonce perdue ne change rien à la copie.
  }
}

// L'empreinte d'un contenu : les 16 premiers caractères de son SHA-256, comme fabriquer.mjs.
async function empreinteDe(octets) {
  const resume = new Uint8Array(await crypto.subtle.digest("SHA-256", octets));
  return Array.from(resume, (octet) => octet.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

// Une erreur de la préparation, avec sa raison (lue par raisonDeLEchec).
function echec(raison, message) {
  return Object.assign(new Error(message), { raison });
}

// Un fichier déjà gardé, dans l'une des copies du site (l'ancienne version, ou une préparation
// interrompue), dont le contenu a bien l'empreinte voulue ; ou null. L'empreinte est RECALCULÉE :
// un script de la page peut réécrire une entrée de la copie, en-tête compris (relecture de H1).
async function dejaVerifie(chemin, empreinte, copies) {
  for (const copie of copies) {
    const gardee = await copie.match(chemin);
    if (!gardee || gardee.headers.get(ENTETE) !== empreinte) continue;
    const octets = await gardee.arrayBuffer();
    if ((await empreinteDe(octets)) === empreinte) return new Response(octets, { status: 200, headers: gardee.headers });
  }
  return null;
}

// Télécharge un fichier et le vérifie. Renvoie la réponse à garder, ou lève une erreur.
// « redirect: manual » : si la session s'est éteinte, le serveur renvoie vers la connexion ; cette
// page-là ne doit jamais entrer dans la copie à la place d'un fichier.
async function telecharger(chemin, empreinte) {
  const reponse = await fetch(chemin, { redirect: "manual", cache: "no-cache", credentials: "same-origin" });
  if (reponse.type === "opaqueredirect" || (reponse.status >= 300 && reponse.status < 400)) {
    throw echec("session", `${chemin} : le serveur renvoie vers la connexion.`);
  }
  // Un fichier de la liste que le serveur n'a pas : il sert une autre version que celle-ci.
  if (reponse.status === 404) throw echec("empreinte", `${chemin} : absent du serveur.`);
  if (!reponse.ok) throw new Error(`${chemin} : le serveur répond ${reponse.status}.`);
  const octets = await reponse.arrayBuffer();
  if ((await empreinteDe(octets)) !== empreinte) throw echec("empreinte", `${chemin} : ce n'est pas le fichier attendu.`);
  // On ne garde que le type du contenu : la longueur et l'encodage du serveur (gzip) ne
  // décrivent plus ce contenu, déjà décodé.
  const entetes = new Headers({ [ENTETE]: empreinte });
  const type = reponse.headers.get("Content-Type");
  if (type) entetes.set("Content-Type", type);
  return new Response(octets, { status: 200, headers: entetes });
}

// LA PRÉPARATION : tous les fichiers de la liste dans la copie neuve, ou rien de mis en service.
async function preparer() {
  const copie = await caches.open(NOM);
  const copies = [];
  for (const nom of await caches.keys()) if (nom.startsWith(PREFIXE)) copies.push(await caches.open(nom));
  const total = LISTE.length;
  let fait = 0;
  let arrete = false;
  annoncer({ sorte: "avance", fait, total });
  const file = [...LISTE];
  const ouvrier = async () => {
    while (file.length > 0 && !arrete) {
      const { chemin, empreinte } = file.shift();
      try {
        const gardee = (await dejaVerifie(chemin, empreinte, copies)) ?? (await telecharger(chemin, empreinte));
        await copie.put(chemin, gardee);
      } catch (erreur) {
        arrete = true; // les autres ouvriers finissent leur fichier, puis s'arrêtent
        throw erreur;
      }
      fait += 1;
      annoncer({ sorte: "avance", fait, total });
    }
  };
  // On attend que chaque ouvrier ait fini son fichier : ce qui est vérifié reste dans la copie
  // neuve, et la préparation suivante le reprendra.
  const resultats = await Promise.allSettled(Array.from({ length: A_LA_FOIS }, ouvrier));
  const rate = resultats.find((resultat) => resultat.status === "rejected");
  if (rate) {
    annoncer({ sorte: "echec", raison: raisonDeLEchec(rate.reason) });
    throw rate.reason;
  }
  annoncer({ sorte: "prete" });
}

// Une seule préparation à la fois : l'installation, et les demandes de la page (« état ? »).
let enCours = null;
function preparerUneFois() {
  if (enCours === null) enCours = preparer().finally(() => { enCours = null; });
  return enCours;
}

self.addEventListener("install", (evenement) => {
  evenement.waitUntil(preparerUneFois());
});

// LA COPIE EST-ELLE COMPLÈTE ? Elle a pu être effacée après l'installation : « Ce n'est pas mon
// appareil » puis « C'est mon appareil » dans la même page (le navigateur reprend alors
// l'inscription sans rien réinstaller), une autre version qui l'a effacée, le navigateur qui a
// manqué de place (relecture de H1, points 1 et 2).
async function copieComplete() {
  if (!(await caches.has(NOM))) return false;
  const copie = await caches.open(NOM);
  return (await copie.keys()).length >= LISTE.length;
}

// LA PAGE DEMANDE « état ? » (hors-ligne.svelte.js), avec un port pour la réponse. « Prêt à jouer
// sans réseau » ne se dit que sur cette réponse. Une copie incomplète se refait aussitôt :
// l'avancement est annoncé sur le canal, comme à l'installation.
self.addEventListener("message", (evenement) => {
  if (evenement.data?.sorte !== "etat?") return;
  const port = evenement.ports?.[0];
  evenement.waitUntil((async () => {
    if (await copieComplete()) {
      port?.postMessage({ sorte: "prete", version: VERSION });
      return;
    }
    port?.postMessage({ sorte: "incomplete", version: VERSION });
    try {
      await preparerUneFois();
    } catch {
      // L'échec est annoncé sur le canal (preparer) ; la page le dit.
    }
  })());
});

// LA MISE EN SERVICE : les autres copies sont effacées (l'ancienne version, une préparation
// abandonnée), puis le service worker prend la main sur les pages déjà ouvertes. Mais pas
// pendant qu'une autre version s'installe ou attend : ce serait effacer la copie qu'elle remplit
// (relecture de H1, point 2). La suivante fera le ménage en se mettant en service.
self.addEventListener("activate", (evenement) => {
  evenement.waitUntil((async () => {
    const uneAutreArrive = self.registration.installing !== null || self.registration.waiting !== null;
    if (!uneAutreArrive) {
      for (const nom of await caches.keys()) {
        if (nom.startsWith(PREFIXE) && nom !== NOM) await caches.delete(nom);
      }
    }
    await self.clients.claim();
  })());
});

// Un fichier de la copie. Toujours en nommant la copie : « caches.open » recréerait, vide, une
// copie effacée par « Ce n'est pas mon appareil ». S'il manque, le réseau.
async function deLaCopie(cle) {
  return caches.match(cle, { cacheName: NOM });
}

// Le réseau, au plus « delai » millisecondes. Renvoie la réponse, ou null (pas de réseau, trop
// lent, ou le serveur en panne : 500 et plus, ce que rend un relais quand l'appli redémarre).
async function duReseau(requete, delai) {
  let minuteur;
  const trop = new Promise((resoudre) => { minuteur = setTimeout(() => resoudre(null), delai); });
  try {
    const reponse = await Promise.race([fetch(requete), trop]);
    return reponse !== null && reponse.status >= 500 ? null : reponse;
  } catch {
    return null;
  } finally {
    clearTimeout(minuteur);
  }
}

// Un fichier de la liste. La copie ne le sert qu'aux pages de jeu (le jeu, la page des
// exercices) : la page du parent, la connexion, ou « /exercices/ », servies par le réseau, le
// reçoivent du réseau aussi, pour ne pas mêler deux versions (relecture de H1, point 5). Une
// demande sans page connue (fermée entre-temps) reçoit la copie.
async function servirUnFichier(evenement, cle) {
  const requete = evenement.request;
  const page = evenement.clientId ? await self.clients.get(evenement.clientId) : undefined;
  if (page && !estUnePageDeJeu(new URL(page.url).pathname)) return fetch(requete);
  return (await deLaCopie(cle)) ?? fetch(requete);
}

// Une promesse, au plus « delai » millisecondes ; null si elle échoue ou tarde.
async function auPlus(promesse, delai) {
  let minuteur;
  const trop = new Promise((resoudre) => { minuteur = setTimeout(() => resoudre(null), delai); });
  try {
    return await Promise.race([promesse, trop]);
  } catch {
    return null;
  } finally {
    clearTimeout(minuteur);
  }
}

// UNE PAGE DE JEU : le réseau d'abord, pour que le serveur dise si la session vit (D3).
async function servirUnePage(requete, { cle, renvoi }) {
  const reponse = await duReseau(requete, DELAI_DE_LA_PAGE_MS);
  if (reponse === null) {
    // Pas de réseau : le renvoi prévu, ou la page gardée.
    if (renvoi !== null) return Response.redirect(renvoi, 302);
    return (await deLaCopie(cle)) ?? Response.error();
  }
  // Une redirection (la connexion), une erreur : telle quelle.
  if (cle === null || reponse.type === "opaqueredirect" || reponse.status !== 200) return reponse;
  // La page du serveur est-elle celle de la copie ? Sinon, une nouvelle version est en ligne,
  // pas encore installée ici : on sert la page de la copie, pour que la page et ses fichiers
  // soient d'une même version. La nouvelle s'ouvrira au lancement suivant (D4).
  const gardee = await deLaCopie(cle);
  if (!gardee) return reponse;
  // Le corps peut se couper en route, ou tarder : la page de la copie (relecture de H1).
  const octets = await auPlus(reponse.clone().arrayBuffer(), DELAI_DE_LA_PAGE_MS);
  if (octets === null) return gardee;
  return (await empreinteDe(octets)) === EMPREINTES.get(cle) ? reponse : gardee;
}

// « Le jeu est-il là ? » (la page des exercices, pour son onglet) : le serveur, ou, sans réseau,
// « oui » si la page du jeu est dans la copie.
async function repondreALaTete(requete) {
  const reponse = await duReseau(requete, DELAI_DE_LA_PAGE_MS);
  if (reponse !== null) return reponse;
  return new Response(null, { status: (await deLaCopie("/jeu-physique/index.html")) ? 200 : 503 });
}

self.addEventListener("fetch", (evenement) => {
  const requete = evenement.request;
  const adresse = new URL(requete.url);
  if (adresse.origin !== self.location.origin) return;
  const plan = quoiFaire({ methode: requete.method, mode: requete.mode, chemin: adresse.pathname, recherche: adresse.search }, CHEMINS);
  if (plan.sorte === "fichier") evenement.respondWith(servirUnFichier(evenement, plan.cle));
  else if (plan.sorte === "page") evenement.respondWith(servirUnePage(requete, plan));
  else if (plan.sorte === "tete-du-jeu") evenement.respondWith(repondreALaTete(requete));
  // « passer » : rien. Le navigateur fait comme si le service worker n'existait pas.
});
