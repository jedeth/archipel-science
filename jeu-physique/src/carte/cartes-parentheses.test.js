// Les essais de cartes-parentheses.js : les onze cartes à collectionner de l'île « Les parenthèses ».
import { describe, it, expect } from "vitest";
import { EPISODE } from "./episodes.js";
import { ETAPES_DES_PARENTHESES } from "./parentheses.js";
import {
  CARTES_DES_PARENTHESES,
  NOMBRE_DE_CARTES,
  LARGEUR_DE_LA_FIGURE,
  HAUTEUR_DE_LA_FIGURE,
  morceauxDeMaths,
  morceauxDePhrase,
  figureDe,
  carteDeLEtape,
  cartesGagnees,
} from "./cartes-parentheses.js";

describe("écrire des maths sans fabriquer de balise", () => {
  it("met les lettres en italique et laisse le reste droit", () => {
    expect(morceauxDeMaths("k(a + b) = ka + kb")).toEqual([
      { texte: "k", italique: true },
      { texte: "(", italique: false },
      { texte: "a", italique: true },
      { texte: " + ", italique: false },
      { texte: "b", italique: true },
      { texte: ") = ", italique: false },
      { texte: "ka", italique: true },
      { texte: " + ", italique: false },
      { texte: "kb", italique: true },
    ]);
  });

  it("laisse droits les chiffres, les exposants et les signes", () => {
    expect(morceauxDeMaths("x² + 2px")).toEqual([
      { texte: "x", italique: true },
      { texte: "² + 2", italique: false },
      { texte: "px", italique: true },
    ]);
  });

  it("laisse droits les mots entre accolades, et ne rend pas les accolades", () => {
    expect(morceauxDeMaths("{quand} A = 0 {ou} B = 0")).toEqual([
      { texte: "quand ", italique: false },
      { texte: "A", italique: true },
      { texte: " = 0 ou ", italique: false },
      { texte: "B", italique: true },
      { texte: " = 0", italique: false },
    ]);
  });

  it("rend une liste vide pour une formule vide", () => {
    expect(morceauxDeMaths("")).toEqual([]);
  });

  it("découpe une phrase en texte courant et en formules", () => {
    expect(morceauxDePhrase("Son aire est $ka$ plus $kb$.")).toEqual([
      { texte: "Son aire est ", formule: null },
      { texte: "ka", formule: [{ texte: "ka", italique: true }] },
      { texte: " plus ", formule: null },
      { texte: "kb", formule: [{ texte: "kb", italique: true }] },
      { texte: ".", formule: null },
    ]);
    expect(morceauxDePhrase("Rien à calculer ici.")).toEqual([{ texte: "Rien à calculer ici.", formule: null }]);
  });
});

