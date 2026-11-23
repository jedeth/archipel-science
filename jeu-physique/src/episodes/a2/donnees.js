/*
  STATION A2 — « LE MOUVEMENT DEVINÉ » : LES DONNÉES
  ==================================================
  Tout ce que la station affiche et qui n'est pas du dessin : les valeurs du montage, les
  nombres lus sur le film, les annonces faites à Giac, les textes.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, repris dans
  PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 4 : LE TABLEUR D'ABORD. Le pari de la
  station se joue dans la feuille avec la règle de A1, puis la formule vient répondre à ce
  que la règle ne dit pas (où est le sommet, entre deux images ?).

  C'est un PROTOTYPE (23 novembre 2026), comme A1 : la station n'est pas sur la carte.

  Règle du jeu respectée : les noms nouveaux (solution, pulsation propre, amplitude,
  phase, conditions initiales) n'apparaissent qu'à la trouvaille. Avant, on dit
  « formule », « cadence », « jusqu'où elle va ». Les noms de A1 (dérivée, équation
  différentielle) sont acquis : on peut les employer.
*/
import {
  cadence, periodeVraie, periodeDeLaRegle, coefficientDeLaRegle,
  imagesDuLancer, amplitudeDuLancer, positionLancee
} from "../../lib/film.js";
import { ecrire, presque, estUnNombre, messageSansNombre } from "../analytique/outils.js";

// ---- Le montage --------------------------------------------------------------------
export const RAIDEUR = 4;             // le ressort du jeu, en newtons par mètre (admise)
export const MASSE_EN_KG = 0.1;       // la masse du jeu : 100 g (admise)
export const PAS_DU_FILM = 0.05;      // vingt images par seconde
export const DEPART = 3;              // la masse est à 3 cm de sa position de repos…
export const ELAN = 20;               // …et on lui donne un élan de 20 cm/s vers l'extérieur
export const NOMBRE_D_IMAGES = 21;    // les images 0 à 20 : une seconde de film

const MONTAGE = { raideur: RAIDEUR, masseEnKg: MASSE_EN_KG, pas: PAS_DU_FILM };

// La cadence du ressort seul (6,325 rad/s), et jusqu'où va la masse lancée (4,359 cm).
export const CADENCE = cadence(RAIDEUR, MASSE_EN_KG);
export const AMPLITUDE = amplitudeDuLancer(RAIDEUR, MASSE_EN_KG, DEPART, ELAN);

// LE FILM : où est la vraie masse sur chaque image. Et ce qu'on LIT sur la règle, au
// centième de centimètre.
export const FILM = imagesDuLancer({ ...MONTAGE, depart: DEPART, vitesse: ELAN, nombre: NOMBRE_D_IMAGES });
export const LECTURES = FILM.map((position) => Math.round(position * 100) / 100);

// Le joueur note les cinq premières images : il voit la masse s'éloigner, puis revenir.
export const IMAGES_A_NOTER = 5;
// Le numéro de l'image où le film montre la masse au plus loin (l'image 3 : 4,32 cm).
export const IMAGE_LA_PLUS_LOINTAINE = LECTURES.indexOf(Math.max(...LECTURES));

// La règle de A1 : image suivante = 1,9 × image − image d'avant.
export const COEFFICIENT = coefficientDeLaRegle(RAIDEUR, MASSE_EN_KG, PAS_DU_FILM);

// ---- Le tableur ---------------------------------------------------------------------
// Cinq colonnes. Le joueur écrit la règle dans la colonne C, la formule dans la colonne D,
// et un calcul isolé dans la case E2.
export const COLONNES = [
  { lettre: "A", titre: "temps", unite: "s", decimales: 2 },
  { lettre: "B", titre: "film", unite: "cm", decimales: 2 },
  { lettre: "C", titre: "règle", unite: "cm", decimales: 3 },
  { lettre: "D", titre: "formule", unite: "cm", decimales: 3 },
  { lettre: "E", titre: "calcul", unite: "", decimales: 3 },
];
export const PREMIERE_LIGNE = 2;
export const DERNIERE_LIGNE = PREMIERE_LIGNE + NOMBRE_D_IMAGES - 1;      // la ligne 22 : l'image 20

