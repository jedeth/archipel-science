/*
  ÉPISODE 5b — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Seconde moitié de l'épisode 5 du cadrage (décision de Jérôme du 20 novembre 2026 :
  l'épisode 5 est coupé en deux). Scénario : EPISODES-4-5.md, partie II, étapes 7 à 12.

  Le titre (PROPOSITION DE CLAUDE) : « Le lanceur de billes », puis « L'énergie et la
  vitesse » à partir de la trouvaille.

  Ce que l'épisode fait :
    - la formule des jauges, ½ m v² + ½ k x² = ½ k A² (le ½ de ½ m v² est admis au niveau
      « voir ») ; le joueur isole v à la position de repos, par des gestes guidés ;
    - une barrière lumineuse LIT la vitesse au passage ; on la compare au calcul et au
      cercle de l'épisode 4 ;
    - niveau « prouver » (facultatif) : la vitesse ailleurs qu'au repos (le geste
      « retrancher »), puis le portrait de phase, où Pythagore apporte le ½ ;
    - le défi : le lanceur-jouet (une bille de 25 g, à 1 m/s).

  Comme l'épisode 3a, il n'a ni accroche historique (il suit le 5a), mais il a une carte
  souvenir (Coriolis et le ½). Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider.
*/
import { creerValeurAdmise, creerValeurLue, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";

export const AMPLITUDE = 4;          // cm
export const ECART_PROUVER = 2;      // cm : la vitesse « ailleurs », au niveau « prouver »
export const MASSE_DE_LA_BILLE = 25; // g, la plus petite masse de l'épisode 3a
export const VITESSE_VOULUE = 1;     // m/s
export const COMPRESSION_MAX = 8;    // cm : la course du lanceur, dans le domaine où le ressort obéit à la loi (5a)

// ---- Les valeurs ----------------------------------------------------------------------
export function creerMasse(grammes = 100) {
  return creerValeurAdmise({
    symbole: "m", nom: grammes === 100 ? "masse" : "masse de la bille", nombre: grammes, unite: "g", decimales: 0,
    detail: "Une masse marquée : la valeur gravée par le fabricant."
  });
}

export function creerRaideur() {
  return creerValeurAdmise({
    symbole: "k", nom: "raideur du ressort souple", nombre: 4, unite: "N/m", decimales: 0,
    detail: "Le ressort souple des épisodes précédents. Valeur donnée par le fabricant."
  });
}

export function creerAmplitude() {
  return creerValeurAdmise({
    symbole: "A", nom: "écart au lâcher (amplitude)", nombre: AMPLITUDE, unite: "cm", decimales: 0,
    detail: "La masse est lâchée à 4 cm de sa position de repos, comme dans l'épisode 5a."
  });
}

// La vitesse au passage, calculée par la formule (Giac).
export function creerVitesseCalculee(nombre) {
  const A = creerAmplitude();
  const k = creerRaideur();
  const m = creerMasse();
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse au passage par la position de repos, calculée", nombre: nombre, unite: "cm/s", decimales: 2,
    detail: "La formule que tu viens d'obtenir, v = A √(k/m). Calculé par Giac.",
    operation: "v = A\\,\\sqrt{\\dfrac{k}{m}} = " + nombreEnLatex(A) + " \\times \\sqrt{\\dfrac{" + nombreEnLatex(k) + "}{" + nombreEnLatex(m) + "}}",
    parents: [A, k, m]
  });
}

// La vitesse au passage, LUE par la barrière lumineuse.
export function creerVitesseLue(nombre) {
  return creerValeurLue({
    symbole: "v'", nom: "vitesse au passage par la position de repos, lue", nombre: nombre, unite: "cm/s", decimales: 1,
    detail:
      "Lue sur la barrière lumineuse : un petit drapeau de 2 mm, fixé sur la masse, coupe le " +
      "faisceau ; la barrière chronomètre cette coupure et divise. C'est une vitesse moyenne " +
      "sur 2 mm, que l'on prend pour la vitesse à l'instant du passage."
  });
}

