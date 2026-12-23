/*
  LE TABLEAU DE VALEURS DU PORTRAIT (23 décembre 2026, PROCHAINE-TRANCHE.md partie A)
  Ce que vérifie ce fichier :
    · le tableau n'existe que dans le portrait, et ses lignes sont les x lâchés, dans l'ordre ;
    · la ligne allumée est celle du x du curseur (le point allumé du repère), et la position « s » d'une
      ligne y ramène bien le curseur : c'est le double sens graphe ↔ tableau ;
    · la colonne f(x) est EXACTE, calculée par le vrai Giac (« √2 », « 1/3 ») ; une entrée sans image
      laisse « — » ; tant que Giac n'a pas répondu, « … », et s'il échoue, « ≈ » (jamais un faux exact) ;
    · changer de machine recalcule le tableau au lieu de l'effacer ;
    · rien du reste du portrait ne change (les mesures, les points du compteur).
*/
import { describe, it, expect, beforeEach } from "vitest";
import {
  FONCTIONS, MACHINES, avecTableau, tableauDeValeurs, garder, valeurExacteAffichee, fractionPourGiac, commandeDeLaValeur,
  brancherGiac, oublierLesValeursExactes, valeursExactesPretes, sDeLaValeur, valeurDuCurseur,
} from "./fonctions.js";

// Les réglages d'un portrait de la machine k.
const portrait = (machine, choisis = {}) => FONCTIONS.regler({ mode: "portrait", machine }, choisis);

// Lâche le curseur sur chacun des x, comme le doigt : le tenir (touche), puis le lâcher (l'essai s'inscrit).
function lacher(r, xs, etat = FONCTIONS.etatDeDepart(r, "portrait")) {
  let s = 0;
  for (const x of xs) {
    s = sDeLaValeur(r, "portrait", x);
    FONCTIONS.avancer(etat, 16, { m: FONCTIONS.mesures(r, "portrait", s, etat), tenu: true });
    FONCTIONS.avancer(etat, 16, { m: FONCTIONS.mesures(r, "portrait", s, etat), tenu: false });
  }
  return { etat, s };
}

beforeEach(() => oublierLesValeursExactes());

describe("le tableau de valeurs, à côté du repère", () => {
  it("n'existe que dans le portrait : les autres modes n'ont rien de plus", () => {
    expect(FONCTIONS.modes.filter(avecTableau)).toEqual(["portrait"]);
    expect(tableauDeValeurs(FONCTIONS.regler({ mode: "machine", machine: 1 }), "machine", 0, {})).toBeNull();
  });

  it("vide tant qu'on n'a rien lâché ; puis une ligne par x lâché, rangées par x, le dernier allumé", () => {
    const r = portrait(3);
    expect(tableauDeValeurs(r, "portrait", 0, FONCTIONS.etatDeDepart(r, "portrait")).lignes).toEqual([]);
    const { etat, s } = lacher(r, [5, 1, 3]);
    const t = tableauDeValeurs(r, "portrait", s, etat);
    expect(t.lignes.map((l) => [l.x, l.fx])).toEqual([["1", "2"], ["3", "1"], ["5", "3"]]);   // la machine sans recette : son tableau
    expect(t.lignes.filter((l) => l.allumee).map((l) => l.x)).toEqual(["3"]);                   // le dernier lâché, celui du curseur
  });

  it("le double sens : la position d'une ligne ramène le curseur sur son x, et sa ligne s'allume", () => {
    const r = portrait(2);
    const { etat } = lacher(r, [-2, 0.5, 3]);
    for (const ligne of tableauDeValeurs(r, "portrait", 0, etat).lignes) {
      expect(valeurDuCurseur(r, "portrait", ligne.s)).toBe(Number(ligne.cle));
      const apres = tableauDeValeurs(r, "portrait", ligne.s, etat);
      expect(apres.lignes.filter((l) => l.allumee).map((l) => l.cle)).toEqual([ligne.cle]);
      // Et le compteur du repère écrit ce même point : « x = … : f(x) = … ».
      expect(FONCTIONS.mesures(r, "portrait", ligne.s, etat).x).toBe(Number(ligne.cle));
    }
  });

  it("une ligne se lit à voix haute : « x = 3, f(x) = 9 »", async () => {
    brancherGiac(async (commande) => (commande === "simplify(subst(x^2,x=3))" ? "9" : "0"));
    const r = portrait(2);
    const { etat, s } = lacher(r, [3]);
    tableauDeValeurs(r, "portrait", s, etat);
    await valeursExactesPretes();
    expect(tableauDeValeurs(r, "portrait", s, etat).lignes[0].lecture).toBe("x = 3, f(x) = 9");
  });

  it("le tableau ne change rien au reste du portrait : les points posés et le compteur sont les mêmes", () => {
    const r = portrait(4);
    const { etat, s } = lacher(r, [0, 1, 2]);
    tableauDeValeurs(r, "portrait", s, etat);
    // 1/x en 0 n'a pas d'image : pas de point, mais une ligne (avec « — »).
    expect(FONCTIONS.mesures(r, "portrait", s, etat).points).toBe(2);
    expect(tableauDeValeurs(r, "portrait", s, etat).lignes).toHaveLength(3);
  });
});

