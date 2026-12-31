/*
  L'ÉTABLI DES MODÈLES : LES TEXTES ET LES LECTURES (31 décembre 2026)
  ====================================================================
  1. LE CONTENU. Chaque établi a un titre, une phrase d'entrée, ses sources ; chaque question règle
     l'établi sur des valeurs que ses réglages permettent ; chaque outil a un niveau.
  2. LA LECTURE, CONTRE LES NOYAUX. Les nombres du brief de la tranche (§ 5.1), recalculés par claude.ai
     sur les modules du dépôt, avec ses bornes.
  3. LES UNITÉS. Sur un balayage des réglages, tout ce que les lectures rendent est parcouru : aucun
     nombre sans unité, aucun « NaN », « undefined » ni « Infinity ».
*/
import { describe, it, expect } from "vitest";
import { ETABLIS, CADRE, etabliDemande } from "./etablis.js";
import * as C from "./contenu-canon.js";
import * as O from "./contenu-onde.js";
import * as E from "./contenu-electrons.js";
import { lireLeCanon, horlogeDuCanon, dureeDuVol } from "./lecture-canon.js";
import { preparerLOnde, avancerLOnde, sauterLOnde, lireLOnde, preuvesDeLOnde, horlogeDeLOnde, dessinDeLOnde } from "./lecture-onde.js";
import { hasard, envoyer, lireLaScene1, noterLaLecture, relever, lireLaScene2, preparerLaScene3, avancerLaScene3, estFinie, lireLaScene3, dessinDeLaScene3, BARRIERE } from "./lecture-electrons.js";
import { fr, enKm, enDuree, puissance, petitEcart, pourCent } from "./ecrire.js";

const NIVEAUX = ["2de", "1re", "Tle", "Tle expertes", "bac+1", "bac+2", "bac+3"];
const CONTENUS = [C.CANON, O.ONDE, E.ELECTRONS];

describe("écrire les nombres, toujours avec leur unité", () => {
  const net = (t) => t.replace(/[\u202f\u00a0]/g, " ");
  it("les longueurs et les durées", () => {
    expect(net(enKm(42356.7))).toBe("42,4 km");
    expect(net(enKm(960583))).toBe("961 km");
    expect(net(enDuree(42.357))).toBe("42,4 s");
    expect(net(enDuree(286))).toBe("4 min 46 s");
    expect(net(enDuree(93.61 * 60))).toBe("1 h 33 min");
  });
  it("les puissances de dix, les petits écarts, les pour cent", () => {
    expect(net(puissance(6.53889e-34))).toBe("6,54 × 10⁻³⁴");
    expect(net(puissance(5.19e10))).toBe("5,19 × 10¹⁰");
    expect(puissance(0)).toBe("0");
    expect(petitEcart(3e-12)).toBe("moins d'un milliardième");
    expect(petitEcart(3e-8)).toBe("moins d'un millionième");
    expect(net(pourCent(0.00759))).toBe("0,76 %");
    expect(net(pourCent(0.37))).toBe("37 %");
    expect(net(fr(1000))).toBe("1 000");
  });
});

