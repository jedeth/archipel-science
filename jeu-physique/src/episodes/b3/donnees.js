/*
  STATION B3 — « POUSSER AU BON RYTHME » : LES DONNÉES
  ====================================================
  Tout ce que la station affiche et qui n'est pas du dessin : les valeurs du montage, les
  cadences proposées, les annonces faites à Giac, les textes.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5. La démarche est celle du
  « fil numérique » : LE TABLEUR D'ABORD (une feuille donne un point de la courbe),
  LA FORMULE ENSUITE (elle donne toute la courbe, et dit où est la bosse).

  C'est un PROTOTYPE (23 novembre 2026) : la station n'est pas sur la carte. Elle se fait
  ici avec les trois flèches de la station A2, sans nombres complexes.

  Règle du jeu respectée : les noms nouveaux (résonance, régime transitoire, régime
  permanent) n'apparaissent qu'à la trouvaille. Avant, on dit « la bosse », « le mouvement
  de départ », « le mouvement installé ». Le facteur de qualité vient de la station B2.

  Les calculs sont dans src/lib/resonance.js.
*/
import {
  cadencePropre, facteurDeQualite, amplitudeInstallee, bosse, frottementSansBosse,
  dureeDExtinction, coefficientsDeLaRegle, colonneParPetitsPas, amplitudeParPetitsPas,
  positionDuSupport, positionInstallee, positionDepuisLeRepos
} from "../../lib/resonance.js";
import { ecrire, presque, estUnNombre, messageSansNombre } from "../analytique/outils.js";

// ---- Le montage --------------------------------------------------------------------
export const RAIDEUR = 4;             // le ressort du jeu, en newtons par mètre (admise)
export const MASSE_EN_KG = 0.1;       // la masse du jeu : 100 g (admise)
export const FROTTEMENT = 0.1;        // le frottement de l'huile, en kg/s (admis)
export const SECOUAGE = 1;            // le support s'écarte de 1 cm de chaque côté (admis)
export const PAS = 0.05;              // le pas du tableur : vingt images par seconde
export const CADENCE_PROPRE = cadencePropre(RAIDEUR, MASSE_EN_KG);            // 6,32 rad/s
export const QUALITE = facteurDeQualite(RAIDEUR, MASSE_EN_KG, FROTTEMENT);     // 6,3

// La cadence à laquelle le joueur écrit sa feuille : tout près de la bosse (qui est à
// 6,28 rad/s d'après la formule, et à 6,31 d'après le tableur).
export const CADENCE_DE_LA_FEUILLE = 6.29;

// Des raccourcis : les fonctions de la bibliothèque, avec les valeurs du montage déjà en place.
export function support(cadence, t) {
  return positionDuSupport(cadence, SECOUAGE, t);
}
export function masseInstallee(cadence, t) {
  return positionInstallee(RAIDEUR, MASSE_EN_KG, FROTTEMENT, cadence, SECOUAGE, t);
}
export function masseDepuisLeRepos(cadence, t) {
  return positionDepuisLeRepos(RAIDEUR, MASSE_EN_KG, FROTTEMENT, cadence, SECOUAGE, t);
}
// L'amplitude par la formule, pour un frottement donné (par défaut : celui du montage).
export function amplitudeParLaFormule(cadence, frottement = FROTTEMENT) {
  return amplitudeInstallee(RAIDEUR, MASSE_EN_KG, frottement, cadence, SECOUAGE);
}
// L'amplitude par le calcul par petits pas, ce que l'application refait pour chaque cadence.
export function amplitudeParLeTableur(cadence, frottement = FROTTEMENT) {
  return amplitudeParPetitsPas({
    raideur: RAIDEUR, masseEnKg: MASSE_EN_KG, frottement, cadence, secouage: SECOUAGE, pas: PAS,
  });
}
// La bosse pour un frottement donné : { cadence, hauteur en cm }, ou null.
export function bossePour(frottement) {
  const b = bosse(RAIDEUR, MASSE_EN_KG, frottement);
  return b === null ? null : { cadence: b.cadence, hauteur: b.hauteur * SECOUAGE };
}
export function qualitePour(frottement) {
  return facteurDeQualite(RAIDEUR, MASSE_EN_KG, frottement);
}

