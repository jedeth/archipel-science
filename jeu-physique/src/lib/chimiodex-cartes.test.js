/*
  Vérifie les deux faces des 49 cartes et l'album (chimiodex-cartes.js).
  Les cartes viennent des vrais fichiers de données : une carte mal écrite fait échouer un test.
*/
import { describe, it, expect } from "vitest";
import { CARTES, CARTE_PAR_ID } from "./chimiodex.js";
import {
  encreSur, lignesDeTexte, morceauxDeFormule, rectoDe, versoDe, tuileDe, albumDe, FAMILLES_DE_L_ALBUM, NOMBRE_DE_CARTES, STYLES_D_ENCADRE,
  modele3DDe, commenceEn3D
} from "./chimiodex-cartes.js";

const COULEUR = /^#[0-9a-f]{6}$/i;

// Tous les textes d'une face, à plat, pour y chercher ce qui ne doit pas s'y trouver.
function textesDe(face) {
  const textes = [];
  const visiter = (valeur) => {
    if (typeof valeur === "string") { textes.push(valeur); }
    else if (Array.isArray(valeur)) { valeur.forEach(visiter); }
    else if (valeur && typeof valeur === "object") { Object.values(valeur).forEach(visiter); }
  };
  visiter(face);
  return textes;
}

describe("l'encre", () => {
  it("est noire sur un fond clair, blanche sur un fond sombre", () => {
    expect(encreSur("#e8e2d6")).toBe("#141210");   // l'hydrogène
    expect(encreSur("#2b2826")).toBe("#ffffff");   // le carbone
    expect(encreSur("#d7261e")).toBe("#ffffff");   // l'oxygène
    expect(encreSur("#f2b705")).toBe("#141210");   // le doré
  });
});

describe("les textes", () => {
  it("un texte simple fait une ligne d'un morceau", () => {
    expect(lignesDeTexte("Bonjour.")).toEqual([[{ texte: "Bonjour.", gras: false }]]);
  });
  it("découpe le gras et les retours à la ligne", () => {
    expect(lignesDeTexte("<b>Bilan.</b> Rapporte 2.<br>Fin.")).toEqual([
      [{ texte: "Bilan.", gras: true }, { texte: " Rapporte 2.", gras: false }],
      [{ texte: "Fin.", gras: false }]
    ]);
  });
  it("un texte absent ne casse rien", () => {
    expect(lignesDeTexte(undefined)).toEqual([[]]);
  });
});

describe("une formule en grandes lettres", () => {
  it("sépare les lettres et les petits chiffres", () => {
    expect(morceauxDeFormule("H₂O")).toEqual([{ texte: "H", indice: false }, { texte: "2", indice: true }, { texte: "O", indice: false }]);
    expect(morceauxDeFormule("C₆H₁₂O₆").filter((m) => m.indice).map((m) => m.texte)).toEqual(["6", "12", "6"]);
  });
  it("laisse tel quel un texte sans petit chiffre", () => {
    expect(morceauxDeFormule("Ni")).toEqual([{ texte: "Ni", indice: false }]);
    expect(morceauxDeFormule("MISSION MARS")).toEqual([{ texte: "MISSION MARS", indice: false }]);
    expect(morceauxDeFormule(undefined)).toEqual([]);
  });
});

describe("le recto", () => {
  it("une carte de lignée de base", () => {
    const recto = rectoDe(CARTE_PAR_ID["carbone-0"]);
    expect(recto).toMatchObject({ nom: "DON CARBONIO", sousTitre: "LE PARRAIN", coin: "n° 6 · C", points: null, formule: null, recette: null, citation: null });
    // La pastille abrégée « BASE » est gris clair à l'encre noire : lisible même sur la carte noire.
    expect(recto.pastilles).toEqual([{ texte: "BASE", fond: "#ece6da", encre: "#141210" }]);
    expect(recto.stats).toHaveLength(3);
    expect(recto.capacites.map((c) => c.attaque)).toEqual([false, true]);
    expect(recto.piedDroite).toBe("↻ Retourne pour réviser");
  });
  it("une carte de niveau garde les couleurs de sa pastille et dit de qui elle est la révélation", () => {
    const recto = rectoDe(CARTE_PAR_ID["oxygene-1"]);
    expect(recto.pastilles).toEqual([{ texte: "NIVEAU 1", fond: "#b3261e", encre: "#ffffff" }]);
    expect(recto.revelation).toBe("Oxygène · Base");
  });
  it("une molécule montre ses points, sa formule, sa recette et sa citation", () => {
    const recto = rectoDe(CARTE_PAR_ID["mol-h2o"]);
    expect(recto).toMatchObject({ nom: "EAU", formule: "H₂O", points: 2, coin: null, condition: "aucune, deux liaisons simples." });
    expect(recto.recette).toEqual([
      { symbole: "H", nombre: 2, fond: "#e8e2d6", encre: "#141210" },
      { symbole: "O", nombre: 1, fond: "#d7261e", encre: "#ffffff" }
    ]);
    expect(recto.citation).toContain("71 %");
  });
  it("une molécule en évolution montre ce qu'elle révèle, pas de recette", () => {
    const recto = rectoDe(CARTE_PAR_ID["mol-h2o-1"]);
    expect(recto.recette).toBeNull();
    expect(recto.revele.ligne).toBe("GÉOMÉTRIE · PREMIÈRE");
    expect(recto.pastilles).toHaveLength(2);
    expect(recto.points).toBe(2);
  });
  it("une réaction porte son équation dans le coin", () => {
    expect(rectoDe(CARTE_PAR_ID["reaction-combustion-h2"]).coin).toBe("2 H₂ + O₂ → 2 H₂O");
  });
});

