/*
  L'ÉTABLI « DES ÉLECTRONS À SCHRÖDINGER » : LES TEXTES
  =====================================================
  Tout ce que l'établi écrit et qui ne dépend d'aucun calcul : le titre, la phrase d'entrée, les
  trois scènes et leur piste, l'échelle des sept marches, la loi de chaque scène, « Où ça casse »,
  « Ce qui est faux ici », les repères d'histoire et leurs sources.

  Les textes sont ceux de la page prototype de claude.ai (31/12/2026), vus par Jérôme : ON NE LES
  RÉÉCRIT PAS. Une phrase a changé, à la demande du brief de la tranche (§ 3.6) : l'écart de
  0,215 nm est celui de la face (111) du cristal de nickel, et sa source est ajoutée.

  Des données, pas de calcul : ce module n'importe rien.
*/

export const ELECTRONS = {
  cle: "electrons",
  titre: "Des électrons à Schrödinger",
  entree: "Des électrons à Schrödinger. On regarde d'abord, on mesure ensuite, et l'équation n'arrive qu'à la fin, parce que c'est elle qui colle aux mesures.",
  sources: "Giac a fait ses calculs à l'avance ; ils sont recopiés. Repères d'histoire : notice Nobel de Louis de Broglie ; Davisson et Germer, Nature 119, 558 (1927) ; médiathèque des lauréats de Lindau (G. P. Thomson) ; Physics World, « The double-slit experiment » ; « A proper understanding of the Davisson and Germer experiments », arXiv 1307.6049.",
  faux: [
    "Les impacts de la scène 1 et les lectures du détecteur de la scène 2 sont fabriqués par la page, avec la loi de l'onde. Ils montrent à quoi ressemble l'expérience ; ils ne prouvent rien. La seule mesure réelle affichée est celle de 1927 : 54 V, 50°.",
    "Dans l'expérience de 1927, la bosse n'était nette qu'autour de 54 V. Ici, elle l'est à toute tension. L'écart de 0,215 nm entre les rangées d'atomes est celui de la face (111) du cristal de nickel.",
    "Dans la scène 3, l'électron vit sur une ligne de 320 cases et ne connaît ni la relativité ni le spin. L'ordre de l'établi n'est pas celui de l'histoire : la théorie (1924, 1926) a précédé l'expérience (1927).",
  ],
};

/** Les trois scènes : l'onglet, le titre et la piste de chacune. */
export const SCENES = [
  { onglet: "1. Un par un", titre: "Scène 1 : des électrons, un par un, derrière deux fentes",
    piste: "Envoie un électron, puis cent, puis mille. Où tombe chacun ? Que dessinent-ils ensemble ? Choisis ensuite le modèle qui prévoit ce dessin." },
  { onglet: "2. Le cristal", titre: "Scène 2 : des électrons sur un cristal de nickel",
    piste: "Tourne le détecteur pour trouver la bosse, et relève son sommet. Change la tension et recommence, quatre ou cinq fois. La courbe du bas se remplit." },
  { onglet: "3. L'onde de matière", titre: "Scène 3 : l'onde de matière",
    piste: "Lance la bosse. Compare-la à la bille en pointillé. Puis mets une barrière plus haute que l'énergie de l'électron." },
];

/** Les réglages, tels que les boutons les offrent. Les tensions sont en volts, les angles en degrés. */
export const TIRS = [[1, "1"], [100, "100"], [1000, "1 000"]];
export const MODELES = [["bille", "une bille"], ["onde", "une onde"]];
export const TENSION = { min: 35, max: 150, pas: 1, unite: "V" };
export const ANGLE = { min: 20, max: 85, pas: 1, unite: "°" };
export const DECORS = [["libre", "rien"], ["barriere", "une barrière"], ["puits", "un puits"]];
export const CHOIX = {
  libre: { nom: "La largeur de la bosse au départ", options: [["etroite", "bosse étroite"], ["large", "bosse large"]] },
  barriere: { nom: "La hauteur de la barrière (l'électron a 2 eV)", options: [["1", "1 eV"], ["2.6", "2,6 eV"], ["5", "5 eV"]] },
  puits: { nom: "L'état de l'électron dans le puits de 1 nm", options: [["1", "n = 1"], ["2", "n = 2"], ["3", "n = 3"], ["12", "1 et 2"]] },
};
export const DEPART = { scene: 0, modele: "bille", V: 54, theta: 30, decor: "libre", choix: { libre: "large", barriere: "2.6", puits: "1" } };

