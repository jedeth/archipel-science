// LE SERVEUR DE L'APPLI POUR jouer_hors_ligne.py (route A, tranche H1, 15/12/2026).
// Le vrai serveur de l'appli (olympiade/serveur.js), sur des données jetables (le dossier passé en
// argument), avec un parent et deux élèves d'essai, et le jeu compilé de ce dépôt (dist/).
//   node essais/serveur_hors_ligne.mjs <dossier des données> <port>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
const JEU = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RACINE = path.resolve(JEU, "..");
const require = createRequire(path.join(RACINE, "olympiade", "package.json"));
const bcrypt = require("bcryptjs");
// pathToFileURL : sous Windows, « import » refuse un chemin « C:\…» ; il veut une adresse « file:///C:/… ».
const { creerApplication } = await import(pathToFileURL(path.join(RACINE, "olympiade", "serveur.js")).href);
const [dossier, port] = process.argv.slice(2);
if (!fs.existsSync(path.join(dossier, "comptes.json"))) {
  fs.writeFileSync(path.join(dossier, "comptes.json"), JSON.stringify([
    { identifiant: "parent", hachage: bcrypt.hashSync("papa1234", 4), role: "parent" },
    { identifiant: "zoe", hachage: bcrypt.hashSync("zoe12345", 4), role: "eleve", classe: "2nde" },
    { identifiant: "leo", hachage: bcrypt.hashSync("leo12345", 4), role: "eleve", classe: "4e" },
    { identifiant: "lou", hachage: bcrypt.hashSync("lou12345", 4), role: "eleve", classe: "2nde" },
  ]));
}
const app = creerApplication({ dossierData: dossier, secret: "essai-hors-ligne", nomAppProvisoire: "Essai", delaiEchecMs: 0, dossierJeu: path.join(JEU, "dist") });
app.listen(Number(port), "127.0.0.1", () => console.log("prêt sur " + port));
