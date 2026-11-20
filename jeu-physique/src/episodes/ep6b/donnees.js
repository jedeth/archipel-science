/*
  ÉPISODE 6b — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  L'épisode 6b, « Le clou de Galilée » (titre retenu par Jérôme le 19 novembre 2026).
  Scénario détaillé : EPISODES-6-7.md, partie 6b.

  Recommandations du scénario reprises (6b.11) : le clou trop bas est MONTRÉ, pas expliqué
  (D6) ; la vitesse au point bas est lue par une barrière (D7) ; g s'écrit en N/kg (D8) ; les
  gestes algébriques par choix, comme aux épisodes 4 et 5 (décision de Jérôme du 20/11).

  LE MONDE : un pendule de 50 cm, lâché depuis la hauteur de la ligne CD. Le fil peut se
  prendre dans un clou planté sous le point d'attache : de l'autre côté, la bille tourne
  alors autour du clou, avec la longueur de fil qui reste. Pas de frottement : l'énergie se
  conserve, et la bille remonte toujours jusqu'à la ligne CD, tant que le fil peut l'y porter.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { creerPendule, tableDuPendule, angleALInstant } from "../../lib/pendule.js";

export const PESANTEUR = 9.81;     // N/kg
export const LONGUEUR = 50;        // cm
export const HAUTEUR_CD = 20;      // cm au-dessus de la position de repos
export const CLOUS = [10, 20, 30]; // cm sous le point d'attache
export const CLOU_TROP_BAS = 40;   // cm, avec un lâcher plus haut
export const HAUTEUR_TROP_BAS = 27;// cm : avec le clou à 40 cm, il reste 10 cm de fil ; 27 > 2,5 × 10, avec de la marge

// L'angle de lâcher pour une hauteur h au bout d'un fil L : h = L (1 − cos θ).
export function angleDuLacher(longueur, hauteur) {
  return (Math.acos(1 - hauteur / longueur) * 180) / Math.PI;
}

// La hauteur de la bille au-dessus de la position de repos, pour un angle, au bout d'un fil.
export function hauteurPour(longueurDuFil, angleEnDegres) {
  return longueurDuFil * (1 - Math.cos((angleEnDegres * Math.PI) / 180));
}

// Le clou est-il trop bas ? La bille, de l'autre côté, tourne autour du clou avec le fil
// restant r = L − d. Si la ligne CD est plus haute que 2,5 r, elle a assez d'élan pour faire
// le tour du clou : le fil « saute par-dessus le clou et s'enroule autour » (Galilée).
// Entre r et 2,5 r, le fil se détendrait en route et la bille quitterait son cercle :
// preparerMouvement ne sait pas dessiner ce cas, et le jeu évite ces réglages (h ≤ r pour
// les clous de la scène ; h > 2,5 r pour le clou trop bas).
export function clouTropBas(longueur, clou, hauteur) {
  return clou !== null && hauteur >= 2.5 * (longueur - clou);
}

// Prépare le mouvement d'un lâcher : les tables des deux côtés (sans clou, la même).
// Rend une fonction du temps qui donne { angle, hauteur } : l'angle est positif du côté du
// lâcher (pivot au point d'attache), négatif du côté du clou (pivot au clou).
// Valable seulement si le fil reste tendu de l'autre côté : sans clou, ou h ≤ L − clou.
export function preparerMouvement(longueur, clou, hauteur) {
  const angle1 = angleDuLacher(longueur, hauteur);
  const table1 = tableDuPendule(creerPendule({ longueurEnCm: longueur, pesanteur: PESANTEUR }), angle1);
  const reste = clou === null ? longueur : longueur - clou;
  const angle2 = angleDuLacher(reste, hauteur);
  const table2 = tableDuPendule(creerPendule({ longueurEnCm: reste, pesanteur: PESANTEUR }), angle2);
  const q1 = table1.periode / 4;    // un quart d'aller-retour du côté du lâcher
  const q2 = table2.periode / 4;    // un quart du côté du clou
  const cycle = 2 * q1 + 2 * q2;
  return {
    cycle: cycle,
    angleMax: angle2,
    a: function (t) {
      const s = ((t % cycle) + cycle) % cycle;
      if (s < q1) { return angleALInstant(table1, s); }                     // descend du lâcher
      if (s < q1 + q2) { return -angleALInstant(table2, q2 - (s - q1)); }   // monte de l'autre côté
      if (s < q1 + 2 * q2) { return -angleALInstant(table2, s - q1 - q2); } // redescend
      return angleALInstant(table1, q1 - (s - q1 - 2 * q2));               // remonte vers le lâcher
    },
    hauteur: function (angle) {
      return angle >= 0 ? hauteurPour(longueur, angle) : hauteurPour(reste, -angle);
    }
  };
}

// ---- Les valeurs ------------------------------------------------------------------------
export function creerHauteurCD(cm) {
  return creerValeurLue({
    symbole: "h", nom: "hauteur de la ligne CD au-dessus de la position de repos", nombre: cm, unite: "cm", decimales: 0,
    detail: "Lue sur la règle verticale, au centre de la bille."
  });
}

export function creerMasse(g) {
  return creerValeurAdmise({
    symbole: "m", nom: "masse de la bille", nombre: g, unite: "g", decimales: 0,
    detail: "La valeur gravée sur la bille par son fabricant."
  });
}

export function creerPesanteur() {
  return creerValeurAdmise({
    symbole: "g", nom: "intensité de la pesanteur", nombre: PESANTEUR, unite: "N/kg", decimales: 2,
    detail: "Celle que ton pendule a mesurée dans l'épisode 6a : 9,81 N/kg. Le jeu ne garde rien d'un épisode à l'autre : elle est reprise ici comme une valeur admise."
  });
}

export function creerEnergieDeHauteur(nombre, h) {
  return creerValeurCalculee({
    symbole: "E", nom: "énergie rangée dans la hauteur", nombre: nombre, unite: "mJ", decimales: 0,
    detail: "L'aire du rectangle : la force constante m g, sur la hauteur h. Calculé par Giac.",
    operation: "E = m\\,g\\,h = 100\\,\\mathrm{g} \\times 9{,}81\\,\\mathrm{N/kg} \\times " + nombreEnLatex(h),
    parents: [creerMasse(100), creerPesanteur(), h]
  });
}

export function creerVitesseCalculee(nombre, h) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse au point bas, calculée", nombre: nombre, unite: "m/s", decimales: 2,
    detail: "Ta formule, v = √(2 g h). Calculé par Giac.",
    operation: "v = \\sqrt{2\\,g\\,h} = \\sqrt{2 \\times 9{,}81\\,\\mathrm{N/kg} \\times " + nombreEnLatex(h) + "}",
    parents: [creerPesanteur(), h]
  });
}

export function creerVitesseLue(nombre) {
  return creerValeurLue({
    symbole: "v'", nom: "vitesse au point bas, lue", nombre: nombre, unite: "m/s", decimales: 2,
    detail: "Lue sur une barrière lumineuse placée au point bas : elle divise la largeur de la bille par la durée de son passage. La mesure est faite pour toi."
  });
}

// ---- Les questions ------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "moins", texte: "Moins haut" },
  { id: "ligne", texte: "Jusqu'à la ligne" },
  { id: "plus", texte: "Plus haut" }
];

export const REPONSES_DE_L_AIRE = [
  { id: "rectangle", texte: "Un rectangle" },
  { id: "triangle", texte: "Un triangle, comme le ressort" }
];

export const DEPART_DE_LA_FORMULE = "\\dfrac{1}{2}\\,m\\,v^{2} = m\\,g\\,h";
export const GESTES_DE_LA_FORMULE = [
  {
    latex: "\\dfrac{1}{2}\\,v^{2} = g\\,h",
    question: "m est des deux côtés. Quel geste ?",
    gestes: [
      { texte: "Diviser les deux membres par m", bon: true,
        verifications: [["(1/2*v^2)-(g*h)", "((1/2*m*v^2)-(m*g*h))/m"]],
        explication: "Permis : la masse n'est pas nulle. Elle s'en va encore : comme dans la chute, comme dans l'épisode 6a." },
      { texte: "Diviser les deux membres par g", consequence: "g n'est que d'un côté : il resterait m des deux côtés." },
      { texte: "Retrancher m aux deux membres", consequence: "m multiplie, il ne s'ajoute pas : le retrancher ne le fait pas partir." }
    ]
  },
  {
    latex: "v^{2} = 2\\,g\\,h",
    question: "Il reste une moitié. Quel geste ?",
    gestes: [
      { texte: "Multiplier les deux membres par 2", bon: true,
        verifications: [["(v^2)-(2*g*h)", "2*((1/2*v^2)-(g*h))"]],
        explication: "La moitié s'en va." },
      { texte: "Diviser les deux membres par 2", consequence: "On aurait un quart : la moitié ne part pas, elle se divise." },
      { texte: "Prendre la racine des deux membres", consequence: "La moitié resterait sous la racine. Fais-la partir d'abord." }
    ]
  },
  {
    latex: "v = \\sqrt{2\\,g\\,h}",
    question: "Il reste un carré. Quel geste ?",
    gestes: [
      { texte: "Prendre la racine carrée des deux membres", bon: true,
        verifications: [["(v^2)-(2*g*h)", "(v-sqrt(2*g*h))*(v+sqrt(2*g*h))"]],
        explication: "Giac proposerait aussi −√(2 g h) : on compte ici la vitesse sans son sens, et l'on garde la valeur positive." },
      { texte: "Diviser les deux membres par v", consequence: "v serait des deux côtés." },
      { texte: "Diviser les deux membres par 2", consequence: "Le carré n'est pas un « fois 2 »." }
    ]
  }
];

export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui, un ressort très raide" },
  { id: "non", texte: "Non, des atomes ne sont pas des ressorts" },
  { id: "colle", texte: "Non, ils sont collés pour toujours" }
];

// ---- Ce que l'épisode admet -------------------------------------------------------------
export const ADMIS_DU_MONTAGE = [
  "Ici, l'air ne freine pas, et le fil ne frotte pas sur le clou. En vrai, la bille remonte un tout petit peu moins haut à chaque fois.",
  "Le fil ne pèse rien et ne s'allonge pas.",
  "Ce qui arrive quand le fil s'enroule autour du clou est montré, pas expliqué : il faudrait l'étude du mouvement sur un cercle, une autre porte."
];

export const ADMIS_DE_L_EFFORT = [
  "L'effort du doigt est juste assez grand pour soulever la bille sans la lancer.",
  "Le poids est le même du bas jusqu'en haut : quelques dizaines de centimètres ne changent rien à la pesanteur."
];

export const ADMIS_DU_DEFI = [
  "La barrière lumineuse du point bas est un instrument parfait.",
  "On compte la vitesse sans son sens : sa valeur positive.",
  "g = 9,81 N/kg, celle de l'épisode 6a."
];