/** L'échelle : sept marches, et les outils de chacune avec le niveau où on les apprend. */
export const MARCHES = [
  { titre: "1. Voir", voit: "Chaque électron fait un point. Mille points font des franges.", outils: [["L'interférence de deux ondes", "Tle"], ["La loi des grands nombres", "Tle"]] },
  { titre: "2. Mesurer", voit: "L'angle du maximum change avec la tension. On en tire une longueur d'onde.", outils: [["Le sinus", "1re"], ["La diffraction", "Tle"], ["La loi de Bragg", "bac+3"]] },
  { titre: "3. Trouver la loi", voit: "La longueur d'onde fois la quantité de mouvement donne toujours le même nombre : h.", outils: [["La racine carrée, la fonction inverse", "2de"], ["L'énergie cinétique", "1re"], ["La quantité de mouvement", "Tle"], ["Ajuster une droite", "Tle"]] },
  { titre: "4. Deux dictionnaires", voit: "p = ħk et E = ħω : l'énergie d'une bille devient une relation entre ω et k.", outils: [["L'effet photoélectrique, le photon", "Tle"], ["La relation de dispersion", "bac+2"]] },
  { titre: "5. Reconnaître une dispersion", voit: "ω dépend de k² : la bosse s'étale, et avance à la vitesse de la bille.", outils: [["La dérivée", "1re"], ["La vitesse de groupe, le paquet d'ondes", "bac+2"]] },
  { titre: "6. Remonter à l'équation", voit: "Une dérivée en temps, deux en espace : il faut une onde complexe.", outils: [["Les nombres complexes : module, argument", "Tle expertes"], ["Les dérivées partielles", "bac+1"], ["L'équation de Schrödinger", "bac+2"]] },
  { titre: "7. Mettre à l'épreuve", voit: "Dans un puits, des notes. Devant une barrière, l'onde entre un peu, et parfois passe.", outils: [["Les niveaux d'énergie", "Tle"], ["Le puits infini, la quantification", "bac+2"], ["L'effet tunnel", "bac+2"], ["La densité de probabilité", "Tle"]] },
];

