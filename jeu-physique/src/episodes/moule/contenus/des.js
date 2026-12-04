/*
  ÎLE « LES DÉS » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ===================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    des1 « Possible, probable, certain » : dire si une chose peut arriver ;
    des2 « Le dé honnête »               : donner la chance de chaque face ;
    des3 « Mille lancers »               : voir le hasard se calmer ;
    des4 « Le sept gagne »               : compter les cas avec deux dés.

  Le fil de l'île : on parie d'abord, on regarde ensuite. Un sac de billes, un dé, puis
  deux dés : le hasard a des règles, et elles se trouvent en comptant les cas.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

// Une face de dé : un carré de côté « cote », posé en (x, y), avec ses points.
function faceDeDe(x, y, cote, valeur, classe = "c") {
  const quart = cote / 4;
  const places = {
    1: [[2, 2]],
    2: [[1, 1], [3, 3]],
    3: [[1, 1], [2, 2], [3, 3]],
    4: [[1, 1], [3, 1], [1, 3], [3, 3]],
    5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
    6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
  }[valeur];
  const points = places.map(([i, j]) => `<circle class="e" cx="${n(x + i * quart)}" cy="${n(y + j * quart)}" r="${n(cote / 10)}"/>`).join("");
  return `<rect class="${classe}" x="${x}" y="${y}" width="${cote}" height="${cote}" rx="${n(cote / 6)}"/>` + points;
}

// Une rangée de faces de dé, de gauche à droite.
function rangeeDeDes(valeurs, cote, ecart, x0, y0) {
  return valeurs.map((valeur, rang) => faceDeDe(x0 + rang * (cote + ecart), y0, cote, valeur)).join("");
}

// Une roue de loterie, partagée en parts égales : chaque part a sa classe, et parfois un texte.
// Une aiguille noire, en haut, montre la part gagnante.
function roue(parts, alt) {
  const cx = 120, cy = 100, r = 62;
  const pas = (2 * Math.PI) / parts.length;
  const point = (angle, rayon) => [n(cx + rayon * Math.cos(angle)), n(cy + rayon * Math.sin(angle))];
  let svg = "";
  parts.forEach((part, rang) => {
    const debut = -Math.PI / 2 - pas / 2 + rang * pas;
    const [x0, y0] = point(debut, r);
    const [x1, y1] = point(debut + pas, r);
    svg += `<path class="${part.classe}" d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z"/>`;
    if (part.texte) {
      const [tx, ty] = point(debut + pas / 2, r * 0.68);
      svg += `<text class="gras" x="${tx}" y="${n(ty + 4.5)}" text-anchor="middle">${part.texte}</text>`;
    }
  });
  svg += `<polygon class="e" points="${cx - 8},16 ${cx + 8},16 ${cx},40"/>`;
  return { type: "dessin", vue: [240, 172], alt, svg };
}

// Les barres d'un dé : combien de fois chaque face est sortie.
function barresDuDe(valeurs, alt, unite) {
  return { type: "barres", barres: valeurs.map((valeur, rang) => ({ nom: "le " + (rang + 1), valeur })), unite, alt };
}

// Le tableau des deux dés : le rouge en ligne, le bleu en colonne, le total dans chaque case.
// « couleur » dit la classe d'une case d'après son total.
function tableauDesTotaux(couleur = () => "c", alt = "Un tableau à double entrée : le dé rouge de 1 à 6 en ligne, le dé bleu de 1 à 6 en colonne, et dans chacune des 36 cases le total des deux dés.") {
  const zones = [{ x: 0, y: 6, largeur: 1, hauteur: 1, classe: "gris", texte: "+" }];
  for (let rouge = 1; rouge <= 6; rouge++) {
    zones.push({ x: rouge, y: 6, largeur: 1, hauteur: 1, classe: "bleu", texte: String(rouge) });
    zones.push({ x: 0, y: 6 - rouge, largeur: 1, hauteur: 1, classe: "rouge", texte: String(rouge) });
    for (let bleu = 1; bleu <= 6; bleu++) {
      zones.push({ x: bleu, y: 6 - rouge, largeur: 1, hauteur: 1, classe: couleur(rouge + bleu), texte: String(rouge + bleu) });
    }
  }
  return { type: "grille", colonnes: 7, lignes: 7, quadrillage: false, zones, alt };
}

// La colline des totaux : pour chaque total de 2 à 12, le nombre de cases qui le donnent.
function collineDesTotaux() {
  let svg = `<line class="t" x1="8" y1="130" x2="312" y2="130"/>`;
  for (let total = 2; total <= 12; total++) {
    const cases = 6 - Math.abs(total - 7);
    const x = 14 + (total - 2) * 27;
    const haut = 130 - cases * 16;
    svg += `<rect class="${total === 7 ? "p" : "q"}" x="${x}" y="${haut}" width="21" height="${cases * 16}"/>`;
    svg += `<text class="gras petit" x="${x + 10.5}" y="${haut - 5}" text-anchor="middle">${cases}</text>`;
    svg += `<text x="${x + 10.5}" y="146" text-anchor="middle">${total}</text>`;
  }
  svg += `<text class="petit doux" x="160" y="163" text-anchor="middle">le total des deux dés</text>`;
  return {
    type: "dessin",
    vue: [320, 172],
    alt: "Onze barres, pour les totaux de 2 à 12. Elles montent de 1 case pour le total 2 jusqu'à 6 cases pour le total 7, puis redescendent jusqu'à 1 case pour le total 12.",
    svg,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  des1: {
    accroche: [
      "Dans un sac, il y a 9 billes rouges et 1 seule bille bleue.",
      "Tu fermes les yeux et tu pioches une bille.",
      "Es-tu sûr de piocher une rouge ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Un sac fermé, marqué d'un point d'interrogation. À gauche, une bille rouge et « × 9 ». À droite, une bille bleue et « × 1 ».",
      svg: `
        <path class="q" d="M104 58L94 34Q150 48 206 34L196 58Z"/>
        <path class="q" d="M104 58Q70 108 88 150Q150 164 212 150Q230 108 196 58Z"/>
        <path class="t" d="M104 58Q150 68 196 58"/>
        <text class="gras" x="150" y="122" text-anchor="middle" font-size="32">?</text>
        <circle class="rouge" cx="28" cy="100" r="10"/>
        <text class="gras" x="44" y="105">× 9</text>
        <circle class="bleu" cx="250" cy="100" r="10"/>
        <text class="gras" x="266" y="105">× 1</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : il n'y a presque que des rouges" },
        { id: "b", texte: "Non : la bleue peut sortir, même si c'est rare" },
        { id: "c", texte: "Une chance sur deux : il y a deux couleurs" },
      ],
      bonne: "b",
      relectures: {
        a: "Presque que des rouges, c'est vrai : tu piocheras une rouge très souvent. Mais « très souvent » n'est pas « à tous les coups ». La bleue est dans le sac : elle peut sortir.",
        b: "Gagné. Tant que la bleue est dans le sac, elle peut sortir. La rouge est très attendue, mais elle n'est pas sûre.",
        c: "Deux couleurs, oui, mais pas autant de billes de chaque : neuf rouges contre une bleue. La rouge sort bien plus souvent que la bleue, sans être sûre pour autant.",
      },
    },
    gestes: [
      {
        bouton: "Vider le sac sur la table",
        figure: {
          type: "dessin",
          vue: [300, 84],
          alt: "Dix billes alignées : neuf rouges et une bleue, la septième.",
          svg:
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((rang) => `<circle class="${rang === 6 ? "bleu" : "rouge"}" cx="${24 + rang * 28}" cy="32" r="11"/>`).join("") +
            `<text x="150" y="70" text-anchor="middle">9 rouges, 1 bleue</text>`,
        },
        texte: "Dix billes en tout. Neuf sont rouges : en piochant, tu tomberas le plus souvent sur une rouge. Mais la bleue est bien là, au milieu des autres : elle peut sortir.",
      },
      {
        bouton: "Chercher une bille verte",
        figure: null,
        texte: "Pas une seule verte dans le sac : piocher une verte n'arrive jamais. Et piocher une bille, n'importe laquelle ? Ça arrive à tous les coups.",
      },
      {
        bouton: "Tout ranger sur une ligne",
        figure: {
          type: "dessin",
          vue: [320, 118],
          alt: "Une ligne qui va de « jamais » à « toujours ». La bille verte est tout à gauche, la bleue près de la gauche, la rouge près de la droite, et « une bille » tout à droite.",
          svg: `
            <text class="gras" x="14" y="24">jamais</text>
            <text class="doux" x="160" y="24" text-anchor="middle">parfois</text>
            <text class="gras" x="306" y="24" text-anchor="end">toujours</text>
            <line class="t epais" x1="30" y1="50" x2="290" y2="50"/>
            <circle class="vert" cx="30" cy="50" r="8"/>
            <circle class="bleu" cx="56" cy="50" r="8"/>
            <circle class="rouge" cx="264" cy="50" r="8"/>
            <circle class="e" cx="290" cy="50" r="8"/>
            <text class="petit" x="14" y="76">verte</text>
            <line class="t fin" x1="56" y1="60" x2="56" y2="84"/>
            <text class="petit" x="56" y="98" text-anchor="middle">bleue</text>
            <line class="t fin" x1="264" y1="60" x2="264" y2="84"/>
            <text class="petit" x="264" y="98" text-anchor="middle">rouge</text>
            <text class="petit" x="306" y="76" text-anchor="end">une bille</text>`,
        },
        texte: "À gauche, ce qui n'arrive jamais. À droite, ce qui arrive toujours. Entre les deux, ce qui peut arriver : la bleue rarement, la rouge souvent. Mais souvent, ce n'est pas toujours.",
      },
    ],
    aRefaire: "Mets dans un sac opaque neuf boutons d'une couleur et un seul d'une autre. Pioche sans regarder, note la couleur, remets le bouton, et recommence trente fois. Le bouton rare est-il sorti ?",
    defis: [
      {
        type: "choix",
        consigne: "Tu lances un dé ordinaire : ses six faces portent les nombres de 1 à 6. Peux-tu obtenir un 7 ?",
        reponses: [
          { id: "a", texte: "Oui, à tous les coups" },
          { id: "b", texte: "Oui, de temps en temps" },
          { id: "c", texte: "Non, jamais" },
        ],
        bonne: "c",
        relectures: {
          a: "Regarde les faces : 1, 2, 3, 4, 5, 6. Le 7 n'est écrit nulle part.",
          b: "Même en lançant mille fois, le 7 ne sortira pas : aucune face ne le porte.",
          c: "Oui. Aucune face ne porte de 7 : avec un seul dé, cela n'arrive jamais.",
        },
      },
      {
        type: "ranger",
        consigne: "Cette roue a 8 parts égales : 5 jaunes, 2 vertes, 1 rouge, et aucune bleue. Range ces résultats, de celui qui a le moins de chances d'arriver à celui qui en a le plus.",
        figure: roue(
          ["jaune", "vert", "jaune", "jaune", "rouge", "jaune", "vert", "jaune"].map((classe) => ({ classe })),
          "Une roue de loterie à huit parts égales : cinq jaunes, deux vertes, une rouge. Une aiguille noire, en haut, montre la part gagnante.",
        ),
        elements: [
          { id: "a", texte: "La roue s'arrête sur du jaune" },
          { id: "b", texte: "La roue s'arrête sur du bleu" },
          { id: "c", texte: "La roue s'arrête sur du vert" },
          { id: "d", texte: "La roue s'arrête sur du rouge" },
          { id: "e", texte: "La roue s'arrête sur une de ses 8 parts" },
        ],
        ordre: ["b", "d", "c", "a", "e"],
        reussi: "Oui. Le bleu n'arrive jamais. Le rouge arrive rarement (1 part sur 8), le vert un peu plus (2 parts), le jaune souvent (5 parts). Et la roue s'arrête toujours sur une de ses parts.",
        rate: "Compte les parts de chaque couleur : plus une couleur a de parts, plus elle a de chances. Cherche aussi ce qui n'arrive jamais, et ce qui arrive à tous les coups.",
      },
      {
        type: "cocher",
        consigne: "Le piège : coche seulement ce qui arrive à tous les coups, sans aucune exception.",
        elements: [
          { id: "a", texte: "Lancer un dé et obtenir un nombre plus petit que 7" },
          { id: "b", texte: "Piocher une rouge dans un sac de 99 rouges et 1 bleue" },
          { id: "c", texte: "Piocher une rouge dans un sac où toutes les billes sont rouges" },
          { id: "d", texte: "Obtenir au moins un 6 en lançant un dé vingt fois" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Avec 99 rouges sur 100, ou vingt lancers pour un seul 6, on a de très grandes chances… mais une exception reste possible. « Presque sûr » n'est pas « sûr ».",
        rate: "Pour chaque phrase, cherche une exception, même très rare. S'il en existe une seule, ce n'est pas « à tous les coups ».",
      },
    ],
    mots: [
      { mot: "Impossible", texte: "Un événement, c'est ce qui peut se passer quand on pioche ou qu'on lance. Il est impossible s'il n'arrive jamais : piocher une verte dans un sac sans verte." },
      { mot: "Certain", texte: "Un événement certain arrive toujours, sans aucune exception : piocher une bille dans un sac de billes." },
      { mot: "Possible, plus ou moins probable", texte: "Entre les deux, l'événement est possible. Il est très probable s'il arrive souvent (la rouge), peu probable s'il arrive rarement (la bleue)." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des2: {
    accroche: [
      "Aux petits chevaux, il faut un 6 pour sortir son pion.",
      "Tu as déjà lancé le dé huit fois : toujours pas de 6.",
      "Le 6 est-il plus difficile à obtenir que les autres faces ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 72],
      alt: "Huit faces de dé alignées, les huit lancers : 3, 1, 5, 2, 2, 4, 1, 5. Aucun 6.",
      svg: rangeeDeDes([3, 1, 5, 2, 2, 4, 1, 5], 30, 8, 12, 10) + `<text class="petit doux" x="160" y="60" text-anchor="middle">tes huit lancers</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : le 6 sort moins souvent que les autres" },
        { id: "b", texte: "Ça dépend de la façon de lancer le dé" },
        { id: "c", texte: "Non : chaque face a la même chance" },
      ],
      bonne: "c",
      relectures: {
        a: "Beaucoup de joueurs le pensent, parce qu'ils attendent le 6 et pas les autres. Mais le dé ne fait aucune différence entre ses faces : le 6 a la même chance que le 1 ou le 4.",
        b: "Dès qu'un dé roule et rebondit, personne ne peut choisir la face qui s'arrêtera en haut. Quelle que soit la façon de lancer, les six faces gardent la même chance.",
        c: "Gagné. Les six faces ont la même chance. Huit lancers sans 6, cela n'a rien d'étrange : cela arrive presque une fois sur quatre.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le dé de près",
        figure: {
          type: "dessin",
          vue: [320, 64],
          alt: "Les six faces d'un dé, de 1 à 6 points, toutes de la même taille.",
          svg: rangeeDeDes([1, 2, 3, 4, 5, 6], 40, 10, 15, 12),
        },
        texte: "Un dé bien fait est un cube : six faces de même forme et de même taille, sans côté plus lourd. Seuls les points changent. Rien ne pousse le dé à s'arrêter sur une face plutôt que sur une autre.",
      },
      {
        bouton: "Compter les chances",
        figure: barresDuDe([1, 1, 1, 1, 1, 1], "Six barres de la même hauteur, une par face du dé. Au-dessus de chacune : 1 sur 6.", "sur 6"),
        texte: "Six faces, toutes avec la même chance : une chance sur six pour chacune, à chaque lancer. Le 6 n'est pas plus rare que le 2. On le remarque plus, parce que c'est lui qu'on attend.",
      },
    ],
    aRefaire: "Lance un dé soixante fois et note chaque résultat par un bâton, dans un tableau à six colonnes. Le 6 est-il vraiment en retard sur les autres faces ?",
    defis: [
      {
        type: "nombre",
        consigne: "Cette roue est partagée en 8 parts égales, numérotées de 1 à 8. Tu as une chance sur combien de tomber sur le 5 ?",
        figure: roue(
          [1, 2, 3, 4, 5, 6, 7, 8].map((numero) => ({ classe: numero % 2 === 1 ? "q" : "c", texte: String(numero) })),
          "Une roue de loterie à huit parts égales, numérotées de 1 à 8. Une aiguille noire, en haut, montre la part gagnante.",
        ),
        attendu: 8,
        reussi: "Oui : huit parts égales, donc une chance sur huit pour chacune, le 5 comme les autres.",
        rate: "Compte les parts de la roue. Elles ont toutes la même taille : chacune a la même chance.",
        indices: {
          "5": "5, c'est le numéro que tu vises. La question est : une part parmi combien de parts égales ?",
          "6": "Une chance sur six, c'est pour un dé à six faces. Ici, compte les parts de la roue.",
          "1": "Une seule part te fait gagner, oui. Mais c'est une part parmi combien ?",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les objets dont tous les résultats ont la même chance de sortir.",
        elements: [
          { id: "a", texte: "Une pièce bien plate : pile ou face" },
          { id: "b", texte: "Une roue avec une grande part rouge et une petite part bleue" },
          { id: "c", texte: "Une roue coupée en 4 parts égales" },
          { id: "d", texte: "Un dé avec une boule de pâte à modeler collée sur une face" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Une grande part sort plus souvent qu'une petite, et un dé alourdi d'un côté ne roule plus comme les autres : leurs résultats n'ont pas tous la même chance.",
        rate: "Demande-toi, pour chaque objet : est-ce que quelque chose avantage un résultat ? Une part plus grande, un côté plus lourd…",
      },
      {
        type: "choix",
        consigne: "Lola lance un dé six fois : 2, 5, 5, 1, 3, 5. Trois fois le 5, et pas un seul 6. Son dé est-il truqué ?",
        reponses: [
          { id: "a", texte: "Oui : un dé honnête donne chaque face une fois en six lancers" },
          { id: "b", texte: "On ne peut pas le dire : six lancers, c'est trop peu" },
          { id: "c", texte: "Oui : il préfère le 5, cela se voit" },
        ],
        bonne: "b",
        relectures: {
          a: "« Une chance sur six » ne veut pas dire « une fois tous les six lancers ». En six lancers, il est même très rare de voir les six faces une fois chacune.",
          b: "Oui. Sur quelques lancers, le hasard fait des paquets et des trous, même avec un dé honnête. Pour juger un dé, il faut beaucoup de lancers.",
          c: "Trois 5 en six lancers, cela surprend, mais cela arrive avec un dé tout à fait honnête. Il faudrait lancer bien plus de fois pour savoir si le 5 sort vraiment trop.",
        },
      },
    ],
    mots: [
      { mot: "Dé équilibré", texte: "Un dé bien fait, ni déformé ni alourdi d'un côté. Aucune de ses six faces n'est avantagée." },
      { mot: "Une chance sur six", texte: "Six faces, toutes avec la même chance de sortir : chacune a une chance sur six, à chaque lancer." },
      { mot: "Équiprobables", texte: "Se dit de résultats qui ont tous la même chance. Les six faces d'un dé équilibré sont équiprobables." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des3: {
    accroche: [
      "Tu lances un dé 12 fois, et tu comptes combien de fois chaque face est sortie.",
      "Le 3 est sorti quatre fois, le 4 pas une seule fois : les barres sont très inégales.",
      "Si on lance ce dé 1 200 fois, les barres seront-elles encore aussi inégales ?",
    ],
    figure: barresDuDe([3, 1, 4, 0, 2, 2], "Six barres, une par face du dé, après 12 lancers : 3, 1, 4, 0, 2 et 2. La barre du 3 est la plus haute, celle du 4 est vide."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : elles auront presque la même hauteur" },
        { id: "b", texte: "Non : exactement la même, 200 chacune" },
        { id: "c", texte: "Oui : avec le hasard, on ne peut rien prévoir" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Sur 1 200 lancers, chaque face sort environ 200 fois : les barres se ressemblent beaucoup, sans être tout à fait égales.",
        b: "Tu as la bonne idée : chaque face tourne autour de 200. Mais le hasard ne tombe presque jamais pile : il reste de petits écarts, quelques lancers de plus ici, quelques-uns de moins là.",
        c: "Sur un seul lancer, on ne peut rien prévoir, c'est vrai. Mais sur 1 200 lancers, le hasard se calme : chaque face sort environ une fois sur six.",
      },
    },
    gestes: [
      {
        bouton: "Lancer 120 fois",
        figure: barresDuDe([20, 18, 17, 26, 17, 22], "Six barres après 120 lancers : 20, 18, 17, 26, 17 et 22. Elles sont moins inégales qu'après 12 lancers."),
        texte: "Avec 120 lancers, on attend 20 pour chaque face. Les barres vont de 17 à 26 : elles se ressemblent déjà plus qu'avec 12 lancers, où une face n'était jamais sortie.",
      },
      {
        bouton: "Lancer 1 200 fois",
        figure: barresDuDe([190, 198, 204, 214, 183, 211], "Six barres après 1 200 lancers : 190, 198, 204, 214, 183 et 211. Elles ont presque la même hauteur."),
        texte: "Avec 1 200 lancers, chaque face sort environ 200 fois : un sixième des lancers. Les barres ont presque la même hauteur. Il reste de petits écarts, de 183 à 214 : le hasard se calme, il ne disparaît pas.",
      },
    ],
    aRefaire: "Lance un dé 12 fois et dessine tes six barres. Continue jusqu'à 120 lancers, en te faisant aider pour noter. Compare tes deux dessins.",
    defis: [
      {
        type: "nombre",
        consigne: "On lance 600 fois un dé équilibré. Autour de combien de fois le 4 devrait-il sortir ?",
        attendu: 100,
        unite: "fois",
        reussi: "Oui : un sixième de 600, c'est 100. Le 4 sortira environ 100 fois, peut-être 92, peut-être 108.",
        rate: "Chaque face prend environ un sixième des lancers. Partage 600 en six parts égales.",
        indices: {
          "600": "Le 4 ne sort pas à tous les coups : il partage les 600 lancers avec les cinq autres faces.",
          "150": "Tu as partagé en quatre. C'est le nombre de faces qui compte : il y en a six.",
        },
      },
      {
        type: "choix",
        consigne: "Une pièce équilibrée tombe sur pile une fois sur deux. Lequel de ces résultats serait vraiment étonnant ?",
        reponses: [
          { id: "a", texte: "7 fois pile sur 10 lancers" },
          { id: "b", texte: "498 fois pile sur 1 000 lancers" },
          { id: "c", texte: "700 fois pile sur 1 000 lancers" },
        ],
        bonne: "c",
        relectures: {
          a: "Sur 10 lancers, tout peut arriver : 7 fois pile n'a rien d'étonnant. Cherche plutôt un écart énorme sur beaucoup de lancers.",
          b: "498 sur 1 000, c'est presque la moitié : exactement ce qu'on attend d'une pièce équilibrée.",
          c: "Oui. Sur 1 000 lancers, la part de pile se rapproche de la moitié : environ 500. En trouver 700, ce serait le signe d'une pièce truquée.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège : coche toutes les phrases vraies, pour un dé équilibré.",
        elements: [
          { id: "a", texte: "En 6 lancers, on voit forcément chaque face une fois" },
          { id: "b", texte: "En 6 000 lancers, chaque face sort à peu près 1 000 fois" },
          { id: "c", texte: "En 6 000 lancers, chaque face sort exactement 1 000 fois" },
          { id: "d", texte: "En 12 lancers, une face peut ne jamais sortir" },
        ],
        bonnes: ["b", "d"],
        reussi: "Oui. Sur peu de lancers, tout peut arriver. Sur beaucoup, la part de chaque face se rapproche d'un sixième : « à peu près », jamais « exactement » ni « forcément ».",
        rate: "Méfie-toi des mots « forcément » et « exactement » : le hasard ne promet rien d'aussi précis. Il promet seulement « à peu près », quand les lancers sont très nombreux.",
      },
    ],
    mots: [
      { mot: "La part d'une face", texte: "Le nombre de fois où elle est sortie, comparé au nombre de lancers. 200 fois sur 1 200, c'est un sixième. On l'appelle aussi sa fréquence." },
      { mot: "Peu de lancers", texte: "Sur quelques lancers, tout peut arriver : une face sort quatre fois, une autre jamais." },
      { mot: "Beaucoup de lancers", texte: "La part de chaque face se rapproche de sa chance : un sixième pour chaque face du dé. Elle s'en approche, sans tomber pile dessus." },
    ],
  },

  // -------------------------------------------------------------------------------------
  des4: {
    accroche: [
      "On lance deux dés, un rouge et un bleu, et on additionne leurs points. Ici : 2 + 4 = 6.",
      "Avant chaque lancer, chaque joueur parie sur un total, de 2 à 12.",
      "Sur quel total vaut-il mieux parier ?",
    ],
    figure: {
      type: "dessin",
      vue: [280, 100],
      alt: "Un dé rouge qui montre 2, un signe plus, un dé bleu qui montre 4, et le total : 6.",
      svg:
        faceDeDe(24, 20, 60, 2, "rouge") +
        `<text class="gras" x="109" y="60" text-anchor="middle" font-size="26">+</text>` +
        faceDeDe(134, 20, 60, 4, "bleu") +
        `<text class="gras" x="208" y="60" font-size="26">= 6</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Peu importe : tous les totaux ont la même chance" },
        { id: "b", texte: "Sur le 7" },
        { id: "c", texte: "Sur le 12 : c'est le plus grand total" },
      ],
      bonne: "b",
      relectures: {
        a: "Chaque face d'un dé a la même chance, c'est vrai. Mais les totaux, non : certains peuvent se faire de plusieurs façons, d'autres d'une seule. Le 7 est celui qui en a le plus.",
        b: "Gagné. Le 7 peut se faire de six façons : c'est le total qui sort le plus souvent.",
        c: "Le 12 est le plus grand, mais aussi l'un des plus rares : il faut un 6 sur chaque dé, et rien d'autre. Le 7, lui, se fait de six façons.",
      },
    },
    gestes: [
      {
        bouton: "Écrire tous les résultats",
        figure: tableauDesTotaux(),
        texte: "Le dé rouge peut faire 6 nombres, le bleu aussi : 6 × 6 = 36 cases. Ce sont les 36 résultats possibles, et ils ont tous la même chance. Dans chaque case, on lit le total des deux dés.",
      },
      {
        bouton: "Colorier les 7",
        figure: tableauDesTotaux((total) => (total === 7 ? "jaune" : "c"), "Le tableau des deux dés. Les six cases qui valent 7 sont coloriées : elles forment une diagonale.",),
        texte: "Six cases donnent 7 : 1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2 et 6 + 1. Six cases sur 36, c'est une fois sur six.",
      },
      {
        bouton: "Compter les cases de chaque total",
        figure: collineDesTotaux(),
        texte: "Le 2 et le 12 n'ont qu'une case chacun : 1 + 1 et 6 + 6. Plus on va vers le milieu, plus il y a de façons. Le 7 est en haut de la colline : c'est le total le plus fréquent.",
      },
    ],
    aRefaire: "Lance deux dés cinquante fois et note chaque total par un bâton. Quel total a le plus de bâtons : le 7, ou l'un de ses voisins ?",
    defis: [
      {
        type: "nombre",
        consigne: "Regarde le tableau des deux dés. Combien de cases donnent un total de 4 ?",
        figure: tableauDesTotaux(),
        attendu: 3,
        unite: "cases",
        reussi: "Oui, trois cases : 1 + 3, 2 + 2 et 3 + 1. Le rouge fait 1 et le bleu 3, ou bien l'inverse : ce sont deux cases différentes.",
        rate: "Cherche tous les 4 écrits dans le tableau, ligne par ligne.",
        indices: {
          "2": "Tu as trouvé 1 + 3 et 2 + 2. Mais « rouge 3, bleu 1 » est une autre case que « rouge 1, bleu 3 ».",
          "4": "4 est le total cherché. On demande combien de cases le portent : compte-les dans le tableau.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces totaux, du plus rare au plus fréquent. Aide-toi du tableau.",
        figure: tableauDesTotaux(),
        elements: [
          { id: "a", texte: "Un total de 7" },
          { id: "b", texte: "Un total de 2" },
          { id: "c", texte: "Un total de 5" },
          { id: "d", texte: "Un total de 10" },
        ],
        ordre: ["b", "d", "c", "a"],
        reussi: "Oui : le 2 a une seule case, le 10 en a trois, le 5 quatre et le 7 six.",
        rate: "Compte dans le tableau les cases de chaque total. Plus un total a de cases, plus il est fréquent.",
      },
      {
        type: "choix",
        consigne: "Sans le tableau, cette fois. Lequel sort le plus souvent : un total de 11 ou un total de 12 ?",
        reponses: [
          { id: "a", texte: "Pareil : une seule façon chacun, 5 + 6 et 6 + 6" },
          { id: "b", texte: "Le 12 : un double 6, c'est plus fort" },
          { id: "c", texte: "Le 11 : il a deux cases, le 12 une seule" },
        ],
        bonne: "c",
        relectures: {
          a: "5 + 6 compte deux fois : le rouge fait 5 et le bleu 6, ou bien le rouge fait 6 et le bleu 5. Pour le 12, il n'y a que 6 et 6.",
          b: "Un double 6 fait plaisir, mais il n'a qu'une case sur 36. Le 11 en a deux : rouge 5 et bleu 6, ou rouge 6 et bleu 5.",
          c: "Oui. Le 11 a deux cases (5 et 6, ou 6 et 5), le 12 une seule : le 11 sort deux fois plus souvent.",
        },
      },
    ],
    mots: [
      { mot: "36 résultats", texte: "Avec deux dés, chaque face du premier peut tomber avec chaque face du second : 6 × 6 = 36 résultats possibles, tous avec la même chance." },
      { mot: "Compter les cas", texte: "Pour connaître la chance d'un total, on compte les cases qui le donnent. « 5 et 6 » et « 6 et 5 » sont deux cases." },
      { mot: "Le 7", texte: "Six cases sur 36 donnent 7 : c'est le total le plus fréquent. Il sort une fois sur six." },
    ],
  },
};
