/*
  L'ATELIER — LA LOGIQUE SANS ÉCRAN
  =================================
  Un atelier est une figure du moule qu'on MANIPULE (6 décembre 2026, décision de Jérôme :
  la physique et la chimie du collège se jouent dans des ateliers, pas dans des dessins).
  Le joueur attrape un corps du doigt et le lance ; un moteur physique (matter.js) le fait
  glisser, rebondir, se cogner ; le téléphone vibre au choc.

  Comme les autres figures, un atelier est une DONNÉE écrite dans la fiche :

    {
      type: "atelier",
      vue: [320, 220],                      // la taille du dessin, comme un dessin libre
      sol: { frottement: 0.02 },            // ce qui freine (0 : rien ; 0,1 : la moquette)
      corps: [                              // ce qu'on peut attraper (1 à 8)
        { id: "palet", forme: "disque", x: 80, y: 110, r: 16, masse: 1, classe: "p", nom: "le palet" },
        { id: "mur", forme: "boite", x: 300, y: 110, largeur: 10, hauteur: 80, fixe: true, classe: "gris" },
        { id: "balle", forme: "disque", x: 200, y: 110, r: 11, masse: 1, attrapable: false },   // bouge, mais ne se prend pas au doigt
      ],
      cibles: [{ id: "but", x: 260, y: 110, r: 28, classe: "jaune", nom: "la cible" }],   // 0 à 3
      poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "vers le nord" }],   // des forces toutes prêtes,
                                            // appliquées ensemble par le bouton « Pousser » (0 à 3)
      reglages: [{ cle: "frottement", nom: "Le sol", valeurs: [{ nom: "glace", valeur: 0.002 }, …] }],  // 0 à 2
      trace: true,                          // garder la trace du premier corps, tous les dixièmes de seconde
      objectif: { corps: "palet", cible: "but", mode: "passer", reglages: { bouchon: 1 } },   // facultatif : ce qu'il
                                            // faut réussir ; « reglages » : et les réglages qu'il faut avoir choisis
      poulies: { main: "main", charge: "seau", mobile: true, course: 200, plafond: 20 },   // facultatif :
                                            // une corde qui va de la charge à la main, par une poulie fixe
                                            // (et une poulie mobile sur la charge si « mobile ») ; on tire
                                            // la main vers le bas, la charge monte (voir § poulies)
      alt: "…",                             // la description, pour qui ne voit pas
    }

  LE MONDE VU DE CÔTÉ (7 décembre 2026, pour « La chute ») : monde: "cote". La pesanteur tire
  vers le bas, un sol ferme la vue en bas, le plafond est une vue plus haut (une balle lancée
  en l'air sort et revient). 100 pixels valent 1 m (PIXELS_PAR_METRE) : 1 pixel, 1 cm.

    {
      type: "atelier", monde: "cote", vue: [320, 280],
      pesanteur: 9.8,                       // en m/s² (9,8 la Terre, 1,6 la Lune) ; 9,8 si rien
      decor: "herbe",                       // le sol dessiné : "gris" (rien), "herbe", "eau"
      sol: { frottement: 0 },               // de côté, c'est l'AIR qui freine (0 si rien)
      corps: [
        { id: "planche", forme: "boite", x: 160, y: 236, largeur: 300, hauteur: 10, angle: 5.7, fixe: true, classe: "jaune" },
                                            // angle : en degrés, le bout droit descend si positif
        { id: "bille", forme: "disque", x: 22, pose: "planche", r: 9, tenu: true, classe: "rouge", nom: "la bille" },
                                            // pose : posée sur le dessus de cette boîte fixe (y se calcule) ;
                                            // tenu : retenue en l'air jusqu'au bouton « Lâcher »
        { id: "bateau", forme: "boite", x: 80, y: 217, largeur: 110, hauteur: 22, fixe: true, vitesse: 80 },
                                            // vitesse : en pixels par seconde, le corps avance tout seul
                                            // (sans physique : il est posé plus loin à chaque image, et
                                            // s'arrête au bord de la vue)
        { id: "mat", forme: "boite", x: 80, y: 146, largeur: 6, hauteur: 120, fixe: true, suit: "bateau" },
                                            // suit : avance avec ce corps ; un corps tenu qui suit part
                                            // avec sa vitesse quand on le lâche
      ],
      cibles: [{ id: "pied", x: 94, y: 198, r: 14, suit: "bateau", nom: "le pied du mât" }],   // suit : idem
      trace: { chaque: 500, repere: "bateau" },   // une marque toutes les 500 ms ; « repere » : les marques
                                            // sont gardées PAR RAPPORT à ce corps (vue du bateau)
      compteur: "ecarts",                   // en haut à droite : t, et les écarts entre marques en cm ;
                                            // "vitesses" : et l'écart divisé par le temps, en cm/s
      reglages: [{ cle: "angle", corps: "planche", nom: "La pente", valeurs: [{ nom: "douce", valeur: 5.7 }, …] }],
                                            // de côté : "pesanteur" (Terre / Lune si rien), "angle" et
                                            // "vitesse" d'un corps (tout est remis en place au changement)
      alt: "…",
    }

  La bille glisse sans frotter sur la planche (le moteur fait des polygones, qui ne roulent
  pas bien) : elle est seulement DESSINÉE qui tourne. Son mouvement est celui du plan incliné
  sans frottement : d = ½ a t², a = g sin(angle).

  LE MONDE D'UN ASTRE (7 décembre 2026, pour « Le ciel ») : monde: "astre". Un astre rond au
  milieu attire tout vers son centre, en 1/d² : à la distance d de son centre, la pesanteur
  vaut g × (r/d)². Pas de bords : un boulet lancé trop fort s'en va pour de bon.

    {
      type: "atelier", monde: "astre", vue: [320, 280],
      astre: { x: 160, y: 150, r: 64, g: 99, nom: "la Terre" },   // g : la pesanteur à la surface, en
                                            // pixels par seconde carrée (99 : une orbite basse en 6 s)
      corps: [{ id: "boulet", forme: "disque", x: 160, y: 70, r: 5, tenu: true, classe: "e", nom: "le boulet" }],
      tir: { corps: "boulet", dx: 1, dy: 0, vitesse: 54 },   // le bouton « Tirer » lance ce corps dans cette
                                            // direction, à « vitesse » pixels par seconde ; un canon
                                            // est dessiné là où il part
      reglages: [{ cle: "tir", nom: "Le tir", valeurs: [{ nom: "3 km/s", valeur: 27 }, …] }],   // la vitesse du tir
                                            // (les noms disent l'échelle de la vraie Terre) ;
                                            // "distance" avec « corps » : à combien de rayons du
                                            // centre le corps est posé (tout est remis en place)
      compteur: "pesanteur",                // en haut à droite : la distance du premier corps au centre
                                            // en rayons, et la pesanteur « g ÷ … » ; une flèche sur
                                            // le corps montre la force
      trace: { chaque: 200 },
      alt: "…",
    }

  LE MONDE DE LA PRESSION (8 décembre 2026, pour « Le poids de l'air ») : monde: "pression".
  Pas de moteur physique : un CURSEUR (le premier corps) qu'on traîne sur un axe, entre deux
  bornes, et un MANOMÈTRE qui écrit ce qui se passe. Six modes, un par étape de l'île :

    {
      type: "atelier", monde: "pression", vue: [320, 280],
      pression: { mode: "profondeur", profondeur: 40 },   // le mode, et ses nombres (voir DEFAUTS_DE_PRESSION)
      corps: [{ id: "sonde", forme: "disque", x: 200, y: 60, r: 10, classe: "jaune", nom: "la sonde" }],
      reglages: [{ cle: "liquide", nom: "Le liquide" }],  // les réglages du mode (REGLAGES_DE_PRESSION)
      alt: "…",
    }

    surface     le marcheur (une boîte) traîné sur la neige, de gauche à droite ; « appui » (la
                surface sous ses pieds, en cm²) et « masse » (en kg) ; la neige cède au-delà de
                « seuil » pascals : il s'enfonce et n'avance plus ;
    barometre   le tube de Torricelli (une boîte) qu'on soulève dans sa cuve ; « liquide » (kg/m³)
                et « air » (hPa) : la colonne monte à p ÷ (ρ g), quoi que fasse le tube ;
    profondeur  la sonde (un disque) qu'on descend dans l'eau ; « profondeur » : celle du bas
                de la vue, en mètres ; p = p₀ + ρ g h ;
    verin       le petit piston (une boîte) qu'on pousse en bas, le grand piston (la deuxième
                boîte) monte de « rapport » fois moins ; ce qui « suit » le grand piston monte
                avec lui ; « charge » (N) et « bras » (N, ce qu'on sait pousser : au-delà, le
                piston est bloqué) ; « course » en pixels ;
    seringue    le piston (une boîte) qu'on enfonce ; « volume » (mL), « rapport » (on ne serre
                pas plus que ça), « contenu » (1 l'air, 0 l'eau : rien ne bouge), « bouchon »
                (1 bouchée : p × V constant, le piston revient ; 0 ouverte : 1 bar) ;
    altitude    le ballon (un disque) qu'on monte le long de la montagne ; « sommet » : l'altitude
                du haut de la vue ; la pression suit l'atmosphère standard, le ballon gonfle.

  Les cibles et l'objectif marchent comme ailleurs (le curseur, ou ce qui suit le grand
  piston). L'élément racine expose data-mesure : les lignes du manomètre, séparées par « | ».

  LE MONDE DE LA CHALEUR (9 décembre 2026, pour « Le chaud et le froid ») : monde: "chaleur".
  Comme la pression : pas de moteur, un CURSEUR (le premier corps, un disque) traîné sur un
  axe, et un THERMOMÈTRE qui écrit ce qui se passe. Trois modes :

    {
      type: "atelier", monde: "chaleur", vue: [320, 280],
      chaleur: { mode: "barre", matiere: 4 },      // le mode, et ses nombres (voir DEFAUTS_DE_CHALEUR)
      corps: [{ id: "sonde", forme: "disque", x: 80, y: 131, r: 8, classe: "jaune", nom: "la sonde" }],
      reglages: [{ cle: "matiere", nom: "La matière" }],   // les réglages du mode (REGLAGES_DE_CHALEUR)
      alt: "…",
    }

    barre     la sonde traînée le long d'une barre dont le bout gauche trempe dans la soupe à
              « chaud » °C, le reste à « froid » ; le temps passe « vitesse » fois plus vite
              (jusqu'à « duree » secondes) ; « matiere » : la diffusivité en mm²/s (inox 4,
              cuivre 111, bois 0,15) ; T(x, t) = froid + (chaud − froid) erfc(x ÷ 2√(a t)) ;
    soleil    le soleil traîné du matin au soir au-dessus de deux bacs qui reçoivent la même
              chaleur (« chaleur » kJ au bout du jour) : un kilo de sable (« sable » J/(kg·°C))
              et « masse » kg de « bac » (eau 4 185, huile 2 000, fer 450) ; ΔT = Q ÷ (m c) ;
    grains    la molette d'un thermomètre, de « min » à « max » °C, et une boîte de
              molécules qui s'agitent d'autant plus que c'est chaud ; « molecules » : la masse
              d'une mole en grammes (18 l'eau, 29 l'air), qui dit la vitesse √(3RT ÷ M) et où ça
              fond et bout ; « pollen » (1 : un grain bousculé) ; « kelvin » (1 : la ligne en K) ;
              la molette bute au zéro absolu, −273,15 °C.

  Une poussée est une force pendant un court instant : elle donne au corps un élan dx, dy
  DIVISÉ PAR SA MASSE (une masse de 2 part deux fois moins vite). Deux poussées sur deux
  corps différents (Nour pousse Elias, Elias pousse Nour) se dessinent chacune sur son corps.

  Les poulies : la main (un corps non fixe) ne bouge que de haut en bas, sur « course »
  pixels sous son point de départ ; la charge monte d'autant (une poulie fixe) ou de moitié
  (une poulie mobile en plus). 100 pixels valent 1 m : l'atelier affiche la corde tirée et la
  montée de la charge. Aucune physique : la charge suit la main.

  Ce fichier ne dessine rien et ne connaît pas matter.js : il range ce qui se calcule et se
  vérifie sans écran. Atelier.svelte fait le reste. Vérifié par atelier.test.js.
*/
import { CLASSES } from "../episodes/moule/moule.js";
import { COULEURS, ENCRE, ENCRE_DOUCE, nombre } from "./mondes/commun.js";
import { MONDES_A_CURSEUR } from "./mondes/index.js";
export { COULEURS, ENCRE, ENCRE_DOUCE, nombre, MONDES_A_CURSEUR };

