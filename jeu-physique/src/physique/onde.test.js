/*
  DE L'OSCILLATEUR À L'ONDE : LES PREUVES (31 décembre 2026 ; TRANCHE-NOYAUX-DE-L-ETABLI.md § 4.2 et § 5)
  =====================================================================================================
  Les nombres attendus sont ceux que claude.ai a mesurés sur le prototype, retrouvés ici le 31/12 sur le
  module du dépôt. Les bornes sont celles du brief ; aucune n'est élargie.
*/
import { describe, it, expect, beforeAll } from "vitest";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";
import {
  L, C, HAUT, VIBREUR, AMORTIS, COUPURE, SEUIL, chaine, pulsationCorde, forme, rythme, amplitudes, exacte, corde, fourier, cordeGenerale,
  avancer, energie, ralentissement, ecartVibreur, regimeChaine, regimeCorde, gainChaine, gainCorde, grandeur,
} from "./onde.js";

const TOUR = 2 * Math.PI, RETENUES = TOUR * COUPURE;
/** L'état de départ d'une chaîne : les masses sur la forme, sans vitesse. */
const depart = (ch, f) => [...ch.x.map(f), ...ch.x.map(() => 0)];

describe("la chaîne de masses : ses notes", () => {
  it("la corde : 1 m, 10 m/s, donc 5 Hz pour le premier mode", () => {
    expect([L, C]).toEqual([1, 10]);
    expect(pulsationCorde(1, 0) / TOUR).toBeCloseTo(5, 12);
    expect(pulsationCorde(3, RETENUES) / TOUR).toBeCloseTo(Math.hypot(15, 8), 12);    // avec le rappel : 17 Hz
  });
  it("la fréquence du premier mode monte vers 5 Hz quand les masses se multiplient", () => {
    const ATTENDU = { 1: 4.5016, 2: 4.7746, 3: 4.8725, 8: 4.9747, 20: 4.9953, 40: 4.9988 };
    for (const [N, hertz] of Object.entries(ATTENDU)) expect(Math.abs(chaine(Number(N)).pulsations[0] / TOUR - hertz), N + " masses").toBeLessThan(1e-4);
  });
  it("la note la plus aiguë de 40 masses : 130,41 Hz, et rien au-dessus", () => {
    const ch = chaine(40);
    expect(Math.abs(ch.pulsations[39] / TOUR - 130.41)).toBeLessThan(0.01);
    expect(Math.max(...ch.pulsations)).toBe(ch.pulsations[39]);
  });
});

describe("la chaîne de masses : le mouvement libre", () => {
  // 1 à 40 masses ; pincée, en bosse ou sur un mode ; avec ou sans amortissement, avec ou sans rappel.
  const CAS = [];
  for (const N of [1, 2, 3, 8, 20, 40]) for (const geste of ["pince", "bosse", "mode"]) for (const gamma of Object.values(AMORTIS)) for (const wc of [0, RETENUES]) CAS.push({ N, geste, gamma, wc });

  it("le pas à pas retrouve la somme exacte des modes, après 0,25 s", () => {
    let pire = 0;
    for (const { N, geste, gamma, wc } of CAS) {
      const ch = chaine(N, { gamma, wc }), y0 = depart(ch, forme(geste, 1)), A = amplitudes(ch, y0), y = avancer(ch, y0, 0, 0.25);
      for (let j = 1; j <= N; j++) pire = Math.max(pire, Math.abs(y[j - 1] - exacte(ch, A, j, 0.25)) / HAUT);
    }
    expect(pire).toBeLessThan(1e-6);      // mesuré : 9 × 10⁻⁸ de l'amplitude (claude.ai : 2,4 × 10⁻⁸ sur moins de cas)
  });
  it("sans amortissement, l'énergie se garde", () => {
    let pire = 0, essayes = 0;
    for (const { N, geste, gamma, wc } of CAS.filter((c) => c.gamma === 0)) {
      const ch = chaine(N, { gamma, wc }), y0 = depart(ch, forme(geste, 1)), e0 = energie(ch, y0);
      if (e0 === 0) continue;             // une seule masse, au bord de la bosse : rien ne bouge
      pire = Math.max(pire, Math.abs(energie(ch, avancer(ch, y0, 0, 0.25)) / e0 - 1)); essayes++;
    }
    expect(essayes).toBeGreaterThan(30);
    expect(pire).toBeLessThan(1e-7);      // mesuré : 2 × 10⁻⁹
  });
  it("corde pincée, 8 masses, amortissement faible : il reste 37,35 % de l'énergie après 0,25 s", () => {
    const ch = chaine(8, { gamma: AMORTIS.faible }), y0 = depart(ch, forme("pince"));
    expect(Math.abs(100 * energie(ch, avancer(ch, y0, 0, 0.25)) / energie(ch, y0) - 37.35)).toBeLessThan(0.01);
  });
  it("un mode lâché sans vitesse : un cosinus, qui s'éteint s'il y a de l'amortissement", () => {
    expect(rythme(3, 0, 0.7)).toBeCloseTo(Math.cos(2.1), 12);
    expect(rythme(3, 4, 0)).toBe(1);
    expect(Math.abs(rythme(30, 4, 0.5))).toBeLessThan(Math.exp(-1) * 1.01);
  });
});

