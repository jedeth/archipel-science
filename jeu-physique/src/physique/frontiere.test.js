/*
  LES FRONTIÈRES DU DOSSIER physique/ (31 décembre 2026 ; V3-ARCHITECTURE.md § 4.4, le premier essai de frontière)
  ==============================================================================================================
  1. Les noyaux sont des modules purs : aucun n'importe quoi que ce soit hors de ce dossier (ni Svelte, ni
     three.js, ni un autre dossier du jeu, ni Node). On peut les lire, les essayer et les réutiliser seuls.
     Les fichiers d'essais (*.test.js) font exception pour deux choses seulement : vitest, et le vrai Giac
     des essais (lib/giac-pour-les-essais.js).
  2. Aucun écran du jeu ne les importe encore : cette tranche ne change rien à l'écran.
  3. UN SEUL CALCUL PAS À PAS : la formule de Runge-Kutta n'est écrite que dans pas-a-pas.js, et les trois
     noyaux l'importent. Le calcul ne change pas, seule la loi change.
*/
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const SRC = join(ICI, "..");
const lire = (chemin) => readFileSync(chemin, "utf8");
/** Ce qu'un fichier importe : les « from "…" », les « import "…" » et les « import("…") ». */
const sansCommentaires = (texte) => texte.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/[^\n]*/gm, "");
const imports = (texte) => [...sansCommentaires(texte).matchAll(/\bfrom\s+["']([^"']+)["']|\bimport\s+["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']/g)].map((m) => m[1] ?? m[2] ?? m[3]);
const fichiers = readdirSync(ICI).filter((f) => f.endsWith(".js"));
const NOYAUX = fichiers.filter((f) => !f.endsWith(".test.js"));
const ESSAIS = fichiers.filter((f) => f.endsWith(".test.js"));
/** Tous les fichiers de code d'un dossier, sous-dossiers compris. */
function tousLesFichiers(dossier) {
  return readdirSync(dossier).flatMap((nom) => { const c = join(dossier, nom); return statSync(c).isDirectory() ? tousLesFichiers(c) : /\.(js|svelte)$/.test(nom) ? [c] : []; });
}

describe("les frontières du dossier physique/", () => {
  it("le dossier porte les quatre modules attendus", () => {
    expect(NOYAUX.sort()).toEqual(["canon.js", "electrons.js", "onde.js", "pas-a-pas.js"]);
  });
  it("aucun noyau n'importe quoi que ce soit hors du dossier", () => {
    for (const f of NOYAUX) for (const i of imports(lire(join(ICI, f)))) {
      expect(i, f + " importe " + i).toMatch(/^\.\/[a-z-]+\.js$/);
      expect(NOYAUX, f + " importe " + i).toContain(i.slice(2));
    }
  });
  it("aucun noyau ne touche à la page ni à l'appareil", () => {
    for (const f of NOYAUX) expect(lire(join(ICI, f)), f).not.toMatch(/\b(window|document|globalThis|localStorage|navigator|fetch|require|module\.exports)\b/);
  });
  it("les essais n'importent, hors du dossier, que vitest, Node et le vrai Giac des essais", () => {
    for (const f of ESSAIS) for (const i of imports(lire(join(ICI, f)))) {
      if (i.startsWith("./")) continue;
      expect(["vitest", "../lib/giac-pour-les-essais.js"].includes(i) || i.startsWith("node:"), f + " importe " + i).toBe(true);
    }
  });
  it("aucun écran du jeu n'importe encore les noyaux", () => {
    const dehors = tousLesFichiers(SRC).filter((c) => !c.startsWith(ICI));
    expect(dehors.length).toBeGreaterThan(300);
    const fautifs = dehors.filter((c) => imports(lire(c)).some((i) => /(^|\/)physique\//.test(i))).map((c) => relative(SRC, c));
    expect(fautifs).toEqual([]);
  });
});

describe("un seul calcul pas à pas", () => {
  // La signature de la formule : la moyenne pondérée 1-2-2-1 des quatre pentes.
  const FORMULE = /2\s*\*\s*k2|k1\b[^;\n]*\bk2\b[^;\n]*\bk3\b[^;\n]*\bk4\b|runge|rk4/i;
  it("la formule n'est écrite que dans pas-a-pas.js", () => {
    const code = (f) => lire(join(ICI, f)).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");     // sans les commentaires
    expect(code("pas-a-pas.js")).toMatch(FORMULE);
    for (const f of NOYAUX.filter((n) => n !== "pas-a-pas.js")) expect(code(f), f).not.toMatch(FORMULE);
  });
  it("les trois noyaux importent ce pas, et pas-a-pas.js n'importe rien", () => {
    for (const f of ["canon.js", "onde.js", "electrons.js"]) {
      expect(imports(lire(join(ICI, f))), f).toEqual(["./pas-a-pas.js"]);
      expect(lire(join(ICI, f)), f).toMatch(/\bunPas\(/);
    }
    expect(imports(lire(join(ICI, "pas-a-pas.js")))).toEqual([]);
  });
});