// ---- La mesure : trois cadences ---------------------------------------------------------
export const CADENCES_A_MESURER = [2, 6.29, 10];

// ---- Le tableur ---------------------------------------------------------------------
// Trois colonnes, deux cents lignes : dix secondes de mouvement.
export const COLONNES = [
  { lettre: "A", titre: "temps", unite: "s", decimales: 2 },
  { lettre: "B", titre: "support", unite: "cm", decimales: 3 },
  { lettre: "C", titre: "masse", unite: "cm", decimales: 3 },
];
export const NOMBRE_D_IMAGES = 200;
export const PREMIERE_LIGNE = 2;
export const DERNIERE_LIGNE = PREMIERE_LIGNE + NOMBRE_D_IMAGES - 1;      // la ligne 201
export const DUREE_DE_LA_FEUILLE = NOMBRE_D_IMAGES * PAS;                // 10 s

export function ligneDeLImage(n) {
  return PREMIERE_LIGNE + n;
}
export function instantDeLaLigne(ligne) {
  return (ligne - PREMIERE_LIGNE) * PAS;
}

// La colonne attendue : celle que donne la règle de la station (voir resonance.js).
export const COLONNE_ATTENDUE = colonneParPetitsPas({
  raideur: RAIDEUR, masseEnKg: MASSE_EN_KG, frottement: FROTTEMENT,
  cadence: CADENCE_DE_LA_FEUILLE, secouage: SECOUAGE, pas: PAS, nombre: NOMBRE_D_IMAGES,
});

// La feuille de départ : les instants, et les deux premières images de la masse.
// (La masse part du repos : elle est à sa place, puis elle a à peine bougé.)
export function feuilleDeDepart() {
  const feuille = {};
  for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
    feuille["A" + ligneDeLImage(n)] = ecrire(n * PAS, 2);
  }
  feuille.C2 = ecrire(COLONNE_ATTENDUE[0], 2);       // 0,00
  feuille.C3 = ecrire(COLONNE_ATTENDUE[1], 2);       // 0,05
  return feuille;
}

// Les coefficients de la règle, tels qu'ils sont écrits dans la consigne : 0,1 ; 0,975 ; 1,025.
const REGLE = coefficientsDeLaRegle(RAIDEUR, MASSE_EN_KG, FROTTEMENT, PAS);
export const COEFFICIENTS = { a: REGLE.a, moins: 1 - REGLE.c, plus: 1 + REGLE.c };

export const CIBLES = {
  support: { cellule: "B2", finDeRecopie: DERNIERE_LIGNE },
  masse: { cellule: "C4", attendue: COLONNE_ATTENDUE[2], finDeRecopie: DERNIERE_LIGNE },
};
export const FONCTIONS = ["cos"];

export const CONSIGNES = {
  support: "Le support va et vient de 1 cm, à la cadence de 6,29 rad/s. Dans la case B2, écris sa position à l'instant de la case A2 : cos(6,29 × A2). La touche cos( est au-dessus du clavier. Puis recopie B2 vers le bas.",
  masse: "Le ressort tire selon l'écart entre la masse et le support ; l'huile freine selon la vitesse. En isolant l'image suivante, il vient la règle écrite ci-dessous. Écris-la dans la case C4, puis recopie-la vers le bas.",
  regle: "C4 = (2 × C3 − 0,975 × C2 − 0,1 × (C3 − B3)) ÷ 1,025",
};

// ---- Les diagnostics ---------------------------------------------------------------------
// Une colonne du tableur, image par image (null là où une case ne contient pas de nombre).
export function colonne(valeurs, lettre) {
  return Array.from({ length: NOMBRE_D_IMAGES }, (rien, n) => {
    const valeur = valeurs[lettre + ligneDeLImage(n)];
    return estUnNombre(valeur) ? valeur : null;
  });
}

