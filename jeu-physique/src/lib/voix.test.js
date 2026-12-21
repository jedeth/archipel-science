/*
  Les essais de la voix (V2-J, 21 décembre 2026) : les formules dites en mots, et le lecteur branché
  sur une fausse synthèse vocale (aucun son ici : on regarde ce qu'il demande à la synthèse).
*/
import { describe, it, expect } from "vitest";
import { creerLaVoix, choisirLaVoix, formuleEnMots, texteALire, VITESSE } from "./voix.js";

// Une fausse synthèse vocale : elle note ce qu'on lui fait dire, et « parle » jusqu'à ce qu'on
// termine la lecture (terminer()) ou qu'on la coupe (cancel). Comme Chrome, un cancel() ne
// prévient pas toujours : ici, jamais (le lecteur doit le dire lui-même).
function fausseSynthese(voix = [{ name: "Hortense", lang: "fr-FR", localService: true }]) {
  const ecouteurs = new Set();
  const synthese = {
    dits: [],
    coupures: 0,
    voix,
    enCours: null,
    get speaking() { return synthese.enCours !== null; },
    pending: false,
    getVoices: () => synthese.voix,
    speak(enonce) { synthese.dits.push(enonce); synthese.enCours = enonce; },
    cancel() { synthese.coupures += 1; synthese.enCours = null; },
    terminer() { const e = synthese.enCours; synthese.enCours = null; e?.onend?.(); },
    addEventListener: (nom, f) => nom === "voiceschanged" && ecouteurs.add(f),
    removeEventListener: (nom, f) => ecouteurs.delete(f),
    changerLesVoix(nouvelles) { synthese.voix = nouvelles; for (const f of ecouteurs) f(); },
    ecouteurs,
  };
  return synthese;
}
class FauxEnonce { constructor(texte) { this.text = texte; } }
const environnement = (synthese) => ({ speechSynthesis: synthese, SpeechSynthesisUtterance: FauxEnonce });

describe("le lecteur", () => {
  it("lit le texte avec une voix française, un peu lentement", () => {
    const s = fausseSynthese([{ name: "Anglaise", lang: "en-US" }, { name: "Hortense", lang: "fr-FR" }]);
    const voix = creerLaVoix(environnement(s));
    expect(voix.lire("Combien font 3 fois 4 ?")).toBe(true);
    expect(s.dits).toHaveLength(1);
    expect(s.dits[0].text).toBe("Combien font 3 fois 4 ?");
    expect(s.dits[0].voice.name).toBe("Hortense");
    expect(s.dits[0].lang).toBe("fr-FR");
    expect(s.dits[0].rate).toBe(VITESSE);
    expect(VITESSE).toBeLessThan(1);
  });

  it("arreter coupe la lecture, et dit qu'elle est finie", () => {
    const s = fausseSynthese();
    const voix = creerLaVoix(environnement(s));
    let fins = 0;
    voix.lire("Une consigne.", () => { fins += 1; });
    voix.arreter();
    expect(s.coupures).toBe(1);
    expect(fins).toBe(1);
    voix.arreter();   // rien en cours : rien à couper, aucune fin de plus
    expect(s.coupures).toBe(1);
    expect(fins).toBe(1);
  });

  it("une seule voix à la fois : une nouvelle lecture coupe la précédente et la rend finie", () => {
    const s = fausseSynthese();
    const voix = creerLaVoix(environnement(s));
    const fins = [];
    voix.lire("La première.", () => fins.push("première"));
    voix.lire("La seconde.", () => fins.push("seconde"));
    expect(s.coupures).toBe(1);
    expect(fins).toEqual(["première"]);
    expect(s.enCours.text).toBe("La seconde.");
    s.terminer();
    expect(fins).toEqual(["première", "seconde"]);
  });

  it("la fin n'est dite qu'une fois, même si le navigateur la redit (fin puis erreur)", () => {
    const s = fausseSynthese();
    const voix = creerLaVoix(environnement(s));
    let fins = 0;
    voix.lire("Texte.", () => { fins += 1; });
    const enonce = s.dits[0];
    enonce.onend();
    enonce.onerror();
    voix.arreter();
    expect(fins).toBe(1);
  });

  it("n'est pas disponible sans voix, ni sans synthèse ; et ne lit alors rien", () => {
    const muette = fausseSynthese([]);
    const voix = creerLaVoix(environnement(muette));
    expect(voix.disponible()).toBe(false);
    expect(voix.lire("Bonjour")).toBe(false);
    expect(muette.dits).toHaveLength(0);
    expect(creerLaVoix(null).disponible()).toBe(false);
    expect(creerLaVoix({}).disponible()).toBe(false);
    expect(creerLaVoix({ speechSynthesis: fausseSynthese() }).disponible()).toBe(false);   // pas d'énoncé possible
  });

  it("ne prend jamais une voix qui passe par le réseau", () => {
    const s = fausseSynthese([{ name: "Google français", lang: "fr-FR", localService: false }]);
    const voix = creerLaVoix(environnement(s));
    expect(voix.disponible()).toBe(false);
    s.voix = [{ name: "Google français", lang: "fr-FR", localService: false }, { name: "Locale", lang: "fr-CA", localService: true }];
    voix.lire("Bonjour");
    expect(s.dits[0].voice.name).toBe("Locale");
  });

  it("les voix arrivées après l'ouverture : surveillerLesVoix prévient, puis on arrête d'écouter", () => {
    const s = fausseSynthese([]);
    const voix = creerLaVoix(environnement(s));
    let appels = 0;
    const arreterDEcouter = voix.surveillerLesVoix(() => { appels += 1; });
    s.changerLesVoix([{ name: "Hortense", lang: "fr-FR" }]);
    expect(appels).toBe(1);
    expect(voix.disponible()).toBe(true);
    arreterDEcouter();
    expect(s.ecouteurs.size).toBe(0);
  });

  it("un texte vide ne se lit pas", () => {
    const s = fausseSynthese();
    const voix = creerLaVoix(environnement(s));
    for (const vide of ["", "   ", null, undefined, 3]) expect(voix.lire(vide)).toBe(false);
    expect(s.dits).toHaveLength(0);
  });

  it("une synthèse qui refuse de parler n'est pas une panne : la fin est dite", () => {
    const s = fausseSynthese();
    s.speak = () => { throw new Error("non"); };
    const voix = creerLaVoix(environnement(s));
    let fins = 0;
    expect(voix.lire("Texte.", () => { fins += 1; })).toBe(false);
    expect(fins).toBe(1);
  });
});

