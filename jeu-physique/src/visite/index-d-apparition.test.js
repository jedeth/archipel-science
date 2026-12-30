/*
  LE PARCOURS DE L'HISTOIRE (tranche T5 de la visite guidée, 30/12/2026).

  apparitions.test.js éprouve le RELEVEUR de clés sur du texte. Ici, on éprouve le PARCOURS : un
  vrai dépôt git, jetable, où l'on fabrique trois versions à la main, et l'on vérifie que chaque
  clé est datée de la version où elle est VRAIMENT née — pas de la dernière, pas de la première.

  ET LE REPLI, que la conception a écrit d'avance : sans dépôt git, le script n'échoue pas. Un
  build ne doit jamais s'arrêter pour une planche.
*/
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { construireLIndex, ecrireLIndex } from "../../outils/visite/index-d-apparition.mjs";

let racine;

/** Écrit les quatre sources, puis fait un commit. Renvoie son sha court. */
function uneVersion(racine, { iles = [], cartes = [], figures = [], notions = [] }, message) {
  const ecrire = (ou, texte) => {
    fs.mkdirSync(path.dirname(path.join(racine, ou)), { recursive: true });
    fs.writeFileSync(path.join(racine, ou), texte);
  };
  ecrire("jeu-physique/src/ocean/catalogue.js",
    `export const ILES = [\n${iles.map(([cle, etapes]) => `  {"cle":"${cle}","etapes":[${etapes.map((t) => `{"titre":"${t}"}`).join(",")}]},`).join("\n")}\n];\n`);
  ecrire("jeu-physique/src/ocean/cartes-de-notion.js",
    `export const CARTES_DE_NOTION = [\n${cartes.map((n) => `  {"notion":"${n}"},`).join("\n")}\n];\n`);
  ecrire("jeu-physique/src/ocean/figures.js",
    `export const FIGURES = {\n${figures.map((f) => `  ${f}: "<rect/>",`).join("\n")}\n};\n`);
  ecrire("jeu-physique/src/notions/maths.js",
    `export const MATHS = [\n${notions.map((n) => `  ["${n}", "Un libellé", "nombres", "C2"],`).join("\n")}\n];\n`);
  const git = (...args) => execFileSync("git", args, { cwd: racine, encoding: "utf8" }).trim();
  git("add", "-A");
  git("-c", "user.name=Essai", "-c", "user.email=essai@local", "commit", "-q", "-m", message);
  return git("log", "-1", "--format=%h");
}

let v1;
let v2;
let v3;

beforeAll(() => {
  racine = fs.mkdtempSync(path.join(os.tmpdir(), "index-apparition-"));
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: racine });
  v1 = uneVersion(racine, { iles: [["parts", ["La dernière part"]]], cartes: ["produit-cartesien"], figures: ["parts1"], notions: ["entiers"] }, "un");
  // Une version qui ne touche à AUCUNE source : elle doit quand même avoir sa place dans l'ordre,
  // parce qu'une mise en ligne se fait souvent sur un commit comme celui-là.
  fs.writeFileSync(path.join(racine, "LISEZMOI.md"), "rien à voir\n");
  execFileSync("git", ["add", "-A"], { cwd: racine });
  execFileSync("git", ["-c", "user.name=Essai", "-c", "user.email=essai@local", "commit", "-q", "-m", "sans rapport"], { cwd: racine });
  v2 = execFileSync("git", ["log", "-1", "--format=%h"], { cwd: racine, encoding: "utf8" }).trim();
  v3 = uneVersion(racine, {
    iles: [["parts", ["La dernière part", "Deux pizzas"]], ["zero", ["Le parking"]]],
    cartes: ["produit-cartesien", "encadrement-decimal"],
    figures: ["parts1", "zero1"],
    notions: ["entiers", "addition-soustraction"],
  }, "trois");
});

afterAll(() => { fs.rmSync(racine, { recursive: true, force: true }); });

