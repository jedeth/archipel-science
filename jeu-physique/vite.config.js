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

export default defineConfig({
  plugins: [svelte()],

  // Les adresses des fichiers produits seront relatives ("./...") et non absolues ("/...") :
  // l'application fonctionne alors quel que soit l'endroit d'où elle est servie.
  base: "./",

  build: {
    // Le dossier de sortie, celui que lit Capacitor (réglage "webDir" de capacitor.config.json).
    outDir: "dist"
  },

  test: {
    // Nos tests portent sur de la logique pure : pas besoin de simuler un navigateur.
    environment: "node",
    // Où chercher les fichiers de test.
    include: ["src/**/*.test.js"]
  }
});
