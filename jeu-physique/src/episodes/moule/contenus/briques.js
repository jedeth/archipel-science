/*
  ÎLE « LES BRIQUES » — LES FICHES DES ÉTAPES DU PRIMAIRE
  =======================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    briques1 « Les tablettes de chocolat » : chercher les diviseurs d'un nombre ;
    briques2 « Les nombres têtus »         : reconnaître un nombre premier ;
    briques3 « La passoire »               : trouver les nombres premiers jusqu'à 100 ;
    briques4 « Coup d'œil »                : reconnaître un multiple sans calculer.

  Le fil de l'île : un nombre, c'est un tas de carrés de chocolat. Le ranger en rectangle,
  c'est l'écrire comme une multiplication. Certains nombres ne se rangent qu'en une ligne.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Des carrés de chocolat rangés en rectangle. (x, y) : le coin en haut à gauche ; une
// « rangée » est une ligne couchée. Rend le texte du dessin.
function carres(x, y, parRangee, rangees, classe = "p", cote = 20) {
  let svg = "";
  for (let r = 0; r < rangees; r += 1) {
    for (let c = 0; c < parRangee; c += 1) {
      svg += `<rect class="${classe}" x="${x + c * cote}" y="${y + r * cote}" width="${cote}" height="${cote}"/>`;
    }
  }
  return svg;
}

// Une petite légende sous un rectangle, centrée sur x.
function legende(x, y, texte, classe = "petit") {
  return `<text class="${classe}" x="${x}" y="${y}" text-anchor="middle">${texte}</text>`;
}

// Les douze carrés en vrac de la première scène : [x, y, angle].
const EN_VRAC = [[20, 14, -8], [62, 32, 6], [104, 10, 12], [146, 36, -5], [190, 12, 9], [236, 30, -12], [258, 76, 4], [34, 78, 10], [80, 84, -6], [126, 78, 14], [172, 86, -10], [214, 80, 7]];

// Une grille de nombres, dix par ligne, de 1 à « jusqua ». « classeDe » dit la couleur de
// chaque nombre ("p", "c", "gris", "rouge"), ou null pour laisser sa case vide.
function grilleDesNombres(jusqua, classeDe, alt) {
  const lignes = jusqua / 10;
  const zones = [];
  for (let n = 1; n <= jusqua; n += 1) {
    const classe = classeDe(n);
    if (classe === null) continue;
    zones.push({ x: (n - 1) % 10, y: lignes - 1 - Math.floor((n - 1) / 10), largeur: 1, hauteur: 1, classe, texte: String(n) });
  }
  return { type: "grille", colonnes: 10, lignes, quadrillage: false, zones, alt };
}

// Les dix nombres têtus de 2 à 30.
const TETUS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];

// La passoire de 1 à 100, après avoir barré les multiples des nombres de « faits ».
// En gris : les nombres barrés. En rouge : ceux que le dernier passage vient de barrer.
// En couleur : les nombres dont on a barré les multiples (et, à la fin, tous ceux qui restent).
function passoire(faits, alt, fini = false) {
  const dernier = faits.at(-1);
  const classeDe = (n) => {
    if (n === 1) return "gris";
    const barrePar = faits.find((k) => n % k === 0 && n !== k);
    if (barrePar !== undefined) return barrePar === dernier && faits.length > 2 ? "rouge" : "gris";
    return fini || faits.includes(n) ? "p" : "c";
  };
  return grilleDesNombres(100, classeDe, alt);
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  briques1: {
    accroche: [
      "Tu as 12 carrés de chocolat. Tu veux les ranger en tablette : un rectangle plein, sans trou, sans carré qui dépasse.",
      "Une tablette qu'on fait tourner reste la même tablette.",
      "Combien de tablettes différentes peux-tu former ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 124],
      alt: "Douze carrés de chocolat posés en vrac.",
      svg: EN_VRAC.map(([x, y, angle]) => `<rect class="p" x="${x}" y="${y}" width="22" height="22" transform="rotate(${angle} ${x + 11} ${y + 11})"/>`).join(""),
    },
    pari: {
      reponses: [
        { id: "a", texte: "2 tablettes" },
        { id: "b", texte: "6 tablettes" },
        { id: "c", texte: "3 tablettes" },
      ],
      bonne: "c",
      relectures: {
        a: "Tu as sans doute trouvé 2 rangées de 6 et 3 rangées de 4. Il en manque une, facile à oublier : la longue barre, une seule rangée de 12.",
        b: "Tu as sans doute compté 3 rangées de 4 et 4 rangées de 3 comme deux tablettes. C'est la même, tournée : il en reste trois. Mais ton 6 n'est pas perdu : il y a bien six nombres de rangées qui tombent juste.",
        c: "Gagné. Trois tablettes : 1 × 12, 2 × 6 et 3 × 4.",
      },
    },
    gestes: [
      {
        bouton: "Essayer 1, 2 et 3 rangées",
        figure: {
          type: "dessin",
          vue: [300, 152],
          alt: "Trois tablettes de douze carrés : une rangée de 12, deux rangées de 6, trois rangées de 4.",
          svg: carres(30, 10, 12, 1) + legende(150, 46, "1 rangée de 12") + carres(30, 62, 6, 2) + legende(90, 118, "2 rangées de 6") + carres(190, 62, 4, 3) + legende(230, 138, "3 rangées de 4"),
        },
        texte: "1 rangée de 12. 2 rangées de 6. 3 rangées de 4. Trois tablettes, et chacune s'écrit comme une multiplication : 1 × 12, 2 × 6, 3 × 4.",
      },
      {
        bouton: "Essayer 5 rangées",
        figure: {
          type: "dessin",
          vue: [300, 138],
          alt: "Cinq rangées de 2 carrés, et 2 carrés rouges qui restent à côté.",
          svg: carres(90, 10, 2, 5) + legende(110, 128, "5 rangées de 2") + carres(170, 36, 1, 1, "rouge") + carres(198, 62, 1, 1, "rouge") + legende(196, 104, "2 en trop", "petit rouge"),
        },
        texte: "4, 6 et 12 rangées redonnent les mêmes tablettes, tournées. Avec 5 rangées, ça ne tombe pas juste : il reste 2 carrés. Les nombres de rangées qui marchent sont 1, 2, 3, 4, 6 et 12.",
      },
      {
        bouton: "Recommencer avec 13 carrés",
        figure: {
          type: "dessin",
          vue: [300, 156],
          alt: "Treize carrés : une rangée de 13 ; deux rangées de 6 avec 1 carré rouge en trop ; trois rangées de 4 avec 1 carré rouge en trop.",
          svg: carres(20, 10, 13, 1) + legende(150, 46, "1 rangée de 13") + carres(20, 64, 6, 2, "q") + carres(146, 74, 1, 1, "rouge") + legende(86, 122, "2 rangées de 6 : 1 en trop")
            + carres(182, 64, 4, 3, "q") + carres(268, 84, 1, 1, "rouge") + legende(224, 144, "3 rangées de 4 : 1 en trop"),
        },
        texte: "Un carré de plus, et tout change. Avec 13 carrés, 2 rangées de 6 laissent 1 carré en trop. 3 rangées de 4 aussi. De 2 à 12 rangées, il reste toujours des carrés. Une seule tablette : la longue barre, 1 × 13.",
      },
    ],
    aRefaire: "Prends 24 jetons, des haricots secs ou des pièces. Cherche tous les rectangles pleins que tu peux former, et note chacun comme une multiplication.",
    defis: [
      {
        type: "choix",
        consigne: "Tu as 10 carrés. Laquelle de ces tablettes peux-tu former, sans carré en trop ?",
        reponses: [
          { id: "a", texte: "2 rangées de 5" },
          { id: "b", texte: "3 rangées de 3" },
          { id: "c", texte: "4 rangées de 2" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : 2 × 5 = 10. Les dix carrés y sont tous.",
          b: "3 rangées de 3, cela fait 9 carrés. Il en reste 1 sur les bras.",
          c: "4 rangées de 2, cela fait 8 carrés. Il en reste 2.",
        },
      },
      {
        type: "cocher",
        consigne: "Tu as 18 carrés. Coche tous les nombres de rangées qui donnent une tablette, sans carré en trop.",
        elements: [
          { id: "a", texte: "2 rangées" },
          { id: "b", texte: "3 rangées" },
          { id: "c", texte: "4 rangées" },
          { id: "d", texte: "5 rangées" },
          { id: "e", texte: "6 rangées" },
          { id: "f", texte: "9 rangées" },
        ],
        bonnes: ["a", "b", "e", "f"],
        reussi: "Oui : 2 × 9, 3 × 6, 6 × 3 et 9 × 2 font 18. Avec 4 rangées ou 5 rangées, il reste des carrés.",
        rate: "Pas tout à fait. Pour chaque nombre de rangées, demande-toi : 18 est-il dans sa table de multiplication ?",
      },
      {
        type: "nombre",
        consigne: "Tu as 20 carrés. Combien de tablettes différentes peux-tu former ? Une tablette tournée ne compte qu'une fois.",
        attendu: 3,
        unite: "tablettes",
        reussi: "Oui, trois : 1 × 20, 2 × 10 et 4 × 5. La longue barre compte, et 5 × 4 est la même tablette que 4 × 5.",
        rate: "Essaie 1 rangée, puis 2, puis 3, puis 4… et note chaque tablette une seule fois.",
        indices: {
          "2": "As-tu pensé à la longue barre, 1 rangée de 20 ? Elle compte aussi.",
          "6": "Tu as compté chaque tablette deux fois : 4 rangées de 5 et 5 rangées de 4, c'est la même, tournée.",
        },
      },
    ],
    mots: [
      { mot: "Diviseur", texte: "Un nombre de rangées qui tombe juste. Les diviseurs de 12 sont 1, 2, 3, 4, 6 et 12." },
      { mot: "Multiple", texte: "12 est dans la table de 3, car 3 × 4 = 12. On dit que 12 est un multiple de 3. C'est aussi un multiple de 4." },
      { mot: "Deux par deux", texte: "Les diviseurs vont par paires : 1 et 12, 2 et 6, 3 et 4. Chaque paire dessine une tablette." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques2: {
    accroche: [
      "Avec 7 carrés de chocolat, tu as beau chercher : une seule tablette possible, la longue barre.",
      "7 est un nombre têtu. Voici trois autres nombres de carrés : 9, 11 et 15.",
      "Lesquels sont têtus, eux aussi ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 66],
      alt: "Sept carrés de chocolat rangés en une seule ligne.",
      svg: carres(73, 12, 7, 1, "p", 22) + legende(150, 54, "7 carrés : une seule tablette"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Les trois : ils sont impairs, comme 7" },
        { id: "b", texte: "Seulement 11" },
        { id: "c", texte: "Aucun : 7 est le seul nombre têtu" },
      ],
      bonne: "b",
      relectures: {
        a: "Impair veut seulement dire : pas de tablette à 2 rangées. Il reste à essayer 3 rangées, et là, 9 et 15 se rangent : 3 × 3 et 3 × 5. Seul 11 résiste.",
        b: "Gagné. 9 se range en 3 × 3, 15 en 3 × 5. Seul 11 ne donne que la longue barre.",
        c: "7 n'est pas seul : 11 non plus ne se range qu'en longue barre. Et il y en a d'autres : de 2 à 30, on en trouve dix.",
      },
    },
    gestes: [
      {
        bouton: "Ranger 9 carrés, puis 15",
        figure: {
          type: "dessin",
          vue: [300, 100],
          alt: "Neuf carrés rangés en 3 rangées de 3, et quinze carrés rangés en 3 rangées de 5.",
          svg: carres(40, 10, 3, 3) + legende(70, 90, "9 = 3 × 3") + carres(160, 10, 5, 3) + legende(210, 90, "15 = 3 × 5"),
        },
        texte: "9 carrés se rangent en 3 rangées de 3. 15 carrés, en 3 rangées de 5. Ils sont impairs, mais pas têtus.",
      },
      {
        bouton: "Essayer avec 11 carrés",
        figure: {
          type: "dessin",
          vue: [300, 104],
          alt: "Onze carrés : deux rangées de 5 avec 1 carré rouge en trop ; trois rangées de 3 avec 2 carrés rouges en trop.",
          svg: carres(20, 12, 5, 2, "q") + carres(126, 22, 1, 1, "rouge") + legende(84, 94, "2 rangées : 1 en trop")
            + carres(176, 12, 3, 3, "q") + carres(242, 12, 1, 1, "rouge") + carres(242, 38, 1, 1, "rouge") + legende(220, 94, "3 rangées : 2 en trop"),
        },
        texte: "11 carrés. Avec 2 rangées, il en reste 1. Avec 3 rangées, il en reste 2. Avec 4 rangées, 3. Avec 5 rangées, 1. Rien ne tombe juste : 11 est têtu, comme 7.",
      },
      {
        bouton: "Chasser les têtus de 2 à 30",
        figure: grilleDesNombres(30, (n) => (n === 1 ? null : TETUS.includes(n) ? "p" : "c"), "Les nombres de 2 à 30. Dix sont en couleur : 2, 3, 5, 7, 11, 13, 17, 19, 23 et 29."),
        texte: "De 2 à 30, dix nombres ne donnent qu'une longue barre : 2, 3, 5, 7, 11, 13, 17, 19, 23 et 29. Chacun n'a que deux diviseurs : 1 et lui-même.",
      },
    ],
    aRefaire: "Avec des jetons ou des haricots secs, vérifie deux têtus de la liste : 13 et 17. Essaie 2 rangées, 3 rangées, 4 rangées, et regarde ce qui reste.",
    defis: [
      {
        type: "nombre",
        consigne: "Tu as 17 carrés. Combien de tablettes différentes peux-tu former ?",
        attendu: 1,
        reussi: "Oui, une seule : la longue barre, 1 × 17. Le nombre 17 est têtu.",
        rate: "Essaie 2 rangées, 3 rangées, 4 rangées… et regarde s'il reste des carrés.",
        indices: {
          "0": "Il y a toujours au moins une tablette : la longue barre, une seule rangée de 17.",
          "2": "La barre couchée et la barre debout, c'est la même tablette, tournée. Compte-la une seule fois.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les nombres têtus.",
        elements: [
          { id: "a", texte: "31" },
          { id: "b", texte: "33" },
          { id: "c", texte: "35" },
          { id: "d", texte: "37" },
          { id: "e", texte: "39" },
          { id: "f", texte: "41" },
        ],
        bonnes: ["a", "d", "f"],
        reussi: "Oui. 33 = 3 × 11, 35 = 5 × 7 et 39 = 3 × 13 : ils se rangent en tablette. 31, 37 et 41 ne donnent que la longue barre.",
        rate: "Pas tout à fait. Pour chaque nombre, essaie 3 rangées, puis 5 rangées. Un têtu ne tombe jamais juste.",
      },
      {
        type: "choix",
        consigne: "51 est impair, et il ne finit ni par 0 ni par 5. Est-il têtu ?",
        reponses: [
          { id: "a", texte: "Oui : un nombre impair est toujours têtu" },
          { id: "b", texte: "Oui : il n'est ni dans la table de 2 ni dans celle de 5" },
          { id: "c", texte: "Non : il se range en 3 rangées de 17" },
        ],
        bonne: "c",
        relectures: {
          a: "Impair veut seulement dire : pas de tablette à 2 rangées. Il faut essayer les autres nombres de rangées. Commence par 3.",
          b: "Ni la table de 2 ni celle de 5, c'est vrai. Mais il reste d'autres tables à essayer. Commence par celle de 3.",
          c: "Oui : 3 × 17 = 51. Il a l'air têtu, mais il se range en tablette.",
        },
      },
    ],
    mots: [
      { mot: "Nombre premier", texte: "C'est le vrai nom d'un nombre têtu. Un nombre premier n'a que deux diviseurs : 1 et lui-même. 7 ne se range qu'en une seule ligne." },
      { mot: "Impair ne suffit pas", texte: "9 et 15 sont impairs, mais 9 = 3 × 3 et 15 = 3 × 5. Et 2 est pair, pourtant il est premier : c'est le seul nombre pair qui le soit." },
      { mot: "Et le 1 ?", texte: "1 n'a qu'un seul diviseur : lui-même. Il lui en faudrait deux. 1 n'est pas un nombre premier." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques3: {
    accroche: [
      "Voici les nombres de 1 à 100. Pour y trouver les nombres premiers, on barre ceux qui ne le sont pas.",
      "On a déjà barré le 1, puis les multiples de 2, sauf 2, et les multiples de 3, sauf 3. Les nombres barrés sont en gris.",
      "De quel nombre faut-il maintenant barrer les multiples ?",
    ],
    figure: passoire([2, 3], "Les nombres de 1 à 100. Le 1, les multiples de 2 et les multiples de 3 sont en gris. Le 2 et le 3 sont en couleur."),
    pari: {
      reponses: [
        { id: "a", texte: "De 5" },
        { id: "b", texte: "De 4 : c'est le nombre qui suit 3" },
        { id: "c", texte: "D'aucun : ceux qui restent sont tous premiers" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. 4 est déjà barré, et tous ses multiples avec lui. Le premier nombre encore debout après 3, c'est 5.",
        b: "4 suit 3, c'est vrai. Mais 4 est déjà barré, et ses multiples aussi : 8, 12, 16 sont tous des multiples de 2. On passe au premier nombre encore debout : 5.",
        c: "Pas encore. 25 est toujours debout, et 25 = 5 × 5 : il n'est pas premier. Il reste à barrer les multiples de 5, puis ceux de 7.",
      },
    },
    gestes: [
      {
        bouton: "Chercher le 4 dans la grille",
        figure: null,
        texte: "4 est déjà en gris : c'est un multiple de 2. Ses multiples aussi : 8, 12, 16, 20 sont tous dans la table de 2. Les barrer une seconde fois ne changerait rien. Le premier nombre encore debout après 3, c'est 5.",
      },
      {
        bouton: "Barrer les multiples de 5",
        figure: passoire([2, 3, 5], "La même grille. Le 5 est en couleur. Six nombres viennent d'être barrés, en rouge : 25, 35, 55, 65, 85 et 95."),
        texte: "On garde 5 et on barre ses multiples. Beaucoup étaient déjà barrés : 10, 15, 20, 30. Il n'en reste que six à barrer, en rouge : 25, 35, 55, 65, 85 et 95.",
      },
      {
        bouton: "Continuer avec 7",
        figure: passoire([2, 3, 5, 7], "La grille finie. Trois nombres viennent d'être barrés, en rouge : 49, 77 et 91. Les 25 nombres qui restent sont en couleur.", true),
        texte: "Le suivant encore debout est 7. Il ne lui reste que trois multiples à barrer : 49, 77 et 91. Après lui, plus rien à barrer jusqu'à 100. Les 25 nombres qui ont traversé la passoire sont les nombres premiers.",
      },
    ],
    aRefaire: "Écris les nombres de 1 à 50 sur une feuille à carreaux, dix par ligne. Passe-les à la passoire avec un crayon. Tu dois en garder quinze.",
    defis: [
      {
        type: "choix",
        consigne: "Dans la passoire, faut-il aussi barrer les multiples de 6 ?",
        reponses: [
          { id: "a", texte: "Oui, sinon il restera des intrus" },
          { id: "b", texte: "Non : ils sont déjà barrés" },
          { id: "c", texte: "Oui, mais seulement après ceux de 7" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde les multiples de 6 : 12, 18, 24, 30. Ils sont tous pairs. Que leur est-il arrivé au tout premier passage ?",
          b: "Oui. 6, 12, 18, 24 sont tous des multiples de 2 : ils sont partis au premier passage.",
          c: "Avant ou après 7, cela ne change rien. Regarde les multiples de 6 : 12, 18, 24, 30. Ils sont tous pairs.",
        },
      },
      {
        type: "ranger",
        consigne: "La passoire barre d'abord les multiples de 2, puis ceux de 3, puis ceux de 5, puis ceux de 7. Range ces nombres, du premier barré au dernier barré.",
        elements: [
          { id: "a", texte: "27" },
          { id: "b", texte: "49" },
          { id: "c", texte: "50" },
          { id: "d", texte: "55" },
        ],
        ordre: ["c", "a", "d", "b"],
        reussi: "Oui. 50 est pair : il part avec les multiples de 2. Puis 27 = 3 × 9, puis 55 = 5 × 11, et enfin 49 = 7 × 7.",
        rate: "Pas tout à fait. Pour chaque nombre, cherche la plus petite table où il se trouve : celle de 2, de 3, de 5 ou de 7 ?",
      },
      {
        type: "choix",
        consigne: "On agrandit la grille jusqu'à 130. On barre les multiples de 2, de 3, de 5 et de 7, comme avant. Les nombres encore debout sont-ils tous premiers ?",
        reponses: [
          { id: "a", texte: "Oui : 2, 3, 5 et 7 suffisent toujours" },
          { id: "b", texte: "Non : 127 est encore debout, et il n'est pas premier" },
          { id: "c", texte: "Non : 121 est encore debout, et 121 = 11 × 11" },
        ],
        bonne: "c",
        relectures: {
          a: "Jusqu'à 100, cela suffisait. Mais plus la grille est grande, plus il faut de passages. Cherche un nombre plus grand que 100 qui soit dans la table de 11, et dans aucune des tables déjà passées.",
          b: "127 est bien debout, mais lui est premier : il ne se range qu'en longue barre. L'intrus est ailleurs, dans la table de 11.",
          c: "Oui. 121 = 11 × 11 n'est dans la table ni de 2, ni de 3, ni de 5, ni de 7. Sur une grille plus grande, il faut continuer avec 11.",
        },
      },
    ],
    mots: [
      { mot: "Le crible", texte: "C'est le nom savant de cette passoire. On barre les multiples de 2, puis de 3, puis de 5, et on continue. Ceux qui restent sont premiers." },
      { mot: "Le suivant encore debout", texte: "À chaque passage, on prend le premier nombre pas encore barré. Il est premier : on le garde, et on barre ses multiples." },
      { mot: "Déjà barrés", texte: "Inutile de passer les multiples de 4 ou de 6 : ce sont déjà des multiples de 2." },
    ],
  },

  // -------------------------------------------------------------------------------------
  briques4: {
    accroche: [
      "Une chocolaterie a 5 172 carrés de chocolat à partager entre 3 classes, sans en casser un seul.",
      "Poser la division, ce serait long.",
      "Est-ce que le partage tombe juste ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 112],
      alt: "Le nombre 5 172, relié à trois boîtes vides marquées d'un point d'interrogation.",
      svg: `
        <rect class="p" x="100" y="8" width="100" height="30" rx="5"/>
        <text class="gras" x="150" y="28" text-anchor="middle">5 172</text>
        <line class="d" x1="120" y1="38" x2="62" y2="64"/>
        <line class="d" x1="150" y1="38" x2="150" y2="64"/>
        <line class="d" x1="180" y1="38" x2="238" y2="64"/>
        <rect class="c" x="30" y="66" width="64" height="36" rx="4"/>
        <rect class="c" x="118" y="66" width="64" height="36" rx="4"/>
        <rect class="c" x="206" y="66" width="64" height="36" rx="4"/>
        <text class="gras rouge" x="62" y="89" text-anchor="middle">?</text>
        <text class="gras rouge" x="150" y="89" text-anchor="middle">?</text>
        <text class="gras rouge" x="238" y="89" text-anchor="middle">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Non : il ne finit ni par 3, ni par 6, ni par 9" },
        { id: "b", texte: "Impossible à dire sans poser la division" },
        { id: "c", texte: "Oui, ça tombe juste" },
      ],
      bonne: "c",
      relectures: {
        a: "Le dernier chiffre marche pour 2 et pour 5, pas pour 3 : 12 finit par 2 et il est dans la table de 3. Pour 3, on additionne les chiffres : 5 + 1 + 7 + 2 = 15, et 15 est dans la table de 3.",
        b: "On peut le dire d'un coup d'œil. On additionne les chiffres : 5 + 1 + 7 + 2 = 15. Comme 15 est dans la table de 3, 5 172 y est aussi.",
        c: "Gagné. La somme des chiffres, 5 + 1 + 7 + 2 = 15, est dans la table de 3 : le partage tombe juste.",
      },
    },
    gestes: [
      {
        bouton: "Regarder le dernier chiffre",
        figure: {
          type: "tableau",
          entetes: ["Nombre", "Il finit par", "Par 2 ?", "Par 5 ?"],
          lignes: [["5 172", "2", "oui", "non"], ["85", "5", "non", "oui"], ["130", "0", "oui", "oui"]],
          alt: "Un tableau : 5 172 finit par 2, divisible par 2 mais pas par 5 ; 85 finit par 5, divisible par 5 mais pas par 2 ; 130 finit par 0, divisible par les deux.",
        },
        texte: "Pour 2 et pour 5, le dernier chiffre suffit. Un nombre est divisible par 2 s'il finit par 0, 2, 4, 6 ou 8. Par 5 s'il finit par 0 ou 5. Donc 5 172 se partage en 2, mais pas en 5.",
      },
      {
        bouton: "Essayer le dernier chiffre pour 3",
        figure: {
          type: "tableau",
          entetes: ["Nombre", "Il finit par", "Table de 3 ?"],
          lignes: [["12", "2", "oui : 3 × 4"], ["13", "3", "non"], ["33", "3", "oui : 3 × 11"]],
          alt: "Un tableau : 12 finit par 2 et il est dans la table de 3 ; 13 finit par 3 et il n'y est pas ; 33 finit par 3 et il y est.",
        },
        texte: "Pour 3, le dernier chiffre ne dit rien. 12 finit par 2 et il est dans la table de 3. 13 finit par 3 et il n'y est pas. Il faut un autre indice.",
      },
      {
        bouton: "Additionner les chiffres",
        figure: {
          type: "dessin",
          vue: [300, 66],
          alt: "Les quatre chiffres de 5 172, chacun dans une case, additionnés : 5 plus 1 plus 7 plus 2 égale 15.",
          svg: `
            <rect class="q" x="16" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="74" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="132" y="14" width="36" height="38" rx="4"/>
            <rect class="q" x="190" y="14" width="36" height="38" rx="4"/>
            <text class="gras" x="34" y="38" text-anchor="middle">5</text>
            <text class="gras" x="92" y="38" text-anchor="middle">1</text>
            <text class="gras" x="150" y="38" text-anchor="middle">7</text>
            <text class="gras" x="208" y="38" text-anchor="middle">2</text>
            <text class="gras" x="63" y="38" text-anchor="middle">+</text>
            <text class="gras" x="121" y="38" text-anchor="middle">+</text>
            <text class="gras" x="179" y="38" text-anchor="middle">+</text>
            <text class="gras rouge" x="260" y="38" text-anchor="middle">= 15</text>`,
        },
        texte: "L'indice pour 3 : la somme des chiffres. 5 + 1 + 7 + 2 = 15, et 15 est dans la table de 3. Alors 5 172 est divisible par 3. Le partage tombe juste : 1 724 carrés par classe.",
      },
    ],
    aRefaire: "Additionne les chiffres de ton année de naissance. D'après toi, est-elle divisible par 3 ? Vérifie ensuite en posant la division.",
    defis: [
      {
        type: "choix",
        consigne: "Lequel de ces nombres est divisible à la fois par 2 et par 5 ?",
        reponses: [
          { id: "a", texte: "452" },
          { id: "b", texte: "870" },
          { id: "c", texte: "635" },
        ],
        bonne: "b",
        relectures: {
          a: "452 finit par 2 : il est divisible par 2, mais pas par 5.",
          b: "Oui : 870 finit par 0. Il est divisible par 2 et par 5.",
          c: "635 finit par 5 : il est divisible par 5, mais il est impair.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les nombres divisibles par 3. Pas de division à poser : additionne leurs chiffres.",
        elements: [
          { id: "a", texte: "411" },
          { id: "b", texte: "1 234" },
          { id: "c", texte: "2 613" },
          { id: "d", texte: "5 003" },
          { id: "e", texte: "7 080" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. Les sommes des chiffres : 6 pour 411, 12 pour 2 613, 15 pour 7 080. Toutes sont dans la table de 3. Pour 1 234 la somme est 10, pour 5 003 elle est 8.",
        rate: "Pas tout à fait. Pour chaque nombre, additionne tous ses chiffres. La somme est-elle dans la table de 3 ?",
      },
      {
        type: "nombre",
        consigne: "Une seule de ces trois quantités se partage en 3 sans reste : 1 213, 4 529 ou 2 001. Écris-la.",
        attendu: 2001,
        reussi: "Oui : 2 + 0 + 0 + 1 = 3. Pour 3, on regarde la somme des chiffres, jamais le dernier chiffre.",
        rate: "Additionne les chiffres de chacun des trois nombres. Une seule somme est dans la table de 3.",
        indices: {
          "1213": "1 213 finit par 3, mais pour 3 le dernier chiffre ne dit rien. Additionne ses chiffres : 1 + 2 + 1 + 3 = 7, et 7 n'est pas dans la table de 3.",
          "4529": "4 529 finit par 9, mais pour 3 le dernier chiffre ne dit rien. Additionne ses chiffres : 4 + 5 + 2 + 9 = 20, et 20 n'est pas dans la table de 3.",
        },
      },
    ],
    mots: [
      { mot: "Divisible", texte: "Un nombre est divisible par 3 quand le partage en 3 tombe juste, sans reste. Autrement dit : il est dans la table de 3." },
      { mot: "Le dernier chiffre", texte: "Il suffit pour 2 et pour 5. Divisible par 2 : le nombre finit par 0, 2, 4, 6 ou 8. Divisible par 5 : il finit par 0 ou 5." },
      { mot: "La somme des chiffres", texte: "Pour 3, on additionne tous les chiffres. Si la somme est divisible par 3, le nombre l'est aussi : 5 + 1 + 7 + 2 = 15." },
    ],
  },
};
