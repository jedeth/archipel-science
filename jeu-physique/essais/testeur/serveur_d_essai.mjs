/*
  UN SERVEUR D'ESSAI POUR LE BANC DU TESTEUR
  ==========================================
  Lance l'appli (olympiade/serveur.js) à la main, sur http://127.0.0.1:3999, avec le jeu
  assemblé (jeu-physique/dist) et des données JETABLES : un dossier neuf, un seul compte,
  « test », dont le mot de passe est celui qu'on donne. Rien ne touche au site en ligne ni
  aux comptes des enfants. C'est ici qu'on essaie le banc après l'avoir changé.

  POUR LE LANCER, depuis jeu-physique/essais/testeur (après « npm run build » dans jeu-physique) :

      MDP_ESSAI=<un mot de passe jetable> node serveur_d_essai.mjs <dossier de données jetable>

  Puis, dans un dossier de testeur d'essai (hors du dépôt, à molina) :

      ARCHIPEL_ADRESSE=http://127.0.0.1:3999 ARCHIPEL_TEST_MDP=<le même> python3 banc.py ouvrir

  Le code d'autorisation de l'appareil, depuis olympiade/ :

      DATA=<dossier de données jetable> SESSION_SECRET=secret-d-essai-local node outils/compte.js code test

  Le secret des sessions est fixe et public : ce serveur n'écoute que sur 127.0.0.1, et ses
  données sont faites pour être jetées.
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const OLYMPIADE = path.resolve(ICI, "../../../olympiade");
const JEU = path.resolve(ICI, "../../dist");
const PORT = 3999;

const dossierData = process.argv[2];
const motDePasse = process.env.MDP_ESSAI;
if (!dossierData || !motDePasse) {
  console.error("Usage : MDP_ESSAI=<mot de passe jetable> node serveur_d_essai.mjs <dossier de données jetable>");
  process.exit(1);
}
if (!fs.existsSync(path.join(JEU, "index.html"))) {
  console.error("Le jeu n'est pas assemblé : lance d'abord « npm run build » dans jeu-physique.");
  process.exit(1);
}

// bcryptjs et serveur.js sont ceux de l'appli : on les prend dans olympiade/.
const exiger = createRequire(path.join(OLYMPIADE, "package.json"));
// pathToFileURL : sous Windows, « import » refuse un chemin « C:\… » ; il veut « file:///C:/… ».
const { default: bcrypt } = await import(pathToFileURL(exiger.resolve("bcryptjs")).href);
const { creerApplication } = await import(pathToFileURL(path.join(OLYMPIADE, "serveur.js")).href);

fs.mkdirSync(dossierData, { recursive: true, mode: 0o700 });
const comptes = path.join(dossierData, "comptes.json");
if (!fs.existsSync(comptes)) {
  fs.writeFileSync(comptes, JSON.stringify([{ identifiant: "test", hachage: bcrypt.hashSync(motDePasse, 10), role: "eleve" }], null, 2), { mode: 0o600 });
}

const app = creerApplication({ dossierData, secret: "secret-d-essai-local", dossierJeu: JEU, delaiEchecMs: 50 });
app.listen(PORT, "127.0.0.1", () => console.log(`Serveur d'essai prêt : http://127.0.0.1:${PORT} (données : ${dossierData})`));
