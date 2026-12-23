/*
  LES RÈGLES DE LA COPIE : que faire d'une requête, quelle phrase afficher (route A, tranche H1).
  Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.3 et § 5.6.
*/
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADRESSES_INTERDITES } from "./liste.js";
import {
  ACCUEIL_DU_JEU, BOUTON_INSTALLER, INTERDITES, PHRASE_INSTALLE, doitGarder, estUnePageDeJeu, etatDeLaCopie, faireRevoirLaCopie, ligneDeLaVersion, phraseDeLaCopie, phraseDeLaNouvelleVersion, proposerDInstaller, quoiFaire, raisonDeLEchec, suivreLesNouvellesVersions,
} from "./regles.js";

const LISTE = new Set(["/jeu-physique/index.html", "/jeu-physique/assets/jeu-A1.js", "/exercices", "/js/interface.js", "/style.css", "/commun/journal.js"]);
const req = (chemin, { methode = "GET", mode = "cors", recherche = "" } = {}) => quoiFaire({ methode, mode, chemin, recherche }, LISTE);
const nav = (chemin, recherche = "") => req(chemin, { mode: "navigate", recherche });

describe("quoiFaire : les fichiers", () => {
  it("sert de la copie un fichier de la liste", () => {
    expect(req("/jeu-physique/assets/jeu-A1.js")).toEqual({ sorte: "fichier", cle: "/jeu-physique/assets/jeu-A1.js" });
    expect(req("/js/interface.js")).toEqual({ sorte: "fichier", cle: "/js/interface.js" });
    expect(req("/commun/journal.js", { mode: "same-origin" })).toEqual({ sorte: "fichier", cle: "/commun/journal.js" });
  });

  it("laisse passer un fichier hors de la liste, ou demandé avec une question", () => {
    expect(req("/jeu-physique/assets/jeu-B2.js")).toEqual({ sorte: "passer" });
    expect(req("/js/interface.js", { recherche: "?v=2" })).toEqual({ sorte: "passer" });
  });

  it("laisse passer tout ce qui n'est pas une lecture (POST, PUT, DELETE)", () => {
    for (const methode of ["POST", "PUT", "DELETE"]) expect(req("/js/interface.js", { methode })).toEqual({ sorte: "passer" });
  });
});

describe("quoiFaire : la règle de sécurité", () => {
  it("ne touche jamais l'API, la connexion, la page du parent ni l'aperçu", () => {
    const adresses = ["/api/compte", "/api/progression", "/api/journal", "/api/devoirs", "/api/parent/eleves",
      "/connexion", "/parent", "/parent.html", "/apercu/come/", "/apercu/come/api/progression"];
    const avecTout = new Set([...LISTE, ...adresses]); // même si elles étaient, par erreur, dans la liste
    for (const chemin of adresses) {
      for (const mode of ["navigate", "cors", "same-origin", "no-cors"]) {
        for (const methode of ["GET", "HEAD", "POST", "PUT"]) {
          expect(quoiFaire({ methode, mode, chemin, recherche: "" }, avecTout), `${methode} ${mode} ${chemin}`).toEqual({ sorte: "passer" });
        }
      }
    }
  });

  it("a les mêmes adresses interdites que la liste", () => {
    expect(INTERDITES).toEqual(ADRESSES_INTERDITES);
  });
});