// La ligne du tableur qui porte l'image n, et l'inverse.
export function ligneDeLImage(n) {
  return PREMIERE_LIGNE + n;
}
export function imageDeLaLigne(ligne) {
  return ligne - PREMIERE_LIGNE;
}
// L'instant d'une ligne du tableur, en secondes.
export function instantDeLaLigne(ligne) {
  return imageDeLaLigne(ligne) * PAS_DU_FILM;
}

// La feuille de départ : les instants, les positions lues sur le film, et les deux
// premières images de la colonne de la règle (une règle a besoin de deux images).
export function feuilleDeDepart() {
  const feuille = {};
  for (let n = 0; n < NOMBRE_D_IMAGES; n = n + 1) {
    feuille["A" + ligneDeLImage(n)] = ecrire(n * PAS_DU_FILM, 2);
    feuille["B" + ligneDeLImage(n)] = ecrire(LECTURES[n], 2);
  }
  feuille.C2 = feuille.B2;
  feuille.C3 = feuille.B3;
  return feuille;
}

// Les cases que le joueur doit remplir, scène par scène.
export const CIBLES = {
  regle: { cellule: "C4", attendue: COEFFICIENT * LECTURES[1] - LECTURES[0], finDeRecopie: DERNIERE_LIGNE },
  formule: { cellule: "D2", finDeRecopie: DERNIERE_LIGNE },
  sommet: { cellule: "E2", attendue: AMPLITUDE },
};

// Les fonctions proposées au clavier du tableur dans cette station.
export const FONCTIONS = ["cos", "sin", "racine"];

// Les consignes du tableur.
export const CONSIGNES = {
  regle: "La colonne C part des deux premières images du film, 3,00 et 3,83 cm. Dans la case C4, écris la règle de la station précédente : 1,9 fois l'image d'avant, moins l'image d'encore avant. Puis recopie C4 vers le bas.",
  formule: "Dans la case D2, écris la formule de Giac, avec la case du temps (A2) à la place de x et 6,325 pour la cadence : 3 × cos(6,325 × A2) + racine(10) × sin(6,325 × A2). Les touches cos(, sin( et racine( sont au-dessus du clavier. Puis recopie D2 vers le bas.",
  sommet: "La flèche a pour ombre 3 cm au départ. Son autre côté vaut 20 ÷ 6,325, soit la racine de 10. Sa longueur est la diagonale. Dans la case E2, écris : racine(3 × 3 + 10).",
};

// ---- Les diagnostics : ce qu'on dit au joueur de sa case ------------------------------
// Chaque diagnostic rend { juste, texte }. Une formule fausse n'est pas refusée : on dit
// ce qu'elle donne, et le graphique montre où elle mène.

// La règle, case C4.
export function diagnosticDeLaRegle(valeur) {
  const sansNombre = messageSansNombre(valeur, "C4");
  if (sansNombre !== null) return { juste: false, texte: sansNombre };
  if (presque(valeur, CIBLES.regle.attendue)) {
    return { juste: true, texte: "1,9 × 3,83 − 3,00 = " + ecrire(valeur, 3) + ". Le film dit " + ecrire(LECTURES[2], 2) + " cm." };
  }
  if (presque(valeur, 2 * LECTURES[1] - LECTURES[0])) {
    return { juste: false, texte: ecrire(valeur, 3) + " vient de 2 × C3 − C2 : la règle sans le ressort. Recopie-la et regarde le graphique." };
  }
  return { juste: false, texte: "Ta case vaut " + ecrire(valeur, 3) + ". La règle : 1,9 × C3 − C2. Tu peux aussi la recopier, pour voir sur le graphique où elle mène." };
}

