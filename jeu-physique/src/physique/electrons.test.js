/*
  DES ÉLECTRONS À SCHRÖDINGER : LES PREUVES (31 décembre 2026 ; TRANCHE-NOYAUX-DE-L-ETABLI.md § 4.3 et § 5)
  =======================================================================================================
  Les nombres attendus sont ceux que claude.ai a mesurés sur le prototype, retrouvés ici le 31/12 sur le
  module du dépôt. Les bornes sont celles du brief ; aucune n'est élargie.

  Les petits écarts de la scène 3 ont une cause connue : une chaîne de cases ralentit les ondes courtes
  (comme la chaîne de masses de l'établi de l'onde). Ce n'est pas un défaut à corriger.

  Le brief ne dit ni l'écart entre les cases ni la place de la bosse et de la barrière. Retrouvés par le
  calcul : des cases de 0,025 nm (12 cases font 0,3 nm, et la formule exacte donne alors les 86,04 %,
  27,65 % et 2,46 % du brief) ; une bosse partie de 1,5 nm (son centre attendu après 3,5 fs est 4,436 nm).
  La barrière est posée ici de 3,5 à 3,8 nm : c'est un choix, le prototype ne le fixe pas.
*/
import { describe, it, expect, beforeAll } from "vitest";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";
import {
  H, M, E, D, HBAR, HB2M, loiOnde, loiBille, tirer, longueurDOnde, angleDuPic, fond, courant, ajuster,
  chaine, paquet, etatPropre, avancer, densite, norme, energie, centreEtLargeur, partADroite, nombreDOnde, vitesse, largeurExacte, niveau, transmission, transmissionBosse,
} from "./electrons.js";

const CASE = 0.025, CASES = 320, LARGEUR = 0.4, DEPART = 1.5;        // nm
const K = nombreDOnde(2);                                             // une bosse de 2 eV
// La barrière : 12 cases, entre 3,5125 et 3,8125 nm, bornes exclues, comme la page de l'établi la pose
// (claude.ai, 31/12/2026). Les bords tombent entre deux cases : aucun arrondi de la machine ne décide.
const DEBUT = 3.5125, FIN = 3.8125;
const barriere = (hauteur) => (x) => (x > DEBUT && x < FIN ? hauteur : 0);

describe("les électrons un par un, derrière deux fentes", () => {
  it("l'onde prévoit des franges, la bille non ; elles ont la même enveloppe", () => {
    expect(loiOnde(0)).toBe(1);
    expect(loiOnde(0.11)).toBeCloseTo(0, 12);                         // une frange sombre
    expect(loiBille(0.11)).toBeGreaterThan(0.4);
    for (const x of [-0.6, -0.11, 0, 0.3]) expect(loiOnde(x)).toBeLessThanOrEqual(2 * loiBille(x) + 1e-15);
  });
  it("les impacts tirés suivent la loi de l'onde : presque rien dans les franges sombres", () => {
    let graine = 7;
    const alea = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
    const impacts = tirer(4000, alea);
    expect(impacts).toHaveLength(4000);
    const dans = (centre) => impacts.filter(([x]) => Math.abs(x - centre) < 0.02).length;
    expect(dans(0.11)).toBeLessThan(dans(0) / 10);
    expect(dans(-0.11)).toBeLessThan(dans(-0.22) / 5);
    for (const [x, y] of impacts) { expect(Math.abs(x)).toBeLessThanOrEqual(1); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThan(1); }
  });
});

describe("le cristal de nickel", () => {
  it("54 V : 0,16690 nm, un maximum à 50,92° ; 30 V : aucun maximum", () => {
    expect(Math.abs(longueurDOnde(54) - 0.16690)).toBeLessThan(1e-5);
    expect(Math.abs(angleDuPic(54) - 50.92)).toBeLessThan(0.01);
    expect(angleDuPic(30)).toBeNull();                                // la longueur d'onde dépasse l'écart des rangées
    expect(longueurDOnde(30)).toBeGreaterThan(D);
  });
  it("la constante de Planck, tirée du seul point de 1927 (54 V, 50°)", () => {
    expect(Math.abs(ajuster([{ V: 54, theta: 50 }]).h - 6.5389e-34)).toBeLessThan(1e-38);
  });
  it("le maximum lu au degré près, à six tensions ; d'où h", () => {
    const lire = (V) => { let meilleur = 0; for (let theta = 0; theta <= 90; theta++) if (courant(V, theta) > courant(V, meilleur)) meilleur = theta; return meilleur; };
    const releves = [40, 54, 70, 90, 120, 150].map((V) => ({ V, theta: lire(V) }));
    expect(releves.map((r) => r.theta)).toEqual([64, 50, 44, 37, 31, 28]);
    const { h, pente } = ajuster(releves);
    expect(Math.abs(h - 6.6190e-34)).toBeLessThan(1e-38);
    expect(Math.abs(h / H - 1)).toBeLessThan(0.002);                  // à 0,1 % de la vraie valeur
    expect(pente).toBeCloseTo(1.225, 3);                              // λ = 1,226 nm/√V
  });
  it("le détecteur relit toujours la même chose pour un même réglage, et son fond baisse avec l'angle", () => {
    expect(courant(54, 50)).toBe(courant(54, 50));
    expect(fond(0)).toBe(36);
    expect(fond(80)).toBeLessThan(fond(20));
  });
});