export function creerVitesseA2cm(nombre) {
  return creerValeurCalculee({
    symbole: "v_{2}", nom: "vitesse à 2 cm de la position de repos", nombre: nombre, unite: "cm/s", decimales: 2,
    detail: "La formule « retranchée », v = √(k/m) √(A² − x²), avec x = 2 cm. Calculé par Giac.",
    operation: "v_2 = \\sqrt{\\dfrac{k}{m}}\\,\\sqrt{A^2 - x^2}",
    parents: [creerAmplitude(), creerRaideur(), creerMasse()]
  });
}

export function creerCompressionCalculee(nombre) {
  return creerValeurCalculee({
    symbole: "x", nom: "compression nécessaire du lanceur", nombre: nombre, unite: "cm", decimales: 2,
    detail: "Ta formule, x = v √(m/k), avec la bille de 25 g et 1 m/s. Calculé par Giac.",
    operation: "x = v\\,\\sqrt{\\dfrac{m}{k}} = 1\\,\\mathrm{m/s} \\times \\sqrt{\\dfrac{25\\,\\mathrm{g}}{4\\,\\mathrm{N/m}}}",
    parents: [creerMasse(MASSE_DE_LA_BILLE), creerRaideur()]
  });
}

export function creerVitesseDeSortie(nombre) {
  return creerValeurLue({
    symbole: "v_s", nom: "vitesse de la bille à la sortie du lanceur", nombre: nombre, unite: "m/s", decimales: 2,
    detail: "Lue sur la barrière lumineuse placée à la sortie du lanceur, au centième de m/s."
  });
}

// ---- Les trois suites de gestes (vérifiées avec le Giac embarqué le 20 novembre 2026) ----

export const LOI_DES_JAUGES = "\\dfrac{1}{2}\\,m\\,v^{2} + \\dfrac{1}{2}\\,k\\,x^{2} = \\dfrac{1}{2}\\,k\\,A^{2}";

// 1. Isoler v à la position de repos.
export const GESTES_DE_LA_FORMULE = [
  {
    latex: "\\dfrac{1}{2}\\,m\\,v^{2} = \\dfrac{1}{2}\\,k\\,A^{2}",
    question: "La masse passe par sa position de repos. Quel geste ?",
    gestes: [
      { texte: "Remplacer x par 0 : le ressort n'est ni étiré ni comprimé", bon: true,
        verifications: [["(1/2*m*v^2)-(1/2*k*A^2)", "subst((1/2*m*v^2+1/2*k*x^2)-(1/2*k*A^2),x=0)"]],
        explication: "Au repos, x = 0 : le terme du ressort vaut zéro, et il s'en va." },
      { texte: "Remplacer v par 0",
        consequence: "v = 0, c'est aux extrémités, quand la masse fait demi-tour. Au passage par la position de repos, c'est le ressort qui est vide." },
      { texte: "Remplacer x par A",
        consequence: "x = A, c'est à l'extrémité : on trouverait ½ m v² = 0, la vitesse nulle du demi-tour. On cherche le passage par la position de repos." }
    ]
  },
  {
    latex: "m\\,v^{2} = k\\,A^{2}",
    question: "Des moitiés des deux côtés. Quel geste ?",
    gestes: [
      { texte: "Multiplier les deux membres par 2", bon: true,
        verifications: [["(m*v^2)-(k*A^2)", "2*((1/2*m*v^2)-(1/2*k*A^2))"]],
        explication: "Deux fois une moitié, c'est un tout : les ½ s'en vont des deux côtés." },
      { texte: "Diviser les deux membres par 2",
        consequence: "On obtiendrait des quarts : les moitiés ne partent pas, elles se multiplient." },
      { texte: "Retrancher ½ aux deux membres",
        consequence: "Le ½ multiplie m v² : le retrancher ne le fait pas partir." }
    ]
  },
  {
    latex: "v^{2} = \\dfrac{k}{m}\\,A^{2}",
    question: "v² est multiplié par m. Quel geste ?",
    gestes: [
      { texte: "Diviser les deux membres par m", bon: true,
        verifications: [["(v^2)-(k/m*A^2)", "((m*v^2)-(k*A^2))/m"]],
        explication: "Permis : la masse n'est pas nulle." },
      { texte: "Diviser les deux membres par k",
        consequence: "On obtiendrait (m/k) v² = A² : v reste multiplié par quelque chose. C'est m qui l'accompagne." },
      { texte: "Prendre la racine des deux membres",
        consequence: "On aurait √(m v²) = √(k A²) : v serait libre du carré, mais encore enfermé avec m sous la racine. Fais d'abord partir m." }
    ]
  },
  {
    latex: "v = A\\,\\sqrt{\\dfrac{k}{m}}",
    question: "Il reste un carré. Quel geste ?",
    gestes: [
      { texte: "Prendre la racine carrée des deux membres", bon: true,
        verifications: [["(v)^2", "v^2"], ["(A*sqrt(k/m))^2", "k/m*A^2"]],
        explication: "On garde la racine positive : on regarde la masse quand elle va vers la droite." },
      { texte: "Diviser les deux membres par 2",
        consequence: "Le carré n'est pas un « fois 2 » : v² vaut v × v." },
      { texte: "Diviser les deux membres par v",
        consequence: "On aurait v = (k/m) A² / v : v se retrouve des deux côtés." }
    ]
  }
];

