// Les cartes du collège, lot 15 : trois étapes neuves de mathématiques pour la 4e (14 décembre 2026). L'audit de la 4e a
// trouvé trois notions des repères annuels que la carte n'avait pas du tout : les préfixes de nano à giga, la probabilité
// de l'événement contraire, les cas d'égalité des triangles. Chacune reçoit son étape, ajoutée au bout de son île, et sa
// carte : « Géants et minuscules » 1 (geants9), « Les dés » 1 (des12), « Règle et compas » 1 (compas13). Les formes
// d'humour sont les dernières libres : « question » sur les géants (neuf cartes, neuf formes), « annonce » sur les dés,
// « absurde » parmi les cartes du collège de « Règle et compas ». Aucune ref. Kit de dessin du primaire (P).
// La constante s'appelle COLLEGE_15_NEUVES, et non COLLEGE_15 : ce nom-là est déjà pris dans lycee-2.js (les deux cartes du
// collège du tambour), et tous les fichiers de sources sont lus ensemble, dans une seule portée.
const COLLEGE_15_NEUVES = {};
{
  // Une case de l'échelle des préfixes : une tuile, sa lettre, et sa puissance de dix dessous.
  const tuile = (x, lettre, puissance, cls) => P.ombre(x, 104, 16, 3) + P.pave(x - 18, 56, 36, 42, cls, 8) + T(x, 86, lettre, cls === "f" ? "W" : "") + T(x, 126, puissance, "s");
  // Une part de roue de 45°, la k-ième en partant du haut, dans le sens des aiguilles d'une montre.
  const part = (k, cls) => P.sect(100, 104, 72, 45 * k - 22.5, 45 * k + 22.5, cls);
  // Le triangle de 6 cm, 5 cm et 4 cm, à 28 points le centimètre : A et B en bas, C en haut.
  // C est à 3,75 cm de A le long de la base, et à 3,31 cm au-dessus : (36 + 25 − 16) / 12 = 3,75 ; √(25 − 3,75²) ≈ 3,31.
  const A = [118, 166], B = [286, 166], C = [223, 73.4];
  const contour = `M${A[0]} ${A[1]}L${B[0]} ${B[1]}L${C[0]} ${C[1]}Z`;

  Object.assign(COLLEGE_15_NEUVES, {
    geants: [
      { t: "Du nano au giga", c: "Utiliser les préfixes de nano à giga", v: "question",
        f: P.fond() + T(160, 34, "un nom par puissance de dix", "s") +
          [["n", "10⁻⁹", "o"], ["µ", "10⁻⁶", "o"], ["m", "10⁻³", "o"], ["1", "10⁰", "w"], ["k", "10³", "f"], ["M", "10⁶", "f"], ["G", "10⁹", "f"]].map(([lettre, puissance, cls], i) => tuile(28 + 44 * i, lettre, puissance, cls)).join("") +
          T(160, 160, "d'un nom au suivant : × 1 000", "s") + T(160, 188, "2 µm = 2 000 nm", "s"),
        r: "Un préfixe nomme une puissance de dix, collé devant l'unité : giga (G) 10⁹, méga (M) 10⁶, kilo (k) 10³, puis l'unité seule, milli (m) 10⁻³, micro (µ) 10⁻⁶, nano (n) 10⁻⁹. D'une marche à la suivante, un facteur 1 000 ; près de l'unité, hecto, déca, déci et centi vont de dix en dix. Pour comparer, une seule unité : 2 µm = 2 000 nm, vingt virus de 100 nm.",
        p: "Un gigamètre, c'est un million de kilomètres, à peu près la largeur du Soleil. On ne le dit presque jamais, alors qu'on dit « gigaoctet » tous les jours. Pourquoi certains préfixes vivent-ils dans nos poches, et d'autres dans les livres ? Et le nano, où le croises-tu ?" },
    ],
    des: [
      { t: "Gagner, c'est ne pas perdre", c: "Calculer la probabilité de l'événement contraire", v: "annonce",
        f: P.fond() + P.ombre(102, 186, 70, 6) +
          [["o", 0], ["f", 1], ["b", 2], ["g", 3], ["g", 4], ["g", 5], ["o", 6], ["w", 7]].map(([cls, k]) => part(k, cls)).join("") +
          P.reflet(100, 104, 72) + `<circle class="e" cx="100" cy="104" r="72"/>` + P.boule(100, 104, 9, "w") + T(100, 160, "perdu", "s") +
          `<path class="n" d="M91 20h18l-9 20Z"/>` +
          T(248, 56, "perdu : ⅜", "s") + T(248, 92, "un lot :", "s") + T(248, 132, "1 − ⅜", "G") + T(248, 172, "= ⅝", "G"),
        r: "L'événement contraire de A se produit exactement quand A ne se produit pas. Leurs probabilités font 1 à elles deux : P(contraire de A) = 1 − P(A). Sur une roue de huit parts égales dont trois disent « perdu », gagner un lot, c'est ne pas perdre : 1 − ⅜ = ⅝. Le contraire de « rouge » n'est pas « bleue » : c'est tout ce qui n'est pas rouge.",
        p: "Petite annonce. Événement contraire, discret, cherche reconnaissance. Arrive toujours quand l'autre n'arrive pas, jamais en même temps que lui. Ses chances : 1 moins celles de l'autre. Ne pas le confondre avec le voisin : le contraire de « rouge », ce n'est pas « bleue », c'est tout le reste." },
    ],
    compas: [
      { t: "Le triangle au téléphone", c: "Connaître les cas d'égalité des triangles", v: "absurde",
        f: P.fond() + P.ombre(56, 178, 38, 5) + P.pave(18, 40, 76, 132, "g", 12) + `<rect class="w" x="26" y="54" width="60" height="98" rx="4"/>` +
          T(56, 84, "6 cm", "s") + T(56, 110, "5 cm", "s") + T(56, 136, "4 cm", "s") + `<path class="t" d="M102 64q8 8 0 16M110 58q14 14 0 28"/>` +
          P.arcde(A[0], A[1], 140, 33, 64, "d") + P.arcde(B[0], B[1], 112, 310, 342, "d") +
          `<path class="f" d="${contour}"/>` + P.lum(contour) + F.ronds([A, B, C], 5, "n") +
          T(202, 192, "6 cm", "s") + T(156, 110, "5 cm", "s") + T(276, 112, "4 cm", "s") + T(200, 32, "un seul triangle possible", "s"),
        r: "Deux triangles sont égaux quand ils se superposent, quitte à retourner l'un : mêmes côtés, mêmes angles. Trois mesures bien choisies suffisent : les trois côtés ; ou un côté et les deux angles à ses bouts ; ou deux côtés et l'angle entre eux. Trois angles, non : ils fixent la forme, pas la taille. Deux côtés et un angle qui n'est pas entre eux, non plus : parfois deux triangles.",
        p: "Une usine reçoit une commande : un panneau triangulaire aux angles de 50°, 60° et 70°. Elle livre un triangle grand comme un timbre, puis un autre grand comme un parking. Les deux sont parfaitement conformes. Le client aurait dû dicter un côté." },
    ],
  });
}

rangerAuCollege(COLLEGE_15_NEUVES);
