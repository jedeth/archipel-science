// Vérifie le contrôle des résumés et des pictogrammes des îles (controle-des-iles.js),
// puis l'applique à tout ce que les vingt-deux îles du 4 décembre 2026 apportent à la carte.
import { describe, it, expect } from "vitest";
import { controlerLeResume, controlerLePicto } from "./controle-des-iles.js";
import { LIGNES_DE_L_OCEAN, PICTOS_DE_L_OCEAN, PICTO_A_VENIR } from "./lignes-de-l-ocean.js";

const BON_RESUME = "Trois verres de jus de chou rouge, bien violets. Dans le premier, on presse un citron. De quelle couleur sera-t-il ?";

describe("controlerLeResume", () => {
  it("accepte un résumé qui pose une question et tient la longueur", () => {
    expect(controlerLeResume(BON_RESUME)).toEqual([]);
  });

  it("dit qu'un résumé manque", () => {
    expect(controlerLeResume(undefined)).toEqual(["le résumé manque"]);
  });

  it("refuse un résumé trop court, trop long, ou sans question", () => {
    expect(controlerLeResume("Trop court ?").join(" ")).toContain("trop court");
    expect(controlerLeResume("Une phrase. ".repeat(30) + "Et alors ?").join(" ")).toContain("trop long");
    expect(controlerLeResume(BON_RESUME.replace("?", ".")).join(" ")).toContain("poser une question");
  });

  it("refuse le tiret long, la flèche et les espaces en trop", () => {
    expect(controlerLeResume(BON_RESUME.replace(", bien", " — bien")).join(" ")).toContain("signe interdit");
    expect(controlerLeResume(BON_RESUME.replace(", bien", " → bien")).join(" ")).toContain("signe interdit");
    expect(controlerLeResume(BON_RESUME.replace("verres de", "verres  de")).join(" ")).toContain("espaces en trop");
    expect(controlerLeResume(BON_RESUME + " ").join(" ")).toContain("espaces en trop");
  });
});

describe("controlerLePicto", () => {
  it("accepte un dessin de formes simples, chacune avec sa classe", () => {
    expect(controlerLePicto('<path class="c" d="M5.5 8h13L17 21.5H7Z"/><circle class="p" cx="12" cy="4" r="2"/>')).toEqual([]);
    expect(controlerLePicto('<g transform="rotate(10 12 12)"><rect class="t" x="4" y="4" width="16" height="16"/></g>')).toEqual([]);
    expect(controlerLePicto(PICTO_A_VENIR)).toEqual([]);
  });

  it("dit qu'un pictogramme manque", () => {
    expect(controlerLePicto(undefined)).toEqual(["le pictogramme manque"]);
    expect(controlerLePicto("  ")).toEqual(["le pictogramme manque"]);
  });

  it("refuse un texte, une couleur écrite à la main, une forme sans classe", () => {
    expect(controlerLePicto('<text class="t" x="2" y="12">A</text>').join(" ")).toContain("non permise");
    expect(controlerLePicto('<rect class="p" fill="red" x="2" y="2" width="8" height="8"/>').join(" ")).toContain("« fill » non permis");
    expect(controlerLePicto('<rect x="2" y="2" width="8" height="8"/>').join(" ")).toContain("une seule classe");
    expect(controlerLePicto('<rect class="p rouge" x="2" y="2" width="8" height="8"/>').join(" ")).toContain("une seule classe");
  });

  it("refuse une balise mal fermée et un dessin trop chargé", () => {
    expect(controlerLePicto('<g><rect class="p" x="2" y="2" width="8" height="8"/>').join(" ")).toContain("jamais fermée");
    expect(controlerLePicto('<rect class="p" x="2" y="2" width="8" height="8"/></g>').join(" ")).toContain("ne ferme rien");
    expect(controlerLePicto('<circle class="p" cx="2" cy="2" r="1"/>'.repeat(10)).join(" ")).toContain("trop de formes");
    expect(controlerLePicto("<g></g>").join(" ")).toContain("aucune forme");
  });
});

describe("ce que les vingt-deux îles apportent à la carte", () => {
  const etapes = LIGNES_DE_L_OCEAN.flatMap((ligne) => ligne.episodes);

  it.each(etapes.map((etape) => [etape.id, etape]))("%s : son résumé est bien écrit", (nom, etape) => {
    expect(controlerLeResume(etape.resume)).toEqual([]);
  });

  it.each(etapes.map((etape) => [etape.id]))("%s : son pictogramme est bien dessiné", (nom) => {
    expect(controlerLePicto(PICTOS_DE_L_OCEAN[nom])).toEqual([]);
  });
});
