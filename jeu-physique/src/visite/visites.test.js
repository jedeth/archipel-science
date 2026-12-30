/*
  CE QU'UNE VISITE DIT (tranche T2 de la visite guidée, 30/12/2026).

  L'essai le plus important de ce fichier est le premier : CHAQUE ADRESSE d'un arrêt doit passer le
  reconnaisseur. C'est l'essai que l'approche A — « un arrêt nomme un geste du code » — ne
  permettait pas : « voirLaCarte » n'est pas une chaîne qu'on peut vérifier, « #ocean-ile-parts »
  si. Sans lui, un remaniement d'écran casserait les arrêts en silence.

  Il vit ici, dans les essais du jeu, et non dans ceux de commun/ : le reconnaisseur remonte
  jusqu'au catalogue de l'océan et aux chapitres, dont certains passent par le lecteur de YAML de
  Vite. Le node --test de commun/ ne saurait pas les charger.
*/
import { describe, it, expect } from "vitest";
import { estUneAdresseDeVisite } from "./adresses.js";
import { VISITES, arretsDeLaVisite } from "../../../commun/visites.js";
import { NOUVEAUTES, visiteDesNouveautes, visiteDesCles, PLAFOND_DES_ARRETS } from "../../../commun/nouveautes.js";

describe("les arrêts mènent quelque part", () => {
  it("chaque adresse des visites écrites à la main passe le reconnaisseur", () => {
    for (const visite of VISITES) {
      for (const arret of visite.arrets) {
        // Le dernier arrêt du tour est la page du parent : un lien, pas une adresse du jeu.
        if (arret.adresse === null) continue;
        expect(estUneAdresseDeVisite(arret.adresse), `${visite.cle} → ${arret.adresse}`).toBe(true);
      }
    }
  });

  it("chaque adresse des nouveautés passe le reconnaisseur", () => {
    for (const entree of NOUVEAUTES) {
      expect(estUneAdresseDeVisite(entree.adresse), `${entree.cle} → ${entree.adresse}`).toBe(true);
    }
  });

  it("un arrêt porte toujours un champ « lien », à NULL quand il ne sort pas du jeu", () => {
    /*
      LE DÉFAUT QUE CET ESSAI EMPÊCHE DE REVENIR (trouvé le 30/12 par une capture du banc, pas par
      un essai). Le bandeau choisit entre « Suivant ▸ » et un lien par « arret.lien !== null ».
      Les entrées de nouveautés n'avaient PAS de champ « lien » : undefined n'est pas null, et le
      bandeau affichait donc « Y aller ▸ » — un lien vers nulle part — sur chaque arrêt de la
      visite des nouveautés. Le champ est désormais toujours là, et le bandeau s'en défend aussi.
    */
    const tous = [...VISITES.flatMap((v) => v.arrets), ...NOUVEAUTES];
    for (const arret of tous) {
      expect(arret, JSON.stringify(arret)).toHaveProperty("lien");
      expect(arret.lien === null || typeof arret.lien === "string").toBe(true);
    }
    for (const entree of NOUVEAUTES) expect(entree.lien, entree.cle).toBe(null);
  });

  it("un arrêt porte toujours un champ « cible », vide dans cette version", () => {
    // Décision 8 : un arrêt POSE LE DÉCOR, il ne montre pas du doigt. La place du halo est
    // réservée dès maintenant pour qu'il s'ajoute un jour sans rien reprendre ailleurs.
    const tous = [...VISITES.flatMap((v) => v.arrets), ...NOUVEAUTES];
    expect(tous.length).toBeGreaterThan(0);
    for (const arret of tous) expect(arret.cible, JSON.stringify(arret)).toBe(null);
  });

  it("chaque clé de nouveauté est unique : c'est elle que le repère garde comme vue", () => {
    const cles = NOUVEAUTES.map((n) => n.cle);
    expect(new Set(cles).size).toBe(cles.length);
  });
});

describe("le tour du propriétaire", () => {
  it("existe, et c'est la seule visite écrite pour commencer", () => {
    expect(VISITES.map((v) => v.cle)).toEqual(["tour"]);
  });

  it("finit sur la page du parent, par un lien", () => {
    const arrets = arretsDeLaVisite("tour");
    const dernier = arrets[arrets.length - 1];
    expect(dernier.adresse).toBe(null);
    expect(dernier.lien).toBe("/parent");
  });

  it("compte trois ou quatre arrêts, pas davantage", () => {
    // Décision 7 : des visites COURTES, trois ou quatre arrêts, à choisir selon qui est en face.
    const arrets = arretsDeLaVisite("tour");
    expect(arrets.length).toBeGreaterThanOrEqual(3);
    expect(arrets.length).toBeLessThanOrEqual(4);
  });

  it("ne connaît pas de visite inventée", () => {
    expect(arretsDeLaVisite("celle-qui-n-existe-pas")).toEqual([]);
  });
});

