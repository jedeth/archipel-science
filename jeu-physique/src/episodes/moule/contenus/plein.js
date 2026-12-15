/*
  ÎLE « LE PLEIN ET LE CREUX » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ===============================================================================
  Six étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    plein1 « La clôture et le gazon »             : distinguer le tour et la surface ;
    plein2 « Le triangle est un demi-rectangle »  : calculer l'aire d'un triangle ;
    plein3 « Le tour de la roue »                 : découvrir π en déroulant un cercle ;
    plein4 « La pizza en bandes »                 : comprendre l'aire d'un disque ;
    plein5 « Empiler les étages »                 : calculer le volume d'un pavé ;
    plein6 « Changer de bouteille »               : relier les litres et les cubes.

  Et trois étapes du collège (14 décembre 2026), deux pour le parcours de 4e :
    plein7 « Trois pour remplir »                 : le volume d'un cône ou d'une pyramide ;
    plein9 « Le géant ne tient pas debout »       : agrandir, les longueurs, les aires, les volumes.
  Et, le même jour, hors des parcours (elle complète le collège) :
    plein8 « La boule dans la boîte »             : le volume de la boule, l'aire de la sphère.

  Le fil de l'île : on mesure en remplissant. Un tour se déroule, une surface se pave de
  carreaux, un contenu se remplit de cubes. Les calculs viennent après, pour aller plus vite.

  Ce fichier ne contient que des données : des textes, des nombres, des listes, et quelques
  petites fonctions qui évitent de répéter un dessin. contenus.test.js relit chaque fiche.
*/

// Un nombre arrondi au dixième, pour les coordonnées d'un dessin.
const n = (valeur) => Number(valeur.toFixed(1));

// L'affiche de 6 carreaux sur 4 et son triangle, dont la pointe est sur le bord du haut.
// « pointe » : la colonne de la pointe ; « plus » : ce qu'on ajoute au dessin.
function affiche(pointe, plus = {}, alt = "Un rectangle de 6 carreaux sur 4. Un triangle y est peint : sa base est le bas du rectangle, sa pointe touche le bord du haut.") {
  return {
    type: "grille", de: [0, 0], colonnes: 6, lignes: 4,
    zones: [{ x: 0, y: 0, largeur: 6, hauteur: 4, classe: "q" }],
    polygones: plus.polygones ?? [{ points: [[0, 0], [6, 0], [pointe, 4]], classe: "p" }],
    segments: plus.segments ?? [],
    alt,
  };
}

// La roue de 1 m de haut, posée sur le sol. « classe » : "c" pour la roue, "d" pour sa trace.
function roue(cx, classe = "c") {
  const cercle = `<circle class="${classe}" cx="${cx}" cy="82" r="36"/>`;
  if (classe !== "c") return cercle;
  return cercle
    + `<line class="t fin" x1="${cx - 36}" y1="82" x2="${cx + 36}" y2="82"/>`
    + `<line class="t fin" x1="${cx}" y1="46" x2="${cx}" y2="118"/>`
    + `<circle class="e" cx="${cx}" cy="82" r="4"/>`;
}
const SOL = `<line class="t epais" x1="6" y1="118" x2="314" y2="118"/>`;

// Les parts d'une pizza rangées tête-bêche : une pointe en haut (couleur de l'île), la
// suivante pointe en bas (couleur claire). « parts » : leur nombre ; (x0, haut) : la
// première pointe ; « r » : la longueur d'une part, du centre au bord.
function bande(parts, x0, haut, r = 70) {
  const demi = Math.PI / parts;                       // le demi-angle d'une part
  const s = r * Math.sin(demi), h = r * Math.cos(demi);
  let svg = "";
  for (let k = 0; k < parts / 2; k += 1) {
    const a = x0 + 2 * k * s;
    svg += `<path class="p" d="M${n(a)} ${n(haut)}L${n(a - s)} ${n(haut + h)}A${r} ${r} 0 0 0 ${n(a + s)} ${n(haut + h)}Z"/>`;
    svg += `<path class="q" d="M${n(a + s)} ${n(haut + h)}L${n(a)} ${n(haut)}A${r} ${r} 0 0 1 ${n(a + 2 * s)} ${n(haut)}Z"/>`;
  }
  return svg;
}

// Un pavé de cubes vu de trois quarts : « lo » cubes de long, « la » de large, « ha » de haut.
// (x, y) : le coin en bas à gauche de la face de devant ; « u » : le côté d'un cube.
// « traits » : "tous" trace les cubes sur les trois faces, "devant" sur la face de devant
// seulement, "aucun" laisse la boîte lisse.
function pave(lo, la, ha, { x = 70, y = 140, u = 30, traits = "tous" } = {}) {
  const dx = u * 0.5, dy = u * 0.35;                  // le recul d'un cube vers le fond
  const xd = x + lo * u, yh = y - ha * u;             // le bord droit et le haut de la face de devant
  const fx = la * dx, fy = la * dy;                   // le recul de toute la boîte
  const formes = [
    `<rect class="q" x="${x}" y="${n(yh)}" width="${n(lo * u)}" height="${n(ha * u)}"/>`,
    `<polygon class="c" points="${x},${n(yh)} ${n(xd)},${n(yh)} ${n(xd + fx)},${n(yh - fy)} ${n(x + fx)},${n(yh - fy)}"/>`,
    `<polygon class="p" points="${n(xd)},${n(yh)} ${n(xd + fx)},${n(yh - fy)} ${n(xd + fx)},${n(y - fy)} ${n(xd)},${y}"/>`,
    `<rect class="t" x="${x}" y="${n(yh)}" width="${n(lo * u)}" height="${n(ha * u)}"/>`,
  ];
  const trait = (x1, y1, x2, y2) => formes.push(`<line class="t fin" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`);
  if (traits !== "aucun") {
    for (let i = 1; i < lo; i += 1) trait(x + i * u, yh, x + i * u, y);
    for (let j = 1; j < ha; j += 1) trait(x, y - j * u, xd, y - j * u);
  }
  if (traits === "tous") {
    for (let i = 1; i < lo; i += 1) trait(x + i * u, yh, x + i * u + fx, yh - fy);
    for (let k = 1; k < la; k += 1) trait(x + k * dx, yh - k * dy, xd + k * dx, yh - k * dy);
    for (let k = 1; k < la; k += 1) trait(xd + k * dx, y - k * dy, xd + k * dx, yh - k * dy);
    for (let j = 1; j < ha; j += 1) trait(xd, y - j * u, xd + fx, y - j * u - fy);
  }
  return formes.join("");
}

// ---- Étapes 7 et 9 (14 décembre 2026, pour la 4e) : le tiers des pointes, le géant -------------

// Le verre droit (un cylindre) de centre « cx », du haut y = 40 au fond y = 160, rempli de
// sable jusqu'à la fraction « niveau » de sa hauteur (0 : vide).
function verreDroit(cx, niveau = 0) {
  const haut = n(160 - 120 * niveau);
  const sable = niveau > 0 ? `<path class="jaune" d="M${cx - 40} ${haut}V160A40 10 0 0 0 ${cx + 40} 160V${haut}Z"/><ellipse class="jaune" cx="${cx}" cy="${haut}" rx="40" ry="10"/>` : "";
  return `<path class="c" d="M${cx - 40} 40V160A40 10 0 0 0 ${cx + 40} 160V40Z"/>` + sable + `<ellipse class="t" cx="${cx}" cy="40" rx="40" ry="10"/>`;
}
// Le cornet (un cône, la pointe en bas) de même ouverture et de même hauteur que le verre.
function cornet(cx, classe = "q") {
  return `<path class="${classe}" d="M${cx - 40} 40L${cx} 160L${cx + 40} 40Z"/><ellipse class="c" cx="${cx}" cy="40" rx="40" ry="10"/>`;
}
const MEME_HAUTEUR = `<line class="d" x1="20" y1="40" x2="300" y2="40"/><line class="d" x1="20" y1="160" x2="300" y2="160"/>`;

// Le verre après « k » cornets de sable : un tiers de plus à chaque cornet.
const APRES_K_CORNETS = [0, 1, 2, 3].map((k) => MEME_HAUTEUR + verreDroit(110, k / 3) + cornet(230)
  + `<text class="petit" x="110" y="196" text-anchor="middle">le verre</text><text class="petit" x="230" y="196" text-anchor="middle">le cornet</text>`);

// Une silhouette debout, les pieds sur le sol en y = 160, haute de « h » : une tête et un corps.
function silhouette(cx, h, classe) {
  const r = h / 8;
  return `<circle class="${classe}" cx="${cx}" cy="${n(160 - h + r)}" r="${n(r)}"/><rect class="${classe}" x="${n(cx - h / 8)}" y="${n(160 - h + 2.2 * r)}" width="${n(h / 4)}" height="${n(h - 2.2 * r)}" rx="${n(h / 16)}"/>`;
}

