/*
  ÎLE « LE COURANT QUI TOURNE » — LES FICHES DES ÉTAPES (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md, île 1)
  =========================================================================================================
  La première île de l'océan des notions appliquées, dans l'archipel du courant : l'alternatif du métier.
    alternatif1 « La prise qui respire »      : la grandeur sinusoïdale (amplitude, période, fréquence, phase) ;
    alternatif2 « 230, ce n'est pas la crête » : la valeur efficace ;
    alternatif3 « Ce que paie l'usine »        : les puissances active, réactive, apparente ;
    alternatif4 « La flèche qui tourne »       : la représentation de Fresnel ;
    alternatif5 « Deux vagues font une vague » : a cos ωt + b sin ωt = A cos(ωt − θ).
  Elles se jouent dans le monde de la sinusoïde (src/ateliers/mondes/sinusoide.js), dérivé du monde de la roue :
  la nacelle de la roue y devient la pointe d'une flèche qui tourne, et sa hauteur la tension de la prise.

  LES ERREURS TYPÉES du brief font les pièges et les indices des défis : confondre la crête et l'efficace
  (325 et 230), oublier le √2, additionner deux tensions sans leur phase, confondre la puissance active (W) et
  l'apparente (VA), croire cos φ = 1 toujours.

  L'ORIGINE DES VALEURS : le réseau français, 230 V efficaces et 50 Hz, d'où 325 V de crête et 20 ms de période ;
  un moteur de 10 A pour les puissances. Tout est calculé par les lois ; les fiches le disent.

  GEL : ces étapes sont celles de l'océan des notions appliquées ; un enfant ne les voit pas tant que Jérôme n'a
  pas validé l'île (voir chantiers.js). Ce fichier ne contient que des données : des textes, des nombres, des
  listes. contenus.test.js relit chaque fiche.
*/