// 2. Niveau « prouver » : la vitesse ailleurs qu'à la position de repos.
export const GESTES_DU_RETRANCHER = [
  {
    latex: "\\dfrac{1}{2}\\,m\\,v^{2} = \\dfrac{1}{2}\\,k\\,A^{2} - \\dfrac{1}{2}\\,k\\,x^{2}",
    question: "La masse est à x = 2 cm, le ressort n'est pas vide. Quel geste ?",
    gestes: [
      { texte: "Retrancher ½ k x² aux deux membres", bon: true,
        verifications: [["(1/2*m*v^2)-(1/2*k*A^2-1/2*k*x^2)", "(1/2*m*v^2+1/2*k*x^2)-(1/2*k*A^2)"]],
        explication: "Ce qu'on retire d'un côté, on le retire de l'autre : l'égalité tient." },
      { texte: "Remplacer x par 0",
        consequence: "C'est vrai au repos seulement : la masse est à 2 cm, x ne vaut pas 0." },
      { texte: "Diviser les deux membres par ½ k x²",
        consequence: "Le terme du ressort est AJOUTÉ à celui du mouvement, pas multiplié : le diviser ne l'enlève pas." }
    ]
  },
  {
    latex: "m\\,v^{2} = k\\,A^{2} - k\\,x^{2}",
    question: "Des moitiés partout. Quel geste ?",
    gestes: [
      { texte: "Multiplier les deux membres par 2", bon: true,
        verifications: [["(m*v^2)-(k*A^2-k*x^2)", "2*((1/2*m*v^2)-(1/2*k*A^2-1/2*k*x^2))"]],
        explication: "Les trois moitiés partent ensemble." },
      { texte: "Diviser les deux membres par 2", consequence: "On obtiendrait des quarts." },
      { texte: "Retrancher ½ k A²", consequence: "On défairait ce qu'on cherche : c'est v qu'il faut isoler." }
    ]
  },
  {
    latex: "m\\,v^{2} = k\\,(A^{2} - x^{2})",
    question: "k est dans les deux termes de droite. Quel geste ?",
    gestes: [
      { texte: "Mettre k en facteur", bon: true,
        verifications: [["(m*v^2)-(k*(A^2-x^2))", "(m*v^2)-(k*A^2-k*x^2)"]],
        explication: "k A² − k x², c'est k fois (A² − x²) : la distributivité, lue à l'envers." },
      { texte: "Simplifier par k", consequence: "On ne simplifie pas une différence terme à terme : il faut d'abord la mettre en produit." },
      { texte: "Prendre la racine des deux membres", consequence: "La racine d'une différence n'est pas la différence des racines : √(A² − x²) ne vaut pas A − x." }
    ]
  },
  {
    latex: "v = \\sqrt{\\dfrac{k}{m}}\\,\\sqrt{A^{2} - x^{2}}",
    question: "Il reste à isoler v. Quel geste ?",
    gestes: [
      { texte: "Diviser par m, puis prendre la racine positive", bon: true,
        verifications: [["(v^2)-(k/m*(A^2-x^2))", "((m*v^2)-(k*(A^2-x^2)))/m"], ["(sqrt(k/m)*sqrt(A^2-x^2))^2", "k/m*(A^2-x^2)"]],
        explication: "Deux gestes de la formule précédente, à la suite : v est seul." },
      { texte: "Diviser par k", consequence: "C'est m qui accompagne v² : diviser par k le laisserait en place." },
      { texte: "Multiplier par m", consequence: "On aurait m² v² : m s'accrocherait davantage." }
    ]
  }
];