// La colonne de la règle : ses 21 nombres (null là où une case n'en contient pas).
export function colonne(valeurs, lettre) {
  return Array.from({ length: NOMBRE_D_IMAGES }, (rien, n) => {
    const valeur = valeurs[lettre + ligneDeLImage(n)];
    return estUnNombre(valeur) ? valeur : null;
  });
}

// La première image où une colonne s'écarte du film de plus de « tolerance » cm.
// Rend null si elle le suit jusqu'au bout, ou si elle n'est pas complète.
export const TOLERANCE = 0.05;
export function premiereImageEcartee(positions, tolerance = TOLERANCE) {
  for (let n = 0; n < positions.length; n = n + 1) {
    if (positions[n] === null) return null;
    if (Math.abs(positions[n] - LECTURES[n]) > tolerance) return n;
  }
  return null;
}

// La formule, case D2 (l'instant 0), puis toute la colonne D une fois recopiée.
export function diagnosticDeLaFormule(valeurs) {
  const premiere = valeurs.D2;
  const sansNombre = messageSansNombre(premiere, "D2");
  if (sansNombre !== null) return { juste: false, complete: false, texte: sansNombre };
  if (!presque(premiere, DEPART, 0.005)) {
    return { juste: false, complete: false, texte: "À l'instant 0, ta formule donne " + ecrire(premiere, 3) + " cm. Le film dit 3,00 cm." };
  }
  const positions = colonne(valeurs, "D");
  if (positions.some((position) => position === null)) {
    return { juste: true, complete: false, texte: "À l'instant 0 : 3 × cos(0) + racine(10) × sin(0) = 3. La masse part bien de 3 cm. Recopie la formule vers le bas." };
  }
  const ecartee = premiereImageEcartee(positions);
  if (ecartee !== null) {
    return {
      juste: false, complete: true,
      texte: "Recopiée, ta formule quitte le film à l'image " + ecartee + " : elle dit " +
        ecrire(positions[ecartee], 2) + " cm, le film " + ecrire(LECTURES[ecartee], 2) + " cm. Regarde le graphique, puis corrige D2 et recopie.",
    };
  }
  return { juste: true, complete: true, texte: "La formule passe par les vingt et une images du film, sans calculer les images une à une." };
}

// Le sommet, case E2.
export function diagnosticDuSommet(valeur) {
  const sansNombre = messageSansNombre(valeur, "E2");
  if (sansNombre !== null) return { juste: false, texte: sansNombre };
  if (presque(valeur, AMPLITUDE, 0.005)) {
    return { juste: true, texte: ecrire(valeur, 3) + " cm : c'est le plus loin que va la masse. Le film ne montrait que " + ecrire(LECTURES[IMAGE_LA_PLUS_LOINTAINE], 2) + " cm, parce que le sommet tombe entre deux images." };
  }
  return { juste: false, texte: "Ta case vaut " + ecrire(valeur, 3) + ". La diagonale : racine(3 × 3 + 10)." };
}