describe("l'index d'apparition, sur une vraie histoire", () => {
  it("date chaque clé de la version où elle est NÉE, pas de la dernière", () => {
    const { apparitions } = construireLIndex(racine);
    expect(apparitions["ile:parts"]).toBe(v1);
    expect(apparitions["etape:parts/La dernière part"]).toBe(v1);
    expect(apparitions["carte:produit-cartesien"]).toBe(v1);
    expect(apparitions["figure:parts1"]).toBe(v1);
    expect(apparitions["notion:entiers"]).toBe(v1);
    // Ce qui est arrivé en v3 porte v3 — et ce qui existait déjà n'a pas bougé.
    expect(apparitions["ile:zero"]).toBe(v3);
    expect(apparitions["etape:parts/Deux pizzas"]).toBe(v3);
    expect(apparitions["carte:encadrement-decimal"]).toBe(v3);
    expect(apparitions["figure:zero1"]).toBe(v3);
    expect(apparitions["notion:addition-soustraction"]).toBe(v3);
  });

  it("l'ordre des versions porte TOUTE l'histoire, les commits sans rapport compris", () => {
    // C'EST LA RAISON D'ÊTRE DE CE CHOIX : le repère de Jérôme garde le commit du jeu SERVI, et
    // une mise en ligne se fait souvent sur un commit qui n'a changé aucune source. Avec une
    // liste réduite, ce commit-là n'aurait pas de place dans l'ordre, et l'on ne saurait RIEN
    // compter — la planche serait muette précisément le jour où elle devrait parler.
    const { versions } = construireLIndex(racine);
    expect(versions.map((v) => v.commit)).toEqual([v1, v2, v3]);
    expect(versions.every((v) => typeof v.instant === "string" && v.instant !== "")).toBe(true);
  });

  it("une clé retirée puis remise garde sa PREMIÈRE version", () => {
    // Elle n'est pas une nouveauté : Jérôme l'a déjà vue. La dater de son retour la lui
    // annoncerait une seconde fois.
    const racineBis = fs.mkdtempSync(path.join(os.tmpdir(), "index-retour-"));
    try {
      execFileSync("git", ["init", "-q", "-b", "main"], { cwd: racineBis });
      const un = uneVersion(racineBis, { iles: [["parts", []], ["zero", []]] }, "les deux");
      uneVersion(racineBis, { iles: [["parts", []]] }, "zero retirée");
      uneVersion(racineBis, { iles: [["parts", []], ["zero", []]] }, "zero revenue");
      expect(construireLIndex(racineBis).apparitions["ile:zero"]).toBe(un);
    } finally {
      fs.rmSync(racineBis, { recursive: true, force: true });
    }
  });

  it("SANS DÉPÔT GIT, le repli : un index vide, et aucune erreur", () => {
    // La conception l'a écrit d'avance. Un dossier exporté, une reconstruction depuis une
    // archive : le build ne doit jamais s'arrêter pour une planche.
    const sansGit = fs.mkdtempSync(path.join(os.tmpdir(), "index-sans-git-"));
    try {
      expect(construireLIndex(sansGit)).toEqual({ versions: [], apparitions: {}, porteurs: {}, nomsDesIles: {} });
    } finally {
      fs.rmSync(sansGit, { recursive: true, force: true });
    }
  });

  it("il dit aussi quelle île porte quoi, pour la révision courante", () => {
    // Relevé sur le disque, et non dans l'histoire : c'est la version que l'on assemble.
    const { porteurs, nomsDesIles } = construireLIndex(racine);
    expect(nomsDesIles).toEqual({});   // le dépôt d'essai n'écrit pas de « nom » dans ses îles
    expect(porteurs).toEqual({});
  });

  it("l'écriture pose un seul fichier, lisible, et rien d'autre", () => {
    const ou = fs.mkdtempSync(path.join(os.tmpdir(), "index-ecrit-"));
    try {
      ecrireLIndex(racine, ou);
      expect(fs.readdirSync(ou)).toEqual(["index-d-apparition.json"]);
      const relu = JSON.parse(fs.readFileSync(path.join(ou, "index-d-apparition.json"), "utf8"));
      expect(relu.apparitions["ile:zero"]).toBe(v3);
      // AUCUNE DONNÉE D'ENFANT, aucun chemin du dépôt : des clés publiques et des commits courts.
      const texte = JSON.stringify(relu);
      expect(texte).not.toMatch(/\/home\/|\/tmp\/|essai@local/);
    } finally {
      fs.rmSync(ou, { recursive: true, force: true });
    }
  });
});
