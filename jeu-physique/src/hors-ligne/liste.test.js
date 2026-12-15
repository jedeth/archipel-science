/*
  LA LISTE DE LA COPIE : ce que l'appareil garde pour jouer sans réseau (route A, tranche H1).
  Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.2.
*/
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ADRESSES_INTERDITES, dresserLaListe, empreinteDeLaVersion } from "./liste.js";

const f = (chemin, empreinte = "e-" + chemin) => ({ chemin, empreinte });
const hacher = (texte) => createHash("sha256").update(texte).digest("hex").slice(0, 16);
const chemins = (liste) => liste.map((x) => x.chemin);

describe("dresserLaListe", () => {
  it("met le jeu sous /jeu-physique/, sans son service worker", () => {
    const liste = dresserLaListe({ jeu: [f("index.html"), f("assets/jeu-A1.js"), f("vendor/giac/giacggb.wasm"), f("sw.js")] });
    expect(chemins(liste)).toEqual(["/jeu-physique/assets/jeu-A1.js", "/jeu-physique/index.html", "/jeu-physique/vendor/giac/giacggb.wasm"]);
  });

  it("garde le sw.js d'un sous-dossier : seul celui de la racine est le service worker", () => {
    expect(chemins(dresserLaListe({ jeu: [f("maquettes/sw.js")] }))).toEqual(["/jeu-physique/maquettes/sw.js"]);
  });

  it("met la page des exercices à son adresse, avec ses modules, sans la connexion ni la page du parent", () => {
    const liste = dresserLaListe({
      appli: [f("index.html"), f("style.css"), f("connexion.html"), f("js/interface.js"), f("js/parent.js"),
        f("js/stockage.js"), f("donnees/gestes.js"), f("js/sous/x.js"), f("donnees/lisez-moi.md"), f("autre.js")],
    });
    expect(chemins(liste)).toEqual(["/donnees/gestes.js", "/exercices", "/js/interface.js", "/js/stockage.js", "/style.css"]);
  });

  it("met les modules communs sous /commun/, sans leurs essais, comme le serveur", () => {
    const liste = dresserLaListe({ commun: [f("adaptatif.js"), f("adaptatif.test.js"), f("LISEZ-MOI.md"), f("package.json"), f("sous/a.js")] });
    expect(chemins(liste)).toEqual(["/commun/adaptatif.js"]);
  });

  it("garde l'empreinte de chaque fichier", () => {
    const liste = dresserLaListe({ jeu: [f("index.html", "aaaa")], appli: [f("index.html", "bbbb")] });
    expect(liste).toEqual([{ chemin: "/exercices", empreinte: "bbbb" }, { chemin: "/jeu-physique/index.html", empreinte: "aaaa" }]);
  });

  it("rend la même liste quel que soit l'ordre reçu", () => {
    const a = dresserLaListe({ jeu: [f("b.js"), f("a.js")], commun: [f("z.js"), f("journal.js")] });
    const b = dresserLaListe({ jeu: [f("a.js"), f("b.js")], commun: [f("journal.js"), f("z.js")] });
    expect(a).toEqual(b);
  });

  it("refuse un nom de fichier qu'une adresse écrirait autrement (espace, accent, question)", () => {
    for (const nom of ["mon fichier.js", "été.png", "a?b.js", "a#b.js", "a%20b.js", "../dehors.js", "a//b.js"]) {
      expect(() => dresserLaListe({ jeu: [f(nom)] }), nom).toThrow(/nom/);
    }
  });

  it("ignore sans erreur, dans l'appli et les modules communs, un fichier qui n'entre pas dans la copie, quel que soit son nom", () => {
    // Un .DS_Store, une sauvegarde d'éditeur : ils ne doivent pas faire échouer le build (relecture de H1).
    const parasites = [f(".DS_Store"), f("js/interface.js~"), f("mon brouillon.md"), { chemin: "été.txt" }];
    expect(chemins(dresserLaListe({ appli: [f("index.html"), ...parasites], commun: [f("journal.js"), ...parasites] }))).toEqual(["/commun/journal.js", "/exercices"]);
  });

  it("refuse une empreinte absente ou vide", () => {
    expect(() => dresserLaListe({ jeu: [{ chemin: "a.js", empreinte: "" }] })).toThrow(/empreinte/);
    expect(() => dresserLaListe({ jeu: [{ chemin: "a.js" }] })).toThrow(/empreinte/);
  });

  it("n'a jamais une adresse de l'API, de la connexion, du parent ni de l'aperçu", () => {
    // Même si un fichier de ce nom apparaissait dans un dossier gardé.
    const liste = dresserLaListe({
      jeu: [f("api/x.json"), f("index.html")],
      appli: [f("index.html"), f("js/interface.js")],
      commun: [f("journal.js")],
    });
    for (const { chemin } of liste) {
      for (const interdite of ADRESSES_INTERDITES) expect(chemin.startsWith(interdite), chemin).toBe(false);
    }
    expect(ADRESSES_INTERDITES).toEqual(["/api/", "/connexion", "/parent", "/apercu/"]);
  });
});