// ---- Les annonces avant Giac -----------------------------------------------------------
// Une annonce : ce que le joueur attend, puis la commande envoyée à Giac.
// (Réponses de Giac relevées le 23 novembre 2026 avec le Giac du jeu : voir le scénario.)
export const ANNONCE_VITESSE = {
  demande: "L'ombre de la flèche est en cos(ωt). Sa vitesse est ce que devient (cos(ω(t + h)) − cos(ωt)) ÷ h quand h rétrécit : la limite de la station précédente. Tu vas la demander à Giac. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "−ω × sin(ωt)" },
    { id: "b", texte: "ω × cos(ωt)" },
    { id: "c", texte: "−sin(ωt)" },
  ],
  commande: "limit((cos(w*(t+h))-cos(w*t))/h,h=0)",
  cle: "giac-vitesse",
};
export const ANNONCE_CHANGEMENT = {
  demande: "Et le changement de vitesse ? Avec trois images qui se suivent, c'est ce que devient (cos(ω(t + h)) − 2 cos(ωt) + cos(ω(t − h))) ÷ h². Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "ω² × cos(ωt)" },
    { id: "b", texte: "−ω × cos(ωt)" },
    { id: "c", texte: "−ω² × cos(ωt)" },
  ],
  commande: "limit((cos(w*(t+h))-2*cos(w*t)+cos(w*(t-h)))/h^2,h=0)",
  cle: "giac-changement",
};
export const ANNONCE_CADENCE = {
  demande: "La flèche dit : le changement de vitesse vaut −ω² fois la position. L'équation de la station précédente dit : il vaut −(k ÷ m) fois la position. Donc ω est la racine de k ÷ m. Tu vas le demander à Giac, avec les unités : 4 N/m et 0,1 kg. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "40 par seconde" },
    { id: "b", texte: "6,32 par seconde" },
    { id: "c", texte: "0,16 par seconde" },
  ],
  commande: "mksa(sqrt(4_(N/m)/0.1_kg))",
  cle: "giac-cadence",
};
export const ANNONCE_FORMULE = {
  demande: "La masse part de 3 cm avec un élan de 20 cm/s. Tu vas demander à Giac la formule de ce mouvement. Dans la commande, y est la position, 40 est k ÷ m, et Giac appelle le temps x. Qu'attends-tu ?",
  reponses: [
    { id: "a", texte: "Un cosinus seul" },
    { id: "b", texte: "Un cosinus et un sinus" },
    { id: "c", texte: "Une droite" },
  ],
  commande: "desolve([y''+40*y=0,y(0)=3,y'(0)=20],y)",
  cle: "giac-formule",
};

// ---- L'épreuve ------------------------------------------------------------------------
// Premier défi : la masse part de sa position de repos, lancée à 30 cm/s.
export const ELAN_DE_L_EPREUVE = 30;
export const AMPLITUDE_DE_L_EPREUVE = amplitudeDuLancer(RAIDEUR, MASSE_EN_KG, 0, ELAN_DE_L_EPREUVE);   // 4,74 cm
export const DEFI_DU_LANCER = {
  demande: "La masse est à sa position de repos. On la lance à 30 cm/s. Jusqu'où ira-t-elle ? (La diagonale de la flèche : un côté vaut 0, l'autre 30 ÷ 6,325.)",
  reponses: [
    { id: "court", texte: "3,00 cm", valeur: 3 },
    { id: "juste", texte: "4,74 cm", valeur: AMPLITUDE_DE_L_EPREUVE },
    { id: "long", texte: "6,32 cm", valeur: CADENCE },
  ],
  duree: 1,                 // la durée de l'essai, en secondes : un aller-retour
};
// Où est la masse du premier défi à l'instant t.
export function positionDuLancer(t) {
  return positionLancee(RAIDEUR, MASSE_EN_KG, 0, ELAN_DE_L_EPREUVE, t);
}
// Ce qu'on dit après l'essai, selon la prévision.
export const BILAN_DU_LANCER = {
  court: "Ta prévision : 3,00 cm. La masse est allée plus loin, jusqu'à 4,74 cm. Avec un élan de 30 cm/s, le côté de la flèche vaut 30 ÷ 6,325 = 4,74 cm.",
  juste: "Ta prévision : 4,74 cm. La masse s'arrête juste dessus : 30 ÷ 6,325 = 4,74 cm.",
  long: "Ta prévision : 6,32 cm. La masse s'arrête avant, à 4,74 cm. On divise l'élan par la cadence : 30 ÷ 6,325 = 4,74 cm.",
};