describe("l'onde de matière : les formules exactes", () => {
  it("le premier niveau d'un puits de 1 nm ; le nombre d'onde et la vitesse à 2 eV", () => {
    expect(Math.abs(niveau(1, 1) - 0.3760)).toBeLessThan(1e-4);
    expect(Math.abs(nombreDOnde(2) - 7.245)).toBeLessThan(1e-3);
    expect(Math.abs(vitesse(2) - 0.8388)).toBeLessThan(1e-4);
    expect(niveau(3, 1)).toBeCloseTo(9 * niveau(1, 1), 12);
  });
  it("une onde pure de 5 eV passe à 10,15 % une barrière de 6 eV et 0,3 nm", () => {
    expect(Math.abs(100 * transmission(5, 6, 0.3) - 10.15)).toBeLessThan(0.01);
    expect(transmission(5, 0, 0.3)).toBe(1);                          // pas de barrière : tout passe
    expect(transmission(6, 6, 0.3)).toBeGreaterThan(transmission(5, 6, 0.3));
  });
});

describe("l'onde de matière sur une chaîne de cases : Schrödinger pas à pas", () => {
  it("une bosse de 2 eV devant une barrière de 12 cases, après 5,5 fs : la part qui passe", () => {
    for (const [hauteur, pasAPas, exacte] of [[1, 85.44, 86.04], [2.6, 27.37, 27.65], [5, 2.46, 2.46]]) {
      const ch = chaine(CASES, CASE, barriere(hauteur));
      expect([...ch.V].filter((v) => v > 0)).toHaveLength(12);
      const y = avancer(ch, paquet(ch, DEPART, LARGEUR, K), 5.5), passee = 100 * partADroite(ch, y, FIN);
      // Mesuré ici : 85,44 %, 27,37 % et 2,46 %, comme claude.ai. (Le 85,47 % de la première tranche venait de
      // la mesure : 152 × 0,025 vaut 3,8000000000000003 en machine, et la dernière case de la barrière était comptée.)
      expect(Math.abs(passee - pasAPas), hauteur + " eV : " + passee).toBeLessThan(0.05);
      // La formule exacte, moyennée sur les énergies que la bosse contient.
      const formule = 100 * transmissionBosse(K, LARGEUR, hauteur, 12 * CASE);
      expect(Math.abs(formule - exacte), hauteur + " eV").toBeLessThan(0.01);
      expect(Math.abs(passee - formule), hauteur + " eV").toBeLessThan(1);
      // Et rien ne se perd : la somme de |ψ|² reste 1.
      expect(Math.abs(norme(ch, y) - 1), hauteur + " eV").toBeLessThan(1e-5);       // mesuré : 2 × 10⁻⁶
    }
  });
  it("une bosse libre avance à la vitesse de groupe, et s'étale", () => {
    const ch = chaine(CASES, CASE), y = avancer(ch, paquet(ch, DEPART, LARGEUR, K), 3.5), { centre, largeur } = centreEtLargeur(ch, y);
    expect(Math.abs(centre - 4.419)).toBeLessThan(0.001);
    expect(DEPART + vitesse(2) * 3.5).toBeCloseTo(4.436, 3);          // sans les cases : un peu plus loin
    expect(centre).toBeLessThan(DEPART + vitesse(2) * 3.5);           // la chaîne ralentit les ondes courtes
    expect(Math.abs(largeur - 0.6386)).toBeLessThan(0.001);
    expect(largeurExacte(LARGEUR, 3.5)).toBeCloseTo(0.6454, 4);
    expect(Math.abs(largeur / largeurExacte(LARGEUR, 3.5) - 1)).toBeLessThan(0.02);
    expect(centreEtLargeur(ch, paquet(ch, DEPART, LARGEUR, K)).largeur).toBeCloseTo(LARGEUR, 3);
  });
  it("un puits de 39 cases (1 nm) : ses trois premiers niveaux", () => {
    const puits = chaine(39, 1 / 40);
    [0.3758, 1.5010, 3.3686].forEach((eV, n) => {
      expect(Math.abs(energie(puits, etatPropre(puits, n + 1)) - eV), "niveau " + (n + 1)).toBeLessThan(1e-4);
      expect(energie(puits, etatPropre(puits, n + 1))).toBeLessThan(niveau(n + 1, 1));     // un peu sous le puits continu
    });
  });
  it("un état d'un seul niveau ne bouge pas ; un mélange de deux niveaux, si", () => {
    const puits = chaine(39, 1 / 40), bouge = (y0) => { const y = avancer(puits, y0, 5); let e = 0; for (let j = 0; j < 39; j++) e = Math.max(e, Math.abs(densite(puits, y, j) - densite(puits, y0, j))); return e; };
    expect(bouge(etatPropre(puits, 1))).toBeLessThan(1e-5);           // mesuré : 5 × 10⁻¹⁵
    expect(bouge(etatPropre(puits, 1, 2))).toBeGreaterThan(0.1);
  });
});