describe("les onze cartes de l'île", () => {
  it("il y en a une par étape, dans l'ordre du sentier", () => {
    expect(CARTES_DES_PARENTHESES.map((carte) => carte.etape)).toEqual(ETAPES_DES_PARENTHESES.map((etape) => etape.id));
    expect(CARTES_DES_PARENTHESES.map((carte) => carte.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(NOMBRE_DE_CARTES).toBe(11);
  });

  it("chacune porte le titre de son étape sur la carte du jeu", () => {
    for (const carte of CARTES_DES_PARENTHESES) expect(carte.titre, carte.etape).toBe(EPISODE[carte.etape].titre);
    expect(carteDeLEtape("p5").titre).toBe("Le carré qui grandit");
  });

  it("chacune a un geste, une famille et un pied", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      expect(carte.geste, carte.etape).toMatch(/^(la|le|l'|reconnaître|factoriser) ?\S/);
      expect(["Développer", "Factoriser", "Identité", "Reconnaître", "Résoudre", "Transformer"], carte.etape).toContain(carte.famille);
      expect(carte.pied, carte.etape).toBe("Les parenthèses · " + carte.famille.toLowerCase());
    }
    // Onze gestes différents : aucune carte n'en double une autre.
    expect(new Set(CARTES_DES_PARENTHESES.map((carte) => carte.geste)).size).toBe(11);
  });

  it("chacune a une règle : une ou deux lignes de formule, ou bien des mots", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      if (carte.mots === null) {
        expect(carte.regle.length, carte.etape).toBeGreaterThanOrEqual(1);
        expect(carte.regle.length, carte.etape).toBeLessThanOrEqual(2);
        for (const ligne of carte.regle) expect(ligne.some((m) => m.italique), carte.etape).toBe(true);
      } else {
        expect(carte.regle, carte.etape).toEqual([]);
        expect(carte.mots.length, carte.etape).toBeGreaterThan(10);
      }
    }
    // Seule la carte 8 se dit en mots.
    expect(CARTES_DES_PARENTHESES.filter((carte) => carte.mots !== null).map((carte) => carte.etape)).toEqual(["p8"]);
  });

  it("les règles s'écrivent comme dans l'ébauche validée", () => {
    const ecrite = (etape) => carteDeLEtape(etape).regle.map((ligne) => ligne.map((m) => m.texte).join(""));
    expect(ecrite("p1")).toEqual(["k(a + b) = ka + kb"]);
    expect(ecrite("p2")).toEqual(["−(a + b) = −a − b", "−(a − b) = −a + b"]);
    expect(ecrite("p5")).toEqual(["(a + b)² = a² + 2ab + b²"]);
    expect(ecrite("p7")).toEqual(["a² − b² = (a + b)(a − b)"]);
    expect(ecrite("p10")).toEqual(["A × B = 0", "quand A = 0 ou B = 0"]);
    expect(ecrite("p11")).toEqual(["x² + 2px = (x + p)² − p²"]);
  });

  it("aucun texte ne garde un code d'écriture (accolade, dollar) ni une balise", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      const textes = [carte.titre, carte.geste, carte.famille, carte.pied, carte.mots ?? "",
        ...carte.regle.flat().map((m) => m.texte), ...carte.dit.map((m) => m.texte),
        ...carte.dit.flatMap((m) => m.formule ?? []).map((m) => m.texte)];
      for (const texte of textes) expect(texte, carte.etape).not.toMatch(/[{}$<>]/);
    }
  });

  it("la phrase de chaque carte se lit d'un trait et finit par un point", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      const phrase = carte.dit.map((m) => m.texte).join("");
      expect(phrase.length, carte.etape).toBeGreaterThan(40);
      expect(phrase.endsWith("."), carte.etape).toBe(true);
    }
    expect(carteDeLEtape("p1").dit.map((m) => m.texte).join(""))
      .toBe("Le champ entier mesure k sur a + b. Son aire est aussi la somme des deux parcelles : ka et kb.");
  });

  it("carteDeLEtape : null pour tout ce qui n'est pas une étape de l'île", () => {
    for (const autre of ["ep1", "x6", "p12", "", null, undefined, "constructor"]) expect(carteDeLEtape(autre), String(autre)).toBe(null);
  });
});