describe("la corde continue", () => {
  it("d'Alembert : la forme de départ revient après 0,2 s, et les murs ne bougent pas", () => {
    for (const geste of ["bosse", "pince"]) {
      const f = forme(geste);
      let retour = 0, murs = 0;
      for (let i = 0; i <= 200; i++) retour = Math.max(retour, Math.abs(corde(f, i / 200, 2 * L / C) - f(i / 200)));
      for (let n = 0; n <= 400; n++) { const t = n * 0.000685; murs = Math.max(murs, Math.abs(corde(f, 0, t)), Math.abs(corde(f, L, t))); }
      expect(retour, geste).toBeLessThan(1e-12);     // mesuré : 2 × 10⁻¹⁷ m
      expect(murs, geste).toBeLessThan(1e-12);       // mesuré : 4 × 10⁻¹⁷ m
    }
  });
  it("la série de Fourier (150 modes) redonne d'Alembert", () => {
    const ecart = (geste) => { const f = forme(geste), b = fourier(f); let e = 0;
      for (let i = 0; i <= 200; i++) for (const t of [0, 0.013, 0.05, 0.0777, 0.1, 0.15]) e = Math.max(e, Math.abs(cordeGenerale(b, i / 200, t, 0, 0) - corde(f, i / 200, t)));
      return e; };
    expect(ecart("bosse")).toBeLessThan(1e-6);       // mesuré : 7 × 10⁻⁷ m (claude.ai : 3,8 × 10⁻⁷, à d'autres instants)
    expect(ecart("pince")).toBeLessThan(1e-4);       // mesuré : 5,4 × 10⁻⁵ m (le coin du triangle)
  });
});

describe("la chaîne contre la corde : de combien elle ralentit les ondes", () => {
  const ralenti = (N, geste, p) => { const ch = chaine(N); return 100 * ralentissement(ch, amplitudes(ch, ch.x.map(forme(geste, p)))); };
  it("corde pincée : 1, 2, 8, 40 masses", () => {
    for (const [N, part] of [[1, 9.97], [2, 4.51], [8, 1.15], [40, 0.23]]) expect(Math.abs(ralenti(N, "pince") - part), N + " masses").toBeLessThan(0.01);
  });
  it("la bosse : 8, 20, 40 masses", () => {
    for (const [N, part] of [[8, 9.60], [20, 2.11], [40, 0.58]]) expect(Math.abs(ralenti(N, "bosse") - part), N + " masses").toBeLessThan(0.01);
  });
  it("le mode 1 sur 40 masses : 0,024 %", () => {
    expect(Math.abs(ralenti(40, "mode", 1) - 0.024)).toBeLessThan(0.001);
  });
  it("le seuil de 1 % : huit masses ne suffisent pas à une corde pincée, quarante oui", () => {
    expect(SEUIL).toBe(0.01);
    expect(ralenti(8, "pince") / 100).toBeGreaterThan(SEUIL);
    expect(ralenti(40, "pince") / 100).toBeLessThan(SEUIL);
  });
});