// Second défi : une masse quatre fois plus lourde.
export const MASSE_LOURDE_EN_KG = 0.4;
export const PERIODE_LOURDE = periodeVraie(RAIDEUR, MASSE_LOURDE_EN_KG);                            // 1,987 s
export const PERIODE_LOURDE_DU_TABLEUR = periodeDeLaRegle(RAIDEUR, MASSE_LOURDE_EN_KG, PAS_DU_FILM);  // ce que donnerait la règle
export const COEFFICIENT_LOURD = coefficientDeLaRegle(RAIDEUR, MASSE_LOURDE_EN_KG, PAS_DU_FILM);      // 1,975
export const DEFI_DE_LA_MASSE = {
  demande: "On remplace la masse par une masse quatre fois plus lourde : 400 g. On la lâche à 5 cm. Combien de temps met-elle à revenir à son point de départ ?",
  reponses: [
    { id: "meme", texte: "0,99 s, comme avant", valeur: periodeVraie(RAIDEUR, MASSE_EN_KG) },
    { id: "double", texte: "1,99 s, deux fois plus", valeur: PERIODE_LOURDE },
    { id: "quadruple", texte: "3,97 s, quatre fois plus", valeur: 2 * PERIODE_LOURDE },
  ],
};
// Où est la masse lourde à l'instant t (elle est lâchée à 5 cm, sans élan).
export function positionDeLaMasseLourde(t) {
  return positionLancee(RAIDEUR, MASSE_LOURDE_EN_KG, 5, 0, t);
}
export const BILAN_DE_LA_MASSE = {
  meme: "Après 0,99 s, la masse lourde est de l'autre côté : elle n'a fait que la moitié de son aller-retour.",
  double: "Après 1,99 s, la masse lourde est revenue à son point de départ.",
  quadruple: "Après 3,97 s, la masse lourde est bien à son point de départ, mais pour la deuxième fois : elle a fait deux allers-retours.",
};