// ---- Étape 8 (collège, 14 décembre 2026) : la boule dans la boîte ----------------------------
// La boîte (un cylindre aussi haut que large, de rayon 60, de y = 40 à y = 160) centrée en cx, la
// boule qui y tient tout juste, et l'eau versée autour jusqu'à la fraction « niveau » de la hauteur.
function bouleEnBoite(cx, niveau = 0) {
  const haut = n(160 - 120 * niveau);
  const eau = niveau > 0 ? `<path class="eau" d="M${cx - 60} ${haut}V160A60 12 0 0 0 ${cx + 60} 160V${haut}Z"/>` : "";
  return `<path class="c" d="M${cx - 60} 40V160A60 12 0 0 0 ${cx + 60} 160V40Z"/>` + eau
    + `<circle class="q" cx="${cx}" cy="100" r="60"/><ellipse class="t fin" cx="${cx}" cy="100" rx="60" ry="14"/>`
    + `<ellipse class="t" cx="${cx}" cy="40" rx="60" ry="12"/>`;
}
const LA_BOULE_EN_BOITE = {
  type: "dessin",
  vue: [300, 190],
  alt: "Une boîte ronde, aussi haute que large, et une boule qui y tient tout juste : elle touche le fond, le couvercle et le tour.",
  svg: bouleEnBoite(150) + '<text class="petit" x="180" y="94" text-anchor="middle">r</text><path class="d" d="M150 100H210"/>'
    + '<text class="petit" x="150" y="186" text-anchor="middle">hauteur de la boîte : 2 r</text>',
};
// Le film du geste 1 : l'eau monte autour de la boule, en six fois.
const LEGENDES_DE_L_EAU = ["la boîte et sa boule", "on verse de l'eau", "elle monte autour", "elle monte autour", "presque plein", "plein : 57 cm³ d'eau pour 170 cm³"];
// L'aire de la sphère : la boule, et quatre disques de même rayon.
const QUATRE_DISQUES = {
  type: "dessin",
  vue: [300, 170],
  alt: "À gauche, une sphère de rayon r. À droite, quatre disques de même rayon, deux par deux : la peau de la sphère les couvrirait tout juste.",
  svg: '<circle class="q" cx="64" cy="80" r="44"/><ellipse class="t fin" cx="64" cy="80" rx="44" ry="10"/><path class="d" d="M64 80H108"/><text class="petit" x="86" y="74" text-anchor="middle">r</text>'
    + [[164, 40], [252, 40], [164, 124], [252, 124]].map(([x, y]) => `<circle class="p" cx="${x}" cy="${y}" r="38"/>`).join("")
    + '<text class="gras" x="136" y="86" text-anchor="middle">=</text><text class="petit" x="64" y="146" text-anchor="middle">la sphère</text>',
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  plein1: {
    accroche: [
      "Deux jardins sont entourés chacun par 16 m de clôture, pas un de plus.",
      "Le jardin A est un carré de 4 m de côté. Le jardin B est une longue bande de 7 m sur 1 m.",
      "Lequel a le plus de gazon à tondre ?",
    ],
    figure: {
      type: "grille", de: [0, 0], colonnes: 12, lignes: 4,
      zones: [{ x: 0, y: 0, largeur: 4, hauteur: 4, classe: "q", texte: "A" }, { x: 5, y: 0, largeur: 7, hauteur: 1, classe: "q", texte: "B" }],
      alt: "Sur un quadrillage, deux jardins : A est un carré de 4 carreaux de côté, B est une bande de 7 carreaux sur 1.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Aucun : même clôture, donc même gazon" },
        { id: "b", texte: "Le jardin A, le carré" },
        { id: "c", texte: "Le jardin B, la bande : elle est plus longue" },
      ],
      bonne: "b",
      relectures: {
        a: "Les deux clôtures ont bien la même longueur. Mais la clôture mesure le bord, pas l'intérieur : le carré contient 16 carrés de gazon, la bande seulement 7.",
        b: "Gagné. Avec la même clôture, le carré contient 16 carrés de gazon de 1 m de côté, la bande seulement 7.",
        c: "La bande est plus longue, mais elle est très étroite : 1 m de large seulement. Elle ne contient que 7 carrés de gazon, contre 16 pour le carré.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la clôture",
        figure: {
          type: "grille", de: [0, 0], colonnes: 12, lignes: 4,
          zones: [{ x: 0, y: 0, largeur: 4, hauteur: 4, classe: "q", texte: "A" }, { x: 5, y: 0, largeur: 7, hauteur: 1, classe: "q", texte: "B" }],
          segments: [
            { de: [0, 0], a: [4, 0], classe: "t-rouge" }, { de: [4, 0], a: [4, 4], classe: "t-rouge" }, { de: [4, 4], a: [0, 4], classe: "t-rouge" }, { de: [0, 4], a: [0, 0], classe: "t-rouge" },
            { de: [5, 0], a: [12, 0], classe: "t-rouge" }, { de: [12, 0], a: [12, 1], classe: "t-rouge" }, { de: [12, 1], a: [5, 1], classe: "t-rouge" }, { de: [5, 1], a: [5, 0], classe: "t-rouge" },
          ],
          alt: "Les deux jardins, avec leur clôture tracée en rouge tout autour.",
        },
        texte: "On fait le tour en comptant les mètres. Le carré : 4 + 4 + 4 + 4 = 16 m. La bande : 7 + 1 + 7 + 1 = 16 m. La clôture a bien la même longueur.",
      },
      {
        bouton: "Poser le gazon",
        figure: {
          type: "grille", de: [0, 0], colonnes: 12, lignes: 4,
          zones: [{ x: 0, y: 0, largeur: 4, hauteur: 4, classe: "p", texte: "16 carrés" }, { x: 5, y: 0, largeur: 7, hauteur: 1, classe: "p", texte: "7 carrés" }],
          alt: "Les deux jardins couverts de carrés de gazon : 16 carrés dans le jardin A, 7 dans le jardin B.",
        },
        texte: "Le gazon se pose en carrés de 1 m de côté. Le carré en prend 4 rangées de 4 : 16. La bande n'en prend qu'une rangée de 7. Même tour, mais plus de deux fois moins de gazon.",
      },
    ],
    aRefaire: "Noue une ficelle en boucle et pose-la sur une feuille à carreaux. Donne-lui la forme d'un carré, puis d'un rectangle très allongé. Le tour ne change pas : c'est la même ficelle. Compte les carreaux à l'intérieur à chaque fois.",
    defis: [
      {
        type: "nombre",
        consigne: "Un enclos rectangulaire mesure 6 m de long et 4 m de large. Combien de mètres de clôture faut-il pour en faire le tour ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 6, lignes: 4,
          zones: [{ x: 0, y: 0, largeur: 6, hauteur: 4, classe: "q" }],
          alt: "Un rectangle de 6 carreaux de long et 4 carreaux de large.",
        },
        attendu: 20,
        unite: "m",
        reussi: "Oui : 6 + 4 + 6 + 4 = 20 m de clôture.",
        rate: "Suis le bord du doigt, un côté après l'autre, et ajoute les quatre longueurs.",
        indices: {
          "24": "24, c'est le nombre de carreaux à l'intérieur : 6 × 4. La clôture, elle, suit le bord. Ajoute les quatre côtés.",
          "10": "Tu as compté une longueur et une largeur : cela fait la moitié du tour. Il reste deux côtés.",
        },
      },
      {
        type: "ranger",
        consigne: "Ces trois enclos ont tous 12 m de clôture. Range-les, de celui qui a le moins de gazon à celui qui en a le plus.",
        elements: [
          { id: "a", texte: "Un carré de 3 m de côté" },
          { id: "b", texte: "Un rectangle de 5 m sur 1 m" },
          { id: "c", texte: "Un rectangle de 4 m sur 2 m" },
        ],
        ordre: ["b", "c", "a"],
        reussi: "Oui : 5 carrés de gazon, puis 8, puis 9. Avec la même clôture, plus l'enclos est étroit, moins il contient de gazon.",
        rate: "Pas tout à fait. Pour chaque enclos, compte les carrés de 1 m de côté qu'il contient : le nombre de rangées, fois le nombre de carrés par rangée.",
      },
      {
        type: "choix",
        consigne: "Le terrain A est une bande de 10 m sur 1 m. Le terrain B est un carré de 4 m de côté. Compare leur clôture et leur gazon.",
        figure: {
          type: "grille", de: [0, 0], colonnes: 15, lignes: 4,
          zones: [{ x: 0, y: 0, largeur: 10, hauteur: 1, classe: "q", texte: "A" }, { x: 11, y: 0, largeur: 4, hauteur: 4, classe: "q", texte: "B" }],
          alt: "Sur un quadrillage, le terrain A est une bande de 10 carreaux sur 1, le terrain B un carré de 4 carreaux de côté.",
        },
        reponses: [
          { id: "a", texte: "A a plus de clôture et plus de gazon" },
          { id: "b", texte: "A a plus de clôture, B a plus de gazon" },
          { id: "c", texte: "B a plus de clôture et plus de gazon" },
        ],
        bonne: "b",
        relectures: {
          a: "A a bien la plus longue clôture : 22 m contre 16 m. Mais compte les carrés : A en contient 10, B en contient 16. Une longue clôture ne promet pas un grand gazon.",
          b: "Oui. Clôture : 22 m pour A, 16 m pour B. Gazon : 10 carrés pour A, 16 pour B. Le plus long tour n'entoure pas la plus grande surface.",
          c: "B a bien le plus de gazon : 16 carrés contre 10. Mais fais le tour de A : 10 + 1 + 10 + 1 = 22 m. C'est A qui demande le plus de clôture.",
        },
      },
    ],
    mots: [
      { mot: "Le périmètre", texte: "La longueur du tour d'une figure. On l'obtient en ajoutant tous les côtés. Il se mesure en mètres, comme une clôture." },
      { mot: "L'aire", texte: "La mesure de la surface, à l'intérieur du tour. Elle se compte en carrés : 1 m², un mètre carré, est un carré de 1 m de côté." },
      { mot: "Deux mesures différentes", texte: "Deux terrains peuvent avoir le même périmètre et pas du tout la même aire : 16 m de tour pour les deux jardins, mais 16 m² pour l'un et 7 m² pour l'autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein2: {
    accroche: [
      "Une affiche mesure 6 carreaux de large et 4 carreaux de haut : 24 carreaux en tout.",
      "On y peint un triangle. Sa base est tout le bas de l'affiche, et sa pointe touche le bord du haut.",
      "Quelle part de l'affiche le triangle recouvre-t-il ?",
    ],
    figure: affiche(4),
    pari: {
      reponses: [
        { id: "a", texte: "Moins de la moitié : il est tout pointu" },
        { id: "b", texte: "Ça dépend de l'endroit où est la pointe" },
        { id: "c", texte: "La moitié, exactement" },
      ],
      bonne: "c",
      relectures: {
        a: "Il est pointu en haut, mais large en bas. Quand on coupe l'affiche en deux rectangles, on voit que le triangle prend la moitié de chacun : 12 carreaux sur 24.",
        b: "On pourrait le croire. Mais quand la pointe glisse le long du bord du haut, ce que le triangle perd d'un côté, il le gagne de l'autre. Il recouvre toujours 12 carreaux sur 24.",
        c: "Gagné. Le triangle recouvre 12 carreaux sur 24 : la moitié de l'affiche, où que soit sa pointe sur le bord du haut.",
      },
    },
    gestes: [
      {
        bouton: "Descendre de la pointe",
        figure: affiche(4, { segments: [{ de: [4, 4], a: [4, 0], classe: "t-rouge" }] }, "Le même rectangle. Un trait rouge descend tout droit de la pointe du triangle jusqu'à sa base, et coupe le rectangle en deux."),
        texte: "On trace un trait bien droit, de la pointe jusqu'à la base : c'est la hauteur du triangle. L'affiche est coupée en deux rectangles : un de 4 carreaux de large, un de 2.",
      },
      {
        bouton: "Regarder chaque morceau",
        figure: affiche(4, {
          polygones: [{ points: [[0, 0], [4, 0], [4, 4]], classe: "p" }, { points: [[4, 0], [6, 0], [4, 4]], classe: "bleu" }],
          segments: [{ de: [4, 4], a: [4, 0], classe: "t" }],
        }, "Le rectangle coupé en deux. Dans chaque morceau, le triangle occupe une moitié, de part et d'autre d'une diagonale."),
        texte: "Dans chaque rectangle, le bord du triangle est une diagonale : elle le coupe en deux moitiés égales. À gauche, le triangle prend 8 carreaux sur 16. À droite, 4 sur 8. En tout : 12 carreaux sur 24.",
      },
      {
        bouton: "Déplacer la pointe",
        figure: affiche(1, { segments: [{ de: [1, 4], a: [1, 0], classe: "t-rouge" }] }, "Le même rectangle, avec un autre triangle : sa pointe est maintenant près du coin en haut à gauche. Un trait rouge descend de la pointe à la base."),
        texte: "La pointe glisse le long du haut. Les deux rectangles changent : 1 carreau de large et 5. Mais le triangle prend toujours la moitié de chacun : 2 + 10 = 12. On calcule donc 6 × 4 ÷ 2 = 12.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux : sur un rectangle de papier, trace un triangle dont la base est tout le bas et dont la pointe touche le haut. Découpe-le. Il reste deux chutes : retourne-les et pose-les sur le triangle. Elles le recouvrent exactement.",
    defis: [
      {
        type: "nombre",
        consigne: "Ce triangle tient dans un rectangle de 8 carreaux de large et 5 carreaux de haut. Combien de carreaux recouvre-t-il ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 8, lignes: 5,
          zones: [{ x: 0, y: 0, largeur: 8, hauteur: 5, classe: "q" }],
          polygones: [{ points: [[0, 0], [8, 0], [3, 5]], classe: "p" }],
          alt: "Un rectangle de 8 carreaux sur 5. Un triangle a pour base le bas du rectangle, et sa pointe touche le bord du haut.",
        },
        attendu: 20,
        unite: "carreaux",
        reussi: "Oui : le rectangle compte 8 × 5 = 40 carreaux, et le triangle en recouvre la moitié, 20.",
        rate: "Compte d'abord les carreaux du rectangle entier. Quelle part le triangle en prend-il ?",
        indices: {
          "40": "40, c'est le rectangle entier : 8 × 5. Le triangle n'en recouvre qu'une part. Laquelle ?",
          "13": "Tu as ajouté 8 et 5. Les carreaux d'un rectangle se comptent en multipliant : 8 rangées de 5.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tous les triangles qui recouvrent exactement 6 carreaux.",
        elements: [
          { id: "a", texte: "Base de 4 carreaux, hauteur de 3 carreaux" },
          { id: "b", texte: "Base de 6 carreaux, hauteur de 1 carreau" },
          { id: "c", texte: "Base de 6 carreaux, hauteur de 2 carreaux" },
          { id: "d", texte: "Base de 3 carreaux, hauteur de 2 carreaux" },
          { id: "e", texte: "Base de 12 carreaux, hauteur de 1 carreau" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : 4 × 3 ÷ 2, 6 × 2 ÷ 2 et 12 × 1 ÷ 2 font 6. Les deux autres ne recouvrent que 3 carreaux.",
        rate: "Pour chaque triangle, pense au rectangle qui l'entoure : base × hauteur. Le triangle en prend la moitié. N'oublie pas de diviser par 2.",
      },
      {
        type: "choix",
        consigne: "Trois triangles ont la même base de 4 carreaux et la même hauteur de 3 carreaux. Seule la pointe change de place. Lequel recouvre le plus de carreaux ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 14, lignes: 3,
          polygones: [
            { points: [[0, 0], [4, 0], [0, 3]], classe: "p" },
            { points: [[5, 0], [9, 0], [7, 3]], classe: "p" },
            { points: [[10, 0], [14, 0], [13, 3]], classe: "p" },
          ],
          points: [{ x: 0, y: 3, texte: "A" }, { x: 7, y: 3, texte: "B" }, { x: 13, y: 3, texte: "C" }],
          alt: "Trois triangles de même base et de même hauteur. La pointe de A est au-dessus du coin gauche, celle de B au-dessus du milieu, celle de C presque au-dessus du coin droit.",
        },
        reponses: [
          { id: "a", texte: "Le triangle A, avec son angle droit" },
          { id: "b", texte: "Le triangle B, bien régulier" },
          { id: "c", texte: "Aucun : ils recouvrent tous 6 carreaux" },
        ],
        bonne: "c",
        relectures: {
          a: "A paraît plus massif, mais il tient dans le même rectangle de 4 carreaux sur 3 que les deux autres, et il en prend la moitié comme eux : 6 carreaux.",
          b: "B est le plus régulier, pas le plus grand. Les trois tiennent dans un rectangle de 4 carreaux sur 3 et en prennent la moitié : 6 carreaux chacun.",
          c: "Oui. Même base, même hauteur : chacun prend la moitié d'un rectangle de 4 carreaux sur 3, soit 4 × 3 ÷ 2 = 6 carreaux. La place de la pointe ne change rien.",
        },
      },
    ],
    mots: [
      { mot: "La base et la hauteur", texte: "La base est un côté du triangle. La hauteur descend tout droit de la pointe d'en face jusqu'à la base : elle fait un angle droit avec elle." },
      { mot: "Un demi-rectangle", texte: "Un triangle occupe la moitié du rectangle qui l'entoure : celui qui a la même base et la même hauteur que lui." },
      { mot: "L'aire d'un triangle", texte: "base × hauteur ÷ 2. Pour une base de 6 carreaux et une hauteur de 4 carreaux : 6 × 4 ÷ 2 = 12 carreaux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein3: {
    accroche: [
      "Une grosse roue mesure 1 m de haut. On fait une marque de peinture rouge tout en bas du pneu.",
      "On fait rouler la roue tout droit, sans glisser. On s'arrête quand la marque retouche le sol : la roue a fait un tour.",
      "De combien la roue a-t-elle avancé ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "Une roue posée sur le sol, haute de 1 mètre. Une marque rouge est peinte en bas, là où elle touche le sol. Un point d'interrogation plus loin sur le sol.",
      svg: SOL + roue(50) + `
        <circle class="rouge" cx="50" cy="118" r="5"/>
        <line class="t fin" x1="104" y1="46" x2="104" y2="118"/>
        <line class="t fin" x1="98" y1="46" x2="110" y2="46"/>
        <text class="gras" x="114" y="87">1 m</text>
        <text class="gras rouge" x="240" y="108" text-anchor="middle">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "D'un peu plus de 3 m" },
        { id: "b", texte: "De 2 m" },
        { id: "c", texte: "De 1 m, comme sa hauteur" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En un tour, la roue déroule tout son bord sur le sol : un peu plus de trois fois sa hauteur, 3,14 m environ.",
        b: "2 m, c'est un aller et retour à travers la roue, tout droit. Le bord, lui, fait le tour par l'extérieur : c'est plus long. Il mesure 3,14 m environ.",
        c: "1 m, c'est la roue traversée tout droit. Mais c'est son bord qui se déroule sur le sol, et il fait le tour par l'extérieur : 3,14 m environ.",
      },
    },
    gestes: [
      {
        bouton: "Faire rouler la roue",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Le sol est gradué en mètres. La roue a fait un tour : sa marque rouge retouche le sol un peu après la graduation des 3 mètres. Le chemin parcouru est tracé en rouge.",
          svg: SOL + roue(40, "d") + roue(266.2) + `
            <line class="t t-rouge epais" x1="40" y1="118" x2="266.2" y2="118"/>
            <line class="t" x1="40" y1="112" x2="40" y2="126"/>
            <line class="t" x1="112" y1="112" x2="112" y2="126"/>
            <line class="t" x1="184" y1="112" x2="184" y2="126"/>
            <line class="t" x1="256" y1="112" x2="256" y2="126"/>
            <circle class="rouge" cx="266.2" cy="118" r="5"/>
            <text x="40" y="141" text-anchor="middle">0</text>
            <text x="112" y="141" text-anchor="middle">1 m</text>
            <text x="184" y="141" text-anchor="middle">2 m</text>
            <text x="256" y="141" text-anchor="middle">3 m</text>`,
        },
        texte: "La roue fait un tour complet. La marque rouge retouche le sol un peu après les 3 m : à 3,14 m environ. C'est la longueur du bord de la roue, déroulé sur le sol.",
      },
      {
        bouton: "Comparer avec la hauteur",
        figure: {
          type: "dessin",
          vue: [320, 84],
          alt: "Le chemin parcouru, découpé en morceaux : trois morceaux longs comme la hauteur de la roue, puis un petit bout rouge.",
          svg: `
            <rect class="q" x="40" y="18" width="72" height="26"/>
            <rect class="c" x="112" y="18" width="72" height="26"/>
            <rect class="q" x="184" y="18" width="72" height="26"/>
            <rect class="rouge" x="256" y="18" width="10.2" height="26"/>
            <rect class="t" x="40" y="18" width="226.2" height="26"/>
            <text class="gras" x="76" y="36" text-anchor="middle">1</text>
            <text class="gras" x="148" y="36" text-anchor="middle">2</text>
            <text class="gras" x="220" y="36" text-anchor="middle">3</text>
            <text class="petit" x="40" y="66">trois hauteurs de roue</text>
            <text class="petit rouge" x="300" y="66" text-anchor="end">et un petit bout</text>`,
        },
        texte: "Dans ce chemin, la hauteur de la roue tient trois fois, et il reste un petit bout. Le tour de la roue, c'est trois hauteurs et un petit bout.",
      },
      {
        bouton: "Essayer d'autres ronds",
        figure: {
          type: "tableau",
          entetes: ["Le rond", "Sa largeur", "Son tour"],
          lignes: [["La roue", "1 m", "3,14 m"], ["Une assiette", "20 cm", "62,8 cm"], ["Un couvercle", "10 cm", "31,4 cm"]],
          alt: "Un tableau de trois ronds avec leur largeur et leur tour : la roue, 1 mètre et 3,14 mètres ; une assiette, 20 centimètres et 62,8 ; un couvercle, 10 centimètres et 31,4.",
        },
        texte: "On mesure d'autres ronds, grands ou petits. À chaque fois, le tour vaut environ 3,14 fois la largeur. Toujours le même nombre, quelle que soit la taille du rond.",
      },
    ],
    aRefaire: "Colle un petit bout de ruban adhésif sur le bord d'un couvercle rond. Fais rouler le couvercle d'un tour complet le long d'une règle, sans glisser, et note le chemin parcouru. Divise ce chemin par la largeur du couvercle : tu dois tomber près de 3,14.",
    defis: [
      {
        type: "choix",
        consigne: "Un plat rond mesure 30 cm de large. Sans poser de calcul : combien mesure son tour, à peu près ?",
        reponses: [
          { id: "a", texte: "30 cm" },
          { id: "b", texte: "60 cm" },
          { id: "c", texte: "Un peu plus de 90 cm" },
        ],
        bonne: "c",
        relectures: {
          a: "30 cm, c'est le plat traversé tout droit. Le tour passe par l'extérieur : il vaut trois largeurs, et un petit bout.",
          b: "Deux largeurs, ce n'est pas assez pour faire le tour : il en faut trois, et un petit bout.",
          c: "Oui : trois largeurs font 90 cm, et il faut ajouter le petit bout. Le tour mesure 94 cm environ.",
        },
      },
      {
        type: "nombre",
        consigne: "La roue d'un vélo d'enfant mesure 50 cm de haut. De combien de centimètres le vélo avance-t-il quand la roue fait un tour ? Compte 3,14 fois la hauteur.",
        attendu: 157,
        tolerance: 0.5,
        unite: "cm",
        reussi: "Oui : 50 × 3,14 = 157 cm. À chaque tour de roue, le vélo avance d'un peu plus d'un mètre et demi.",
        rate: "En un tour, la roue déroule son bord sur le sol. Multiplie sa hauteur par 3,14.",
        indices: {
          "150": "Tu as compté trois hauteurs. Il manque le petit bout : multiplie par 3,14, pas par 3.",
          "100": "Deux hauteurs ne suffisent pas pour faire le tour. Multiplie la hauteur par 3,14.",
          "53.14": "Tu as ajouté 3,14. Le tour vaut 3,14 FOIS la hauteur : il faut multiplier.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "Le tour d'un rond vaut un peu plus de 3 fois sa largeur" },
          { id: "b", texte: "Pour une roue géante, le tour vaut plus de 4 fois la largeur" },
          { id: "c", texte: "Si la largeur d'un rond double, son tour double aussi" },
          { id: "d", texte: "Le tour d'un rond vaut exactement 3 fois sa largeur" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Petit ou géant, un rond a toujours un tour d'environ 3,14 fois sa largeur : ni 3 tout rond, ni 4. Et si la largeur double, le tour double.",
        rate: "Attention au piège : le nombre 3,14 ne dépend pas de la taille du rond. Et 3,14, ce n'est pas 3 tout rond.",
      },
    ],
    mots: [
      { mot: "Le diamètre", texte: "La largeur d'un cercle : la distance d'un bord à l'autre, en passant par le centre. Pour une roue debout, c'est sa hauteur." },
      { mot: "Le nombre π", texte: "Il se lit « pi ». Il vaut environ 3,14 : un peu plus que 3. C'est le même pour tous les cercles, petits ou grands." },
      { mot: "Le tour d'un cercle", texte: "Il vaut π fois le diamètre : trois diamètres, et un petit bout. Pour un diamètre de 1 m, le tour mesure 3,14 m environ." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein4: {
    accroche: [
      "Une petite pizza ronde, de 20 cm de large, est coupée en 8 parts égales.",
      "On range les parts en une seule file, bien serrées : une pointe vers le haut, la suivante pointe vers le bas, et ainsi de suite.",
      "À quoi ressemble la file ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 160],
      alt: "Une pizza ronde coupée en 8 parts égales. La moitié du haut est foncée, la moitié du bas est claire.",
      svg: `
        <path class="p" d="M100 72A60 60 0 0 1 220 72Z"/>
        <path class="q" d="M100 72A60 60 0 0 0 220 72Z"/>
        <circle class="t" cx="160" cy="72" r="60"/>
        <line class="t fin" x1="100" y1="72" x2="220" y2="72"/>
        <line class="t fin" x1="160" y1="12" x2="160" y2="132"/>
        <line class="t fin" x1="117.6" y1="29.6" x2="202.4" y2="114.4"/>
        <line class="t fin" x1="202.4" y1="29.6" x2="117.6" y2="114.4"/>
        <text class="petit" x="160" y="150" text-anchor="middle">20 cm de large</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "À un zigzag plein de trous" },
        { id: "b", texte: "À une bande presque rectangulaire" },
        { id: "c", texte: "À un grand triangle" },
      ],
      bonne: "b",
      relectures: {
        a: "Les parts ont toutes la même forme. Quand on en retourne une sur deux, leurs bords droits se collent sans laisser de trou. Seules les croûtes ondulent, en haut et en bas.",
        b: "Gagné. Les bords droits se collent deux à deux, les croûtes s'alignent en haut et en bas : on obtient une bande presque rectangulaire.",
        c: "Une part seule ressemble à un triangle. Mais la suivante est retournée, pointe en bas, et vient se loger contre elle. De part en part, on obtient une bande, pas une pointe.",
      },
    },
    gestes: [
      {
        bouton: "Ranger les 8 parts",
        figure: {
          type: "dessin",
          vue: [320, 110],
          alt: "Les 8 parts rangées en file, une pointe en haut, une pointe en bas. Elles forment une bande penchée, dont le haut et le bas ondulent.",
          svg: bande(8, 66.3, 22),
        },
        texte: "Les bords droits se collent deux à deux. On obtient une bande un peu penchée, dont le haut et le bas ondulent : ce sont les croûtes. La moitié des croûtes est en bas, l'autre moitié en haut.",
      },
      {
        bouton: "Recouper en 16 parts",
        figure: {
          type: "dessin",
          vue: [320, 110],
          alt: "La même pizza coupée en 16 parts plus fines, rangées de la même façon. La bande est moins penchée, ses bords ondulent moins : elle ressemble davantage à un rectangle.",
          svg: bande(16, 57.6, 22),
        },
        texte: "Avec 16 parts plus fines, les bords ondulent moins et la bande se redresse. Plus les parts sont fines, plus elle ressemble à un rectangle. C'est toujours la même pizza : elle couvre la même surface.",
      },
      {
        bouton: "Mesurer la bande",
        figure: {
          type: "dessin",
          vue: [320, 132],
          alt: "La bande de 16 parts, avec ses mesures : 10 centimètres de haut, et 31,4 centimètres de long, la moitié du tour de la pizza.",
          svg: bande(16, 29.7, 22) + `
            <line class="t fin" x1="256" y1="22" x2="256" y2="90.7"/>
            <text class="gras" x="264" y="61">10 cm</text>
            <line class="t fin" x1="16" y1="102" x2="248" y2="102"/>
            <text class="gras" x="132" y="121" text-anchor="middle">31,4 cm : la moitié du tour</text>`,
        },
        texte: "La hauteur de la bande, c'est une part : du centre au bord, 10 cm. Sa longueur, c'est la moitié des croûtes, donc la moitié du tour : 3,14 × 20 ÷ 2 = 31,4 cm. La pizza couvre donc 31,4 × 10 = 314 cm² environ.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux : trace un rond sur du papier en suivant le bord d'un bol, découpe-le, puis coupe-le en 8 parts comme une pizza. Range les parts tête-bêche sur la table. Recommence avec 16 parts.",
    defis: [
      {
        type: "choix",
        consigne: "On coupe une tarte ronde en parts très fines et on les range de la même façon. Quelle est la hauteur de la bande obtenue ?",
        reponses: [
          { id: "a", texte: "La largeur entière de la tarte" },
          { id: "b", texte: "La distance du centre au bord de la tarte" },
          { id: "c", texte: "Le tour de la tarte" },
        ],
        bonne: "b",
        relectures: {
          a: "Une part ne traverse pas toute la tarte : elle va de la pointe, au centre, jusqu'à la croûte, au bord. C'est la moitié de la largeur.",
          b: "Oui. Chaque part va du centre au bord, et la bande est haute comme une part.",
          c: "Le tour, c'est la croûte : elle se retrouve le long de la bande, moitié en haut, moitié en bas. La hauteur, elle, est celle d'une part.",
        },
      },
      {
        type: "nombre",
        consigne: "Un sous-verre rond mesure 5 cm du centre au bord. La moitié de son tour mesure 15,7 cm. Quelle surface couvre-t-il, en centimètres carrés ?",
        attendu: 78.5,
        tolerance: 0.05,
        unite: "cm²",
        reussi: "Oui : la bande mesure 15,7 cm de long et 5 cm de haut. 15,7 × 5 = 78,5 cm².",
        rate: "Imagine le sous-verre découpé en parts fines et rangé en bande. Quelle est sa longueur ? Sa hauteur ? Multiplie l'une par l'autre.",
        indices: {
          "157": "C'est deux fois trop. La bande a pour longueur la moitié du tour, 15,7 cm, et pour hauteur la distance du centre au bord, 5 cm.",
          "20.7": "Tu as ajouté les deux mesures. La surface d'un rectangle se trouve en multipliant sa longueur par sa hauteur.",
        },
      },
      {
        type: "choix",
        consigne: "Une pizza qui mesure 10 cm du centre au bord couvre 314 cm². Une autre mesure le double : 20 cm du centre au bord. Quelle surface couvre-t-elle ?",
        reponses: [
          { id: "a", texte: "Le double : 628 cm²" },
          { id: "b", texte: "Le triple : 942 cm²" },
          { id: "c", texte: "Le quadruple : 1 256 cm²" },
        ],
        bonne: "c",
        relectures: {
          a: "La bande de la grande pizza est deux fois plus longue, 62,8 cm, mais elle est aussi deux fois plus haute, 20 cm. Deux fois deux : elle couvre quatre fois plus.",
          b: "Regarde la bande de la grande pizza : sa longueur double, 62,8 cm, et sa hauteur double aussi, 20 cm. Multiplie l'une par l'autre.",
          c: "Oui. La bande est deux fois plus longue et deux fois plus haute : 62,8 × 20 = 1 256 cm², quatre fois plus que la petite.",
        },
      },
    ],
    mots: [
      { mot: "Le rayon", texte: "La distance du centre d'un disque à son bord : la moitié du diamètre. On le note r. C'est la longueur d'une part de pizza." },
      { mot: "Presque un rectangle", texte: "Les parts d'un disque, rangées tête-bêche, forment presque un rectangle. Sa longueur est la moitié du tour, π × r. Sa hauteur est le rayon, r." },
      { mot: "L'aire d'un disque", texte: "Longueur fois hauteur : π × r × r. Pour un rayon de 10 cm : 3,14 × 10 × 10 = 314 cm² environ." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein5: {
    accroche: [
      "Une boîte en carton, vide. Elle mesure 4 cubes de long, 3 cubes de large et 2 cubes de haut.",
      "On veut la remplir de petits cubes, bien rangés, sans laisser de vide.",
      "Combien de cubes faut-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Une boîte vide en forme de pavé : 4 cubes de long, 3 cubes de large, 2 cubes de haut. Un petit cube est posé à côté.",
      svg: pave(4, 3, 2, { traits: "aucun" }) + pave(1, 1, 1, { x: 16, y: 140, u: 30, traits: "aucun" }) + `
        <text x="130" y="158" text-anchor="middle">4 cubes</text>
        <text x="224" y="142">3 cubes</text>
        <text x="246" y="84">2 cubes</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "24 cubes" },
        { id: "b", texte: "9 cubes" },
        { id: "c", texte: "12 cubes" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Un étage compte 4 × 3 = 12 cubes, et il y a 2 étages : 24 cubes.",
        b: "9, c'est 4 + 3 + 2 : les trois mesures mises bout à bout. Mais les cubes remplissent tout l'intérieur : 12 par étage, sur 2 étages, soit 24.",
        c: "12, c'est le fond de la boîte : un seul étage. Il reste de la place au-dessus pour un deuxième étage de 12. En tout : 24 cubes.",
      },
    },
    gestes: [
      {
        bouton: "Remplir le fond",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "Le premier étage de cubes : 3 rangées de 4 cubes, posées sur le fond de la boîte.",
          svg: pave(4, 3, 1) + `
            <text x="130" y="158" text-anchor="middle">un étage : 12 cubes</text>`,
        },
        texte: "Sur le fond, on range 3 rangées de 4 cubes : 12 cubes. C'est le premier étage. La boîte n'est remplie qu'à moitié.",
      },
      {
        bouton: "Poser le deuxième étage",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "La boîte pleine : deux étages de 12 cubes l'un sur l'autre.",
          svg: pave(4, 3, 2) + `
            <text x="130" y="158" text-anchor="middle">2 étages de 12 : 24 cubes</text>`,
        },
        texte: "Le deuxième étage est pareil : encore 12 cubes. 2 étages de 12 cubes font 24 cubes. En un seul calcul : 4 × 3 × 2 = 24.",
      },
    ],
    aRefaire: "Avec des morceaux de sucre ou des cubes de jeu, construis un pavé de 3 cubes de long, 2 de large et 3 étages de haut. Compte les cubes d'un étage, multiplie par le nombre d'étages, puis vérifie en comptant tous les cubes un par un.",
    defis: [
      {
        type: "nombre",
        consigne: "Ce pavé est fait de petits cubes : 5 de long, 2 de large, et 3 étages. Combien de cubes compte-t-il en tout, avec ceux qu'on ne voit pas ?",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "Un pavé de petits cubes : 5 cubes de long, 2 cubes de large, 3 étages de haut.",
          svg: pave(5, 2, 3, { x: 60, y: 150 }),
        },
        attendu: 30,
        unite: "cubes",
        reussi: "Oui : un étage compte 5 × 2 = 10 cubes, et il y a 3 étages. 10 × 3 = 30 cubes.",
        rate: "Compte d'abord les cubes d'un seul étage, puis le nombre d'étages.",
        indices: {
          "10": "10, c'est un seul étage : 5 × 2. Il y en a 3, l'un sur l'autre.",
          "31": "Tu as compté les carrés dessinés sur les trois faces. Des cubes sont cachés à l'intérieur : compte un étage, puis multiplie par le nombre d'étages.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les boîtes qui contiennent exactement 36 cubes.",
        elements: [
          { id: "a", texte: "6 cubes de long, 3 de large, 2 de haut" },
          { id: "b", texte: "4 cubes de long, 4 de large, 2 de haut" },
          { id: "c", texte: "9 cubes de long, 2 de large, 2 de haut" },
          { id: "d", texte: "12 cubes de long, 12 de large, 12 de haut" },
          { id: "e", texte: "12 cubes de long, 3 de large, 1 de haut" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : 6 × 3 × 2, 9 × 2 × 2 et 12 × 3 × 1 font 36. La boîte de 4 sur 4 sur 2 en contient 32, et le grand cube de 12 de côté en contient 1 728.",
        rate: "Pour chaque boîte, multiplie les trois mesures : les cubes d'un étage, fois le nombre d'étages. Attention : on multiplie, on n'ajoute pas.",
      },
      {
        type: "choix",
        consigne: "La boîte A est haute et étroite : 2 cubes de long, 2 de large, 6 de haut. La boîte B est plus basse : 3 de long, 3 de large, 3 de haut. Laquelle contient le plus de cubes ?",
        reponses: [
          { id: "a", texte: "La boîte A : elle est deux fois plus haute" },
          { id: "b", texte: "La boîte B" },
          { id: "c", texte: "Aucune : elles en contiennent autant" },
        ],
        bonne: "b",
        relectures: {
          a: "A est bien la plus haute, mais ses étages sont petits : 2 × 2 = 4 cubes. 6 étages de 4 font 24 cubes. B a 3 étages de 9 cubes : 27.",
          b: "Oui. A : 6 étages de 4 cubes, soit 24. B : 3 étages de 9 cubes, soit 27. La plus haute n'est pas celle qui contient le plus.",
          c: "Presque, mais pas tout à fait. A : 2 × 2 × 6 = 24 cubes. B : 3 × 3 × 3 = 27 cubes.",
        },
      },
    ],
    mots: [
      { mot: "Le pavé", texte: "Une boîte dont toutes les faces sont des rectangles. Il a une longueur, une largeur et une hauteur." },
      { mot: "Le volume", texte: "La place qu'un objet occupe, ou ce qu'une boîte peut contenir. Il se compte en cubes : 1 cm³, un centimètre cube, est un cube de 1 cm de côté." },
      { mot: "Le volume d'un pavé", texte: "On compte les cubes d'un étage, puis on multiplie par le nombre d'étages : longueur × largeur × hauteur. Ici, 4 × 3 × 2 = 24." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein6: {
    accroche: [
      "Une bouteille d'eau de 1 litre, pleine. À côté, une boîte vide en forme de cube : à l'intérieur, elle mesure 10 cm de côté.",
      "On verse toute la bouteille dans le cube.",
      "Que se passe-t-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Une bouteille haute et étroite, pleine d'eau, à côté d'un cube vide, plus bas et plus large, de 10 centimètres de côté.",
      svg: `
        <path class="eau" d="M52 62q0-12 10-18v-14h16v14q10 6 10 18v84h-36Z"/>
        <path class="t" d="M52 62q0-12 10-18v-14h16v14q10 6 10 18v84h-36Z"/>
        <rect class="e" x="60" y="22" width="20" height="8" rx="2"/>
        <text class="petit" x="70" y="163" text-anchor="middle">1 litre</text>` + pave(1, 1, 1, { x: 150, y: 146, u: 66, traits: "aucun" }) + `
        <rect class="c" x="150" y="80" width="66" height="66"/>
        <text class="petit" x="183" y="163" text-anchor="middle">10 cm</text>
        <text class="petit" x="254" y="118">10 cm</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "L'eau déborde : le cube est trop petit" },
        { id: "b", texte: "Le cube n'est rempli qu'à moitié" },
        { id: "c", texte: "Le cube est plein, juste à ras bord" },
      ],
      bonne: "c",
      relectures: {
        a: "La bouteille est haute, alors elle semble contenir beaucoup. Mais elle est étroite. Le cube est plus bas et bien plus large : il contient exactement 1 litre, et rien ne déborde.",
        b: "Le cube paraît gros à côté de la bouteille, mais 10 cm de côté, c'est juste ce qu'il faut pour 1 litre. L'eau arrive exactement à ras bord.",
        c: "Gagné. Un cube de 10 cm de côté contient exactement 1 litre.",
      },
    },
    gestes: [
      {
        bouton: "Verser la bouteille",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "La bouteille est vide. Le cube est plein d'eau, exactement jusqu'au bord.",
          svg: `
            <path class="c" d="M52 62q0-12 10-18v-14h16v14q10 6 10 18v84h-36Z"/>
            <text class="petit doux" x="70" y="163" text-anchor="middle">vide</text>` + pave(1, 1, 1, { x: 150, y: 146, u: 66, traits: "aucun" }) + `
            <rect class="eau" x="150" y="80" width="66" height="66"/>
            <rect class="t" x="150" y="80" width="66" height="66"/>
            <polygon class="eau" points="150,80 216,80 249,56.9 183,56.9"/>
            <polygon class="t" points="150,80 216,80 249,56.9 183,56.9"/>
            <text class="gras" x="183" y="118" text-anchor="middle">1 litre</text>
            <text class="petit" x="183" y="163" text-anchor="middle">10 cm de côté</text>`,
        },
        texte: "L'eau change de forme, pas de quantité. Elle remplit le cube exactement, jusqu'au bord. Un cube de 10 cm de côté contient 1 litre.",
      },
      {
        bouton: "Remplir un cube géant",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "Un grand cube de 1 mètre de côté. Sa face de devant est quadrillée : 10 cubes de 1 litre sur chaque bord. Un seul de ces cubes est colorié en rouge, dans un coin.",
          svg: pave(10, 10, 10, { x: 60, y: 160, u: 11, traits: "devant" }) + `
            <rect class="rouge" x="60" y="149" width="11" height="11"/>
            <text x="115" y="178" text-anchor="middle">1 m</text>
            <text x="52" y="110" text-anchor="end">1 m</text>
            <text class="petit rouge" x="232" y="158">1 litre</text>
            <text class="petit rouge" x="232" y="171">(en rouge)</text>`,
        },
        texte: "Voici un cube géant de 1 m de côté. Le long d'un bord, il y a la place pour 10 cubes de 1 litre. Un étage en contient 10 × 10 = 100, et il y a 10 étages : 1 000 cubes. Le cube géant contient 1 000 litres.",
      },
    ],
    aRefaire: "Au-dessus de l'évier, remplis d'eau une bouteille de 1 litre. Verse-la dans un saladier, puis dans une casserole. L'eau prend à chaque fois une autre forme, et monte plus ou moins haut. La quantité ne change pas : c'est toujours 1 litre.",
    defis: [
      {
        type: "nombre",
        consigne: "Un bac mesure 20 cm de long, 10 cm de large et 10 cm de haut. Combien de litres contient-il, plein à ras bord ?",
        figure: {
          type: "dessin",
          vue: [300, 150],
          alt: "Un bac en forme de pavé : 20 centimètres de long, 10 centimètres de large, 10 centimètres de haut.",
          svg: pave(2, 1, 1, { x: 60, y: 118, u: 62, traits: "aucun" }) + `
            <text x="122" y="137" text-anchor="middle">20 cm</text>
            <text x="52" y="92" text-anchor="end">10 cm</text>
            <text x="212" y="124">10 cm</text>`,
        },
        attendu: 2,
        unite: "litres",
        reussi: "Oui : deux cubes de 10 cm de côté tiennent côte à côte dans ce bac. Deux cubes, donc 2 litres.",
        rate: "Imagine des cubes de 10 cm de côté rangés dans le bac. Combien en tient-il ? Chacun contient 1 litre.",
        indices: {
          "40": "Tu as ajouté les trois mesures. Cherche plutôt combien de cubes de 10 cm de côté tiennent dans le bac.",
          "2000": "2 000, c'est le nombre de petits cubes de 1 cm de côté. Ici, on compte en cubes de 10 cm de côté : ce sont eux qui contiennent 1 litre.",
        },
      },
      {
        type: "choix",
        consigne: "Une citerne a la taille de deux cubes géants de 1 m de côté. Combien de litres contient-elle ?",
        reponses: [
          { id: "a", texte: "20 litres" },
          { id: "b", texte: "200 litres" },
          { id: "c", texte: "2 000 litres" },
        ],
        bonne: "c",
        relectures: {
          a: "1 m, c'est bien 10 fois 10 cm. Mais le cube géant est 10 fois plus long, 10 fois plus large et 10 fois plus haut : il contient 1 000 litres, pas 10.",
          b: "100, c'est un seul étage de cubes de 1 litre dans un cube géant. Il y a 10 étages : 1 000 litres par cube géant.",
          c: "Oui : 1 000 litres par cube géant de 1 m de côté, donc 2 000 litres pour deux.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche tout ce qui contient exactement 1 litre.",
        elements: [
          { id: "a", texte: "Un cube de 10 cm de côté" },
          { id: "b", texte: "Une boîte de 20 cm sur 10 cm sur 5 cm" },
          { id: "c", texte: "Un cube de 1 m de côté" },
          { id: "d", texte: "Un cube de 20 cm de côté" },
          { id: "e", texte: "Une brique de lait de 1 litre" },
        ],
        bonnes: ["a", "b", "e"],
        reussi: "Oui. La boîte de 20 cm sur 10 cm sur 5 cm, c'est le cube de 1 litre coupé en deux tranches posées bout à bout. La forme change, pas la contenance. Le cube de 20 cm de côté, lui, contient 8 litres.",
        rate: "Attention au piège : la forme ne dit pas la contenance. Coupe en pensée le cube de 10 cm de côté en deux tranches de 5 cm d'épaisseur. Et combien de ces cubes tiennent dans un cube de 20 cm de côté ?",
      },
    ],
    mots: [
      { mot: "Le litre", texte: "L'unité qui mesure ce que contient une bouteille, un seau, un réservoir. On l'écrit L." },
      { mot: "Le décimètre cube", texte: "Un cube de 1 dm de côté, c'est-à-dire de 10 cm de côté. On l'écrit 1 dm³. Il contient exactement 1 litre : 1 dm³ = 1 L." },
      { mot: "Le mètre cube", texte: "Un cube de 1 m de côté. On l'écrit 1 m³. Il faut 1 000 cubes de 1 dm³ pour le remplir : 1 m³ = 1 000 L." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Le collège (14 décembre 2026), pour le parcours de 4e : « Les volumes et l'agrandissement ».
  plein7: {
    accroche: [
      "Un cornet de glace en carton et un verre droit : même ouverture, même hauteur.",
      "Tu remplis le cornet de sable, à ras bord, et tu le verses dans le verre.",
      "Combien de cornets faut-il pour remplir le verre à ras bord ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 210],
      alt: "Un verre droit, vide, et un cornet pointe en bas, de même ouverture. Deux pointillés montrent qu'ils ont la même hauteur.",
      svg: MEME_HAUTEUR + verreDroit(110) + cornet(230)
        + `<text class="petit" x="110" y="196" text-anchor="middle">le verre</text><text class="petit" x="230" y="196" text-anchor="middle">le cornet</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un seul : même ouverture, même hauteur" },
        { id: "b", texte: "Deux : de profil, le cornet est la moitié du verre" },
        { id: "c", texte: "Trois" },
      ],
      bonne: "c",
      relectures: {
        a: "Même ouverture, même hauteur, mais le cornet se resserre jusqu'à sa pointe : il contient bien moins que le verre. Il faut trois cornets pour le remplir.",
        b: "De profil, le triangle est bien la moitié du rectangle. Mais le cornet se resserre dans tous les sens, pas seulement de profil : il contient moins que la moitié. Il faut trois cornets.",
        c: "Gagné. Trois cornets, exactement, remplissent le verre : le cornet contient le tiers du verre de même ouverture et de même hauteur.",
      },
    },
    gestes: [
      {
        bouton: "Verser les cornets",
        figure: {
          type: "film", vue: [320, 210], duree: 3000,
          images: APRES_K_CORNETS,
          legendes: ["le verre vide", "après 1 cornet", "après 2 cornets", "après 3 cornets"],
          alt: "Le verre se remplit de sable, un cornet après l'autre : au tiers, aux deux tiers, puis à ras bord après le troisième.",
        },
        texte: "Un cornet de sable monte au tiers du verre, deux aux deux tiers, trois à ras bord. Le cornet est un cône, le verre un cylindre de même base et de même hauteur : le cône contient exactement le tiers du cylindre.",
      },
      {
        bouton: "Passer aux pyramides",
        figure: {
          type: "dessin",
          vue: [320, 190],
          alt: "Un pavé droit à base carrée, et une pyramide de même base et de même hauteur, la pointe en haut, au-dessus du centre de sa base.",
          svg: pave(3, 3, 3, { x: 30, y: 160, u: 30, traits: "aucun" })
            + `<polygon class="q" points="180,160 270,160 315,128.5 225,128.5"/><polygon class="p" points="180,160 270,160 247.5,54.3"/><polygon class="c" points="270,160 315,128.5 247.5,54.3"/>`
            + `<text class="petit" x="95" y="182" text-anchor="middle">le pavé droit</text><text class="petit" x="247" y="182" text-anchor="middle">la pyramide</text>`,
        },
        texte: "Une pyramide et un pavé droit de même base et de même hauteur : trois pyramides remplissent le pavé. Le tiers vaut pour toutes les formes qui finissent en pointe, cône ou pyramide : volume = aire de la base × hauteur ÷ 3.",
      },
      {
        bouton: "Calculer le volume du cornet",
        figure: {
          type: "tableau",
          entetes: ["", "le verre", "le cornet"],
          lignes: [["aire de la base", "≈ 28,3 cm²", "≈ 28,3 cm²"], ["hauteur", "12 cm", "12 cm"], ["volume", "≈ 339 cm³", "≈ 113 cm³"]],
          surligner: [[2, 2]],
          alt: "Un tableau. Le verre et le cornet ont la même base, environ 28,3 cm², et la même hauteur, 12 cm. Volume du verre : environ 339 cm³ ; du cornet : environ 113 cm³.",
        },
        texte: "Le cornet a une ouverture de 3 cm de rayon et 12 cm de haut. Aire de la base : π × 3 × 3 ≈ 28,3 cm². Le verre contient 28,3 × 12 ≈ 339 cm³ ; le cornet, le tiers : π × 3 × 3 × 12 ÷ 3 ≈ 113 cm³.",
      },
    ],
    aRefaire: "Roule une feuille en cornet, fixe-la avec du ruban adhésif et coupe-la aux ciseaux pour qu'elle ait la même ouverture et la même hauteur qu'un verre droit. Au-dessus de l'évier, remplis-la de riz ou de lentilles, à ras bord, et verse dans le verre. Combien de fois ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une pyramide a une base carrée de 6 m de côté, et une hauteur de 4 m. Quel est son volume, en mètres cubes ?",
        attendu: 48,
        unite: "m³",
        reussi: "Oui : l'aire de la base est 6 × 6 = 36 m², et 36 × 4 ÷ 3 = 48 m³. Le pavé droit de même base et de même hauteur en contiendrait trois fois plus, 144 m³.",
        rate: "Calcule d'abord l'aire de la base carrée, puis multiplie par la hauteur, et prends le tiers.",
        indices: {
          "144": "144 m³, c'est le pavé droit de même base et de même hauteur : 36 × 4. La pyramide n'en contient que le tiers.",
          "72": "Tu as pris la moitié, 144 ÷ 2. Une forme qui finit en pointe contient le tiers, pas la moitié : 144 ÷ 3.",
          "8": "Tu as pris le côté, 6 m, au lieu de l'aire de la base. La base est un carré : 6 × 6 = 36 m², puis 36 × 4 ÷ 3.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les solides dont le volume se calcule par aire de la base × hauteur ÷ 3.",
        elements: [
          { id: "a", texte: "Un cône" },
          { id: "b", texte: "Un cylindre" },
          { id: "c", texte: "Une pyramide à base carrée" },
          { id: "d", texte: "Un pavé droit" },
          { id: "e", texte: "Une pyramide à base triangulaire" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : le cône et les pyramides, quelle que soit leur base, finissent en pointe. Le cylindre et le pavé droit gardent la même largeur jusqu'en haut : aire de la base × hauteur, sans diviser.",
        rate: "Le tiers est pour les solides qui se resserrent jusqu'à une pointe. Lesquels gardent la même largeur tout du long ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Un cône a la même base qu'un cylindre, mais il est trois fois plus haut. Lequel contient le plus ?",
        reponses: [
          { id: "a", texte: "Le cylindre : un cône en contient toujours le tiers" },
          { id: "b", texte: "Le cône, trois fois plus haut" },
          { id: "c", texte: "Ils contiennent autant" },
        ],
        bonne: "c",
        relectures: {
          a: "Le tiers, c'est pour un cône et un cylindre de même hauteur. Ici, le cône est trois fois plus haut : base × 3 × hauteur ÷ 3 = base × hauteur. Ils contiennent autant.",
          b: "Trois fois plus haut, mais un cône ne contient que le tiers du cylindre de sa hauteur : base × 3 × hauteur ÷ 3 = base × hauteur, le volume du cylindre. Ils contiennent autant.",
          c: "Oui. Le cône contient aire de la base × hauteur ÷ 3, avec une hauteur trois fois plus grande : le « × 3 » et le « ÷ 3 » s'annulent. Exactement le volume du cylindre.",
        },
      },
    ],
    mots: [
      { mot: "Le volume d'un cône", texte: "Aire de la base × hauteur ÷ 3 : le tiers du cylindre de même base et de même hauteur. Trois cornets remplissent le verre." },
      { mot: "Le volume d'une pyramide", texte: "Aire de la base × hauteur ÷ 3 : le tiers du pavé droit de même base et de même hauteur." },
      { mot: "Le tiers des pointes", texte: "Toutes les formes qui se resserrent jusqu'à une pointe contiennent le tiers de leur boîte droite, que leur base soit ronde, carrée ou triangulaire." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 8 (collège, 14 décembre 2026) : le volume de la boule, l'aire de la sphère
  plein8: {
    accroche: [
      "Une boule entre tout juste dans une boîte ronde, aussi haute que large.",
      "On remplit d'eau le vide qu'elle laisse autour d'elle.",
      "Quelle part de la boîte la boule occupe-t-elle ?",
    ],
    figure: LA_BOULE_EN_BOITE,
    pari: {
      reponses: [
        { id: "a", texte: "La moitié" },
        { id: "b", texte: "Les deux tiers" },
        { id: "c", texte: "Les trois quarts" },
      ],
      bonne: "b",
      relectures: {
        a: "Plus que ça : pour un rayon de 3 cm, la boîte contient 170 cm³ et la boule 113 cm³, les deux tiers. Elle touche la boîte tout autour : le vide n'est qu'un tiers.",
        b: "Gagné. Pour un rayon de 3 cm : la boîte 170 cm³, la boule 113 cm³, l'eau du vide 57 cm³. La boule prend les deux tiers, le vide un tiers. Archimède l'a montré, il y a plus de 2 200 ans.",
        c: "Un peu moins : pour un rayon de 3 cm, la boîte contient 170 cm³ et la boule 113 cm³, les deux tiers. Les trois quarts feraient 127 cm³.",
      },
    },
    gestes: [
      {
        bouton: "Verser l'eau",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 3600,
          images: [0, 0.2, 0.4, 0.6, 0.8, 1].map((niveau) => bouleEnBoite(150, niveau)),
          legendes: LEGENDES_DE_L_EAU,
          alt: "L'eau monte dans la boîte, autour de la boule, jusqu'au couvercle. Pour un rayon de 3 cm, il en faut 57 cm³ ; la boîte vide en contiendrait 170.",
        },
        texte: "Pour un rayon de 3 cm, la boîte vide contient π × 3² × 6 ≈ 170 cm³. Autour de la boule, il ne tient que 57 cm³ d'eau, un tiers : la boule prend les deux autres tiers, 113 cm³. Son volume : 4/3 × π × r³.",
      },
      {
        bouton: "Le cône, la boule, le cylindre",
        figure: {
          type: "tableau",
          entetes: ["le solide", "son volume", "pour r = 3 cm"],
          lignes: [["le cône", "2/3 × π × r³", "57 cm³"], ["la boule", "4/3 × π × r³", "113 cm³"], ["le cylindre", "2 × π × r³", "170 cm³"]],
          alt: "Un tableau, pour un même rayon r et une même hauteur 2r. Le cône : 2/3 × π × r³, 57 cm³ pour r = 3 cm. La boule : 4/3 × π × r³, 113 cm³. Le cylindre : 2 × π × r³, 170 cm³.",
        },
        texte: "Même rayon, même hauteur 2r : le cône vaut 1, la boule 2, le cylindre 3. Le vide autour de la boule a juste le volume du cône. Archimède en était si fier qu'il voulut ce dessin sur sa tombe.",
      },
      {
        bouton: "L'aire de la sphère",
        figure: QUATRE_DISQUES,
        texte: "La sphère, la peau de la boule, a l'aire de quatre disques de même rayon : 4 × π × r². Épluche une orange : sa peau couvre à peu près quatre disques tracés à son rayon.",
      },
    ],
    aRefaire: "Mesure le tour d'une balle de tennis avec une ficelle, puis la ficelle à la règle. Divise par 2 × 3,14 : c'est son rayon. Calcule son volume à la calculatrice, 4 ÷ 3 × 3,14 × r × r × r. Elle fait environ 21 cm de tour : trouves-tu un peu plus de 150 cm³ ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une boule a un rayon de 3 cm. Calcule son volume en cm³, arrondi à l'unité, avec π ≈ 3,14.",
        attendu: 113,
        tolerance: 1,
        unite: "cm³",
        reussi: "Oui : 4 ÷ 3 × 3,14 × 3 × 3 × 3 ≈ 113 cm³. Les deux tiers de la boîte de 170 cm³ où elle tient tout juste.",
        rate: "Le volume de la boule : 4/3 × π × r³, avec r³ = 3 × 3 × 3 = 27.",
        indices: {
          "38": "Tu as pris r² = 9 au lieu de r³ = 27 : un volume se calcule avec trois longueurs.",
          "339": "Tu as oublié de diviser par 3 : 4 × 3,14 × 27 ≈ 339, puis 339 ÷ 3 ≈ 113.",
        },
      },
      {
        type: "nombre",
        consigne: "Un ballon a un rayon de 10 cm. Quelle est l'aire de sa sphère, en cm², avec π ≈ 3,14 ?",
        attendu: 1256,
        tolerance: 2,
        unite: "cm²",
        reussi: "Oui : 4 × 3,14 × 10 × 10 = 1 256 cm². Quatre disques de 314 cm² chacun.",
        rate: "L'aire de la sphère : 4 × π × r², avec r² = 10 × 10 = 100.",
        indices: {
          "314": "314 cm², c'est un seul disque de rayon 10 cm. La sphère en vaut quatre.",
          "125.6": "Tu as oublié le carré : 4 × 3,14 × 10 × 10, pas 4 × 3,14 × 10.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un ballon a un rayon deux fois plus grand qu'une balle. Son volume est…",
        reponses: [
          { id: "a", texte: "deux fois plus grand" },
          { id: "b", texte: "quatre fois plus grand" },
          { id: "c", texte: "huit fois plus grand" },
        ],
        bonne: "c",
        relectures: {
          a: "Le rayon double, mais il compte trois fois dans r³ : 2 × 2 × 2 = 8. Pour une balle de 3 cm de rayon, 113 cm³ ; pour un ballon de 6 cm, 905 cm³, huit fois plus.",
          b: "Quatre fois, c'est pour l'aire, avec r² : 2 × 2. Le volume a r³ : 2 × 2 × 2 = 8 fois plus. 113 cm³ pour un rayon de 3 cm, 905 cm³ pour 6 cm.",
          c: "Oui : r³ devient (2r)³ = 8 r³. Une balle de 3 cm de rayon, 113 cm³ ; un ballon de 6 cm, 905 cm³. Sa peau, elle, n'est que quatre fois plus grande.",
        },
      },
    ],
    mots: [
      { mot: "La sphère et la boule", texte: "La sphère est la surface, comme la peau d'une orange ; la boule est le solide plein, l'orange entière." },
      { mot: "Le volume de la boule", texte: "4/3 × π × r³ : les deux tiers du cylindre où elle tient tout juste." },
      { mot: "L'aire de la sphère", texte: "4 × π × r² : l'aire de quatre disques de même rayon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  plein9: {
    accroche: [
      "Un géant, deux fois plus grand que toi : deux fois plus haut, deux fois plus large, deux fois plus épais.",
      "Il est fait de la même chair et des mêmes os que toi, simplement agrandi.",
      "Combien de fois plus lourd que toi est-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 190],
      alt: "Toi, debout, et à côté un géant qui a exactement ta forme, deux fois plus haut et deux fois plus large.",
      svg: `<line class="t epais" x1="20" y1="160" x2="280" y2="160"/>` + silhouette(80, 60, "q") + silhouette(190, 120, "p")
        + `<text class="petit" x="80" y="182" text-anchor="middle">toi</text><text class="petit" x="190" y="182" text-anchor="middle">le géant</text>`
        + `<text class="gras rouge" x="250" y="60" text-anchor="middle">? kg</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Huit fois" },
        { id: "b", texte: "Deux fois : il est deux fois plus grand" },
        { id: "c", texte: "Quatre fois" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Deux fois plus haut, deux fois plus large, deux fois plus épais : 2 × 2 × 2 = 8. Le géant contient huit fois plus de chair et d'os que toi : il pèse huit fois plus.",
        b: "Deux fois plus haut, oui, mais aussi deux fois plus large et deux fois plus épais. Le poids suit le volume : 2 × 2 × 2 = 8 fois plus.",
        c: "Quatre, c'est 2 × 2 : deux directions seulement, comme pour une surface. Le géant grandit dans trois directions : 2 × 2 × 2 = 8 fois plus lourd.",
      },
    },
    gestes: [
      {
        bouton: "Compter les cubes",
        figure: {
          type: "dessin",
          vue: [300, 180],
          alt: "Un petit cube, et à côté un cube deux fois plus long, plus large et plus haut : il est fait de huit petits cubes.",
          svg: pave(1, 1, 1, { x: 40, y: 150, u: 30 }) + pave(2, 2, 2, { x: 150, y: 150, u: 30 })
            + `<text class="petit" x="55" y="170" text-anchor="middle">1 cube</text><text class="petit" x="190" y="170" text-anchor="middle">2 × 2 × 2 = 8 cubes</text>`,
        },
        texte: "Imagine-toi fait de petits cubes. Agrandis chaque cube deux fois dans les trois directions : il faut 2 × 2 × 2 = 8 petits cubes pour le remplir. Les longueurs × 2, le volume × 8 : le géant pèse huit fois plus que toi. Avec 3 au lieu de 2, 3 × 3 × 3 = 27.",
      },
      {
        bouton: "Mesurer la peau",
        figure: {
          type: "tableau",
          entetes: ["agrandi", "longueurs", "aires", "volumes"],
          lignes: [["2 fois", "× 2", "× 4", "× 8"], ["3 fois", "× 3", "× 9", "× 27"], ["10 fois", "× 10", "× 100", "× 1 000"]],
          surligner: [[0, 2], [0, 3]],
          alt: "Un tableau. Agrandi 2 fois : longueurs × 2, aires × 4, volumes × 8. Agrandi 3 fois : × 3, × 9, × 27. Agrandi 10 fois : × 10, × 100, × 1 000.",
        },
        texte: "Chaque face du grand cube est faite de 2 × 2 = 4 petites faces : les aires sont multipliées par 4. Le géant a quatre fois plus de peau que toi. Quand les longueurs sont multipliées par k, les aires le sont par k × k, les volumes par k × k × k.",
      },
      {
        bouton: "Porter le poids",
        figure: {
          type: "barres",
          barres: [{ nom: "son poids", valeur: 8, classe: "rouge" }, { nom: "force des os", valeur: 4, classe: "p" }],
          unite: "fois les tiens",
          alt: "Deux barres. Le poids du géant : 8 fois le tien. La solidité de ses os : 4 fois celle des tiens seulement.",
        },
        texte: "Un os est d'autant plus solide que sa coupe, une aire, est grande : celle du géant est 4 fois la tienne. Mais il porte 8 fois ton poids. Chaque centimètre carré de ses os porte deux fois plus que les tiens : le poids grandit plus vite que ce qui le porte.",
      },
    ],
    aRefaire: "Avec des morceaux de sucre, construis un cube de 2 morceaux de côté, puis un de 3. Compte les morceaux de chacun, puis les faces de morceaux que tu vois sur un seul côté du grand cube. Lequel grandit le plus vite, le nombre de morceaux ou la surface ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une maquette de voiture est 10 fois plus petite que la vraie, dans toutes les directions. Il faut 3 mL de peinture pour la peindre. Combien de millilitres pour peindre la vraie, avec la même couche ?",
        attendu: 300,
        unite: "mL",
        reussi: "Oui : la peinture couvre une surface, une aire. Les longueurs × 10, les aires × 10 × 10 = 100 : 3 × 100 = 300 mL. Pour remplir la vraie voiture de sable, il en faudrait, elle, mille fois plus que pour la maquette.",
        rate: "La peinture couvre une surface. Si les longueurs sont multipliées par 10, par combien les aires le sont-elles ?",
        indices: {
          "30": "Tu as multiplié par 10, comme les longueurs. Mais la peinture couvre une aire : × 10 × 10, soit × 100.",
          "3000": "Tu as multiplié par 1 000, comme pour un volume. Une couche de peinture couvre une aire : × 100.",
          "0.3": "0,3 L, c'est bien 300 mL ! La réponse est demandée en millilitres.",
        },
      },
      {
        type: "cocher",
        consigne: "On agrandit une statue : toutes ses longueurs sont multipliées par 2. Coche ce qui est multiplié par 4.",
        elements: [
          { id: "a", texte: "La hauteur de la statue" },
          { id: "b", texte: "La surface à dorer" },
          { id: "c", texte: "La masse de bronze" },
          { id: "d", texte: "L'aire de son socle" },
          { id: "e", texte: "Le tour de sa taille" },
        ],
        bonnes: ["b", "d"],
        reussi: "Oui : la surface à dorer et l'aire du socle sont des aires, × 2 × 2 = 4. La hauteur et le tour de taille sont des longueurs, × 2 ; la masse suit le volume, × 8.",
        rate: "Une longueur est multipliée par 2, une aire par 2 × 2, un volume par 2 × 2 × 2. Lesquelles de ces mesures sont des aires ?",
      },
      {
        type: "choix",
        consigne: "Le piège. Pour que les os du géant, deux fois plus grand que toi, portent son poids aussi bien que les tiens portent le tien, par combien faut-il multiplier leur largeur ?",
        reponses: [
          { id: "a", texte: "Par 2, comme tout le reste" },
          { id: "b", texte: "Par 8, comme le poids" },
          { id: "c", texte: "Par un peu moins de 3" },
        ],
        bonne: "c",
        relectures: {
          a: "Largeur × 2, coupe × 4 : les os porteraient 4 fois plus, mais le poids est 8 fois plus grand. Il faut que la coupe, une aire, soit × 8 : la largeur × 2,83, car 2,83 × 2,83 ≈ 8.",
          b: "Largeur × 8, et la coupe serait 8 × 8 = 64 fois plus grande : bien trop. C'est la coupe, une aire, qui doit suivre le poids, × 8. La largeur, elle, × 2,83, car 2,83 × 2,83 ≈ 8.",
          c: "Oui. La coupe de l'os doit suivre le poids, × 8. C'est une aire : la largeur est multipliée par le nombre qui, multiplié par lui-même, donne 8, environ 2,83. Des os plus épais que tout le reste : le géant ne ressemble plus à un homme.",
        },
      },
    ],
    mots: [
      { mot: "Agrandir d'un rapport k", texte: "Les longueurs sont multipliées par k, les aires par k², les volumes par k³. Deux fois plus grand : × 2, × 4, × 8." },
      { mot: "Les aires, au carré", texte: "Peau, peinture, coupe d'un os : ce sont des aires, multipliées par k². Une maquette 10 fois plus petite demande 100 fois moins de peinture." },
      { mot: "Le géant de Galilée", texte: "Galilée l'écrit en 1638 : un géant aurait besoin d'os si épais qu'il ne ressemblerait plus à un homme. Le poids grandit comme k³, la solidité comme k²." },
    ],
  },
};