// Les sols proposés par défaut quand un réglage « frottement » ne donne pas ses valeurs.
export const SOLS = [
  { nom: "glace", valeur: 0.002 },
  { nom: "parquet", valeur: 0.02 },
  { nom: "moquette", valeur: 0.08 },
];
// Les pesanteurs proposées par défaut par un réglage « pesanteur », en m/s².
export const PESANTEURS = [
  { nom: "Terre", valeur: 9.8 },
  { nom: "Lune", valeur: 1.6 },
];
// Les valeurs qu'un réglage prend s'il ne donne pas les siennes.
export const VALEURS_PAR_DEFAUT = {
  frottement: SOLS, pesanteur: PESANTEURS,
  // Le monde de la pression : les liquides du baromètre, le temps qu'il fait, ce qu'il y a dans la seringue, son bouchon.
  liquide: [{ nom: "mercure", valeur: 13600 }, { nom: "eau", valeur: 1000 }],
  air: [{ nom: "beau temps", valeur: 1040 }, { nom: "temps moyen", valeur: 1013 }, { nom: "tempête", valeur: 980 }],
  contenu: [{ nom: "de l'air", valeur: 1 }, { nom: "de l'eau", valeur: 0 }],
  bouchon: [{ nom: "bouchée", valeur: 1 }, { nom: "ouverte", valeur: 0 }],
  // Le monde de la chaleur : la matière de la barre (sa diffusivité en mm²/s), ce qu'il y a
  // dans le bac (sa capacité thermique en J/(kg·°C)), les molécules de la boîte (la masse
  // d'une mole en grammes), le grain de pollen.
  matiere: [{ nom: "inox", valeur: 4 }, { nom: "cuivre", valeur: 111 }, { nom: "bois", valeur: 0.15 }],
  bac: [{ nom: "de l'eau", valeur: 4185 }, { nom: "de l'huile", valeur: 2000 }, { nom: "du fer", valeur: 450 }],
  molecules: [{ nom: "d'eau", valeur: 18 }, { nom: "d'air", valeur: 29 }],
  pollen: [{ nom: "rien", valeur: 0 }, { nom: "du pollen", valeur: 1 }],
  // Les mondes à curseur du 10 décembre (circuit, aimant, optique) : leurs valeurs, dans leurs fichiers.
  ...Object.assign({}, ...Object.values(MONDES_A_CURSEUR).map((m) => m.valeurs)),
};
// Les clés de réglage, et ce qu'elles touchent : le monde entier, ou un corps.
export const REGLAGES = ["frottement", "pesanteur", "angle", "vitesse", "tir", "distance", "appui", "masse", "liquide", "air", "rapport", "charge", "contenu", "bouchon", "matiere", "bac", "molecules", "pollen",
  ...new Set(Object.values(MONDES_A_CURSEUR).flatMap((m) => Object.values(m.reglages).flat()))];
const REGLAGES_D_UN_CORPS = ["angle", "vitesse", "distance"];
const REGLAGES_DE_COTE = ["pesanteur", "angle", "vitesse"];
const REGLAGES_D_UN_ASTRE = ["tir", "distance"];
// Les sols dessinés du monde de côté.
export const DECORS = ["gris", "herbe", "eau"];