describe("les électrons : ce que Giac démontre, redemandé en direct", () => {
  let giac;
  beforeAll(async () => {
    const demander = await giacPourLesEssais();
    giac = async (commande) => { try { return String(await demander(commande)); } catch { return "ERREUR"; } };
  }, 30000);
  const nombre = (texte) => parseFloat(texte);

  it("la longueur d'onde de de Broglie à 54 V : 1,66895 × 10⁻¹⁰ m", async () => {
    const reponse = await giac("mksa(_h_/sqrt(2*_me_*_qe_*54_V))");
    expect(reponse).toMatch(/_m$/);
    expect(nombre(reponse)).toBeCloseTo(1.66895e-10, 15);
    expect(nombre(reponse) * 1e9 / longueurDOnde(54)).toBeCloseTo(1, 8);
  });
  it("l'onde exp(i(kx − ωt)) vérifie l'équation de Schrödinger si et seulement si ħω = ħ²k²/2m", async () => {
    await giac("psi:=exp(i*(k*x-w*t))");
    expect(await giac("simplify(factor(simplify((i*hb*diff(psi,t)+hb^2/(2*m)*diff(psi,x,2))/psi))-hb*(2*m*w-k^2*hb)/(2*m))")).toBe("0");
    await giac("purge(psi)");
    // La même relation dans le noyau : à 2 eV, ħ²k²/2m redonne 2 eV, et la vitesse de groupe vaut ħk/m.
    expect(HB2M * K * K).toBeCloseTo(2, 12);
    expect(vitesse(2)).toBeCloseTo(2 * HB2M * K / HBAR, 12);
  });
  it("le premier niveau d'un puits de 1 nm : 0,37603 eV", async () => {
    const reponse = await giac("convert(_h_^2/(8*_me_*(1e-9_m)^2),_eV)");
    expect(reponse).toMatch(/_eV$/);
    expect(nombre(reponse)).toBeCloseTo(0.37603, 5);
    expect(niveau(1, 1)).toBeCloseTo(nombre(reponse), 6);
  });
  it("l'énergie de l'atome d'hydrogène : 13,6057 eV", async () => {
    expect(nombre(await giac("convert(_me_*_qe_^4/(8*_epsilon0_^2*_h_^2),_eV)"))).toBeCloseTo(13.6057, 4);
  });
  it("les constantes du noyau sont celles de Giac", async () => {
    expect(nombre(await giac("convert(_hbar_^2/(2*_me_),_eV*_nm^2)")) / HB2M).toBeCloseTo(1, 5);     // le noyau l'écrit avec six chiffres
    expect(nombre(await giac("convert(_hbar_,_eV*_s)")) * 1e15 / HBAR).toBeCloseTo(1, 8);
    expect(H / (2 * Math.PI) / E * 1e15).toBeCloseTo(HBAR, 9);
    expect((H / (2 * Math.PI)) ** 2 / (2 * M) / E * 1e18).toBeCloseTo(HB2M, 7);
  });
});
