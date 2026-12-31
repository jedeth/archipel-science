/*
  LES FRONTIÈRES DU DOSSIER physique/ (31 décembre 2026 ; V3-ARCHITECTURE.md § 4.4, le premier essai de frontière)
  ==============================================================================================================
  1. Les noyaux sont des modules purs : aucun n'importe quoi que ce soit hors de ce dossier (ni Svelte, ni
     three.js, ni un autre dossier du jeu, ni Node). On peut les lire, les essayer et les réutiliser seuls.
     Les fichiers d'essais (*.test.js) font exception pour deux choses seulement : vitest, et le vrai Giac
     des essais (lib/giac-pour-les-essais.js).
  2. SEUL src/etabli/ LES IMPORTE (31/12/2026, les établis à l'écran), et dans ce dossier, seules les
     LECTURES (lecture-*.js) : ni un texte, ni un dessin, ni une vue. Les modules .js de src/etabli/
     n'importent que ../physique/ et leurs voisins ; aucune vue ne contient de calcul pas à pas.
  3. UN SEUL CALCUL PAS À PAS : la formule de Runge-Kutta n'est écrite que dans pas-a-pas.js, et les trois
     noyaux l'importent. Le calcul ne change pas, seule la loi change.
*/
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const SRC = join(ICI, "..");
const ETABLI = join(SRC, "etabli") + "/";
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
  it("seul src/etabli/ importe les noyaux", () => {
    const dehors = tousLesFichiers(SRC).filter((c) => !c.startsWith(ICI) && !c.startsWith(ETABLI));
    expect(dehors.length).toBeGreaterThan(300);
    const fautifs = dehors.filter((c) => imports(lire(c)).some((i) => /(^|\/)physique\//.test(i))).map((c) => relative(SRC, c));
    expect(fautifs).toEqual([]);
  });
});

describe("les frontières du dossier etabli/ : les seuls écrans qui lisent les noyaux", () => {
  const tous = readdirSync(ETABLI);
  const MODULES = tous.filter((f) => f.endsWith(".js") && !f.endsWith(".test.js"));
  const VUES = tous.filter((f) => f.endsWith(".svelte"));
  const versLesNoyaux = (f) => imports(lire(join(ETABLI, f))).filter((i) => /(^|\/)physique\//.test(i));
  it("le dossier porte ses quatre sortes de fichiers : les textes, les lectures, les dessins, les vues", () => {
    for (const sorte of ["contenu", "lecture", "dessin"]) expect(MODULES.filter((f) => f.startsWith(sorte + "-")).sort(), sorte).toEqual(["canon", "electrons", "onde"].map((e) => sorte + "-" + e + ".js"));
    expect(VUES).toEqual(expect.arrayContaining(["Etabli.svelte", "EtabliCanon.svelte", "EtabliOnde.svelte", "EtabliElectrons.svelte", "Cadre.svelte"]));
  });
  it("ses modules .js n'importent que ../physique/ et leurs voisins", () => {
    for (const f of MODULES) for (const i of imports(lire(join(ETABLI, f)))) {
      expect(i, f + " importe " + i).toMatch(/^(\.\/[a-z-]+\.js|\.\.\/physique\/[a-z-]+\.js)$/);
      expect(i.startsWith("./") ? MODULES : NOYAUX, f + " importe " + i).toContain(i.replace(/^.*\//, ""));
    }
  });
  it("seules les lectures importent un noyau, et chacune le sien", () => {
    for (const f of MODULES) expect(versLesNoyaux(f), f).toEqual(f.startsWith("lecture-") ? ["../physique/" + f.slice("lecture-".length)] : []);
    for (const f of VUES) expect(versLesNoyaux(f), f).toEqual([]);
  });
  it("les textes sont des données : un contenu n'importe rien", () => {
    for (const f of MODULES.filter((m) => m.startsWith("contenu-"))) expect(imports(lire(join(ETABLI, f))), f).toEqual([]);
  });
  it("aucune vue ni aucun dessin ne contient de calcul pas à pas", () => {
    const PAS = /\bunPas\b|pas-a-pas|2\s*\*\s*k2|runge|rk4/i;
    for (const f of [...VUES, ...MODULES.filter((m) => !m.startsWith("lecture-"))]) expect(sansCommentaires(lire(join(ETABLI, f))).replace(/<!--[\s\S]*?-->/g, ""), f).not.toMatch(PAS);
    // Une lecture ne refait pas le calcul non plus : elle le demande à son noyau.
    for (const f of MODULES.filter((m) => m.startsWith("lecture-"))) expect(sansCommentaires(lire(join(ETABLI, f))), f).not.toMatch(PAS);
  });
  it("aucune vue ne nomme une fonction d'un noyau : elle passe par la lecture", () => {
    for (const f of VUES) expect(imports(lire(join(ETABLI, f))).filter((i) => i.startsWith("../") && !/^\.\.\/(composants|relecture)\//.test(i)), f).toEqual([]);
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