/** La loi de chaque scène : la phrase, la formule (LaTeX), ce que Giac en a tiré, et l'histoire. */
export const LOIS = [
  { dit: "Deux modèles, pas encore de loi. La bille passe par une fente ou par l'autre. L'onde passe par les deux, et ses deux moitiés s'ajoutent ou s'annulent.",
    tex: "\\text{onde : } I(x) \\propto 1 + \\cos\\!\\left(\\dfrac{2\\pi x}{i}\\right)",
    demontre: [["\\cos a + \\cos b = 2\\cos\\dfrac{a+b}{2}\\cos\\dfrac{a-b}{2}", "Deux ondes qui s'ajoutent donnent des franges : c'est l'outil de la marche 2 de l'établi de l'onde."]],
    casse: "La bille prévoit une seule bosse, sans bandes vides. L'onde prévoit les bandes, mais pas le point : chaque électron arrive en un seul endroit. Aucun des deux modèles ne suffit seul.",
    histoire: "Deux fentes avec des électrons : Claus Jönsson, à Tübingen, en 1961. Un électron à la fois : Merli, Missiroli et Pozzi, à Bologne, en 1974. Le film des franges qui se construisent : l'équipe de Tonomura, chez Hitachi, en 1989." },
  { dit: "Chaque angle donne une longueur d'onde. La tension donne la quantité de mouvement. Leur produit ne change pas.",
    tex: "\\lambda = d\\,\\sin\\theta, \\qquad p = \\sqrt{2\\,m\\,e\\,V}, \\qquad \\lambda\\,p = h",
    demontre: [["\\lambda = \\dfrac{h}{\\sqrt{2\\,m\\,e\\,V}} = \\dfrac{1{,}2264\\ \\text{nm}}{\\sqrt{V}}", "Avec les constantes de Giac et la tension V en volts. À 54 V : 0,1669 nm."],
      ["\\lambda_{\\text{bille de 1 g à 1 m/s}} = 6{,}6\\times10^{-31}\\ \\text{m}", "Pour une bille, aucune fente n'est assez fine : voilà pourquoi on ne voit jamais ses franges."]],
    casse: "La bille prévoit une courbe qui baisse sans bosse. Sous 33 V, la bosse sort du champ : la longueur d'onde dépasse l'écart entre les rangées d'atomes.",
    histoire: "Davisson et Germer, aux Bell Labs, 1927. Ils étudiaient la surface du nickel, sans chercher à vérifier l'idée de de Broglie, soutenue en thèse à Paris en 1924. La même année, G. P. Thomson obtient la diffraction à Aberdeen ; son père avait établi l'existence de l'électron." },
  { dit: "La relation ω = ħk²/2m demande une dérivée en temps et deux en espace. Sur une chaîne de cases, c'est la loi de l'établi de l'onde, avec un i.",
    tex: "i\\hbar\\,\\dfrac{\\partial\\psi}{\\partial t} = -\\dfrac{\\hbar^2}{2m}\\,\\dfrac{\\partial^2\\psi}{\\partial x^2} + V\\,\\psi",
    demontre: [["\\psi = e^{\\,i(kx-\\omega t)} \\;\\Longrightarrow\\; \\hbar\\omega = \\dfrac{\\hbar^2k^2}{2m} + V", "L'onde complexe vérifie l'équation si, et seulement si, son énergie est celle d'une bille."],
      ["\\dfrac{1}{u}\\dfrac{\\partial u}{\\partial t} = \\omega\\tan(kx-\\omega t) \\quad\\text{pour } u = \\cos(kx-\\omega t)", "Un cosinus réel n'y arrive pas : sa dérivée en temps n'est pas un multiple de lui-même. Voilà pourquoi l'onde est complexe."],
      ["\\dfrac{d\\omega}{dk} = \\dfrac{\\hbar k}{m} = \\dfrac{p}{m}", "La vitesse de groupe de l'onde est la vitesse de la bille."],
      ["E_n = n^2\\,\\dfrac{h^2}{8\\,m\\,L^2}", "Les niveaux d'un puits de largeur L. Pour 1 nm : 0,376 eV, puis 1,504 eV, puis 3,384 eV."]],
    casse: {
      libre: "La bille reste un point. L'onde s'étale, et d'autant plus vite que la bosse est étroite au départ : on ne peut pas serrer à la fois la position et la vitesse.",
      tunnel: "Dans la barrière, l'onde s'éteint comme celle de la chaîne retenue sous sa coupure. Mais la barrière est mince : il en ressort un peu. C'est l'effet tunnel.",
      dessus: "Même quand l'électron a assez d'énergie, une part de l'onde est renvoyée. Aucune bille ne fait cela.",
      puits: "Une corde tenue aux deux bouts n'a que certaines notes. Un électron enfermé n'a que certaines énergies. Mais ses notes montent comme 1, 4, 9, et non comme 1, 2, 3 : c'est la marque de la dispersion en k².",
    },
    histoire: "Schrödinger publie son équation en 1926 et en tire le spectre de l'hydrogène. Il lit d'abord |ψ|² comme une densité de charge ; Born propose d'y lire la chance de trouver l'électron. L'équation n'est pas démontrée : elle est devinée, puis mise à l'épreuve." },
];

/** Les phrases fixes de l'écran, section par section. */
export const DIT = {
  echelle: "Giac fait les calculs pour toi. L'échelle dit ce qu'il te faudrait pour les refaire à la main.",
};

/** Les titres des sections et les libellés des réglages, tels que la page les écrit. */
export const LIBELLES = {
  scenes: "Les trois scènes", loi: "La loi, et ce que Giac en a tiré", preuves: "Mesuré, démontré, calculé", echelle: "L'échelle : sept marches, et leurs outils",
  fissure: "Où ça casse", faux: "Ce qui est faux ici", toile: "La scène de l'expérience", courbe: "La courbe des mesures",
  envoyer: "Envoyer des électrons", effacer: "Effacer", modele: "Ton modèle de l'électron",
  tension: "Tension qui lance les électrons :", tensionMoins: "Baisser la tension de 1 volt", tensionPlus: "Monter la tension de 1 volt",
  angle: "Angle du détecteur :", angleMoins: "Tourner le détecteur de 1 degré vers le faisceau", anglePlus: "Tourner le détecteur de 1 degré vers l'extérieur",
  relever: "Relever ce maximum", oublier: "Effacer les relevés", decor: "Ce que l'onde rencontre",
  lancer: "Lancer", pause: "Pause", reprendre: "Reprendre", fini: "Fini", calme: "Avancer de 0,25 fs", depart: "Au départ",
  nickel: "nickel", electrons: "électrons", lambda: "λ", graduations: ["0,10 nm", "0,20 nm"], abscisse: "1/√V, de 150 V (à gauche) à 35 V", an: "1927", zero: "0 nm",
};
