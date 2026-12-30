/*
  CE QU'UNE RÉVISION CONTIENT (tranche T5 de la visite guidée, 30/12/2026).

  L'index d'apparition dit, pour chaque clé du jeu, la version où elle est apparue. Pour le
  construire, il faut relire chaque révision ancienne de quatre fichiers — ET LES LIRE COMME DU
  TEXTE, jamais en les important : une révision d'il y a six semaines n'a pas la même forme, pas
  les mêmes imports, et n'aurait aucune raison de se charger dans le jeu d'aujourd'hui. Ce fichier
  éprouve ce releveur de clés, qui est tout le risque de la tranche.

  LES ÉTAPES N'ONT PAS DE CLÉ À ELLES, et c'est le piège de cette tranche. Dans le catalogue, une
  étape ne porte qu'un titre, une notion et un niveau ; le jeu la désigne par la position qu'elle
  occupe dans son île (les figures s'appellent « parts1 », « parts2 »…). Compter par position
  ferait passer pour neuves TOUTES LES ÉTAPES SUIVANTES dès qu'on en insère une au milieu. On les
  relève donc par « <île>/<titre> » : un titre réécrit comptera une fois pour une nouveauté, ce
  qui est un défaut BEAUCOUP plus petit, et il est écrit ici pour qu'on le sache.
*/
import { describe, it, expect } from "vitest";
import { clesDUneRevision, SORTES_DE_CLE } from "./apparitions.js";

