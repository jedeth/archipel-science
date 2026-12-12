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

export default defineConfig({
  plugins: [svelte(), lireLeYaml()],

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
