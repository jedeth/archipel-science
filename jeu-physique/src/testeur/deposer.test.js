// L'outil qui prépare le dossier du testeur (outils/testeur/deposer.mjs). Ce qu'on vérifie :
//   1. il refuse un dossier dans le dépôt (le testeur n'ouvre jamais le dépôt) et un profil inconnu ;
//   2. il dépose le sac (le même que celui de l'outil du sac), le banc et le mode d'emploi, et
//      crée captures/, carnets/, rapports/ ;
//   3. relancé, il remplace le sac et le banc sans toucher à ce que le testeur a écrit ;
//   4. le banc et le mode d'emploi copiés chez le testeur ne disent rien du dépôt (ni chemin, ni nom de
//      fichier du code).
import { describe, it, expect, afterEach } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEPOT, SOURCES, FICHIERS_COPIES, dansLeDepot, preparer, appliquer, modeDEmploiPour } from "../../outils/testeur/deposer.mjs";
import { fabriquerSac, texteDuSac } from "./sac.js";

const aJeter = [];
afterEach(() => {
  while (aJeter.length) rmSync(aJeter.pop(), { recursive: true, force: true });
});
const dossierNeuf = () => {
  const d = mkdtempSync(join(tmpdir(), "testeur-"));
  aJeter.push(d);
  return d;
};

describe("le dossier du testeur", () => {
  it("sans profil ni dossier : le mode d'emploi, et rien à faire", () => {
    const plan = preparer([]);
    expect(plan.lignes.join("\n")).toContain("npm run testeur -- <profil> <dossier>");
    expect(plan.dossiers).toEqual([]);
    expect(plan.ecrire).toEqual([]);
    expect(plan.copier).toEqual([]);
  });

  it("refuse un dossier dans le dépôt, et le dépôt lui-même", () => {
    expect(dansLeDepot(DEPOT)).toBe(true);
    expect(dansLeDepot(join(DEPOT, "jeu-physique", "essais", "testeur"))).toBe(true);
    expect(dansLeDepot(join(DEPOT, "..", "testeur-eleve"))).toBe(false);
    expect(dansLeDepot(DEPOT + "-a-cote")).toBe(false);
    expect(() => preparer(["fin-de-3e", join(DEPOT, "jeu-physique", "essais")])).toThrow(/HORS du dépôt/);
  });

  it("refuse un profil inconnu", () => {
    expect(() => preparer(["fin-de-4e", dossierNeuf()])).toThrow(/pas encore/);
  });

  it("dépose le sac, le banc, le mode d'emploi, et les trois dossiers", () => {
    const dossier = dossierNeuf();
    const plan = preparer(["fin-de-3e", dossier]);
    appliquer(plan);
    expect(readFileSync(join(dossier, "sac-fin-de-3e.json"), "utf8")).toBe(texteDuSac(fabriquerSac("fin-de-3e")));
    for (const nom of FICHIERS_COPIES) {
      expect(readFileSync(join(dossier, nom), "utf8")).toBe(readFileSync(join(SOURCES, nom), "utf8"));
    }
    // Le droit de lancer le banc : Windows n'a pas ce droit-là, on ne le regarde pas sur le PC.
    if (process.platform !== "win32") expect(statSync(join(dossier, "banc.py")).mode & 0o111).not.toBe(0);
    for (const d of ["captures", "carnets", "rapports"]) expect(statSync(join(dossier, d)).isDirectory()).toBe(true);
    expect(plan.lignes.join("\n")).toContain("303 notions");   // 303 avec histogramme et ions-h-ho (15 décembre 2026) ; 301 avec identite (15 décembre 2026) ; 300 avec ressources-energie et signaux-information (15 décembre 2026) ; 298 avec rotation-revolution, proprietes-des-materiaux et pictogrammes-de-danger (15 décembre 2026) ; 295 avec fraction-quotient (15 décembre 2026) ; 294 avec eclipses, actions-contact-distance et sources-objets-diffusants ; 291 avec parallelogramme, angles-paralleles et hauteurs-triangle ; 288 avec effet-de-serre (14 décembre 2026, la nuit) ; 276 le 13 décembre 2026, puis trois notions de 4e le 14 (les préfixes, l'événement contraire, les cas d'égalité des triangles), puis l'année-lumière et les formes de l'énergie, du cycle 4, le même jour, puis les six notions de l'espace (l'île « La maquette »), le même jour
  });

  it("relancé, ne touche pas à ce que le testeur a écrit", () => {
    const dossier = dossierNeuf();
    appliquer(preparer(["fin-de-3e", dossier]));
    writeFileSync(join(dossier, "carnets", "partie-1.md"), "appris : la pression");
    writeFileSync(join(dossier, "banc.py"), "ancien banc");
    appliquer(preparer(["fin-de-3e", dossier]));
    expect(readFileSync(join(dossier, "carnets", "partie-1.md"), "utf8")).toBe("appris : la pression");
    expect(readFileSync(join(dossier, "banc.py"), "utf8")).toBe(readFileSync(join(SOURCES, "banc.py"), "utf8"));
    expect(existsSync(join(dossier, ".banc"))).toBe(false);
  });

  it("là où Python ne s'appelle pas « python3 », le mode d'emploi déposé dit le bon nom, et rien d'autre ne change (U4)", () => {
    const source = readFileSync(join(SOURCES, "MODE-D-EMPLOI-DU-TESTEUR.md"), "utf8");
    expect(modeDEmploiPour(source, undefined)).toBe(source);
    expect(modeDEmploiPour(source, "")).toBe(source);
    const dossier = dossierNeuf();
    appliquer(preparer(["fin-de-3e", dossier]), "py -3.12");
    const depose = readFileSync(join(dossier, "MODE-D-EMPLOI-DU-TESTEUR.md"), "utf8");
    expect(depose).toContain("py -3.12 banc.py lire");
    expect(depose).not.toContain("python3");
    expect(depose.replaceAll("py -3.12 banc.py", "python3 banc.py")).toBe(source);
    // Le banc et le modèle de rapport sont copiés tels quels.
    for (const nom of ["banc.py", "MODELE-DE-RAPPORT.md"]) {
      expect(readFileSync(join(dossier, nom), "utf8")).toBe(readFileSync(join(SOURCES, nom), "utf8"));
    }
  });

  it("ce qui est copié chez le testeur ne dit rien du dépôt", () => {
    for (const nom of FICHIERS_COPIES) {
      const texte = readFileSync(join(SOURCES, nom), "utf8").toLowerCase();
      // (« Archipel-science » peut y être : c'est le nom du jeu, écrit sur sa première page.)
      for (const mot of ["dépôt", "jedeth", "jeu-physique", "olympiade", "notions.js", "src/", "github", "/home/", "testeur-eleve"]) {
        expect(texte, `${nom} dit « ${mot} »`).not.toContain(mot);
      }
    }
  });
});