// La colonne du support : B2 doit valoir 1, et la colonne recopiée doit suivre cos(6,29 t).
export function diagnosticDuSupport(valeurs) {
  const sansNombre = messageSansNombre(valeurs.B2, "B2");
  if (sansNombre !== null) return { juste: false, complete: false, texte: sansNombre };
  if (!presque(valeurs.B2, SECOUAGE)) {
    return { juste: false, complete: false, texte: "À l'instant 0, ta case vaut " + ecrire(valeurs.B2, 3) + ". Le support part de 1 cm : cos(0) = 1." };
  }
  const positions = colonne(valeurs, "B");
  if (positions.some((position) => position === null)) {
    return { juste: true, complete: false, texte: "cos(0) = 1 : le support part de 1 cm. Recopie la formule vers le bas." };
  }
  const fausse = positions.findIndex((position, n) => !presque(position, support(CADENCE_DE_LA_FEUILLE, n * PAS), 0.002));
  if (fausse !== -1) {
    return { juste: false, complete: true, texte: "À la ligne " + ligneDeLImage(fausse) + ", ta colonne vaut " + ecrire(positions[fausse], 3) + " : on attend cos(6,29 × " + ecrire(fausse * PAS, 2) + ") = " + ecrire(support(CADENCE_DE_LA_FEUILLE, fausse * PAS), 3) + "." };
  }
  return { juste: true, complete: true, texte: "La colonne B va et vient entre −1 et 1 cm : c'est le support." };
}

// La colonne de la masse : C4 d'abord, puis toute la colonne une fois recopiée.
// Une règle fausse n'est pas refusée : on dit à quelle ligne elle quitte la règle attendue,
// et le graphique (ou le témoin) montre où elle mène.
export function diagnosticDeLaMasse(valeurs) {
  const sansNombre = messageSansNombre(valeurs.C4, "C4");
  if (sansNombre !== null) return { juste: false, complete: false, texte: sansNombre };
  const positions = colonne(valeurs, "C");
  const complete = positions.every((position) => position !== null);
  if (!complete) {
    if (presque(valeurs.C4, CIBLES.masse.attendue, 0.0005)) {
      return { juste: true, complete: false, texte: "C4 vaut " + ecrire(valeurs.C4, 3) + " cm : la masse commence à suivre le support. Recopie la règle vers le bas, sur les 200 lignes." };
    }
    return { juste: false, complete: false, texte: "Ta case vaut " + ecrire(valeurs.C4, 3) + ". La règle donne " + ecrire(CIBLES.masse.attendue, 3) + ". Tu peux aussi la recopier, pour voir sur le graphique où elle mène." };
  }
  const fausse = positions.findIndex((position, n) => !presque(position, COLONNE_ATTENDUE[n], 0.002));
  if (fausse !== -1) {
    return {
      juste: false, complete: true,
      texte: "Ta colonne quitte la règle à la ligne " + ligneDeLImage(fausse) + " : elle dit " + ecrire(positions[fausse], 3) +
        " cm, on attend " + ecrire(COLONNE_ATTENDUE[fausse], 3) + " cm. Regarde le graphique, ou branche-la sur le montage.",
    };
  }
  return { juste: true, complete: true, texte: "Deux cents images, dix secondes de mouvement, à partir d'une seule règle." };
}

// Le plus grand écart de la masse sur les cinquante dernières lignes : l'amplitude du
// mouvement installé, lue dans la feuille.
export function amplitudeDeLaFeuille(positions) {
  const fin = positions.slice(NOMBRE_D_IMAGES - 50).filter((position) => position !== null);
  return fin.length === 0 ? null : Math.max(...fin.map((position) => Math.abs(position)));
}

// En combien de temps le mouvement de départ s'éteint (2 s pour être divisé par 2,7).
export const EXTINCTION = dureeDExtinction(MASSE_EN_KG, FROTTEMENT);

// ---- La courbe point par point (scène 2) ------------------------------------------------
export const CADENCES_A_ESSAYER = [2, 4, 5.5, 6, 6.6, 7.5, 10];
export const POINTS_DEMANDES = 5;              // le nombre de points à calculer avant de continuer
// Le cadre du graphique de la courbe : la cadence de 0 à 12 rad/s, l'amplitude de 0 à 8 cm.
export const CADRE_DE_LA_COURBE = { xMin: 0, xMax: 12, yMin: 0, yMax: 8 };
// Le cadre du graphique de la feuille : dix secondes, de −8 à 8 cm.
export const CADRE_DE_LA_FEUILLE = { xMin: 0, xMax: DUREE_DE_LA_FEUILLE, yMin: -8, yMax: 8 };

