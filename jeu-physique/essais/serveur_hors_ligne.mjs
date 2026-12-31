// LE SERVEUR DE L'APPLI POUR jouer_hors_ligne.py (route A, tranche H1, 15/12/2026).
// Le vrai serveur de l'appli (olympiade/serveur.js), sur des données jetables (le dossier passé en
// argument), avec un parent et quatre élèves d'essai (zoe et lou en 2nde, leo en 4e, noe en CE2 comme Lélio depuis la séance commune du 20/12, pia en 6e, une classe sans exercices ; elle était en CM1 jusqu'à ce que le CM1 reçoive les exercices du primaire, le 20/12), et le jeu compilé de ce dépôt (dist/).
//   node essais/serveur_hors_ligne.mjs <dossier des données> <port>
import fs from "node:fs";
import http from "node:http";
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
    // (20/12/2026, pré-version V2) Une élève du primaire, comme Lélio : pre-version.py.
    { identifiant: "noe", hachage: bcrypt.hashSync("noe12345", 4), role: "eleve", classe: "CE2" },
    { identifiant: "pia", hachage: bcrypt.hashSync("pia12345", 4), role: "eleve", classe: "6e" },
    // (31/12/2026) D'autres élèves d'essai, pour un banc qui en a besoin sans changer ceux des autres :
    // COMPTES_EN_PLUS='[{"identifiant":"tom","motDePasse":"tom12345","classe":"Tle"}]' (cartes_de_notion.py).
    ...JSON.parse(process.env.COMPTES_EN_PLUS || "[]").map((c) => ({ identifiant: c.identifiant, hachage: bcrypt.hashSync(c.motDePasse, 4), role: "eleve", classe: c.classe })),
  ]));
}
const app = creerApplication({ dossierData: dossier, secret: "essai-hors-ligne", nomAppProvisoire: "Essai", delaiEchecMs: 0, dossierJeu: path.join(JEU, "dist") });
// JOURNAL_DES_DEMANDES=1 (serveur_intermittent.py, 20/12/2026) : chaque demande à l'API est écrite,
// datée, sur la sortie. Le banc voit ainsi ce que la page demande, même tenue par le service worker
// (Playwright ne voit pas toujours ces demandes-là).
if (process.env.JOURNAL_DES_DEMANDES === "1") {
  const servir = app;
  const avecJournal = (req, res) => {
    if (req.url.startsWith("/api/")) res.on("finish", () => console.log(`demande ${Date.now()} ${req.method} ${req.url.split("?")[0]} ${res.statusCode}`));
    servir(req, res);
  };
  http.createServer(avecJournal).listen(Number(port), "127.0.0.1", () => console.log("prêt sur " + port));
} else {
  app.listen(Number(port), "127.0.0.1", () => console.log("prêt sur " + port));
}
