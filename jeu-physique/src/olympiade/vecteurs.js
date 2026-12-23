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

  LES DÉMARCHES (tranche E3, 11 décembre 2026). Les neuf gabarits de « Ma séance » disent aussi
  comment on calcule leur réponse, juste ou fausse : demarches(c) rend la démarche juste
  { expression, pourquoi } et une démarche par erreur connue { expression, nom }, rangée sous le
  code de l'erreur. La chasse à l'erreur de la séance les montre, avec les nombres de l'énoncé et
  sans le résultat (../seance/modes.js). Chaque expression est un petit arbre de calcul
  (demarches.js) : le même arbre donne ce qu'on montre et ce que ça vaut, et un essai vérifie sur
  cent exercices que chaque démarche vaut bien ce qu'elle prétend (vecteurs-demarches.test.js).
  « pourquoi » dit la règle en quelques mots ; « nom » dit l'erreur à la troisième personne (le
  message de l'erreur, lui, parle à l'élève). L'Olympiade ne lit pas ce champ.

  LES LIBELLÉS ET LES MESSAGES DE LA CHASSE (tranche E4, 11 décembre 2026, conception
  olympiade/docs/superpowers/specs/2026-12-11-e4-page-parent-design.md, § 3).
  · « libelles » nomme chaque erreur du gabarit en quelques mots, pour le PARENT : sa page écrit
    « x et y échangés × 2 » là où la progression dit « ECHANGE ». Chaque gabarit a les siens, car
    un même code n'a pas le même sens partout (SOMME, dans les coordonnées, n'est pas SOMME dans
    le parallélogramme). L'outil des titres (npm run titres) les recopie dans
    commun/titres-du-jeu.js, que lit la page du parent : on les écrit ici, et nulle part ailleurs.
  · « chasse », sur une erreur, est le message du verdict quand l'élève a CHOISI ce calcul faux
    dans la chasse : il ne l'a pas fait lui-même, on lui dit donc « Ce calcul fait… » et non
    « Tu as calculé… ». Seules les erreurs dont le message dit « tu » en ont un ; les autres
    messages conviennent tels quels. Un essai vérifie les deux (vecteurs-libelles.test.js).
*/
import { couple, nombre, ouinon, fraction } from "./gabarits.js";
import { nb, plus, moins, fois, sur, racine, carre, absolu } from "./demarches.js";

const P = (p) => `(${p.x}\\ ;\\ ${p.y})`;                       // un point écrit en LaTeX
const V = (nom) => `\\overrightarrow{${nom}}`;                   // un vecteur fléché
const vec = (A, B) => ({ x: B.x - A.x, y: B.y - A.y });
const det = (u, v) => u.x * v.y - u.y * v.x;
const figure = (points, vecteurs = []) => ({ points, vecteurs });
// Une démarche qui répond par un couple, ou par un nombre (demarches.js).
const enCouple = (x, y) => ({ sorte: "couple", x, y });
const enNombre = (valeur) => ({ sorte: "nombre", valeur });

