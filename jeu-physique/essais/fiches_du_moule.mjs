// Imprime toutes les fiches du moule, en JSON : île -> étape -> fiche.
// Le script d'essai jouer_moule.py s'en sert pour savoir quoi toucher et quoi attendre.
//   node essais/fiches_du_moule.mjs
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const dossier = fileURLToPath(new URL("../src/episodes/moule/contenus/", import.meta.url));
const fiches = {};
for (const fichier of readdirSync(dossier).filter((nom) => nom.endsWith(".js")).sort()) {
  const module = await import(pathToFileURL(join(dossier, fichier)));
  fiches[fichier.slice(0, -3)] = module.ETAPES;
}
console.log(JSON.stringify(fiches));
