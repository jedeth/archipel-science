/*
  LE PARCOURS DE LA 3e EN PHYSIQUE-CHIMIE
  =======================================
  Le sixième parcours écrit (14 décembre 2026, la nuit), sur le modèle de
  quatrieme-physique-chimie.js. Le programme de physique-chimie du cycle 4 (BO n° 31 du 30 juillet
  2020) s'applique en 3e en 2026-2027 ; il n'a pas de repères annuels officiels. Comme pour la 4e,
  le partage suit l'outil de planification du cycle 4 de l'académie de Bordeaux (2020), relu ce
  jour-là, colonne « 3e » : une proposition que chaque professeur adapte.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « 3e » que la carte connaît au
  collège : la structure de l'atome et les éléments de l'Univers, les acides et les bases (le pH,
  la dilution, l'acide qui attaque un métal), les espèces chargées (les métaux et leurs ions), la
  gravitation universelle, l'énergie cinétique et la conservation de l'énergie, la puissance et
  l'énergie électriques. La loi d'Ohm, que l'outil laisse « avant la troisième » au choix, est
  reprise ici, comme dans le parcours de 4e.

  UNE ÉTAPE DONT LA NOTION PRINCIPALE EST RANGÉE EN SECONDE : tambour7, de 20 à 20 000 hertz. Les
  sons audibles, les infrasons et les ultrasons sont dans la colonne « 3e » ; la carte range la
  notion en seconde, qui la reprend avec la fréquence.

  L'EFFET DE SERRE (le transfert d'énergie par rayonnement, absorbé par les gaz à effet de serre),
  demandé en 3e, n'avait ni notion ni étape : l'écriture de ce parcours les a fait naître la même
  nuit (effet-de-serre, chaud15 « Les gaz qui tiennent chaud »).

  CE QUE LA CARTE N'AVAIT PAS : les ions H⁺ et HO⁻ n'avaient pas de notion du collège (la carte
  rangeait les ions en seconde) : le 15 décembre 2026, la notion ions-h-ho (C4) est née avec son
  étape, chou13 « Le compte des ions », au bout du « Chou rouge ». Rien ne manque à la 3e.

  Logique pure : des listes, et c'est tout.
*/
export const TROISIEME_PHYSIQUE_CHIMIE = {
  cle: "troisieme-physique-chimie",
  nom: "La 3e, en physique-chimie",
  classe: "3e",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  notions: [
    // Organisation et transformations de la matière
    "atome-presque-vide", "numero-atomique", "elements-predits", "nucleosynthese",
    "ph", "ions-h-ho", "dilution-ph", "neutralisation", "acide-attaque-metal", "test-de-flamme",
    "metal-chasse-metal", "classement-des-metaux", "corrosion", "pile-chimie",
    // Mouvement et interactions
    "orbite-chute", "gravitation-universelle",
    // L'énergie, ses transferts et ses conversions
    "energie-mecanique", "formes-conversions-energie", "reaction-exo-endothermique", "effet-de-serre",
    "loi-d-ohm", "puissance-energie-electrique", "effet-joule",
    // Des signaux pour observer et communiquer
    "son-vibration",
  ],
  chapitres: [
    {
      titre: "Le noyau de l'atome",
      programme: "Organisation et transformations de la matière : les constituants de l'atome (noyau, protons, neutrons, électrons), le numéro atomique et la classification ; les éléments sur Terre et dans l'Univers",
      etapes: ["tableau1", "tableau2", "tableau4", "coeur3"],
      histoire: "En 1911, Ernest Rutherford explique l'expérience de Geiger et Marsden : presque toutes les particules envoyées sur une feuille d'or la traversent, quelques-unes rebondissent. L'atome est presque vide, et sa masse tient dans un noyau minuscule.",
      refs: ["Ant-Man (rétrécir jusqu'au monde quantique, dans le vide entre le noyau et les électrons)"],
    },
    {
      titre: "Acides, bases et pH",
      programme: "Organisation et transformations de la matière : le caractère acide ou basique d'une solution, la mesure du pH, les ions H⁺ et HO⁻, la dilution, la réaction d'un acide sur un métal ; des tests caractéristiques",
      etapes: ["chou3", "chou13", "chou4", "chou5", "chou6", "tableau6"],
      histoire: "En 1909, au laboratoire de la brasserie Carlsberg à Copenhague, le chimiste danois Søren Sørensen invente le pH : une échelle qui compte en puissances de dix l'acidité d'une solution, pour ses études sur les enzymes.",
      refs: ["Harry Potter (les potions qui changent de couleur : un indicateur coloré, comme le jus de chou rouge)"],
    },
    {
      titre: "Les métaux et leurs ions",
      programme: "Organisation et transformations de la matière : des transformations chimiques qui mettent en jeu des espèces chargées, un métal en chasse un autre, la corrosion, la pile",
      etapes: ["rouille1", "rouille2", "rouille4", "rouille3"],
      histoire: "En mars 1800, Alessandro Volta écrit à la Royal Society de Londres : en empilant des disques de zinc et de cuivre séparés par du carton trempé dans l'eau salée, il obtient un courant qui ne s'arrête pas. C'est la première pile.",
      refs: ["Le Magicien d'Oz (l'homme de fer-blanc, rouillé par la pluie, qu'il faut huiler pour qu'il bouge)"],
    },
    {
      titre: "La gravitation",
      programme: "Mouvement et interactions : la gravitation universelle, la loi étant fournie ; le poids sur une autre planète ; une orbite est une chute",
      etapes: ["ciel5", "ciel6"],
      histoire: "En 1687, dans ses Principia, Isaac Newton montre que la force qui fait tomber une pomme est celle qui retient la Lune : elle diminue comme le carré de la distance, et la Lune, soixante fois plus loin du centre de la Terre, tombe 3 600 fois moins vite.",
      refs: ["Le Petit Prince (l'astéroïde B 612, si petit qu'on y pèserait presque rien)"],
    },
    {
      titre: "L'énergie et ses conversions",
      programme: "L'énergie, ses transferts et ses conversions : l'énergie cinétique et sa conversion en énergie de position, les formes de l'énergie, la conservation de l'énergie, l'énergie chimique ; le transfert d'énergie par rayonnement et l'effet de serre",
      etapes: ["pousser10", "chaud14", "vite2", "chaud15"],
      histoire: "En 1740, dans ses Institutions de physique, Émilie du Châtelet s'appuie sur les billes que 's Gravesande laisse tomber dans l'argile : deux fois plus vite, elles creusent quatre fois plus profond. L'énergie d'un corps en mouvement grandit comme le carré de sa vitesse.",
      refs: ["Mario Kart (deux fois plus vite, quatre fois plus d'énergie à dissiper au freinage)"],
    },
    {
      titre: "Puissance et énergie électriques",
      programme: "L'énergie, ses transferts et ses conversions : la loi d'Ohm, la puissance P = U × I, l'énergie E = P × t, la consommation d'un appareil, l'effet Joule et la sécurité électrique",
      etapes: ["circuit6", "circuit7", "circuit8"],
      histoire: "En 1841, James Prescott Joule, fils de brasseur près de Manchester, plonge des fils parcourus par un courant dans de l'eau et mesure sa température : la chaleur dégagée grandit comme le carré de l'intensité.",
      refs: ["Retour vers le futur (1,21 gigawatt pour faire voyager la DeLorean)"],
    },
    {
      titre: "Les sons qu'on n'entend pas",
      programme: "Des signaux pour observer et communiquer : un son est une vibration ; sa fréquence, les sons audibles, les infrasons et les ultrasons ; la lumière traverse le vide, le son non",
      etapes: ["tambour1", "tambour7"],
      histoire: "En 1793, Lazzaro Spallanzani lâche des chauves-souris aveuglées dans une pièce tendue de fils : elles les évitent tous. Les oreilles bouchées, elles se cognent. Il faudra attendre 1938 pour qu'on entende, avec un micro, leurs cris d'ultrasons.",
      refs: ["Alien (« Dans l'espace, personne ne vous entend crier » : le son ne traverse pas le vide)"],
    },
  ],
  routes: [
    { entre: ["ciel6", "geants7"], phrase: "La Terre attire la Lune avec une force d'environ 2 × 10²⁰ N : 6,67 × 10⁻¹¹ × 5,97 × 10²⁴ × 7,34 × 10²² ÷ (3,84 × 10⁸)². L'écriture scientifique tient l'Univers sur une ligne." },
    { entre: ["chou3", "geants5"], phrase: "Le pH compte en puissances de dix : à pH 3, une solution a dix fois plus d'ions H⁺ qu'à pH 4, et mille fois plus qu'à pH 6." },
    { entre: ["pousser10", "recette7"], phrase: "Une voiture de 1 000 kg : à 50 km/h, environ 96 000 J ; à 100 km/h, quatre fois plus, environ 386 000 J. Deux fois plus vite, quatre fois plus long à freiner." },
    { entre: ["circuit8", "chaud5"], phrase: "Une bouilloire de 2 000 W allumée trois minutes : 2 000 × 180 = 360 000 J, soit 0,1 kWh, presque tout en chaleur dans l'eau." },
  ],
};