describe("la colonne f(x) est exacte : Giac la calcule", () => {
  it("les x du curseur deviennent des fractions exactes pour Giac", () => {
    expect([0.25, -2.5, 3, 0, 1.414, -0.001].map(fractionPourGiac)).toEqual(["1/4", "-5/2", "3", "0", "707/500", "-1/1000"]);
    expect(commandeDeLaValeur(6, 0.5)).toBe("simplify(subst(sqrt(x),x=1/2))");
    expect(commandeDeLaValeur(3, 2)).toBeNull();           // la machine sans recette n'a pas de recette pour Giac
  });

  it("une réponse de Giac se met en forme : entier, fraction, décimal qui tombe juste, racine", () => {
    expect(valeurExacteAffichee("9")).toEqual({ texte: "9", latex: "9" });
    expect(valeurExacteAffichee("-1")).toEqual({ texte: "−1", latex: "-1" });
    expect(valeurExacteAffichee("1/3=0.333333333333")).toEqual({ texte: "1/3", latex: "\\frac{1}{3}" });
    expect(valeurExacteAffichee("-2/5=-0.4")).toEqual({ texte: "−0,4", latex: "-0{,}4" });
    expect(valeurExacteAffichee("5/2=2.5")).toEqual({ texte: "2,5", latex: "2{,}5" });
    expect(valeurExacteAffichee("1/16=0.0625")).toEqual({ texte: "0,0625", latex: "0{,}0625" });
    expect(valeurExacteAffichee("1/64=0.015625")).toEqual({ texte: "1/64", latex: "\\frac{1}{64}" });
    expect(valeurExacteAffichee("-1/64=-0.015625")).toEqual({ texte: "−1/64", latex: "-\\frac{1}{64}" });
    expect(valeurExacteAffichee("sqrt(2)=1.41421356237")).toEqual({ texte: "√2", latex: "\\sqrt{2}" });
    expect(valeurExacteAffichee("sqrt(2)/2=0.707106781187")).toEqual({ texte: "√2/2", latex: "\\frac{\\sqrt{2}}{2}" });
    expect(valeurExacteAffichee("3*sqrt(2)/2=2.12132034356")).toEqual({ texte: "3√2/2", latex: "\\frac{3\\sqrt{2}}{2}" });
    expect(valeurExacteAffichee("2*sqrt(2)=2.82842712475")).toEqual({ texte: "2√2", latex: "2\\sqrt{2}" });
  });

  it("ce qui n'est pas une valeur réelle de cette forme est refusé (jamais écrit comme exact)", () => {
    for (const r of ["infinity", "undef", "i/2=0.5*i", "i*sqrt(10)/2", "x+1", "GIAC_ERROR: bad", "", null, "2*3"]) expect(valeurExacteAffichee(r), String(r)).toBeNull();
  });

  it("tant que Giac n'a pas répondu, « … » ; s'il ne sait pas, « ≈ » et la valeur à virgule", async () => {
    const r = portrait(6);
    const { etat, s } = lacher(r, [2]);
    expect(tableauDeValeurs(r, "portrait", s, etat).lignes[0]).toMatchObject({ fx: "…", exacte: false, latex: null });   // Giac pas branché
    brancherGiac(async () => { throw new Error("Giac absent"); });
    tableauDeValeurs(r, "portrait", s, etat);
    await valeursExactesPretes();
    expect(tableauDeValeurs(r, "portrait", s, etat).lignes[0]).toMatchObject({ fx: "≈ 1,41", exacte: false });
  });

  it("chaque valeur n'est demandée qu'une fois à Giac", async () => {
    let questions = 0;
    brancherGiac(async () => { questions++; return "sqrt(2)=1.41421356237"; });
    const r = portrait(6);
    const { etat, s } = lacher(r, [2]);
    for (let i = 0; i < 5; i++) tableauDeValeurs(r, "portrait", s, etat);
    await valeursExactesPretes();
    for (let i = 0; i < 5; i++) tableauDeValeurs(r, "portrait", s, etat);
    expect(questions).toBe(1);
  });
});

