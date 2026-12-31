/*
  LE CANON SUR LA MONTAGNE : LES PREUVES (31 décembre 2026 ; TRANCHE-NOYAUX-DE-L-ETABLI.md § 4.1 et § 5)
  ====================================================================================================
  Les nombres attendus sont ceux que claude.ai a mesurés sur le prototype, retrouvés ici le 31/12 sur le
  module du dépôt. Les bornes sont celles du brief ; aucune n'est élargie.
  Giac est redemandé EN DIRECT : c'est lui qui dérive les quatre lois, et l'on compare des nombres.
*/
import { describe, it, expect, beforeAll } from "vitest";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";
import { R, G0, GM, SEUIL, acceleration, potentiel, altitude, loi, tirer, exact, reperes, comparer, jauges } from "./canon.js";

const KM = 1e3, MIN = 60;
const COMPLET = { sol: "rond", pesanteur: "faiblit" }, EVEREST = 8800, STATION = 400 * KM;

describe("le canon : contre les réponses exactes", () => {
  it("sol plat, pesanteur constante, 400 km, 3 000 m/s : la parabole", () => {
    const reglage = { sol: "plat", pesanteur: "uniforme", hauteur: STATION, vitesse: 3000 }, tir = tirer(reglage), attendu = exact(reglage);
    expect(attendu.sorte).toBe("parabole");
    expect(attendu.portee / KM).toBeCloseTo(856.706, 3);
    expect(attendu.duree).toBeCloseTo(285.5686, 4);                       // √(2h/g)
    expect(Math.abs(tir.portee - attendu.portee)).toBeLessThan(1e-6);     // mesuré : 7 × 10⁻¹⁰ m
    expect(Math.abs(tir.duree - attendu.duree)).toBeLessThan(1e-6);       // mesuré : 2 × 10⁻¹³ s
    expect(tir.fin).toBe("sol");
  });
  it("Terre ronde, 1/r², 400 km : la durée d'un tour suit la troisième loi de Kepler", () => {
    for (const [vitesse, minutes] of [[7668.6, 92.463], [9000, 188.205]]) {
      const reglage = { ...COMPLET, hauteur: STATION, vitesse }, tir = tirer(reglage), attendu = exact(reglage);
      expect(attendu.sorte).toBe("ellipse");
      expect(attendu.touche).toBe(false);
      expect(tir.fin).toBe("tour");
      expect(attendu.periode / MIN, vitesse + " m/s").toBeCloseTo(minutes, 3);
      expect(Math.abs(tir.periode - attendu.periode), vitesse + " m/s").toBeLessThan(1e-6);   // mesuré : 2 × 10⁻¹¹ s et 2 × 10⁻⁹ s
    }
  });
  it("au-delà de la vitesse de libération, il ne revient pas", () => {
    const reglage = { ...COMPLET, hauteur: STATION, vitesse: 10900 };
    expect(exact(reglage)).toEqual({ sorte: "liberation" });
    expect(tirer(reglage).fin).toBe("loin");
  });
  it("les deux modèles du milieu n'ont pas de réponse exacte", () => {
    expect(exact({ sol: "plat", pesanteur: "faiblit", hauteur: STATION, vitesse: 3000 })).toBeNull();
    expect(exact({ sol: "rond", pesanteur: "uniforme", hauteur: STATION, vitesse: 3000 })).toBeNull();
  });
});

describe("le canon : ce qui se conserve", () => {
  // Vingt-huit tirs : les quatre modèles, sept réglages (ils retombent, tournent ou s'éloignent).
  const REGLAGES = [[STATION, 3000], [STATION, 7668.6], [STATION, 9000], [STATION, 10900], [EVEREST, 1000], [EVEREST, 1200], [EVEREST, 7900.2]];
  const tirs = [];
  for (const sol of ["plat", "rond"]) for (const pesanteur of ["uniforme", "faiblit"]) for (const [hauteur, vitesse] of REGLAGES) tirs.push({ sol, pesanteur, hauteur, vitesse });
  const resultats = tirs.map((reglage) => [reglage, tirer(reglage)]);

  it("l'énergie par kilogramme, du départ à l'arrivée", () => {
    for (const [reglage, tir] of resultats) {
      const echelle = Math.max(Math.abs(tir.energie[0]), reglage.vitesse ** 2 / 2);
      expect(Math.abs(tir.energie[1] - tir.energie[0]) / echelle, JSON.stringify(reglage)).toBeLessThan(1e-11);   // mesuré : au plus 4 × 10⁻¹⁴
    }
  });
  it("la grandeur gardée par la symétrie : la vitesse horizontale au sol plat, le moment cinétique sur Terre ronde", () => {
    for (const [reglage, tir] of resultats) {
      expect(tir.garde.unite, JSON.stringify(reglage)).toBe(reglage.sol === "plat" ? "m/s" : "m²/s");
      expect(Math.abs(tir.garde.valeurs[1] / tir.garde.valeurs[0] - 1), JSON.stringify(reglage)).toBeLessThan(1e-11);   // mesuré : au plus 2 × 10⁻¹⁴
    }
    expect(resultats[0][1].garde.valeurs[0]).toBe(3000);
  });
});