// ---- Le monde de la pression (8 décembre 2026, pour « Le poids de l'air ») ---------------
// Les six modes du manomètre : ce que le curseur fait, et ce qui se mesure.
export const MODES_DE_PRESSION = ["surface", "barometre", "profondeur", "verin", "seringue", "altitude"];
// Les réglages que chaque mode accepte.
export const REGLAGES_DE_PRESSION = {
  surface: ["appui", "masse"], barometre: ["liquide", "air"], profondeur: ["liquide"],
  verin: ["rapport", "charge"], seringue: ["contenu", "bouchon"], altitude: [],
};
// Ce que chaque mode prend si la fiche et les réglages ne disent rien.
export const DEFAUTS_DE_PRESSION = {
  surface: { masse: 40, appui: 400, seuil: 15000 },                      // kg, cm², Pa
  barometre: { liquide: 13600, air: 1013 },                              // kg/m³, hPa
  profondeur: { liquide: 1000, profondeur: 40 },                         // kg/m³, m (le bas de la vue)
  verin: { rapport: 4, charge: 2000, bras: 500, course: 120 },           // S₂ ÷ S₁, N, N, pixels
  seringue: { contenu: 1, bouchon: 1, volume: 60, rapport: 4, course: 160 },   // 1 l'air, 1 bouchée, mL, V₀ ÷ V au plus, pixels
  altitude: { sommet: 10000 },                                           // m (le haut de la vue)
};
// Les bornes des nombres d'un atelier de pression, dans la fiche comme dans les valeurs d'un réglage.
export const BORNES_DE_PRESSION = {
  masse: [1, 1000], appui: [0.5, 1e5], seuil: [1000, 1e7], liquide: [500, 20000], air: [500, 1100], profondeur: [5, 200],
  rapport: [1, 100], charge: [10, 1e5], bras: [10, 1e4], course: [40, 240], contenu: [0, 1], bouchon: [0, 1], volume: [5, 1000], sommet: [1000, 11000],
};
export const PRESSION_DE_L_AIR = 1013.25;   // hPa au niveau de la mer
export const G = 9.8;                       // m/s²

// ---- Le monde de la chaleur (9 décembre 2026, pour « Le chaud et le froid ») -------------
// Les trois modes du thermomètre : la barre chauffée au bout, les bacs sous le soleil, la boîte de molécules.
export const MODES_DE_CHALEUR = ["barre", "soleil", "grains"];
// Les réglages que chaque mode accepte.
export const REGLAGES_DE_CHALEUR = { barre: ["matiere"], soleil: ["bac", "masse"], grains: ["molecules", "pollen"] };
// Ce que chaque mode prend si la fiche et les réglages ne disent rien.
export const DEFAUTS_DE_CHALEUR = {
  barre: { matiere: 4, chaud: 80, froid: 20, longueur: 20, vitesse: 10, duree: 1800 },   // mm²/s, °C, °C, cm, fois plus vite, s au plus
  soleil: { bac: 4185, masse: 1, chaleur: 24, depart: 20, sable: 800 },                 // J/(kg·°C), kg, kJ par bac au bout du jour, °C, J/(kg·°C)
  grains: { molecules: 18, pollen: 0, min: -50, max: 150, depart: 20, kelvin: 0 },      // g/mol, 0 ou 1, °C, °C, °C au départ, 0 ou 1
};
// Les bornes des nombres d'un atelier de chaleur, dans la fiche comme dans les valeurs d'un réglage.
export const BORNES_DE_CHALEUR = {
  matiere: [0.05, 200], chaud: [30, 300], froid: [-50, 40], longueur: [5, 100], vitesse: [1, 100], duree: [60, 7200],
  bac: [100, 5000], masse: [0.1, 1e6], chaleur: [1, 1000], depart: [-273.15, 1000], sable: [100, 5000],
  molecules: [2, 200], pollen: [0, 1], min: [-300, 500], max: [-200, 1000], kelvin: [0, 1],
};
export const ZERO_ABSOLU = -273.15;         // °C : le fond
export const R_DES_GAZ = 8.314;             // J/(mol·K)
// Ce qu'on met dans la boîte des grains, par masse d'une mole en grammes : son nom, où ça fond et où ça bout (°C).
export const MOLECULES = {
  18: { nom: "l'eau", fusion: 0, ebullition: 100 },
  29: { nom: "l'air", fusion: -213, ebullition: -194 },
};
// Ce qu'il y a dans le bac du soleil, par capacité thermique.
const NOMS_DES_BACS = { 4185: "l'eau", 2000: "l'huile", 450: "le fer" };

// Les couleurs des classes d'une forme, les mêmes que dans Figure.svelte (le canevas ne lit
// pas les feuilles de style). « p » et « q » prennent la couleur de l'île, donnée à part.
// (COULEURS, ENCRE et ENCRE_DOUCE sont dans mondes/commun.js, et réexportées ici.)
export const SOMME = "#e65100";          // la flèche somme, comme sur le ressort (--fleche-somme)

/**
 * La couleur de remplissage d'une classe.
 * Reçoit : classe ("p", "rouge"…), accent (la couleur de l'île).
 * Renvoie : une couleur CSS.
 */
export function couleur(classe, accent) {
  if (classe === "p") return accent;
  if (classe === "q") return "#e8e8e8";    // approché : l'île en clair se calcule mal sans CSS
  return COULEURS[classe] ?? accent;
}

// Un corps est-il dans sa cible ? Le centre du corps à moins du rayon de la cible.
export function estDansLaCible(corps, cible) {
  const dx = corps.x - cible.x, dy = corps.y - cible.y;
  return Math.sqrt(dx * dx + dy * dy) <= cible.r;
}

/**
 * La somme de plusieurs poussées.
 * Reçoit : poussees, [{ corps, dx, dy }, …] ; corps, facultatif : ne compter que les poussées sur ce corps.
 * Renvoie : { dx, dy }.
 */
export function sommeDesPoussees(poussees, corps) {
  return poussees
    .filter((p) => corps === undefined || p.corps === corps)
    .reduce((somme, p) => ({ dx: somme.dx + p.dx, dy: somme.dy + p.dy }), { dx: 0, dy: 0 });
}

/**
 * L'élan qu'une poussée donne à un corps : la même poussée fait partir une masse double
 * deux fois moins vite.
 * Reçoit : poussee, { dx, dy } ; masse, celle du corps (1 si la fiche n'en donne pas).
 * Renvoie : { vx, vy }, la vitesse gagnée.
 */
export function elanDUnePoussee(poussee, masse = 1) {
  return { vx: poussee.dx / masse, vy: poussee.dy / masse };
}

// L'échelle des poulies et du monde de côté : 100 pixels pour un mètre, donc 1 pixel par centimètre.
export const PIXELS_PAR_METRE = 100;

/**
 * L'échelle de pesanteur à donner au moteur pour qu'un corps tombe comme dans la vraie vie.
 * Reçoit : pesanteur, en m/s² (9,8 sur Terre).
 * Renvoie : « gravity.scale » de matter.js (l'accélération en pixels par milliseconde carrée).
 */
export function echelleDeLaPesanteur(pesanteur) {
  return (pesanteur * PIXELS_PAR_METRE) / 1e6;
}

/**
 * Où poser un disque sur le dessus d'une boîte penchée, pour qu'il la touche sans s'y enfoncer.
 * Reçoit : disque, { x, r } ; planche, { x, y, largeur, hauteur, angle } (angle en degrés,
 *          le bout droit descend si positif).
 * Renvoie : y, le centre du disque.
 */
export function poseSurLaPlanche(disque, planche) {
  const theta = ((planche.angle ?? 0) * Math.PI) / 180;
  const dessus = planche.y + (disque.x - planche.x) * Math.tan(theta) - planche.hauteur / 2 / Math.cos(theta);
  return dessus - disque.r / Math.cos(theta);
}

/**
 * La pesanteur d'un astre à une distance de son centre, et la direction vers le centre.
 * Reçoit : astre, { x, y, r, g } ; position, { x, y } du corps.
 * Renvoie : { a, ux, uy, rapport } : l'accélération en pixels par seconde carrée, le vecteur
 *           unitaire vers le centre, et « rapport » = (d / r)², ce par quoi g est divisé.
 */
export function pesanteurDeLAstre(astre, position) {
  const dx = astre.x - position.x, dy = astre.y - position.y;
  const d = Math.max(1e-6, Math.hypot(dx, dy));
  const rapport = (d / astre.r) ** 2;
  return { a: astre.g / rapport, ux: dx / d, uy: dy / d, rapport, d };
}

/**
 * La vitesse qu'il faut, à une distance du centre, pour tourner en rond sans tomber ni s'éloigner.
 * Reçoit : astre, { r, g } ; d, la distance au centre.
 * Renvoie : des pixels par seconde.
 */
export function vitesseDOrbite(astre, d) {
  return Math.sqrt((astre.g * astre.r * astre.r) / d);
}

/**
 * L'intervalle entre deux marques de la trace.
 * Reçoit : trace, true ou { chaque } (en millisecondes).
 * Renvoie : des millisecondes (100 si la fiche ne dit rien).
 */
export function intervalleDeLaTrace(trace) {
  return trace && typeof trace === "object" && trace.chaque !== undefined ? trace.chaque : 100;
}