export const GABARITS_VECTEURS = [
  {
    id: "vec-coordonnees", nom: "Les coordonnées d'un vecteur", notion: "coordonnees-vecteur", modes: ["qcm", "saisie"],
    libelles: { SIGNE: "A − B au lieu de B − A", ECHANGE: "x et y échangés", SOMME: "les coordonnées des points additionnées" },
    demarches({ A, B }) {
      return {
        juste: { expression: enCouple(moins(nb(B.x), nb(A.x)), moins(nb(B.y), nb(A.y))), pourquoi: "arrivée moins départ, B − A." },
        SIGNE: { expression: enCouple(moins(nb(A.x), nb(B.x)), moins(nb(A.y), nb(B.y))), nom: "A − B, départ moins arrivée : le vecteur retourné." },
        ECHANGE: { expression: enCouple(moins(nb(B.y), nb(A.y)), moins(nb(B.x), nb(A.x))), nom: "x et y échangés." },
        SOMME: { expression: enCouple(plus(nb(A.x), nb(B.x)), plus(nb(A.y), nb(B.y))), nom: "les coordonnées additionnées au lieu d'être soustraites." },
      };
    },
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      const u = vec(A, B);
      return {
        enonce: `Dans un repère, $A${P(A)}$ et $B${P(B)}$. Quelles sont les coordonnées du vecteur $${V("AB")}$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }]),
        attendu: couple(u.x, u.y),
        erreurs: [
          { code: "SIGNE", valeur: couple(-u.x, -u.y), message: "Tu as calculé A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du départ : B − A.", chasse: "Ce calcul fait A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du départ : B − A." },
          { code: "ECHANGE", valeur: couple(u.y, u.x), message: "Tu as échangé x et y : la première coordonnée est xB − xA.", chasse: "Ce calcul échange x et y : la première coordonnée est xB − xA." },
          { code: "SOMME", valeur: couple(A.x + B.x, A.y + B.y), message: "Tu as additionné les coordonnées des deux points. Pour un vecteur, on soustrait : B − A.", chasse: "Ce calcul additionne les coordonnées des deux points. Pour un vecteur, on soustrait : B − A." },
        ],
      };
    },
  },
  {
    id: "vec-somme", nom: "La somme de deux vecteurs", notion: "somme-vecteurs", modes: ["qcm", "saisie"],
    libelles: { DIFFERENCE: "une soustraction au lieu d'une somme", PRODUIT: "les coordonnées multipliées" },
    demarches({ u, v }) {
      return {
        juste: { expression: enCouple(plus(nb(u.x), nb(v.x)), plus(nb(u.y), nb(v.y))), pourquoi: "on ajoute les coordonnées une à une." },
        DIFFERENCE: { expression: enCouple(moins(nb(u.x), nb(v.x)), moins(nb(u.y), nb(v.y))), nom: "une soustraction au lieu d'une somme." },
        PRODUIT: { expression: enCouple(fois(nb(u.x), nb(v.x)), fois(nb(u.y), nb(v.y))), nom: "les coordonnées multipliées au lieu d'être ajoutées." },
      };
    },
    tirer(h) { return { u: h.point([{ x: 0, y: 0 }]), v: h.point([{ x: 0, y: 0 }]) }; },
    construire({ u, v }) {
      return {
        enonce: `$\\vec u${P(u)}$ et $\\vec v${P(v)}$. Quelles sont les coordonnées de $\\vec u + \\vec v$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }, { de: { x: 0, y: 0 }, vers: v, nom: "v" }]),
        attendu: couple(u.x + v.x, u.y + v.y),
        erreurs: [
          { code: "DIFFERENCE", valeur: couple(u.x - v.x, u.y - v.y), message: "Tu as soustrait. La somme ajoute les coordonnées une à une : x + x′, y + y′.", chasse: "Ce calcul soustrait. La somme ajoute les coordonnées une à une : x + x′, y + y′." },
          { code: "PRODUIT", valeur: couple(u.x * v.x, u.y * v.y), message: "Multiplier les coordonnées ne donne pas la somme : on ajoute x + x′ et y + y′." },
        ],
      };
    },
  },
  {
    id: "vec-difference", nom: "La différence de deux vecteurs", notion: "somme-vecteurs", modes: ["qcm", "saisie"],
    libelles: { INVERSE: "v − u au lieu de u − v", SOMME: "une somme au lieu d'une différence" },
    demarches({ u, v }) {
      return {
        juste: { expression: enCouple(moins(nb(u.x), nb(v.x)), moins(nb(u.y), nb(v.y))), pourquoi: "on soustrait les coordonnées une à une, dans l'ordre u − v." },
        INVERSE: { expression: enCouple(moins(nb(v.x), nb(u.x)), moins(nb(v.y), nb(u.y))), nom: "v − u au lieu de u − v." },
        SOMME: { expression: enCouple(plus(nb(u.x), nb(v.x)), plus(nb(u.y), nb(v.y))), nom: "une somme au lieu d'une différence." },
      };
    },
    tirer(h) { const u = h.point([{ x: 0, y: 0 }]); return { u, v: h.point([{ x: 0, y: 0 }, u]) }; },
    construire({ u, v }) {
      return {
        enonce: `$\\vec u${P(u)}$ et $\\vec v${P(v)}$. Quelles sont les coordonnées de $\\vec u - \\vec v$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }, { de: { x: 0, y: 0 }, vers: v, nom: "v" }]),
        attendu: couple(u.x - v.x, u.y - v.y),
        erreurs: [
          { code: "INVERSE", valeur: couple(v.x - u.x, v.y - u.y), message: "Tu as calculé v − u : l'ordre compte, c'est u − v.", chasse: "Ce calcul fait v − u : l'ordre compte, c'est u − v." },
          { code: "SOMME", valeur: couple(u.x + v.x, u.y + v.y), message: "Tu as additionné. Soustraire un vecteur, c'est ajouter son opposé.", chasse: "Ce calcul additionne. Soustraire un vecteur, c'est ajouter son opposé." },
        ],
      };
    },
  },
  {
    id: "vec-produit", nom: "Le produit d'un vecteur par un nombre", notion: "produit-vecteur-reel", modes: ["qcm", "saisie"],
    libelles: { AJOUT: "le nombre ajouté au lieu d'être multiplié", "UNE-SEULE": "seule la première coordonnée multipliée", SIGNE: "le signe du nombre oublié" },
    demarches({ u, k }) {
      return {
        // String(k).replace : « −2 » avec le vrai signe moins, pas le trait d'union « -2 ».
        juste: { expression: enCouple(fois(nb(k), nb(u.x)), fois(nb(k), nb(u.y))), pourquoi: `chaque coordonnée multipliée par ${String(k).replace("-", "−")}.` },
        AJOUT: { expression: enCouple(plus(nb(u.x), nb(k)), plus(nb(u.y), nb(k))), nom: `${String(k).replace("-", "−")} ajouté au lieu d'être multiplié.` },
        "UNE-SEULE": { expression: enCouple(fois(nb(k), nb(u.x)), nb(u.y)), nom: "seule la première coordonnée multipliée." },
        SIGNE: { expression: enCouple(fois(nb(-k), nb(u.x)), fois(nb(-k), nb(u.y))), nom: "le signe du nombre oublié." },
      };
    },
    tirer(h) { return { u: h.point([{ x: 0, y: 0 }]), k: h.entierSauf(-3, 3, [0, 1]) }; },
    construire({ u, k }) {
      // Le nombre écrit pour l'élève, avec le vrai signe moins (« −2 », pas le trait d'union « -2 »).
      const nombreEcrit = String(k).replace("-", "−");
      return {
        enonce: `$\\vec u${P(u)}$. Quelles sont les coordonnées de $${k}\\,\\vec u$ ?`,
        figure: figure([{ nom: "O", x: 0, y: 0 }], [{ de: { x: 0, y: 0 }, vers: u, nom: "u" }]),
        attendu: couple(k * u.x, k * u.y),
        erreurs: [
          { code: "AJOUT", valeur: couple(u.x + k, u.y + k), message: `Tu as ajouté ${nombreEcrit} aux coordonnées. Multiplier un vecteur par ${nombreEcrit}, c'est multiplier chacune de ses coordonnées par ${nombreEcrit}.`, chasse: `Ce calcul ajoute ${nombreEcrit} aux coordonnées. Multiplier un vecteur par ${nombreEcrit}, c'est multiplier chacune de ses coordonnées par ${nombreEcrit}.` },
          { code: "UNE-SEULE", valeur: couple(k * u.x, u.y), message: "Les deux coordonnées se multiplient par le nombre, pas seulement la première." },
          { code: "SIGNE", valeur: couple(-k * u.x, -k * u.y), message: "Le signe du nombre compte : un nombre négatif retourne le vecteur." },
        ],
      };
    },
  },
  {
    id: "vec-egaux", nom: "Deux vecteurs égaux", notion: "vecteur-deplacement", modes: ["qcm"],
    libelles: { OPPOSE: "l'opposé, DC au lieu de CD" },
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
    libelles: {},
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
    libelles: { "DEMI-VECTEUR": "la moitié du vecteur, pas le milieu", "SANS-DIVISION": "la somme, sans diviser par 2" },
    demarches({ A, B }) {
      return {
        juste: { expression: enCouple(sur(plus(nb(A.x), nb(B.x)), nb(2)), sur(plus(nb(A.y), nb(B.y)), nb(2))), pourquoi: "la moyenne des deux points : on additionne, puis on divise par 2." },
        "DEMI-VECTEUR": { expression: enCouple(sur(moins(nb(B.x), nb(A.x)), nb(2)), sur(moins(nb(B.y), nb(A.y)), nb(2))), nom: "la moitié du vecteur AB, pas le milieu." },
        "SANS-DIVISION": { expression: enCouple(plus(nb(A.x), nb(B.x)), plus(nb(A.y), nb(B.y))), nom: "la somme, sans diviser par 2." },
      };
    },
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      return {
        enonce: `$A${P(A)}$ et $B${P(B)}$. Quelles sont les coordonnées du milieu $I$ de $[AB]$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }]),
        attendu: couple(fraction(A.x + B.x, 2), fraction(A.y + B.y, 2)),
        erreurs: [
          { code: "DEMI-VECTEUR", valeur: couple(fraction(B.x - A.x, 2), fraction(B.y - A.y, 2)), message: "Tu as pris la moitié du vecteur AB. Le milieu est la moyenne des deux points : (xA + xB) ÷ 2.", chasse: "Ce calcul prend la moitié du vecteur AB. Le milieu est la moyenne des deux points : (xA + xB) ÷ 2." },
          { code: "SANS-DIVISION", valeur: couple(A.x + B.x, A.y + B.y), message: "Tu as additionné sans diviser par 2 : le milieu est la moyenne, pas la somme.", chasse: "Ce calcul additionne sans diviser par 2 : le milieu est la moyenne, pas la somme." },
        ],
      };
    },
  },
  {
    id: "vec-distance", nom: "La distance entre deux points", notion: "milieu-distance-repere", modes: ["qcm", "saisie"],
    libelles: { "SANS-RACINE": "la racine carrée oubliée", "SOMME-DES-ECARTS": "la somme des écarts au lieu de Pythagore" },
    demarches({ A, B }) {
      const carres = plus(carre(moins(nb(B.x), nb(A.x))), carre(moins(nb(B.y), nb(A.y))));
      return {
        juste: { expression: enNombre(racine(carres)), pourquoi: "Pythagore : la racine de la somme des carrés des écarts." },
        "SANS-RACINE": { expression: enNombre(carres), nom: "la racine oubliée : c'est AB², pas AB." },
        "SOMME-DES-ECARTS": { expression: enNombre(plus(absolu(moins(nb(B.x), nb(A.x))), absolu(moins(nb(B.y), nb(A.y))))), nom: "la somme des écarts, pas Pythagore." },
      };
    },
    tirer(h) { const A = h.point(); return { A, B: h.point([A]) }; },
    construire({ A, B }) {
      const dx = B.x - A.x, dy = B.y - A.y, n = dx * dx + dy * dy;
      return {
        enonce: `$A${P(A)}$ et $B${P(B)}$. Que vaut la longueur $AB$ ? Donne la valeur exacte.`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }], [{ de: A, vers: B, nom: "", segment: true }]),
        attendu: nombre(Number.isInteger(Math.sqrt(n)) ? Math.sqrt(n) : `sqrt(${n})`),
        erreurs: [
          { code: "SANS-RACINE", valeur: nombre(n), message: `Tu as oublié la racine carrée : AB² = ${n}, donc AB = √${n}.`, chasse: `Ce calcul donne AB² = ${n}, pas AB : il manque la racine carrée, AB = √${n}.` },
          { code: "SOMME-DES-ECARTS", valeur: nombre(Math.abs(dx) + Math.abs(dy)), message: "Ce n'est pas la somme des écarts : c'est Pythagore, AB² = (xB − xA)² + (yB − yA)²." },
        ],
      };
    },
  },
  {
    id: "vec-gravite", nom: "Le centre de gravité d'un triangle", notion: "milieu-distance-repere", modes: ["qcm", "saisie"],
    libelles: { "DIVISE-PAR-2": "divisé par 2 au lieu de 3", "MILIEU-AB": "le milieu de [AB], le sommet C oublié" },
    demarches({ A, B, C }) {
      const somme = (P, Q, R, c) => plus(plus(nb(P[c]), nb(Q[c])), nb(R[c]));
      return {
        juste: { expression: enCouple(sur(somme(A, B, C, "x"), nb(3)), sur(somme(A, B, C, "y"), nb(3))), pourquoi: "la moyenne des trois sommets : on divise par 3." },
        "DIVISE-PAR-2": { expression: enCouple(sur(somme(A, B, C, "x"), nb(2)), sur(somme(A, B, C, "y"), nb(2))), nom: "divisé par 2 au lieu de 3." },
        "MILIEU-AB": { expression: enCouple(sur(plus(nb(A.x), nb(B.x)), nb(2)), sur(plus(nb(A.y), nb(B.y)), nb(2))), nom: "le milieu de [AB] : le sommet C est oublié." },
      };
    },
    tirer(h) { const A = h.point(), B = h.point([A]); let C; do C = h.point([A, B]); while (det(vec(A, B), vec(A, C)) === 0); return { A, B, C }; },
    construire({ A, B, C }) {
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$ et $C${P(C)}$. Quelles sont les coordonnées du centre de gravité $G$ du triangle $ABC$ ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }], [{ de: A, vers: B, segment: true }, { de: B, vers: C, segment: true }, { de: C, vers: A, segment: true }]),
        attendu: couple(fraction(A.x + B.x + C.x, 3), fraction(A.y + B.y + C.y, 3)),
        erreurs: [
          { code: "DIVISE-PAR-2", valeur: couple(fraction(A.x + B.x + C.x, 2), fraction(A.y + B.y + C.y, 2)), message: "Tu as divisé par 2. Le centre de gravité est la moyenne des trois sommets : on divise par 3.", chasse: "Ce calcul divise par 2. Le centre de gravité est la moyenne des trois sommets : on divise par 3." },
          { code: "MILIEU-AB", valeur: couple(fraction(A.x + B.x, 2), fraction(A.y + B.y, 2)), message: "C'est le milieu de [AB]. Le centre de gravité prend les trois sommets : (xA + xB + xC) ÷ 3." },
        ],
      };
    },
  },
  {
    id: "vec-point", nom: "Le point défini par un vecteur", notion: "vecteur-deplacement", modes: ["qcm", "saisie"],
    libelles: { SOUSTRAIT: "le vecteur soustrait au lieu d'être ajouté", ECHANGE: "les coordonnées du vecteur échangées" },
    demarches({ A, u }) {
      return {
        juste: { expression: enCouple(plus(nb(A.x), nb(u.x)), plus(nb(A.y), nb(u.y))), pourquoi: "on part de A et on avance de u : D = A + u." },
        SOUSTRAIT: { expression: enCouple(moins(nb(A.x), nb(u.x)), moins(nb(A.y), nb(u.y))), nom: "u soustrait au lieu d'être ajouté." },
        ECHANGE: { expression: enCouple(plus(nb(A.x), nb(u.y)), plus(nb(A.y), nb(u.x))), nom: "les coordonnées de u échangées." },
      };
    },
    tirer(h) { return { A: h.point(), u: h.point([{ x: 0, y: 0 }]) }; },
    construire({ A, u }) {
      return {
        enonce: `$A${P(A)}$ et $\\vec u${P(u)}$. Quelles sont les coordonnées du point $D$ tel que $${V("AD")} = \\vec u$ ?`,
        figure: figure([{ nom: "A", ...A }], [{ de: A, vers: { x: A.x + u.x, y: A.y + u.y }, nom: "u" }]),
        attendu: couple(A.x + u.x, A.y + u.y),
        erreurs: [
          { code: "SOUSTRAIT", valeur: couple(A.x - u.x, A.y - u.y), message: "AD = u veut dire D = A + u : on part de A et on avance de u, on ajoute." },
          { code: "ECHANGE", valeur: couple(A.x + u.y, A.y + u.x), message: "Tu as échangé les coordonnées du vecteur : xD = xA + x, yD = yA + y.", chasse: "Ce calcul échange les coordonnées du vecteur : xD = xA + x, yD = yA + y." },
        ],
      };
    },
  },
  {
    id: "vec-alignes", nom: "Trois points alignés ?", notion: "colinearite", modes: ["qcm"],
    libelles: {},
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
    libelles: { "SOMMET-OPPOSE": "le sommet qui ferait ACBD", SOMME: "le sommet qui ferait ABDC" },
    demarches({ A, B, C }) {
      return {
        juste: { expression: enCouple(moins(plus(nb(A.x), nb(C.x)), nb(B.x)), moins(plus(nb(A.y), nb(C.y)), nb(B.y))), pourquoi: "AB = DC, donc D = A + C − B." },
        "SOMMET-OPPOSE": { expression: enCouple(moins(plus(nb(A.x), nb(B.x)), nb(C.x)), moins(plus(nb(A.y), nb(B.y)), nb(C.y))), nom: "le point qui ferait ACBD, pas ABCD." },
        SOMME: { expression: enCouple(moins(plus(nb(B.x), nb(C.x)), nb(A.x)), moins(plus(nb(B.y), nb(C.y)), nb(A.y))), nom: "le point qui ferait ABDC, pas ABCD." },
      };
    },
    tirer(h) { const A = h.point(), B = h.point([A]); let C; do C = h.point([A, B]); while (det(vec(A, B), vec(A, C)) === 0); return { A, B, C }; },
    construire({ A, B, C }) {
      const D = { x: A.x + C.x - B.x, y: A.y + C.y - B.y };
      return {
        enonce: `$A${P(A)}$, $B${P(B)}$ et $C${P(C)}$. Quelles sont les coordonnées du point $D$ tel que $ABCD$ soit un parallélogramme ?`,
        figure: figure([{ nom: "A", ...A }, { nom: "B", ...B }, { nom: "C", ...C }], [{ de: A, vers: B, segment: true }, { de: B, vers: C, segment: true }]),
        attendu: couple(D.x, D.y),
        erreurs: [
          { code: "SOMMET-OPPOSE", valeur: couple(A.x + B.x - C.x, A.y + B.y - C.y), message: "Dans ABCD, les côtés sont AB, BC, CD, DA : on a AB = DC, donc D = A + C − B. Le point que tu donnes ferait ACBD.", chasse: "Dans ABCD, on a AB = DC, donc D = A + C − B. Ce calcul donne le point qui ferait ACBD." },
          { code: "SOMME", valeur: couple(B.x + C.x - A.x, B.y + C.y - A.y), message: "Ce point fait le parallélogramme ABDC, pas ABCD. Dans ABCD, D = A + C − B." },
        ],
      };
    },
  },
];

/*
  LES VECTEURS DANS LA SALLE D'ARCADE (23 décembre 2026, PROCHAINE-TRANCHE.md partie B.1 ; voir
  ../arcade/arcade.js et le crochet « morceaux » décrit dans gabarits.js). Côme (2nde) n'avait que le
  calcul littéral de 4e à y jouer. Une réponse-vecteur (ou un point) se découpe en ses DEUX
  COORDONNÉES, x puis y : les trous se lisent « (□ ; □) », et le trou de x n'attrape que des abscisses.
  Les pièges sont les erreurs connues ci-dessus (A − B, x et y échangés, la somme des points…),
  découpées de même, avec leur message.
  Seuls les gabarits dont la réponse est un couple d'ENTIERS ont le crochet : le milieu et le centre
  de gravité répondent par des demis et des tiers, la distance par une racine, et un astéroïde n'écrit
  que des entiers. Aucun attendu ni aucune erreur n'est changé : le crochet s'ajoute.
*/
/*
  Les coordonnées d'une réponse-couple, en morceaux.
  Reçoit : un couple (couple(x, y) : l'attendu, ou la valeur d'une erreur connue).
  Renvoie : [{ coef: x, lettre: "", coordonnee: "x" }, { coef: y, lettre: "", coordonnee: "y" }] ; une
            coordonnée nulle reste un morceau (« (0 ; 4) » a bien deux trous). Une liste vide si ce
            n'est pas un couple d'entiers : l'arcade ne s'en sert pas.
*/
export function coordonneesDUnCouple(reponse) {
  if (reponse?.sorte !== "couple") return [];
  const x = Number(reponse.x), y = Number(reponse.y);
  if (!Number.isInteger(x) || !Number.isInteger(y)) return [];
  // « + 0 » : jamais de « −0 », qui s'écrirait comme 0 mais ne serait pas le même nombre pour Object.is.
  return [{ coef: x + 0, lettre: "", coordonnee: "x" }, { coef: y + 0, lettre: "", coordonnee: "y" }];
}

export const VECTEURS_DE_L_ARCADE = Object.freeze(["vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-point", "vec-parallelogramme"]);
for (const g of GABARITS_VECTEURS) {
  if (VECTEURS_DE_L_ARCADE.includes(g.id)) g.morceaux = (c, reponse = g.construire(c).attendu) => coordonneesDUnCouple(reponse);
}

export const GABARIT_VECTEUR = Object.fromEntries(GABARITS_VECTEURS.map((g) => [g.id, g]));