describe("le canon : les repères et les non-régressions", () => {
  it("à 400 km : orbite ronde, libération, pesanteur", () => {
    const r = reperes(STATION);
    expect(Math.abs(r.orbiteRonde - 7668.6)).toBeLessThan(0.1);
    expect(Math.abs(r.liberation - 10845.0)).toBeLessThan(0.1);
    expect(Math.abs(100 * r.part - 88.53)).toBeLessThan(0.01);
    expect(r.pesanteur).toBeCloseTo(G0 * r.part, 12);
    expect(r.liberation / r.orbiteRonde).toBeCloseTo(Math.SQRT2, 12);
  });
  it("à 8,8 km : l'orbite ronde", () => {
    expect(Math.abs(reperes(EVEREST).orbiteRonde - 7900.2)).toBeLessThan(0.1);
  });
  it("Terre ronde, pesanteur constante, 400 km, 9 000 m/s : une rosace, trois tours", () => {
    const tir = tirer({ sol: "rond", pesanteur: "uniforme", hauteur: STATION, vitesse: 9000 });
    expect(tir.fin).toBe("tour");
    expect(Math.floor(tir.angle / (2 * Math.PI))).toBe(3);
    expect(Math.abs(tir.periode / MIN - 91.231)).toBeLessThan(0.01);
  });
  it("400 km, 3 000 m/s : la portée des deux modèles sans réponse exacte", () => {
    expect(Math.abs(tirer({ sol: "plat", pesanteur: "faiblit", hauteur: STATION, vitesse: 3000 }).portee - 901448)).toBeLessThan(1);
    expect(Math.abs(tirer({ ...COMPLET, hauteur: STATION, vitesse: 3000 }).portee - 960583)).toBeLessThan(1);
  });
});

describe("le canon : quand un modèle sort de son domaine", () => {
  const ecart = (sol, pesanteur, vitesse) => comparer(tirer({ sol, pesanteur, hauteur: EVEREST, vitesse }), tirer({ ...COMPLET, hauteur: EVEREST, vitesse }));
  it("« sol plat », depuis 8,8 km : 0,76 % à 1 000 m/s, 1,12 % à 1 200 m/s ; le seuil de 1 % est franchi entre les deux", () => {
    const lent = ecart("plat", "faiblit", 1000), vite = ecart("plat", "faiblit", 1200);
    expect([lent.sorte, vite.sorte]).toEqual(["portee", "portee"]);
    expect(Math.abs(100 * lent.ecart - 0.76)).toBeLessThan(0.01);
    expect(Math.abs(100 * vite.ecart - 1.12)).toBeLessThan(0.01);
    expect(SEUIL).toBe(0.01);
    expect(lent.ecart).toBeLessThan(SEUIL);
    expect(vite.ecart).toBeGreaterThan(SEUIL);
  });
  it("« pesanteur constante », depuis 8,8 km, 1 000 m/s : 0,12 %", () => {
    expect(Math.abs(100 * ecart("rond", "uniforme", 1000).ecart - 0.12)).toBeLessThan(0.01);
  });
  it("l'un retombe, l'autre tourne : ce n'est plus le même phénomène", () => {
    const tourne = tirer({ ...COMPLET, hauteur: STATION, vitesse: 7668.6 }), retombe = tirer({ sol: "plat", pesanteur: "uniforme", hauteur: STATION, vitesse: 7668.6 });
    expect(comparer(retombe, tourne)).toEqual({ sorte: "nature", ecart: Infinity });
    expect(comparer(tourne, tourne)).toEqual({ sorte: "periode", ecart: 0 });
  });
  it("les jauges disent la cause : de combien la verticale a tourné, de combien la pesanteur a faibli", () => {
    const j = jauges(tirer({ ...COMPLET, hauteur: EVEREST, vitesse: 1000 }));
    expect(j.verticale).toBeCloseTo(0.384, 3);                    // en degrés
    expect(j.pesanteur).toBeCloseTo(1 - reperes(EVEREST).part, 12);
  });
});