describe("le choix de la voix", () => {
  it("fr-FR d'abord, sinon un autre français (même écrit fr_BE), sinon aucune", () => {
    expect(choisirLaVoix([{ lang: "fr-CA" }, { lang: "fr-FR", name: "F" }]).name).toBe("F");
    expect(choisirLaVoix([{ lang: "en-GB" }, { lang: "fr_BE", name: "B" }]).name).toBe("B");
    expect(choisirLaVoix([{ lang: "en-GB" }])).toBe(null);
  });
});

describe("les formules dites en mots", () => {
  it("les opérations, les fractions, les puissances, les racines", () => {
    expect(formuleEnMots("3 \\times 4 = 12")).toBe("3 fois 4 égale 12");
    expect(formuleEnMots("\\frac{3}{4}")).toBe("3 sur 4");
    expect(formuleEnMots("\\dfrac{10^{5}}{10^{4}}")).toBe("10 puissance 5 sur 10 puissance 4");
    expect(formuleEnMots("\\dfrac{10^{5}}{10^{2}}")).toBe("10 puissance 5 sur 10 au carré");
    expect(formuleEnMots("x^2 + 1")).toBe("x au carré plus 1");
    expect(formuleEnMots("2^{3}")).toBe("2 au cube");
    expect(formuleEnMots("10^{-4}")).toBe("10 puissance moins 4");
    expect(formuleEnMots("10^{\\ldots}")).toBe("10 puissance combien");
    expect(formuleEnMots("\\sqrt{18}")).toBe("racine de 18");
  });
  it("les nombres décimaux, les pourcentages, les points et les vecteurs", () => {
    expect(formuleEnMots("3{,}5")).toBe("3,5");
    expect(formuleEnMots("15\\,\\%")).toBe("15 pour cent");
    expect(formuleEnMots("ABC")).toBe("A B C");
    expect(formuleEnMots("\\overrightarrow{AB}")).toBe("vecteur A B");
    expect(formuleEnMots("f(x) \\geq 0")).toBe("f ( x ) supérieur ou égal à 0");
  });
  it("une formule qu'on ne sait pas dire rend null (jamais de code lu)", () => {
    expect(formuleEnMots("\\int_0^1 f")).toBe(null);
    expect(formuleEnMots("\\frac{1}{2")).toBe(null);
    expect(formuleEnMots("}")).toBe(null);
  });
});

describe("l'énoncé tel qu'on le dit", () => {
  it("les énoncés de la course aux maths (texte, signes du texte en mots)", () => {
    expect(texteALire("Combien font 7 × 8 ?")).toBe("Combien font 7 fois 8 ?");
    expect(texteALire("Calcule 64 − 27.")).toBe("Calcule 64 moins 27.");
    expect(texteALire("Quelle est la moitié de 48 ?")).toBe("Quelle est la moitié de 48 ?");
  });
  it("les formules entre « $ » mises en mots, une formule illisible sautée proprement", () => {
    expect(texteALire("Calcule $2^{3}$.")).toBe("Calcule 2 au cube.");
    expect(texteALire("Le triangle $ABC$ est rectangle en $A$.")).toBe("Le triangle A B C est rectangle en A.");
    expect(texteALire("Calcule $\\int_0^1 x$, puis réponds.")).toBe("Calcule, puis réponds.");
    expect(texteALire("Calcule $\\int_0^1 x$ puis réponds.")).not.toMatch(/\\|int|\$/);
  });
  it("ce qui n'est pas un texte se dit vide", () => {
    expect(texteALire(undefined)).toBe("");
  });
});