// ---- Les textes des étapes ---------------------------------------------------------------
export const TEXTES = {
  accroche: {
    consigne: "Berlin, 1743. Vingt-cinq ans avant de décrire le calcul pas à pas, Leonhard Euler publie une autre façon de résoudre une équation dont l'inconnue est un mouvement : deviner la forme de la réponse, et l'essayer. Dans l'épisode 4, l'ombre d'un plot qui tourne suivait une masse au bout d'un ressort.",
    geste: "Lance le disque, et regarde l'ombre et la masse.",
    suite: "L'ombre et la masse restent ensemble. Si un mouvement qui tourne en rond donne celui du ressort, la formule cherchée est peut-être celle d'une ombre.",
    bouton: "Regarder le montage",
  },
  montage: {
    consigne: "Le montage : le ressort du jeu (4 N/m), la masse de 100 g, et une flèche qui tourne à cadence régulière. On regarde l'ombre de la flèche sur la règle.",
    paragraphes: [
      "La cadence de la flèche se note ω (oméga) : l'angle dont elle tourne en une seconde, compté en radians. Un tour entier fait 6,28 radians.",
      "Si la flèche a pour longueur A, son ombre est en A × cos(ωt).",
      "Ce qu'on néglige : les frottements.",
    ],
    bouton: "Ouvrir le carnet",
  },
  carnet: {
    consigne: "Ton carnet : ce que tu apportes des stations et des épisodes déjà traversés.",
    paragraphes: [
      "De la station précédente : l'équation différentielle du ressort (la masse fois la dérivée seconde de la position vaut −k fois la position), et la règle « image suivante = 1,9 × image − image d'avant ».",
      "De l'épisode 4 : l'ombre d'un mouvement circulaire suit la masse du ressort.",
      "De l'épisode 3 : la durée d'un aller-retour dépend de la masse et de la raideur.",
    ],
    admis: "Ce qu'on admet ici : qu'il n'existe pas d'autres mouvements possibles que ceux que la formule donne.",
    bouton: "Faire un pari",
  },
  pari: {
    demande: "La masse est à 3 cm de sa position de repos, et on lui donne en plus un élan de 20 cm/s vers l'extérieur. Jusqu'où ira-t-elle ?",
    reponses: [
      { id: "trois", texte: "Elle reste à 3 cm, puis revient" },
      { id: "quatre", texte: "Jusqu'à 4,4 cm environ" },
      { id: "six", texte: "Jusqu'à 6,2 cm environ" },
    ],
    note: "Ton pari sera noté sur ta page. Pour le savoir : le film, puis la règle, puis une formule.",
    bouton: "Mesurer sur le film",
  },
  trouvaille: {
    consigne: "La trouvaille.",
    paragraphes: [
      "Une formule donne toutes les images d'un coup, et aussi ce qui se passe entre elles. C'est une SOLUTION de l'équation différentielle.",
      "Le rythme ne dépend que du ressort et de la masse : ω₀ = racine de k ÷ m. On l'appelle la PULSATION PROPRE.",
      "Jusqu'où va la masse (l'AMPLITUDE A) et à quel moment elle y passe (la PHASE φ) dépendent du départ : la position et la vitesse à l'instant 0. Ce sont les CONDITIONS INITIALES.",
      "Le tableur donnait le mouvement pour un départ et une masse. La formule les donne tous.",
    ],
    formule: "x(t) = A\\cos(\\omega_0 t + \\varphi), \\qquad \\omega_0 = \\sqrt{\\dfrac{k}{m}}",
    legende: "A est la longueur de la flèche, φ l'angle qu'elle fait à l'instant 0.",
    bouton: "Voir la carte souvenir",
  },
  carte: {
    consigne: "Ta carte souvenir : la flèche qui tourne, son ombre, et la formule.",
    cles: ["regle", "giac-formule", "sommet"],
    question: "« Vrai ou légende ? » Le sinus et le cosinus ont toujours été des fonctions que l'on dérive.",
    reponse: "Légende, selon l'historien Katz : c'est en cherchant les solutions de ces équations qu'Euler aurait été conduit à les traiter ainsi.",
    bouton: "Aller à la porte",
  },
  porte: {
    consigne: "La porte.",
    paragraphes: [
      "Le film et la formule disent où est la masse. Les jauges de l'épisode 5 disaient autre chose : une somme qui ne bouge pas. Cette somme connaît-elle aussi le mouvement ?",
      "C'est la question de la station suivante, « Une équation dans les jauges ». Elle n'est pas encore construite.",
    ],
  },
};

// Ce que la page rappelle du pari, une fois la règle recopiée.
export const RAPPEL_DU_PARI = {
  trois: "Ton pari : elle reste à 3 cm. Le film et la règle disent autre chose : l'élan l'emmène plus loin.",
  quatre: "Ton pari : 4,4 cm environ. Le film et la règle montrent la masse à 4,3 cm au plus loin : c'est bien de ce côté-là.",
  six: "Ton pari : 6,2 cm environ. Le film et la règle disent moins : un peu plus de 4,3 cm.",
};

// ---- Les textes du graphique ---------------------------------------------------------------
export const TEXTES_DU_GRAPHIQUE = {
  axeDuTemps: "temps (s)",
  axe: "position (cm)",
  film: "le film (colonne B)",
  regle: "ta règle (colonne C)",
  formule: "ta formule (colonne D)",
  courbe: "la formule, à tous les instants",
  noteRegle: "Les anneaux sont les nombres de ta colonne C. Une règle qui suit le film pose chaque anneau sur son rond.",
  noteFormule: "Les anneaux sont maintenant les nombres de ta colonne D : la formule, calculée à chaque instant du film.",
  noteSommet: "La courbe est la formule, calculée aussi entre les images. Son sommet passe au-dessus du rond le plus haut.",
  description: "Les positions du film et les nombres d'une colonne du tableur, en fonction du temps.",
};
// Le cadre du graphique : de 0 à 1 s, de −6 à 6 cm.
export const CADRE = { xMin: 0, xMax: (NOMBRE_D_IMAGES - 1) * PAS_DU_FILM, yMin: -6, yMax: 6 };
