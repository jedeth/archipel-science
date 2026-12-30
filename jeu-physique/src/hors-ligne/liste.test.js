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

  it("n'y met plus rien de l'ancienne appli (la page des exercices est partie le 23/12/2026)", () => {
    const liste = dresserLaListe({
      appli: [f("index.html"), f("style.css"), f("connexion.html"), f("js/interface.js"), f("js/parent.js"),
        f("js/stockage.js"), f("donnees/gestes.js"), f("js/sous/x.js"), f("donnees/lisez-moi.md"), f("autre.js")],
    });
    expect(chemins(liste)).toEqual([]);
  });

  it("met les modules communs sous /commun/, sans leurs essais, comme le serveur", () => {
    const liste = dresserLaListe({ commun: [f("adaptatif.js"), f("adaptatif.test.js"), f("LISEZ-MOI.md"), f("package.json"), f("sous/a.js")] });
    expect(chemins(liste)).toEqual(["/commun/adaptatif.js"]);
  });

  it("garde l'empreinte de chaque fichier", () => {
    const liste = dresserLaListe({ jeu: [f("index.html", "aaaa")], commun: [f("journal.js", "bbbb")] });
    expect(liste).toEqual([{ chemin: "/commun/journal.js", empreinte: "bbbb" }, { chemin: "/jeu-physique/index.html", empreinte: "aaaa" }]);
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
    expect(chemins(dresserLaListe({ appli: [f("index.html"), ...parasites], commun: [f("journal.js"), ...parasites] }))).toEqual(["/commun/journal.js"]);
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

// LA FERMETURE, sur les vrais fichiers : tout module commun de la copie ne demande que des modules de la copie.
// Sinon, sans réseau, le jeu s'arrêterait sur un import manquant. (Jusqu'au 23/12/2026, la page des exercices
// et ses modules étaient vérifiés ici aussi ; elle est partie avec l'ancienne appli.)
describe("la liste réelle des modules communs", () => {
  const racine = fileURLToPath(new URL("../../../", import.meta.url));
  const commun = join(racine, "commun");
  const fichiers = readdirSync(commun).filter((nom) => statSync(join(commun, nom)).isFile()).map((nom) => ({ chemin: nom, empreinte: "x" }));
  const liste = dresserLaListe({ appli: [{ chemin: "index.html", empreinte: "x" }], commun: fichiers });
  const adresses = new Set(chemins(liste));

  it("ne contient que des modules communs, sans essais ; plus rien de l'ancienne appli", () => {
    expect(adresses.size).toBeGreaterThan(5);
    for (const adresse of adresses) expect(adresse.startsWith("/commun/") && !adresse.endsWith(".test.js"), adresse).toBe(true);
    expect(adresses.has("/commun/devoirs.js")).toBe(true);
  });

  it("chaque import d'un module commun mène à un module de la copie", () => {
    let vus = 0;
    for (const adresse of adresses) {
      const code = readFileSync(join(commun, adresse.slice("/commun/".length)), "utf8");
      const imports = [
        ...code.matchAll(/^\s*import\s[^;]*?from\s*["']([^"']+)["']/gms),
        ...code.matchAll(/^\s*export\s[^;]*?from\s*["']([^"']+)["']/gm),
      ].map((m) => m[1]);
      for (const demande of imports) {
        vus += 1;
        expect(adresses.has(new URL(demande, "https://ici" + adresse).pathname), `${adresse} → ${demande}`).toBe(true);
      }
    }
    expect(vus).toBeGreaterThan(0);
  });
});

describe("l'index d'apparition n'entre pas dans la copie", () => {
  it("il reste sur le serveur, comme sw.js", () => {
    /*
      POURQUOI (30/12/2026, visite guidée T5). L'index d'apparition dit, pour chacune des ~2 200
      clés du jeu, la version où elle est apparue : près de cent kilo-octets. SEUL LE SERVEUR LE
      LIT, pour compter ce qui est paru depuis le repère de Jérôme, et le compter une fois, sur sa
      page. Le garder dans la copie hors ligne le ferait télécharger PAR CHAQUE ENFANT, sur un
      téléphone, pour une page qu'il ne verra jamais. C'est la même raison que sw.js.
    */
    const liste = dresserLaListe({
      jeu: [
        { chemin: "index.html", empreinte: "a" },
        { chemin: "version.json", empreinte: "b" },
        { chemin: "index-d-apparition.json", empreinte: "c" },
        { chemin: "sw.js", empreinte: "d" },
      ],
    });
    const chemins = liste.map((f) => f.chemin);
    expect(chemins).toContain("/jeu-physique/index.html");
    // version.json, lui, RESTE : le jeu lit sa propre version hors ligne.
    expect(chemins).toContain("/jeu-physique/version.json");
    expect(chemins).not.toContain("/jeu-physique/index-d-apparition.json");
    expect(chemins).not.toContain("/jeu-physique/sw.js");
  });
});