// 3. Le défi : isoler x dans ½ m v² = ½ k x².
export const DEPART_DU_DEFI = "\\dfrac{1}{2}\\,m\\,v^{2} = \\dfrac{1}{2}\\,k\\,x^{2}";
export const GESTES_DU_DEFI = [
  {
    latex: "m\\,v^{2} = k\\,x^{2}",
    question: "On cherche la compression x. Quel geste ?",
    gestes: [
      { texte: "Multiplier les deux membres par 2", bon: true,
        verifications: [["(m*v^2)-(k*x^2)", "2*((1/2*m*v^2)-(1/2*k*x^2))"]],
        explication: "Les moitiés s'en vont." },
      { texte: "Diviser les deux membres par m", consequence: "Possible, mais c'est x qu'on cherche : m accompagne v, pas x. Commence par les moitiés." },
      { texte: "Remplacer x par 0", consequence: "x = 0, c'est le lanceur au repos : la bille ne partirait pas." }
    ]
  },
  {
    latex: "\\dfrac{m}{k}\\,v^{2} = x^{2}",
    question: "x² est multiplié par k. Quel geste ?",
    gestes: [
      { texte: "Diviser les deux membres par k", bon: true,
        verifications: [["(m/k*v^2)-(x^2)", "((m*v^2)-(k*x^2))/k"]],
        explication: "Permis : la raideur n'est pas nulle." },
      { texte: "Diviser les deux membres par m", consequence: "x² resterait multiplié par k : c'est k qui l'accompagne." },
      { texte: "Multiplier par k", consequence: "On aurait k² x² : k s'accrocherait davantage." }
    ]
  },
  {
    latex: "x = v\\,\\sqrt{\\dfrac{m}{k}}",
    question: "Il reste un carré. Quel geste ?",
    gestes: [
      { texte: "Prendre la racine carrée des deux membres, et les échanger", bon: true,
        verifications: [["(v*sqrt(m/k))^2", "m/k*v^2"]],
        explication: "On garde la racine positive : une compression, comptée vers le mur, est positive." },
      { texte: "Diviser les deux membres par 2", consequence: "Le carré n'est pas un « fois 2 »." },
      { texte: "Diviser les deux membres par x", consequence: "x serait des deux côtés." }
    ]
  }
];

// ---- L'échauffement et les questions ------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui, c'est le même oscillateur, déguisé" },
  { id: "non", texte: "Non, un pendule n'a pas de ressort" },
  { id: "partie", texte: "En partie seulement" }
];

// ---- Ce que l'épisode admet ----------------------------------------------------------
export const ADMIS_DE_LA_FORMULE = [
  "L'énergie du mouvement s'écrit ½ m v². Ici, on l'admet ; le niveau « prouver » dit d'où vient le ½.",
  "Ici, pas de frottement ; le ressort ne pèse rien ; la table porte la masse.",
  "On garde la racine positive : on regarde la masse quand elle va vers la droite."
];

export const ADMIS_DE_LA_BARRIERE = [
  "La barrière lumineuse mesure une vitesse moyenne sur 2 mm, que l'on prend pour la vitesse à l'instant du passage.",
  "La barrière lit au dixième de cm/s."
];

// Ce que le niveau « prouver » admet (relecture du 20/11 : il ne doit pas finir en disant
// « on admet le ½ », puisqu'il vient d'en parler).
export const ADMIS_DE_LA_PREUVE = [
  "Le mouvement de la masse est celui de l'ombre du cercle (épisode 4) : x = A cos, et sa vitesse.",
  "Ce que montre Pythagore ici vaut pour le ressort. Dans d'autres mouvements (une chute), le ½ de ½ m v² vient d'un autre calcul, qui est aussi l'aire d'un triangle.",
  "Ici, pas de frottement ; le ressort ne pèse rien."
];

export const ADMIS_DU_DEFI = [
  "La bille quitte le lanceur quand le ressort revient à sa position de repos ; elle part dans l'axe du ressort.",
  "Le ressort du lanceur est le ressort souple, et il ne pèse rien : toute son énergie passe dans la bille.",
  "Pas de frottement dans le lanceur."
];
