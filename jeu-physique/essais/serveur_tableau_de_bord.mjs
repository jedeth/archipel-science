/*
  UN SERVEUR D'ESSAI POUR LE TABLEAU DE BORD DU PARENT (19 décembre 2026, V2-F)
  ==============================================================================
  Lance l'appli (olympiade/serveur.js) sur http://127.0.0.1:3998, avec des données JETABLES : un
  dossier neuf, un compte parent d'essai sans second facteur, et deux élèves FICTIFS :
    - « alix », qui a une semaine remplie (des étapes, une révision, une série de l'Olympiade, des
      exercices de l'appli, une parenthèse validée, une étape en construction touchée deux jours) ;
    - « noa », qui n'a encore rien fait.
  Rien ne touche au site en ligne ni aux comptes des enfants. Le banc tableau_de_bord.py le lance.

      MDP_ESSAI=<un mot de passe jetable> node serveur_tableau_de_bord.mjs <dossier de données jetable>

  Les dates sont celles de décembre 2026 : le banc règle l'horloge du navigateur au samedi
  19 décembre 2026, 15 h (la semaine a commencé le lundi 14).
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const OLYMPIADE = path.resolve(ICI, "../../olympiade");
const PORT = 3998;

const dossierData = process.argv[2];
const motDePasse = process.env.MDP_ESSAI;
if (!dossierData || !motDePasse) {
  console.error("Usage : MDP_ESSAI=<mot de passe jetable> node serveur_tableau_de_bord.mjs <dossier de données jetable>");
  process.exit(1);
}

const exiger = createRequire(path.join(OLYMPIADE, "package.json"));
const { default: bcrypt } = await import(pathToFileURL(exiger.resolve("bcryptjs")).href);
const { creerApplication } = await import(pathToFileURL(path.join(OLYMPIADE, "serveur.js")).href);
const { creerProgression } = await import(pathToFileURL(path.join(OLYMPIADE, "client/js/adaptatif.js")).href);

// ---- Les données jetables ----
fs.mkdirSync(path.join(dossierData, "progression"), { recursive: true, mode: 0o700 });
fs.mkdirSync(path.join(dossierData, "journal"), { recursive: true, mode: 0o700 });
const hachage = bcrypt.hashSync(motDePasse, 4);
fs.writeFileSync(path.join(dossierData, "comptes.json"), JSON.stringify([
  { identifiant: "parent-essai", hachage, role: "parent" },
  { identifiant: "alix", hachage, role: "eleve" },
  { identifiant: "noa", hachage, role: "eleve" },
], null, 2), { mode: 0o600 });

// La progression d'alix : des réponses datées de cette semaine (et une d'avant), une parenthèse validée.
const a_midi = (jour, heure = 12) => `2026-12-${String(jour).padStart(2, "0")}T${String(heure).padStart(2, "0")}:00:00.000Z`;
const progression = creerProgression();
progression.modifieLe = a_midi(18);
progression.historique = [
  ...Array.from({ length: 6 }, (_, i) => ({ gabarit: "dist", juste: i % 3 !== 0, code: null, temps: 40000, date: a_midi(10) })),
  ...Array.from({ length: 14 }, (_, i) => ({ gabarit: "dist", juste: i % 4 !== 0, code: null, temps: 45000, date: a_midi(15 + (i % 3)) })),
];
progression.validees = { DIST: a_midi(17) };
fs.writeFileSync(path.join(dossierData, "progression", "alix.json"), JSON.stringify(progression), { mode: 0o600 });

// Le journal du jeu d'alix.
let n = 0;
const fait = (jour, sorte, sur, plus = {}) => ({ id: `essai-${(n += 1)}`, quand: a_midi(jour), qui: "alix", appareil: "pc-essai", fait: sorte, sur, recu: a_midi(jour, 13), ...plus });
const faits = [
  fait(9, "etape-traversee", "parts1"),
  fait(10, "etape-traversee", "parts2"),
  fait(15, "etape-traversee", "parts3"),
  fait(15, "etape-en-construction", "air5"),
  fait(16, "etape-traversee", "air1"),
  fait(16, "carte-revisee", "parts1", { resultat: "su" }),
  fait(17, "etape-traversee", "boite1"),
  fait(18, "serie-olympiade", "vecteurs:7/10"),
  fait(18, "etape-en-construction", "air5"),
  fait(18, "etape-en-construction", "parts9"),
];
fs.writeFileSync(path.join(dossierData, "journal", "alix.jsonl"), faits.map((f) => JSON.stringify(f)).join("\n") + "\n", { mode: 0o600 });

const app = creerApplication({ dossierData, secret: "secret-d-essai-local", delaiEchecMs: 50 });
app.listen(PORT, "127.0.0.1", () => console.log(`Serveur d'essai prêt : http://127.0.0.1:${PORT} (données : ${dossierData})`));