describe("le verso", () => {
  it("une carte de lignée a sa fiche de révision", () => {
    const verso = versoDe(CARTE_PAR_ID["oxygene-1"]);
    expect(verso).toMatchObject({ titre: "SACADOUBLETS", element: "OXYGÈNE", sousTitre: "n° 8 · O", ligne: "MODÈLE DE LEWIS · SECONDE" });
    expect(verso.sections.map((s) => s.style)).toEqual(["blanc", "blanc", "jaune"]);
    expect(verso.sections[2].encreDuTitre).toBe("#b3261e");
    // « EN DÉTAIL » : deux lignes, chacune commence par un passage en gras.
    expect(verso.sections[1].lignes).toHaveLength(2);
    expect(verso.sections[1].lignes[0][0]).toEqual({ texte: "Coup double.", gras: true });
  });
  it("le titre du verso est le nom du recto", () => {
    for (const carte of CARTES.filter((c) => c.verso)) {
      expect(versoDe(carte).titre, carte.id).toBe(carte.nom);
    }
  });
  it("les molécules n'ont qu'une face, les trente et une autres cartes en ont deux", () => {
    const sansVerso = CARTES.filter((carte) => versoDe(carte) === null);
    expect(sansVerso).toHaveLength(18);
    expect(sansVerso.every((carte) => carte.famille.startsWith("molecule"))).toBe(true);
  });
});

