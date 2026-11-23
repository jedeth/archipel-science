/*
  LES TESTS DE LA PAGE DE CALCUL
  ==============================
  Pour les lancer : npm test
*/
import { describe, it, expect } from "vitest";
import {
  CLE_DE_LA_PAGE,
  pageVide,
  avecUneLigne,
  avecCetteEtape,
  avecCetteFeuille,
  lireLaPage,
  ecrireLaPage,
} from "./page.js";

// Un faux carnet, qui range ses textes dans un simple objet : il remplace le
// localStorage du navigateur, que les tests n'ont pas.
function fauxCarnet(contenu = {}) {
  return {
    contenu: contenu,
    getItem(cle) { return cle in this.contenu ? this.contenu[cle] : null; },
    setItem(cle, texte) { this.contenu[cle] = texte; },
    removeItem(cle) { delete this.contenu[cle]; },
  };
}

const LIGNE = { cle: "image-0", texte: "Image 0 : 5,00 cm", origine: "lue" };

describe("écrire sur la page", () => {
  it("une page neuve n'a ni étape ni ligne", () => {
    expect(pageVide()).toEqual({ etape: null, lignes: [] });
  });

  it("ajoute une ligne au bout, sans toucher à l'ancienne page", () => {
    const avant = pageVide();
    const apres = avecUneLigne(avant, LIGNE);
    expect(apres.lignes).toEqual([LIGNE]);
    expect(avant.lignes).toEqual([]);
  });

  it("remplace une ligne de même clé, à la même place", () => {
    let page = avecUneLigne(pageVide(), LIGNE);
    page = avecUneLigne(page, { cle: "image-1", texte: "Image 1 : 4,75 cm", origine: "lue" });
    page = avecUneLigne(page, { cle: "image-0", texte: "Image 0 : 5,0 cm", origine: "lue" });
    expect(page.lignes.length).toBe(2);
    expect(page.lignes[0].texte).toBe("Image 0 : 5,0 cm");
  });

  it("retient l'étape", () => {
    expect(avecCetteEtape(pageVide(), "mesure").etape).toBe("mesure");
  });
});

describe("ranger la page dans le carnet de l'appareil", () => {
  it("relit ce qui a été rangé", () => {
    const carnet = fauxCarnet();
    const page = avecCetteEtape(avecUneLigne(pageVide(), LIGNE), "page");
    expect(ecrireLaPage(carnet, "a1", page)).toBe(true);
    expect(lireLaPage(carnet, "a1")).toEqual(page);
  });

  it("range chaque station sous son nom", () => {
    const carnet = fauxCarnet();
    ecrireLaPage(carnet, "a1", avecCetteEtape(pageVide(), "pari"));
    expect(Object.keys(carnet.contenu)).toEqual([CLE_DE_LA_PAGE + "a1"]);
    expect(lireLaPage(carnet, "d0")).toEqual(pageVide());
  });

  it("efface le rangement quand la page redevient vide", () => {
    const carnet = fauxCarnet();
    ecrireLaPage(carnet, "a1", avecCetteEtape(pageVide(), "pari"));
    ecrireLaPage(carnet, "a1", pageVide());
    expect(Object.keys(carnet.contenu)).toEqual([]);
  });

  it("rend une page vide si le carnet est interdit", () => {
    expect(lireLaPage(null, "a1")).toEqual(pageVide());
    expect(ecrireLaPage(null, "a1", pageVide())).toBe(false);
  });

  it("rend une page vide si le texte rangé est abîmé ou mal formé", () => {
    expect(lireLaPage(fauxCarnet({ [CLE_DE_LA_PAGE + "a1"]: "{pas du json" }), "a1")).toEqual(pageVide());
    expect(lireLaPage(fauxCarnet({ [CLE_DE_LA_PAGE + "a1"]: '{"etape":3,"lignes":[]}' }), "a1")).toEqual(pageVide());
    const origineInconnue = '{"etape":null,"lignes":[{"cle":"a","texte":"b","origine":"devinee"}]}';
    expect(lireLaPage(fauxCarnet({ [CLE_DE_LA_PAGE + "a1"]: origineInconnue }), "a1")).toEqual(pageVide());
  });

  it("garde la feuille de tableur, et la relit", () => {
    const carnet = fauxCarnet();
    const page = avecCetteFeuille(pageVide(), { B2: "5", C2: "=(B3-B2)/0,05" });
    ecrireLaPage(carnet, "a1", page);
    expect(lireLaPage(carnet, "a1").feuille).toEqual({ B2: "5", C2: "=(B3-B2)/0,05" });
  });

  it("refuse une feuille mal formée", () => {
    const mauvaise = '{"etape":null,"lignes":[],"feuille":{"B2":5}}';      // 5 n'est pas un texte
    expect(lireLaPage(fauxCarnet({ [CLE_DE_LA_PAGE + "a1"]: mauvaise }), "a1")).toEqual(pageVide());
  });

  it("ne plante pas si le carnet refuse d'écrire", () => {
    const plein = { getItem() { return null; }, setItem() { throw new Error("plein"); }, removeItem() {} };
    expect(ecrireLaPage(plein, "a1", avecCetteEtape(pageVide(), "pari"))).toBe(false);
  });
});