describe("la visite des nouveautés, qui n'est écrite nulle part", () => {
  const entree = (cle, date) => ({ cle, date, phrase: `Nouveauté ${cle}.`, adresse: "#portes", cible: null });

  it("ne garde que ce que le repère n'a pas marqué vu", () => {
    const toutes = [entree("a", "2026-12-01"), entree("b", "2026-12-02"), entree("c", "2026-12-03")];
    expect(visiteDesNouveautes(toutes, ["b"]).arrets.map((a) => a.cle)).toEqual(["c", "a"]);
  });

  it("affiche une entrée jamais marquée vue QUELLE QUE SOIT SA DATE", () => {
    // LE DÉFAUT QUE CELA ÉVITE (relecture du 28/12) : avec un repère qui serait une date, une
    // branche poussée le 27 et fusionnée le 2 janvier, alors qu'une mise en ligne a eu lieu le 28,
    // naîtrait DÉJÀ VUE et ne s'afficherait jamais. Or personne ne repassera derrière.
    const vieille = entree("tres-vieille", "2020-01-01");
    expect(visiteDesNouveautes([vieille], []).arrets.map((a) => a.cle)).toEqual(["tres-vieille"]);
  });

  it("ne donne aucun arrêt quand tout est vu : la porte n'apparaît pas", () => {
    const toutes = [entree("a", "2026-12-01"), entree("b", "2026-12-02")];
    expect(visiteDesNouveautes(toutes, ["a", "b"]).arrets).toEqual([]);
  });

  it("s'arrête à quatre arrêts, les plus récents, et dit combien restent", () => {
    // Après trois semaines sans mise en ligne, la visite fabriquée en compterait quinze.
    const toutes = Array.from({ length: 7 }, (_, i) => entree(`n${i}`, `2026-12-0${i + 1}`));
    const visite = visiteDesNouveautes(toutes, []);
    expect(visite.arrets).toHaveLength(PLAFOND_DES_ARRETS);
    expect(visite.arrets.map((a) => a.cle)).toEqual(["n6", "n5", "n4", "n3"]);
    expect(visite.restent).toBe(3);
    // Les trois qui restent ne sont pas marquées vues : elles reviendront.
    expect(visite.arrets[visite.arrets.length - 1].phrase).toMatch(/3/);
  });

  it("ne dit rien de ce qui reste quand rien ne reste", () => {
    const visite = visiteDesNouveautes([entree("a", "2026-12-01")], []);
    expect(visite.restent).toBe(0);
    expect(visite.arrets[0].phrase).toBe("Nouveauté a.");
  });
});

describe("la visite que la note du navigateur demande", () => {
  // LA NOTE NE DIT PAS CE QUI EST VU, ELLE DIT CE QU'IL FAUT MONTRER. C'est la page du parent qui
  // a fait le tri, avec le repère ; le jeu, lui, ne connaît pas le repère et ne le connaîtra
  // jamais pour un compte élève comme `test`. Il se contente donc de retrouver ces clés.
  const entree = (cle, date) => ({ cle, date, phrase: `Nouveauté ${cle}.`, adresse: "#portes", cible: null });
  const TOUTES = [entree("a", "2026-12-01"), entree("b", "2026-12-02"), entree("c", "2026-12-03")];

  it("retrouve les arrêts des clés demandées, la plus récente d’abord", () => {
    expect(visiteDesCles(TOUTES, ["a", "c"]).arrets.map((a) => a.cle)).toEqual(["c", "a"]);
  });

  it("IGNORE une clé qu’elle ne connaît pas, sans rien casser", () => {
    // Le cas réel : une note posée par une page du parent plus récente que le jeu servi — la copie
    // hors ligne garde l'ancien jeu jusqu'à la fermeture des pages. Une clé inconnue ne doit pas
    // faire tomber le jeu, ni fabriquer un arrêt vide.
    expect(visiteDesCles(TOUTES, ["b", "pas-encore-dans-ce-jeu"]).arrets.map((a) => a.cle)).toEqual(["b"]);
    expect(visiteDesCles(TOUTES, ["rien-du-tout"]).arrets).toEqual([]);
  });

  it("s’arrête au même plafond que la visite fabriquée", () => {
    const sept = Array.from({ length: 7 }, (_, i) => entree(`n${i}`, `2026-12-0${i + 1}`));
    const visite = visiteDesCles(sept, sept.map((n) => n.cle));
    expect(visite.arrets).toHaveLength(PLAFOND_DES_ARRETS);
    expect(visite.restent).toBe(3);
  });
});
