/*
  LA LISTE DE LA COPIE
  ====================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.2.

  Sur un appareil rattaché à un enfant, le navigateur garde une COPIE de tout ce qui se joue, pour
  que l'enfant joue sans réseau. Ce fichier dit quelles adresses entrent dans la copie :
    · le jeu entier (le dossier dist/, servi sous /jeu-physique/), sauf le service worker lui-même ;
    · les modules communs (/commun/…), sans leurs essais, comme le serveur les sert.
  Jusqu'au 23/12/2026, la page des exercices y entrait aussi (sa page, sa feuille de style, ses modules) :
  elle est partie avec l'ancienne appli, et la copie ne la contient plus. La partie « appli » de
  dresserLaListe est gardée vide, pour qu'une liste ancienne se lise encore.
  Chaque adresse porte l'EMPREINTE du fichier (un résumé de son contenu) : le service worker vérifie
  chaque fichier reçu avec elle, et ne retélécharge pas un fichier dont l'empreinte n'a pas changé.

  JAMAIS dans la copie : l'API, la connexion, la page du parent, l'aperçu de l'écran d'un enfant
  (ADRESSES_INTERDITES). Rien d'un enfant ne reste dans le cache d'un appareil (audit du 08/12).

  Logique pure : outils/hors-ligne/fabriquer.mjs lit les dossiers et calcule les empreintes, puis
  appelle dresserLaListe. Vérifié par liste.test.js, qui vérifie aussi, sur les vrais fichiers,
  que chaque module de la copie ne demande que des modules de la copie.
*/

/*
  LES FICHIERS DE dist QUI NE SUIVENT PAS DANS LA COPIE.
    sw.js                     la copie elle-même : elle ne se garde pas dedans ;
    index-d-apparition.json   l'index d'apparition (30/12/2026, visite guidée T5). Il dit, pour
                              chacune des ~2 200 clés du jeu, la version où elle est apparue :
                              près de cent kilo-octets. SEUL LE SERVEUR LE LIT, pour compter ce
                              qui est paru depuis le repère de Jérôme, sur sa page à lui. Le
                              garder dans la copie le ferait télécharger PAR CHAQUE ENFANT, sur
                              un téléphone, pour une page qu'il ne verra jamais.
  version.json, lui, reste : le jeu lit sa propre version hors ligne.
*/
const RESTENT_SUR_LE_SERVEUR = new Set(["sw.js", "index-d-apparition.json"]);

// Les débuts d'adresse qui n'entrent jamais dans la copie.
export const ADRESSES_INTERDITES = ["/api/", "/connexion", "/parent", "/apercu/"];

// Un nom de fichier qu'une adresse écrit tel quel : des lettres sans accent, des chiffres, « . _ - »,
// des dossiers séparés par « / ». Un autre nom (espace, accent…) serait écrit autrement par le
// navigateur (« %20 ») : on le refuse plutôt que de risquer un fichier introuvable dans la copie.
const NOM_SIMPLE = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/;

// Vérifie un fichier reçu : un nom simple, une empreinte. Renvoie le fichier, ou lève une erreur.
function verifier({ chemin, empreinte }) {
  if (typeof chemin !== "string" || !NOM_SIMPLE.test(chemin) || chemin.split("/").includes("..")) {
    throw new Error(`Copie hors ligne : le nom « ${chemin} » ne s'écrit pas tel quel dans une adresse.`);
  }
  if (typeof empreinte !== "string" || empreinte === "") {
    throw new Error(`Copie hors ligne : le fichier « ${chemin} » n'a pas d'empreinte.`);
  }
  return { chemin, empreinte };
}

// L'adresse d'un fichier de l'ancienne appli dans la copie : aucune, depuis le retrait (23/12/2026).
function adresseDansLAppli() {
  return null;
}

// L'adresse d'un module commun (chemin relatif à commun/), ou null.
function adresseDansCommun(chemin) {
  return /^[^/]+\.js$/.test(chemin) && !chemin.endsWith(".test.js") ? "/commun/" + chemin : null;
}

/**
  DRESSE LA LISTE de la copie.
  Reçoit un objet, chaque partie étant une liste de { chemin, empreinte }, le chemin relatif à
  son dossier ("assets/jeu-A1.js") :
    jeu    : les fichiers de jeu-physique/dist ;
    appli  : les fichiers de olympiade/client ;
    commun : les fichiers de commun/.
  Renvoie : la liste des { chemin, empreinte } à garder, où « chemin » est l'adresse servie
            ("/jeu-physique/assets/jeu-A1.js"), triée par adresse.
  Lève une erreur sur un nom qui ne s'écrit pas tel quel dans une adresse, ou sans empreinte.
*/
export function dresserLaListe({ jeu = [], appli = [], commun = [] }) {
  const liste = [];
  for (const fichier of jeu.map(verifier)) {
    if (!RESTENT_SUR_LE_SERVEUR.has(fichier.chemin)) {
      liste.push({ chemin: "/jeu-physique/" + fichier.chemin, empreinte: fichier.empreinte });
    }
  }
  // Dans l'appli et les modules communs, on ne vérifie que ce qui entre dans la copie : un
  // fichier de passage (.DS_Store, une sauvegarde d'éditeur) ne fait pas échouer le build.
  for (const fichier of appli) {
    const adresse = typeof fichier.chemin === "string" ? adresseDansLAppli(fichier.chemin) : null;
    if (adresse !== null) liste.push({ chemin: adresse, empreinte: verifier(fichier).empreinte });
  }
  for (const fichier of commun) {
    const adresse = typeof fichier.chemin === "string" ? adresseDansCommun(fichier.chemin) : null;
    if (adresse !== null) liste.push({ chemin: adresse, empreinte: verifier(fichier).empreinte });
  }
  // Ceinture et bretelles : la règle des adresses interdites est vérifiée ici aussi.
  const interdite = liste.find(({ chemin }) => ADRESSES_INTERDITES.some((debut) => chemin.startsWith(debut)));
  if (interdite) throw new Error(`Copie hors ligne : « ${interdite.chemin} » ne doit jamais être gardé.`);
  return liste.sort((a, b) => (a.chemin < b.chemin ? -1 : a.chemin > b.chemin ? 1 : 0));
}

/**
  L'EMPREINTE DE LA VERSION : un résumé de toute la liste. Elle nomme la copie, et elle change
  dès qu'un fichier change, apparaît ou disparaît : le navigateur voit alors un nouveau service
  worker, et prépare la nouvelle copie.
  Reçoit : la liste (dresserLaListe), et hacher(texte) → une empreinte (fabriquer.mjs la donne).
  Renvoie : l'empreinte de la liste.
*/
export function empreinteDeLaVersion(liste, hacher) {
  return hacher(liste.map(({ chemin, empreinte }) => `${chemin} ${empreinte}`).join("\n"));
}