describe("le canon : ce que Giac démontre, redemandé en direct", () => {
  let giac;
  beforeAll(async () => {
    const demander = await giacPourLesEssais();
    // Une erreur de Giac ne doit pas remonter : sous Node, elle afficherait tout son fichier.
    giac = async (commande) => { try { return String(await demander(commande)); } catch { return "ERREUR"; } };
  }, 30000);
  const nombres = (texte) => (texte.match(/-?\d+\.?\d*(?:e-?\d+)?/g) ?? []).map(Number);

  it("les quatre lois d'accélération dérivent de leur énergie potentielle", async () => {
    const POTENTIELS = { "plat uniforme": "g*y", "plat faiblit": "-g*R^2/y", "rond uniforme": "g*sqrt(x^2+y^2)", "rond faiblit": "-g*R^2/sqrt(x^2+y^2)" };
    for (const [modele, U] of Object.entries(POTENTIELS)) {
      const [sol, pesanteur] = modele.split(" ");
      for (const [x, y] of [[0, R + STATION], [3e6, 6e6], [-2.5e6, 7e6]]) {
        const reponse = await giac(`evalf(subst([-diff(${U},x),-diff(${U},y)],[x=${x},y=${y},g=${G0},R=${R}]))`);
        const [ax, ay] = nombres(reponse), [nx, ny] = acceleration(sol, pesanteur, x, y);
        expect(ax, modele + " " + reponse).toBeCloseTo(nx, 9);
        expect(ay, modele + " " + reponse).toBeCloseTo(ny, 9);
      }
    }
    // Et le potentiel du module est bien celui qu'on a donné à Giac, à une constante près (zéro au sol).
    expect(potentiel("rond", "faiblit", 3e6, 6e6) - potentiel("rond", "faiblit", 0, R)).toBeCloseTo(-GM / Math.hypot(3e6, 6e6) + GM / R, 3);
    expect(altitude("rond", 0, R + 5)).toBe(5);
    expect(loi("plat", "uniforme")([0, R, 3, 4])).toEqual([3, 4, 0, -G0]);
  });
  it("près du sol, la pesanteur en 1/r² se développe : constante, puis −2h/R, puis +3h²/R²", async () => {
    expect(await giac("simplify(convert(series(G*M*m/(R+h)^2,h=0,2),polynom)-(G*M*m/R^2-2*G*M*m*h/R^3+3*G*M*m*h^2/R^4))")).toBe("0");
  });
  it("la pesanteur a faibli de 1 % à 32,1 km d'altitude", async () => {
    const racines = nombres(await giac("evalf(subst(solve(1/(1+h/R)^2=99/100,h),R=6371))"));
    expect(racines.some((h) => Math.abs(h - 32.096) < 0.001)).toBe(true);
    expect(100 * reperes(32096).part).toBeCloseTo(99, 3);
  });
  it("la troisième loi de Kepler, pour l'orbite ronde : T²/r³ = 4π²/(G·M)", async () => {
    expect(await giac("simplify(subst((2*pi*r/v)^2/r^3,v=sqrt(G*M/r))-4*pi^2/(G*M))")).toBe("0");
  });
  it("en 1/r², le moment cinétique se conserve ; au sol plat, la vitesse horizontale", async () => {
    expect(await giac("simplify(x*diff(-g0*R^2/sqrt(x^2+y^2),y)-y*diff(-g0*R^2/sqrt(x^2+y^2),x))")).toBe("0");
    expect(await giac("simplify(diff(g0*y,x))")).toBe("0");
  });
  it("Giac refuse d'ajouter des mètres et des secondes", async () => {
    expect(await giac("3_m+2_s")).toMatch(/Incompatible units|ERREUR/);
    expect(await giac("3_m+2_m")).toMatch(/^5_m$/);
  });
});