describe("le vibreur", () => {
  const ch20 = chaine(20, { gamma: AMORTIS.faible });
  it("20 masses, 5 Hz, amortissement faible : le gain de la chaîne, et celui de la corde", () => {
    expect(Math.abs(gainChaine(ch20, 5) - 4.969)).toBeLessThan(0.001);
    expect(Math.abs(gainCorde(5, AMORTIS.faible, 0) - 4.999)).toBeLessThan(0.001);
  });
  it("le régime établi exact, contre le pas à pas après 6 s", () => {
    for (const [N, f] of [[20, 5], [8, 12]]) {
      const ch = chaine(N, { gamma: AMORTIS.faible }), mur = (t) => VIBREUR * Math.sin(TOUR * f * t);
      const y = avancer(ch, new Array(2 * N).fill(0), 0, 6, mur), U = regimeChaine(ch, f);
      let pire = 0;
      for (let j = 0; j < N; j++) pire = Math.max(pire, Math.abs(y[j] - VIBREUR * (U[j][0] * Math.sin(TOUR * f * 6) + U[j][1] * Math.cos(TOUR * f * 6))) / VIBREUR);
      expect(pire, N + " masses à " + f + " Hz").toBeLessThan(2e-3);     // mesuré : au plus 3 × 10⁻⁵ de l'amplitude du vibreur
    }
  });
  it("la courbe de résonance de 20 masses : ses quatre premiers pics", () => {
    const pics = [];
    let avant = 0, avantAvant = 0;
    for (let i = 1; i <= 2500 && pics.length < 4; i++) { const g = gainChaine(ch20, i * 0.01); if (i > 2 && avant > avantAvant && avant > g) pics.push((i - 1) * 0.01); avantAvant = avant; avant = g; }
    [5.00, 9.95, 14.85, 19.70].forEach((hertz, n) => expect(Math.abs(pics[n] - hertz), "pic " + (n + 1) + " : " + pics[n]).toBeLessThanOrEqual(0.05));
    // Les pics de la chaîne sont un peu plus bas que ceux de la corde (5, 10, 15, 20) : elle ralentit les ondes courtes.
    expect(pics[3]).toBeLessThan(20);
  });
  it("sous la coupure, l'onde n'avance plus : elle s'éteint de masse en masse, comme une exponentielle", () => {
    const ch = chaine(40, { wc: RETENUES }), U = regimeChaine(ch, 5).map(grandeur);
    for (const [j, amplitude] of [[1, 0.909], [5, 0.619], [10, 0.383], [20, 0.145]]) expect(Math.abs(U[j - 1] - amplitude), "masse " + j).toBeLessThan(0.001);
    const portee = C / Math.sqrt(RETENUES ** 2 - (TOUR * 5) ** 2), attendue = Math.exp(-ch.x[9] / portee);
    expect(attendue).toBeCloseTo(0.384, 3);
    expect(Math.abs(U[9] - attendue)).toBeLessThan(0.005);
    expect(ecartVibreur(ch, 5).sorte).toBe("eteint");
  });
  it("l'écart avec la corde continue : 8 masses à 12 Hz, 1 masse à 4,5 Hz", () => {
    const huit = ecartVibreur(chaine(8), 12), une = ecartVibreur(chaine(1), 4.5);
    expect([huit.sorte, une.sorte]).toEqual(["avance", "avance"]);
    expect(Math.abs(100 * huit.ecart - 3.08)).toBeLessThan(0.01);
    expect(Math.abs(100 * une.ecart - 9.96)).toBeLessThan(0.01);
    // Au-dessus de sa note la plus aiguë, la chaîne ne laisse plus rien passer ; la corde, si.
    expect(ecartVibreur(chaine(2), 12)).toEqual({ sorte: "bloque", ecart: Infinity });
  });
  it("la corde continue, en régime établi : le mur du vibreur vaut 1, le mur d'en face 0", () => {
    const U = regimeCorde(7, AMORTIS.faible, 0);
    expect(grandeur(U(0))).toBeCloseTo(1, 12);
    expect(grandeur(U(L))).toBeCloseTo(0, 12);
  });
});

