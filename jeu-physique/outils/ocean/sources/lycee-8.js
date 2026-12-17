// Les cartes du lycée, lot 8 : quatre talons de physique-chimie de seconde reçoivent leur étape (14 décembre 2026),
// chacune au bout de son île : La chute 12 (la variabilité de la mesure), Le circuit 14 (le capteur et son
// étalonnage), Le grand tri 13 (la dilution), Les chaînes de carbone 12 (le schéma de Lewis).
// Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : La chute passe à huit cartes, et doit garder
// des formes toutes différentes : il lui restait voix et annonce, elle prend voix ; Le circuit, douze cartes, a déjà
// annonce et voix au lycée : question ; Le grand tri n'avait pas de carte du lycée : voix ; Les chaînes de carbone, deux
// cartes, avaient voix : histoire. Aucune ref, aucun pont : la pastille seule.
// Les nombres sont ceux des ateliers : les dix premiers temps au chronomètre (moyenne 0,658 s, écart-type 0,057 s,
// en divisant par n − 1) ; la thermistance de circuit13, R = 150 × e^(B × (1 ÷ T − 1 ÷ 293,15)), 84 Ω à 40 °C ;
// 20 mL à 10 g/L dans 100 mL : 2 g/L.
// LES PASTILLES SONT RECOUPÉES (14 décembre 2026) :
//   Gauss et Cérès : l'orbite calculée en 1801 d'après les observations de Piazzi, la planète retrouvée en décembre
//   1801 (le jour varie selon les récits : on écrit « en décembre »), la Theoria motus de 1809 et la loi des
//   erreurs (MacTutor, « The missing planet » ; université Rutgers, « Gauss and Ceres ») ; Faraday, 1833, le sulfure
//   d'argent qui conduit mieux en chauffant, le premier effet semi-conducteur noté (Computer History Museum,
//   « 1833 : First semiconductor effect is recorded ») ; Mohr, le Lehrbuch der chemisch-analytischen Titrirmethode,
//   Brunswick, 1855-1856, sa burette à pince, la pipette qui porte son nom (Encyclopedia.com ; e-rara, ETH-Bibliothek) ;
//   Lewis, « The Atom and the Molecule », Journal of the American Chemical Society, 1916, la liaison par une paire
//   d'électrons partagée, et l'atome cubique griffonné dès 1902 (Science History Institute ; AIP).
// LE MOULE DE LA BRIQUE (tranche M4e, 17 décembre 2026, PROCHAINE-TRANCHE.md de 12 h 10, § 2) : les cartes de ce lot
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.2, ses formules), et leurs dessins au CRAN 3 :
// ni fond, ni ombre, ni reflet, ni voile, ni couleur écrite à la main ; deux couleurs, l'encre et celle de l'île ; la mesure
// en pointillé violet (classe m) ; un mot au plus par étiquette. Le sujet de chaque dessin ne change pas.
const LYCEE_8 = {};
{
  // L'histogramme des dix premiers temps : la classe (0,02 s, depuis 0,56 s) et l'étage de chaque carré.
  const DIX = [0.66, 0.59, 0.71, 0.63, 0.68, 0.62, 0.78, 0.64, 0.6, 0.67];
  const etages = {};
  const carres = DIX.map((t) => {
    const k = Math.floor((t - 0.56) / 0.02 + 1e-9), j = (etages[k] = (etages[k] ?? -1) + 1);
    return `<rect class="${t > 0.75 ? "o" : "f"}" x="${40 + 20 * k}" y="${150 - 20 * (j + 1)}" width="18" height="18" rx="2"/>`;
  }).join("");
  // La thermistance de circuit13 : 150 Ω à 20 °C, 50 Ω à 60 °C ; x = 40 + 2,5 θ, y = 172 − 0,5 R.
  const B = Math.log(3) / (1 / 293.15 - 1 / 333.15), R = (c) => 150 * Math.exp(B * (1 / (c + 273.15) - 1 / 293.15));
  const pointDe = (c) => [r1(40 + 2.5 * c), r1(172 - 0.5 * R(c))];
  let courbe = "";
  for (let c = 0; c <= 100; c += 5) { const [x, y] = pointDe(c); courbe += (c ? "L" : "M") + x + " " + y; }

  Object.assign(LYCEE_8, {
    chute: [
      { t: "Dix lâchers, dix temps", c: "Exploiter une série de mesures : histogramme, moyenne, écart-type", v: "voix",
        moule: "brique",
        resume: "Mesurer dix fois la même chose donne dix valeurs : la variabilité. La moyenne estime la valeur cherchée, l'écart-type dit la dispersion ; un histogramme la montre.",
        adresse: "Une usine mesure sans cesse ses pièces et suit moyenne et écart-type : si la dispersion grandit, une machine se dérègle, on l'arrête avant le rebut.",
        f: carres + `<path class="e" d="M30 150H300"/>` + `<path class="a" d="M138 66V150"/>` +
          T(138, 54, "moyenne : 0,66 s", "s") + T(269, 116, "0,78", "s") +
          T(40, 172, "0,56", "s") + T(160, 172, "0,68", "s") + T(280, 172, "0,80 s", "s") + T(160, 194, "10 mesures", "s"),
        r: "Mesurer dix fois la même chose donne dix valeurs : c'est la variabilité de la mesure. On les range dans un histogramme ; la moyenne estime la valeur cherchée, l'écart-type dit de combien les mesures s'en écartent d'habitude. Une chute chronométrée à la main : 0,66 s de moyenne, 0,06 s d'écart-type. Filmée : 0,01 s.",
        p: "Je suis ton chronomètre. J'affiche le centième, mais c'est ton pouce qui décide, et ton pouce a du retard, un peu plus, un peu moins. Fais-moi travailler dix fois : la moyenne, elle, ne s'énerve pas.",
        pastille: "1801 : on perd Cérès derrière le Soleil. Gauss, 24 ans, calcule où elle reparaîtra à partir de mesures imparfaites ; on la retrouve en décembre. En 1809, il publie la loi des erreurs." },
    ],

    circuit: [
      { t: "La courbe qui donne la température", c: "Étalonner un capteur, lire sa courbe d'étalonnage", v: "question",
        moule: "brique",
        resume: "Un capteur change une grandeur en une autre, facile à mesurer : la résistance d'une thermistance baisse quand elle chauffe. On l'étalonne, puis on lit sa courbe.",
        adresse: "Le thermomètre d'un four est une thermistance : l'électronique mesure sa résistance et lit sur la courbe d'étalonnage la température à afficher.",
        f: `<path class="e" d="M40 172H304M40 172V14"/>` + `<path class="a" d="${courbe}"/>` + F.ronds([0, 20, 40, 60, 80, 100].map(pointDe), 6, "n") +
          `<path class="m" d="M40 130H140V172"/>` + T(68, 124, "84 Ω", "s") + T(140, 194, "40 °C", "s") +
          T(64, 22, "R", "s") + T(300, 192, "θ", "s") + T(222, 70, "étalonnage", "s"),
        r: "Un capteur change une grandeur en une autre, facile à mesurer : la résistance d'une thermistance baisse quand elle chauffe. On l'étalonne : on mesure sa résistance à des températures connues, et on trace la courbe. Ensuite, on la lit à l'envers : l'ohmmètre affiche 84 Ω, la courbe donne 40 °C.",
        p: "Comment le thermomètre de la voiture connaît-il la température ? Il ne la connaît pas : il lit une résistance. Quelqu'un, avant lui, a tracé la courbe qui change les ohms en degrés. Sans elle, que vaudrait sa mesure ?",
        pastille: "1833 : Faraday chauffe du sulfure d'argent et voit le courant passer de mieux en mieux, le contraire d'un métal. C'est le premier semi-conducteur noté, l'ancêtre des thermistances." },
    ],

    tri: [
      { t: "Allonger le sirop", c: "Préparer une solution par dilution, calculer le facteur de dilution", v: "voix",
        moule: "brique",
        resume: "Diluer, c'est ajouter du solvant : le soluté ne change pas, le volume grandit, la concentration baisse d'autant. Dix fois plus de volume, dix fois moins concentré.",
        adresse: "On boit un sirop une part pour sept d'eau ; un laboratoire dilue de même un échantillon trop concentré pour que l'appareil puisse le lire.",
        f: `<rect class="f" x="18" y="84" width="62" height="70"/><path class="e" d="M18 66V154H80V66"/>` + T(49, 178, "10 g/L", "s") +
          `<rect class="f" x="120" y="88" width="14" height="52"/><path class="e" d="M120 38V140L127 154L134 140V38"/>` + T(127, 28, "20 mL", "s") +
          F.fl(146, 112, 196, 112) + T(170, 98, "+ eau", "s") +
          `<circle class="f" style="stroke:none;fill-opacity:0.2" cx="252" cy="128" r="34"/><rect class="f" style="stroke:none;fill-opacity:0.2" x="245" y="70" width="14" height="30"/>` +
          `<path class="e" d="M245 52V94.7A34 34 0 1 0 259 94.7V52"/><path class="t" d="M238 70H266"/>` + T(252, 186, "100 mL : 2 g/L", "s"),
        r: "Diluer, c'est ajouter du solvant : la masse de soluté ne change pas, le volume grandit. On prélève à la pipette un volume de solution mère, on le verse dans une fiole jaugée et on complète d'eau jusqu'au trait. Facteur de dilution : F = V fiole ÷ V prélevé. 20 mL dans 100 mL : F = 5, et 10 g/L deviennent 2 g/L.",
        p: "Je suis la fiole jaugée. Un seul trait, un seul volume, mais juste. Le verre doseur de la cuisine a dix traits et aucune parole. Dépasse mon trait d'une goutte, et tu recommences : je ne négocie pas.",
        pastille: "1855 : Friedrich Mohr publie le premier grand manuel des dosages. On y trouve sa burette à pince, et sa pipette graduée porte encore son nom. Prélever juste, c'est déjà doser." },
    ],

    carbone: [
      { t: "Des points et des traits", c: "Établir le schéma de Lewis d'une molécule : doublets liants et non liants", v: "histoire",
        moule: "brique",
        resume: "Le schéma de Lewis dessine les électrons de valence : un trait entre deux atomes est un doublet liant, deux électrons partagés ; un trait seul, un doublet non liant.",
        adresse: "Un logiciel de chimie part du schéma de Lewis d'une molécule pour prévoir sa forme et comment elle se fixera sur sa cible, un médicament par exemple.",
        f: T(40, 108, "H") + T(95, 108, "O") + T(150, 108, "H") + `<path class="e" d="M54 100H80M110 100H136"/>` + `<path class="a" d="M85 74H105M85 126H105"/>` +
          T(185, 108, "O") + T(240, 108, "C") + T(295, 108, "O") + `<path class="e" d="M199 95H226M199 105H226M254 95H281M254 105H281"/>` +
          `<path class="a" d="M175 74H195M175 126H195M285 74H305M285 126H305"/>` +
          T(95, 160, "H₂O", "s") + T(240, 160, "CO₂", "s") + T(160, 192, "trait = 2 e⁻", "s"),
        r: "Le schéma de Lewis dessine les électrons de valence. Un trait entre deux atomes est un doublet liant : deux électrons mis en commun. Un trait collé à un seul atome est un doublet non liant. Chaque atome finit avec huit électrons autour de lui, l'octet, ou deux pour l'hydrogène, le duet. L'eau : deux liaisons, deux doublets non liants.",
        p: "En 1902, Lewis griffonne pour ses étudiants des atomes en forme de cube, un électron à chaque coin. Il ne publie l'idée que quatorze ans plus tard. Le cube a disparu ; la paire d'électrons est restée, et c'est elle qu'on dessine en trait.",
        pastille: "1916 : Gilbert Lewis propose qu'une liaison soit une paire d'électrons partagée par deux atomes. Ses points autour des lettres, devenus des traits, sont les schémas de Lewis du lycée." },
    ],
  });
}
rangerAuLycee(LYCEE_8);
