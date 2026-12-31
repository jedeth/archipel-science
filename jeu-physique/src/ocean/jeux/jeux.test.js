/*
  LES DESSINS QUI SE JOUENT : LES ESSAIS (31 décembre 2026)
  =========================================================
  1. LA TABLE : 54 cartes, chacune avec son dessin et son jeu ; chaque jeu dans une famille, une seule.
  2. UN ESSAI PAR CARTE QUI JOUE : on parcourt les états du jeu (chaque bouton, chaque touche tenue, le
     doigt, le temps qui passe) et, pour CHACUN, ce que le jeu demande est un SVG valide, sans « NaN »,
     qui n'appelle que des dégradés présents et ne vise que des éléments du dessin.
  3. LES CALCULS : ceux que la carte annonce.
  4. Le branchement (jouer.js) et la partie (partie.svelte.js).
*/
import { describe, it, expect } from "vitest";
import { flushSync } from "svelte";
import { FAMILLES, jeuDeLaNotion, familleDuJeu, chargerLeJeu } from "./index.js";
import { sauter, cadreDuJeu, boutonsDuDessin, changements, FLECHES } from "./jouer.js";
import { Partie } from "./partie.svelte.js";
import { JEUX_DE_NOTION } from "../jeux-de-notion.js";
import { MAILLES_DE_NOTION } from "../mailles-de-notion.js";
import { DESSINS_DE_NOTION, DEGRADES } from "../dessins-de-notion.js";
import { CARTES_DE_NOTION } from "../cartes-de-notion.js";
import { degradesParNom, identifiantsPortes, dessinAutonome, mettreALaPose } from "../dessin-de-notion.js";
import * as metiers from "./famille-metiers.js";
import * as maths from "./famille-maths.js";
import * as mouvement from "./famille-mouvement.js";
import * as froid from "./famille-froid.js";
import * as ondes from "./famille-ondes.js";
import * as chimie from "./famille-chimie.js";
import * as espace from "./famille-espace.js";

const LES_FAMILLES = { metiers, maths, mouvement, froid, ondes, chimie, espace };
const NOTIONS = Object.keys(JEUX_DE_NOTION);
const carteDe = (notion) => CARTES_DE_NOTION.find((c) => c.illustration === notion);
// Le texte d'une carte, ses espaces insécables rendues ordinaires.
const texteDe = (notion) => { const c = carteDe(notion); return (c.regle + " " + c.resume).replace(/[\u00a0\u202f]/g, " "); };

/** Un hasard qui se répète : les essais donnent toujours le même tirage. */
function hasardFixe(graine = 7) {
  let x = graine;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}