/**
 * Les écarts entre marques successives de la trace : le chemin fait d'une image à l'autre.
 * Reçoit : marques, [{ x, y }, …].
 * Renvoie : des pixels, donc des centimètres (une liste plus courte d'un).
 */
export function ecartsDeLaTrace(marques) {
  return marques.slice(1).map((m, i) => Math.hypot(m.x - marques[i].x, m.y - marques[i].y));
}

/**
 * Les vitesses d'une image à l'autre : l'écart divisé par le temps.
 * Reçoit : marques, [{ x, y }, …] ; chaque, l'intervalle en millisecondes.
 * Renvoie : des centimètres par seconde.
 */
export function vitessesDeLaTrace(marques, chaque) {
  return ecartsDeLaTrace(marques).map((ecart) => (ecart * 1000) / chaque);
}

/**
 * Où en sont la corde et la charge, pour une main tirée vers le bas.
 * Reçoit : poulies, { mobile, course } ; yMain, où est la main ; departMain, où elle était ;
 *          departCharge, où était la charge.
 * Renvoie : { yMain, yCharge, tiree, montee } : la main remise dans sa course, la charge qui
 *           la suit (de moitié avec une poulie mobile), la corde tirée et la montée, en mètres.
 */
export function chargeDesPoulies(poulies, yMain, departMain, departCharge) {
  const course = Math.min(poulies.course, Math.max(0, yMain - departMain));
  const rapport = poulies.mobile ? 2 : 1;
  return {
    yMain: departMain + course,
    yCharge: departCharge - course / rapport,
    tiree: course / PIXELS_PAR_METRE,
    montee: course / rapport / PIXELS_PAR_METRE,
  };
}

/**
 * La vitesse d'un lancer, lue sur les derniers passages du doigt.
 * Reçoit : passages, [{ x, y, t }, …] (t en millisecondes), les plus récents en dernier ;
 *          plafond, la vitesse maximale, en pixels par milliseconde.
 * Renvoie : { vx, vy } en pixels par milliseconde (0 si le doigt s'est arrêté avant de lâcher).
 */
export function vitesseDuLancer(passages, plafond = 1.6) {
  if (passages.length < 2) return { vx: 0, vy: 0 };
  const dernier = passages[passages.length - 1];
  // On remonte au plus 80 ms en arrière : c'est le geste de la fin qui compte.
  let premier = dernier;
  for (let i = passages.length - 2; i >= 0 && dernier.t - passages[i].t <= 80; i--) premier = passages[i];
  const dt = dernier.t - premier.t;
  if (dt <= 0) return { vx: 0, vy: 0 };
  let vx = (dernier.x - premier.x) / dt, vy = (dernier.y - premier.y) / dt;
  const v = Math.sqrt(vx * vx + vy * vy);
  if (v > plafond) { vx *= plafond / v; vy *= plafond / v; }
  return { vx, vy };
}

// (nombre(), qui écrit un nombre à la française, est dans mondes/commun.js, et réexporté ici.)

/**
 * La pression de l'air à une altitude, dans l'atmosphère standard.
 * Reçoit : altitude, en mètres (de 0 à 11 000).
 * Renvoie : des hectopascals (1 013 au niveau de la mer, 505 à 5 500 m, 314 au sommet de l'Everest).
 */
export function pressionDeLAir(altitude) {
  return PRESSION_DE_L_AIR * Math.pow(1 - 2.25577e-5 * Math.min(11000, altitude), 5.25588);
}

/**
 * La pression au fond d'un liquide : celle de l'air, plus le poids de la colonne de liquide.
 * Reçoit : profondeur, en mètres ; liquide, sa masse volumique en kg/m³ (1 000 l'eau).
 * Renvoie : des pascals (201 000 à 10 m sous l'eau : le double de la surface).
 */
export function pressionSousLeLiquide(profondeur, liquide = 1000) {
  return PRESSION_DE_L_AIR * 100 + liquide * G * profondeur;
}

/**
 * La hauteur de liquide que l'air peut porter : le baromètre de Torricelli.
 * Reçoit : air, en hectopascals ; liquide, en kg/m³.
 * Renvoie : des mètres (0,76 de mercure, 10,3 d'eau, à 1 013 hPa).
 */
export function hauteurDeLaColonne(air, liquide) {
  return (air * 100) / (liquide * G);
}

/**
 * La pression d'un gaz qu'on serre sans le chauffer : p × V ne change pas (Boyle-Mariotte).
 * Reçoit : volume0 et pression0 au départ ; volume, maintenant.
 * Renvoie : la pression maintenant, dans l'unité de pression0.
 */
export function pressionDUnGaz(volume0, volume, pression0 = 1) {
  return (pression0 * volume0) / volume;
}

/**
 * La pression d'un poids sur le sol : la force divisée par la surface.
 * Reçoit : masse, en kg ; appui, la surface en cm².
 * Renvoie : des pascals (9 800 pour 40 kg sur 400 cm²).
 */
export function pressionSurLeSol(masse, appui) {
  return (masse * G) / (appui / 1e4);
}

/**
 * Les nombres d'un atelier de pression, une fois les réglages choisis.
 * Reçoit : pression, la donnée de la fiche ({ mode, … }) ; choisis, { cle: valeur } des réglages.
 * Renvoie : les défauts du mode, recouverts par la fiche, recouverts par les réglages.
 */
export function reglagesDeLaPression(pression, choisis = {}) {
  return { ...DEFAUTS_DE_PRESSION[pression.mode], ...pression, ...choisis };
}

/**
 * Ce que le manomètre écrit, et les nombres dont le dessin a besoin.
 * Reçoit : pression, la donnée de la fiche ; s, où en est le curseur, de 0 (au départ) à 1
 *          (au bout de sa course) ; choisis, les réglages choisis ({ cle: valeur }).
 * Renvoie : { lignes, jauge, … } : les lignes du manomètre ; la jauge { valeur, min, max,
 *           unite } ou null ; et, selon le mode : poids, surface, pression (Pa), enfonce ;
 *           air, hauteur (m) ; profondeur, bar ; pousse, bloque, descente, montee (m) ;
 *           volume, bar ; altitude, hPa, gonfle (le rapport des volumes).
 */
export function mesuresDeLaPression(pression, s, choisis = {}) {
  const r = reglagesDeLaPression(pression, choisis);
  const mode = pression.mode;
  if (mode === "surface") {
    const poids = r.masse * G, p = pressionSurLeSol(r.masse, r.appui), enfonce = p > r.seuil;
    return {
      poids, surface: r.appui, pression: p, enfonce, jauge: null,
      lignes: ["poids : " + nombre(poids) + " N", "surface : " + nombre(r.appui) + " cm²", "pression : " + nombre(p) + " Pa",
        (enfonce ? "la neige cède" : "la neige porte") + " (jusqu'à " + nombre(r.seuil) + " Pa)"],
    };
  }
  if (mode === "barometre") {
    const hauteur = hauteurDeLaColonne(r.air, r.liquide);
    const mercure = r.liquide >= 5000;
    return {
      air: r.air, hauteur, mercure, jauge: { valeur: r.air, min: 950, max: 1050, unite: "hPa" },
      lignes: ["air : " + nombre(r.air) + " hPa", "colonne : " + (mercure ? nombre(hauteur * 100, 1) + " cm" : nombre(hauteur, 1) + " m")],
    };
  }
  if (mode === "profondeur") {
    const profondeur = s * r.profondeur, bar = pressionSousLeLiquide(profondeur, r.liquide) / 1e5;
    return {
      profondeur, bar, jauge: { valeur: bar, min: 0, max: Math.max(2, Math.ceil(pressionSousLeLiquide(r.profondeur, r.liquide) / 1e5)), unite: "bar" },
      lignes: ["profondeur : " + nombre(profondeur, 1) + " m", "pression : " + nombre(bar, 1) + " bar"],
    };
  }
  if (mode === "verin") {
    const pousse = r.charge / r.rapport, bloque = pousse > r.bras;
    const descente = bloque ? 0 : (s * r.course) / PIXELS_PAR_METRE, montee = descente / r.rapport;
    return {
      pousse, bloque, descente, montee, jauge: null,
      lignes: ["la charge : " + nombre(r.charge) + " N", "tu pousses : " + nombre(pousse) + " N" + (bloque ? ", trop lourd" : ""),
        "ton piston : − " + nombre(descente * 100) + " cm", "la charge : + " + nombre(montee * 100, montee > 0 && montee * 100 < 10 ? 1 : 0) + " cm"],
    };
  }
  if (mode === "seringue") {
    const serre = r.contenu > 0 ? s * (1 - 1 / r.rapport) : 0;
    const volume = r.volume * (1 - serre), bar = r.bouchon > 0 ? pressionDUnGaz(r.volume, volume) : 1;
    const lignes = ["volume : " + nombre(volume) + " mL", "pression : " + nombre(bar, 1) + " bar"];
    if (r.contenu <= 0) lignes.push("l'eau ne se serre pas");
    else if (r.bouchon > 0) lignes.push("p × V = " + nombre(bar * volume));
    else lignes.push("l'air s'échappe");
    return { volume, bar, jauge: { valeur: bar, min: 0, max: r.rapport + 1, unite: "bar" }, lignes };
  }
  // altitude
  const altitude = s * r.sommet, hPa = pressionDeLAir(altitude), gonfle = PRESSION_DE_L_AIR / hPa;
  return {
    altitude, hPa, gonfle, jauge: { valeur: hPa, min: 0, max: 1100, unite: "hPa" },
    lignes: ["altitude : " + nombre(Math.round(altitude / 10) * 10) + " m", "pression : " + nombre(hPa) + " hPa", "le ballon : volume × " + nombre(gonfle, 1)],
  };
}