describe("empreinteDeLaVersion", () => {
  const liste = dresserLaListe({ jeu: [f("a.js", "1111"), f("b.js", "2222")] });

  it("est stable", () => {
    expect(empreinteDeLaVersion(liste, hacher)).toBe(empreinteDeLaVersion([...liste], hacher));
    expect(empreinteDeLaVersion(liste, hacher)).toMatch(/^[0-9a-f]{16}$/);
  });

  it("change quand un seul fichier change, ou quand un fichier change de nom", () => {
    const base = empreinteDeLaVersion(liste, hacher);
    expect(empreinteDeLaVersion(dresserLaListe({ jeu: [f("a.js", "1111"), f("b.js", "2223")] }), hacher)).not.toBe(base);
    expect(empreinteDeLaVersion(dresserLaListe({ jeu: [f("a.js", "1111"), f("c.js", "2222")] }), hacher)).not.toBe(base);
    expect(empreinteDeLaVersion(dresserLaListe({ jeu: [f("a.js", "1111")] }), hacher)).not.toBe(base);
  });
});

// LA FERMETURE, sur les vrais fichiers : tout module de la copie ne demande que des modules de la
// copie. Sinon, sans réseau, la page des exercices s'arrêterait sur un import manquant.
describe("la liste réelle de la page des exercices", () => {
  const racine = fileURLToPath(new URL("../../../", import.meta.url));
  const lireLeDossier = (dossier) => {
    const fichiers = [];
    const parcourir = (ici) => {
      for (const nom of readdirSync(ici)) {
        const chemin = join(ici, nom);
        if (statSync(chemin).isDirectory()) parcourir(chemin);
        else fichiers.push({ chemin: relative(dossier, chemin).split(sep).join("/"), empreinte: "x" });
      }
    };
    parcourir(dossier);
    return fichiers;
  };
  const appli = join(racine, "olympiade", "client");
  const commun = join(racine, "commun");
  const liste = dresserLaListe({ appli: lireLeDossier(appli), commun: lireLeDossier(commun) });
  const adresses = new Set(chemins(liste));
  // L'adresse servie → le fichier sur le disque.
  const fichierDe = (adresse) => {
    if (adresse === "/exercices") return join(appli, "index.html");
    if (adresse.startsWith("/commun/")) return join(commun, adresse.slice("/commun/".length));
    return join(appli, adresse.slice(1));
  };

  it("contient la page, sa feuille de style et son module de départ", () => {
    expect(adresses.has("/exercices")).toBe(true);
    expect(adresses.has("/style.css")).toBe(true);
    expect(adresses.has("/js/interface.js")).toBe(true);
    expect(adresses.has("/js/parent.js")).toBe(false);
  });

  it("chaque script et feuille de style de la page est dans la copie", () => {
    const html = readFileSync(fichierDe("/exercices"), "utf8");
    const demandes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    expect(demandes.length).toBeGreaterThan(1);
    for (const demande of demandes) expect(adresses.has(new URL(demande, "https://ici/exercices").pathname), demande).toBe(true);
  });

  it("chaque import d'un module de la copie mène à un module de la copie", () => {
    let vus = 0;
    for (const adresse of adresses) {
      if (!adresse.endsWith(".js")) continue;
      const code = readFileSync(fichierDe(adresse), "utf8");
      const imports = [
        ...code.matchAll(/^\s*import\s[^;]*?from\s*["']([^"']+)["']/gms),
        ...code.matchAll(/^\s*import\s*["']([^"']+)["']/gm),
        ...code.matchAll(/^\s*export\s[^;]*?from\s*["']([^"']+)["']/gm),
        ...code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g),
      ].map((m) => m[1]);
      for (const demande of imports) {
        vus += 1;
        expect(adresses.has(new URL(demande, "https://ici" + adresse).pathname), `${adresse} → ${demande}`).toBe(true);
      }
    }
    expect(vus).toBeGreaterThan(20);
  });
});