// La courbe de la formule, pour un frottement donné : des points très serrés.
export function courbeDeLaFormule(frottement = FROTTEMENT) {
  return Array.from({ length: 241 }, (rien, i) => {
    const cadence = i * 0.05;
    return { x: cadence, y: amplitudeParLaFormule(cadence, frottement) };
  });
}

// ---- Le frottement (scènes 4 et 5) -----------------------------------------------------
// Les frottements proposés au curseur, du plus faible au plus fort. Le premier (0,0632,
// affiché « 0,063 ») donne un facteur de qualité de 10 tout rond.
export const FROTTEMENTS = [0.0632, 0.1, 0.2, 0.316, 0.632, 0.8, 0.894, 1.265];
export const SANS_BOSSE = frottementSansBosse(RAIDEUR, MASSE_EN_KG);       // 0,894 kg/s
// Le cadre du graphique quand le frottement varie : l'amplitude peut atteindre 10 cm.
export const CADRE_DU_FROTTEMENT = { xMin: 0, xMax: 12, yMin: 0, yMax: 11 };

// Ce qu'on écrit sous la courbe, pour un frottement donné.
export function lectureDeLaBosse(frottement) {
  const q = qualitePour(frottement);
  const b = bossePour(frottement);
  const debut = "Frottement " + ecrire(frottement, 3) + " kg/s, facteur de qualité " + ecrire(q, q < 1 ? 2 : 1) + ". ";
  if (b === null || b.cadence < 0.5) {
    return debut + "Pas de bosse : la masse ne bouge jamais plus que le support.";
  }
  return debut + "Bosse à " + ecrire(b.cadence, 2) + " rad/s, haute de " + ecrire(b.hauteur, b.hauteur < 2 ? 2 : 1) + " cm.";
}

// ---- L'annonce avant Giac (scène 3) -------------------------------------------------------
// (Réponse de Giac relevée avec le Giac du jeu : voir PARCOURS-ANALYTIQUE.md, station B3.)
export const ANNONCE_BOSSE = {
  demande: "L'amplitude est la plus grande quand ce qui est sous la racine est le plus petit. Tu vas demander à Giac pour quelle cadence W sa pente s'annule. Dans la commande, « w0 » est la cadence propre du ressort, et « la » est le frottement divisé par deux fois la masse. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "Exactement à la cadence propre" },
    { id: "b", texte: "Un peu en dessous de la cadence propre" },
    { id: "c", texte: "Un peu au-dessus de la cadence propre" },
  ],
  commande: "solve(diff((w0^2-W^2)^2+4*la^2*W^2,W)=0,W)",
  cle: "giac-bosse",
};

