/*
  UN SERVEUR D'ESSAI POUR LES COMMENTAIRES DE RELECTURE (30 décembre 2026)
  ========================================================================
  Lance l'appli (olympiade/serveur.js) sur http://127.0.0.1:3997, avec des données JETABLES : un
  dossier neuf, un parent d'essai QUI PORTE LE DROIT DE RELECTURE, un élève relecteur avec
  quelques fils, et un élève ordinaire. Rien ne touche au site en ligne ni aux comptes des
  enfants.

      MDP_ESSAI=<un mot de passe jetable> node serveur_commentaires.mjs <dossier jetable>
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const OLYMPIADE = path.resolve(ICI, "../../olympiade");
// Le port se règle par l'environnement (30/12/2026) : deux bancs peuvent alors tourner à la suite
// sans se disputer le même port — celui de la relecture et celui de la visite guidée.
const PORT = Number(process.env.PORT) || 3997;

const dossierData = process.argv[2];
const motDePasse = process.env.MDP_ESSAI;
if (!dossierData || !motDePasse) {
  console.error("Usage : MDP_ESSAI=<mot de passe jetable> node serveur_commentaires.mjs <dossier jetable>");
  process.exit(1);
}

const exiger = createRequire(path.join(OLYMPIADE, "package.json"));
const { default: bcrypt } = await import(pathToFileURL(exiger.resolve("bcryptjs")).href);
const { creerApplication } = await import(pathToFileURL(path.join(OLYMPIADE, "serveur.js")).href);

fs.mkdirSync(path.join(dossierData, "commentaires"), { recursive: true, mode: 0o700 });
const hachage = bcrypt.hashSync(motDePasse, 4);
fs.writeFileSync(path.join(dossierData, "comptes.json"), JSON.stringify([
  { identifiant: "parent-essai", hachage, role: "parent", famille: "essai", superAdmin: true, relecteur: true },
  { identifiant: "relecteur-essai", hachage, role: "eleve", famille: "essai", relecteur: true },
  { identifiant: "eleve-essai", hachage, role: "eleve", famille: "essai" },
  // LA FAMILLE DE DÉMONSTRATION (30/12/2026, visite guidée) : c'est elle, et elle seule, qui ouvre
  // la porte « une visite au choix ». Parent, pour que le dernier arrêt du tour mène quelque part.
  { identifiant: "demo-essai", hachage, role: "parent", famille: "demo", superAdmin: true },
  // Le même, mais élève : la porte s'ouvre quand même (c'est la famille qui compte, pas le rôle),
  // et le dernier arrêt dit alors que la page du parent n'est pas pour ce compte.
  // Relecteur, comme le vrai compte « test » : c'est lui qui voit la visite ET le bouton « Commenter
  // l'écran » en même temps (31/12/2026 : l'un masquait l'autre, et aucun compte d'essai n'avait les deux).
  { identifiant: "demo-eleve-essai", hachage, role: "eleve", famille: "demo", relecteur: true },
  // (31/12/2026) D'autres élèves d'essai, pour un banc qui en a besoin sans changer ceux des autres :
  // COMPTES_EN_PLUS='[{"identifiant":"lili-essai","classe":"CE2"}]' (etabli.py). Même mot de passe, famille « essai ».
  ...JSON.parse(process.env.COMPTES_EN_PLUS || "[]").map((c) => ({ identifiant: c.identifiant, hachage, role: "eleve", famille: "essai", classe: c.classe, ...(c.relecteur === true ? { relecteur: true } : {}) })),
], null, 2), { mode: 0o600 });

// Trois fils : un qui attend Claude Code, un qui attend Jérôme, un réglé (qui ne doit pas paraître).
const ligne = (o) => JSON.stringify({
  qui: "relecteur-essai", appareil: "telephone", etiquette: null, contexte: null, repond_a: null,
  recu: o.quand, ...o,
});
fs.writeFileSync(path.join(dossierData, "commentaires", "relecteur-essai.jsonl"), [
  ligne({ id: "f1", quand: "2026-12-27T09:12:00.000Z", sorte: "commentaire", sur: "etape:ep1",
          etiquette: "ambigu", texte: "La consigne ne dit pas si on compte les deux bouts.",
          contexte: { gabarit: "DOUBLE", graine: 4821 } }),
  ligne({ id: "f2", quand: "2026-12-29T18:40:00.000Z", sorte: "commentaire", sur: "figure:ep2",
          etiquette: "ca-bloque", texte: "La figure est coupée en bas sur mon téléphone." }),
  ligne({ id: "f3", quand: "2026-12-30T07:05:00.000Z", sorte: "change",
          sur: "figure:ep2", texte: "Hauteur de la figure réduite à 168 px.", repond_a: "f2" }),
  ligne({ id: "f4", quand: "2026-12-26T10:00:00.000Z", sorte: "commentaire", sur: "carte:distributivite",
          etiquette: "c-est-bien", texte: "Très claire, celle-là." }),
  ligne({ id: "f5", quand: "2026-12-26T11:00:00.000Z", sorte: "regle", sur: "carte:distributivite",
          texte: "Rien à faire.", repond_a: "f4" }),
].join("\n") + "\n", { mode: 0o600 });

// Le jeu assemblé, servi sous /jeu-physique/ comme en production : le banc du mobilier de
// relecture y entre avec une vraie session.
const app = creerApplication({
  dossierData, secret: "essai-jetable", nomAppProvisoire: "Essai", delaiEchecMs: 0,
  dossierJeu: path.resolve(ICI, "../dist"),
});
app.listen(PORT, () => console.log(`Essai des commentaires sur http://127.0.0.1:${PORT}`));