/**
 * La fonction d'erreur complémentaire, erfc(x), à 1,5 × 10⁻⁷ près (Abramowitz et Stegun, 7.1.26).
 * Reçoit : x. Renvoie : de 2 (x très négatif) à 0 (x très positif) ; 1 en 0.
 */
export function erfc(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? 1 - y : 1 + y;
}

/**
 * La température le long d'une barre dont un bout est tenu chaud : la conduction.
 * Reçoit : x, la distance au bout chaud en cm ; t, le temps en secondes depuis qu'on chauffe ;
 *          matiere, la diffusivité en mm²/s (inox 4, cuivre 111, bois 0,15) ; chaud et froid, en °C.
 * Renvoie : des °C (l'inox, à 5 cm après 5 min : 38 °C ; le bois : 20 °C).
 */
export function temperatureDeLaBarre(x, t, matiere, chaud = 80, froid = 20) {
  if (t <= 0) return x <= 0 ? chaud : froid;
  return froid + (chaud - froid) * erfc((x * 10) / (2 * Math.sqrt(matiere * t)));
}

/**
 * De combien monte ce qui reçoit de la chaleur.
 * Reçoit : chaleur, en joules ; masse, en kg ; capacite, en J/(kg·°C) (4 185 l'eau, 800 le sable).
 * Renvoie : des °C (24 000 J sur 1 kg d'eau : 5,7 °C ; sur 1 kg de sable : 30 °C).
 */
export function echauffement(chaleur, masse, capacite) {
  return chaleur / (masse * capacite);
}

// Des °C aux kelvins : on compte depuis le fond.
export function kelvins(celsius) {
  return celsius - ZERO_ABSOLU;
}

/**
 * La vitesse moyenne des molécules d'un gaz : √(3 R T ÷ M).
 * Reçoit : celsius ; molecules, la masse d'une mole en grammes (29 l'air, 18 l'eau).
 * Renvoie : des m/s (l'air à 20 °C : 502 ; 0 au zéro absolu).
 */
export function vitesseDesMolecules(celsius, molecules = 29) {
  return Math.sqrt((3 * R_DES_GAZ * Math.max(0, kelvins(celsius))) / (molecules / 1000));
}

/**
 * L'état de ce qu'il y a dans la boîte : solide sous la fusion, gaz au-dessus de l'ébullition.
 * Reçoit : celsius ; molecules (18 ou 29 ; autre chose : toujours un gaz).
 * Renvoie : "solide", "liquide" ou "gaz".
 */
export function etatDeLaMatiere(celsius, molecules) {
  const m = MOLECULES[molecules];
  if (!m) return "gaz";
  return celsius < m.fusion ? "solide" : celsius < m.ebullition ? "liquide" : "gaz";
}

/**
 * Les nombres d'un atelier de chaleur, une fois les réglages choisis.
 * Reçoit : chaleur, la donnée de la fiche ({ mode, … }) ; choisis, { cle: valeur } des réglages.
 * Renvoie : les défauts du mode, recouverts par la fiche, recouverts par les réglages.
 */
export function reglagesDeLaChaleur(chaleur, choisis = {}) {
  return { ...DEFAUTS_DE_CHALEUR[chaleur.mode], ...chaleur, ...choisis };
}

/**
 * Où le curseur part, de 0 à 1 : au bout chaud de la barre, au matin, à la température de départ.
 * Reçoit : chaleur, la donnée de la fiche ; choisis, les réglages choisis.
 * Renvoie : s, de 0 à 1.
 */
export function departDuCurseur(chaleur, choisis = {}) {
  if (chaleur.mode !== "grains") return 0;
  const r = reglagesDeLaChaleur(chaleur, choisis);
  return Math.min(1, Math.max(0, (r.depart - r.min) / (r.max - r.min)));
}

/**
 * Jusqu'où le curseur peut descendre : la molette bute au zéro absolu.
 * Reçoit : chaleur ; choisis. Renvoie : le plus petit s permis (0 sauf dans la boîte des grains).
 */
export function plancherDuCurseur(chaleur, choisis = {}) {
  if (chaleur.mode !== "grains") return 0;
  const r = reglagesDeLaChaleur(chaleur, choisis);
  return Math.min(1, Math.max(0, (ZERO_ABSOLU - r.min) / (r.max - r.min)));
}

// Un temps en secondes, écrit en minutes et secondes.
export function duree(secondes) {
  const s = Math.round(secondes);
  return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s";
}

/**
 * Ce que le thermomètre écrit, et les nombres dont le dessin a besoin.
 * Reçoit : chaleur, la donnée de la fiche ; s, où en est le curseur (0 à 1) ; choisis, les
 *          réglages choisis ; temps, les secondes écoulées (la barre).
 * Renvoie : { lignes, jauge, … } : les lignes du thermomètre ; la jauge { valeur, min, max,
 *           unite } ou null ; et, selon le mode : x (cm), temperature, temps ; chaleur (kJ),
 *           sable, bac (°C), nomDuBac ; celsius, kelvin, vitesse (m/s), etat, nom, auFond.
 */
export function mesuresDeLaChaleur(chaleur, s, choisis = {}, temps = 0) {
  const r = reglagesDeLaChaleur(chaleur, choisis);
  const mode = chaleur.mode;
  if (mode === "barre") {
    const x = s * r.longueur, t = Math.min(r.duree, temps);
    const temperature = temperatureDeLaBarre(x, t, r.matiere, r.chaud, r.froid);
    return {
      x, temperature, temps: t, jauge: { valeur: temperature, min: r.froid, max: r.chaud, unite: "°C" },
      lignes: ["temps : " + duree(t), "à " + nombre(x, 1) + " cm du bout chaud", "ici : " + nombre(temperature) + " °C"],
    };
  }
  if (mode === "soleil") {
    const q = s * r.chaleur, sable = r.depart + echauffement(q * 1000, 1, r.sable), bac = r.depart + echauffement(q * 1000, r.masse, r.bac);
    const nomDuBac = NOMS_DES_BACS[r.bac] ?? "le bac";
    return {
      chaleur: q, sable, bac, nomDuBac, jauge: null,
      lignes: ["chaleur reçue : " + nombre(q) + " kJ par bac", "le sable, 1 kg : " + nombre(sable, 1) + " °C", nomDuBac + ", " + nombre(r.masse) + " kg : " + nombre(bac, 1) + " °C"],
    };
  }
  // grains
  const celsius = Math.max(ZERO_ABSOLU, r.min + s * (r.max - r.min)), auFond = celsius <= ZERO_ABSOLU + 1e-9;
  const kelvin = kelvins(celsius), vitesse = vitesseDesMolecules(celsius, r.molecules), etat = etatDeLaMatiere(celsius, r.molecules);
  const nom = MOLECULES[r.molecules]?.nom ?? "la matière";
  const lignes = ["température : " + nombre(celsius, auFond ? 2 : 0) + " °C", "agitation : " + nombre(vitesse) + " m/s", nom + " : " + etat];
  if (r.kelvin > 0) lignes.push("en kelvins : " + nombre(kelvin) + " K");
  if (auFond) lignes.push("le fond : plus rien ne bouge");
  return { celsius, kelvin, vitesse, etat, nom, auFond, jauge: null, lignes };
}

