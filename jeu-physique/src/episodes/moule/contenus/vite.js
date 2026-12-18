/*
  ÎLE « VITE OU JAMAIS » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ==========================================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    vite1 « La course des comprimés » : comparer deux vitesses de réaction ;
    vite2 « Chaud ou froid dans la main » : une réaction qui chauffe, une qui refroidit (collège,
      écrite le 14 décembre 2026 parce qu'elle manquait au parcours de physique-chimie de la
      seconde, chapitre « Les transformations chimiques »).

  Le fil de l'île : une course entre deux verres où un seul réglage change. Ici, c'est la
  température de l'eau. Le froid est en bleu, le chaud en rouge, d'un dessin à l'autre.

  Sûreté : l'expérience se regarde dans le jeu. Un comprimé qui pétille est le plus souvent
  un médicament : on ne le propose pas « à refaire ». À la maison, c'est un morceau de sucre,
  avec un adulte, et de l'eau chaude du robinet.

  Les durées du chronomètre (30 secondes et 100 secondes) donnent un ordre de grandeur, pour
  comparer : elles ne viennent pas d'une mesure.

  Puis, le 18 décembre 2026, une étape de première (tranche P4b, PROCHAINE-TRANCHE.md de 14 h 15) :
    vite7 « Le carburant » : l'énergie d'une combustion, E = m × Pc, avec les barres d'énergie du monde de
      la mole (src/ateliers/mondes/transformations.js, mode « carburant »). Les pouvoirs calorifiques sont
      ceux des tables, arrondis : essence 45 MJ/kg, bois sec 15, hydrogène 120 ; par litre, 34, 8 et 5
      (l'hydrogène comprimé à 700 bar). Aucune flamme dans « à refaire ».

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// ---------------------------------------------------------------------------------------
// De quoi dessiner : deux verres côte à côte, le froid à gauche, le chaud à droite
// ---------------------------------------------------------------------------------------
const FROID = 85;    // le milieu du verre d'eau froide
const CHAUD = 215;   // le milieu du verre d'eau chaude

// Un verre plein d'eau, autour de l'abscisse « x ».
function verre(x) {
  return `<polygon class="eau" points="${x - 37.8},62 ${x - 30},140 ${x + 30},140 ${x + 37.8},62"/>`
    + `<path class="t" d="M${x - 40} 40L${x - 30} 140H${x + 30}L${x + 40} 40"/>`;
}

// Un comprimé, vu de côté. « taille » : 1 quand il est entier.
function comprime(x, y, taille = 1) {
  return `<ellipse class="c" cx="${x}" cy="${y}" rx="${11 * taille}" ry="${4.5 * taille}"/>`;
}

// Des bulles dans le verre : une liste de [écart par rapport au milieu du verre, hauteur].
function bulles(x, liste) {
  return liste.map(([ecart, y]) => `<circle class="c" cx="${x + ecart}" cy="${y}" r="3"/>`).join("");
}

// Les noms écrits sous les deux verres.
const NOMS = `<text class="gras bleu" x="${FROID}" y="160" text-anchor="middle">eau très froide</text>`
  + `<text class="gras rouge" x="${CHAUD}" y="160" text-anchor="middle">eau chaude</text>`;

const PEU_DE_BULLES = [[-8, 112], [6, 92], [-2, 72]];
const BEAUCOUP_DE_BULLES = [[-20, 118], [-6, 112], [10, 120], [22, 106], [-14, 98], [2, 94], [16, 88], [-22, 82], [-4, 78], [12, 72], [24, 68], [-12, 66]];

// Vu de très près : un rond d'eau, un morceau de comprimé, et des grains d'eau qui bougent.
// « elan » : la longueur du trait que chaque grain laisse derrière lui (plus il est long,
// plus le grain va vite).
function loupe(x, elan) {
  const grains = [[-28, -18, 1, 1], [-8, -30, -1, 1], [14, -22, 1, -1], [30, -4, -1, -1], [-18, 6, 1, 0], [8, 8, 0, -1]];
  return `<circle class="eau" cx="${x}" cy="72" r="52"/>`
    + `<rect class="c" x="${x - 30}" y="96" width="60" height="14"/>`
    + grains.map(([ecart, haut, dx, dy]) => {
      const gx = x + ecart;
      const gy = 72 + haut;
      return `<line class="t fin" x1="${gx - dx * elan}" y1="${gy - dy * elan}" x2="${gx}" y2="${gy}"/><circle class="e" cx="${gx}" cy="${gy}" r="3.5"/>`;
    }).join("");
}


// ---- Étape 2 (collège) : le gobelet qui chauffe, celui qui refroidit -------------------------
// Un gobelet, autour de l'abscisse « x », rempli de « contenu » (une classe) jusqu'à y = 96.
function gobelet(x, contenu) {
  return `<polygon class="${contenu}" points="${x - 30.3},96 ${x - 26},150 ${x + 26},150 ${x + 30.3},96"/>`
    + `<path class="t" d="M${x - 34} 60L${x - 26} 150H${x + 26}L${x + 34} 60"/>`;
}
// Des ondulations rouges au-dessus d'un gobelet qui chauffe ; un flocon bleu au-dessus de celui
// qui refroidit (trois traits croisés).
const chaleur = (x) => `<path class="t t-rouge epais" d="M${x - 14} 50c-6-8 6-14 0-22M${x + 2} 50c-6-8 6-14 0-22M${x + 18} 50c-6-8 6-14 0-22"/>`;
const flocon = (x) => `<path class="t t-bleu epais" d="M${x} 22V50M${x - 12} 29L${x + 12} 43M${x - 12} 43L${x + 12} 29"/>`;
const GOBELETS = {
  type: "dessin",
  vue: [300, 190],
  alt: "Deux gobelets. À gauche, du plâtre gâché avec de l'eau, et des ondulations rouges : il chauffe. À droite, du vinaigre qui mousse sur du bicarbonate, et un flocon bleu : il refroidit.",
  svg: gobelet(85, "gris") + chaleur(85) + gobelet(215, "q") + bulles(215, [[-14, 104], [4, 110], [16, 102], [-4, 122]]) + flocon(215)
    + '<text class="petit" x="85" y="172" text-anchor="middle">plâtre et eau</text><text class="petit" x="215" y="172" text-anchor="middle">vinaigre et bicarbonate</text>',
};
// Un thermomètre debout, autour de « x » : le tube, le réservoir, et la colonne rouge de hauteur
// « niveau ». Une flèche à côté dit si elle monte ou si elle descend.
function thermometre(x, niveau, monte) {
  const fleche = monte
    ? `<path class="t t-rouge epais" d="M${x + 26} 130V66"/><polygon class="rouge" points="${x + 26},54 ${x + 20},66 ${x + 32},66"/>`
    : `<path class="t t-bleu epais" d="M${x + 26} 60V124"/><polygon class="bleu" points="${x + 26},136 ${x + 20},124 ${x + 32},124"/>`;
  return `<rect class="c" x="${x - 6}" y="24" width="12" height="126" rx="6"/><rect class="rouge" x="${x - 3}" y="${150 - niveau}" width="6" height="${niveau}"/><circle class="rouge" cx="${x}" cy="156" r="10"/>`
    + `<path class="t fin" d="M${x - 6} 50H${x - 1}M${x - 6} 75H${x - 1}M${x - 6} 100H${x - 1}M${x - 6} 125H${x - 1}"/>` + fleche;
}
const THERMOMETRES = {
  type: "dessin",
  vue: [300, 200],
  alt: "Deux thermomètres. Dans le plâtre, la colonne rouge est haute, et une flèche rouge monte. Dans le vinaigre, la colonne est basse, et une flèche bleue descend.",
  svg: thermometre(70, 92, true) + thermometre(200, 40, false)
    + '<text x="80" y="188" text-anchor="middle">il monte</text><text x="210" y="188" text-anchor="middle">il descend</text>',
};

// L'atelier des carburants (vite7, P4b) : le monde de la mole, mode « carburant » ; la masse, de 0 à 10 kg.
function four(mole, alt, reglages, objectif) {
  const figure = { type: "atelier", monde: "mole", vue: [320, 280], mole, corps: [{ id: "m", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "la quantité" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const CARBURANT = { cle: "carburant", nom: "Le carburant" };
const PAR = { cle: "par", nom: "Comparer" };
// L'ouverture de vite7 : trois carburants d'un kilogramme et la marmite, sans rien dire de leur énergie
// (les barres répondraient au pari).
const TROIS_CARBURANTS = {
  type: "dessin",
  vue: [300, 170],
  alt: "Trois sacs d'un kilogramme : de l'essence, du bois sec, de l'hydrogène. À côté, une marmite d'eau et son thermomètre.",
  svg: [[40, "essence"], [105, "bois sec"], [170, "hydrogène"]].map(([x, nom]) => `<rect class="c" x="${x - 28}" y="70" width="56" height="60" rx="8"/><text class="gras" x="${x}" y="104" text-anchor="middle">1 kg</text><text class="petit" x="${x}" y="148" text-anchor="middle">${nom}</text>`).join("")
    + '<path class="eau" d="M220 96H288L284 138H224Z"/><path class="t epais" d="M218 80L224 140H284L290 80"/><path class="t epais" d="M262 50V124"/><circle class="rouge" cx="262" cy="128" r="6"/>',
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  vite1: {
    accroche: [
      "Deux verres, avec autant d'eau dans chacun. Dans l'un, l'eau est très froide. Dans l'autre, elle est bien chaude : c'est un adulte qui l'a versée.",
      "Au même instant, on lâche dans chaque verre le même comprimé, de ceux qui pétillent dans l'eau.",
      "Dans quel verre le comprimé aura-t-il disparu le premier ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Deux verres d'eau côte à côte : à gauche l'eau très froide, à droite l'eau chaude. Au-dessus de chaque verre, un comprimé prêt à tomber.",
      svg: verre(FROID) + verre(CHAUD) + comprime(FROID, 20) + comprime(CHAUD, 20) + NOMS,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Dans les deux en même temps : c'est le même comprimé" },
        { id: "b", texte: "Dans l'eau très froide" },
        { id: "c", texte: "Dans l'eau chaude" },
      ],
      bonne: "c",
      relectures: {
        a: "C'est bien le même comprimé, et la même quantité d'eau. Mais l'eau n'est pas à la même température, et cela suffit à tout changer : dans l'eau chaude, le comprimé a fini bien avant l'autre.",
        b: "C'est l'inverse. Dans l'eau froide, le comprimé pétille doucement et dure longtemps. C'est dans l'eau chaude qu'il disparaît le premier.",
        c: "Gagné. Dans l'eau chaude, le comprimé pétille très fort et disparaît bien avant l'autre.",
      },
    },
    gestes: [
      {
        bouton: "Lâcher les deux comprimés",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "Les deux comprimés sont au fond des verres. Dans l'eau très froide, trois bulles montent. Dans l'eau chaude, le verre est plein de bulles et le comprimé a déjà rapetissé.",
          svg: verre(FROID) + verre(CHAUD) + comprime(FROID, 132) + comprime(CHAUD, 132, 0.6)
            + bulles(FROID, PEU_DE_BULLES) + bulles(CHAUD, BEAUCOUP_DE_BULLES) + NOMS,
        },
        texte: "Dans l'eau chaude, le comprimé pétille très fort : les bulles montent en foule, et il rapetisse à vue d'œil. Dans l'eau froide, il pétille aussi, mais doucement : quelques bulles seulement.",
      },
      {
        bouton: "Regarder le chronomètre",
        figure: {
          type: "barres",
          barres: [{ nom: "Eau froide", valeur: 100, classe: "bleu" }, { nom: "Eau chaude", valeur: 30, classe: "rouge" }],
          unite: "s",
          alt: "Deux barres : le temps que le comprimé a mis à disparaître. Dans l'eau froide, 100 secondes. Dans l'eau chaude, 30 secondes.",
        },
        texte: "Dans cette course, le comprimé de l'eau chaude a disparu en 30 secondes. Celui de l'eau froide a mis 100 secondes : plus de trois fois plus longtemps. Un seul réglage sépare les deux verres : la température de l'eau.",
      },
      {
        bouton: "Regarder de très près",
        figure: {
          type: "dessin",
          vue: [300, 160],
          alt: "L'eau vue de très près, au-dessus d'un morceau de comprimé. À gauche, dans l'eau froide, les grains d'eau laissent de petits traits. À droite, dans l'eau chaude, de longs traits : ils vont plus vite.",
          svg: loupe(FROID, 5) + loupe(CHAUD, 15)
            + `<text class="gras bleu" x="${FROID}" y="148" text-anchor="middle">eau froide</text>`
            + `<text class="gras rouge" x="${CHAUD}" y="148" text-anchor="middle">eau chaude</text>`,
        },
        texte: "L'eau est faite de grains bien trop petits pour être vus, qui bougent sans arrêt. Dans l'eau chaude, ils s'agitent davantage : ils cognent le comprimé plus souvent et plus fort. Le comprimé se défait plus vite.",
      },
    ],
    aRefaire: "Avec un adulte : un verre d'eau froide et un verre d'eau chaude du robinet, autant d'eau dans chacun. Lâche un morceau de sucre dans chaque verre au même moment, sans remuer. Lequel disparaît le premier ? Le sucre ne pétille pas : il se dissout sans réaction, mais la chaleur l'aide de la même façon.",
    defis: [
      {
        type: "ranger",
        consigne: "Trois verres d'eau, et le même comprimé lâché dans chacun. Range les verres : de celui où le comprimé disparaît le plus vite à celui où il disparaît le plus lentement.",
        elements: [
          { id: "a", texte: "L'eau à 20 °C" },
          { id: "b", texte: "L'eau à 50 °C" },
          { id: "c", texte: "L'eau à 5 °C" },
        ],
        ordre: ["b", "a", "c"],
        reussi: "Oui : plus l'eau est chaude, plus le comprimé disparaît vite. 50 °C d'abord, puis 20 °C, puis 5 °C.",
        rate: "Dans quelle eau les grains s'agitent-ils le plus ? C'est là que le comprimé disparaît le plus vite.",
      },
      {
        type: "cocher",
        consigne: "On veut savoir si la température de l'eau change la vitesse du comprimé. Pour que la course soit juste, coche tout ce qui doit être pareil dans les deux verres.",
        elements: [
          { id: "a", texte: "La quantité d'eau" },
          { id: "b", texte: "La température de l'eau" },
          { id: "c", texte: "Le comprimé" },
          { id: "d", texte: "Le moment où on lâche le comprimé" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Tout est pareil, sauf la température : si un comprimé va plus vite, on sait alors que c'est elle qui a joué.",
        rate: "Si deux choses changent en même temps, on ne sait plus laquelle a fait gagner. Et que cherche-t-on à comparer, ici ?",
      },
      {
        type: "choix",
        consigne: "Le même comprimé a été lâché dans trois verres d'eau, à trois températures. Voici le temps qu'il a mis à disparaître. Quel verre contenait l'eau la plus chaude ?",
        figure: {
          type: "tableau",
          entetes: ["Verre", "Temps"],
          lignes: [["A", "45 secondes"], ["B", "90 secondes"], ["C", "20 secondes"]],
          alt: "Un tableau. Verre A : 45 secondes. Verre B : 90 secondes. Verre C : 20 secondes.",
        },
        reponses: [{ id: "a", texte: "Le verre A" }, { id: "b", texte: "Le verre B" }, { id: "c", texte: "Le verre C" }],
        bonne: "c",
        relectures: {
          a: "45 secondes, c'est entre les deux autres. L'eau la plus chaude est celle où le comprimé est allé le plus vite : il y a mis le moins de temps.",
          b: "C'est le piège : 90 est le plus grand nombre, mais c'est le temps le plus long. Dans le verre B, le comprimé est allé le plus lentement : c'était l'eau la plus froide.",
          c: "Oui. Aller vite, c'est mettre peu de temps : 20 secondes, c'est le temps le plus court. L'eau la plus chaude était dans le verre C.",
        },
      },
    ],
    mots: [
      { mot: "Une réaction", texte: "Dans l'eau, le comprimé ne fait pas que fondre : il se transforme et fabrique un gaz, celui des bulles. Une transformation comme celle-là s'appelle une réaction." },
      { mot: "La vitesse de réaction", texte: "Une réaction peut aller vite ou lentement. Plus elle va vite, moins elle dure. Pour comparer deux vitesses, on change un seul réglage et on chronomètre." },
      { mot: "L'effet de la température", texte: "Chauffer agite les grains de matière : les chocs sont plus nombreux et plus forts. Voilà pourquoi le même comprimé se dissout bien plus vite dans l'eau chaude." },
    ],
  },

  // ---- Étape 2 (collège, seconde) : une réaction qui chauffe, une qui refroidit ----------------
  vite2: {
    accroche: [
      "Tu tiens deux gobelets. Dans le premier, du plâtre gâché avec un peu d'eau ; dans le second, du vinaigre versé sur du bicarbonate.",
      "Au bout de quelques minutes, le premier chauffe ta main ; le second, qui mousse, la refroidit. Personne n'a rien chauffé, ni sorti de glaçons.",
      "D'où vient la chaleur du premier gobelet ?",
    ],
    figure: GOBELETS,
    pari: {
      reponses: [
        { id: "a", texte: "De la réaction elle-même : elle libère de la chaleur" },
        { id: "b", texte: "De ta main, que le plâtre garde au chaud" },
        { id: "c", texte: "De l'eau, qui était tiède" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En prenant, le plâtre réagit avec l'eau, et cette réaction libère de la chaleur : elle chauffe le gobelet, puis ta main. Dans le second gobelet, c'est l'inverse : la réaction prend de la chaleur au gobelet et à ta main.",
        b: "Ta main tient les deux gobelets de la même façon, et le second refroidit : ce n'est pas elle qui chauffe le premier. La chaleur vient de la réaction : en prenant, le plâtre réagit avec l'eau et en libère.",
        c: "L'eau était à la température de la pièce, comme le vinaigre du second gobelet, qui refroidit. La chaleur vient de la réaction : en prenant, le plâtre réagit avec l'eau et en libère.",
      },
    },
    gestes: [
      {
        bouton: "Mettre un thermomètre dans chaque gobelet",
        figure: THERMOMETRES,
        texte: "Dans le plâtre, le thermomètre monte ; dans le vinaigre, il descend. Une transformation qui libère de la chaleur est exothermique : la chaleur est un de ses produits. Une qui en prend est endothermique : la chaleur est un de ses ingrédients.",
      },
      {
        bouton: "Ranger d'autres transformations",
        figure: { type: "tableau", entetes: ["la transformation", "elle"], lignes: [["une bougie qui brûle", "chauffe"], ["le plâtre qui prend", "chauffe"], ["une chaufferette", "chauffe"], ["vinaigre + bicarbonate", "refroidit"], ["du sel dans l'eau", "refroidit, à peine"]], alt: "Un tableau. Une bougie qui brûle, le plâtre qui prend, une chaufferette : elles chauffent. Le vinaigre sur le bicarbonate refroidit ; le sel qui se dissout dans l'eau aussi, à peine." },
        texte: "La bougie, le plâtre, la chaufferette qui rouille dans la poche libèrent de la chaleur. Le vinaigre sur le bicarbonate refroidit son verre ; le sel qui se dissout dans l'eau aussi, mais à peine : il faut un thermomètre pour le voir.",
      },
      {
        bouton: "Ouvrir une chaufferette",
        figure: null,
        texte: "Une chaufferette du commerce contient de la poudre de fer : à l'air, elle rouille très vite, et cette réaction chauffe pendant des heures. Le froid des poches de froid instantané vient, lui, d'une transformation qui prend de la chaleur.",
      },
    ],
    aRefaire: "Au-dessus de l'évier, avec un adulte, verse un fond de vinaigre dans un verre et tiens-le dans ta main. Ajoute deux cuillères de bicarbonate : ça mousse. Le verre refroidit-il ? Avec un thermomètre de cuisine, note la température avant, puis après.",
    defis: [
      {
        type: "nombre",
        consigne: "Par exemple, le plâtre passe de 19 °C à 31 °C, et le vinaigre de 19 °C à 14 °C. À la fin, combien de degrés d'écart y a-t-il entre les deux gobelets ?",
        attendu: 17,
        unite: "°C",
        reussi: "Oui : 31 − 14 = 17 °C. L'un a gagné 12 °C, l'autre en a perdu 5 : partis de la même température, ils s'écartent de 12 + 5 = 17 °C.",
        rate: "Compare les deux températures de la fin : 31 °C d'un côté, 14 °C de l'autre.",
        indices: {
          "12": "12 °C, c'est ce qu'a gagné le plâtre. Le vinaigre, lui, a perdu 5 °C : l'écart, c'est 31 − 14.",
          "5": "5 °C, c'est ce qu'a perdu le vinaigre. Le plâtre, lui, a gagné 12 °C : l'écart, c'est 31 − 14.",
          "7": "Tu as fait 12 − 5. Mais l'un monte et l'autre descend : les écarts s'ajoutent. Compare 31 °C et 14 °C.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les transformations qui libèrent de la chaleur.",
        elements: [
          { id: "a", texte: "Une bougie qui brûle" },
          { id: "b", texte: "Du vinaigre sur du bicarbonate" },
          { id: "c", texte: "Le plâtre qui prend" },
          { id: "d", texte: "Une chaufferette qui rouille" },
          { id: "e", texte: "Une poche de froid instantané" },
          { id: "f", texte: "Du sel qui se dissout dans l'eau" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui : la bougie, le plâtre et la chaufferette sont exothermiques. Le vinaigre sur le bicarbonate, la poche de froid et le sel dans l'eau prennent de la chaleur à ce qui les entoure.",
        rate: "Cherche celles qui chauffent la main : la chaleur est un de leurs produits.",
      },
      {
        type: "choix",
        consigne: "Le piège. Le gobelet du vinaigre refroidit ta main. La réaction fabrique-t-elle du froid ?",
        reponses: [
          { id: "a", texte: "Oui : elle produit du froid, qui se répand" },
          { id: "b", texte: "Non : le vinaigre sortait du frigo" },
          { id: "c", texte: "Non : elle prend de la chaleur au gobelet et à ta main" },
        ],
        bonne: "c",
        relectures: {
          a: "Le froid n'est pas une chose qu'on fabrique : un objet froid est un objet qui a perdu de la chaleur. La réaction prend de la chaleur au gobelet, qui en prend à ta main : c'est elle qui se refroidit.",
          b: "Il était à la température de la pièce, comme l'eau du plâtre. La réaction prend de la chaleur au gobelet, qui en prend à ta main : le froid, c'est de la chaleur qui s'en va.",
          c: "Oui. Le froid n'est pas une chose : la réaction prend de la chaleur au gobelet, qui en prend à ta main. La chaleur est un de ses ingrédients : elle est endothermique.",
        },
      },
    ],
    mots: [
      { mot: "Exothermique", texte: "Une transformation qui libère de la chaleur : la bougie, le plâtre qui prend, la chaufferette. La chaleur est un de ses produits." },
      { mot: "Endothermique", texte: "Une transformation qui prend de la chaleur à ce qui l'entoure : le vinaigre sur le bicarbonate. La chaleur est un de ses ingrédients." },
      { mot: "Le froid", texte: "Ce n'est pas une chose qu'on fabrique : un objet froid est un objet qui a perdu de la chaleur." },
    ],
  },

  // ---- Étape 7 (première, P4b, 18 décembre 2026) : l'énergie de combustion ------------------------
  vite7: {
    accroche: [
      "Un kilogramme d'essence, un kilogramme de bois sec, un kilogramme d'hydrogène : on les brûle l'un après l'autre sous la même marmite d'eau.",
      "Toute la chaleur de la flamme passe dans l'eau, que le thermomètre surveille.",
      "Lequel fait le plus monter la température ?",
    ],
    figure: TROIS_CARBURANTS,
    pari: {
      reponses: [
        { id: "a", texte: "L'essence" },
        { id: "b", texte: "Le bois : il fait les plus grandes flambées" },
        { id: "c", texte: "L'hydrogène" },
      ],
      bonne: "c",
      relectures: {
        a: "L'essence chauffe bien : 45 MJ par kilogramme. Mais l'hydrogène en donne 120, près de trois fois plus. Le bois sec, 15 seulement.",
        b: "Une flambée de bois paraît énorme, mais il y faut beaucoup de bois : 15 MJ par kilogramme. L'essence en donne 45, l'hydrogène 120 : c'est lui qui chauffe le plus, à masse égale.",
        c: "Gagné. 120 MJ par kilogramme pour l'hydrogène, contre 45 pour l'essence et 15 pour le bois sec. À masse égale, aucun carburant n'en donne plus.",
      },
    },
    gestes: [
      {
        bouton: "Comparer les carburants",
        figure: four({ mode: "carburant" }, "Trois barres : l'énergie d'un kilogramme d'essence, de bois et d'hydrogène ; un réglage du carburant.", [CARBURANT]),
        texte: "Les barres disent l'énergie d'un kilogramme, le pouvoir calorifique : 120 MJ pour l'hydrogène, 45 pour l'essence, 15 pour le bois sec. Choisis un carburant : sa barre s'allume. Ces valeurs se mesurent en brûlant le carburant dans un calorimètre.",
      },
      {
        bouton: "Brûler une masse",
        figure: four({ mode: "carburant" }, "Les trois barres, et l'énergie d'une masse d'essence qu'on règle de 0 à 10 kg."),
        texte: "Glisse la masse d'essence. 2 kg : 90 MJ ; 4 kg : 180 MJ. L'énergie est proportionnelle à la masse : E = m × Pc. Une combustion est exothermique : elle libère cette énergie, surtout en chaleur.",
      },
      {
        bouton: "Comparer par litre",
        figure: four({ mode: "carburant" }, "Les barres d'énergie, un réglage du carburant, et un autre : par kilogramme ou par litre.", [CARBURANT, PAR]),
        texte: "Passe en litres. L'essence donne 34 MJ par litre ; l'hydrogène, même comprimé à 700 fois la pression de l'air, 5 seulement. Léger, mais encombrant : c'est tout le casse-tête des voitures à hydrogène.",
      },
    ],
    aRefaire: "Regarde l'étiquette d'un paquet de biscuits et celle d'une bouteille d'huile : l'énergie pour 100 g, en kilojoules. Laquelle est la plus énergétique ? L'huile, comme l'essence, est faite de longues chaînes de carbone et d'hydrogène.",
    defis: [
      {
        type: "atelier",
        consigne: "Il faut 360 MJ. Choisis le carburant qui les donne avec la plus petite masse, et règle cette masse.",
        figure: four({ mode: "carburant" }, "Les barres d'énergie et le réglage du carburant ; l'atelier s'ouvre sur l'essence, la masse à zéro.", [CARBURANT], { corps: "m", mode: "arreter", mesure: [{ cle: "energie", min: 360, max: 360 }, { cle: "quantite", min: 0, max: 3 }] }),
        reussi: "Oui : 3 kg d'hydrogène. Il faudrait 8 kg d'essence, et 24 kg de bois sec.",
        rate: "Le carburant qui donne le plus par kilogramme demande le moins de masse.",
      },
      {
        type: "nombre",
        consigne: "Quelle énergie libère la combustion de 20 kg de bois sec, à 15 MJ par kilogramme ?",
        attendu: 300,
        unite: "MJ",
        reussi: "Oui : E = m × Pc = 20 × 15 = 300 MJ.",
        rate: "Multiplie la masse par l'énergie d'un kilogramme.",
        indices: {
          "35": "Tu as additionné. E = m × Pc : multiplie.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. « L'hydrogène est le meilleur carburant : c'est lui qui donne le plus d'énergie. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste, dans tous les cas" },
          { id: "b", texte: "Par kilogramme, oui ; par litre, bien moins que l'essence" },
          { id: "c", texte: "Faux : le bois en donne plus" },
        ],
        bonne: "b",
        relectures: {
          a: "Par kilogramme, oui : 120 MJ. Mais un kilogramme d'hydrogène prend une place énorme : même comprimé, un litre n'en donne que 5 MJ, contre 34 pour l'essence.",
          b: "Oui. Le classement dépend de ce qu'on compare : à masse égale, l'hydrogène gagne ; à volume égal, l'essence. Pour une voiture, il faut penser aux deux.",
          c: "Le bois sec donne 15 MJ par kilogramme, et 8 par litre : moins que les deux autres. Le vrai débat oppose l'hydrogène, léger, et l'essence, compacte.",
        },
      },
    ],
    mots: [
      { mot: "Le pouvoir calorifique", texte: "L'énergie libérée par la combustion d'un kilogramme de carburant, en MJ/kg." },
      { mot: "E = m × Pc", texte: "L'énergie d'une combustion est proportionnelle à la masse brûlée." },
      { mot: "Exothermique", texte: "Qui libère de l'énergie, surtout en chaleur : toute combustion l'est." },
    ],
  },
};