describe("quoiFaire : les pages", () => {
  it("le jeu, ouvert avec son adresse de retour : la page du jeu, gardée", () => {
    expect(nav("/jeu-physique/", "?retour=/exercices")).toEqual({ sorte: "page", cle: "/jeu-physique/index.html", renvoi: null });
    expect(nav("/jeu-physique/", "?retour=%2Fexercices&x=1")).toEqual({ sorte: "page", cle: "/jeu-physique/index.html", renvoi: null });
  });

  it("le jeu sans adresse de retour : sans réseau, renvoyé vers le jeu de l'élève, comme le fait le serveur", () => {
    expect(nav("/jeu-physique/")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
    expect(nav("/jeu-physique/", "?x=1")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
  });

  // Depuis le retrait de l'ancienne appli (23/12/2026) : « / », « /exercices » et « /index.html » mènent au jeu,
  // « ?geste=… » compris (l'ancienne porte), comme le serveur.
  it("« /exercices », avec ou sans question : vers le jeu (l'ancienne page est partie), « ?geste=… » compris", () => {
    expect(nav("/exercices")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
    expect(nav("/exercices", "?geste=DIST&retour=%2Fjeu-physique%2F")).toEqual({ sorte: "page", cle: null, renvoi: `${ACCUEIL_DU_JEU}&geste=DIST` });
    expect(nav("/exercices", "?geste=<script>")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
  });

  it("l'accueil et « /index.html » : sans réseau, vers le jeu, « ?geste=… » compris", () => {
    expect(nav("/")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
    expect(nav("/", "?geste=DIST&retour=x")).toEqual({ sorte: "page", cle: null, renvoi: `${ACCUEIL_DU_JEU}&geste=DIST` });
    expect(nav("/index.html", "?a=1")).toEqual({ sorte: "page", cle: null, renvoi: ACCUEIL_DU_JEU });
  });

  it("une navigation vers un fichier de la liste : le réseau d'abord, comme une page (en ligne, sans session, la connexion)", () => {
    expect(nav("/jeu-physique/assets/jeu-A1.js")).toEqual({ sorte: "page", cle: "/jeu-physique/assets/jeu-A1.js", renvoi: null });
    expect(nav("/jeu-physique/index.html")).toEqual({ sorte: "page", cle: "/jeu-physique/index.html", renvoi: null });
  });

  it("une autre navigation passe (une page inconnue, /exercices/ avec sa barre)", () => {
    expect(nav("/inconnue")).toEqual({ sorte: "passer" });
    expect(nav("/exercices/")).toEqual({ sorte: "passer" });
  });

  it("l'accueil du jeu est celui du serveur", () => {
    const serveur = readFileSync(new URL("../../../olympiade/serveur.js", import.meta.url), "utf8");
    expect(serveur).toContain(`const ACCUEIL_DU_JEU = '${ACCUEIL_DU_JEU}';`);
  });
});

describe("quoiFaire : la question de la page des exercices", () => {
  it("HEAD /jeu-physique/ : la question « le jeu est-il là ? »", () => {
    expect(req("/jeu-physique/", { methode: "HEAD" })).toEqual({ sorte: "tete-du-jeu" });
    expect(req("/jeu-physique/", { methode: "HEAD", recherche: "?retour=/exercices" })).toEqual({ sorte: "tete-du-jeu" });
  });

  it("un autre HEAD passe", () => {
    expect(req("/js/interface.js", { methode: "HEAD" })).toEqual({ sorte: "passer" });
  });
});

describe("estUnePageDeJeu : les pages auxquelles la copie sert ses fichiers", () => {
  it("le jeu (la page des exercices n'en est plus une depuis le 23/12/2026)", () => {
    for (const chemin of ["/jeu-physique/", "/jeu-physique/index.html", "/jeu-physique/imprimer-les-cartes.html", "/jeu-physique/assets/worker-A1.js"]) {
      expect(estUnePageDeJeu(chemin), chemin).toBe(true);
    }
  });
  it("pas la page du parent, la connexion, l'aperçu, l'accueil, ni /exercices/ avec sa barre", () => {
    for (const chemin of ["/parent", "/parent.html", "/connexion", "/apercu/come/", "/", "/exercices", "/exercices/", "/exercicesX", "/jeu-physique"]) {
      expect(estUnePageDeJeu(chemin), chemin).toBe(false);
    }
  });
});

describe("raisonDeLEchec", () => {
  it("lit la raison d'un échec de la préparation", () => {
    expect(raisonDeLEchec({ name: "QuotaExceededError" })).toBe("stockage");
    expect(raisonDeLEchec(Object.assign(new Error("x"), { raison: "session" }))).toBe("session");
    expect(raisonDeLEchec(Object.assign(new Error("x"), { raison: "empreinte" }))).toBe("empreinte");
    expect(raisonDeLEchec(new TypeError("Failed to fetch"))).toBe("reseau");
    expect(raisonDeLEchec(null)).toBe("reseau");
    expect(raisonDeLEchec(Object.assign(new Error("x"), { raison: "n'importe quoi" }))).toBe("reseau");
  });
});

describe("doitGarder (élargie le 20/12/2026 : l'appli installable partout)", () => {
  const base = { developpement: false, possible: true, chemin: "/jeu-physique/" };
  it("garde la copie sur tout appareil où le site sert le jeu : rattaché ou non, compte parent, jeu ouvert seul", () => {
    expect(doitGarder(base)).toBe(true);
    expect(doitGarder({ ...base, chemin: "/jeu-physique/index.html" })).toBe(true);
    // Ce qui décidait avant le 20/12 ne compte plus : l'adresse de retour, l'enfant rattaché.
    expect(doitGarder({ ...base, retour: null, joueur: null })).toBe(true);
  });
  it("ne garde rien hors du site (l'APK, « vite preview »), en développement, ni si le navigateur ne sait pas", () => {
    expect(doitGarder({ ...base, chemin: "/" })).toBe(false); // l'APK : https://localhost/
    expect(doitGarder({ ...base, chemin: "/index.html" })).toBe(false);
    expect(doitGarder({ ...base, chemin: "/jeu-physique" })).toBe(false); // pas la page du jeu
    expect(doitGarder({ ...base, chemin: undefined })).toBe(false);
    expect(doitGarder({ ...base, developpement: true })).toBe(false);
    expect(doitGarder({ ...base, possible: false })).toBe(false);
    expect(doitGarder({})).toBe(false);
  });
});

describe("etatDeLaCopie et phraseDeLaCopie", () => {
  const base = { garder: true, pret: false, arret: false, avance: null, echec: null };
  const phrase = (etat) => phraseDeLaCopie(etatDeLaCopie({ ...base, ...etat }));

  it("rien à dire sur un appareil qui ne garde pas de copie", () => {
    expect(etatDeLaCopie({ ...base, garder: false, pret: true })).toEqual({ sorte: "aucune" });
    expect(phrase({ garder: false })).toBe(null);
  });

  it("rien à dire quand le service worker d'arrêt est en place : il n'y a pas de copie", () => {
    expect(phrase({ arret: true })).toBe(null);
    expect(phrase({ arret: true, pret: true })).toBe(null);
  });

  it("rien à dire tant qu'aucune nouvelle n'est arrivée (le service worker n'a rien dit, le canal non plus)", () => {
    expect(phrase({})).toBe(null);
  });

  it("la préparation, en pour cent, arrondie vers le bas", () => {
    expect(phrase({ avance: { fait: 0, total: 0 } })).toBe("Préparation pour jouer sans réseau : 0 %.");
    expect(phrase({ avance: { fait: 102, total: 255 } })).toBe("Préparation pour jouer sans réseau : 40 %.");
    expect(phrase({ avance: { fait: 254, total: 255 } })).toBe("Préparation pour jouer sans réseau : 99 %.");
    expect(phrase({ avance: { fait: 0, total: 0 } })).toBe("Préparation pour jouer sans réseau : 0 %.");
  });

  it("prête quand le service worker en service dit sa copie complète, même si une nouvelle se prépare ou a échoué", () => {
    expect(phrase({ pret: true })).toBe("Prêt à jouer sans réseau.");
    expect(phrase({ pret: true, avance: { fait: 3, total: 9 } })).toBe("Prêt à jouer sans réseau.");
    expect(phrase({ pret: true, echec: "reseau" })).toBe("Prêt à jouer sans réseau.");
  });

  it("l'échec, selon sa raison", () => {
    expect(phrase({ echec: "stockage" })).toBe("Cet appareil n'a pas pu garder le jeu pour jouer sans réseau : sa mémoire est pleine.");
    expect(phrase({ echec: "session" })).toBe("La préparation pour jouer sans réseau reprendra à ta prochaine connexion.");
    expect(phrase({ echec: "reseau" })).toBe("La préparation pour jouer sans réseau s'est arrêtée : elle reprendra à ta prochaine visite.");
    expect(phrase({ echec: "empreinte" })).toBe("La préparation pour jouer sans réseau s'est arrêtée : elle reprendra à ta prochaine visite.");
  });

  it("l'échec l'emporte sur l'avancement qui l'a précédé (la page oublie l'échec quand une préparation reprend)", () => {
    expect(etatDeLaCopie({ ...base, echec: "reseau", avance: { fait: 1, total: 9 } })).toEqual({ sorte: "echec", raison: "reseau" });
  });
});

describe("ligneDeLaVersion", () => {
  it("dit la date et le commit", () => {
    expect(ligneDeLaVersion({ date: "15/12", commit: "54552c7" })).toBe("Version du jeu : 15/12, 54552c7");
  });
  it("dit « inconnue » sans eux", () => {
    expect(ligneDeLaVersion(null)).toBe("Version du jeu : inconnue");
    expect(ligneDeLaVersion({ date: "", commit: "54552c7" })).toBe("Version du jeu : inconnue");
  });
});

describe("regles.js va dans le service worker", () => {
  it("n'importe rien, et n'exporte que des déclarations", () => {
    const code = readFileSync(new URL("./regles.js", import.meta.url), "utf8");
    expect(code).not.toMatch(/^\s*import\s/m);
    for (const ligne of code.split("\n").filter((l) => /^export\s/.test(l))) {
      expect(ligne, ligne).toMatch(/^export (const|function) /);
    }
  });
});

describe("phraseDeLaNouvelleVersion (route A, H3)", () => {
  it("une version installée qui attend, sur un appareil qui garde la copie : on le dit", () => {
    expect(phraseDeLaNouvelleVersion({ garder: true, nouvelle: true })).toBe("Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement.");
  });
  it("sinon, rien", () => {
    expect(phraseDeLaNouvelleVersion({ garder: true, nouvelle: false })).toBe(null);
    expect(phraseDeLaNouvelleVersion({ garder: false, nouvelle: true })).toBe(null);
  });
});

describe("suivreLesNouvellesVersions (route A, H3, relecture)", () => {
  // Un faux service worker, et une fausse inscription : de simples cibles d'événements.
  const fauxServiceWorker = () => Object.assign(new EventTarget(), { state: "installing" });
  const fausseInscription = ({ installing = null, waiting = null } = {}) => Object.assign(new EventTarget(), { installing, waiting });
  const installer = (inscription, sw) => {
    sw.state = "installed";
    inscription.installing = null;
    inscription.waiting = sw;
    sw.dispatchEvent(new Event("statechange"));
  };

  it("une version qui s'installait déjà à l'inscription (lancée par la navigation) est annoncée", () => {
    const sw = fauxServiceWorker();
    const inscription = fausseInscription({ installing: sw });
    const dits = [];
    suivreLesNouvellesVersions(inscription, () => true, (oui) => dits.push(oui));
    installer(inscription, sw);
    expect(dits.at(-1)).toBe(true);
  });

  it("une version trouvée plus tard (updatefound) est annoncée", () => {
    const inscription = fausseInscription();
    const dits = [];
    suivreLesNouvellesVersions(inscription, () => true, (oui) => dits.push(oui));
    expect(dits).toEqual([false]);
    const sw = fauxServiceWorker();
    inscription.installing = sw;
    inscription.dispatchEvent(new Event("updatefound"));
    installer(inscription, sw);
    expect(dits.at(-1)).toBe(true);
  });

  it("une version qui attend déjà est annoncée tout de suite ; à la première installation (rien en service), rien", () => {
    const dits = [];
    suivreLesNouvellesVersions(fausseInscription({ waiting: fauxServiceWorker() }), () => true, (oui) => dits.push(oui));
    expect(dits).toEqual([true]);
    const premiere = [];
    suivreLesNouvellesVersions(fausseInscription({ waiting: fauxServiceWorker() }), () => false, (oui) => premiere.push(oui));
    expect(premiere).toEqual([false]);
  });
});

describe("proposerDInstaller (route A, tranche H2)", () => {
  const prete = { sorte: "prete" };
  it("propose d'installer quand la copie est prête et que le navigateur sait installer", () => {
    expect(proposerDInstaller({ etat: prete, invitation: true, autonome: false })).toBe(true);
  });

  it("ne propose rien avant « Prêt » : installé, le jeu doit s'ouvrir sans réseau", () => {
    for (const etat of [{ sorte: "aucune" }, { sorte: "preparation", pourcent: 40 }, { sorte: "echec", raison: "reseau" }, null]) {
      expect(proposerDInstaller({ etat, invitation: true, autonome: false })).toBe(false);
    }
  });

  it("ne propose rien si le navigateur n'offre pas d'installer, ou si le jeu tourne déjà installé", () => {
    expect(proposerDInstaller({ etat: prete, invitation: false, autonome: false })).toBe(false);
    expect(proposerDInstaller({ etat: prete, invitation: true, autonome: true })).toBe(false);
  });

  it("dit le nom court de l'appli, celui du manifeste", () => {
    const manifeste = JSON.parse(readFileSync(new URL("../../public/manifest.webmanifest", import.meta.url), "utf8"));
    expect(PHRASE_INSTALLE).toContain(`« ${manifeste.short_name} »`);
    expect(BOUTON_INSTALLER).toBe("Installer le jeu sur cet appareil");
  });
});

// La synchro pour un serveur intermittent (20/12/2026) : quand la sonde trouve le serveur, faut-il
// réinscrire le service worker pour qu'il voie la version neuve ?
describe("faireRevoirLaCopie", () => {
  const rien = { differe: false, nouvelle: false, echec: null, enCours: false };
  it("le serveur sert une autre version, que rien n'attend encore : oui", () => {
    expect(faireRevoirLaCopie({ ...rien, differe: true })).toBe(true);
  });
  it("la même version, ou une autre qui attend déjà la fermeture des pages : non", () => {
    expect(faireRevoirLaCopie(rien)).toBe(false);
    expect(faireRevoirLaCopie({ ...rien, differe: true, nouvelle: true })).toBe(false);
  });
  it("une copie que le réseau avait fait échouer se refait ; pas une mémoire pleine, ni une session éteinte", () => {
    expect(faireRevoirLaCopie({ ...rien, echec: "reseau" })).toBe(true);
    expect(faireRevoirLaCopie({ ...rien, echec: "stockage" })).toBe(false);
    expect(faireRevoirLaCopie({ ...rien, echec: "session" })).toBe(false);
  });
  it("jamais pendant qu'un service worker s'installe", () => {
    expect(faireRevoirLaCopie({ ...rien, differe: true, enCours: true })).toBe(false);
    expect(faireRevoirLaCopie({ ...rien, echec: "reseau", enCours: true })).toBe(false);
  });
});
