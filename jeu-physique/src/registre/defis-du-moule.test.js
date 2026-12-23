// Vérifie le pont entre les fiches du moule et le registre des cartes validées.
import { describe, it, expect } from "vitest";
import { DEFIS_DU_MOULE, MONDES_GELES, defiDeLaFiche, fondDeLaFigure, sceneDeLAtelier } from "./defis-du-moule.js";
import { MACHINES } from "../ateliers/mondes/fonctions.js";
import { ETAPES as BOITE } from "../episodes/moule/contenus/boite.js";
import { DEFIS } from "./defis.js";
import { ETAPES_DU_MOULE } from "../episodes/moule/moule.js";
import { fondsDesCartes } from "./fonds.js";
import { empreinteDuFond } from "./registre.js";

describe("le défi des étapes du moule", () => {
  it("chaque étape du moule a son défi déclaré, et aucune autre", () => {
    expect(Object.keys(DEFIS_DU_MOULE).sort()).toEqual([...ETAPES_DU_MOULE].sort());
    for (const nom of ETAPES_DU_MOULE) expect(DEFIS[nom], nom).toBe(DEFIS_DU_MOULE[nom]);
  });

  it("le défi fait sur mesure du « verre retourné » reste le sien", () => {
    expect(Object.keys(DEFIS.air1)).toContain("verre");
    expect(Object.hasOwn(DEFIS_DU_MOULE, "air1")).toBe(false);
  });

  it("les cent quatre étapes du moule et le verre retourné peuvent être validés", () => {
    const pretes = fondsDesCartes().filter((carte) => carte.famille === "ocean" && carte.manque === null);
    expect(pretes).toHaveLength(351);   // 351 avec les cinq étapes du Courant qui tourne (22 décembre 2026) ; 346 avec chaud9, circuit11 et charges1, la fin de P5 et l'île des charges (19 décembre 2026) ; 343 avec les sept étapes de P3, l'algèbre et les probabilités (19 décembre 2026) ; 336 avec douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, la chimie de première, jouables (P4b, 18 décembre 2026) ; 329 avec tableau11 et carbone2 à carbone5, la chimie de première, jouables (P4a, 18 décembre 2026) ; 324 avec roue2 à roue7, la trigonométrie de première, jouables (P2, 17 décembre 2026) ; 318 avec pente3 à pente6 et chute6, la dérivation de première, jouables (P1, 17 décembre 2026) ; 313 avec sondage11 et chou13, les derniers manques de la 3e (15 décembre 2026) ; 311 avec balance12, la notion d'identité de 4e (15 décembre 2026) ; 310 avec chaud16 et tambour8, la 6e en physique-chimie (15 décembre 2026) ; 308 avec ciel14, tri15 et chou12, la 6e en physique-chimie (15 décembre 2026) ; 305 avec parts9, parts10, briques9 et geants11, la 6e (15 décembre 2026) ; 301 avec ciel13, pousser12 et rayon15, la physique de 5e ; 298 avec compas14 à compas16 ; 295 avec chaud15 (14 décembre 2026, la nuit) ; 173, puis boite1 et boite2, les premières du lycée (8 décembre 2026), puis les sept autres, puis sept de seconde sur d'autres îles, puis les huit du lot 5 (9 décembre), puis sondage6, sondage7 et roue1 le 14 décembre 2026, puis python2 à python6 et robot8 le même jour, puis tresor4, tresor5, tresor6 et compas10 le même jour, puis geants9, des12 et compas13 le même jour, puis tri12, ciel12 et chaud14 le même jour, puis circuit12, de seconde, le même jour, puis compas7, compas8, compas9, plein7 et plein9, pour la 4e, le même jour, puis tableau3, rouille5, tambour1 et tambour6 le 14 décembre 2026, puis tableau1, tableau2, tableau4, tableau5 et tableau6 le même jour, puis douzaine1, vite2 et carbone1 le même jour, puis circuit13 le même jour, puis chute11 le même jour, puis chaud13 le même jour, puis coeur9 et coeur10 le même jour, puis tambour2, tambour3, tambour4, tambour5 et tambour7 le même jour, puis rayon9, rayon10, rayon11 et rayon14 le même jour, puis tableau7 à tableau10 le même jour, puis douzaine2 à douzaine6 et douzaine9 le même jour, puis maquette1 à maquette6, l'île neuve de l'espace, le même jour, puis maquette1, le même jour, puis balance10, balance11, geants10, sondage10, robot13 et tresor13, six talons de seconde, le même jour, puis chute12, circuit14, tri13 et carbone12, des talons de physique-chimie, le 14 décembre 2026, puis rouille1 à rouille4, compas11 et plein8, les six étapes du collège hors parcours, le même jour, puis chou3 à chou6, le pH au collège, le même jour, puis boule2 à boule4, la croissance exponentielle au collège, le même jour, puis escaliers6, la suite géométrique, le même jour, puis pente1 et pente2, les premières étapes de « La pente », le même jour, puis robot6, robot7 et tresor3, trois étapes du collège qui manquaient, le même jour, puis tri14, l'étape neuve du dernier talon du cycle 4, le même jour
  });

  it("un défi ne garde que des données : ni dessin, ni couleur", () => {
    for (const [nom, defi] of Object.entries(DEFIS_DU_MOULE)) {
      const texte = JSON.stringify(defi);
      expect(texte, nom).not.toContain("<rect");
      expect(texte, nom).not.toContain("<path");
      expect(texte, nom).not.toContain('"classe"');
      expect(Object.keys(defi), nom).toEqual(["accroche", "figure", "pari", "defis"]);
      // Trois défis ; quatre au plus, par exception (geants6, décidé par Jérôme le 23/12/2026).
      expect([3, 4], nom).toContain(defi.defis.length);
    }
  });

  it("d'un dessin libre, on ne garde que la description", () => {
    expect(fondDeLaFigure({ type: "dessin", vue: [300, 190], alt: "Un immeuble", svg: "<rect/>" })).toEqual({ type: "dessin", alt: "Un immeuble" });
    expect(fondDeLaFigure({ type: "film", vue: [300, 250], alt: "Une bille tombe", images: ["<circle/>", "<circle/>"] })).toEqual({ type: "film", alt: "Une bille tombe" });
    expect(fondDeLaFigure(null)).toBeNull();
    expect(fondDeLaFigure(undefined)).toBeNull();
  });

  it("d'une figure à nombres, on garde les nombres et les textes, pas les couleurs", () => {
    const droite = { type: "droite", de: -3, a: 2, pas: 1, marques: [{ x: -2, texte: "la voiture", classe: "rouge" }], alt: "Une droite" };
    expect(fondDeLaFigure(droite)).toEqual({ type: "droite", de: -3, a: 2, pas: 1, marques: [{ x: -2, texte: "la voiture" }], alt: "Une droite" });
    // La figure de départ n'est pas abîmée.
    expect(droite.marques[0].classe).toBe("rouge");
  });

  it("redessiner une scène ou réécrire une explication ne change pas l'empreinte, changer une réponse la change", () => {
    const fiche = {
      accroche: ["Une question ?"],
      figure: { type: "dessin", vue: [300, 190], alt: "Un dessin", svg: "<rect/>" },
      pari: { reponses: [{ id: "a", texte: "Oui" }, { id: "b", texte: "Non" }, { id: "c", texte: "Ça dépend" }], bonne: "a", relectures: { a: "A", b: "B", c: "C" } },
      gestes: [{ bouton: "Voir", figure: null, texte: "On regarde." }],
      defis: [
        { type: "nombre", consigne: "Combien ?", attendu: 3, reussi: "Oui.", rate: "Compte encore." },
        { type: "choix", consigne: "Lequel ?", figure: { type: "dessin", vue: [200, 100], alt: "Deux verres", svg: "<circle/>" }, reponses: [{ id: "a", texte: "Le premier" }, { id: "b", texte: "Le second" }], bonne: "b", relectures: { a: "A", b: "B" } },
        { type: "nombre", consigne: "Et là ?", attendu: 5, reussi: "Oui.", rate: "Regarde." },
      ],
      mots: [{ mot: "Mot", texte: "Sa phrase." }],
    };
    const empreinte = empreinteDuFond(defiDeLaFiche(fiche));
    const redessinee = { ...fiche, figure: { ...fiche.figure, svg: "<circle/>", vue: [320, 200] }, gestes: [{ bouton: "Regarder", figure: null, texte: "Autre explication." }], mots: [] };
    expect(empreinteDuFond(defiDeLaFiche(redessinee))).toBe(empreinte);
    const changee = { ...fiche, pari: { ...fiche.pari, bonne: "b" } };
    expect(empreinteDuFond(defiDeLaFiche(changee))).not.toBe(empreinte);
    const autreAttendu = { ...fiche, defis: [{ ...fiche.defis[0], attendu: 4 }, fiche.defis[1], fiche.defis[2]] };
    expect(empreinteDuFond(defiDeLaFiche(autreAttendu))).not.toBe(empreinte);
  });
});

