/*
  RÉGLAGES DE VITE
  ================
  Vite est l'outil d'assemblage. Il a deux rôles :
    - pendant qu'on développe ("npm run dev"), il sert l'application sur l'ordinateur
      et recharge la page à chaque fichier enregistré ;
    - pour livrer ("npm run build"), il rassemble tous nos fichiers en quelques fichiers
      compacts, rangés dans le dossier dist/. C'est ce dossier que Capacitor emballe dans l'APK.

  Ce fichier règle aussi Vitest, l'outil qui lance nos tests ("npm test").
*/

// defineConfig ne fait rien d'autre qu'aider l'éditeur à proposer les bons réglages.
import { defineConfig } from "vitest/config";

// Le "plugin" Svelte apprend à Vite à comprendre les fichiers .svelte.
import { svelte } from "@sveltejs/vite-plugin-svelte";

// "parse" lit un texte écrit en YAML et rend les données qu'il décrit (bibliothèque "yaml").
import { parse } from "yaml";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/*
  LA VERSION DU JEU (route A, 15/12/2026) : la date et le commit du dernier commit, lus dans git au
  moment de l'assemblage. Le jeu l'écrit en bas de sa liste (« Version du jeu : 15/12, 54552c7 ») :
  on voit ainsi si un appareil qui joue sans réseau a la dernière version. Sans git : null, et le
  jeu écrit « inconnue ».

  LE TROISIÈME CHAMP, « instant » (audit du 30/12/2026) : la date du commit à la seconde. Ni le sha
  ni « date » (« 30/12 », sans année ni heure) ne disent laquelle de deux versions est la plus
  récente — nos trois mises en ligne du 30/12 tombent toutes le même jour. C'est lui qui permet à
  phraseDeLaVersion (src/relecture/mobilier.js) de ne plus dire « pas encore celle-là » d'un
  changement déjà joué. On passe par %ct (des secondes depuis 1970) plutôt que par %cI : il rend
  exactement la forme que commun/commentaires.js attend, à la milliseconde et en temps universel.
*/
function versionDuJeu() {
  try {
    const sortie = execFileSync("git", ["log", "-1", "--format=%h %cd %ct", "--date=format:%d/%m"], {
      cwd: fileURLToPath(new URL(".", import.meta.url)),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const [commit, date, secondes] = sortie.split(" ");
    if (!commit || !date) return null;
    const instant = Number(secondes);
    // Sans l'instant (un git qui ne le donnerait pas), la version reste à deux champs : le jeu
    // l'affiche comme avant, et l'avertissement de version se tait — il ne ment pas.
    return Number.isFinite(instant) && instant > 0
      ? { date, commit, instant: new Date(instant * 1000).toISOString() }
      : { date, commit };
  } catch {
    return null;
  }
}

/*
  LA VERSION, ÉCRITE AUSSI DANS dist/version.json (la synchro pour un serveur intermittent,
  20/12/2026). Le serveur la relit et la redit par sa route publique /api/etat : l'appli installée,
  qui le sonde, sait ainsi s'il sert une autre version que la sienne. Le même objet que celui gravé
  dans le jeu (__VERSION_DU_JEU__), calculé une seule fois. Seulement à l'assemblage (« apply »).
*/
function ecrireLaVersion(version) {
  return {
    name: "ecrire-la-version",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify(version) + "\n" });
    }
  };
}

/*
  LIRE LE YAML
  Les cartes du Chimiodex sont écrites en YAML, dans le dossier chimiodex/donnees, à la
  racine du dépôt : ces mêmes fichiers servent à imprimer les planches (voir
  chimiodex/LISEZ-MOI.md). Le jeu les lit par une ligne ordinaire :

      import molecules from "../../../chimiodex/donnees/molecules.yaml";

  Un navigateur ne sait pas lire le YAML. Ce petit plugin fait donc la traduction AU MOMENT
  DE L'ASSEMBLAGE : chaque fichier .yaml importé devient un module JavaScript qui contient
  les mêmes données. Rien n'est traduit sur le téléphone, et la bibliothèque "yaml" n'est
  pas livrée dans l'application.
*/
function lireLeYaml() {
  return {
    name: "lire-le-yaml",
    // Vite appelle "transform" pour chaque fichier importé, avec son texte et son chemin.
    transform(texte, fichier) {
      // Rendre null, c'est dire : « ce fichier n'est pas pour moi ».
      if (!fichier.endsWith(".yaml")) return null;
      // JSON.stringify écrit les données sous une forme que JavaScript sait relire.
      return { code: "export default " + JSON.stringify(parse(texte)) + ";", map: null };
    }
  };
}

// La version du jeu, lue une fois : gravée dans le code, et écrite dans dist/version.json.
const VERSION_DU_JEU = versionDuJeu();

export default defineConfig({
  plugins: [svelte(), lireLeYaml(), ecrireLaVersion(VERSION_DU_JEU)],
  // La version du jeu, écrite dans le code au moment de l'assemblage (voir versionDuJeu, plus haut).
  define: { __VERSION_DU_JEU__: JSON.stringify(VERSION_DU_JEU) },

  // Les adresses des fichiers produits seront relatives ("./...") et non absolues ("/...") :
  // l'application fonctionne alors quel que soit l'endroit d'où elle est servie.
  base: "./",

  server: {
    // Pendant le développement, Vite refuse de servir un fichier rangé hors du dossier du
    // jeu. Les données du Chimiodex sont un cran au-dessus (../chimiodex) : on l'autorise.
    fs: { allow: [".."] },
    // SANS_RECHARGE=1 coupe le rechargement automatique de la page. Utile quand plusieurs
    // personnes écrivent en même temps sur un seul serveur de développement : la page de
    // l'une ne se recharge pas parce que l'autre vient d'enregistrer un fichier.
    hmr: process.env.SANS_RECHARGE ? false : true
  },

  build: {
    // Le dossier de sortie, celui que lit Capacitor (réglage "webDir" de capacitor.config.json).
    outDir: "dist",
    // Deux pages : le jeu (index.html), et les cartes à imprimer pour le parent
    // (imprimer-les-cartes.html, voir src/imprimer/planches.js).
    rollupOptions: {
      input: {
        jeu: "index.html",
        imprimer: "imprimer-les-cartes.html"
      }
    }
  },

  test: {
    // Nos tests portent sur de la logique pure : pas besoin de simuler un navigateur.
    environment: "node",
    // Où chercher les fichiers de test.
    include: ["src/**/*.test.js"]
  }
});
