// Les trois fichiers fabriqués sont-ils à jour ? On refait le travail de la fabrique en
// mémoire, et on compare avec ce qui est enregistré. Si ce test échoue : relancer
//     node outils/ocean/fabriquer.mjs
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fabriquer, aLaFrancaise, CHAMPS_DE_TEXTE, UNITES } from "../../outils/ocean/fabriquer.mjs";

describe("la fabrique de l'océan", () => {
  const fabriques = fabriquer();
  for (const nom of ["catalogue.js", "cartes.js", "figures.js", "cartes-de-notion.js", "dessins-de-notion.js", "jeux-de-notion.js", "mailles-de-notion.js"]) {
    it("a écrit " + nom + " tel qu'elle l'écrirait aujourd'hui", () => {
      const enregistre = readFileSync(new URL("./" + nom, import.meta.url), "utf8");
      // On compare l'égalité, sans demander à vitest d'afficher 240 000 caractères d'écart.
      expect(enregistre === fabriques[nom], nom + " n'est plus à jour").toBe(true);
    });
  }

  // Le dessin de la carte « Le tableau des signes » (boite8). Le 16 décembre 2026, le
  // testeur-élève y a vu une faute : la ligne « produit » n'avait pas son zéro sous 2, et les
  // signes étaient posés sous les nombres. On relit donc le dessin fabriqué, texte par texte.
  it("boite8 : dans le tableau des signes, les zéros sont sous −3 et sous 2, les signes entre les nombres", async () => {
    const { FIGURES } = await import("./figures.js");
    const textes = [...FIGURES.boite8.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>([^<]*)<\/text>/g)].map(([, x, y, mot]) => ({ x: Number(x), y: Number(y), mot }));
    // Une ligne du tableau : ce qui est écrit à cette hauteur, de gauche à droite, sans l'étiquette.
    const ligne = (y) => textes.filter((t) => t.y === y && t.x > 100).sort((a, b) => a.x - b.x);
    const nombres = ligne(66);
    expect(nombres.map((t) => t.mot)).toEqual(["−∞", "−3", "2", "+∞"]);
    const [, moinsTrois, deux] = nombres.map((t) => t.x);
    // La ligne « produit » : + 0 − 0 +, les deux zéros exactement sous −3 et sous 2.
    const produit = ligne(162);
    expect(produit.map((t) => t.mot)).toEqual(["+", "0", "−", "0", "+"]);
    expect(produit.filter((t) => t.mot === "0").map((t) => t.x)).toEqual([moinsTrois, deux]);
    // Chaque facteur : un seul zéro, sous sa valeur ; et aucun signe sous un nombre.
    expect(ligne(98).filter((t) => t.mot === "0").map((t) => t.x)).toEqual([moinsTrois]);
    expect(ligne(130).filter((t) => t.mot === "0").map((t) => t.x)).toEqual([deux]);
    for (const y of [98, 130, 162]) {
      for (const t of ligne(y)) expect(nombres.some((n) => n.x === t.x), `« ${t.mot} » en x = ${t.x}`).toBe(t.mot === "0");
    }
    // La règle des signes, colonne par colonne : le produit a le signe du produit des facteurs.
    const signe = (y, x) => ligne(y).find((t) => t.x === x)?.mot;
    for (const t of produit.filter((p) => p.mot !== "0")) {
      const attendu = signe(98, t.x) === signe(130, t.x) ? "+" : "−";
      expect(t.mot, `colonne x = ${t.x}`).toBe(attendu);
    }
  });

  // LE CRAN 3 (tranche M4a, 16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 5) : le dessin d'une carte au
  // moule de la brique n'a ni fond de papier, ni dégradé, ni ombre, ni reflet ; et ne porte pas de
  // phrase : des nombres et des signes, rien d'autre.
  it("les dessins des briques sont au cran 3 : ni dégradé, ni ombre, ni phrase", async () => {
    const { FIGURES } = await import("./figures.js");
    const { CARTES } = await import("./cartes.js");
    const briques = CARTES.filter((carte) => carte.moule === "brique");
    expect(briques.length).toBe(98);   // et les cinq du Courant qui tourne (22 décembre 2026, lycee-16.js)   // et les trois de P5 (chaud9, circuit11, charges1)   // et les sept de l'algèbre et des probabilités (P3)   // et les sept de la chimie, mesurer et transformer (P4b)   // et les cinq de la chimie (P4a)   // et les six de la trigonométrie (P2)   // les lots 1 et 3 (M4a), 2 (M4b), 5 (M4c), 4 (M4d), 6 à 9 (M4e) : toute la seconde ; puis la dérivation de première (P1)
    for (const carte of briques) {
      const dessin = FIGURES[carte.etape];
      expect(dessin, carte.etape).not.toMatch(/url\(#/);             // ni dégradé ni fond de papier (P.fond, P.lum, P.pave)
      expect(dessin, carte.etape).not.toMatch(/opacity="\.16"/);     // ni ombre portée (P.ombre)
      expect(dessin, carte.etape).not.toMatch(/fill="#/);            // aucune couleur écrite à la main : les classes seulement
      // Les mots d'un dessin : jamais plus de trois mots dans un texte (une phrase en a davantage).
      for (const [, texte] of dessin.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) {
        expect(texte.split(/\s+/).filter((mot) => /[a-zé]{3,}/i.test(mot)).length, `${carte.etape} : « ${texte} »`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("une brique garde exactement les clés d'une carte, plus celles du moule", async () => {
    const { CARTES } = await import("./cartes.js");
    const DE_LA_CARTE = ["etape", "ile", "numero", "niveau", "titre", "competence", "forme", "regle", "phrase", "ref", "pastille", "pont"];
    const DU_MOULE = ["moule", "resume", "adresse", "formule", "image", "volume"];
    for (const carte of CARTES) {
      for (const cle of Object.keys(carte)) expect([...DE_LA_CARTE, ...DU_MOULE], `${carte.etape} : ${cle}`).toContain(cle);
      if (carte.moule === "brique") for (const cle of ["resume", "adresse"]) expect(Object.keys(carte), `${carte.etape} : ${cle}`).toContain(cle);
      else for (const cle of DU_MOULE) expect(Object.keys(carte), `${carte.etape} : ${cle}`).not.toContain(cle);
    }
  });

  // LA TYPOGRAPHIE À LA FRANÇAISE (18 décembre 2026, PROCHAINE-TRANCHE.md § C) : une espace fine
  // insécable (U+202F) avant ; : ? ! », et après «. Jamais une espace ordinaire : le navigateur
  // pourrait commencer une ligne par le signe.
  it("aLaFrancaise pose l'espace fine insécable, et seulement là", () => {
    expect(aLaFrancaise("du benzène ; les dessins")).toBe("du benzène ; les dessins");
    expect(aLaFrancaise("« Je suis le chlore. »")).toBe("« Je suis le chlore. »");
    expect(aLaFrancaise("Qui tire le plus fort ?")).toBe("Qui tire le plus fort ?");
    expect(aLaFrancaise("Quoi ?! Non : oui !")).toBe("Quoi ?! Non : oui !");
    // Rien à changer : pas d'espace avant le signe, ou déjà la fine.
    expect(aLaFrancaise("1:2, f'(x)=0, n!")).toBe("1:2, f'(x)=0, n!");
    expect(aLaFrancaise("déjà ; fait")).toBe("déjà ; fait");
  });

  it("aucune carte n'a d'espace ordinaire avant ; : ? ! » ni après « (la carte témoin : le verso de carbone4)", async () => {
    const { CARTES } = await import("./cartes.js");
    const carbone4 = CARTES.find((carte) => carte.etape === "carbone4");
    expect(carbone4.pastille).toContain("benzène ; les dessins");
    for (const carte of CARTES) {
      for (const champ of CHAMPS_DE_TEXTE) {
        if (typeof carte[champ] !== "string") continue;
        expect(carte[champ], `${carte.etape}, ${champ}`).not.toMatch(/[  ][;:?!»]|«[  ]/u);
      }
    }
    // La formule, du LaTeX, n'est pas touchée : « M=(\cos x\,;\,\sin x) » garde son point-virgule.
    expect(CARTES.find((carte) => carte.etape === "roue3").formule).toContain("\\,;\\,");
  });

  // UN NOMBRE ET SON UNITÉ (18 décembre 2026, PROCHAINE-TRANCHE.md de 15 h 30, § 0.5) : une espace insécable entre
  // les deux, et une espace fine insécable entre les groupes de trois chiffres. Une unité est un mot entier.
  it("aLaFrancaise lie un nombre à son unité, et les chiffres d'un grand nombre", () => {
    expect(aLaFrancaise("environ 24 L à 20 °C")).toBe("environ 24 L à 20 °C");
    expect(aLaFrancaise("120 MJ/kg, 10 g/L, 20 %")).toBe("120 MJ/kg, 10 g/L, 20 %");
    expect(aLaFrancaise("par 1 000, et 6 000 000")).toBe("par 1 000, et 6 000 000");
    // Pas une unité : un mot qui commence comme elle, ou rien du tout.
    expect(aLaFrancaise("2 minutes, 3 tomates, 4 et 5")).toBe("2 minutes, 3 tomates, 4 et 5");
  });

  it("aucune carte ne sépare un nombre de son unité par une espace ordinaire (la carte témoin : douzaine10)", async () => {
    const { CARTES } = await import("./cartes.js");
    expect(CARTES.find((carte) => carte.etape === "douzaine10").resume).toContain("24 L à 20 °C");
    const separe = new RegExp("\\d (?:" + UNITES.join("|") + ")(?![\\p{L}\\p{N}])", "u");
    for (const carte of CARTES) {
      for (const champ of CHAMPS_DE_TEXTE) {
        if (typeof carte[champ] === "string") expect(carte[champ], `${carte.etape}, ${champ}`).not.toMatch(separe);
      }
    }
  });
});