describe("avec le vrai Giac", () => {
  it("√x en 2 donne √2, 1/x en 3 donne 1/3 ; 1/x en 0 et √x en négatif laissent « — »", async () => {
    const { giacPourLesEssais } = await import("../../lib/giac-pour-les-essais.js");
    brancherGiac(await giacPourLesEssais());
    const lire = async (machine, xs) => {
      const r = portrait(machine);
      const { etat, s } = lacher(r, xs);
      tableauDeValeurs(r, "portrait", s, etat);
      await valeursExactesPretes();
      return Object.fromEntries(tableauDeValeurs(r, "portrait", s, etat).lignes.map((l) => [l.cle, l]));
    };
    const racine = await lire(6, [-1, -0.25, 0, 0.5, 2, 4, 4.5]);
    expect(racine["2"]).toMatchObject({ fx: "√2", latex: "\\sqrt{2}", exacte: true });
    expect(racine["0.5"].fx).toBe("√2/2");
    expect(racine["4.5"].fx).toBe("3√2/2");
    expect(racine["4"].fx).toBe("2");
    expect(racine["0"].fx).toBe("0");
    expect(racine["-1"]).toMatchObject({ fx: "—", lecture: "x = −1, pas d'image : pas de racine d'un négatif" });
    expect(racine["-0.25"].fx).toBe("—");
    const inverse = await lire(4, [0, 3, 0.25, -2.5, 0.75]);
    expect(inverse["3"]).toMatchObject({ fx: "1/3", latex: "\\frac{1}{3}" });
    expect(inverse["0"]).toMatchObject({ fx: "—", lecture: "x = 0, pas d'image : on ne divise pas par 0" });
    expect(inverse["0.25"].fx).toBe("4");
    expect(inverse["-2.5"].fx).toBe("−0,4");
    expect(inverse["0.75"].fx).toBe("4/3");
    const cube = await lire(5, [0.25, -1.5, 2]);
    expect([cube["0.25"].fx, cube["-1.5"].fx, cube["2"].fx]).toEqual(["1/64", "−3,375", "8"]);
    const carre = await lire(2, [0.5, -2.5]);
    expect([carre["0.5"].fx, carre["-2.5"].fx]).toEqual(["0,25", "6,25"]);
    const affine = await lire(1, [-0.5, 3.5]);
    expect([affine["-0.5"].fx, affine["3.5"].fx]).toEqual(["0", "8"]);
  });

  it("sur tous les crans des cinq machines à recette, la valeur exacte de Giac vaut bien la valeur de la courbe", async () => {
    const { giacPourLesEssais } = await import("../../lib/giac-pour-les-essais.js");
    const demander = await giacPourLesEssais();
    for (const k of [1, 2, 4, 5, 6]) {
      const [de, a, pas] = MACHINES[k].portrait;
      for (let x = de; x <= a + 1e-9; x += pas) {
        const v = Number((x).toFixed(6)) + 0, y = MACHINES[k].f(v);
        if (!Number.isFinite(y)) continue;
        const reponse = await demander(commandeDeLaValeur(k, v));
        const mise = valeurExacteAffichee(reponse);
        expect(mise, `machine ${k} en ${v} : ${reponse}`).not.toBeNull();
        // La valeur à virgule que Giac écrit après « = » (ou la réponse entière) redonne celle de la courbe.
        const approchee = Number((reponse.split("=")[1] ?? reponse).trim());
        expect(approchee, `machine ${k} en ${v}`).toBeCloseTo(y, 9);
      }
    }
  });
});

describe("changer de fonction recalcule le tableau", () => {
  it("x² puis √x : les x qui tombent dans la nouvelle fenêtre restent, avec la nouvelle image ; les autres s'en vont", () => {
    const r2 = portrait(2);
    const { etat } = lacher(r2, [-3, -0.5, 1.5, 3]);
    const r6 = portrait(2, { machine: 6 });
    const garde = garder(etat, r6, "portrait");
    // √x va de −1 à 9 : −3 s'en va ; −0,5 reste, sans image ; 1,5 et 3 prennent leur racine.
    expect(Object.keys(garde.vus).map(Number).sort((a, b) => a - b)).toEqual([-0.5, 1.5, 3]);
    expect(Number.isNaN(garde.vus[-0.5])).toBe(true);
    expect(garde.vus[3]).toBeCloseTo(Math.sqrt(3), 12);
    expect(garde.touche).toBe(false);   // le curseur repart de son départ, qui n'est pas un x lâché
    expect(tableauDeValeurs(r6, "portrait", 0, garde).lignes.map((l) => l.cle)).toEqual(["-0.5", "1.5", "3"]);
  });

  it("un x qui ne tombe pas sur un cran de la nouvelle machine s'en va (0,25 n'est pas un cran de x², au pas de 0,5)", () => {
    const { etat } = lacher(portrait(4), [0.25, 0.5]);
    expect(Object.keys(garder(etat, portrait(4, { machine: 2 }), "portrait").vus)).toEqual(["0.5"]);
  });

  it("hors du portrait, rien n'est gardé : les essais s'effacent comme avant", () => {
    expect(garder({ vus: { 1: 3 }, touche: true }, FONCTIONS.regler({ mode: "machine", machine: 1 }), "machine")).toBeNull();
    expect(FONCTIONS.refaire).toContain("machine");
  });
});