// ---- L'épreuve ------------------------------------------------------------------------
export const FROTTEMENT_DU_DEFI = 0.316;
export const DEFI_DE_LA_BOSSE = {
  demande: "On change d'huile : le frottement vaut 0,316 kg/s, le facteur de qualité 2. Par la formule de Giac (la racine de ω₀² − 2λ², avec ω₀² = 40 et λ = 1,58), où sera la bosse, et de quelle hauteur ?",
  reponses: [
    { id: "propre", texte: "À 6,32 rad/s, haute de 2,0 cm", cadence: 6.32, hauteur: 2.0 },
    { id: "juste", texte: "À 5,92 rad/s, haute de 2,1 cm", cadence: 5.92, hauteur: 2.07 },
    { id: "avant", texte: "À 6,28 rad/s, haute de 6,3 cm", cadence: 6.28, hauteur: 6.3 },
  ],
};
export const BILAN_DE_LA_BOSSE = {
  propre: "Ta prévision : 6,32 rad/s. La hauteur y est presque la bonne, mais le sommet est plus à gauche : avec ce frottement, la bosse est à 5,92 rad/s.",
  juste: "Ta prévision : 5,92 rad/s et 2,1 cm. Le tableur, refait à cette cadence, tombe dessus.",
  avant: "Ta prévision : 6,28 rad/s et 6,3 cm. C'était la bosse de l'huile précédente. Avec trois fois plus de frottement, elle est trois fois moins haute, et un peu plus à gauche.",
};
// Second défi : une masse quatre fois plus lourde, avec le même ressort. Pour 100 g, la
// réponse (0,894 kg/s) a été vue à la scène 4 : la question demande donc de PRÉVOIR par la
// formule, et non de se souvenir. 2λ² = ω₀² donne α = racine de (2 × k × m).
export const MASSE_DU_DEFI_EN_KG = 0.4;
export const SANS_BOSSE_DU_DEFI = frottementSansBosse(RAIDEUR, MASSE_DU_DEFI_EN_KG);    // 1,79 kg/s
// L'amplitude de la masse lourde, pour un frottement donné : des points très serrés.
export function courbeDeLaMasseLourde(frottement) {
  return Array.from({ length: 241 }, (rien, i) => {
    const cadence = i * 0.05;
    return { x: cadence, y: amplitudeInstallee(RAIDEUR, MASSE_DU_DEFI_EN_KG, frottement, cadence, SECOUAGE) };
  });
}
export const DEFI_DU_FROTTEMENT = {
  demande: "On remplace la masse par une masse quatre fois plus lourde : 400 g, avec le même ressort. Quel frottement faut-il, au moins, pour qu'elle ne bouge jamais plus que le support, à aucune cadence ? Pour 100 g, il fallait 0,894 kg/s. (La bosse disparaît quand 2λ² = ω₀², avec λ = α ÷ 2m et ω₀² = k ÷ m.)",
  reponses: [
    { id: "comme", texte: "0,894 kg/s, comme pour 100 g", frottement: 0.894 },
    { id: "juste", texte: "1,79 kg/s, deux fois plus", frottement: SANS_BOSSE_DU_DEFI },
    { id: "quatre", texte: "3,58 kg/s, quatre fois plus", frottement: 4 * SANS_BOSSE },
  ],
};
export const BILAN_DU_FROTTEMENT = {
  comme: "Avec 0,894 kg/s, la courbe de la masse lourde dépasse encore la ligne du support : elle monte à 1,51 cm vers 2,7 rad/s. Il faut 1,79 kg/s.",
  juste: "Avec 1,79 kg/s, la courbe touche la ligne du support sans jamais la dépasser. 2λ² = ω₀² donne α = racine de (2 × 4 × 0,4) = racine de 3,2 = 1,79 kg/s. Quatre fois plus de masse, deux fois plus de frottement.",
  quatre: "Avec 3,58 kg/s, la courbe reste sous la ligne du support, mais c'est deux fois plus qu'il n'en faut : le frottement suit la racine de la masse, pas la masse. 1,79 kg/s suffit.",
};