/** Ce qui cloche dans un morceau de SVG lu comme un texte : balises mal fermées, nombres ratés. */
function defautsDuSvg(texte) {
  const defauts = [], pile = [];
  if (/NaN|undefined|Infinity|\[object/.test(texte)) defauts.push("un nombre raté : " + /.{0,40}(NaN|undefined|Infinity|\[object).{0,20}/.exec(texte)[0]);
  for (const m of texte.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^>"])*?)(\/?)>/g)) {
    const [, ferme, nom, attributs, seule] = m;
    if (ferme) { if (pile.pop() !== nom) defauts.push("balise mal fermée : " + nom); }
    else {
      if (!/^(\s+[\w:-]+="[^"<]*")*\s*$/.test(attributs)) defauts.push("attributs mal écrits : <" + nom + attributs.slice(0, 60));
      if (!seule) pile.push(nom);
    }
  }
  if (pile.length) defauts.push("balises restées ouvertes : " + pile.join(", "));
  if (/<(?![/a-zA-Z])/.test(texte)) defauts.push("un « < » perdu");
  return defauts;
}

/** Les éléments du dessin qu'un sélecteur vise, lus dans le texte : [{ dataset }]. */
function trouverDans(texte) {
  return (selecteur) => {
    const m = /^\[data-([a-z-]+)(?:="([^"]*)")?\]/.exec(selecteur);
    if (!m) throw new Error("sélecteur inattendu : " + selecteur);
    const cle = m[1].replace(/-(.)/g, (_, c) => c.toUpperCase());
    return [...texte.matchAll(new RegExp("\\sdata-" + m[1] + '="([^"]*)"', "g"))].filter((t) => m[2] === undefined || t[1] === m[2]).map((t) => ({ dataset: { [cle]: t[1] } }));
  };
}

/** Les états d'un jeu, en largeur : chaque bouton, chaque touche, le doigt, le temps. Au plus 160. */
function etatsDuJeu(jeu, notion) {
  const hasard = hasardFixe(), vus = new Map(), file = [jeu.depart(notion)];
  const voisins = (etat) => {
    const suite = (jeu.choix ?? []).map((c) => jeu.faire(etat, c, hasard));
    for (const t of jeu.touches ?? []) suite.push(t.bascule ? jeu.faire(etat, t.cle, hasard) : jeu.tenir(etat, [t.cle]));
    if (jeu.tenir) suite.push(jeu.tenir(etat, []), jeu.tenir(etat, (jeu.touches ?? []).filter((t) => !t.bascule).map((t) => t.cle)));
    if (jeu.glisser) suite.push(jeu.glisser(etat, 0.7, 0.4), jeu.glisser(etat, -1.9, -0.8));
    if (jeu.avancer && etat.enMarche) suite.push(jeu.avancer(etat, 0.016), jeu.avancer(etat, 0.41), sauter(jeu, etat));
    return suite;
  };
  while (file.length && vus.size < 160) {
    const etat = file.shift(), cle = JSON.stringify(etat);
    if (vus.has(cle)) continue;
    vus.set(cle, etat);
    file.push(...voisins(etat));
  }
  return [...vus.values()];
}

describe("la table des dessins qui se jouent", () => {
  it("54 cartes : 42 jeux et 12 figures qu'on tourne", () => {
    expect(NOTIONS).toHaveLength(54);
    expect(NOTIONS.filter((n) => JEUX_DE_NOTION[n] === "maille")).toHaveLength(12);
    expect(Object.keys(MAILLES_DE_NOTION).sort()).toEqual(NOTIONS.filter((n) => JEUX_DE_NOTION[n] === "maille").sort());
  });
  it("chaque carte qui joue existe, avec son dessin", () => {
    for (const notion of NOTIONS) {
      expect(carteDe(notion), notion).toBeTruthy();
      expect(DESSINS_DE_NOTION[notion], notion).toBeTypeOf("string");
    }
  });
  it("chaque jeu est dans une famille, et une seule ; aucune famille ne porte un jeu sans carte", () => {
    const tous = Object.values(FAMILLES).flat();
    expect(new Set(tous).size).toBe(tous.length);
    expect([...new Set(Object.values(JEUX_DE_NOTION))].sort()).toEqual([...tous].sort());
    for (const [famille, noms] of Object.entries(FAMILLES)) expect(Object.keys(LES_FAMILLES[famille].JEUX).sort(), famille).toEqual([...noms].sort());
  });
  it("une carte sans jeu n'en charge pas", async () => {
    expect(jeuDeLaNotion("proportionnalite")).toBeNull();
    expect(familleDuJeu("inconnu")).toBeNull();
    expect(await chargerLeJeu("proportionnalite")).toBeNull();
    expect(await chargerLeJeu("triangle-du-feu")).toBe(metiers.JEUX.feu);
  });
  it("le jeu de tous les écrans ne porte aucune famille : elles n'arrivent qu'à la demande", async () => {
    const { readFileSync } = await import("node:fs");
    const lire = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
    for (const f of ["./index.js", "./jouer.js", "./partie.svelte.js", "./DessinQuiSeJoue.svelte", "./CommandesDuDessin.svelte", "../../composants/Brique.svelte"]) {
      const importsFixes = [...lire(f).matchAll(/^\s*import\s[^;]*?from\s+"([^"]+)"/gm)].map((m) => m[1]);
      expect(importsFixes.filter((i) => /famille-|scenes-|mailles-de-notion/.test(i)), f).toEqual([]);
    }
    expect([...lire("./index.js").matchAll(/import\("\.\/famille-([a-z]+)\.js"\)/g)].map((m) => m[1]).sort()).toEqual(Object.keys(FAMILLES).sort());
  });
});

describe("un essai par carte qui joue : un SVG valide pour toutes ses valeurs", () => {
  const palette = degradesParNom(DEGRADES);
  for (const notion of NOTIONS) {
    const nom = JEUX_DE_NOTION[notion];
    it(`${notion} (${nom})`, () => {
      const jeu = LES_FAMILLES[familleDuJeu(nom)].JEUX[nom], dessin = DESSINS_DE_NOTION[notion], boutons = boutonsDuDessin(dessin);
      // Les boutons du jeu sont ceux que le dessin dessine, ni plus ni moins.
      expect([...(jeu.choix ?? [])].sort(), "les boutons").toEqual(boutons.map((b) => b.choix).sort());
      for (const b of boutons) expect(b.texte, b.choix).not.toBe("");
      for (const t of jeu.touches ?? []) expect(dessin, t.cle).toContain(`data-touche="${t.cle}"`);
      expect(typeof jeu.titre === "function" ? jeu.titre(notion) : jeu.titre).toMatch(/\S/);
      for (const d of jeu.degrades ?? []) expect(palette, d).toHaveProperty(d);
      // Le dessin posé pour jouer : son cadre, ses dégradés.
      expect(dessinAutonome(dessin, DEGRADES, "p", { avec: jeu.degrades ?? [], cadre: cadreDuJeu(dessin) })).toMatch(/^<svg viewBox="0 0 320 (1[2-9]\d|200)">/);
      const connus = new Set([...identifiantsPortes(dessin), ...Object.keys(palette)]);
      const etats = etatsDuJeu(jeu, notion);
      expect(etats.length).toBeGreaterThan(jeu.choix?.length || jeu.glisser ? 1 : 0);
      for (const etat of etats) {
        const vue = jeu.voir(etat), ou = JSON.stringify(etat).slice(0, 120);
        expect(vue.phrase, ou).toMatch(/\S/);
        expect(vue.phrase, ou).not.toMatch(/NaN|undefined|Infinity/);
        for (const cle of Object.keys(vue.presses)) expect(boutons.map((b) => b.choix).concat((jeu.touches ?? []).map((t) => t.cle)), ou).toContain(cle);
        const ecrit = vue.poses.map(([, quoi]) => (typeof quoi === "function" ? "" : quoi.html ?? "")).join("");
        const tout = dessin + ecrit;
        for (const [selecteur] of vue.poses) expect(trouverDans(tout)(selecteur).length, ou + " " + selecteur).toBeGreaterThan(0);
        for (const [, quoi] of changements(vue.poses, trouverDans(tout))) {
          expect(Object.keys(quoi).filter((k) => !["attr", "style", "texte", "html", "classe"].includes(k)), ou).toEqual([]);
          expect(JSON.stringify([quoi.attr, quoi.style, quoi.texte]), ou).not.toMatch(/NaN|undefined|Infinity/);
          if (quoi.html !== undefined) {
            expect(defautsDuSvg(quoi.html), ou).toEqual([]);
            const portes = new Set(identifiantsPortes(quoi.html));
            for (const m of quoi.html.matchAll(/url\(#([^)]+)\)/g)) expect(portes.has(m[1]) || connus.has(m[1]), ou + " appelle " + m[1]).toBe(true);
            // Ce qu'un jeu appelle hors de son morceau doit être arrivé avec le dessin.
            for (const m of quoi.html.matchAll(/url\(#([^)]+)\)/g)) if (!portes.has(m[1]) && !identifiantsPortes(dessin).includes(m[1])) expect(dessinAutonome(dessin, DEGRADES, "p", { avec: jeu.degrades ?? [] }), m[1]).toContain(`id="p-${m[1]}"`);
          }
        }
      }
    });
  }
});

describe("les calculs sont ceux que la carte annonce", () => {
  const { JEUX: M } = metiers;
  it("le montage qui se maintient : Marche lance, Arrêt gagne, le courant coupé fait oublier", () => {
    expect(metiers.montage(1, ["m"], 0).k).toBe(1);
    expect(metiers.montage(1, [], 1).k).toBe(1);             // il se maintient : sa sortie revient dans OU
    expect(metiers.montage(1, [], 0).k).toBe(0);             // il ne démarre pas seul
    expect(metiers.montage(1, ["m", "a"], 1).k).toBe(0);     // « c'est Arrêt qui gagne »
    expect(metiers.montage(0, ["m"], 1).k).toBe(0);          // sans courant, rien
    expect(texteDe("fonctions-logiques-industrielles")).toMatch(/Arrêt qui gagne/);
    const jeu = M["auto-maintien"];
    let e = jeu.tenir(jeu.depart(), ["m"]); e = jeu.tenir(e, []);
    expect(e.moteur).toBe(1);
    expect(jeu.voir(e).phrase).toMatch(/sa propre sortie revient dans OU/);
    e = jeu.faire(e, "c");                                   // on coupe le secteur, puis on le remet
    expect(jeu.voir(e).phrase).toMatch(/il oublie qu'il tournait/);
    expect(jeu.faire(e, "c").moteur).toBe(0);                // « il ne redémarre pas tout seul »
  });
  it("le tableau : le différentiel coupe pour 30 mA d'écart, le disjoncteur pour trop d'intensité", () => {
    expect(metiers.SITUATIONS.normal.coupe).toBeNull();
    expect(metiers.SITUATIONS.court.coupe).toBe("disjoncteur");
    expect(metiers.SITUATIONS.fuite.coupe).toBe("differentiel");
    expect(metiers.SITUATIONS.deux.coupe).toBeNull();      // un doigt par fil : rien ne coupe
    expect(texteDe("protection-electrique")).toMatch(/30 mA/);
    const jeu = M.tableau;
    let e = jeu.faire(jeu.depart(), "court");
    expect(e.enMarche).toBe(true);
    e = sauter(jeu, e);
    expect(e.coupe).toBe(true);
    expect(sauter(jeu, jeu.faire(jeu.depart(), "deux")).coupe).toBe(false);
  });
  it("l'œil : le divergent corrige le myope, le convergent l'hypermétrope", () => {
    expect(metiers.FOYER.normal.aucun).toBe(metiers.RETINE);
    expect(metiers.FOYER.myope.aucun).toBeLessThan(metiers.RETINE);     // avant la rétine
    expect(metiers.FOYER.myope.div).toBe(metiers.RETINE);
    expect(metiers.FOYER.hyper.aucun).toBeGreaterThan(metiers.RETINE);  // derrière
    expect(metiers.FOYER.hyper.conv).toBe(metiers.RETINE);
    expect(texteDe("defauts-de-l-oeil")).toMatch(/myope converge trop/);
  });
  it("le triangle du feu : un seul côté retiré, et le feu s'éteint", () => {
    const jeu = M.feu, tout = jeu.depart();
    expect(jeu.voir(tout).phrase).toMatch(/ça brûle/);
    for (const cote of jeu.choix) expect(jeu.voir(jeu.faire(tout, cote)).phrase, cote).toMatch(/Le feu s'éteint|Plus assez de chaleur/);
    expect(jeu.voir(jeu.faire(jeu.faire(tout, "chaleur"), "comburant")).phrase).toMatch(/Un seul côté retiré suffisait/);
    expect(jeu.faire(jeu.faire(tout, "chaleur"), "chaleur")).toEqual(tout);
    expect(texteDe("triangle-du-feu")).toMatch(/jamais sur de l'huile/);
  });

  it("la toile : u(n+1) = a × u × (1 − u), et le point fixe de la carte", () => {
    expect(maths.suivant(2.8, 0.1)).toBeCloseTo(0.252, 10);
    let u = 0.1; for (let n = 0; n < 200; n++) u = maths.suivant(2.8, u);
    expect(u).toBeCloseTo(1 - 1 / 2.8, 6);          // « x = 1 − 1/2,8 = 0,643 »
    expect(texteDe("toile-d-araignee")).toContain("0,643");
    const jeu = maths.JEUX.toile; let e = jeu.depart();
    e = jeu.faire(e, "pas");
    expect(e.suite).toEqual([0.1, maths.suivant(2.8, 0.1)]);
    expect(jeu.faire(e, "3.9").suite).toEqual([0.1]);
  });
  it("la marche au hasard : des pas de +1 ou −1, cent d'un coup", () => {
    const jeu = maths.JEUX.marche, hasard = hasardFixe(3);
    let e = jeu.faire(jeu.depart(), "pas", hasard);
    expect(Math.abs(e.pas[1] - e.pas[0])).toBe(1);
    e = jeu.faire(jeu.depart(), "cent", hasard);
    const chemin = e.finies.length ? e.finies[e.finies.length - 1] : e.pas;
    for (let n = 1; n < chemin.length; n++) expect(Math.abs((chemin[n].y ?? chemin[n]) - (chemin[n - 1].y ?? chemin[n - 1]))).toBe(1);
    expect(texteDe("marche-aleatoire")).toMatch(/écart-type √n/);
  });
  it("Monte-Carlo : la part des points dans le quart de disque donne π", () => {
    const jeu = maths.JEUX.points, hasard = hasardFixe(11);
    let e = jeu.depart();
    for (let n = 0; n < 5; n++) e = jeu.faire(e, "1000", hasard);
    expect(e.n).toBe(5000);
    expect(4 * e.dans / e.n).toBeGreaterThan(3.0);
    expect(4 * e.dans / e.n).toBeLessThan(3.28);
    for (let n = 0; n < 9; n++) e = jeu.faire(e, "1000", hasard);
    expect(e.n).toBeLessThanOrEqual(maths.POINTS_AU_PLUS);
    expect(jeu.faire(e, "zero").n).toBe(0);
  });
  it("Brouncker : les rectangles remplissent ln 2", () => {
    expect(maths.rectanglesDeBrouncker(0).rectangles).toEqual([{ a: 1, b: 2, bas: 0, haut: 0.5, etape: 0 }]);
    expect(maths.rectanglesDeBrouncker(0).somme).toBe(0.5);
    expect(maths.rectanglesDeBrouncker(1).somme).toBeCloseTo(1 / 2 + 1 / 12, 12);     // 1/(1×2) + 1/(3×4)
    expect(maths.rectanglesDeBrouncker(2).somme).toBeCloseTo(1 / 2 + 1 / 12 + 1 / 30 + 1 / 56, 12);
    let avant = 0;
    for (let e = 0; e <= maths.ETAPES_DE_BROUNCKER; e++) {
      const { rectangles, somme } = maths.rectanglesDeBrouncker(e);
      expect(rectangles).toHaveLength(2 ** e);
      expect(somme).toBeGreaterThan(avant); expect(somme).toBeLessThan(Math.LN2);
      // Chaque rectangle tient sous la courbe de 1/x.
      for (const r of rectangles) expect(r.haut).toBeLessThanOrEqual(1 / r.b + 1e-12);
      avant = somme;
    }
    expect(Math.LN2 - avant).toBeLessThan(0.002);
  });
  it("les équations dans ℂ : discriminant négatif, deux racines conjuguées", () => {
    for (let k = -3; k <= 6; k++) {
      const r = maths.racinesDe(k);
      expect(r, "c = " + k).toBeTruthy();
      expect(JSON.stringify(r)).not.toMatch(/null|NaN/);
    }
    expect(texteDe("equations-dans-c")).toMatch(/conjuguées/);
  });
  it("les matrices : enchaîner, c'est multiplier, la première faite à droite", () => {
    const { GESTES, produit } = maths, I = [1, 0, 0, 1];
    let M4 = I; for (let n = 0; n < 4; n++) M4 = produit(GESTES.tour, M4);
    expect(M4).toEqual(I);                                   // quatre quarts de tour
    expect(produit(GESTES.miroir, GESTES.miroir)).toEqual(I);
    expect(produit(GESTES.tour, GESTES.miroir)).not.toEqual(produit(GESTES.miroir, GESTES.tour));
    expect(GESTES.tour).toEqual([0, -1, 1, 0]);              // (1 ; 0) va en (0 ; 1)
    expect(texteDe("matrice-transformation")).toMatch(/la première faite étant écrite à droite/);
  });

  it("le train : vue du train qui roule régulièrement, la bille tombe tout droit", () => {
    expect(mouvement.avanceDuWagon(0.5, false)).toBe(73);        // 2 m/s pendant 0,5 s : 1 m
    expect(mouvement.avanceDuWagon(0.5, true)).toBe(36.5);       // il freine : il a moins avancé
    const jeu = mouvement.JEUX.train, x = (etat) => changements(jeu.voir(etat).poses, trouverDans(DESSINS_DE_NOTION["referentiel-galileen"])).filter(([el]) => "bille" in el.dataset).map(([, q]) => Number(q.attr.cx));
    const duTrain = x({ vue: "train", allure: "regulier" }), duQuai = x({ vue: "quai", allure: "regulier" }), freine = x({ vue: "train", allure: "freine" });
    expect(new Set(duTrain).size).toBe(1);                       // une verticale
    expect(new Set(duQuai).size).toBe(duQuai.length);            // une courbe
    expect(Math.max(...freine)).toBeGreaterThan(freine[0]);      // elle part vers l'avant
  });
  it("le virage : v² ÷ R à fournir, μ × g au plus", () => {
    expect(mouvement.ilFaut(50)).toBeCloseTo(3.215, 3);
    expect(mouvement.ilFaut(90)).toBeCloseTo(10.417, 3);
    expect(mouvement.lesPneusDonnent("sec")).toBeCloseTo(7.848, 3);
    expect(mouvement.lesPneusDonnent("mouille")).toBeCloseTo(3.924, 3);
    const jeu = mouvement.JEUX.virage, dit = (v, sol) => jeu.voir({ v, sol }).phrase;
    expect(dit(50, "sec")).toMatch(/tiennent/); expect(dit(70, "sec")).toMatch(/tiennent/); expect(dit(90, "sec")).toMatch(/tout droit/);
    expect(dit(50, "mouille")).toMatch(/tiennent/); expect(dit(70, "mouille")).toMatch(/tout droit/);
    expect(texteDe("adherence")).toMatch(/μ × g/);
  });
  it("le triphasé : 230 V efficaces, 325 V au sommet, et la somme des trois est nulle à tout instant", () => {
    expect(Math.round(230 * Math.SQRT2)).toBe(325);
    expect(texteDe("reseau-triphase")).toMatch(/230 V/);
    for (let a = 0; a < 360; a += 7) {
      const t = mouvement.tensions(a);
      expect(t[0] + t[1] + t[2]).toBe(0);
      for (let i = 0; i < 2; i++) expect(Math.abs(t[i] - 325 * Math.sin((a - 120 * i) * Math.PI / 180))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(t[2] - 325 * Math.sin((a - 240) * Math.PI / 180))).toBeLessThanOrEqual(1.5);
      expect(mouvement.JEUX.triphase.voir({ a, enMarche: false }).poses.find(([s]) => s === "[data-somme]")[1].texte).toMatch(/ = 0$/);
    }
  });
  it("le moteur asynchrone : 1 500 tours pour le champ, le rotor en retard du glissement", () => {
    const jeu = mouvement.JEUX["champ-tournant"], lu = (k, s) => jeu.voir({ champ: 0, rotor: 0, k, enMarche: false }).poses.find(([x]) => x === s)[1].texte;
    expect(lu(1, "[data-rotor-dit]")).toBe("rotor : 1 440");      // 4 % de 1 500 en moins
    expect(lu(2, "[data-rotor-dit]")).toBe("rotor : 1 350");
    expect(lu(1, "[data-gliss]")).toBe("retard : 4 %");
    const e = jeu.avancer({ champ: 0, rotor: 0, k: 2, enMarche: true }, 1);
    expect(e.rotor / e.champ).toBeCloseTo(0.9, 10);
    expect(jeu.avancer({ champ: 0, rotor: 0, k: 0, enMarche: true }, 1).rotor).toBe(150);
  });
  it("la loi de Lenz : la bobine s'oppose à ce qui change", () => {
    expect(mouvement.faceDeLaBobine(true, true)).toBe("N");       // un nord approche : un nord le repousse
    expect(mouvement.faceDeLaBobine(true, false)).toBe("S");      // il s'éloigne : un sud le retient
    expect(mouvement.faceDeLaBobine(false, true)).toBe("S");
    expect(mouvement.faceDeLaBobine(false, false)).toBe("N");
  });
  it("le moteur à quatre temps : quatre courses, deux tours, un seul temps moteur", () => {
    expect([0, 179, 180, 360, 540, 719].map(mouvement.tempsDuMoteur)).toEqual([0, 0, 1, 2, 3, 3]);
    expect(mouvement.piston(0).p).toBeCloseTo(128 - 17 - 46, 6);          // point mort haut
    expect(mouvement.piston(180).p).toBeCloseTo(128 + 17 - 46, 6);        // point mort bas : une course de 34
    const jeu = mouvement.JEUX["quatre-temps"]; let e = jeu.depart(); const vus = [];
    for (let n = 0; n < 4; n++) { vus.push(jeu.voir(e).phrase); e = jeu.faire(e, "temps"); }
    expect(new Set(vus).size).toBe(4);
    expect(vus.filter((p) => /seul temps moteur/.test(p))).toHaveLength(1);
    expect(mouvement.tempsDuMoteur(e.a)).toBe(0);                         // deux tours, et l'on recommence
    expect(texteDe("moteur-a-quatre-temps")).toMatch(/seul temps moteur/);
  });

  it("l'isolant : R = 0,27 + e ÷ 3,5 ; les premiers centimètres comptent le plus", () => {
    expect(froid.resistance(0)).toBe(0.27);
    expect(froid.resistance(14)).toBeCloseTo(4.27, 10);          // λ = 0,035 : 14 cm font 4 m²·K/W
    expect(froid.wattsPerdus(0)).toBe(7410);
    const gains = [5, 10, 15, 20].map((e) => froid.wattsPerdus(e - 5) - froid.wattsPerdus(e));
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
    expect(gains[0]).toBeGreaterThan(10 * gains[3]);
    const jeu = froid.JEUX.isolant;
    expect(jeu.faire({ e: 20 }, "plus")).toEqual({ e: 20 });
    expect(jeu.faire({ e: 0 }, "moins")).toEqual({ e: 0 });
    expect(jeu.voir({ e: 0 }).phrase).toMatch(/10 °C/);
  });
  it("le circuit du froid : quatre organes dans l'ordre, 100 J pris + 50 J de travail = 150 J rendus", () => {
    expect([40, 186, 332, 478].map((s) => froid.lieuDeLaGoutte(s)[2])).toEqual([0, 1, 2, 3]);
    expect(froid.lieuDeLaGoutte(froid.TOUR_DU_CIRCUIT + 40)).toEqual(froid.lieuDeLaGoutte(40));
    const jeu = froid.JEUX.froid; let e = jeu.depart(); const dits = [];
    for (let n = 0; n < 4; n++) { dits.push(jeu.voir(e).phrase); e = jeu.faire(e, "etape"); }
    const joules = dits.join(" ").match(/\d+ J/g).map((j) => parseInt(j, 10));
    expect(joules).toEqual([100, 50, 150]);
    expect(joules[0] + joules[1]).toBe(joules[2]);
    expect(jeu.voir(e).phrase).toBe(dits[0]);
  });
  it("l'évaporateur et le condenseur : la chaleur va du chaud vers le froid", () => {
    expect(froid.coteDuTube("evaporateur")).toBe("frigo");
    expect(froid.coteDuTube("compresseur-et-condenseur")).toBe("cuisine");
    const jeu = froid.JEUX.tube;
    expect(jeu.depart("evaporateur").k).toBe(0);
    expect(jeu.depart("compresseur-et-condenseur").k).toBe(3);
    const dit = (notion, k) => jeu.voir({ k, notion }).phrase;
    expect(dit("evaporateur", 0)).toMatch(/bout très vite/);                 // −20 °C dans un frigo à 5 °C
    expect(dit("evaporateur", 2)).toMatch(/plus chaud que le frigo/);        // 20 °C
    expect(dit("compresseur-et-condenseur", 3)).toMatch(/la chaleur sort/);  // 40 °C dans une cuisine à 25 °C
    expect(dit("compresseur-et-condenseur", 2)).toMatch(/toujours plus chaude/);
  });
  it("le piston : 50 J par la flamme ou par le piston, le même échauffement ; ΔU = W + Q", () => {
    const jeu = froid.JEUX.piston;
    const apres = (...gestes) => gestes.reduce((e, g) => sauter(jeu, jeu.faire(e, g)), sauter(jeu, jeu.depart()));
    const chauffe = apres("chauffer"), serre = apres("comprimer");
    expect([chauffe.q, chauffe.w, serre.q, serre.w]).toEqual([50, 0, 0, 50]);
    expect(chauffe.T).toBeCloseTo(20 + froid.PAS_DE_TEMPERATURE, 6);
    expect(serre.T).toBeCloseTo(chauffe.T, 6);                  // même énergie gagnée, même température
    expect(chauffe.H).toBe(80);                                 // chauffé, le piston est bloqué
    expect(serre.H).toBeLessThan(80);                           // serré, il s'enfonce
    const deux = apres("chauffer", "comprimer"), inverse = apres("comprimer", "chauffer");
    expect(deux.T).toBeCloseTo(inverse.T, 6);                   // l'ordre des gestes ne change pas ΔU
    expect(apres("chauffer", "chauffer", "chauffer", "chauffer").q).toBe(150);   // pas plus de trois gestes
    expect(apres("chauffer", "refaire").T).toBe(20);
    expect(texteDe("energie-interne")).toMatch(/chaleur Q, ou fournir un travail W/);
  });

  it("la fibre : avant 42°, le rayon sort ; au-delà, tout est réfléchi", () => {
    const limite = Math.asin(1 / 1.5) * 180 / Math.PI;          // du verre (1,5) vers l'air
    expect(limite).toBeGreaterThan(41); expect(limite).toBeLessThan(43);
    const jeu = ondes.JEUX.fibre;
    ondes.ANGLES_DE_LA_FIBRE.forEach((angle, k) => expect(jeu.voir({ k }).phrase, angle + "°").toMatch(angle < limite ? /sort/ : /plus rien ne sort|miroir parfait/));
  });
  it("le navire : il se redresse si M est au-dessus de G, il chavire sinon", () => {
    expect(ondes.hauteurDeG(false)).toBeLessThan(ondes.HAUTEUR_DE_M);
    expect(ondes.hauteurDeG(true)).toBeGreaterThan(ondes.HAUTEUR_DE_M);
    const jeu = ondes.JEUX.navire, lache = (haut) => sauter(jeu, jeu.faire(jeu.faire(jeu.depart(), haut ? "haut" : "bas"), "pencher"));
    expect(Math.abs(lache(false).th)).toBeLessThan(2);
    expect(Math.abs(lache(true).th)).toBe(100);
    expect(lache(true).dit).toMatch(/^Chaviré/);
    expect(texteDe("stabilite-du-navire")).toMatch(/métacentre/);
  });
  it("la lueur : la lampe éteinte, le temps passe une minute, puis s'arrête", () => {
    const jeu = ondes.JEUX.lueur; let e = jeu.faire(jeu.depart(), "lampe");
    expect([e.allume, e.enMarche]).toEqual([false, true]);
    for (let n = 0; n < 7 && e.enMarche; n++) e = jeu.avancer(e, 10);
    expect(e.enMarche).toBe(false);
    expect(jeu.faire(e, "lampe")).toEqual({ allume: true, s: 0, enMarche: false });
  });

  it("le microscope à force atomique : la pointe va et vient, la carte se dessine jusqu'où elle est allée", () => {
    const jeu = chimie.JEUX.afm; let e = jeu.faire(jeu.depart(), "marche");
    for (let n = 0; n < 700; n++) { e = jeu.avancer(e, 1 / 60); expect(e.u).toBeGreaterThanOrEqual(0); expect(e.u).toBeLessThanOrEqual(chimie.COURSE_DE_L_AFM); expect(e.vu).toBeGreaterThanOrEqual(e.u); }
    expect(e.vu).toBe(chimie.COURSE_DE_L_AFM);
    expect(jeu.faire({ u: 61, vu: 61, sens: 1, enMarche: false }, "pas").u).toBe(chimie.COURSE_DE_L_AFM);
  });
  it("le tampon : pH = pKa + log(base ÷ acide)", () => {
    const rapport = (pH) => 10 ** (pH - 4.8);
    expect(chimie.PH_DU_TAMPON[3]).toBe(4.8);
    expect(rapport(5.8)).toBeCloseTo(10, 6);                    // « dix fois plus de base : une unité au-dessus »
    expect(rapport(5.3)).toBeCloseTo(3.16, 2);                  // « 3 fois plus »
    expect(rapport(6.8)).toBeCloseTo(100, 4);
    const jeu = chimie.JEUX.tampon, dit = (k) => jeu.voir({ k }).phrase;
    expect(dit(3)).toMatch(/moitié acide, moitié base/);
    expect(dit(2)).toMatch(/3 fois/); expect(dit(4)).toMatch(/3 fois/);
    expect(dit(1)).toMatch(/10 fois/); expect(dit(5)).toMatch(/10 fois/);
    expect(dit(0)).toMatch(/100 fois/); expect(dit(6)).toMatch(/100 fois/);
    expect(texteDe("relation-de-henderson")).toMatch(/Dix fois plus de base : une unité au-dessus/);
  });
  it("les noyaux : à chaque demi-vie, chacun a une chance sur deux ; la loi en prévoit la moitié", () => {
    const jeu = chimie.JEUX.noyaux, hasard = hasardFixe(5); let e = jeu.depart();
    expect(e.histoire).toEqual([100]);
    for (let k = 1; k <= chimie.DEMI_VIES_AU_PLUS; k++) {
      const avant = e; e = jeu.faire(e, "attendre", hasard);
      expect(e.histoire).toHaveLength(k + 1);
      expect(e.histoire[k]).toBe(e.vivants.filter(Boolean).length);
      expect(e.histoire[k]).toBeLessThanOrEqual(avant.histoire[k - 1]);
      e.vivants.forEach((v, i) => { if (v) expect(avant.vivants[i]).toBe(true); });    // un noyau désintégré ne revient pas
    }
    expect(e.histoire[1]).toBeGreaterThan(30); expect(e.histoire[1]).toBeLessThan(70);
    expect(jeu.voir({ vivants: e.vivants, histoire: [100, 48, 26, 12] }).phrase).toContain("La loi en prévoit 12,5.");
    expect(jeu.voir({ vivants: e.vivants, histoire: [100, 48] }).phrase).toContain("Après 1 demi-vie : 48 noyaux. La loi en prévoit 50.");
    expect(jeu.faire(e, "attendre", hasard)).toBe(e);           // six demi-vies au plus
    expect(jeu.faire(e, "refaire").histoire).toEqual([100]);
  });
  it("les molécules et les figures : le doigt les tourne, sans les renverser", () => {
    const m = chimie.JEUX.molecules; let e = m.depart();
    for (let n = 0; n < 20; n++) e = m.glisser(e, 0.3, 0.3);
    expect(e.penche).toBe(1.3);
    expect(e.tour).toBeCloseTo(0.55 + 6, 6);
    const f = espace.JEUX.maille;
    for (const notion of Object.keys(MAILLES_DE_NOTION)) {
      let etat = f.depart(notion);
      expect([etat.tour, etat.penche]).toEqual(MAILLES_DE_NOTION[notion].vue);
      expect(f.voir(etat).phrase).toMatch(/^Glisse sur l/);
      for (let n = 0; n < 20; n++) etat = f.glisser(etat, 0.2, -0.3);
      expect(etat.penche).toBe(-0.2);
      for (let n = 0; n < 20; n++) etat = f.glisser(etat, 0.2, 0.3);
      expect(etat.penche).toBe(1.5);
      // Un tour complet ramène le même dessin.
      const vue = (tour) => espace.dessinDeLaFigure(MAILLES_DE_NOTION[notion], tour, 0.4);
      expect(vue(0.3 + 2 * Math.PI).length, notion).toBe(vue(0.3).length);
    }
  });
});

describe("les lettres d'une figure de l'espace gardent 4 unités de marge en haut (31 décembre 2026)", () => {
  const lettres = (m, tour, penche) => [...espace.dessinDeLaFigure(m, tour, penche).matchAll(/<text[^>]*\sy="([-\d.]+)"[^>]*>([^<]*)</g)].map((t) => [t[2], Number(t[1])]);
  it("à l'ouverture, et sous tous les angles", () => {
    expect(espace.hautDUneLettre(14)).toBe(14.2);          // la hauteur du « z » du dessin fixe corrigé
    for (const [notion, m] of Object.entries(MAILLES_DE_NOTION)) {
      if (m.type !== "espace") continue;
      for (const [nom, y] of lettres(m, m.vue[0], m.vue[1])) expect(y, notion + " « " + nom + " » à l'ouverture").toBeGreaterThanOrEqual(14.2);
      for (let tour = 0; tour < 6.3; tour += 0.7) for (const penche of [-0.2, 0.6, 1.5]) for (const [nom, y] of lettres(m, tour, penche)) expect(y, notion + " « " + nom + " »").toBeGreaterThanOrEqual(11);
    }
  });
  it("le « z » d'intersections-dans-l-espace : 14,2 sur la figure qui tourne comme sur le dessin fixe", () => {
    const m = MAILLES_DE_NOTION["intersections-dans-l-espace"];
    expect(lettres(m, m.vue[0], m.vue[1]).find(([nom]) => nom === "z")[1]).toBe(14.2);
    expect(DESSINS_DE_NOTION["intersections-dans-l-espace"]).toMatch(/y="14\.2"[^>]*>z</);
  });
});

describe("le branchement", () => {
  it("le cadre du dessin joué coupe la bande des boutons dessinés", () => {
    expect(cadreDuJeu('<g data-choix="a"><rect x="4" y="160" width="60" height="32"/><text>un</text></g>')).toBe("0 0 320 158");
    expect(cadreDuJeu('<g data-choix="a"><rect x="250" y="20" width="60" height="32"/></g><g data-choix="b"><rect x="4" y="152" width="9" height="9"/></g>')).toBe("0 0 320 150");
    expect(cadreDuJeu("<circle r=\"3\"/>")).toBe("0 0 320 200");
  });
  it("les boutons se lisent dans le dessin, avec leurs mots", () => {
    expect(boutonsDuDessin(DESSINS_DE_NOTION["triangle-du-feu"]).map((b) => b.texte)).toEqual(["combustible", "air", "chaleur"]);
    expect(boutonsDuDessin(DESSINS_DE_NOTION["protection-electrique"])[1].texte).toBe("court-circuit");
    expect(boutonsDuDessin(DESSINS_DE_NOTION["defauts-de-l-oeil"]).map((b) => b.groupe)).toEqual(["oeil", "oeil", "oeil", "verre", "verre", "verre"]);
    expect(boutonsDuDessin(DESSINS_DE_NOTION["reseau-triphase"]).map((b) => b.aUnMot)).toEqual([true, false]);
    expect(boutonsDuDessin(DESSINS_DE_NOTION["amines-amides"])).toEqual([]);
  });
  it("ce qu'un jeu écrit prend les identifiants de sa pose", () => {
    expect(mettreALaPose('<path id="a" style="fill:url(#p-boule)"/><animate attributeName="r"/>', "b7", { sansAnimation: true })).toBe('<path id="b7-a" style="fill:url(#b7-p-boule)"/>');
  });
  it("moins d'animations : « sauter » montre le résultat et arrête", () => {
    const jeu = mouvement.JEUX.triphase, e = sauter(jeu, { a: 40, enMarche: true });
    expect(e.enMarche).toBe(false);
    expect(e.a).toBeCloseTo(100, 6);                           // une seconde à 60° par seconde
    expect(sauter(jeu, { a: 40, enMarche: false })).toEqual({ a: 40, enMarche: false });
    expect(Object.keys(FLECHES)).toHaveLength(4);
  });
  it("une partie : elle attend son jeu, joue, et n'écrit rien nulle part", async () => {
    const partie = new Partie("reseau-triphase", false);
    expect(partie.prete).toBe(false);
    partie.faire("marche");                                     // avant l'arrivée du jeu : sans effet, sans erreur
    await partie.arrivee; flushSync();
    expect(partie.prete).toBe(true);
    expect(partie.enMarche).toBe(false);
    partie.faire("marche");
    expect(partie.enMarche).toBe(true);
    const a = partie.etat.a; partie.avancer(0.5);
    expect(partie.etat.a).toBeCloseTo(a + 30, 6);
    partie.faire("marche"); partie.avancer(0.5);
    expect(partie.etat.a).toBeCloseTo(a + 30, 6);              // arrêtée, le temps ne compte plus
    expect(Object.keys(partie.vue).sort()).toEqual(["phrase", "poses", "presses"]);
  });
  it("une partie, à qui demande moins d'animations : jamais en marche", async () => {
    const piston = new Partie("energie-interne", true); await piston.arrivee;
    expect(piston.enMarche).toBe(false);                        // les grains ne bougent pas seuls
    piston.faire("chauffer");
    expect(piston.enMarche).toBe(false);
    expect(piston.etat.q).toBe(50);
    const triphase = new Partie("reseau-triphase", true); await triphase.arrivee;
    triphase.faire("marche");
    expect([triphase.enMarche, triphase.etat.a]).toEqual([false, 100]);
  });
  it("une partie : les touches tenues, d'où qu'elles viennent", async () => {
    const partie = new Partie("fonctions-logiques-industrielles", false); await partie.arrivee;
    partie.appuyer("doigt-1", "m"); partie.appuyer("clavier-m", "m");
    partie.lacher("doigt-1");
    expect(partie.etat.tenues).toEqual(["m"]);                  // le clavier tient encore
    partie.lacher("clavier-m");
    expect(partie.etat.tenues).toEqual([]);
    expect(partie.etat.moteur).toBe(1);                         // il se maintient
    partie.appuyer("doigt-2", "a"); partie.lacher("doigt-2");
    expect(partie.etat.moteur).toBe(0);
    partie.faire("c");                                          // le secteur
    expect(partie.vue.presses.c).toBe(false);
  });
  it("une partie dont la famille n'arrive pas : la carte garde son dessin fixe", async () => {
    const partie = new Partie("triangle-du-feu", false, { charger: () => Promise.reject(new Error("hors ligne")) });
    await partie.arrivee;
    expect([partie.prete, partie.echec]).toEqual([false, true]);
    partie.faire("chaleur"); partie.glisser(1, 1); partie.avancer(1);
  });
});