describe("les 49 cartes", () => {
  it("chacune a un recto complet", () => {
    for (const carte of CARTES) {
      const recto = rectoDe(carte);
      expect(recto.nom, carte.id).toBeTruthy();
      expect(recto.couleur, carte.id).toMatch(COULEUR);
      // Le fond d'une illustration est une couleur, ou un dégradé pour trois cartes dorées.
      expect(recto.fondIllustration, carte.id).toMatch(/^(#[0-9a-f]{6}|radial-gradient\([^;{}]+\))$/i);
      expect(recto.pastilles.length, carte.id).toBeGreaterThan(0);
      for (const p of recto.pastilles) {
        expect(p.fond, carte.id).toMatch(COULEUR);
        expect(p.encre, carte.id).toMatch(COULEUR);
      }
      expect(recto.stats, carte.id).toHaveLength(3);
      expect(recto.capacites.length, carte.id).toBeGreaterThan(0);
      // En haut à droite, il y a toujours quelque chose : un texte, ou des points.
      expect(recto.coin !== null || recto.points !== null, carte.id).toBe(true);
      expect(JSON.stringify(recto), carte.id).not.toContain("undefined");
    }
  });
  it("aucune balise ni entité HTML ne reste dans un texte à afficher", () => {
    for (const carte of CARTES) {
      const faces = [rectoDe(carte), versoDe(carte)].filter(Boolean);
      for (const texte of faces.flatMap(textesDe)) {
        expect(texte, carte.id).not.toMatch(/[<>]/);
        expect(texte, carte.id).not.toMatch(/&[a-z#0-9]+;/i);
      }
    }
  });
  it("chaque encadré de verso a un style connu", () => {
    for (const carte of CARTES.filter((c) => c.verso)) {
      for (const section of carte.verso.sections) {
        expect(STYLES_D_ENCADRE, carte.id).toContain(section.style);
      }
    }
  });
});

describe("l'album", () => {
  it("range les 49 cartes en cinq familles, chacune une seule fois", () => {
    expect(FAMILLES_DE_L_ALBUM.map((f) => f.cartes.length)).toEqual([16, 9, 9, 9, 6]);
    const toutes = FAMILLES_DE_L_ALBUM.flatMap((f) => f.cartes);
    expect(new Set(toutes).size).toBe(NOMBRE_DE_CARTES);
    expect(NOMBRE_DE_CARTES).toBe(49);
  });
  it("les lignées vont par quatre, de la base à la légendaire", () => {
    expect(FAMILLES_DE_L_ALBUM[0].cartes.slice(0, 4)).toEqual(["hydrogene-0", "hydrogene-1", "hydrogene-2", "hydrogene-3"]);
  });
  it("les molécules et les réactions suivent le sentier de l'île", () => {
    expect(FAMILLES_DE_L_ALBUM[1].cartes.slice(0, 3)).toEqual(["mol-h2", "mol-h2o", "mol-nh3"]);
    expect(FAMILLES_DE_L_ALBUM[3].cartes[0]).toBe("reaction-combustion-h2");
    expect(FAMILLES_DE_L_ALBUM[3].cartes[8]).toBe("reaction-photosynthese");
    expect(FAMILLES_DE_L_ALBUM[2].cartes.slice(0, 3)).toEqual(["mol-h2o-1", "mol-h2o-2", "mol-h2o-3"]);
  });
  it("un album vide ne montre que des cartes face cachée", () => {
    const album = albumDe([]);
    expect(album).toMatchObject({ gagnees: 0, total: 49 });
    expect(album.familles.every((f) => f.tuiles.every((t) => !t.connue))).toBe(true);
  });
  it("compte les cartes gagnées, famille par famille", () => {
    const album = albumDe(["hydrogene-0", "mol-h2", "mol-h2o", "reaction-combustion-h2", "carte-inconnue"]);
    expect(album.gagnees).toBe(4);
    expect(album.familles.map((f) => f.gagnees)).toEqual([1, 2, 0, 1, 0]);
    expect(album.familles[1].tuiles[0]).toMatchObject({ id: "mol-h2", connue: true, grand: "H₂", petit: "dihydrogène", couleur: "#6a4c93" });
  });
  it("une tuile dit la sorte de carte, jamais son nom, tant qu'elle est face cachée", () => {
    expect(tuileDe(CARTE_PAR_ID["oxygene-1"])).toMatchObject({ grand: "O", petit: "Sacadoublets", indice: "oxygène · niveau 1" });
    expect(tuileDe(CARTE_PAR_ID["carbone-0"]).petit).toBe("Don Carbonio");
    expect(tuileDe(CARTE_PAR_ID["hydrogene-3"]).indice).toBe("hydrogène · légendaire");
    expect(tuileDe(CARTE_PAR_ID["mol-co2-2"])).toMatchObject({ grand: "CO₂", indice: "évolution · niveau 2" });
    expect(tuileDe(CARTE_PAR_ID["reaction-sabatier"])).toMatchObject({ grand: "MISSION MARS", petit: "réaction", long: true, indice: "réaction" });
    expect(tuileDe(CARTE_PAR_ID["catalyseur-ni"])).toMatchObject({ grand: "Ni", petit: "nickel", indice: "catalyseur" });
    expect(tuileDe(CARTE_PAR_ID["energie-lumiere"])).toMatchObject({ petit: "énergie", indice: "énergie" });
    // Mot par mot : « niveau » contient « eau », mais ce n'est pas le nom de la carte.
    for (const carte of CARTES) {
      const mots = tuileDe(carte).indice.toLowerCase().split(/[\s·]+/);
      expect(mots, carte.id).not.toContain(carte.nom.toLowerCase());
    }
  });
});

describe("le modèle en volume (étape 4)", () => {
  const AVEC_MODELE = CARTES.filter((carte) => modele3DDe(carte) !== null);

  it("les dix-huit cartes de molécule ont un modèle, les trente et une autres n'en ont pas", () => {
    expect(AVEC_MODELE).toHaveLength(18);
    expect(AVEC_MODELE.every((carte) => carte.famille === "molecule" || carte.famille === "molecule-evolution")).toBe(true);
    expect(modele3DDe(CARTE_PAR_ID["hydrogene-0"])).toBeNull();
    expect(modele3DDe(CARTE_PAR_ID["reaction-combustion-h2"])).toBeNull();
    expect(modele3DDe(CARTE_PAR_ID["energie-chaleur"])).toBeNull();
  });

  it("le modèle compte les atomes de la formule de la carte", () => {
    for (const carte of AVEC_MODELE) {
      const comptes = {};
      for (const atome of modele3DDe(carte).atomes) { comptes[atome.symbole] = (comptes[atome.symbole] ?? 0) + 1; }
      expect(comptes, carte.id).toEqual(carte.chimie.atomes);
    }
  });

  it("une carte de lignée prend la forme de la molécule dont elle est l'évolution", () => {
    expect(modele3DDe(CARTE_PAR_ID["mol-h2o-2"])).toEqual(modele3DDe(CARTE_PAR_ID["mol-h2o"]));
    expect(modele3DDe(CARTE_PAR_ID["mol-ch4-1"])).toEqual(modele3DDe(CARTE_PAR_ID["mol-ch4"]));
    expect(modele3DDe(CARTE_PAR_ID["mol-co2-3"])).toEqual(modele3DDe(CARTE_PAR_ID["mol-co2"]));
  });

  it("le modèle d'une carte n'est préparé qu'une fois", () => {
    expect(modele3DDe(CARTE_PAR_ID["mol-nh3"])).toBe(modele3DDe(CARTE_PAR_ID["mol-nh3"]));
  });

  it("une carte Molécule s'ouvre sur la 3D, une carte de lignée sur son dessin", () => {
    expect(CARTES.filter(commenceEn3D).map((carte) => carte.id).sort()).toEqual(
      CARTES.filter((carte) => carte.famille === "molecule").map((carte) => carte.id).sort()
    );
    expect(commenceEn3D(CARTE_PAR_ID["mol-ch4-1"])).toBe(false);
    expect(commenceEn3D(CARTE_PAR_ID["oxygene-0"])).toBe(false);
  });
});
