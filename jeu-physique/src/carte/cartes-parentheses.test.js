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

  it("six règles s'écrivent mot pour mot comme dans l'ébauche validée", () => {
    const ecrite = (etape) => carteDeLEtape(etape).regle.map((ligne) => ligne.map((m) => m.texte).join(""));
    expect(ecrite("p1")).toEqual(["k(a + b) = ka + kb"]);
    expect(ecrite("p2")).toEqual(["−(a + b) = −a − b", "−(a − b) = −a + b"]);
    expect(ecrite("p5")).toEqual(["(a + b)² = a² + 2ab + b²"]);
    expect(ecrite("p7")).toEqual(["a² − b² = (a + b)(a − b)"]);
    expect(ecrite("p10")).toEqual(["A × B = 0", "quand A = 0 ou B = 0"]);
    expect(ecrite("p11")).toEqual(["x² + 2px = (x + p)² − p²"]);
  });

  // Calcule une écriture comme « (a + b)² » pour des valeurs données des lettres. Deux
  // facteurs collés se multiplient (« 2px » vaut 2 × p × x), « ² » élève au carré.
  function calculer(ecriture, valeurs) {
    const js = ecriture.replaceAll("−", "-").replaceAll("×", "*").replaceAll("²", "**2").replaceAll(" ", "")
      // un signe de multiplication entre deux facteurs collés : « ka », « 2p », « )( », « k( », « )a »
      .replace(/(?<=[a-zA-Z0-9)])(?=[a-zA-Z(])/g, "*").replace(/(?<=[a-zA-Z)])(?=[0-9])/g, "*").replace(/\*\*\*2/g, "**2");
    const lettres = Object.keys(valeurs);
    return new Function(...lettres, "return " + js)(...lettres.map((l) => valeurs[l]));
  }

  it("le calcul des écritures de ce fichier d'essais sait lire une formule", () => {
    expect(calculer("2px", { p: 3, x: 5 })).toBe(30);
    expect(calculer("(a + b)²", { a: 2, b: 3 })).toBe(25);
    expect(calculer("−(a − b)", { a: 2, b: 7 })).toBe(5);
    expect(calculer("(a + b)(a − b)", { a: 7, b: 2 })).toBe(45);
    expect(calculer("x² + 2px", { p: 3, x: 5 })).toBe(55);
  });

  it("chaque règle écrite en formule est une égalité VRAIE, pour des nombres pris au hasard", () => {
    // p10 n'est pas une égalité toujours vraie, c'est une condition : elle a son essai plus bas.
    const valeurs = [
      { a: 7, b: 3, c: 11, d: 5, k: 4, x: 6, p: 2, A: 9, B: 4, C: 3, P: 8, Q: 5 },
      { a: -2.5, b: 13, c: 0.5, d: -7, k: -3, x: -1.5, p: 10, A: -6, B: 2.5, C: -4, P: 1.5, Q: -9 },
    ];
    let egalites = 0;
    for (const carte of CARTES_DES_PARENTHESES) {
      if (carte.etape === "p10" || carte.regle.length === 0) continue;
      // Une ligne qui commence par « = » continue la précédente.
      const lignes = [];
      for (const ligne of carte.regle.map((l) => l.map((m) => m.texte).join(""))) {
        if (ligne.startsWith("=")) lignes[lignes.length - 1] += " " + ligne;
        else lignes.push(ligne);
      }
      for (const ligne of lignes) {
        const membres = ligne.split("=");
        expect(membres.length, carte.etape + " : " + ligne).toBe(2);
        for (const v of valeurs) expect(calculer(membres[0], v), carte.etape + " : " + ligne).toBeCloseTo(calculer(membres[1], v), 9);
        egalites += 1;
      }
    }
    // p1, p2 (deux), p3, p4, p5, p6, p7, p9 (deux), p11.
    expect(egalites).toBe(11);
  });

  it("carte 10 : un produit est nul exactement quand l'un des facteurs est nul", () => {
    const ecrite = carteDeLEtape("p10").regle.map((ligne) => ligne.map((m) => m.texte).join(""));
    expect(ecrite).toEqual(["A × B = 0", "quand A = 0 ou B = 0"]);
    for (const [A, B] of [[0, 5], [5, 0], [0, 0], [3, -2]]) expect(A * B === 0).toBe(A === 0 || B === 0);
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

  it("tout tient dans le cadre : les parcelles, et le milieu de chaque texte avec sa demi-hauteur", () => {
    for (const carte of CARTES_DES_PARENTHESES) {
      const dessin = figureDe(carte.etape);
      // Deux figures sont descendues d'un bloc : on en tient compte.
      const descente = Number(dessin.match(/<g transform="translate\(0 (\d+)\)">/)?.[1] ?? 0);
      const parcelles = [...dessin.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)];
      expect(parcelles.length, carte.etape).toBeGreaterThan(0);
      for (const [, x, y, l, h] of parcelles) {
        expect(Number(x), carte.etape).toBeGreaterThanOrEqual(0);
        expect(Number(y) + descente, carte.etape).toBeGreaterThanOrEqual(0);
        expect(Number(x) + Number(l), carte.etape).toBeLessThanOrEqual(LARGEUR_DE_LA_FIGURE);
        expect(Number(y) + Number(h) + descente, carte.etape).toBeLessThanOrEqual(HAUTEUR_DE_LA_FIGURE);
      }
      const textes = [...dessin.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)" font-size="([\d.]+)"/g)];
      expect(textes.length, carte.etape).toBeGreaterThan(0);
      for (const [, x, y, taille] of textes) {
        expect(Number(x), carte.etape).toBeGreaterThanOrEqual(0);
        expect(Number(x), carte.etape).toBeLessThanOrEqual(LARGEUR_DE_LA_FIGURE);
        expect(Number(y) + descente - Number(taille) / 2, carte.etape).toBeGreaterThanOrEqual(0);
        expect(Number(y) + descente + Number(taille) / 2, carte.etape).toBeLessThanOrEqual(HAUTEUR_DE_LA_FIGURE);
      }
    }
  });

  // Les rectangles d'un dessin : [x, y, largeur, hauteur, fond], dans l'ordre du dessin.
  const rectangles = (dessin) => [...dessin.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="([^"]+)"/g)]
    .map(([, x, y, l, h, fond]) => ({ x: Number(x), y: Number(y), l: Number(l), h: Number(h), fond }));

  it("carte 6 : on retire deux bandes ENTIÈRES a × b, qui se chevauchent sur le coin b²", () => {
    const dessin = figureDe("p6");
    const bandes = rectangles(dessin).filter((r) => r.fond.startsWith("url(#hachures-p6"));
    expect(bandes.length).toBe(2);
    // Deux sens de hachures : le coin, hachuré deux fois, se voit croisé.
    expect(new Set(bandes.map((r) => r.fond)).size).toBe(2);
    const debout = bandes.find((r) => r.h > r.l);
    const couchee = bandes.find((r) => r.l > r.h);
    const a = debout.h;
    const b = debout.l;
    expect([couchee.l, couchee.h]).toEqual([a, b]);
    // Le chevauchement : un carré de côté b.
    const large = Math.min(debout.x + debout.l, couchee.x + couchee.l) - Math.max(debout.x, couchee.x);
    const haut = Math.min(debout.y + debout.h, couchee.y + couchee.h) - Math.max(debout.y, couchee.y);
    expect([large, haut]).toEqual([b, b]);
    // Ce qui reste : un carré de côté a − b, et le compte tombe juste.
    const reste = rectangles(dessin).find((r) => r.l === a - b && r.h === a - b);
    expect(reste).toBeDefined();
    expect(a * a - 2 * a * b + b * b).toBe(reste.l * reste.h);
    // Le nom « ab » est posé au milieu de chaque bande entière, « b² » au milieu du coin.
    const nom = (x, y, lettres) => new RegExp(`<text x="${x}" y="${y}"[^>]*>(<tspan[^>]*>)?${lettres}`);
    expect(dessin).toMatch(nom(debout.x + b / 2, debout.y + a / 2, "ab"));
    expect(dessin).toMatch(nom(couchee.x + a / 2, couchee.y + b / 2, "ab"));
    expect(dessin).toMatch(nom(debout.x + b / 2, couchee.y + b / 2, "b"));
  });

  it("carte 2 : a et b gardent la même longueur d'une bande à l'autre", () => {
    const pleins = rectangles(figureDe("p2")).filter((r) => r.fond.startsWith("#"));
    const enHaut = pleins.filter((r) => r.y === 72);      // ce qui reste, puis − a, puis − b
    const enBas = pleins.filter((r) => r.y === 250);      // c − a, puis + b, puis ce qu'on retire vraiment
    expect(enHaut.length).toBe(3);
    expect(enBas.length).toBe(3);
    const c = enHaut[0].l + enHaut[1].l + enHaut[2].l;
    const a = enHaut[1].l;
    const b = enHaut[2].l;
    expect(a).toBeGreaterThan(b);
    expect(enHaut[0].l).toBe(c - a - b);
    expect(enBas.map((r) => r.l)).toEqual([c - a, b, a - b]);
    // Les morceaux se suivent sans trou.
    for (const bande of [enHaut, enBas]) {
      expect(bande[1].x).toBe(bande[0].x + bande[0].l);
      expect(bande[2].x).toBe(bande[1].x + bande[1].l);
    }
  });

  it("les hachures ont un motif au nom de la carte, défini une seule fois", () => {
    // p6 et p8 hachurent dans les deux sens : un second motif, « -bis ».
    for (const [etape, motifs] of [["p2", ["hachures-p2"]], ["p6", ["hachures-p6", "hachures-p6-bis"]], ["p8", ["hachures-p8", "hachures-p8-bis"]]]) {
      const dessin = figureDe(etape);
      expect([...dessin.matchAll(/<pattern id="([^"]+)"/g)].map((m) => m[1]), etape).toEqual(motifs);
      for (const motif of motifs) expect(dessin, etape).toContain(`fill="url(#${motif})"`);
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
