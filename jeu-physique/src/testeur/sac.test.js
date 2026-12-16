// Le sac du testeur (sac.js) et son outil (outils/testeur/sac.mjs). Ce qu'on vérifie :
//   1. le sac contient toutes les notions des cycles du profil, et seulement elles ;
//   2. il ne dit RIEN de plus que le nom, la discipline, le domaine et le cycle : ni clé, ni
//      liens, ni sorte, ni étapes (le testeur ne doit pas recevoir le plan des îles) ;
//   3. il se fabrique toujours pareil (même ordre), et refuse un profil inconnu ;
//   4. l'outil prépare le bon fichier, sans rien écrire lui-même.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { PROFILS, fabriquerSac, texteDuSac } from "./sac.js";
import { executer } from "../../outils/testeur/sac.mjs";
import { LISTE } from "../notions/notions.js";
import { DISCIPLINES, DOMAINES, CYCLES } from "../notions/vocabulaire.js";
import { ETAPES } from "../notions/etapes.js";

const sac3e = fabriquerSac("fin-de-3e");
const sac2de = fabriquerSac("fin-de-2de");

describe("le sac de fin de 3e", () => {
  it("contient toutes les notions des cycles 2, 3 et 4, et seulement elles", () => {
    const attendues = LISTE.filter((n) => ["C2", "C3", "C4"].includes(n.cycle));
    expect(sac3e.nombre).toBe(attendues.length);
    expect(sac3e.notions).toHaveLength(attendues.length);
    expect(new Set(sac3e.notions.map((n) => n.cycle))).toEqual(new Set(["C2", "C3", "C4"]));
    // Les noms des notions sont tous différents : on peut donc comparer par le nom.
    expect(new Set(sac3e.notions.map((n) => n.nom))).toEqual(new Set(attendues.map((n) => n.nom)));
    // Un ordre de grandeur, pour qu'un sac vide ou réduit à presque rien se voie tout de suite
    // (276 notions le 13/12/2026).
    expect(sac3e.nombre).toBeGreaterThan(200);
  });

  it("garde les talons : un élève les a apprises en classe, que le jeu en parle ou non", () => {
    // Depuis le 14/12/2026, le collège n'a plus de talon : le dernier, corps-pur-melange, a reçu son
    // étape (tri14). La règle vaut pour un talon à venir ; l'ancien talon, lui, est toujours dans le sac.
    const talons = LISTE.filter((n) => n.talon && ["C2", "C3", "C4"].includes(n.cycle));
    for (const t of talons) expect(sac3e.notions.map((n) => n.nom)).toContain(t.nom);
    const ancien = LISTE.find((n) => n.cle === "corps-pur-melange");
    expect(ancien.talon).not.toBe(true);
    expect(sac3e.notions.map((n) => n.nom)).toContain(ancien.nom);
  });

  it("n'a rien du lycée", () => {
    for (const n of sac3e.notions) expect(["2de", "1re", "Tle", "TleX", "U1", "U2", "U3"]).not.toContain(n.cycle);
  });
});

describe("ce que le sac ne dit pas", () => {
  it("chaque notion n'a que son nom, sa discipline, son domaine et son cycle", () => {
    for (const n of [...sac3e.notions, ...sac2de.notions]) {
      expect(Object.keys(n).sort()).toEqual(["cycle", "discipline", "domaine", "nom"]);
    }
  });

  it("discipline et domaine sont en toutes lettres, tirés du vocabulaire de la carte", () => {
    const disciplines = new Set(Object.values(DISCIPLINES));
    const domaines = new Set(Object.values(DOMAINES).flatMap((d) => Object.values(d)));
    for (const n of sac3e.notions) {
      expect(disciplines.has(n.discipline), n.nom).toBe(true);
      expect(domaines.has(n.domaine), n.nom).toBe(true);
    }
  });

  it("aucune clé de notion ni aucune clé d'étape n'apparaît comme valeur dans le sac", () => {
    const valeurs = new Set([sac3e.profil, ...sac3e.cycles, ...sac3e.notions.flatMap((n) => Object.values(n))]);
    // Une clé de notion qui serait aussi un nom, un domaine ou un cycle se verrait ici.
    for (const n of LISTE) expect(valeurs.has(n.cle), n.cle).toBe(false);
    for (const etape of Object.keys(ETAPES)) expect(valeurs.has(etape), etape).toBe(false);
  });

  it("le fichier écrit ne parle ni de liens, ni de sortes, ni d'étapes", () => {
    const texte = texteDuSac(sac3e);
    for (const mot of ['"cle"', '"avant"', '"sorte"', '"talon"', '"anneau"', '"etapes"']) expect(texte).not.toContain(mot);
  });
});