// Dit si une valeur est un texte non vide d'au plus « max » caractères.
const estUnTexte = (valeur, max) => typeof valeur === "string" && valeur.trim().length > 0 && valeur.length <= max;
const estUnNombre = (valeur) => typeof valeur === "number" && Number.isFinite(valeur);

/**
 * Contrôle un atelier écrit dans une fiche.
 * Reçoit : figure, la donnée (voir en tête de fichier).
 * Renvoie : la liste des erreurs, en français (vide si tout va bien).
 */
export function controlerLAtelier(figure) {
  const erreurs = [];
  const dire = (texte) => erreurs.push(texte);
  const [largeur, hauteur] = figure.vue ?? [];
  if (!(largeur >= 200 && largeur <= 360 && hauteur >= 120 && hauteur <= 280)) dire("« vue » doit être [largeur de 200 à 360, hauteur de 120 à 280]");
  if (!estUnTexte(figure.alt, 200)) dire("il manque « alt », la description de l'atelier en une phrase");
  if (figure.sol !== undefined && !(estUnNombre(figure.sol.frottement) && figure.sol.frottement >= 0 && figure.sol.frottement <= 0.3)) dire("« sol.frottement » : un nombre de 0 à 0,3");
  const cote = figure.monde === "cote", astre = figure.monde === "astre", pression = figure.monde === "pression", chaleur = figure.monde === "chaleur";
  const MONDE = MONDES_A_CURSEUR[figure.monde] ?? null;    // un monde à curseur du 10 décembre (mondes/)
  const tousLesMondes = ["dessus", "cote", "astre", "pression", "chaleur", ...Object.keys(MONDES_A_CURSEUR)];
  if (figure.monde !== undefined && !tousLesMondes.includes(figure.monde)) dire("« monde » : « dessus » (rien), " + tousLesMondes.slice(1).map((m) => "« " + m + " »").join(", "));
  if (figure.pesanteur !== undefined && (!cote || !(estUnNombre(figure.pesanteur) && figure.pesanteur >= 0 && figure.pesanteur <= 30))) dire("« pesanteur » : de 0 à 30 m/s², dans un monde vu de côté");
  if (figure.decor !== undefined && (!cote || !DECORS.includes(figure.decor))) dire("« decor » : « gris », « herbe » ou « eau », dans un monde vu de côté");
  if (astre !== (figure.astre !== undefined)) dire("« astre » va avec monde: \"astre\", et réciproquement");
  if (figure.astre !== undefined) {
    const a = figure.astre;
    if (!(estUnNombre(a.x) && estUnNombre(a.y) && a.r >= 20 && a.r <= 120 && a.g > 0 && a.g <= 2000)) dire("« astre » : x, y, un rayon de 20 à 120 et une pesanteur g de 0 à 2 000 pixels par seconde carrée");
    if (a.nom !== undefined && !estUnTexte(a.nom, 24)) dire("« astre.nom » : 24 caractères au plus");
  }
  // Le monde de la pression : un mode, ses nombres, et rien du moteur physique.
  if (pression !== (figure.pression !== undefined)) dire("« pression » va avec monde: \"pression\", et réciproquement");
  const mode = figure.pression?.mode;
  if (figure.pression !== undefined) {
    if (!MODES_DE_PRESSION.includes(mode)) dire("« pression.mode » : " + MODES_DE_PRESSION.join(", "));
    else {
      const permis = [...Object.keys(DEFAUTS_DE_PRESSION[mode]), ...REGLAGES_DE_PRESSION[mode]];
      for (const [cle, valeur] of Object.entries(figure.pression)) {
        if (cle === "mode") continue;
        if (!permis.includes(cle)) dire("« pression." + cle + " » : inconnu pour le mode « " + mode + " »");
        else if (!(estUnNombre(valeur) && valeur >= BORNES_DE_PRESSION[cle][0] && valeur <= BORNES_DE_PRESSION[cle][1])) dire("« pression." + cle + " » : de " + BORNES_DE_PRESSION[cle][0] + " à " + BORNES_DE_PRESSION[cle][1]);
      }
    }
    for (const cle of ["sol", "pesanteur", "decor", "poussees", "poulies", "tir", "trace", "compteur"]) if (figure[cle] !== undefined) dire("« " + cle + " » : pas dans le monde de la pression");
  }
  // Le monde de la chaleur : pareil, un mode et ses nombres.
  if (chaleur !== (figure.chaleur !== undefined)) dire("« chaleur » va avec monde: \"chaleur\", et réciproquement");
  const modeDeChaleur = figure.chaleur?.mode;
  if (figure.chaleur !== undefined) {
    if (!MODES_DE_CHALEUR.includes(modeDeChaleur)) dire("« chaleur.mode » : " + MODES_DE_CHALEUR.join(", "));
    else {
      const permis = [...Object.keys(DEFAUTS_DE_CHALEUR[modeDeChaleur]), ...REGLAGES_DE_CHALEUR[modeDeChaleur]];
      for (const [cle, valeur] of Object.entries(figure.chaleur)) {
        if (cle === "mode") continue;
        if (!permis.includes(cle)) dire("« chaleur." + cle + " » : inconnu pour le mode « " + modeDeChaleur + " »");
        else if (!(estUnNombre(valeur) && valeur >= BORNES_DE_CHALEUR[cle][0] && valeur <= BORNES_DE_CHALEUR[cle][1])) dire("« chaleur." + cle + " » : de " + BORNES_DE_CHALEUR[cle][0] + " à " + BORNES_DE_CHALEUR[cle][1]);
      }
      const r = reglagesDeLaChaleur(figure.chaleur);
      if (modeDeChaleur === "barre" && !(r.chaud > r.froid)) dire("« chaleur » : le bout chaud doit être plus chaud que le reste");
      if (modeDeChaleur === "grains" && !(r.max > r.min && r.depart >= r.min && r.depart <= r.max)) dire("« chaleur » : min < max, et le départ entre les deux");
    }
    for (const cle of ["sol", "pesanteur", "decor", "poussees", "poulies", "tir", "trace", "compteur"]) if (figure[cle] !== undefined) dire("« " + cle + " » : pas dans le monde de la chaleur");
  }
  // Les mondes à curseur du 10 décembre : la donnée figure[monde] = { mode, … }, ses nombres, rien du moteur.
  for (const cle of Object.keys(MONDES_A_CURSEUR)) if (cle !== figure.monde && figure[cle] !== undefined) dire("« " + cle + " » va avec monde: \"" + cle + "\"");
  const modeDuMonde = MONDE !== null ? figure[MONDE.monde]?.mode : undefined;
  if (MONDE !== null) {
    const donnee = figure[MONDE.monde];
    if (donnee === undefined) dire("monde « " + MONDE.monde + " » : il faut « " + MONDE.monde + ": { mode, … } »");
    else if (!MONDE.modes.includes(modeDuMonde)) dire("« " + MONDE.monde + ".mode » : " + MONDE.modes.join(", "));
    else {
      const permis = [...Object.keys(MONDE.defauts[modeDuMonde]), ...MONDE.reglages[modeDuMonde]];
      for (const [cle, valeur] of Object.entries(donnee)) {
        if (cle === "mode") continue;
        if (!permis.includes(cle)) dire("« " + MONDE.monde + "." + cle + " » : inconnu pour le mode « " + modeDuMonde + " »");
        else if (!(estUnNombre(valeur) && valeur >= MONDE.bornes[cle][0] && valeur <= MONDE.bornes[cle][1])) dire("« " + MONDE.monde + "." + cle + " » : de " + MONDE.bornes[cle][0] + " à " + MONDE.bornes[cle][1]);
      }
    }
    for (const cle of ["sol", "pesanteur", "decor", "poussees", "poulies", "tir", "trace", "compteur"]) if (figure[cle] !== undefined) dire("« " + cle + " » : pas dans " + MONDE.nom);
  }
  const dedans = (x, y) => x >= 0 && x <= largeur && y >= 0 && y <= hauteur;

  const corps = figure.corps;
  const ids = [];
  if (!Array.isArray(corps) || corps.length < 1 || corps.length > 8) dire("« corps » : de 1 à 8");
  else {
    for (const c of corps) {
      if (!estUnTexte(c.id, 16)) dire("un corps n'a pas d'id");
      else if (ids.includes(c.id)) dire("deux corps ont l'id « " + c.id + " »");
      else ids.push(c.id);
      if (c.forme === "disque") {
        if (!(c.r >= 6 && c.r <= 60)) dire("corps « " + c.id + " » : le rayon va de 6 à 60");
      } else if (c.forme === "boite") {
        if (!(c.largeur >= 6 && c.largeur <= largeur && c.hauteur >= 6 && c.hauteur <= hauteur)) dire("corps « " + c.id + " » : largeur et hauteur de 6 au plus la vue");
      } else dire("corps « " + c.id + " » : forme « disque » ou « boite »");
      if (c.pose !== undefined ? !(c.x >= 0 && c.x <= largeur) : !dedans(c.x, c.y)) dire("corps « " + c.id + " » : hors de la vue");
      if (c.masse !== undefined && !(c.masse > 0 && c.masse <= 100)) dire("corps « " + c.id + " » : masse de 0 à 100");
      if (c.classe !== undefined && !CLASSES.includes(c.classe)) dire("corps « " + c.id + " » : classe « " + c.classe + " » inconnue");
      if (c.nom !== undefined && !estUnTexte(c.nom, 24)) dire("corps « " + c.id + " » : nom trop long (24 caractères)");
      if (c.attrapable !== undefined && typeof c.attrapable !== "boolean") dire("corps « " + c.id + " » : « attrapable » est vrai ou faux");
      // Le monde de côté : la planche penchée, le corps posé ou tenu, le corps qui avance ou qui suit.
      if (c.angle !== undefined && !(c.forme === "boite" && estUnNombre(c.angle) && Math.abs(c.angle) <= 60)) dire("corps « " + c.id + " » : « angle » de −60 à 60 degrés, sur une boîte");
      if (c.tenu !== undefined && (!(cote || astre) || typeof c.tenu !== "boolean" || c.fixe === true)) dire("corps « " + c.id + " » : « tenu » est vrai ou faux, sur un corps libre d'un monde vu de côté ou d'un astre");
      if (c.vitesse !== undefined && (!cote || c.fixe !== true || !(estUnNombre(c.vitesse) && Math.abs(c.vitesse) <= 300))) dire("corps « " + c.id + " » : « vitesse » de −300 à 300 pixels par seconde, sur un corps fixe d'un monde vu de côté");
    }
    // Le monde de la pression : le curseur est le premier corps, de la forme que le mode attend.
    if (pression && MODES_DE_PRESSION.includes(mode)) {
      const formes = { surface: ["boite"], barometre: ["boite"], profondeur: ["disque"], verin: ["boite", "boite"], seringue: ["boite"], altitude: ["disque"] }[mode];
      formes.forEach((forme, rang) => { if (corps[rang]?.forme !== forme) dire("mode « " + mode + " » : le corps " + (rang + 1) + " (" + ["le curseur", "le grand piston"][rang] + ") est " + (forme === "boite" ? "une boîte" : "un disque")); });
      for (const c of corps) if (c.angle !== undefined) dire("corps « " + c.id + " » : pas d'angle dans le monde de la pression");
    }
    // Le monde de la chaleur : le curseur est le premier corps, un disque (la sonde, le soleil, la molette).
    if (chaleur) {
      if (corps[0]?.forme !== "disque") dire("monde de la chaleur : le premier corps (le curseur) est un disque");
      for (const c of corps) if (c.angle !== undefined) dire("corps « " + c.id + " » : pas d'angle dans le monde de la chaleur");
    }
    // Les mondes à curseur du 10 décembre : le curseur est le premier corps, un disque.
    if (MONDE !== null) {
      if (corps[0]?.forme !== "disque") dire(MONDE.nom + " : le premier corps (le curseur) est un disque");
      for (const c of corps) if (c.angle !== undefined) dire("corps « " + c.id + " » : pas d'angle dans " + MONDE.nom);
    }
    // Ce qui désigne un autre corps se vérifie une fois tous les ids connus.
    const boiteFixe = (id) => corps.find((autre) => autre.id === id && autre.forme === "boite" && autre.fixe === true);
    for (const c of corps) {
      if (c.pose !== undefined && !(cote && c.forme === "disque" && c.fixe !== true && boiteFixe(c.pose) && c.pose !== c.id)) dire("corps « " + c.id + " » : « pose » désigne une boîte fixe du monde vu de côté, et le corps posé est un disque libre");
      // Dans un vérin, ce qui suit le grand piston (le deuxième corps) monte avec lui.
      const suitLeGrandPiston = pression && mode === "verin" && c !== corps[0] && c !== corps[1] && c.suit === corps[1]?.id;
      if (c.suit !== undefined && !suitLeGrandPiston && !(cote && c.suit !== c.id && boiteFixe(c.suit)?.vitesse !== undefined)) dire("corps « " + c.id + " » : « suit » désigne une boîte fixe qui a une vitesse (ou le grand piston d'un vérin)");
    }
  }
  const cibles = figure.cibles ?? [];
  const idsCibles = [];
  if (!Array.isArray(cibles) || cibles.length > 3) dire("« cibles » : 3 au plus");
  else for (const cible of cibles) {
    if (!estUnTexte(cible.id, 16) || ids.includes(cible.id) || idsCibles.includes(cible.id)) dire("une cible a un id vide ou déjà pris");
    else idsCibles.push(cible.id);
    if (!(cible.r >= 10 && cible.r <= 80) || !dedans(cible.x, cible.y)) dire("cible « " + cible.id + " » : rayon de 10 à 80, dans la vue");
    if (cible.classe !== undefined && !CLASSES.includes(cible.classe)) dire("cible « " + cible.id + " » : classe inconnue");
    if (cible.suit !== undefined && !(cote && corps?.find?.((c) => c.id === cible.suit && c.fixe === true && c.vitesse !== undefined))) dire("cible « " + cible.id + " » : « suit » désigne une boîte fixe qui a une vitesse");
  }
  const poussees = figure.poussees ?? [];
  if (!Array.isArray(poussees) || poussees.length > 3) dire("« poussees » : 3 au plus");
  else for (const p of poussees) {
    if (!ids.includes(p.corps)) dire("une poussée vise un corps inconnu « " + p.corps + " »");
    if (!estUnNombre(p.dx) || !estUnNombre(p.dy) || Math.abs(p.dx) > 12 || Math.abs(p.dy) > 12) dire("une poussée a dx, dy de −12 à 12");
    if (p.nom !== undefined && !estUnTexte(p.nom, 24)) dire("une poussée a un nom trop long");
  }
  const reglages = figure.reglages ?? [];
  if (!Array.isArray(reglages) || reglages.length > 2) dire("« reglages » : 2 au plus");
  else for (const r of reglages) {
    const dePression = Object.values(REGLAGES_DE_PRESSION).flat().includes(r.cle), deChaleur = Object.values(REGLAGES_DE_CHALEUR).flat().includes(r.cle);
    const desMondes = Object.values(MONDES_A_CURSEUR).filter((m) => Object.values(m.reglages).flat().includes(r.cle));
    const modesDe = (table) => Object.keys(table).filter((m) => table[m].includes(r.cle)).join(" ou ");
    if (!REGLAGES.includes(r.cle)) dire("réglage « " + r.cle + " » inconnu (" + REGLAGES.join(", ") + ")");
    else if (REGLAGES_DE_COTE.includes(r.cle) && !cote) dire("réglage « " + r.cle + " » : seulement dans un monde vu de côté");
    else if (REGLAGES_D_UN_ASTRE.includes(r.cle) && !astre) dire("réglage « " + r.cle + " » : seulement dans le monde d'un astre");
    else if ((dePression || deChaleur) && !((pression && REGLAGES_DE_PRESSION[mode]?.includes(r.cle)) || (chaleur && REGLAGES_DE_CHALEUR[modeDeChaleur]?.includes(r.cle)))) {
      const ou = [dePression ? "le monde de la pression, mode " + modesDe(REGLAGES_DE_PRESSION) : "", deChaleur ? "le monde de la chaleur, mode " + modesDe(REGLAGES_DE_CHALEUR) : ""].filter(Boolean).join(", ou ");
      dire("réglage « " + r.cle + " » : seulement dans " + ou);
    }
    else if (desMondes.length > 0 && !(MONDE !== null && MONDE.reglages[modeDuMonde]?.includes(r.cle))) dire("réglage « " + r.cle + " » : seulement dans " + desMondes.map((m) => m.nom + ", mode " + Object.keys(m.reglages).filter((mode) => m.reglages[mode].includes(r.cle)).join(" ou ")).join(", ou "));
    else if (MONDE !== null && !MONDE.reglages[modeDuMonde]?.includes(r.cle)) dire("réglage « " + r.cle + " » : pas dans " + MONDE.nom + ", mode « " + modeDuMonde + " »");
    else if (pression && !dePression) dire("réglage « " + r.cle + " » : pas dans le monde de la pression");
    else if (chaleur && !deChaleur) dire("réglage « " + r.cle + " » : pas dans le monde de la chaleur");
    if ((dePression || deChaleur) && r.valeurs === undefined && VALEURS_PAR_DEFAUT[r.cle] === undefined) dire("réglage « " + r.cle + " » : il faut donner ses valeurs");
    if (REGLAGES_D_UN_CORPS.includes(r.cle)) {
      const vise = corps?.find?.((c) => c.id === r.corps);
      if (r.cle === "distance") { if (!vise || vise.fixe === true) dire("réglage « distance » : « corps » désigne un corps libre de l'atelier"); }
      else if (!vise || vise.fixe !== true || vise.forme !== "boite") dire("réglage « " + r.cle + " » : « corps » désigne une boîte fixe de l'atelier");
      if (r.valeurs === undefined) dire("réglage « " + r.cle + " » : il faut donner ses valeurs");
    }
    if (r.cle === "tir" && (figure.tir === undefined || r.valeurs === undefined)) dire("réglage « tir » : il faut un « tir » dans la figure, et ses valeurs");
    if (reglages.filter((autre) => autre.cle === r.cle).length > 1) dire("deux réglages ont la clé « " + r.cle + " »");
    if (!estUnTexte(r.nom, 24)) dire("un réglage n'a pas de nom");
    const valeurs = r.valeurs ?? VALEURS_PAR_DEFAUT[r.cle] ?? [];
    if (!Array.isArray(valeurs) || valeurs.length < 2 || valeurs.length > 4) dire("un réglage a de 2 à 4 valeurs");
    else for (const v of valeurs) {
      if (!estUnTexte(v.nom, 14) || !estUnNombre(v.valeur)) dire("une valeur de réglage est mal écrite");
      else {
        const bornes = pression ? BORNES_DE_PRESSION[r.cle] : chaleur ? BORNES_DE_CHALEUR[r.cle] : MONDE !== null ? MONDE.bornes[r.cle] : undefined;
        if (bornes && !(v.valeur >= bornes[0] && v.valeur <= bornes[1])) dire("réglage « " + r.cle + " » : la valeur « " + v.nom + " » sort des bornes " + bornes.join(" à "));
      }
    }
  }
  // La trace : vrai, ou { chaque, repere }.
  const trace = figure.trace;
  if (trace !== undefined && typeof trace !== "boolean") {
    if (typeof trace !== "object" || trace === null) dire("« trace » : vrai, faux, ou { chaque, repere }");
    else {
      if (trace.chaque !== undefined && !(estUnNombre(trace.chaque) && trace.chaque >= 50 && trace.chaque <= 2000)) dire("« trace.chaque » : de 50 à 2 000 millisecondes");
      if (trace.repere !== undefined && !corps?.find?.((c) => c.id === trace.repere && c.vitesse !== undefined)) dire("« trace.repere » désigne un corps qui a une vitesse");
    }
  }
  if (figure.compteur !== undefined) {
    if (!["ecarts", "vitesses", "pesanteur"].includes(figure.compteur)) dire("« compteur » : « ecarts », « vitesses » ou « pesanteur »");
    if (figure.compteur === "pesanteur" ? !astre : !trace) dire(figure.compteur === "pesanteur" ? "« compteur: pesanteur » demande un astre" : "« compteur » demande une trace");
  }
  // Le tir : un corps libre, une direction, une vitesse (sauf si un réglage la donne).
  const tir = figure.tir;
  if (tir !== undefined) {
    if (!astre) dire("« tir » : seulement dans le monde d'un astre");
    const vise = corps?.find?.((c) => c.id === tir.corps);
    if (!vise || vise.fixe === true) dire("« tir.corps » désigne un corps libre de l'atelier");
    if (!(estUnNombre(tir.dx) && estUnNombre(tir.dy) && Math.hypot(tir.dx, tir.dy) > 0)) dire("« tir » : une direction dx, dy");
    const regle = reglages.some?.((r) => r.cle === "tir");
    if (!regle && !(estUnNombre(tir.vitesse) && tir.vitesse > 0 && tir.vitesse <= 1000)) dire("« tir.vitesse » : de 0 à 1 000 pixels par seconde, ou un réglage « tir »");
  }
  const objectif = figure.objectif;
  if (objectif !== undefined) {
    if (!ids.includes(objectif.corps)) dire("l'objectif vise un corps inconnu");
    // Une mesure exigée (les mondes à curseur du 10 décembre) : { cle, min, max } ; la cible devient facultative.
    // Une mesure, ou une liste de mesures toutes exigées à la fois (la LED allumée ET deux citrons au plus).
    const mesure = objectif.mesure;
    if (mesure !== undefined) {
      const liste = Array.isArray(mesure) ? mesure : [mesure];
      if (MONDE === null) dire("objectif.mesure : seulement dans un monde à curseur (" + Object.keys(MONDES_A_CURSEUR).join(", ") + ")");
      if (liste.length < 1 || liste.length > 3) dire("objectif.mesure : de une à trois mesures");
      for (const m of liste) {
        if (MONDE !== null && !MONDE.mesurables[modeDuMonde]?.includes(m?.cle)) dire("objectif.mesure.cle : " + (MONDE.mesurables[modeDuMonde] ?? []).join(", "));
        if (m?.min === undefined && m?.max === undefined) dire("objectif.mesure : un « min », un « max », ou les deux");
        for (const borne of ["min", "max"]) if (m?.[borne] !== undefined && !estUnNombre(m[borne])) dire("objectif.mesure." + borne + " : un nombre");
        if (estUnNombre(m?.min) && estUnNombre(m?.max) && !(m.min <= m.max)) dire("objectif.mesure : min ≤ max");
      }
    }
    if (objectif.cible !== undefined || mesure === undefined) { if (!idsCibles.includes(objectif.cible)) dire("l'objectif vise une cible inconnue"); }
    if (objectif.mode !== undefined && !["passer", "arreter"].includes(objectif.mode)) dire("objectif.mode : « passer » ou « arreter »");
    // Les réglages exigés : des clés de réglages de la figure, et une de leurs valeurs.
    for (const [cle, valeur] of Object.entries(objectif.reglages ?? {})) {
      const r = Array.isArray(reglages) ? reglages.find((autre) => autre.cle === cle) : undefined;
      if (!r) dire("objectif.reglages : « " + cle + " » n'est pas un réglage de l'atelier");
      else if (!(r.valeurs ?? VALEURS_PAR_DEFAUT[r.cle] ?? []).some((v) => v.valeur === valeur)) dire("objectif.reglages : « " + cle + " » ne prend pas la valeur " + valeur);
    }
  }
  const poulies = figure.poulies;
  if (poulies !== undefined) {
    const main = corps?.find?.((c) => c.id === poulies.main), charge = corps?.find?.((c) => c.id === poulies.charge);
    if (!main || !charge || main === charge) dire("« poulies » : « main » et « charge » sont deux corps de l'atelier");
    else {
      if (main.fixe || charge.fixe) dire("« poulies » : la main et la charge ne sont pas fixes");
      if (!(main.y < charge.y)) dire("« poulies » : la main part plus haut que la charge");
    }
    if (typeof poulies.mobile !== "boolean") dire("« poulies.mobile » : vrai (une poulie mobile en plus) ou faux");
    if (!(estUnNombre(poulies.course) && poulies.course >= 60 && poulies.course <= 240)) dire("« poulies.course » : de 60 à 240 pixels");
    if (poulies.plafond !== undefined && !(estUnNombre(poulies.plafond) && poulies.plafond >= 8 && poulies.plafond <= 60)) dire("« poulies.plafond » : de 8 à 60");
    if (main && main.y + (poulies.course ?? 0) > hauteur) dire("« poulies » : la main sortirait de la vue en bas de sa course");
  }
  return erreurs;
}