describe("l'onde : ce que Giac démontre, redemandé en direct", () => {
  let giac;
  beforeAll(async () => {
    const demander = await giacPourLesEssais();
    giac = async (commande) => { try { return String(await demander(commande)); } catch { return "ERREUR"; } };
  }, 30000);
  const nombres = (texte) => (texte.match(/-?\d+\.?\d*(?:e-?\d+)?/g) ?? []).map(Number);

  it("deux masses : les valeurs propres 1 et 3, donc deux notes", async () => {
    expect(nombres(await giac("eigenvals([[2,-1],[-1,2]])")).sort()).toEqual([1, 3]);
    // ω_p² = (k/m) × valeur propre : les deux pulsations de la chaîne de deux masses.
    const ch = chaine(2);
    expect(ch.pulsations.map((w) => w * w / (ch.k / ch.m))).toEqual([expect.closeTo(1, 12), expect.closeTo(3, 12)]);
  });
  it("les modes sont des sinus : sin((j+1)θ) + sin((j−1)θ) = 2·cos θ·sin(jθ)", async () => {
    expect(await giac("simplify(tlin(sin((j+1)*th)+sin((j-1)*th)-2*cos(th)*sin(j*th)))")).toBe("0");
  });
  it("le passage au continu : la différence seconde vaut u″ + a²/12·u⁗", async () => {
    // Sur une fonction inconnue, Giac l'écrit avec ses propres mots ; on le vérifie donc aussi sur une fonction précise.
    const general = await giac("series((u(x+a)-2*u(x)+u(x-a))/a^2,a=0,3)");
    expect(general).toMatch(/@@2\)\(u\)\)\(x\)\+1\/12\*.*@@4\)\(u\)\)\(x\)\*a\^2/);
    // Pour u = x⁶ : la différence seconde vaut exactement u″ + a²/12·u⁗ + 2a⁴.
    expect(await giac("simplify(((x+a)^6-2*x^6+(x-a)^6)/a^2-diff(x^6,x,2)-a^2/12*diff(x^6,x,4)-2*a^4)")).toBe("0");
  });
  it("toute forme qui glisse à la vitesse c vérifie l'équation des ondes", async () => {
    expect(await giac("simplify(diff((x-c*t)^n,t,2)-c^2*diff((x-c*t)^n,x,2))")).toBe("0");
  });
  it("1 % de ralentissement : il faut 12,8 écarts par longueur d'onde", async () => {
    const x = nombres(await giac("fsolve(sin(x)/x=0.99,x=0.2)"))[0];
    expect(x).toBeCloseTo(0.24532, 5);
    expect(Math.PI / x).toBeCloseTo(12.8, 1);
    // La même chose lue dans le noyau : le mode 1 d'une chaîne de N masses a 2(N + 1) écarts par longueur d'onde.
    const ralentiDuMode1 = (N) => 1 - chaine(N).pulsations[0] / pulsationCorde(1, 0);
    expect(ralentiDuMode1(5)).toBeGreaterThan(0.01);      // 12 écarts : un peu trop peu
    expect(ralentiDuMode1(6)).toBeLessThan(0.01);         // 14 écarts : assez
  });
  it("près de la coupure, la pulsation part de ω_c et monte comme k²", async () => {
    await giac("assume(wc>0)");
    expect(await giac("simplify(convert(series(sqrt(wc^2+c^2*k^2),k=0,4),polynom)-(wc+c^2*k^2/(2*wc)-c^4*k^4/(8*wc^3)))")).toBe("0");
    await giac("purge(wc)");
    // Dans le noyau, pour le premier mode d'une corde retenue (k = π/L) : les trois premiers termes suffisent à 0,5 rad/s près.
    const k = Math.PI / L;
    expect(pulsationCorde(1, RETENUES)).toBeCloseTo(RETENUES + (C * k) ** 2 / (2 * RETENUES) - (C * k) ** 4 / (8 * RETENUES ** 3), 0);
  });
  it("le régime établi : sinh(θ(n+1)) + sinh(θ(n−1)) = 2·cosh θ·sinh(θn)", async () => {
    expect(await giac("simplify(trig2exp(sinh(th*(n+1))+sinh(th*(n-1))-2*cosh(th)*sinh(th*n)))")).toBe("0");
  });
});