describe("la fabrication du sac", () => {
  it("donne au testeur sa consigne et dit qui il est", () => {
    expect(sac3e.eleve).toBe(PROFILS["fin-de-3e"].nom);
    expect(sac3e.consigne).toContain("puis-je la faire avec seulement mon sac, mon carnet et ce que la page me montre ?");
  });

  it("se fabrique toujours pareil, dans l'ordre discipline, domaine, cycle, nom", () => {
    expect(fabriquerSac("fin-de-3e")).toEqual(sac3e);
    expect(texteDuSac(fabriquerSac("fin-de-3e"))).toBe(texteDuSac(sac3e));
    const ordreDisciplines = Object.values(DISCIPLINES);
    const ordreCycles = CYCLES.map((c) => c.cle);
    for (let i = 1; i < sac3e.notions.length; i += 1) {
      const [a, b] = [sac3e.notions[i - 1], sac3e.notions[i]];
      expect(ordreDisciplines.indexOf(a.discipline)).toBeLessThanOrEqual(ordreDisciplines.indexOf(b.discipline));
      if (a.domaine === b.domaine) expect(ordreCycles.indexOf(a.cycle)).toBeLessThanOrEqual(ordreCycles.indexOf(b.cycle));
    }
  });

  it("le sac de fin de seconde contient celui de fin de 3e, plus la seconde", () => {
    const noms3e = new Set(sac3e.notions.map((n) => n.nom));
    expect(sac2de.notions.filter((n) => noms3e.has(n.nom))).toHaveLength(sac3e.nombre);
    const enPlus = sac2de.notions.filter((n) => !noms3e.has(n.nom));
    expect(enPlus.length).toBeGreaterThan(0);
    for (const n of enPlus) expect(n.cycle).toBe("2de");
  });

  it("refuse un profil inconnu, et dit pourquoi « fin-de-4e » n'existe pas encore", () => {
    expect(() => fabriquerSac("fin-de-cm2")).toThrow(/Profil inconnu.*Profils possibles : fin-de-3e, fin-de-2de/);
    expect(() => fabriquerSac("fin-de-4e")).toThrow(/ne distingue pas la 5e, la 4e et la 3e/);
  });

  it("fabrique un sac à partir d'une autre liste de notions (ce que font les essais)", () => {
    const liste = [
      { cle: "x", nom: "Zèbre", discipline: "maths", domaine: "nombres", cycle: "C4", avant: ["y"] },
      { cle: "y", nom: "Abeille", discipline: "maths", domaine: "nombres", cycle: "C3", avant: [] },
      { cle: "z", nom: "Lycée", discipline: "maths", domaine: "nombres", cycle: "2de", avant: [] },
    ];
    expect(fabriquerSac("fin-de-3e", liste).notions.map((n) => n.nom)).toEqual(["Abeille", "Zèbre"]);
  });
});

describe("l'outil du sac", () => {
  it("sans rien, donne son mode d'emploi", () => {
    const r = executer([]);
    expect(r.fichier).toBeNull();
    expect(r.lignes.join("\n")).toContain("npm run sac -- <profil> <dossier>");
  });

  it("avec un profil seul, fait le bilan sans rien écrire", () => {
    const r = executer(["fin-de-3e"]);
    expect(r.fichier).toBeNull();
    expect(r.contenu).toBeNull();
    expect(r.lignes[0]).toBe(`Le sac « fin-de-3e » (${PROFILS["fin-de-3e"].nom}) : ${sac3e.nombre} notions.`);
    expect(r.lignes.join("\n")).toContain("Rien n'est écrit");
  });

  it("avec un dossier, prépare sac-<profil>.json dans ce dossier", () => {
    const r = executer(["fin-de-3e", "/tmp/testeur"]);
    // resolve : sous Windows, le même chemin s'écrit « C:\tmp\testeur\… » (16 décembre 2026).
    expect(r.fichier).toBe(resolve("/tmp/testeur", "sac-fin-de-3e.json"));
    expect(r.contenu).toBe(texteDuSac(sac3e));
    expect(JSON.parse(r.contenu)).toEqual(sac3e);
  });

  it("refuse un profil inconnu", () => {
    expect(() => executer(["fin-de-4e", "/tmp/testeur"])).toThrow(/Profil inconnu/);
  });
});
