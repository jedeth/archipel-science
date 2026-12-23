// Les essais des chapitres (14 décembre 2026) : voir chapitres.js.
import { describe, it, expect } from "vitest";
import { cleDe, chapitresDe, PARCOURS_ET_CHAPITRES, parcoursPourLaClasse, trouverChapitre, seriesJouees, ENTRAINEMENTS, DOMAINE_DE_L_ECRAN } from "./chapitres.js";
import { SECONDE_MATHS } from "../parcours/index.js";

describe("les chapitres d'un parcours", () => {
  it("fabrique une clé lisible pour un titre", () => {
    expect(cleDe("Les vecteurs")).toBe("les-vecteurs");
    expect(cleDe("Le calcul littéral, les équations et les inéquations")).toBe("le-calcul-litteral-les-equations-et-les-inequations");
  });

  it("donne à chaque chapitre ses étapes, leur île, leur état, et le cours tiré des cartes", () => {
    const chapitres = chapitresDe(SECONDE_MATHS);
    expect(chapitres).toHaveLength(11);
    const vecteurs = chapitres.find((c) => c.titre === "Les vecteurs");
    expect(vecteurs.cle).toBe("seconde-maths/les-vecteurs");
    expect(vecteurs.etapes.map((e) => e.nom)).toEqual(["tresor2", "tresor4", "tresor11", "tresor7", "tresor13"]);
    expect(vecteurs.etapes[0]).toMatchObject({ titre: "Trois pas à l'est, deux au nord", ile: "tresor", ileNom: "La carte au trésor", construite: true });
    expect(vecteurs.etapes[1].construite).toBe(true);    // tresor4, du collège, se joue depuis le 14 décembre 2026
    expect(vecteurs.etapes[2].construite).toBe(true);    // tresor11, de seconde, se joue depuis le 9 décembre 2026
    // Le cours : les règles des cartes des étapes qui en ont une (tresor2 et tresor4 ; tresor11 et tresor7 depuis le lot 5 des cartes du lycée, le 9 décembre 2026 ; tresor13 depuis le lot 7, le 14 décembre 2026).
    expect(vecteurs.cours.map((c) => c.nom)).toEqual(["tresor2", "tresor4", "tresor11", "tresor7", "tresor13"]);
    expect(vecteurs.cours[0].regle.length).toBeGreaterThan(40);
    expect(vecteurs.entrainements[0].ecran).toBe("olympiade");
    expect(vecteurs.avecLeRepere).toBe(true);
    expect(vecteurs.histoire).toContain("Hamilton");
    // Les fonctions : neuf cartes du lot 1, toutes avec leur pastille.
    const fonctions = chapitres.find((c) => c.titre === "Les fonctions");
    expect(fonctions.cours).toHaveLength(9);
    expect(fonctions.cours.every((c) => c.pastille)).toBe(true);
    expect(fonctions.entrainements[0].ecran).toBe("olympiade-fonctions");
    expect(fonctions.jouables).toBe(9);   // toute « La boîte noire », à l'atelier (8 décembre 2026)
  });

  it("connaît les deux parcours de seconde, les deux de 4e, les deux de 3e, les deux de 5e, celui de 6e, et retrouve un chapitre par sa clé", () => {
    expect(PARCOURS_ET_CHAPITRES.map((p) => p.cle)).toEqual(["seconde-maths", "seconde-physique-chimie", "quatrieme-maths", "quatrieme-physique-chimie", "troisieme-maths", "troisieme-physique-chimie", "cinquieme-maths", "cinquieme-physique-chimie", "sixieme-maths", "sixieme-physique-chimie"]);
    expect(trouverChapitre("quatrieme-maths/les-puissances").etapes.map((e) => e.ile)).toEqual(["geants", "geants", "geants", "geants", "geants", "geants", "geants", "geants"]);   // six, puis geants9 le 14 décembre 2026, puis geants6 le 23 (les règles de calcul)
    expect(trouverChapitre("seconde-maths/les-fonctions").titre).toBe("Les fonctions");
    expect(trouverChapitre("seconde-physique-chimie/le-son").etapes.map((e) => e.ile)).toContain("tambour");
    expect(trouverChapitre("rien")).toBeNull();
    for (const ecran of Object.values(ENTRAINEMENTS).flat().map((e) => e.ecran)) expect(DOMAINE_DE_L_ECRAN[ecran]).toBeDefined();
  });

  it("montre d'abord les parcours de la classe de l'enfant, et rien ne change quand on ne la connaît pas", () => {
    expect(parcoursPourLaClasse("4e").map((p) => p.cle)).toEqual(["quatrieme-maths", "quatrieme-physique-chimie", "seconde-maths", "seconde-physique-chimie", "troisieme-maths", "troisieme-physique-chimie", "cinquieme-maths", "cinquieme-physique-chimie", "sixieme-maths", "sixieme-physique-chimie"]);
    // L'appli écrit « 2nde », les parcours « 2de ».
    expect(parcoursPourLaClasse("2nde").map((p) => p.cle)).toEqual(["seconde-maths", "seconde-physique-chimie", "quatrieme-maths", "quatrieme-physique-chimie", "troisieme-maths", "troisieme-physique-chimie", "cinquieme-maths", "cinquieme-physique-chimie", "sixieme-maths", "sixieme-physique-chimie"]);
    expect(parcoursPourLaClasse("3e").map((p) => p.cle)).toEqual(["troisieme-maths", "troisieme-physique-chimie", "seconde-maths", "seconde-physique-chimie", "quatrieme-maths", "quatrieme-physique-chimie", "cinquieme-maths", "cinquieme-physique-chimie", "sixieme-maths", "sixieme-physique-chimie"]);
    expect(parcoursPourLaClasse("5e").map((p) => p.cle)).toEqual(["cinquieme-maths", "cinquieme-physique-chimie", "seconde-maths", "seconde-physique-chimie", "quatrieme-maths", "quatrieme-physique-chimie", "troisieme-maths", "troisieme-physique-chimie", "sixieme-maths", "sixieme-physique-chimie"]);
    expect(parcoursPourLaClasse("6e").map((p) => p.cle)).toEqual(["sixieme-maths", "sixieme-physique-chimie", "seconde-maths", "seconde-physique-chimie", "quatrieme-maths", "quatrieme-physique-chimie", "troisieme-maths", "troisieme-physique-chimie", "cinquieme-maths", "cinquieme-physique-chimie"]);
    expect(parcoursPourLaClasse(null)).toEqual(PARCOURS_ET_CHAPITRES);
    expect(parcoursPourLaClasse("CM2")).toEqual(PARCOURS_ET_CHAPITRES);
  });

  it("lit les séries jouées dans les faits du journal, les plus récentes d'abord", () => {
    const faits = [
      { fait: "serie-olympiade", sur: "vecteurs:7/10", quand: "2026-12-14T10:00:00.000Z" },
      { fait: "etape-traversee", sur: "tresor2", quand: "2026-12-14T10:01:00.000Z" },
      { fait: "serie-olympiade", sur: "fonctions:3/10", quand: "2026-12-14T11:00:00.000Z" },
      { fait: "serie-olympiade", sur: "vecteurs:9/10", quand: "2026-12-14T12:00:00.000Z" },
      { fait: "serie-olympiade", sur: "n'importe quoi", quand: "2026-12-14T13:00:00.000Z" },
    ];
    expect(seriesJouees(faits).map((s) => s.sur ?? s.justes)).toEqual([9, 3, 7]);
    expect(seriesJouees(faits, "vecteurs")).toEqual([
      { quand: "2026-12-14T12:00:00.000Z", domaine: "vecteurs", justes: 9, total: 10 },
      { quand: "2026-12-14T10:00:00.000Z", domaine: "vecteurs", justes: 7, total: 10 },
    ]);
    expect(seriesJouees([], "vecteurs")).toEqual([]);
  });
});