// ---- Les textes des étapes ---------------------------------------------------------------
export const TEXTES = {
  accroche: {
    consigne: "1739. Leonhard Euler écrit pour la première fois l'équation d'une masse qu'on pousse à un rythme régulier. Il y est conduit par un rapport de Krafft sur deux horloges posées sur le même support. Ici, c'est toi qui tiens le support du ressort.",
    geste: "Fais aller et venir le curseur pour secouer le support, et cherche à faire bouger la masse le plus possible.",
    suite: "Tu as trouvé un rythme auquel la masse bouge bien plus que le support. Lequel, exactement ? Et de combien ?",
    bouton: "Regarder le montage",
  },
  montage: {
    consigne: "Le montage : le ressort du jeu (4 N/m), la masse de 100 g, dans l'huile. Le support est secoué de 1 cm de part et d'autre de sa place, à une cadence qu'on règle.",
    paragraphes: [
      "L'huile freine la masse : un frottement de 0,1 kg/s, proportionnel à sa vitesse.",
      "La cadence du support se compte en radians par seconde : 6,28 rad/s font un aller-retour par seconde.",
      "Ce qu'on néglige : la masse du ressort.",
    ],
    bouton: "Ouvrir le carnet",
  },
  carnet: {
    consigne: "Ton carnet : ce que tu apportes des stations déjà traversées.",
    paragraphes: [
      "De la station A1 : la règle « image suivante », qu'on écrit dans le tableur et qu'on recopie.",
      "De la station A2 : la flèche qui tourne, et la cadence du ressort seul, 6,32 rad/s.",
      "Des stations B1 et B2 : le frottement proportionnel à la vitesse. Avec 0,1 kg/s, le facteur de qualité vaut 6,3.",
    ],
    admis: "Ce qu'on admet ici : que le frottement de l'huile est proportionnel à la vitesse. Les stations B1 et B2 ne sont pas encore construites : ce qu'elles apportent est admis aussi.",
    bouton: "Faire un pari",
  },
  pari: {
    demande: "Le support bouge de 1 cm de chaque côté. La masse peut-elle bouger de plus de 1 cm ?",
    reponses: [
      { id: "non", texte: "Non, jamais plus que le support" },
      { id: "parfois", texte: "Oui, mais seulement à certains rythmes" },
      { id: "toujours", texte: "Oui, à tous les rythmes" },
    ],
    note: "Ton pari sera noté sur ta page. Pour le savoir : mesurer, puis calculer.",
    bouton: "Mesurer sur le montage",
  },
  trouvaille: {
    consigne: "La trouvaille.",
    paragraphes: [
      "Poussée à un rythme régulier, la masse commence par un mouvement désordonné, qui s'éteint : le RÉGIME TRANSITOIRE. Puis elle prend le rythme de ce qui la pousse : le RÉGIME PERMANENT.",
      "Elle répond le plus près de son rythme propre, d'autant plus fort que le frottement est faible. C'est la RÉSONANCE.",
      "Quand le frottement grandit, la bosse s'abaisse et glisse vers les rythmes lents. En dessous d'un facteur de qualité de 0,71, elle a disparu.",
      "Chaque feuille du tableur donnait un point. La formule donne la courbe entière, et dit où est son sommet.",
    ],
    formule: "X = \\dfrac{\\omega_0^2\\, s_0}{\\sqrt{(\\omega_0^2 - \\Omega^2)^2 + (2\\lambda\\,\\Omega)^2}}",
    legende: "X est l'amplitude de la masse, s₀ celle du support, Ω la cadence du support, ω₀ celle du ressort seul, et λ le frottement divisé par deux fois la masse.",
    bouton: "Voir la carte souvenir",
  },
  carte: {
    consigne: "Ta carte souvenir : toutes les courbes, rangées selon le facteur de qualité.",
    cles: ["regle", "giac-bosse"],
    question: "« Vrai ou légende ? » La masse répond le plus quand on la pousse exactement à son rythme propre.",
    reponse: "Légende. Avec 0,1 kg/s, la bosse est à 6,28 rad/s pour un rythme propre de 6,32. Avec 0,632 kg/s, elle est à 4,48.",
    bouton: "Aller à la porte",
  },
  porte: {
    consigne: "La porte.",
    paragraphes: [
      "Deux horloges sur la même planche : chacune secoue le support de l'autre. Que font deux oscillateurs reliés ?",
      "C'est la question de l'île suivante, « Coupler ». Elle n'est pas encore construite.",
    ],
  },
};

// Ce que la page rappelle du pari, une fois les trois mesures faites.
export const RAPPEL_DU_PARI = {
  non: "Ton pari : non, jamais plus que le support. À 6,29 rad/s, la masse bouge six fois plus que lui.",
  parfois: "Ton pari : oui, à certains rythmes. C'est ce que montrent les mesures : six fois plus à 6,29 rad/s, moins que le support à 10 rad/s.",
  toujours: "Ton pari : oui, à tous les rythmes. À 10 rad/s, la masse bouge moins que le support : 0,7 cm.",
};

// ---- Les textes des graphiques -------------------------------------------------------------
export const TEXTES_DU_GRAPHIQUE = {
  temps: "temps (s)",
  position: "position (cm)",
  cadence: "cadence du support (rad/s)",
  amplitude: "amplitude de la masse (cm)",
  support: "le support (colonne B)",
  masse: "la masse (colonne C)",
  noteFeuille: "Dix secondes de mouvement. Au début, la masse hésite ; ensuite elle va et vient régulièrement.",
  descriptionFeuille: "La position du support et celle de la masse, tirées du tableur, en fonction du temps.",
  taFeuille: "ta feuille",
  application: "le tableur, refait par l'application",
  formule: "la formule",
  ligneDuSupport: "l'amplitude du support",
  noteCourbe: "Chaque point demande une feuille entière de 600 lignes : une cadence, une amplitude.",
  noteFormule: "La courbe est la formule. Elle passe par les points du tableur, à quelques centièmes près.",
  descriptionCourbe: "L'amplitude de la masse en fonction de la cadence du support.",
  prevision: "ta prévision",
};
