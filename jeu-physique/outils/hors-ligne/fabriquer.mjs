/*
  FABRIQUER LE SERVICE WORKER DE LA COPIE
  =======================================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.1 et § 5.2.

  Lancé par « npm run build », juste après « vite build » :
    1. lit les fichiers du jeu compilé (dist/), de la page des exercices (olympiade/client) et les
       modules communs (commun/), et calcule l'empreinte de chacun (SHA-256, 16 caractères) ;
    2. dresse la liste de la copie (src/hors-ligne/liste.js) et son empreinte de version ;
    3. écrit dist/sw.js : VERSION et LISTE, puis les règles (src/hors-ligne/regles.js, ses
       « export » retirés), puis le corps (hors-ligne/sw.js).
  Avec « --arret » (npm run hors-ligne:arret), écrit à la place le service worker d'arrêt
  (hors-ligne/sw-arret.js).

  Les fichiers des exercices sont servis par le conteneur de l'appli, ceux du jeu par dist/ : les
  deux doivent venir du même commit. Sinon, les empreintes ne correspondent pas, et les appareils
  gardent leur copie d'avant, entière (conception, § 5.2).

  Essayé par src/hors-ligne/sw.test.js.
*/
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dresserLaListe, empreinteDeLaVersion } from "../../src/hors-ligne/liste.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const JEU = resolve(ICI, "..", "..");
const RACINE = resolve(JEU, "..");

// L'empreinte d'un contenu : les 16 premiers caractères de son SHA-256 (le service worker calcule
// la même, hors-ligne/sw.js, empreinteDe).
const empreinte = (contenu) => createHash("sha256").update(contenu).digest("hex").slice(0, 16);

/**
  LIT UN DOSSIER : chaque fichier, avec l'empreinte de son contenu.
  Reçoit : le chemin du dossier. Renvoie : [{ chemin (relatif, avec « / »), empreinte }], trié ;
           une liste vide si le dossier n'existe pas.
*/
export function lireUnDossier(dossier) {
  const fichiers = [];
  const parcourir = (ici) => {
    for (const nom of readdirSync(ici)) {
      const chemin = join(ici, nom);
      if (statSync(chemin).isDirectory()) parcourir(chemin);
      else fichiers.push({ chemin: relative(dossier, chemin).split(sep).join("/"), empreinte: empreinte(readFileSync(chemin)) });
    }
  };
  try {
    statSync(dossier);
  } catch {
    return [];
  }
  parcourir(dossier);
  return fichiers.sort((a, b) => (a.chemin < b.chemin ? -1 : 1));
}

/**
  ASSEMBLE le texte de sw.js.
  Reçoit : { liste ([{ chemin, empreinte }]), version (l'empreinte de la liste), regles (le texte
           de regles.js), corps (le texte de hors-ligne/sw.js) }.
  Renvoie : le texte du service worker, un script classique (ni import, ni export).
*/
export function assembler({ liste, version, regles, corps }) {
  return [
    "/* Fabriqué par jeu-physique/outils/hors-ligne/fabriquer.mjs : ne pas modifier à la main.",
    "   Sources : jeu-physique/src/hors-ligne/regles.js et jeu-physique/hors-ligne/sw.js. */",
    `const VERSION = ${JSON.stringify(version)};`,
    `const LISTE = ${JSON.stringify(liste, null, 0)};`,
    "",
    regles.replace(/^export (const|function) /gm, "$1 "),
    corps,
  ].join("\n");
}

/**
  FABRIQUE dist/sw.js.
  Reçoit : { dist, appli, commun (les trois dossiers), arret (vrai pour le service worker d'arrêt) }.
  Renvoie : { version, nombre } (nombre : les fichiers de la copie) ; pour l'arrêt, { version: null,
            nombre: 0 }.
*/
export function fabriquer({ dist, appli, commun, arret = false }) {
  const sortie = join(dist, "sw.js");
  if (arret) {
    writeFileSync(sortie, readFileSync(join(JEU, "hors-ligne", "sw-arret.js"), "utf8"));
    return { version: null, nombre: 0 };
  }
  const liste = dresserLaListe({ jeu: lireUnDossier(dist), appli: lireUnDossier(appli), commun: lireUnDossier(commun) });
  const version = empreinteDeLaVersion(liste, empreinte);
  const regles = readFileSync(join(JEU, "src", "hors-ligne", "regles.js"), "utf8");
  const corps = readFileSync(join(JEU, "hors-ligne", "sw.js"), "utf8");
  writeFileSync(sortie, assembler({ liste, version, regles, corps }));
  return { version, nombre: liste.length };
}

// Lancé en ligne de commande (npm run build, npm run hors-ligne:arret).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arret = process.argv.includes("--arret");
  const { version, nombre } = fabriquer({
    dist: join(JEU, "dist"),
    appli: join(RACINE, "olympiade", "client"),
    commun: join(RACINE, "commun"),
    arret,
  });
  console.log(arret
    ? "dist/sw.js : le service worker d'ARRÊT (il efface les copies et se désinscrit)."
    : `dist/sw.js : la copie hors ligne, ${nombre} fichiers, version ${version}.`);
}
