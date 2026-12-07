/*
  LES GABARITS DE VECTEURS (SECONDE)
  ==================================
  Douze gabarits, un par geste du chapitre « Les vecteurs » du parcours de seconde en maths
  (src/parcours/seconde-maths.js) : les coordonnées, la somme, la différence, le produit par un
  réel, l'égalité, la colinéarité, le milieu, la distance, le centre de gravité, le point défini
  par un vecteur, l'alignement, le parallélogramme. C'est la priorité de Jérôme (13 décembre
  2026) : Côme a séché sur une QCM de centre de gravité.

  Chaque gabarit suit le moule de gabarits.js : tirer(h) → construire(c) → { enonce, figure,
  attendu, erreurs }. Les coordonnées tirées sont des entiers entre −6 et 6 : les réponses sont
  des entiers, des demis (le milieu), des tiers (le centre de gravité) ou des racines (la
  distance), toujours écrites exactement. Les ERREURS CONNUES sont celles qu'un élève de seconde
  fait vraiment : A − B au lieu de B − A, x et y échangés, la moitié de AB prise pour le milieu,
  la racine oubliée, diviser par 2 au lieu de 3.

  Les énoncés sont en français avec des bouts de LaTeX entre « $ » (Olympiade.svelte les rend).
*/
import { couple, nombre, ouinon, fraction } from "./gabarits.js";

const P = (p) => `(${p.x}\\ ;\\ ${p.y})`;                       // un point écrit en LaTeX
const V = (nom) => `\\overrightarrow{${nom}}`;                   // un vecteur fléché
const vec = (A, B) => ({ x: B.x - A.x, y: B.y - A.y });
const det = (u, v) => u.x * v.y - u.y * v.x;
const figure = (points, vecteurs = []) => ({ points, vecteurs });