describe("le contenu des trois établis", () => {
  it("le sommaire montre les trois établis, chacun avec son adresse", () => {
    expect(ETABLIS.map((e) => e.cle)).toEqual(["canon", "onde", "electrons"]);
    expect(CADRE.titre).toBe("L'établi des modèles");
    expect(CADRE.mention).toBe("en relecture");
    for (const e of ETABLIS) expect(etabliDemande(e.cle)).toBe(e.cle);
    for (const autre of [null, undefined, "", "ciel5", "Canon"]) expect(etabliDemande(autre)).toBe(null);
  });
  it("chaque établi a un titre, une phrase d'entrée, ses sources, et dit ce qui est faux", () => {
    for (const c of CONTENUS) {
      expect(c.titre.length, c.cle).toBeGreaterThan(10);
      expect(c.entree.startsWith(c.titre + "."), c.cle).toBe(true);      // la phrase d'entrée commence par nommer l'établi
      expect(c.sources, c.cle).toMatch(/Repères d'histoire : /);
      expect(c.sources, c.cle).toMatch(/arXiv \d{4}\.\d{4,5}/);
      expect(c.faux.length, c.cle).toBeGreaterThanOrEqual(2);
    }
  });
  it("les quatre phrases que le brief a changées, et celles-là seulement", () => {
    const tout = JSON.stringify([C, O, E]);
    expect(tout).not.toMatch(/prototype/i);
    expect(tout).not.toMatch(/donné de mémoire/);
    expect(tout).not.toMatch(/il les fera en direct/);
    const giac = "Giac a fait ses calculs à l'avance ; ils sont recopiés. Les essais du jeu les lui redemandent à chaque fois.";
    expect(C.CANON.faux).toContain(giac);
    expect(O.ONDE.faux).toContain(giac);
    expect(C.MODELES["rond-faiblit"].casse).toMatch(/Ces modèles suivants ne sont pas encore dans l'établi\.$/);
    expect(E.ELECTRONS.faux[1]).toMatch(/L'écart de 0,215 nm entre les rangées d'atomes est celui de la face \(111\) du cristal de nickel\.$/);
    expect(E.ELECTRONS.sources).toMatch(/« A proper understanding of the Davisson and Germer experiments », arXiv 1307\.6049\.$/);
  });
  it("le canon : quatre questions, chacune sur des valeurs que les réglages permettent", () => {
    expect(C.QUESTIONS).toHaveLength(4);
    for (const q of C.QUESTIONS) {
      expect(C.SOLS.map(([v]) => v)).toContain(q.regle.sol);
      expect(C.PESANTEURS.map(([v]) => v)).toContain(q.regle.pes);
      expect(C.MONTAGNES.map(([v]) => v)).toContain(q.regle.h);
      expect(q.regle.v).toBeGreaterThanOrEqual(C.VITESSE.min); expect(q.regle.v).toBeLessThanOrEqual(C.VITESSE.max);
      expect(q.regle.v % C.VITESSE.pas).toBe(0);
      expect(q.piste.length).toBeGreaterThan(20); expect(q.texte).toMatch(/\?$/);
    }
    expect(C.DEPART).toEqual({ sol: "plat", pes: "uniforme", h: 8800, v: 1000 });
    expect(Object.keys(C.MODELES).sort()).toEqual(C.SOLS.flatMap(([s]) => C.PESANTEURS.map(([p]) => s + "-" + p)).sort());
  });
  it("l'onde : six questions, chacune sur des valeurs que les réglages permettent", () => {
    expect(O.QUESTIONS).toHaveLength(6);
    for (const q of O.QUESTIONS) {
      expect(O.NOMBRES).toContain(q.regle.N);
      expect(O.GESTES.map(([v]) => v)).toContain(q.regle.geste);
      expect(O.AMORTIS.map(([v]) => v)).toContain(q.regle.amorti);
      expect(O.RAPPELS.map(([v]) => v)).toContain(q.regle.rappel);
      if ("f" in q.regle) { expect(q.regle.geste).toBe("vibreur"); expect(q.regle.f).toBeGreaterThanOrEqual(O.FREQUENCE.min); expect(q.regle.f).toBeLessThanOrEqual(O.FREQUENCE.max); }
      if ("p" in q.regle) { expect(q.regle.p).toBeGreaterThanOrEqual(1); expect(q.regle.p).toBeLessThanOrEqual(Math.min(q.regle.N, O.MODE_MAX)); }
      expect(q.piste.length).toBeGreaterThan(20); expect(q.texte).toMatch(/\?$/);
    }
    expect(O.DEPART).toMatchObject({ N: 1, geste: "pince", amorti: "aucun", rappel: false });
  });
  it("les électrons : aucune question, trois scènes, une piste par scène", () => {
    expect(E.QUESTIONS).toBeUndefined();
    expect(E.SCENES).toHaveLength(3);
    for (const s of E.SCENES) { expect(s.piste.length).toBeGreaterThan(20); expect(s.titre).toMatch(/^Scène [123] : /); expect(s.onglet).toMatch(/^[123]\. /); }
    expect(E.DEPART).toMatchObject({ scene: 0, modele: "bille", V: 54, theta: 30, decor: "libre" });
    expect(E.DEPART.choix.libre).toBe("large");
    for (const [decor] of E.DECORS) expect(E.CHOIX[decor].options.map(([v]) => v)).toContain(E.DEPART.choix[decor]);
    expect(E.LOIS).toHaveLength(3);
  });
  it("chaque outil a un niveau, et un niveau qu'on connaît", () => {
    const outils = [...C.OUTILS.map(([, nom, niveau]) => [nom, niveau]), ...[...O.MARCHES, ...O.AJOUTS, ...E.MARCHES].flatMap((m) => m.outils)];
    expect(outils.length).toBeGreaterThan(60);
    for (const [nom, niveau] of outils) { expect(nom.length, nom).toBeGreaterThan(5); expect(NIVEAUX, nom).toContain(niveau); }
    expect(O.MARCHES).toHaveLength(5); expect(O.AJOUTS).toHaveLength(3); expect(E.MARCHES).toHaveLength(7);
    // Un outil du canon nomme les modèles qui le demandent, et ces modèles existent.
    for (const [pour, nom] of C.OUTILS) for (const cle of pour) expect(Object.keys(C.MODELES), nom).toContain(cle);
  });
});

describe("la lecture du canon, contre le noyau (les nombres du brief)", () => {
  const depart = lireLeCanon(C.DEPART);
  it("le réglage de départ : portée 42 356,7 m, durée 42,357 s", () => {
    expect(depart.grandeurs.mien.portee).toEqual({ valeur: expect.closeTo(42356.7, 1), unite: "m" });
    expect(Math.abs(depart.grandeurs.mien.portee.valeur - 42356.7)).toBeLessThan(0.1);
    expect(Math.abs(depart.grandeurs.mien.duree.valeur - 42.357)).toBeLessThan(0.001);
    expect(depart.grandeurs.mien.duree.unite).toBe("s");
  });
  it("le même tir, modèle complet : portée 42 729,7 m, durée 42,749 s", () => {
    expect(Math.abs(depart.grandeurs.complet.portee.valeur - 42729.7)).toBeLessThan(0.1);
    expect(Math.abs(depart.grandeurs.complet.duree.valeur - 42.749)).toBeLessThan(0.001);
  });
  it("les deux jauges : 0,759 % et 0,117 %, sous le seuil, sans fantôme", () => {
    const [sol, pes] = depart.jauges;
    expect(sol.nom).toBe("Le sol est-il plat ?"); expect(pes.nom).toBe("La pesanteur est-elle la même partout ?");
    expect(Math.abs(sol.ecart.valeur - 0.759)).toBeLessThan(0.01); expect(sol.ecart.unite).toBe("%");
    expect(Math.abs(pes.ecart.valeur - 0.117)).toBeLessThan(0.01);
    expect(sol.hors).toBe(false); expect(pes.hors).toBe(false);
    expect(sol.barre.valeur).toBeLessThan(50); expect(pes.barre.valeur).toBeLessThan(50);     // le seuil est au milieu de la barre
    expect(depart.fantomeVisible).toBe(false); expect(depart.recitFantome).toBe("");
    expect(depart.dessin.trajets.map((t) => t.fantome)).toEqual([false]);
  });
  it("à 8,8 km et 1 200 m/s, la jauge du sol passe le seuil (1,115 %) et le fantôme paraît", () => {
    const l = lireLeCanon({ ...C.DEPART, v: 1200 });
    expect(Math.abs(l.jauges[0].ecart.valeur - 1.115)).toBeLessThan(0.01);
    expect(l.jauges[0].hors).toBe(true); expect(l.jauges[0].barre.valeur).toBeGreaterThan(50);
    expect(l.jauges[0].etat).toBe("Hors du domaine : le fantôme apparaît dans la scène.");
    expect(l.fantomeVisible).toBe(true); expect(l.recitFantome).toMatch(/^Le modèle complet dit : /);
    expect(l.dessin.trajets.map((t) => t.fantome)).toEqual([true, false]);
  });
  it("la question 3 (400 km, 7 700 m/s, modèle complet) : le boulet ne retombe pas, un tour en 93,61 min", () => {
    const l = lireLeCanon(C.QUESTIONS[2].regle);
    expect(l.grandeurs.mien.fin).toBe("tour"); expect(l.grandeurs.mien.portee).toBe(null);
    expect(Math.abs(l.grandeurs.mien.periode.valeur / 60 - 93.61)).toBeLessThan(0.01);
    expect(l.recit).toBe("Avec ton modèle, le boulet ne retombe pas : il fait le tour de la Terre en 1 h 33 min.");
    expect(l.estComplet).toBe(true); expect(l.fantomeVisible).toBe(false);
    expect(l.mesures.colonnes[2]).toBe(""); expect(l.mesures.lignes.every((ligne) => ligne[2] === "")).toBe(true);
    expect(l.jauges.every((j) => !j.faite && j.etat === "Ton modèle ne fait pas cette hypothèse.")).toBe(true);
  });
  it("les outils suivent le modèle, et les preuves disent leur origine", () => {
    expect(depart.outils.map((o) => o.nom)).toContain("La parabole : une fonction du second degré");
    expect(lireLeCanon(C.QUESTIONS[3].regle).outils.map((o) => o.nom)).toContain("Les orbites qui se referment : le théorème de Bertrand");
    expect(depart.preuves.map((p) => p.origine)).toEqual(["démontré", "calculé", "calculé", "démontré"]);
    expect(depart.preuves[3].texte).toMatch(/portée de 42,357 km\. Le calcul pas à pas s'en écarte de moins d'un millimètre\.$/);
  });
  it("l'horloge du film dit le temps du modèle et de combien le film est accéléré", () => {
    expect(horlogeDuCanon(21.2, 42.357).replace(/[\u202f\u00a0]/g, " ")).toBe("Temps écoulé dans le modèle : 21,2 s. Le film est accéléré 7 fois.");
    expect(dureeDuVol(42.357)).toBe("Durée du vol dans le modèle : 42,4 s.");
  });
});

describe("la lecture de l'onde, contre le noyau (les nombres du brief)", () => {
  // Une question ne règle pas tout (elle laisse la fréquence où elle est) : on part des réglages de départ, comme l'écran.
  const lire = (regle) => { const reglages = { ...O.DEPART, ...regle }, sim = preparerLOnde(reglages); return { sim, lu: lireLOnde(sim, reglages) }; };
  it("le premier mode : 4,5016 Hz pour une masse, 4,9988 Hz pour quarante", () => {
    expect(lire(O.DEPART).lu.grandeurs.premierMode).toEqual({ valeur: expect.closeTo(4.5016, 4), unite: "Hz" });
    expect(Math.abs(lire(O.DEPART).lu.grandeurs.premierMode.valeur - 4.5016)).toBeLessThan(1e-4);
    expect(Math.abs(lire({ ...O.DEPART, N: 40 }).lu.grandeurs.premierMode.valeur - 4.9988)).toBeLessThan(1e-4);
    expect(lire(O.DEPART).lu.grandeurs.premierModeDeLaCorde.valeur).toBeCloseTo(5, 10);
  });
  it("l'échelle dit où l'on est : une masse, deux masses, une chaîne, et la fissure quand la corde se sépare", () => {
    const ici = (reglages) => lire(reglages).lu.echelle.map((m) => m.etat);
    expect(ici(O.DEPART)).toEqual(["ici", "haut", "haut", "haut", "haut"]);
    expect(ici({ ...O.DEPART, N: 2 })).toEqual(["", "ici", "haut", "haut", "haut"]);
    expect(ici(O.QUESTIONS[2].regle)).toEqual(["", "", "ici", "ici", "haut"]);          // 40 masses, la bosse : la corde suffit
    expect(ici(O.QUESTIONS[3].regle)).toEqual(["", "", "ici", "", "ici"]);              // 8 masses : la dispersion
    expect(lire(O.QUESTIONS[5].regle).lu.ajouts.map((m) => m.etiquette)).toEqual(["en service", "en service", "en service"]);
    expect(lire(O.DEPART).lu.ajouts.map((m) => m.etiquette)).toEqual(["à essayer", "à essayer", "à essayer"]);
  });
  it("le pas à pas reste collé à la formule exacte, et l'énergie se garde", () => {
    const { sim } = lire(O.QUESTIONS[3].regle);
    for (let i = 0; i < 50; i++) avancerLOnde(sim, 0.0025);
    expect(sim.t).toBeCloseTo(0.125, 10);
    const [energie, formule, meme] = preuvesDeLOnde(sim);
    expect(energie.texte).toMatch(/écart relatif à l'instant montré : moins d'un (milliardième|millionième)\.$/);
    expect(formule.texte).toMatch(/s'en écarte de moins d'un (milliardième|millionième) de l'amplitude\.$/);
    expect(meme.texte).toBe("Le calcul pas à pas est le même que pour le canon sur la montagne. Seule la loi a changé.");
    expect(horlogeDeLOnde(sim)).toBe("Temps du modèle : 0,125 s. Le film est ralenti 20 fois. Les hauteurs sont grossies 10 fois.");
  });
  it("sans amortissement, le vibreur sur une note de la chaîne finit par casser le modèle", () => {
    const { sim } = lire({ ...O.DEPART, N: 20, geste: "vibreur", f: 5 });
    for (let i = 0; i < 12 && !sim.alerte; i++) sauterLOnde(sim);
    expect(sim.alerte).toBe("La chaîne dépasse 5 cm : « petits déplacements » n'est plus vrai. Le modèle casse ici.");
    const t = sim.t; avancerLOnde(sim, 0.05); expect(sim.t).toBe(t);                      // une fois cassé, il n'avance plus
    expect(horlogeDeLOnde(sim)).toBe(sim.alerte);
  });
  it("une seule masse ne dessine pas de bosse : elle est écartée, et l'écran le dit", () => {
    const { sim, lu } = lire({ ...O.DEPART, geste: "bosse" });
    expect(sim.repli).toBe(true);
    expect(lu.recit).toBe("Une seule masse ne peut pas dessiner une bosse : elle est écartée, comme pour une corde pincée.");
  });
});

describe("la lecture des électrons, contre le noyau (les nombres du brief)", () => {
  it("à 54 V : 0,1669 nm, un maximum à 50,9°, 1,3 % d'écart avec la mesure de 1927", () => {
    const { grandeurs } = lireLaScene2({ V: 54, theta: 30, releves: [], lectures: {} });
    expect(Math.abs(grandeurs.longueurDOnde.valeur - 0.1669)).toBeLessThan(1e-4); expect(grandeurs.longueurDOnde.unite).toBe("nm");
    expect(Math.abs(grandeurs.angleDuMaximum.valeur - 50.9)).toBeLessThan(0.1); expect(grandeurs.angleDuMaximum.unite).toBe("°");
    expect(Math.abs(grandeurs.ecartAvec1927.valeur - 1.3)).toBeLessThan(0.1); expect(grandeurs.ecartAvec1927.unite).toBe("%");
  });
  it("scène 3, barrière de 1 ; 2,6 ; 5 eV : part passée 85,44 % ; 27,37 % ; 2,46 %", () => {
    expect(BARRIERE.bords).toEqual([3.5125, 3.8125]);
    for (const [choix, attendu] of [["1", 85.44], ["2.6", 27.37], ["5", 2.46]]) {
      const sim = preparerLaScene3("barriere", choix);
      expect([...sim.ch.V].filter((v) => v > 0)).toHaveLength(12);
      while (avancerLaScene3(sim, 0.05));
      expect(estFinie(sim)).toBe(true); expect(sim.t).toBeCloseTo(5.5, 9);
      const lu = lireLaScene3(sim);
      expect(Math.abs(lu.grandeurs.passe.valeur - attendu), choix + " eV : " + lu.grandeurs.passe.valeur).toBeLessThan(0.05);
      expect(lu.grandeurs.passe.unite).toBe("%");
      expect(avancerLaScene3(sim, 0.05)).toBe(false); expect(sim.t).toBeCloseTo(5.5, 9);  // au bout, le film ne repart pas
    }
  });
  it("scène 3, rien devant la bosse : 3,5 fs, la bosse avance à la vitesse de la bille et s'étale", () => {
    const sim = preparerLaScene3("libre", "large");
    while (avancerLaScene3(sim, 0.05));
    expect(sim.t).toBeCloseTo(3.5, 9);
    const lu = lireLaScene3(sim);
    expect(lu.grandeurs.centre.valeur).toBeCloseTo(4.4187, 3); expect(lu.grandeurs.largeur.valeur).toBeCloseTo(0.6386, 3);
    expect(dessinDeLaScene3(sim).bille).toBeCloseTo(4.4357, 3);
    expect(dessinDeLaScene3(sim).barriere).toBe(null);
  });
  it("scène 3, le puits : 39 cases, sans durée, et les niveaux de la formule", () => {
    const sim = preparerLaScene3("puits", "2");
    expect(sim.ch.N).toBe(39); expect(sim.fin).toBe(Infinity);
    expect(avancerLaScene3(sim, 1)).toBe(true);
    expect(lireLaScene3(sim).preuves[0].texte).toMatch(/La formule exacte du niveau 2 : 4 × h²\/\(8mL²\) = 1,504 eV\. Le calcul pas à pas trouve 1,501 eV\.$/);
    expect(dessinDeLaScene3(sim).bille).toBe(null);
  });
  it("scène 1 : il faut 200 électrons pour comparer ; l'onde range mieux les impacts que la bille", () => {
    const alea = hasard(); let impacts = envoyer([], 1, alea);
    expect(lireLaScene1(impacts, "bille").recit).toBe("1 électron envoyé. Il a fait un seul point. Il en faut au moins 200 pour comparer avec un modèle.");
    expect(lireLaScene1([], "bille").recit).toBe("Aucun électron pour l'instant.");
    impacts = envoyer(impacts, 1000, alea);
    const bille = lireLaScene1(impacts, "bille"), onde = lireLaScene1(impacts, "onde");
    expect(bille.grandeurs.envoyes).toEqual({ valeur: 1001, unite: "électrons" });
    expect(bille.grandeurs.malRanges.valeur).toBeGreaterThan(20); expect(onde.grandeurs.malRanges.valeur).toBeLessThan(10);
    expect(bille.dessin.bandes.reduce((a, b) => a + b, 0)).toBe(1001);
    for (let i = 0; i < 25; i++) impacts = envoyer(impacts, 1000, alea);
    expect(impacts).toHaveLength(20000);                                                  // au plus 20 000 impacts gardés
    // Le même tirage se rejoue : deux graines égales donnent les mêmes impacts.
    expect(envoyer([], 50, hasard(7))).toEqual(envoyer([], 50, hasard(7)));
  });
  it("scène 2 : un relevé par tension, huit au plus, et h tiré des relevés", () => {
    let releves = relever(relever([], 54, 50), 54, 51);
    expect(releves).toEqual([{ V: 54, theta: 51 }]);
    for (let V = 60; V < 150; V += 10) releves = relever(releves, V, 40);
    expect(releves).toHaveLength(8);
    const lu = lireLaScene2({ V: 54, theta: 51, releves: [{ V: 54, theta: 51 }, { V: 100, theta: 35 }], lectures: noterLaLecture(noterLaLecture({}, 54, 50), 54, 51) });
    expect(lu.grandeurs.h.valeur).toBeGreaterThan(6.5e-34); expect(lu.grandeurs.h.valeur).toBeLessThan(6.8e-34); expect(lu.grandeurs.h.unite).toBe("J·s");
    expect(lu.dessin.montage.lus.map(([angle]) => angle)).toEqual([50, 51]);
    expect(lu.dessin.montage.mesure1927).toBe(50);
    expect(lireLaScene2({ V: 55, theta: 30, releves: [], lectures: {} }).dessin.montage.mesure1927).toBe(null);
    expect(lu.releves[0]).toBe("54 V : maximum à 51°, donc λ = 0,215 nm × sin 51° = 0,167 nm");
  });
});

describe("les unités : tout ce que les lectures rendent, sur un balayage des réglages", () => {
  /*
    LA RÈGLE. Un nombre n'est jamais rendu nu : il est dans un objet qui dit son unité (« unite », une
    chaîne non vide), lui ou l'un de ceux qui le contiennent. Les booléens, les fonctions et les chaînes
    ne sont pas des grandeurs. Aucune chaîne ne laisse voir un calcul raté.
  */
  const RATE = /NaN|undefined|Infinity|\bnull\b|\[object/;
  function parcourir(valeur, chemin, aUneUnite, constat) {
    if (typeof valeur === "number") {
      constat.nombres++;
      if (!Number.isFinite(valeur)) constat.fautes.push(chemin + " = " + valeur);
      else if (!aUneUnite) constat.fautes.push(chemin + " : un nombre sans unité");
    } else if (typeof valeur === "string") {
      constat.chaines++;
      if (RATE.test(valeur)) constat.fautes.push(chemin + " : « " + valeur.slice(0, 80) + " »");
    } else if (Array.isArray(valeur) || ArrayBuffer.isView(valeur)) {
      for (let i = 0; i < valeur.length; i++) parcourir(valeur[i], chemin + "[" + i + "]", aUneUnite, constat);
    } else if (valeur !== null && typeof valeur === "object") {
      const unite = typeof valeur.unite === "string" && valeur.unite !== "";
      if ("unite" in valeur && !unite) constat.fautes.push(chemin + " : une unité vide");
      for (const cle of Object.keys(valeur)) parcourir(valeur[cle], chemin + "." + cle, aUneUnite || unite, constat);
    }
  }
  const constat = () => ({ nombres: 0, chaines: 0, fautes: [] });

  it("la règle attrape bien un nombre nu, un calcul raté et une unité vide", () => {
    const c = constat();
    parcourir({ a: 3, b: { valeur: 2, unite: "m" }, c: "NaN km", d: { valeur: 1, unite: "" }, e: { unite: "s", liste: [1, 2] }, f: NaN }, "essai", false, c);
    expect(c.fautes).toHaveLength(5);     // a, c, d (l'unité vide, puis son nombre), f
  });

  it("le canon en entier : 4 modèles × 3 montagnes × 8 vitesses", () => {
    const c = constat(); let lus = 0;
    for (const [sol] of C.SOLS) for (const [pes] of C.PESANTEURS) for (const [h] of C.MONTAGNES) for (const v of [200, 1000, 1200, 3000, 7700, 9000, 10900, 11500]) {
      const lu = lireLeCanon({ sol, pes, h, v }); lus++;
      // Les points d'une trajectoire sont trop nombreux pour être parcourus un à un : on en garde un sur cent.
      const leger = { ...lu, dessin: { ...lu.dessin, trajets: lu.dessin.trajets.map((t) => ({ ...t, points: t.points.filter((_, i) => i % 100 === 0) })) } };
      parcourir(leger, `canon ${sol} ${pes} ${h} ${v}`, false, c);
      parcourir(horlogeDuCanon(lu.dessin.dureeMax / 2, lu.dessin.dureeMax), "horloge", false, c);
    }
    expect(lus).toBe(96); expect(c.fautes).toEqual([]); expect(c.nombres).toBeGreaterThan(5000); expect(c.chaines).toBeGreaterThan(3000);
  }, 60000);

  it("l'onde en entier : 6 nombres de masses × 4 gestes × 3 amortissements × 2 rappels, deux modes, trois fréquences", () => {
    const c = constat(); let lus = 0;
    for (const N of O.NOMBRES) for (const [geste] of O.GESTES) for (const [amorti] of O.AMORTIS) for (const [rappel] of O.RAPPELS) {
      const variantes = geste === "mode" ? [{ p: 1 }, { p: 6 }] : geste === "vibreur" ? [{ f: 3 }, { f: 12.5 }, { f: 30 }] : [{}];
      for (const variante of variantes) {
        const reglages = { ...O.DEPART, N, geste, amorti, rappel, ...variante }, sim = preparerLOnde(reglages); lus++;
        const nom = `onde ${N} ${geste} ${amorti} ${rappel} ${JSON.stringify(variante)}`;
        parcourir([lireLOnde(sim, reglages), preuvesDeLOnde(sim), horlogeDeLOnde(sim), dessinDeLOnde(sim)], nom + " au départ", false, c);
        avancerLOnde(sim, 0.03);
        parcourir([preuvesDeLOnde(sim), horlogeDeLOnde(sim), dessinDeLOnde(sim)], nom + " après 0,03 s", false, c);
      }
    }
    expect(lus).toBe(6 * 3 * 2 * (1 + 1 + 2 + 3)); expect(c.fautes).toEqual([]); expect(c.nombres).toBeGreaterThan(50000);
  }, 120000);

  it("les trois scènes des électrons, chaque bouton", () => {
    const c = constat(), alea = hasard();
    let impacts = [];
    for (const n of [0, 1, 100, 1000]) { impacts = envoyer(impacts, n, alea); for (const [modele] of E.MODELES) parcourir(lireLaScene1(impacts.slice(0, 300).length ? impacts : impacts, modele), `scène 1, ${impacts.length} électrons, ${modele}`, false, c); }
    let lectures = {}, releves = [];
    for (const V of [35, 40, 54, 100, 150]) for (const theta of [20, 30, 50, 51, 85]) {
      lectures = noterLaLecture(lectures, V, theta); if (theta === 50) releves = relever(releves, V, theta);
      parcourir(lireLaScene2({ V, theta, releves, lectures }), `scène 2, ${V} V, ${theta}°`, false, c);
    }
    parcourir(lireLaScene2({ V: 54, theta: 30, releves: [], lectures: {} }), "scène 2, sans relevé", false, c);
    let simulations = 0;
    for (const [decor] of E.DECORS) for (const [choix] of E.CHOIX[decor].options) {
      const sim = preparerLaScene3(decor, choix); simulations++;
      parcourir([lireLaScene3(sim), dessinDeLaScene3(sim)], `scène 3, ${decor} ${choix}, au départ`, false, c);
      for (let i = 0; i < 20; i++) avancerLaScene3(sim, 0.05);
      parcourir([lireLaScene3(sim), dessinDeLaScene3(sim)], `scène 3, ${decor} ${choix}, après 1 fs`, false, c);
    }
    expect(simulations).toBe(2 + 3 + 4); expect(c.fautes).toEqual([]); expect(c.nombres).toBeGreaterThan(10000);
  }, 60000);
});