describe("relever les clés d'une révision, comme du texte", () => {
  it("relève les îles du catalogue, et PAS les mers ni les archipels", () => {
    // Les trois portent « cle » au même endroit. Seules les îles comptent : une mer n'apparaît
    // jamais, et un archipel est un cadre, pas quelque chose que l'enfant découvre.
    const texte = `
export const MERS = [
  {"cle":"ecole","nom":"La mer d'école"},
];
export const ARCHIPELS = [
  {"cle":"nombres","nom":"Les Nombres","iles":["parts"]},
];
export const ILES = [
  {"cle":"parts","nom":"Les parts","archipel":"nombres","etapes":[{"titre":"La dernière part","niveau":"P"}]},
  {"cle":"zero","nom":"Le zéro","archipel":"nombres","etapes":[]},
];
`;
    expect(clesDUneRevision("catalogue", texte).ile).toEqual(["parts", "zero"]);
  });

  it("relève les étapes par « île/titre », dans l'ordre", () => {
    const texte = `
export const ILES = [
  {"cle":"parts","etapes":[{"titre":"La dernière part","niveau":"P"},{"titre":"Deux pizzas","niveau":"P"}]},
  {"cle":"zero","etapes":[{"titre":"Le parking","niveau":"P"}]},
];
`;
    expect(clesDUneRevision("catalogue", texte).etape)
      .toEqual(["parts/La dernière part", "parts/Deux pizzas", "zero/Le parking"]);
  });

  it("une étape insérée au milieu ne fait pas passer les suivantes pour neuves", () => {
    // C'EST L'ESSAI QUI JUSTIFIE LE CHOIX. Avec des positions (parts1, parts2…), insérer une
    // étape en tête compterait TOUTES les suivantes pour des nouveautés.
    const avant = `export const ILES = [{"cle":"parts","etapes":[{"titre":"A"},{"titre":"B"}]}];`;
    const apres = `export const ILES = [{"cle":"parts","etapes":[{"titre":"Z"},{"titre":"A"},{"titre":"B"}]}];`;
    const nouvelles = clesDUneRevision("catalogue", apres).etape
      .filter((cle) => !clesDUneRevision("catalogue", avant).etape.includes(cle));
    expect(nouvelles).toEqual(["parts/Z"]);
  });

  it("relève les cartes de notion par leur notion", () => {
    const texte = `
export const CARTES_DE_NOTION = [
  {"notion":"produit-cartesien","titre":"Tous les couples","validee":false},
  {"notion":"encadrement-decimal","titre":"Entre deux décimaux","validee":false},
];
`;
    expect(clesDUneRevision("cartes", texte).carte).toEqual(["produit-cartesien", "encadrement-decimal"]);
  });

  it("relève les figures par leur nom, et pas les dégradés", () => {
    // DEGRADES est une seule chaîne géante sur une ligne, au-dessus de FIGURES : elle contient des
    // « id=\\"p-boule\\" » à la pelle, et un relevé naïf en ferait des figures.
    const texte = `
export const DEGRADES = "<radialGradient id=\\"p-papier\\"></radialGradient><linearGradient id=\\"p-eau\\"></linearGradient>";
export const FIGURES = {
  parts1: "<rect/>",
  zero3: "<circle/>",
};
`;
    expect(clesDUneRevision("figures", texte).figure).toEqual(["parts1", "zero3"]);
  });

  it("relève les notions par leur clé, la première du crochet", () => {
    const texte = `
export const MATHS = [
  // ---- Les nombres
  ["entiers", "Lire, écrire et ranger les nombres entiers", "nombres", "C2"],
  ["addition-soustraction", "Additionner et soustraire", "nombres", "C2", ["entiers"]],
];
`;
    expect(clesDUneRevision("notions", texte).notion).toEqual(["entiers", "addition-soustraction"]);
  });

  it("une révision ancienne, illisible ou vide ne fait rien tomber", () => {
    // Le releveur traverse des mois d'histoire : il rencontrera des formes qu'il ne connaît pas.
    for (const texte of ["", "// un fichier vide", "export const ILES = [", "n'importe quoi {{{"]) {
      for (const source of ["catalogue", "cartes", "figures", "notions"]) {
        const releve = clesDUneRevision(source, texte);
        expect(Object.keys(releve).sort()).toEqual([...SORTES_DE_CLE].sort());
        for (const sorte of SORTES_DE_CLE) expect(Array.isArray(releve[sorte])).toBe(true);
      }
    }
  });

  it("une source inconnue ne relève rien, plutôt que de lever", () => {
    const releve = clesDUneRevision("une-source-qui-n-existe-pas", "export const ILES = [{\"cle\":\"parts\"}];");
    for (const sorte of SORTES_DE_CLE) expect(releve[sorte]).toEqual([]);
  });

  it("relève bien les VRAIS fichiers du jeu d'aujourd'hui", async () => {
    // L'essai qui empêche le releveur de dériver du dépôt : il lit les fichiers tels qu'ils sont,
    // et les comptes doivent tenir. Des bornes larges : ils grandissent à chaque tranche.
    const lire = async (chemin) => (await import("node:fs")).readFileSync(new URL(chemin, import.meta.url), "utf8");
    const catalogue = clesDUneRevision("catalogue", await lire("../ocean/catalogue.js"));
    expect(catalogue.ile.length).toBeGreaterThan(40);
    expect(catalogue.etape.length).toBeGreaterThan(100);
    expect(new Set(catalogue.ile).size).toBe(catalogue.ile.length, "aucune île en double");
    expect(new Set(catalogue.etape).size).toBe(catalogue.etape.length, "aucune étape en double");
    expect(clesDUneRevision("cartes", await lire("../ocean/cartes-de-notion.js")).carte.length).toBeGreaterThan(20);
    expect(clesDUneRevision("figures", await lire("../ocean/figures.js")).figure.length).toBeGreaterThan(300);
    let notions = [];
    for (const champ of ["maths", "physique", "chimie", "informatique"]) {
      notions = [...notions, ...clesDUneRevision("notions", await lire(`../notions/${champ}.js`)).notion];
    }
    expect(notions.length).toBeGreaterThan(800);
    expect(new Set(notions).size).toBe(notions.length, "aucune notion en double entre les quatre champs");
  });
});
