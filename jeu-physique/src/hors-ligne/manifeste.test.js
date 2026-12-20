/*
  LE MANIFESTE ET LES ICÔNES (route A, tranche H2, 20/12/2026).
  Ce que le téléphone ou l'ordinateur lit pour installer le jeu : public/manifest.webmanifest, les
  images de public/icones/ (tirées des SVG de outils/icone/ par tirer_les_png.py), et les liens
  de index.html. Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md,
  D6 et § 5.1.
*/
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (relatif) => readFileSync(new URL(relatif, import.meta.url));
const manifeste = JSON.parse(lire("../../public/manifest.webmanifest").toString("utf8"));
const page = lire("../../index.html").toString("utf8");

// La largeur, la hauteur et la sorte de couleurs d'un PNG, lues dans son en-tête (IHDR) :
// 2 = RVB sans transparence, 6 = RVB avec transparence.
function enTeteDuPng(octets) {
  expect(octets.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { largeur: octets.readUInt32BE(16), hauteur: octets.readUInt32BE(20), couleurs: octets[25] };
}

describe("le manifeste", () => {
  it("dit le nom de l'appli (D6), s'ouvre sur tout le site, sans barre du navigateur", () => {
    expect(manifeste.name).toBe("Archipel science");
    expect(manifeste.short_name).toBe("Archipel");
    expect(manifeste.lang).toBe("fr");
    // « / » : le serveur mène l'élève au jeu, le parent à sa page ; sans réseau, le service
    // worker mène au jeu (regles.js, quoiFaire). La portée est celle du service worker.
    expect(manifeste.start_url).toBe("/");
    expect(manifeste.scope).toBe("/");
    expect(manifeste.id).toBe("/");
    expect(manifeste.display).toBe("standalone");
  });

  it("prend les couleurs de l'appli : le fond de l'écran (--fond), aussi dans index.html", () => {
    const fond = /--fond:\s*(#[0-9a-f]{6})/i.exec(lire("../app.css").toString("utf8"))[1];
    expect(manifeste.background_color).toBe(fond);
    expect(manifeste.theme_color).toBe(fond);
    expect(page).toContain(`<meta name="theme-color" content="${fond}">`);
  });

  it("nomme des icônes qui existent, à la taille qu'il annonce, dont une découpable de 512", () => {
    expect(manifeste.icons.length).toBeGreaterThanOrEqual(3);
    for (const icone of manifeste.icons) {
      const chemin = new URL(`../../public/${icone.src}`, import.meta.url);
      expect(existsSync(chemin), icone.src).toBe(true);
      const { largeur, hauteur } = enTeteDuPng(readFileSync(chemin));
      expect(`${largeur}x${hauteur}`, icone.src).toBe(icone.sizes);
      expect(icone.type).toBe("image/png");
      // Une adresse relative : elle se lit depuis le manifeste, sous /jeu-physique/ (le dossier
      // que le serveur ouvre sans connexion : /jeu-physique/icones/).
      expect(icone.src.startsWith("icones/"), icone.src).toBe(true);
    }
    const tailles = (but) => manifeste.icons.filter((i) => i.purpose === but).map((i) => i.sizes);
    expect(tailles("any")).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(tailles("maskable")).toContain("512x512");
  });

  it("les icônes découpables et celle d'Apple n'ont pas de transparence (Android et iOS rempliraient les coins)", () => {
    for (const nom of ["icone-decoupable-192.png", "icone-decoupable-512.png", "apple-touch-icon.png"]) {
      expect(enTeteDuPng(lire(`../../public/icones/${nom}`)).couleurs, nom).toBe(2);
    }
    expect(enTeteDuPng(lire("../../public/icones/apple-touch-icon.png")).largeur).toBe(180);
  });
});

describe("index.html", () => {
  it("relie le manifeste, les icônes de l'onglet et d'Apple, et porte le nom de l'appli", () => {
    expect(page).toContain('<link rel="manifest" href="./manifest.webmanifest">');
    expect(page).toContain('<link rel="apple-touch-icon" href="./icones/apple-touch-icon.png">');
    expect(page).toMatch(/<link rel="icon" href="\.\/icones\/icone\.svg"/);
    expect(page).toContain("<title>Archipel science</title>");
    for (const [, adresse] of page.matchAll(/href="\.\/([^"]+)"/g)) {
      expect(existsSync(new URL(`../../public/${adresse}`, import.meta.url)), adresse).toBe(true);
    }
  });
});