// ---- La roue de la sinusoïde : la même que celle du monde de la roue (centre 84, 150 ; rayon 58) -------------
const n = (x) => Math.round(x * 10) / 10;
function laFleche({ donnee, deg = 0, reglages, objectif, alt }) {
  const a = (deg * Math.PI) / 180;
  const figure = { type: "atelier", monde: "sinusoide", vue: [320, 280], sinusoide: donnee, corps: [{ id: "f", forme: "disque", x: n(84 + 58 * Math.cos(a)), y: n(150 - 58 * Math.sin(a)), r: 11, classe: "p", nom: "la flèche" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const PRISE = { cle: "prise", nom: "La source" };
const FREQUENCE = { cle: "frequence", nom: "Le réseau" };
const AVANCE = { cle: "avance", nom: "L'avance de u₂" };
const COEFS = { cle: "coefs", nom: "Les coefficients" };

// ---- Les dessins libres : des vagues tracées point par point ---------------------------------------------
// Une sinusoïde de x0 à x1 (une période sur la largeur « periode »), autour de y0, de crête h, décalée de phi.
function vague(x0, x1, y0, h, periode, phi = 0, f = Math.sin) {
  const pts = [];
  for (let x = x0; x <= x1 + 0.01; x += 4) pts.push(n(x) + " " + n(y0 - h * f(((x - x0) / periode) * 2 * Math.PI + phi)));
  return "M" + pts.join("L");
}
const AXES = '<path class="t fin" d="M30 90H300M30 30V150"/>';

// L'écran d'oscilloscope de la scène 1 : deux périodes, sans aucun nombre.
const L_OSCILLOSCOPE = {
  type: "dessin", vue: [320, 180],
  alt: "Un écran d'oscilloscope : une courbe qui monte, redescend sous l'axe et recommence, deux fois de suite, régulière.",
  svg: '<rect class="c" x="16" y="16" width="288" height="148" rx="10"/>' + AXES + `<path class="t t-accent epais" d="${vague(30, 290, 90, 52, 130)}"/>`,
};
// La scène 2 : la courbe de la prise, et une ligne pointillée marquée « 230 ? », sous la crête.
const LA_LIGNE_230 = {
  type: "dessin", vue: [320, 180],
  alt: "La courbe de la prise sur deux périodes, et une ligne pointillée horizontale, nettement sous les crêtes, marquée 230 avec un point d'interrogation.",
  svg: AXES + `<path class="t t-accent epais" d="${vague(30, 290, 90, 56, 130)}"/>` + '<path class="d" d="M30 50H300"/><text class="gras" x="262" y="44">230 ?</text>',
};
// La scène 4 : deux vagues de même rythme, l'une un quart de période devant l'autre.
const DEUX_VAGUES = {
  type: "dessin", vue: [320, 180],
  alt: "Deux courbes de même hauteur et de même rythme, l'une en pointillé, l'autre en couleur, décalée d'un quart de période vers la gauche.",
  svg: AXES + `<path class="d" d="${vague(30, 290, 90, 50, 130)}"/>` + `<path class="t t-accent epais" d="${vague(30, 290, 90, 50, 130, Math.PI / 2)}"/>` +
    '<text class="doux" x="300" y="122" text-anchor="end">u₁</text><text class="gras" x="42" y="34">u₂</text>',
};
// La scène 5 : 3 cos ωt et 4 sin ωt, en pointillé, et un point d'interrogation pour leur somme.
const TROIS_ET_QUATRE = {
  type: "dessin", vue: [320, 180],
  alt: "Deux courbes en pointillé sur une période : 3 cos ωt, qui part de son sommet, et 4 sin ωt, plus haute, qui part de zéro. Leur somme n'est pas tracée.",
  svg: AXES + `<path class="d" d="${vague(30, 290, 90, 30, 260, 0, Math.cos)}"/>` + `<path class="d t-accent" d="${vague(30, 290, 90, 40, 260)}"/>` +
    '<text class="petit" x="44" y="54">3 cos ωt</text><text class="petit" x="104" y="44">4 sin ωt</text><text class="gras" x="250" y="40">somme ?</text>',
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  // Étape 1 : la grandeur sinusoïdale. 50 Hz : T = 20 ms ; 60 Hz : 16,7 ms, la crête au quart, 4,17 ms.
  alternatif1: {
    accroche: [
      "Une pile donne une tension qui ne bouge pas : 1,5 V, toujours.",
      "Branche un oscilloscope sur la prise de la cuisine : la tension monte, redescend, passe sous zéro, et recommence.",
      "Combien de fois par seconde ?",
    ],
    figure: L_OSCILLOSCOPE,
    pari: {
      reponses: [
        { id: "a", texte: "Une fois par seconde, tranquillement" },
        { id: "b", texte: "Cinquante fois par seconde" },
        { id: "c", texte: "Deux cent trente fois, comme les 230 V" },
      ],
      bonne: "b",
      relectures: {
        a: "Bien plus vite : cinquante fois par seconde. Une lampe ne clignote pas à l'œil parce que c'est trop rapide pour lui. Une fois par seconde, tu la verrais battre.",
        b: "Gagné. Le réseau européen bat à 50 hertz : cinquante motifs complets par seconde, chacun dure 20 millisecondes. Toutes les centrales du continent tournent à ce même rythme.",
        c: "Les 230 V disent la force de la tension, pas son rythme. Le rythme est de 50 motifs par seconde : la fréquence, 50 hertz.",
      },
    },
    gestes: [
      {
        bouton: "Tourner la flèche",
        figure: laFleche({ donnee: { mode: "oscillo" }, deg: 90, alt: "Une roue, une flèche du centre jusqu'au bord, et à droite la tension tracée sur une période, jusqu'à sa crête de 325 V." }),
        texte: "La tension de la prise est la hauteur d'une flèche qui tourne : u = Û sin ωt. Un tour de flèche, c'est un motif, la période T = 20 ms. Cinquante tours par seconde : la fréquence f = 1 ÷ T = 50 Hz.",
      },
      {
        bouton: "Changer de continent",
        figure: laFleche({ donnee: { mode: "oscillo" }, deg: 90, reglages: [FREQUENCE], alt: "La même roue et sa courbe, avec le réglage du réseau : 50 Hz ou 60 Hz." }),
        texte: "En Amérique du Nord, le réseau bat à 60 Hz : la période tombe à 1 ÷ 60 s, 16,7 ms. La forme ne change pas, seul le rythme.",
      },
      {
        bouton: "Un petit transformateur",
        figure: laFleche({ donnee: { mode: "oscillo" }, deg: 90, reglages: [PRISE], alt: "La roue et sa courbe, avec le réglage de la source : la prise ou un transformateur de 12 V." }),
        texte: "La crête Û est l'amplitude : 325 V à la prise, 17 V derrière un transformateur de 12 V. La flèche est plus courte, la vague moins haute, le rythme le même. Reste la phase φ : l'angle de la flèche au départ.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle le réseau sur 60 Hz, puis arrête la flèche au premier instant où la tension atteint sa crête.",
        figure: laFleche({ donnee: { mode: "oscillo" }, deg: 0, reglages: [FREQUENCE], objectif: { corps: "f", mode: "arreter", reglages: { frequence: 60 }, mesure: { cle: "temps", min: 4.1, max: 4.2 } }, alt: "La roue, la flèche à plat au départ, la courbe à droite, et le réglage du réseau, sur 50 Hz." }),
        reussi: "Oui : la crête arrive après un quart de tour, un quart de période. À 60 Hz, T = 16,7 ms, et son quart, 4,17 ms.",
        rate: "Choisis 60 Hz, puis tourne la flèche jusqu'à ce qu'elle pointe tout en haut : la crête, c'est un quart de tour.",
      },
      {
        type: "nombre",
        consigne: "Un signal a une période de 2 ms. Quelle est sa fréquence, en hertz ?",
        attendu: 500,
        unite: "Hz",
        reussi: "Oui : f = 1 ÷ T = 1 ÷ 0,002 s = 500 Hz. Cinq cents motifs par seconde, dix fois le rythme de la prise.",
        rate: "f = 1 ÷ T, avec la période en secondes : 2 ms = 0,002 s.",
        indices: {
          "2": "2, c'est la période, en millisecondes. La fréquence est son inverse : f = 1 ÷ T, avec T en secondes.",
          "0.5": "0,5, c'est 1 ÷ 2 avec T en millisecondes : le résultat est alors en kilohertz. En hertz : 1 ÷ 0,002 = 500.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une élève lit l'oscilloscope : la courbe passe par zéro à 0 ms, 10 ms et 20 ms. Elle annonce : « Période : 10 ms. » A-t-elle raison ?",
        figure: L_OSCILLOSCOPE,
        reponses: [
          { id: "a", texte: "Oui : d'un zéro au suivant, c'est une période" },
          { id: "b", texte: "Non : un motif complet va de 0 à 20 ms" },
          { id: "c", texte: "Non : une période ne se lit pas sur la courbe" },
        ],
        bonne: "b",
        relectures: {
          a: "D'un zéro au suivant, la courbe n'a fait que la moitié du motif : la bosse, sans le creux. Le motif complet revient au même point en montant : de 0 à 20 ms.",
          b: "Oui. Entre 0 et 10 ms, il n'y a que la bosse ; le creux suit. La période se mesure entre deux passages identiques, par zéro en montant, ou de crête à crête : 20 ms, donc 50 Hz.",
          c: "Elle s'y lit très bien : c'est la durée d'un motif complet, entre deux passages identiques. Ici, de 0 à 20 ms.",
        },
      },
    ],
    mots: [
      { mot: "L'amplitude", texte: "La crête Û : la plus grande valeur que prend la tension. Pour la prise française, environ 325 V." },
      { mot: "La période et la fréquence", texte: "La période T est la durée d'un motif complet ; la fréquence f = 1 ÷ T compte les motifs par seconde, en hertz. 20 ms et 50 Hz pour la prise." },
      { mot: "La phase", texte: "L'angle de départ de la flèche qui tourne, φ dans u = Û sin(ωt + φ). Elle dit où en est la vague à l'instant zéro." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 2 : la valeur efficace. 325 ÷ √2 = 229,8 V ; à 45°, la tension vaut sa valeur efficace ; 24 × √2 = 33,9 V.
  alternatif2: {
    accroche: [
      "La prise affiche 230 V. Pourtant, à l'oscilloscope, la courbe monte bien plus haut.",
      "Et deux fois par période, pendant un instant, la tension vaut zéro.",
      "Que veulent dire ces 230 V ?",
    ],
    figure: LA_LIGNE_230,
    pari: {
      reponses: [
        { id: "a", texte: "La tension la plus haute que la prise atteint" },
        { id: "b", texte: "La tension continue qui chaufferait autant" },
        { id: "c", texte: "La moyenne de la tension sur une période" },
      ],
      bonne: "b",
      relectures: {
        a: "La crête monte plus haut, à 325 V. Les 230 V sont la valeur efficace : la tension continue qui ferait chauffer un radiateur exactement autant.",
        b: "Gagné. 230 V, c'est la valeur efficace : une pile de 230 V chaufferait le même radiateur autant que la prise. La crête, elle, monte à 325 V.",
        c: "La moyenne d'une sinusoïde est nulle : la bosse et le creux s'annulent. Les 230 V sont une autre moyenne, celle qui chauffe : la valeur efficace.",
      },
    },
    gestes: [
      {
        bouton: "Voir la crête",
        figure: laFleche({ donnee: { mode: "efficace" }, deg: 90, alt: "La roue, la flèche en haut, et à droite la tension et son carré tracés sur une période, avec la ligne de la moyenne du carré." }),
        texte: "La crête monte à 325 V. 230 V, c'est la valeur efficace : la tension continue qui chaufferait le même radiateur autant. Pour une sinusoïde, elle vaut la crête divisée par √2 : 325 ÷ 1,414 ≈ 230 V.",
      },
      {
        bouton: "Ce qui chauffe",
        figure: laFleche({ donnee: { mode: "efficace" }, deg: 270, alt: "La même figure, la flèche en bas : la tension est négative, mais son carré est positif et remonte." }),
        texte: "Un radiateur chauffe comme u², positif quel que soit le sens du courant. Le carré oscille entre 0 et Û², et sa moyenne vaut la moitié, Û²/2. La tension continue qui donne ce même carré moyen : Û ÷ √2.",
      },
      {
        bouton: "Derrière un transformateur",
        figure: laFleche({ donnee: { mode: "efficace" }, deg: 90, reglages: [PRISE], alt: "La même figure, avec le réglage de la source : la prise ou un transformateur de 12 V." }),
        texte: "Derrière un transformateur de 12 V, la crête vaut 17 V : 17 ÷ √2 ≈ 12 V. Les étiquettes, les multimètres et les factures parlent toujours en valeurs efficaces.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Arrête la flèche au premier instant où la tension de la prise vaut exactement sa valeur efficace, 230 V.",
        figure: laFleche({ donnee: { mode: "efficace" }, deg: 0, objectif: { corps: "f", mode: "arreter", mesure: { cle: "tension", min: 228, max: 232 } }, alt: "La roue, la flèche à plat au départ, la tension et son carré à droite." }),
        reussi: "Oui : à 45°, un huitième de période, 2,5 ms. sin 45° = √2/2, donc la tension vaut Û × √2/2, c'est-à-dire Û ÷ √2 : la valeur efficace.",
        rate: "Cherche entre le départ et la crête : la tension doit valoir 230 V, un peu plus des deux tiers de 325 V.",
      },
      {
        type: "nombre",
        consigne: "Un transformateur annonce 24 V efficaces. Quelle est la tension de crête à sa sortie, en volts, à 1 V près ?",
        attendu: 34,
        tolerance: 1,
        unite: "V",
        reussi: "Oui : Û = U × √2 = 24 × 1,414 ≈ 34 V. L'étiquette donne l'efficace ; la crête est 41 % plus haute.",
        rate: "Remonte de l'efficace à la crête : Û = U × √2.",
        indices: {
          "24": "24 V, c'est la valeur efficace, celle de l'étiquette. La crête est plus haute : Û = U × √2.",
          "17": "Tu as divisé par √2 : c'est le chemin de la crête vers l'efficace. Ici, on remonte : 24 × √2.",
          "48": "Doubler, c'est confondre √2 avec 2. Û = 24 × 1,414 ≈ 34 V.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un condensateur doit tenir la tension de la prise. Un élève choisit un modèle prévu pour 250 V au maximum, puisque la prise fait 230 V. Bon choix ?",
        reponses: [
          { id: "a", texte: "Oui : 250 V, c'est plus que 230 V" },
          { id: "b", texte: "Non : la tension monte à 325 V, il en faut plus" },
          { id: "c", texte: "Non : un condensateur ne tient jamais l'alternatif" },
        ],
        bonne: "b",
        relectures: {
          a: "230 V est la valeur efficace. Cinquante fois par seconde, la tension monte jusqu'à sa crête, 325 V : un composant prévu pour 250 V au plus serait dépassé à chaque crête.",
          b: "Oui. Ce qui claque un isolant, c'est la crête, pas l'efficace : 230 × √2 ≈ 325 V, cinquante fois par seconde dans chaque sens. On choisit un composant prévu pour davantage.",
          c: "Des condensateurs tiennent l'alternatif tous les jours, dans les alimentations et les moteurs. Le vrai souci est ailleurs : la tension monte à 325 V, pas 230.",
        },
      },
    ],
    mots: [
      { mot: "La valeur efficace", texte: "La tension continue qui dissiperait la même puissance dans une résistance. Pour une sinusoïde : U = Û ÷ √2. C'est elle qu'on écrit sur les étiquettes." },
      { mot: "La crête", texte: "La plus haute valeur, Û = U × √2. Pour la prise : 230 V efficaces, 325 V de crête. C'est la crête que doit tenir un isolant." },
      { mot: "Ce qui chauffe", texte: "Une résistance chauffe comme u², dans les deux sens du courant. La moyenne de u² sur une période vaut la moitié de Û²." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 3 : les puissances. U = 230 V, I = 10 A, S = 2 300 VA ; à 60°, P = 1 150 W et Q = 1 992 var ;
  // cos φ = 0,8 : P = 1 840 W, Q = 1 380 var, et S = √(1 840² + 1 380²) = 2 300 VA.
  alternatif3: {
    accroche: [
      "Un moteur d'atelier tire 10 A sous 230 V. Le compteur de l'usine, lui, ne compte pas 2 300 watts.",
      "Dans un moteur, le courant et la tension ne montent pas en même temps : le courant est en retard.",
      "Que devient la puissance quand ils sont décalés ?",
    ],
    figure: laFleche({ donnee: { mode: "puissance" }, deg: 0, alt: "Deux flèches confondues, le courant et la tension, et à droite un triangle aplati : P et S sur la même ligne." }),
    pari: {
      reponses: [
        { id: "a", texte: "Rien ne change : U × I, 2 300 W" },
        { id: "b", texte: "Une part travaille, le reste fait l'aller-retour" },
        { id: "c", texte: "Elle double : le moteur tire plus fort" },
      ],
      bonne: "b",
      relectures: {
        a: "U × I donne la puissance apparente, en voltampères. Avec un décalage, seule une part travaille vraiment : la puissance active, plus petite.",
        b: "Gagné. Seule la part du courant alignée sur la tension travaille : la puissance active. Le reste va et vient entre le réseau et les bobines du moteur, sans rien produire.",
        c: "Le décalage ne fait pas travailler davantage : il fait au contraire qu'une part du courant ne travaille pas. La puissance utile diminue.",
      },
    },
    gestes: [
      {
        bouton: "Décaler la tension",
        figure: laFleche({ donnee: { mode: "puissance" }, deg: 30, alt: "Le courant à plat, la tension en avance de 30°, et à droite le triangle : P à plat, Q debout, S en diagonale." }),
        texte: "Avec un déphasage φ, seule la part alignée travaille : la puissance active P = UI cos φ, en watts. À 30°, cos φ ≈ 0,87 : 1 992 W travaillent, sur 2 300.",
      },
      {
        bouton: "L'aller-retour",
        figure: laFleche({ donnee: { mode: "puissance" }, deg: 60, alt: "La tension en avance de 60° ; dans le triangle, Q est maintenant plus haut que P n'est long." }),
        texte: "L'autre part, Q = UI sin φ, en var (voltampères réactifs), fait l'aller-retour entre le réseau et les bobines du moteur. Elle ne produit rien, mais elle passe dans les câbles et les fait chauffer.",
      },
      {
        bouton: "Le triangle",
        figure: laFleche({ donnee: { mode: "puissance" }, deg: 90, alt: "La tension à angle droit du courant ; le triangle est debout, P vaut zéro." }),
        texte: "S = UI, la puissance apparente, en VA : celle que les câbles et les transformateurs doivent porter. P, Q et S font un triangle rectangle : S² = P² + Q². À 90°, P = 0 : tout fait l'aller-retour.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle le déphasage pour que le facteur de puissance, cos φ, vaille 0,5.",
        figure: laFleche({ donnee: { mode: "puissance" }, deg: 0, objectif: { corps: "f", mode: "arreter", mesure: { cle: "facteur", min: 0.49, max: 0.51 } }, alt: "Les deux flèches confondues au départ, le triangle aplati." }),
        reussi: "Oui : φ = 60°, cos φ = 0,5. Sur 2 300 VA, 1 150 W seulement travaillent ; 1 992 var font l'aller-retour.",
        rate: "cos φ vaut 1 à plat et 0 à angle droit : 0,5, c'est aux deux tiers du quart de tour.",
      },
      {
        type: "nombre",
        consigne: "Un moteur absorbe 10 A sous 230 V, avec un facteur de puissance cos φ = 0,8. Quelle puissance active consomme-t-il, en watts ?",
        attendu: 1840,
        unite: "W",
        reussi: "Oui : P = UI cos φ = 230 × 10 × 0,8 = 1 840 W. La puissance apparente, 2 300 VA, est celle que les câbles portent.",
        rate: "P = U × I × cos φ.",
        indices: {
          "2300": "2 300, c'est la puissance apparente S = UI, en VA. La part qui travaille vaut P = UI cos φ.",
          "2875": "Tu as divisé par 0,8. Le facteur de puissance réduit la puissance : P = 2 300 × 0,8.",
          "1380": "1 380, c'est UI sin φ (ici sin φ = 0,6) : la puissance réactive, en var. P se calcule avec le cosinus.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un technicien additionne : « P = 1 840 W, Q = 1 380 var, donc S = 3 220 VA. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : l'apparente est la somme des deux autres" },
          { id: "b", texte: "Non : S = √(P² + Q²) = 2 300 VA" },
          { id: "c", texte: "Non : S = P − Q = 460 VA" },
        ],
        bonne: "b",
        relectures: {
          a: "P et Q sont à angle droit, comme deux côtés d'un triangle rectangle : l'apparente est l'hypoténuse. √(1 840² + 1 380²) = 2 300 VA, pas 3 220.",
          b: "Oui. P à plat, Q debout, S en diagonale : Pythagore. √(1 840² + 1 380²) = √5 290 000 = 2 300 VA, soit bien 230 × 10.",
          c: "Une soustraction n'a pas plus de sens qu'une addition : P et Q sont à angle droit. S = √(P² + Q²) = 2 300 VA.",
        },
      },
    ],
    mots: [
      { mot: "La puissance active", texte: "P = UI cos φ, en watts : la part qui travaille, chauffe, fait tourner. C'est elle que compte l'énergie consommée." },
      { mot: "Réactive et apparente", texte: "Q = UI sin φ, en var, fait l'aller-retour ; S = UI, en VA, est ce que les câbles portent. S² = P² + Q²." },
      { mot: "Le facteur de puissance", texte: "cos φ, entre 0 et 1. Il vaut 1 pour un radiateur, moins pour un moteur : « ça tire » plus que ça ne travaille." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 4 : la représentation de Fresnel. 90° d'avance à 50 Hz : un quart de période, 5 ms.
  alternatif4: {
    accroche: [
      "Deux tensions de même rythme, l'une un quart de période devant l'autre.",
      "Les tracer, c'est dessiner deux vagues décalées, point par point.",
      "Peut-on les dire d'une seule image, immobile ?",
    ],
    figure: DEUX_VAGUES,
    pari: {
      reponses: [
        { id: "a", texte: "Non : ce qui varie ne tient pas dans une image fixe" },
        { id: "b", texte: "Oui : deux flèches qui tournent, figées à un instant" },
        { id: "c", texte: "Oui : deux points posés sur une droite" },
      ],
      bonne: "b",
      relectures: {
        a: "Si : chaque vague est la hauteur d'une flèche qui tourne. Deux flèches de même rythme gardent toujours le même écart ; on les fige à l'instant zéro, et tout est dit.",
        b: "Gagné. Chaque sinusoïde est une flèche qui tourne : sa longueur est la crête, son angle la phase. Figées à l'instant zéro, deux flèches disent les deux vagues et leur décalage.",
        c: "Un point sur une droite ne dit qu'un nombre. Il en faut deux pour une vague, la crête et la phase : une flèche, longueur et angle.",
      },
    },
    gestes: [
      {
        bouton: "Faire tourner les flèches",
        figure: laFleche({ donnee: { mode: "fresnel", avance: 90 }, deg: 30, alt: "Deux flèches de même longueur, à angle droit, et à droite leurs deux vagues, décalées d'un quart de période." }),
        texte: "Chaque sinusoïde est la hauteur d'une flèche qui tourne : sa longueur est la crête Û, son angle au départ la phase. Les deux flèches tournent ensemble ; l'angle entre elles ne change jamais.",
      },
      {
        bouton: "Changer l'avance",
        figure: laFleche({ donnee: { mode: "fresnel", avance: 0 }, deg: 30, reglages: [AVANCE], alt: "Les deux flèches, d'abord confondues, et leurs vagues, avec le réglage de l'avance de u₂ : en phase, 60° ou 90°." }),
        texte: "L'avance φ est l'angle entre les deux flèches. À 90°, u₂ est à sa crête quand u₁ part de zéro ; en phase, les flèches se confondent, les vagues aussi. Figées à l'instant zéro : c'est le diagramme de Fresnel.",
      },
      {
        bouton: "Une flèche, un nombre",
        figure: laFleche({ donnee: { mode: "fresnel", avance: 60 }, deg: 0, alt: "Les deux flèches figées à l'instant zéro : u₁ à plat, u₂ levée de 60°." }),
        texte: "Une flèche du plan, c'est aussi un nombre complexe : sa longueur est le module, son angle l'argument. Les électriciens l'écrivent avec j plutôt que i, pour ne pas le confondre avec l'intensité.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle l'avance de u₂ sur 90°, puis arrête la flèche à l'instant où u₂ atteint sa crête, 325 V.",
        figure: laFleche({ donnee: { mode: "fresnel", avance: 0 }, deg: 45, reglages: [AVANCE], objectif: { corps: "f", mode: "arreter", reglages: { avance: 90 }, mesure: { cle: "valeur2", min: 324, max: 326 } }, alt: "Les deux flèches confondues, levées de 45°, et le réglage de l'avance de u₂, en phase." }),
        reussi: "Oui : quand u₁ part de zéro, à plat, u₂ est un quart de tour devant, tout en haut : à sa crête.",
        rate: "u₂ est à sa crête quand sa flèche pointe tout en haut. Avec 90° d'avance, c'est quand la flèche de u₁ est à plat.",
      },
      {
        type: "nombre",
        consigne: "À 50 Hz, une tension u₂ est en avance de 90° sur u₁. Combien de millisecondes avant u₁ atteint-elle sa crête ?",
        attendu: 5,
        unite: "ms",
        reussi: "Oui : 90°, c'est un quart de tour, donc un quart de période : 20 ms ÷ 4 = 5 ms.",
        rate: "Un tour, c'est une période, 20 ms. Quelle part d'un tour fait 90° ?",
        indices: {
          "90": "90°, c'est l'écart en angle. En temps : un quart de tour, un quart de la période de 20 ms.",
          "20": "20 ms, c'est un tour entier. 90°, c'est un quart de tour.",
          "10": "10 ms, c'est un demi-tour, 180°. 90°, c'est la moitié.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur un diagramme de Fresnel, un élève mesure une flèche longue de 325 V. Il en conclut que la tension vaut toujours 325 V. Qu'en dire ?",
        reponses: [
          { id: "a", texte: "Il a raison : la flèche garde sa longueur" },
          { id: "b", texte: "Non : la tension est sa hauteur, qui change" },
          { id: "c", texte: "Non : la longueur dit la fréquence" },
        ],
        bonne: "b",
        relectures: {
          a: "La longueur de la flèche est la crête, la plus grande valeur. La tension, c'est la hauteur de la pointe : elle passe de 325 V à zéro, puis à −325 V, pendant que la flèche tourne.",
          b: "Oui. La longueur est la crête ; la tension à chaque instant est la hauteur de la pointe, qui monte et descend pendant que la flèche tourne.",
          c: "La fréquence est la vitesse à laquelle la flèche tourne, pas sa longueur. La longueur est la crête ; la tension, la hauteur de la pointe.",
        },
      },
    ],
    mots: [
      { mot: "Le vecteur de Fresnel", texte: "Une flèche de longueur Û qui tourne à la vitesse ω : sa hauteur redonne u(t) = Û sin(ωt + φ). On la dessine figée, à l'instant zéro." },
      { mot: "Le déphasage", texte: "L'angle entre deux flèches de même fréquence. Il reste le même pendant qu'elles tournent ; un tour complet, c'est une période." },
      { mot: "Un nombre complexe", texte: "La même flèche, écrite comme un nombre : module Û, argument φ. Les électriciens notent j le nombre i, pour ne pas le confondre avec l'intensité." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 5 : linéariser, combiner. 3 et 4 donnent 5 ; 1 et √3 donnent 2, la crête à 60° ; 6 et 8 donnent 10 ;
  // deux phases à 230 V décalées de 120° : 230 × √3 ≈ 398 V, les 400 V du triphasé.
  alternatif5: {
    accroche: [
      "Deux tensions de même rythme se rencontrent dans un circuit : 3 cos ωt et 4 sin ωt, en volts.",
      "Le fil ne porte qu'une seule tension : leur somme.",
      "Quelle forme a-t-elle ?",
    ],
    figure: TROIS_ET_QUATRE,
    pari: {
      reponses: [
        { id: "a", texte: "Une vague de crête 7 V, puisque 3 + 4 = 7" },
        { id: "b", texte: "Une vague de crête 5 V, décalée" },
        { id: "c", texte: "Une courbe qui n'est plus une sinusoïde" },
      ],
      bonne: "b",
      relectures: {
        a: "Les crêtes n'arrivent pas en même temps : 3 cos ωt est à son sommet quand 4 sin ωt part de zéro. On n'additionne pas des crêtes décalées. La somme culmine à 5 V.",
        b: "Gagné. C'est encore une sinusoïde, de même rythme, de crête √(3² + 4²) = 5 V, et décalée. Les deux flèches sont à angle droit : Pythagore donne la diagonale.",
        c: "Deux sinusoïdes de même rythme font toujours une sinusoïde de ce rythme : deux flèches qui tournent ensemble ont une somme qui tourne avec elles.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter les flèches",
        figure: laFleche({ donnee: { mode: "somme", coefs: 1 }, deg: 30, alt: "Deux flèches à angle droit, longues de 4 et de 3, le rectangle en pointillé, et leur diagonale en couleur ; à droite, les deux vagues et leur somme." }),
        texte: "Les deux sinusoïdes sont deux flèches à angle droit : 3 cos ωt est un quart de tour devant 4 sin ωt. Leur somme est la diagonale du rectangle : elle tourne avec elles, c'est encore une sinusoïde.",
      },
      {
        bouton: "Mesurer la diagonale",
        figure: laFleche({ donnee: { mode: "somme", coefs: 1 }, deg: 60, alt: "La même figure, tournée de 60° : la diagonale pointe presque en haut, la somme est près de sa crête." }),
        texte: "Sa longueur, par Pythagore : A = √(3² + 4²) = 5 V. Pas 7 : les crêtes n'arrivent pas ensemble. Son retard θ : tan θ = 4/3, θ ≈ 53°. Donc 3 cos ωt + 4 sin ωt = 5 cos(ωt − θ).",
      },
      {
        bouton: "D'autres coefficients",
        figure: laFleche({ donnee: { mode: "somme", coefs: 1 }, deg: 30, reglages: [COEFS], alt: "La même figure, avec le réglage des coefficients : 3 et 4, 1 et 1, 1 et √3." }),
        texte: "En général, a cos ωt + b sin ωt = A cos(ωt − θ), avec A = √(a² + b²) et tan θ = b/a. Pour a = 1 et b = √3 : A = 2 et θ = 60°. Giac le vérifie : la différence des deux membres se simplifie en 0.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis a = 1 et b = √3, puis arrête la flèche à l'instant où la somme atteint sa crête.",
        figure: laFleche({ donnee: { mode: "somme", coefs: 1 }, deg: 0, reglages: [COEFS], objectif: { corps: "f", mode: "arreter", reglages: { coefs: 3 }, mesure: { cle: "somme", min: 1.99, max: 2.01 } }, alt: "Les deux flèches à angle droit au départ, leur diagonale, et le réglage des coefficients, sur 3 et 4." }),
        reussi: "Oui : la crête, A = √(1 + 3) = 2, arrive à ωt = 60°. C'est le retard θ : tan θ = √3, donc θ = 60°.",
        rate: "La somme est à sa crête quand la diagonale pointe tout en haut. Avec a = 1 et b = √3, cherche vers 60°.",
      },
      {
        type: "nombre",
        consigne: "u = 6 cos ωt + 8 sin ωt, en volts. Quelle est la crête de u ?",
        attendu: 10,
        unite: "V",
        reussi: "Oui : A = √(6² + 8²) = √100 = 10 V. Les crêtes de 6 et 8 V arrivent à un quart de période l'une de l'autre.",
        rate: "Les deux flèches sont à angle droit : A = √(a² + b²).",
        indices: {
          "14": "14 = 6 + 8 : ce serait si les deux crêtes arrivaient ensemble. Elles sont décalées d'un quart de tour : A = √(6² + 8²).",
          "2": "2 = 8 − 6 : ce serait si elles étaient opposées. À angle droit, Pythagore : √(36 + 64).",
          "100": "100, c'est A². La crête est sa racine : √100.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans une installation triphasée, deux fils de phase sont chacun à 230 V du neutre, décalés de 120°. Un élève annonce 460 V entre eux. Qu'en dire ?",
        reponses: [
          { id: "a", texte: "Juste : 230 + 230 = 460 V" },
          { id: "b", texte: "Faux : décalées de 120°, elles donnent 400 V" },
          { id: "c", texte: "Faux : décalées, elles s'annulent, 0 V" },
        ],
        bonne: "b",
        relectures: {
          a: "Ce n'est pas la bonne phase : les deux tensions sont décalées de 120°, leurs crêtes n'arrivent pas ensemble. La différence de deux flèches à 120° mesure 230 × √3 ≈ 400 V.",
          b: "Oui. Deux flèches de 230 V à 120° l'une de l'autre : leur différence mesure 230 × √3 ≈ 398 V, les 400 V du triphasé, ceux des moteurs d'usine.",
          c: "Elles s'annuleraient si elles étaient exactement opposées, à 180°. À 120°, leur différence mesure 230 × √3 ≈ 400 V.",
        },
      },
    ],
    mots: [
      { mot: "Linéariser, combiner", texte: "a cos ωt + b sin ωt = A cos(ωt − θ), avec A = √(a² + b²) et tan θ = b/a : deux sinusoïdes de même fréquence font une sinusoïde." },
      { mot: "On ajoute les flèches", texte: "Pas les crêtes : deux tensions décalées s'ajoutent comme deux vecteurs de Fresnel, ou deux nombres complexes." },
      { mot: "La formule cachée", texte: "C'est cos(x − y) = cos x cos y + sin x sin y, lue à l'envers : A cos θ = a et A sin θ = b." },
    ],
  },
};
