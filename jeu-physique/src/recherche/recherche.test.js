// Les essais du moteur de recherche (12 décembre 2026) : voir recherche.js.
import { describe, it, expect } from "vitest";
import { normaliser, chercher, INDEX, SORTES } from "./recherche.js";
import { EPISODE } from "../carte/episodes.js";
import { ILE_DE } from "../carte/monde.js";
import { LISTE, NOTIONS } from "../notions/notions.js";

describe("normaliser", () => {
  it("oublie les accents, les majuscules et la ponctuation", () => {
    expect(normaliser("L'équation d'Ohm : U = R × I")).toBe("l equation d ohm u r i");
    expect(normaliser("Géants et minuscules")).toBe("geants et minuscules");
    expect(normaliser("  ")).toBe("");
  });
});

describe("chercher", () => {
  it("ne répond rien à moins de deux lettres", () => {
    expect(chercher("")).toEqual([]);
    expect(chercher("a")).toEqual([]);
    expect(chercher("  ")).toEqual([]);
  });

  it("trouve une étape par son titre, sans les accents", () => {
    const [premier] = chercher("Geants");
    expect(premier.type).toBe("ile");          // « Géants et minuscules » est une île : elle passe en tête
    expect(premier.titre).toBe("Géants et minuscules");
    expect(chercher("pizzas")[0]).toMatchObject({ type: "etape", cle: "parts2", titre: "Deux pizzas, la même faim", ile: "parts", etape: "parts2" });
  });

  it("trouve une étape par la notion qu'elle touche : « ohm » mène au frein", () => {
    const resultats = chercher("ohm");
    const frein = resultats.find((r) => r.type === "etape" && r.cle === "circuit6");
    expect(resultats[0]).toBe(frein);           // l'étape avant la notion qui la nomme
    expect(frein.titre).toBe("Le frein");
    const notion = resultats.find((r) => r.type === "notion" && r.cle === "loi-d-ohm");
    expect(notion.etape).toBe("circuit6");
    expect(notion.sous).toContain("Physique");
  });

  it("trouve une île et ses étapes : « tambour »", () => {
    const resultats = chercher("tambour");
    expect(resultats[0]).toMatchObject({ type: "ile", cle: "tambour", etape: "tambour1" });
    expect(resultats.filter((r) => r.type === "etape").map((r) => r.ile)).toContain("tambour");
    // Les sept étapes se jouent depuis le 14 décembre 2026 : tambour4 ne dit plus « en construction ».
    expect(resultats.find((r) => r.cle === "tambour4").sous).not.toContain("en construction");
    // Une étape en construction est trouvée, et le dit : coeur4, du lycée, sans fiche.
    expect(chercher("atome").find((r) => r.cle === "coeur4").sous).toContain("en construction");
  });

  it("exige tous les mots tapés, dans n'importe quel ordre", () => {
    const resultats = chercher("vitesse flèche");
    expect(resultats.some((r) => r.cle === "chute11")).toBe(true);
    expect(chercher("flèche vitesse").map((r) => r.cle)).toEqual(resultats.map((r) => r.cle));
    expect(chercher("tambour pizza")).toEqual([]);
  });

  it("trouve une carte par sa phrase, et une ref", () => {
    const carte = chercher("Tetris").find((r) => r.type === "carte");
    expect(carte).toBeDefined();
    expect(carte.titre).toBe("Le sol sans trou");
    expect(EPISODE[carte.etape].titre).toBe("Le sol sans trou");
  });

  it("chaque résultat mène à une étape de la carte, sur son île", () => {
    for (const texte of ["eau", "fraction", "vecteur", "chaleur", "python", "ciel"]) {
      const resultats = chercher(texte);
      expect(resultats.length, texte).toBeGreaterThan(0);
      for (const r of resultats) {
        expect(EPISODE[r.etape], texte + " → " + r.cle).toBeDefined();
        expect(ILE_DE[r.etape].cle, texte + " → " + r.cle).toBe(r.ile);
        expect(Object.keys(SORTES)).toContain(r.type);
      }
    }
  });

  it("classe une étape qui se joue avant une étape en construction, à titre égal", () => {
    const [premier, second] = chercher("La boucle").filter((r) => r.type === "etape" && r.titre === "La boucle");
    if (second) expect(premier.sous).not.toContain("en construction");
  });

  it("limite le nombre de résultats", () => {
    expect(chercher("le", 5)).toHaveLength(5);
    expect(chercher("le").length).toBeLessThanOrEqual(40);
  });

  it("indexe toutes les étapes de la carte, toutes les îles, et les notions touchées", () => {
    const etapes = INDEX.filter((d) => d.type === "etape");
    expect(etapes).toHaveLength(Object.keys(EPISODE).length);
    expect(INDEX.filter((d) => d.type === "ile").length).toBeGreaterThanOrEqual(52);
    expect(INDEX.filter((d) => d.type === "notion").length).toBeGreaterThan(500);
    expect(INDEX.filter((d) => d.type === "carte")).toHaveLength(391);   // 391 avec les cinq cartes du Courant qui tourne (22 décembre 2026, lycee-16.js) ; 386 avec les trois cartes de P5 (19 décembre 2026, lycee-15.js) ; 383 avec les sept cartes de P3 (19 décembre 2026, lycee-14.js) ; 376 avec les sept cartes de la chimie, mesurer et transformer (P4b, 18 décembre 2026, lycee-13.js) ; 369 avec les cinq cartes de la chimie, tableau11 et carbone2 à carbone5 (P4a, 17 décembre 2026, lycee-12.js) ;    // 364 avec les six cartes de la trigonométrie, roue2 à roue7 (P2, 17 décembre 2026, lycee-11.js) ; 358 avec les cinq cartes de la dérivation, pente3 à pente6 et chute6 (P1, 17 décembre 2026, lycee-10.js) ; 353 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 351 avec la carte de robot10 (lycee-9.js, 15 décembre 2026) ; 350 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 349 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 347 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 344 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 340 avec ciel13, pousser12 et rayon15, la physique de 5e ; 337 avec compas14 à compas16 ; 334 avec chaud15 ; 286, puis le lot 5 du lycée (9 décembre 2026), puis les seize des lots 4 et 6, le 14 décembre 2026, puis les trois de college-15.js et les trois de college-16.js le même jour, puis les six de college-17.js (« La maquette »), le même jour, puis les six de lycee-7.js, puis les quatre de lycee-8.js le même jour, puis tri14, le dernier talon du cycle 4 (14 décembre 2026)
  });
});

describe("les talons restent invisibles (11/12/2026)", () => {
  // Un talon (src/notions/talons.js) n'a pas d'étape jouable : la recherche ne doit jamais le
  // proposer à un enfant : il n'est pas dans l'index, et taper son nom ne le fait pas venir.
  it("aucune fiche de l'index n'est un talon", () => {
    expect(INDEX.filter((d) => d.type === "notion" && NOTIONS[d.cle]?.talon)).toEqual([]);
  });

  it("chercher le nom d'un talon ne le propose pas", () => {
    for (const talon of LISTE.filter((n) => n.talon)) {
      const trouves = chercher(talon.nom).filter((r) => r.type === "notion" && r.cle === talon.cle);
      expect(trouves, talon.cle).toEqual([]);
    }
  });
});