export const GABARITS_VECTEURS = [
  {
    id: "vec-coordonnees", nom: "Les coordonnées d'un vecteur", notion: "coordonnees-vecteur", modes: ["qcm", "saisie"],
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      const u = vec(A, B);
      return {
        enonce: `Dans un repère, $A${P(A)}$ et $B${P(B)}$. Quelles sont les coordonnées du vecteur $${V("AB")}$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }]),
        attendu: couple(u.x, u.y),
        erreurs: [
          { code: "SIGNE", valeur: couple(-u.x, -u.y), message: "Tu as calculé A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du départ : B − A." },
          { code: "ECHANGE", valeur: couple(u.y, u.x), message: "Tu as échangé x et y : la première coordonnée est xB − xA." },
          { code: "SOMME", valeur: couple(A.x + B.x, A.y + B.y), message: "Tu as additionné les coordonnées des deux points. Pour un vecteur, on soustrait : B − A." },
        ],
      };
    },
  },
  {
    id: "vec-somme", nom: "La somme de deux vecteurs", notion: "somme-vecteurs", modes: ["qcm", "saisie"],
    tirer(h) { return { u: h.point([{ x: 0, y: 0 }]), v: h.point([{ x: 0, y: 0 }]) }; },
    construire({ u, v }) {
      return {
        enonce: `$\\vec u${P(u)}$ et $\\vec v${P(v)}$. Quelles sont les coordonnées de $\\vec u + \\vec v$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }, { de: { x: 0, y: 0 }, vers: v, nom: "v" }]),
        attendu: couple(u.x + v.x, u.y + v.y),
        erreurs: [
          { code: "DIFFERENCE", valeur: couple(u.x - v.x, u.y - v.y), message: "Tu as soustrait. La somme ajoute les coordonnées une à une : x + x′, y + y′." },
          { code: "PRODUIT", valeur: couple(u.x * v.x, u.y * v.y), message: "Multiplier les coordonnées ne donne pas la somme : on ajoute x + x′ et y + y′." },
        ],
      };
    },
  },
  {
    id: "vec-difference", nom: "La différence de deux vecteurs", notion: "somme-vecteurs", modes: ["qcm", "saisie"],
    tirer(h) { const u = h.point([{ x: 0, y: 0 }]); return { u, v: h.point([{ x: 0, y: 0 }, u]) }; },
    construire({ u, v }) {
      return {
        enonce: `$\\vec u${P(u)}$ et $\\vec v${P(v)}$. Quelles sont les coordonnées de $\\vec u - \\vec v$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }, { de: { x: 0, y: 0 }, vers: v, nom: "v" }]),
        attendu: couple(u.x - v.x, u.y - v.y),
        erreurs: [
          { code: "INVERSE", valeur: couple(v.x - u.x, v.y - u.y), message: "Tu as calculé v − u : l'ordre compte, c'est u − v." },
          { code: "SOMME", valeur: couple(u.x + v.x, u.y + v.y), message: "Tu as additionné. Soustraire un vecteur, c'est ajouter son opposé." },
        ],
      };
    },
  },
  {
    id: "vec-produit", nom: "Le produit d'un vecteur par un nombre", notion: "produit-vecteur-reel", modes: ["qcm", "saisie"],
    tirer(h) { return { u: h.point([{ x: 0, y: 0 }]), k: h.entierSauf(-3, 3, [0, 1]) }; },
    construire({ u, k }) {
      return {
        enonce: `$\\vec u${P(u)}$. Quelles sont les coordonnées de $${k}\\,\\vec u$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }]),
        attendu: couple(k * u.x, k * u.y),
        erreurs: [
          { code: "AJOUT", valeur: couple(u.x + k, u.y + k), message: `Tu as ajouté ${k} aux coordonnées. Multiplier un vecteur par ${k}, c'est multiplier chacune de ses coordonnées par ${k}.` },
          { code: "UNE-SEULE", valeur: couple(k * u.x, u.y), message: "Les deux coordonnées se multiplient par le nombre, pas seulement la première." },
          { code: "SIGNE", valeur: couple(-k * u.x, -k * u.y), message: "Le signe du nombre compte : un nombre négatif retourne le vecteur." },
        ],
      };
    },
  },
  {
    id: "vec-egaux", nom: "Deux vecteurs égaux", notion: "vecteur-deplacement", modes: ["qcm"],
    tirer(h) {
      const A = h.point(), B = h.point([A]), C = h.point([A, B]);
      const u = vec(A, B);
      const D = { x: C.x + u.x, y: C.y + u.y };
      return { A, B, C, D };
    },
    construire({ A, B, C, D }) {
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$, $C${P(C)}$ et $D${P(D)}$. Lequel de ces vecteurs est égal à $${V("AB")}$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }, { nom: "D", ...D }], [{ de: A, vers: B, nom: "" }]),
        attendu: { sorte: "choix", texte: "CD", latex: V("CD") },
        autresChoix: [
          { sorte: "choix", texte: "DC", latex: V("DC"), erreur: "OPPOSE" },
          { sorte: "choix", texte: "AC", latex: V("AC"), erreur: null },
          { sorte: "choix", texte: "BD", latex: V("BD"), erreur: null },
        ],
        erreurs: [{ code: "OPPOSE", valeur: { sorte: "choix", texte: "DC" }, message: "DC a la même direction et la même longueur que AB, mais le sens contraire : c'est l'opposé de AB." }],
      };
    },
  },
  {
    id: "vec-colineaires", nom: "Deux vecteurs colinéaires ?", notion: "colinearite", modes: ["qcm"],
    tirer(h) {
      const u = h.point([{ x: 0, y: 0 }]);
      if (h.entier(0, 1) === 1) { const k = h.entierSauf(-3, 3, [0, 1]); return { u, v: { x: k * u.x, y: k * u.y }, k }; }
      let v; do v = h.point([{ x: 0, y: 0 }]); while (det(u, v) === 0);
      return { u, v, k: null };
    },
    construire({ u, v }) {
      const d = det(u, v);
      return {
        enonce: `$\\vec u${P(u)}$ et $\\vec v${P(v)}$. Ces deux vecteurs sont-ils colinéaires ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }, { de: { x: 0, y: 0 }, vers: v, nom: "v" }]),
        attendu: ouinon(d === 0),
        explication: `Le déterminant $x\\,y' - x'\\,y = ${u.x} \\times ${v.y} - ${v.x} \\times ${u.y} = ${d}$ : ${d === 0 ? "il est nul, les vecteurs sont colinéaires." : "il n'est pas nul, les vecteurs ne sont pas colinéaires."}`,
        erreurs: [],
      };
    },
  },
  {
    id: "vec-milieu", nom: "Le milieu d'un segment", notion: "milieu-distance-repere", modes: ["qcm", "saisie"],
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      return {
        enonce: `$A${P(A)}$ et $B${P(B)}$. Quelles sont les coordonnées du milieu $I$ de $[AB]$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }]),
        attendu: couple(fraction(A.x + B.x, 2), fraction(A.y + B.y, 2)),
        erreurs: [
          { code: "DEMI-VECTEUR", valeur: couple(fraction(B.x - A.x, 2), fraction(B.y - A.y, 2)), message: "Tu as pris la moitié du vecteur AB. Le milieu est la moyenne des deux points : (xA + xB) ÷ 2." },
          { code: "SANS-DIVISION", valeur: couple(A.x + B.x, A.y + B.y), message: "Tu as additionné sans diviser par 2 : le milieu est la moyenne, pas la somme." },
        ],
      };
    },
  },
  {
    id: "vec-distance", nom: "La distance entre deux points", notion: "milieu-distance-repere", modes: ["qcm", "saisie"],
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      const dx = B.x - A.x, dy = B.y - A.y, n = dx * dx + dy * dy;
      return {
        enonce: `$A${P(A)}$ et $B${P(B)}$. Que vaut la longueur $AB$ ? Donne la valeur exacte.`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }], [{ de: A, vers: B, nom: "", segment: true }]),
        attendu: nombre(Number.isInteger(Math.sqrt(n)) ? Math.sqrt(n) : `sqrt(${n})`),
        erreurs: [
          { code: "SANS-RACINE", valeur: nombre(n), message: `Tu as oublié la racine carrée : AB² = ${n}, donc AB = √${n}.` },
          { code: "SOMME-DES-ECARTS", valeur: nombre(Math.abs(dx) + Math.abs(dy)), message: "Ce n'est pas la somme des écarts : c'est Pythagore, AB² = (xB − xA)² + (yB − yA)²." },
        ],
      };
    },
  },
  {
    id: "vec-gravite", nom: "Le centre de gravité d'un triangle", notion: "milieu-distance-repere", modes: ["qcm", "saisie"],
    tirer(h) { const A = h.point(), B = h.point([A]); let C; do C = h.point([A, B]); while (det(vec(A, B), vec(A, C)) === 0); return { A, B, C }; },
    construire({ A, B, C }) {
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$ et $C${P(C)}$. Quelles sont les coordonnées du centre de gravité $G$ du triangle $ABC$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }], [{ de: A, vers: B, segment: true }, { de: B, vers: C, segment: true }, { de: C, vers: A, segment: true }]),
        attendu: couple(fraction(A.x + B.x + C.x, 3), fraction(A.y + B.y + C.y, 3)),
        erreurs: [
          { code: "DIVISE-PAR-2", valeur: couple(fraction(A.x + B.x + C.x, 2), fraction(A.y + B.y + C.y, 2)), message: "Tu as divisé par 2. Le centre de gravité est la moyenne des trois sommets : on divise par 3." },
          { code: "MILIEU-AB", valeur: couple(fraction(A.x + B.x, 2), fraction(A.y + B.y, 2)), message: "C'est le milieu de [AB]. Le centre de gravité prend les trois sommets : (xA + xB + xC) ÷ 3." },
        ],
      };
    },
  },
  {
    id: "vec-point", nom: "Le point défini par un vecteur", notion: "vecteur-deplacement", modes: ["qcm", "saisie"],
    tirer(h) { return { A: h.point(), u: h.point([{ x: 0, y: 0 }]) }; },
    construire({ A, u }) {
      return {
        enonce: `$A${P(A)}$ et $\\vec u${P(u)}$. Quelles sont les coordonnées du point $D$ tel que $${V("AD")} = \\vec u$ ?`,
        figure: figure([{ nom: "A", ...A }], [{ de: A, vers: { x: A.x + u.x, y: A.y + u.y }, nom: "u" }]),
        attendu: couple(A.x + u.x, A.y + u.y),
        erreurs: [
          { code: "SOUSTRAIT", valeur: couple(A.x - u.x, A.y - u.y), message: "AD = u veut dire D = A + u : on part de A et on avance de u, on ajoute." },
          { code: "ECHANGE", valeur: couple(A.x + u.y, A.y + u.x), message: "Tu as échangé les coordonnées du vecteur : xD = xA + x, yD = yA + y." },
        ],
      };
    },
  },
  {
    id: "vec-alignes", nom: "Trois points alignés ?", notion: "colinearite", modes: ["qcm"],
    tirer(h) {
      const A = h.point(), B = h.point([A]);
      if (h.entier(0, 1) === 1) {
        const u = vec(A, B), k = h.entierSauf(-2, 3, [0, 1]);
        const C = { x: A.x + k * u.x, y: A.y + k * u.y };
        if (Math.abs(C.x) <= 8 && Math.abs(C.y) <= 8) return { A, B, C };
      }
      let C; do C = h.point([A, B]); while (det(vec(A, B), vec(A, C)) === 0);
      return { A, B, C };
    },
    construire({ A, B, C }) {
      const u = vec(A, B), v = vec(A, C), d = det(u, v);
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$ et $C${P(C)}$. Les points $A$, $B$ et $C$ sont-ils alignés ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }]),
        attendu: ouinon(d === 0),
        explication: `$${V("AB")}${P(u)}$ et $${V("AC")}${P(v)}$ : le déterminant vaut $${u.x} \\times ${v.y} - ${v.x} \\times ${u.y} = ${d}$, ${d === 0 ? "nul : les vecteurs sont colinéaires, les points sont alignés." : "pas nul : les points ne sont pas alignés."}`,
        erreurs: [],
      };
    },
  },
  {
    id: "vec-parallelogramme", nom: "Le quatrième sommet d'un parallélogramme", notion: "somme-vecteurs", modes: ["qcm", "saisie"],
    tirer(h) { const A = h.point(), B = h.point([A]); let C; do C = h.point([A, B]); while (det(vec(A, B), vec(A, C)) === 0); return { A, B, C }; },
    construire({ A, B, C }) {
      const D = { x: A.x + C.x - B.x, y: A.y + C.y - B.y };
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$ et $C${P(C)}$. Quelles sont les coordonnées du point $D$ tel que $ABCD$ soit un parallélogramme ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }], [{ de: A, vers: B, segment: true }, { de: B, vers: C, segment: true }]),
        attendu: couple(D.x, D.y),
        erreurs: [
          { code: "SOMMET-OPPOSE", valeur: couple(A.x + B.x - C.x, A.y + B.y - C.y), message: "Dans ABCD, les côtés sont AB, BC, CD, DA : on a AB = DC, donc D = A + C − B. Le point que tu donnes ferait ACBD." },
          { code: "SOMME", valeur: couple(B.x + C.x - A.x, B.y + C.y - A.y), message: "Ce point fait le parallélogramme ABDC, pas ABCD. Dans ABCD, D = A + C − B." },
        ],
      };
    },
  },
];

export const GABARIT_VECTEUR = Object.fromEntries(GABARITS_VECTEURS.map((g) => [g.id, g]));