describe("la scène d'un atelier gelé (12 décembre 2026)", () => {
  it("quatre mondes sont gelés : les fonctions, puis les réels, la balance et la logique", () => {
    expect(MONDES_GELES).toEqual(["fonctions", "reels", "balance", "logique"]);
  });

  it("garde ce que dit le compteur à chaque cran : la boîte A rend 21 pour 10", () => {
    const scene = DEFIS_DU_MOULE.boite1.defis[0].figure.scene;
    expect(scene).toHaveLength(1);                          // pas de réglage : une seule combinaison
    expect(scene[0].choix).toEqual({});
    expect(scene[0].toujours).toEqual(["la boîte est fermée", "0 essai"]);
    expect(scene[0].crans).toHaveLength(25);                // de −2 à 10, de demi en demi
    expect(scene[0].crans[0]).toBe("f(−2) = −3");
    expect(scene[0].crans).toContain("f(10) = 21");
  });

  it("une combinaison par valeur de réglage : sans loupe, loupe × 10, loupe × 100", () => {
    const scene = DEFIS_DU_MOULE.boite3.defis[2].figure.scene;
    expect(scene.map((c) => c.choix)).toEqual([{ loupe: 0 }, { loupe: 1 }, { loupe: 2 }]);
    expect(scene.map((c) => c.crans.length)).toEqual([41, 11, 11]);
  });

  it("changer la recette d'une machine change l'empreinte de la carte", () => {
    const avant = empreinteDuFond(defiDeLaFiche(BOITE.boite1));
    const recette = MACHINES[1].f;
    try {
      MACHINES[1].f = (x) => 2 * x + 3;
      expect(empreinteDuFond(defiDeLaFiche(BOITE.boite1))).not.toBe(avant);
    } finally {
      MACHINES[1].f = recette;
    }
    expect(empreinteDuFond(defiDeLaFiche(BOITE.boite1))).toBe(avant);
  });

  it("un atelier d'un monde qui n'est pas gelé garde l'ancienne règle : sa figure seule", () => {
    const circuit = Object.values(DEFIS_DU_MOULE).flatMap((d) => [d.figure, ...d.defis.map((x) => x.figure)])
      .find((f) => f?.type === "atelier" && f.monde === "circuit");
    expect(circuit).toBeDefined();
    expect(Object.hasOwn(circuit, "scene")).toBe(false);
  });

  // La semaine 2 de la découverte (12 décembre 2026) : sept étapes de seconde, trois mondes de plus.
  it("les réels : la loupe du bord 3 a sa scène, de près puis de très près, et 3 reste dehors", () => {
    const scene = DEFIS_DU_MOULE.zero8.defis[2].figure.scene;
    expect(scene.map((c) => c.choix)).toEqual([{ zoom: 0 }, { zoom: 1 }, { zoom: 2 }]);
    expect(scene.map((c) => c.crans.length)).toEqual([21, 25, 26]);
    expect(scene[0].toujours).toEqual(["[−2 ; 3[ : −2 ≤ x < 3"]);
    expect(scene[2].crans.at(-1)).toBe("x = 3,005 · hors de [−2 ; 3[");
  });

  it("la balance : x² = 9 se redresse en −3 et en 3, et nulle part ailleurs", () => {
    const scene = DEFIS_DU_MOULE.balance8.defis[0].figure.scene;
    expect(scene[0].toujours).toEqual(["x² = 9"]);
    expect(scene[0].crans).toHaveLength(17);                // de −4 à 4, de demi en demi
    expect(scene[0].crans.filter((l) => l.endsWith("la balance est droite"))).toEqual([
      "x = −3 : (−3)² = 9 · la balance est droite", "x = 3 : 3² = 9 · la balance est droite",
    ]);
  });

  it("la logique : n² + n + 41 tombe en n = 40, et la scène le garde", () => {
    const scene = DEFIS_DU_MOULE.robot12.defis[2].figure.scene;
    expect(scene[0].crans).toHaveLength(46);                // les entiers de 0 à 45
    expect(scene[0].crans[40]).toBe("40² + 40 + 41 = 1\u202f681 = 41 × 41");   // une espace fine entre les milliers
  });

  it("un monde sans crans ne peut pas être gelé", () => {
    const sansCrans = { essai: { valeurs: {}, regler: (d) => d, mesures: () => ({ lignes: ["?"] }) } };
    expect(() => sceneDeLAtelier({ type: "atelier", monde: "essai", essai: { mode: "a" } }, sansCrans)).toThrow(/crans/);
  });
});