describe("les figures d'aire", () => {
  it("chaque carte a la sienne, et rien d'autre n'en a", () => {
    for (const carte of CARTES_DES_PARENTHESES) expect(figureDe(carte.etape).length, carte.etape).toBeGreaterThan(300);
    for (const autre of ["ep1", "p12", "", "constructor", "toString"]) expect(figureDe(autre), autre).toBe("");
  });

  it("le cadre des figures est plus large que haut", () => {
    expect(LARGEUR_DE_LA_FIGURE).toBe(640);
    expect(HAUTEUR_DE_LA_FIGURE).toBe(390);
  });

  it("un dessin ne contient que du dessin : ni programme, ni lien, ni image venue d'ailleurs", () => {
    const permises = new Set(["rect", "text", "tspan", "path", "g", "defs", "pattern"]);
    for (const carte of CARTES_DES_PARENTHESES) {
      const dessin = figureDe(carte.etape);
      for (const [, balise] of dessin.matchAll(/<([a-zA-Z]+)/g)) expect(permises.has(balise), carte.etape + " : " + balise).toBe(true);
      expect(dessin, carte.etape).not.toMatch(/\son[a-z]+\s*=/i);
      expect(dessin, carte.etape).not.toMatch(/href|https?:|javascript:|\sstyle=/i);
      expect(dessin, carte.etape).not.toMatch(/undefined|NaN|null/);
    }
  });

  it("chaque balise ouverte est refermée", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      const dessin = figureDe(carte.etape);
      for (const balise of ["g", "text", "tspan", "defs", "pattern"]) {
        const ouvertes = [...dessin.matchAll(new RegExp("<" + balise + "[ >]", "g"))].length;
        const fermees = [...dessin.matchAll(new RegExp("</" + balise + ">", "g"))].length;
        expect(ouvertes, carte.etape + " : " + balise).toBe(fermees);
      }
    }
  });

  it("tout tient dans le cadre", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      for (const [, x, y, l, h] of figureDe(carte.etape).matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
        expect(Number(x) + Number(l), carte.etape).toBeLessThanOrEqual(LARGEUR_DE_LA_FIGURE);
        // Deux figures sont descendues d'un bloc (52 au plus) : on garde cette marge.
        expect(Number(y) + Number(h), carte.etape).toBeLessThanOrEqual(HAUTEUR_DE_LA_FIGURE - 52);
      }
    }
  });

  it("les hachures ont un motif au nom de la carte, défini une seule fois", () => {
    for (const etape of ["p2", "p6", "p8"]) {
      const dessin = figureDe(etape);
      expect([...dessin.matchAll(/<pattern id="([^"]+)"/g)].map((m) => m[1]), etape).toEqual(["hachures-" + etape]);
      expect(dessin, etape).toContain(`fill="url(#hachures-${etape})"`);
    }
    // Deux cartes posées sur la même page ne se marchent pas dessus.
    const noms = CARTES_DES_PARENTHESES.flatMap((carte) => [...figureDe(carte.etape).matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    expect(new Set(noms).size).toBe(noms.length);
    // Une figure sans hachures ne définit pas de motif.
    expect(figureDe("p1")).not.toContain("<defs>");
  });

  it("les lettres des figures sont en italique, les mots restent droits", () => {
    expect(figureDe("p1")).toContain('<tspan font-style="italic">ka</tspan>');
    expect(figureDe("p2")).toContain(">hachuré : ce qu'on retire</text>");
    expect(figureDe("p10")).toContain(">champ aplati</text>");
  });
});

describe("les cartes gagnées : c'est l'hôte qui le dit", () => {
  const creature = { stade: 1, nom: null };

  it("une carte est gagnée quand la compétence de son étape est validée chez l'hôte", () => {
    expect(cartesGagnees({ validees: ["SIGNE", "DIST", "IR_CARRE_PLUS", "UN_GESTE_INCONNU"], comptes: {}, creature })).toEqual(["p1", "p2", "p5"]);
  });

  it("sans lecture (pas d'hôte, pas de réseau, personne de connecté) : aucune", () => {
    expect(cartesGagnees(null)).toEqual([]);
    expect(cartesGagnees({ validees: [], comptes: {}, creature })).toEqual([]);
  });

  it("des réponses justes ne suffisent pas : il faut la validation", () => {
    expect(cartesGagnees({ validees: [], comptes: { DIST: { justes: 9, sur: 10 } }, creature })).toEqual([]);
  });

  it("les onze compétences validées donnent les onze cartes", () => {
    const tout = { validees: ETAPES_DES_PARENTHESES.map((etape) => etape.geste), comptes: {}, creature };
    expect(cartesGagnees(tout)).toHaveLength(NOMBRE_DE_CARTES);
  });
});
