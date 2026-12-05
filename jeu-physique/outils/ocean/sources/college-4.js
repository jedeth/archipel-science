// Les cartes du collège, lot 4 : l'archipel de L'Inconnue (5 décembre 2026). Huit cartes, une par étape « C » des deux îles
// (l'île des parenthèses a ses propres cartes, hors océan). Deux d'entre elles existaient au cran 1 (iles-maths.js) : réécrites en
// entier, elles remplacent l'ancienne. Kit de dessin du primaire (P). Trois refs (Fort Boyard, Pac-Man, Kaamelott), règle d'OCEAN.md § 5.
const COLLEGE_4 = {};
{
  const fill = (k) => ` style="fill:${k}"`;
  // Un sac d'inconnue : un petit sac fermé, marqué x
  const sac = (x, y, w = 20) => `<path class="f" d="M${x} ${y}v${-w * 1.2}q${w / 2} ${-w * .55} ${w} 0v${w * 1.2}Z"/>` + P.lum(`M${x} ${y}v${-w * 1.2}q${w / 2} ${-w * .55} ${w} 0v${w * 1.2}Z`) + T(x + w / 2, y - 5, "x", "s W");
  // Une balance : le pied, le fléau (penché de a degrés), les deux plateaux
  const balance = (cx, y, demi, a = 0) => `<path class="g" d="M${cx} ${y}L${cx - 22} ${y + 44}H${cx + 22}Z"/>` +
    `<g transform="rotate(${a} ${cx} ${y})"><path class="e" style="stroke-width:5" d="M${cx - demi} ${y}H${cx + demi}"/><path class="e" style="stroke-width:3" d="M${cx - demi} ${y}V${y + 10}M${cx + demi} ${y}V${y + 10}"/><rect class="g" x="${cx - demi - 46}" y="${y + 10}" width="92" height="7" rx="3"/><rect class="g" x="${cx + demi - 46}" y="${y + 10}" width="92" height="7" rx="3"/></g>` +
    P.boule(cx, y, 6, "w", ` style="stroke-width:3"`);
  // Une carte à jouer debout, avec son nombre
  const carte = (x, y, n, cls = "w") => P.pave(x, y, 30, 42, cls, 4) + T(x + 15, y + 28, n, "s");
  // Une poule et un lapin, vus de face : une tête et des pattes
  const poule = (x, y) => `<path class="e" style="stroke-width:3" d="M${x - 6} ${y + 12}V${y + 30}M${x + 6} ${y + 12}V${y + 30}"/>` + P.boule(x, y, 12, "o", ` style="stroke-width:3"`) + `<path d="M${x + 11} ${y}l8 3l-8 3Z" fill="#d1495b"/>`;
  const lapin = (x, y) => `<path class="e" style="stroke-width:3" d="M${x - 10} ${y + 14}V${y + 30}M${x - 3} ${y + 14}V${y + 30}M${x + 3} ${y + 14}V${y + 30}M${x + 10} ${y + 14}V${y + 30}"/>` +
    `<ellipse class="w" style="stroke-width:3" cx="${x - 7}" cy="${y - 18}" rx="4" ry="12"/><ellipse class="w" style="stroke-width:3" cx="${x + 7}" cy="${y - 18}" rx="4" ry="12"/>` + P.boule(x, y, 14, "w", ` style="stroke-width:3"`);
  // Un repère avec son quadrillage, origine (ox, oy), cellule c, n cellules
  const repere = (ox, oy, c, n) => Array.from({ length: n }, (_, k) => `<path class="q" d="M${ox} ${oy - c * (k + 1)}H${ox + c * n}M${ox + c * (k + 1)} ${oy - c * n}V${oy}"/>`).join("") + `<path class="e" d="M${ox} ${oy - c * n - 4}V${oy}H${ox + c * n + 8}"/>`;
  const pt = (ox, oy, c) => (x, y) => [ox + c * x, oy - c * y];

  Object.assign(COLLEGE_4, {
    balance: [
      { t: "Des sacs sur les deux plateaux", c: "Résoudre une équation avec l'inconnue des deux côtés", v: "voix",
        f: P.fond() + balance(160, 124, 128) + [0, 1, 2, 3, 4].map((i) => sac(26 + 22 * i, 132)).join("") + F.ronds([[138, 126], [150, 126]], 6, "o") +
          [0, 1, 2].map((i) => sac(184 + 22 * i, 132)).join("") + F.ronds([0, 1, 2, 3].flatMap((i) => [[252 + 14 * i, 126], [252 + 14 * i, 112]]), 6, "o") +
          T(160, 36, "5x + 2 = 3x + 8") + T(60, 70, "− 3x", "s") + T(260, 70, "− 3x", "s") + T(160, 190, "2x = 6, donc x = 3", "s"),
        r: "5x + 2 = 3x + 8. On enlève 3x de chaque côté : 2x + 2 = 8. Puis 2 : 2x = 6. Puis on partage : x = 3. Tant qu'on fait la même chose des deux côtés, l'égalité tient, et l'inconnue finit seule d'un côté.",
        p: "« Je suis la balance. Des sacs à gauche, des sacs à droite : je n'ai pas peur. Enlevez le même nombre de sacs de chaque côté, je reste à l'équilibre. Ce que je ne supporte pas, c'est qu'on en enlève d'un seul côté. »" },
      { t: "L'énigme en phrases", c: "Mettre un problème en équation", v: "question", ref: "Fort Boyard",
        f: P.fond() + P.ombre(78, 170, 54, 5) + `<rect x="22" y="30" width="112" height="136" rx="6" fill="url(#p-bois)" stroke="#141210" stroke-width="3"/><rect x="30" y="38" width="96" height="120" rx="3" fill="#fff6dc" stroke="#141210" stroke-width="1.5"/>` +
          T(78, 62, "je pense à", "s") + T(78, 82, "un nombre,", "s") + T(78, 102, "je le double,", "s") + T(78, 122, "j'ajoute 7 :", "s") + T(78, 146, "25", "G") +
          F.fl(142, 98, 180, 98) + T(246, 62, "2x + 7 = 25") + T(246, 96, "2x = 18", "s") + T(246, 136, "x = 9", "G") + T(246, 170, "et on vérifie", "s"),
        r: "On choisit l'inconnue (x, le nombre cherché), on traduit chaque phrase en calcul, on résout, puis on vérifie dans l'énoncé. « Je double un nombre et j'ajoute 7, je trouve 25 » : 2x + 7 = 25, donc 2x = 18 et x = 9. L'équation n'est que la phrase, écrite plus court.",
        p: "Le Père Fouras, du haut de sa tour : « Dans dix ans, j'aurai le double de l'âge que j'avais il y a dix ans. Quel âge ai-je ? » Tu as le temps d'un sablier. Indice : appelle son âge x, et tout tient en une ligne." },
      { t: "La balance penchée", c: "Résoudre une inéquation", v: "pique",
        f: P.fond() + balance(160, 86, 110, -7) + T(160, 34, "−2x < 6") + T(72, 70, "lourd", "s") + T(248, 54, "léger", "s") +
          `<path class="e" d="M24 150H296"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path class="t" d="M${48 + 28 * i} 144V156"/>`).join("") + T(76, 178, "−3", "s") + T(160, 178, "0", "s") +
          `<path class="a" d="M76 150H286"/><path class="h" d="M296 150l-14 -8v16Z"/>` + `<circle class="w" style="stroke-width:3" cx="76" cy="150" r="7"/>` + T(250, 122, "x > −3", "G"),
        r: "Une inéquation se résout comme une équation, à une règle près : quand on multiplie ou on divise les deux côtés par un nombre négatif, on retourne le sens. −2x < 6 donne x > −3. Les solutions sont une infinité de nombres : on les dessine sur une droite graduée.",
        p: "Celui qui divise −2x < 6 par −2 sans retourner le signe trouve x < −3, et essaie x = −4 : −2 × (−4) = 8, qui n'est pas plus petit que 6. La balance s'est retournée. Lui, pas encore." },
      { t: "Deux inconnues, deux indices", c: "Résoudre un système de deux équations", v: "absurde",
        f: P.fond() + T(160, 36, "10 têtes, 28 pattes") + [0, 1, 2, 3, 4, 5].map((i) => poule(30 + 26 * i, 90)).join("") + [0, 1, 2, 3].map((i) => lapin(196 + 32 * i, 90)).join("") +
          T(95, 148, "6 poules", "s") + T(244, 148, "4 lapins", "s") + T(160, 184, "p + l = 10 et 2p + 4l = 28", "s"),
        r: "10 têtes et 28 pattes : p + l = 10 et 2p + 4l = 28. Si tout le monde était poule, 20 pattes ; les 8 de trop font 4 lapins, donc 6 poules. Deux inconnues demandent deux équations : on remplace p par 10 − l dans la seconde, ou on soustrait une équation de l'autre.",
        p: "On n'a compté que des têtes et des pattes. Les lapins sont priés de ne pas en lever une pendant le recensement." },
      { t: "Deux droites se croisent", c: "Résoudre un système par le dessin", v: "annonce",
        f: (() => { const Q = pt(40, 170, 24), [ax, ay] = Q(0, 1), [bx, by] = Q(5, 6), [cx, cy] = Q(0, 3), [dx, dy] = Q(3, 0), [ix, iy] = Q(1, 2);
          return P.fond() + repere(40, 170, 24, 6) + `<path class="a" d="M${ax} ${ay}L${bx} ${by}"/><path class="e" d="M${cx} ${cy}L${dx} ${dy}"/>` + P.boule(ix, iy, 8, "o", ` style="stroke-width:3"`) +
            T(ix + 46, iy + 2, "(1 ; 2)", "s") + T(252, 60, "y = x + 1", "s") + T(252, 82, "y = 3 − x", "s") + T(252, 124, "un point") + T(252, 150, "une solution", "s") + T(252, 176, "x = 1, y = 2", "s"); })(),
        r: "Chaque équation d'un système à deux inconnues est une droite. Résoudre le système, c'est trouver le point où elles se croisent : y = x + 1 et y = 3 − x se coupent en (1 ; 2). Deux droites parallèles ne se croisent jamais : pas de solution. Une seule droite dessinée deux fois : une infinité.",
        p: "Deux droites parallèles cherchent point commun. Ont tout essayé, jusqu'à l'infini. Sérieux s'abstenir : système sans solution." },
    ],
    robot: [
      { t: "Ranger les cartes", c: "Trier une liste avec une méthode sûre", v: "defi",
        f: P.fond() + [7, 3, 9, 1].map((n, i) => carte(24 + 36 * i, 34, n)).join("") + P.an("va", "--dx:-108px;--t:1.8s", carte(168, 34, 5, "o")) +
          F.fl(160, 84, 160, 108) + [1, 3, 5, 7, 9].map((n, i) => carte(24 + 36 * i, 112, n, i === 2 ? "o" : "w")).join("") +
          P.tg(206, 52, "insertion :", "s") + P.tg(206, 72, "une à une,", "s") + P.tg(206, 92, "à sa place", "s") + P.tg(206, 136, "fusion :", "s") + P.tg(206, 156, "par moitiés", "s") + T(110, 178, "trié", "s"),
        r: "Trier, c'est ranger du plus petit au plus grand par une méthode qui marche à tous les coups. Tri par insertion : on prend les cartes une à une et on glisse chacune à sa place. Tri fusion : on coupe le paquet en deux, on trie chaque moitié, puis on fusionne. Pour mille cartes, le second est vingt-cinq fois plus rapide.",
        p: "Mélange un jeu de 52 cartes et trie-le par insertion, en chronométrant. Remélange, coupe en deux, trie chaque moitié, puis fusionne les deux paquets en regardant toujours les deux cartes du dessus. Chronomètre. Puis demande-toi ce que ça donnerait avec mille cartes." },
      { t: "Zéro et un", c: "Écrire un nombre en binaire", v: "pince", ref: "Pac-Man",
        f: P.fond() + T(160, 34, "13 en binaire", "s") + [0, 0, 0, 0, 1, 1, 0, 1].map((b, i) => P.pave(24 + 35 * i, 50, 30, 40, b ? "o" : "w", 4) + T(39 + 35 * i, 78, b, b ? "" : "s")).join("") +
          [128, 64, 32, 16, 8, 4, 2, 1].map((v, i) => T(39 + 35 * i, 112, v, "s")).join("") + T(160, 152, "8 + 4 + 1 = 13", "G") + T(160, 184, "huit cases : de 0 à 255", "s"),
        r: "En binaire, chaque chiffre vaut une puissance de deux : 1, 2, 4, 8, 16… 13 = 8 + 4 + 1 s'écrit 1101. Avec huit chiffres binaires, un octet, on compte de 0 à 255 : c'est pour ça que les ordinateurs aiment 256, 1 024 et 65 536. Sur les dix doigts, en binaire, on compte jusqu'à 1 023.",
        p: "Pac-Man compte ses niveaux sur huit chiffres binaires, donc jusqu'à 255. Au niveau 256, le compteur revient à zéro et la moitié de l'écran se remplit de lettres. Personne n'a jamais joué le niveau 256 : il n'y avait pas de place pour l'écrire." },
      { t: "Si… alors…", c: "Ne pas confondre une implication et sa réciproque", v: "annonce", ref: "Kaamelott",
        f: P.fond("ciel") + `<path class="w" d="M40 70q-18 0 -18 -16q0 -16 18 -14q6 -22 30 -16q22 -14 36 6q20 -4 20 16q0 24 -24 24Z"/>` + [0, 1, 2, 3, 4].map((i) => `<path class="t" style="stroke:#2457a6" d="M${40 + 14 * i} 80l-6 16"/>`).join("") + T(70, 128, "pluie") +
          P.ombre(250, 112, 48, 10) + `<ellipse class="b" style="fill:#7fb3d9" cx="250" cy="100" rx="46" ry="14"/>` + T(250, 136, "sol mouillé") +
          F.fl(130, 100, 194, 100) + `<path class="d" d="M194 160H140"/><path class="n" d="M128 160l16 -8v16Z"/>` + `<path d="M160 148l12 24M172 148l-12 24" stroke="#d1495b" stroke-width="4" stroke-linecap="round"/>` +
          T(160, 190, "la réciproque ne suit pas", "s"),
        r: "« Si A, alors B » ne dit rien sur « si B, alors A », sa réciproque. S'il pleut, le sol est mouillé : vrai. Le sol est mouillé, donc il a plu : faux, un arrosoir suffit. Pour montrer qu'une phrase est fausse, un seul contre-exemple suffit ; pour montrer qu'elle est vraie, il faut un raisonnement.",
        p: "Recherche phrase vraie dans les deux sens. « S'il pleut, le sol est mouillé » ne convient pas : le retour est faux. « C'est pas faux », dirait Perceval. Réciproques sérieuses uniquement, contre-exemples s'abstenir." },
    ],
  });
}

rangerAuCollege(COLLEGE_4);
