// Les cartes du lycée, lot 1 : « La boîte noire » (12 décembre 2026), les fonctions, le premier chapitre de seconde par
// le volume. Neuf cartes, une par étape « L » de l'île, écrites selon CARTES-POKEMON.md validé par Jérôme le même jour :
// le format et les règles des cartes de l'océan (kit de dessin du primaire, neuf formes d'humour une fois chacune, la règle
// des refs : Animal Crossing et Super Mario, deux cartes sur neuf), et deux lignes de plus au verso, en plus petit :
//   pastille  une anecdote d'histoire des sciences datée, ou l'étymologie ; « à vérifier » tant que ce n'est pas recoupé ;
//   pont      le lien interdisciplinaire, mot pour mot la phrase d'une route du parcours (les lanternes de la carte).
// Une carte peut n'avoir que la pastille : les étapes 1, 6, 7 et 8 n'ont pas de route. La lignée et les étoiles ne
// s'écrivent pas : elles se calculent (le niveau, la carte des notions).
const LYCEE_1 = {};
{
  // Les axes d'un repère : l'horizontal part de (x0, y0), le vertical monte jusqu'à yHaut.
  const axes = (x0, y0, xDroite, yHaut) => `<path class="e" d="M${x0} ${y0}H${xDroite}M${x0} ${y0}V${yHaut}"/>`;
  // Une machine à nombres : une boîte à la couleur de l'île, une fente de chaque côté.
  const machine = (x, y, w, h) => P.ombre(x + w / 2, y + h + 10, w / 2, 6) + P.pave(x, y, w, h, "f", 10) + P.lum(`M${x} ${y}h${w}v${h}h${-w}Z`) +
    `<rect class="n" x="${x - 4}" y="${y + h / 2 - 5}" width="12" height="10" rx="2"/><rect class="n" x="${x + w - 8}" y="${y + h / 2 - 5}" width="12" height="10" rx="2"/>`;
  // Une ligne d'un tableau de signes : son étiquette, puis cinq cases. Les nombres de la
  // première ligne sont à x = 120 (−∞), 164, 208 et 252 (+∞). Un signe vaut pour un
  // INTERVALLE : il se pose entre deux nombres (x = 142, 186, 230). Un zéro vaut pour une
  // VALEUR : il se pose sous elle (x = 164, 208). Une case vide s'écrit "".
  // (Corrigé le 16 décembre 2026 : les signes étaient posés sous les nombres, et la ligne
  // « produit » n'avait pas son zéro sous 2. Vu par le testeur-élève en révision.)
  const ligne = (y, etiquette, cases) => T(70, y, etiquette, "s") + cases.map((s, i) => (s === "" ? "" : T(142 + i * 22, y, s, "s"))).join("");

  Object.assign(LYCEE_1, {
    boite: [
      // LA PREMIÈRE BRIQUE (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 10, tranche M2) : cette carte
      // sort au nouveau moule. « resume » : ce qu'elle dit, sans formule, 160 signes au plus.
      // « adresse » : où elle sert aujourd'hui, 140 signes au plus ; ici un tableur, que chacun
      // peut ouvrir pour le vérifier (rien d'inventé : la formule est celle de la carte, 2x + 1).
      // Les autres cartes des lots 1, 2, 3 et 5 recevront les leurs en M4.
      { moule: "brique",
        resume: "Une machine à nombres : à chaque nombre qui entre, un seul nombre sort, son image. Retrouver ce qui est entré, c'est chercher un antécédent.",
        adresse: "Dans un tableur, la case « =2*A1+1 » est cette machine : une valeur dans A1, une seule valeur affichée.",
        t: "La machine à nombres", c: "Calculer une image, chercher un antécédent", v: "voix",
        f: P.fond() + machine(104, 56, 112, 84) + T(160, 112, "f", "G") + T(44, 72, "3") + F.fl(60, 66, 98, 66) + T(44, 122, "5") + F.fl(60, 116, 98, 116) +
          F.fl(222, 66, 258, 66) + T(278, 72, "7") + F.fl(222, 116, 258, 116) + T(278, 122, "11") + T(160, 36, "entre un nombre, sort un nombre", "s") + T(160, 184, "10 → ?   et qui donne 21 ?", "s"),
        r: "Une fonction est une machine : à chaque nombre qui entre, elle fait sortir un seul nombre. La sortie de 3 s'appelle l'image de 3, notée f(3) ; 3 est un antécédent de f(3). Pour f(x) = 2x + 1 : f(3) = 7, f(5) = 11, et 21 a pour antécédent 10. Une entrée n'a qu'une image ; une sortie peut avoir plusieurs antécédents.",
        p: "« Je suis la boîte. Glisse 3, je rends 7 ; glisse 5, je rends 11. Tu crois m'avoir percée à jour ? Glisse −½. Je rends 0, et je ne dirai pas comment. »",
        pastille: "1837 : Dirichlet donne la définition qu'on apprend encore : une sortie pour chaque entrée, peu importe la recette. Avant lui, Euler (1748) exigeait une formule." },

      { t: "Le portrait de la machine", c: "Lire une image et des antécédents sur une courbe", v: "pince", ref: "Animal Crossing",
        f: P.fond() + axes(40, 170, 300, 20) + F.trace((t) => [40 + 52 * t, 150 - 18 * t - 40 * Math.sin(1.6 * t)], 0, 5, 50) + `<path class="d" d="M248 170V73.3M248 73.3H40"/>` +
          F.ronds([[248, 73.3]], 7, "o") + T(248, 190, "4", "s") + T(24, 78, "f(4)", "s") + T(110, 36, "chaque entrée a son point", "s"),
        r: "La courbe d'une fonction est l'ensemble des points (x ; f(x)) : à chaque entrée son point, l'entrée en abscisse, la sortie en ordonnée. Lire f(4) : monter de 4 jusqu'à la courbe, puis lire à gauche. Trouver les antécédents de 2 : partir de 2 sur l'axe vertical, aller jusqu'à la courbe autant de fois qu'elle passe, et redescendre.",
        p: "Dans Animal Crossing, le cours des navets change deux fois par jour. Des joueurs relèvent chaque prix et posent les points. C'est le seul endroit du jeu où un navet devient une fonction, et le portrait est ressemblant.",
        pastille: "1637 : Descartes, dans la Géométrie, relie une courbe à une équation en x et y. Le mot « fonction » vient de Leibniz, dès 1673 ; il se fixe en 1694, dans ses lettres à Jean Bernoulli.",
        pont: "La caractéristique d'un dipôle est le portrait d'une machine : on entre une tension, il sort un courant. Pour la résistance, une droite ; pour la lampe, une courbe qui se couche." },

      { t: "Là où les courbes se croisent", c: "Résoudre f(x) = k et f(x) < g(x) avec les courbes", v: "defi",
        f: P.fond() + axes(40, 170, 300, 20) + `<path class="e" d="M40 170L296 38"/>` + `<path class="a" d="M40 148L296 60"/>` + `<path class="d" d="M168 170V104"/>` + F.ronds([[168, 104]], 8, "o") +
          T(168, 190, "40 min", "s") + T(98, 128, "10 € + 0,50 €/min", "s") + T(236, 148, "0,75 €/min", "s") + T(230, 30, "le croisement décide", "s"),
        r: "Les solutions de f(x) = k sont les abscisses des points où la courbe de f croise la droite horizontale d'ordonnée k. Celles de f(x) < g(x) : les abscisses où la courbe de f passe sous celle de g. Deux forfaits, 10 + 0,5x et 0,75x, se croisent en x = 40 : au-delà de 40 minutes, l'abonnement est le moins cher. La courbe répond, le calcul précise.",
        p: "Relève les tarifs de deux forfaits de téléphone, trace les deux droites sur une même feuille, et trouve le nombre de minutes où elles se croisent. Puis regarde ta propre consommation du mois : es-tu du bon côté du croisement ?",
        pastille: "Vers 250 av. J.-C., Archimède coupe une parabole par une droite et calcule l'aire entre les deux. 1637 : avec Descartes, croiser deux courbes devient résoudre deux équations.",
        pont: "Le message codé du ressort : force et allongement font une droite. Lire la courbe, c'est lire le ressort sans le toucher." },

      { t: "Ça monte, ça descend", c: "Dresser un tableau de variations", v: "absurde",
        f: P.fond() + axes(40, 170, 300, 20) + F.trace((t) => [40 + 80 * t, 170 - 20 * (7.5 * t - 2.5 * t * t)], 0, 3, 40) + `<path class="d" d="M160 170V57.5"/>` + F.ronds([[160, 57.5]], 7, "o") +
          F.fl(62, 150, 134, 72) + F.fl(186, 72, 258, 150) + T(160, 44, "1,5 s : 5,6 m", "s") + T(160, 190, "1,5", "s") + T(86, 184, "ça monte", "s") + T(238, 184, "ça descend", "s"),
        r: "Une fonction est croissante sur un intervalle quand sa courbe monte en allant vers la droite : plus x est grand, plus f(x) est grand. Décroissante quand elle descend. Le tableau de variations résume la courbe : des flèches qui montent et descendent, les valeurs aux bouts, le maximum, le minimum. Une balle lancée : hauteur croissante jusqu'à 1,5 s, puis décroissante.",
        p: "Un tableau de variations, c'est une randonnée racontée par quelqu'un qui n'a jamais regardé le paysage : « ça monte jusqu'à 1 200, ça descend jusqu'à 800, ça remonte ». On ne sait rien de la forêt. On sait exactement où l'on a eu mal aux jambes.",
        pastille: "1684 : Leibniz publie six pages, « une nouvelle méthode pour les maxima et les minima » : où une courbe cesse de monter. Le tableau à flèches est une habitude française, rare en Allemagne.",
        pont: "Le sable et la mer : la température du sable monte le matin et redescend le soir. Son tableau de variations se lit sur le thermomètre." },

      { t: "La parabole et l'hyperbole", c: "Reconnaître les courbes de x² et de 1/x", v: "chiffre", ref: "Super Mario",
        f: P.fond() + `<path class="e" d="M30 160H150M90 170V24"/>` + F.trace((t) => [90 + 28 * t, 160 - 14 * t * t], -2, 2, 30) + `<path class="e" d="M170 100H300M230 170V30"/>` +
          F.trace((t) => [230 + 20 * t, 100 - 20 / t], 0.32, 3.2, 30) + F.trace((t) => [230 - 20 * t, 100 + 20 / t], 0.32, 3.2, 30) + T(60, 44, "x²", "s") + T(292, 50, "1/x", "s") + T(90, 190, "la parabole", "s") + T(230, 190, "l'hyperbole", "s"),
        r: "La fonction carré, x ↦ x², a pour courbe une parabole : un bol posé sur l'origine, symétrique, qui descend puis monte. La fonction inverse, x ↦ 1/x, définie pour x ≠ 0, a pour courbe une hyperbole : deux branches qui s'approchent des axes sans jamais les toucher. x² est décroissante puis croissante ; 1/x est décroissante sur chacun de ses deux morceaux.",
        p: "Dans Super Mario, un saut, c'est la courbe de x² la tête en bas… en deux morceaux : le jeu tire Mario plus fort vers le bas à la descente qu'à la montée. 1/x, lui, fait un million à l'entrée 0,000 001 : aucun jeu ne l'a jamais dessiné en entier.",
        pastille: "Vers 200 av. J.-C., Apollonius nomme la parabole et l'hyperbole en coupant un cône. 1609 : Kepler trouve leur sœur, l'ellipse, dans le ciel ; 1662 : Boyle, dans un tube en J, p × V constant.",
        pont: "La seringue bouchée : pression fois volume reste constant. La courbe de Boyle-Mariotte est l'hyperbole de 1/x." },

      { t: "Le cube et la racine", c: "Reconnaître les courbes de x³ et de √x", v: "pique",
        f: P.fond() + axes(40, 170, 300, 20) + F.trace((x) => [40 + 120 * x, 170 - 56 * x * x], 0, 1.6, 30, "d") + F.trace((x) => [40 + 120 * x, 170 - 56 * x * x * x], 0, 1.33, 30, "e") +
          F.trace((x) => [40 + 120 * x, 170 - 56 * Math.sqrt(x)], 0, 2.1, 40) + `<path class="d" d="M160 170V114"/>` + F.ronds([[160, 114]], 7, "o") + T(160, 190, "1", "s") + T(196, 34, "x³", "s") + T(238, 28, "x²", "s") + T(298, 84, "√x", "s"),
        r: "La fonction cube, x ↦ x³, est croissante partout : sa courbe traverse l'origine en s'aplatissant, et passe du négatif au positif. La racine carrée, x ↦ √x, n'existe que pour x ≥ 0 : sa courbe part de l'origine et monte de moins en moins vite. Entre 0 et 1, √x est au-dessus de x² et x³ en dessous ; après 1, l'ordre s'inverse.",
        p: "Les gens confondent « partir vite » et « aller loin ». Entre 0 et 1, la racine carrée est devant tout le monde ; passé 1, le cube la laisse sur place. Ça ne dit rien du départ. Demande à la tortue.",
        pastille: "1525 : Christoph Rudolff écrit pour la première fois le signe √, un r allongé, celui de radix, la racine. Archimède savait déjà qu'une sphère remplit les deux tiers de son cylindre." },

      { t: "La courbe dans le miroir", c: "Reconnaître une fonction paire ou impaire", v: "question",
        f: P.fond() + `<path class="e" d="M20 150H150"/><path class="d" d="M85 174V20"/>` + F.trace((t) => [85 + 28 * t, 150 - 20 * t * t], -2.2, 2.2, 30) + `<path class="e" d="M170 100H300M235 174V26"/>` +
          F.trace((t) => [235 + 30 * t, 100 - 8 * t * t * t], -1.9, 1.9, 40) + F.ronds([[235, 100]], 6, "n") + `<path class="t" d="M262 76A32 32 0 0 1 262 124"/>` + F.fl(262, 124, 258, 128) +
          T(85, 194, "x² : un miroir", "s") + T(235, 194, "x³ : un demi-tour", "s"),
        r: "Une fonction est paire quand f(−x) = f(x) : sa courbe est symétrique par rapport à l'axe vertical, comme x². Elle est impaire quand f(−x) = −f(x) : sa courbe est symétrique par rapport à l'origine, un demi-tour la remet en place, comme x³ et 1/x. La plupart des fonctions ne sont ni l'une ni l'autre : x² + x n'a pas de miroir.",
        p: "x² est paire, x³ impaire, x⁴ paire, x⁵ impaire : les exposants pairs donnent des fonctions paires, le mot vient de là. Et x⁰ ? Et une fonction à la fois paire et impaire : existe-t-elle, et à quoi ressemble sa courbe ?",
        pastille: "Les Grecs classaient déjà les figures par leurs miroirs. 1727 : Euler appelle ces fonctions « pares » et « impares », d'après les exposants de x² et de x³." },

      { t: "Le tableau des signes", c: "Dresser un tableau de signes d'un produit ou d'un quotient", v: "annonce",
        f: P.fond() + `<rect x="170" y="143" width="32" height="26" fill="#f2b705" opacity=".45"/>` + `<path class="e" d="M28 44H300M28 76H300M28 108H300M28 140H300M28 44V170M108 44V170M300 44V170"/>` +
          T(70, 66, "x", "s") + T(120, 66, "−∞", "s") + T(164, 66, "−3", "s") + T(208, 66, "2", "s") + T(252, 66, "+∞", "s") +
          ligne(98, "x + 3", ["−", "0", "+", "", "+"]) + ligne(130, "x − 2", ["−", "", "−", "0", "+"]) + ligne(162, "produit", ["+", "0", "−", "0", "+"]) + T(160, 190, "négatif entre −3 et 2", "s"),
        r: "Une fonction affine ax + b change de signe une seule fois, en x = −b/a. Pour le signe d'un produit, on dresse un tableau : une ligne par facteur, le signe de chaque facteur sur chaque intervalle, puis la règle des signes colonne par colonne. (x − 2)(x + 3) est négatif entre −3 et 2. Pour un quotient, une double barre marque la valeur interdite.",
        p: "PETITE ANNONCE. Cherche signe de (x − 2)(x + 3) entre −3 et 2. Perdu dans un tableau. Reconnaissable à son air négatif. Récompense : deux zéros, en −3 et en 2, offerts.",
        pastille: "Vers 628, Brahmagupta pose la règle des signes avec des dettes et des biens : une dette par une dette fait un bien. La double barre est une habitude de l'école française." },

      { t: "La courbe qui raconte", c: "Modéliser une situation par une fonction, et savoir jusqu'où", v: "histoire",
        f: P.fond() + axes(40, 170, 300, 20) + F.trace((v) => [40 + 1.85 * v, 170 - 0.8 * v * v / 100], 0, 135, 40) + F.ronds([[132.5, 150], [225, 90], [280.5, 34.8]], 7, "o") +
          T(132, 190, "50", "s") + T(225, 190, "100", "s") + T(280, 190, "130", "s") + T(96, 40, "d = v² / 100", "s") + T(246, 128, "169 m", "s") + T(74, 150, "25 m", "s"),
        r: "Modéliser, c'est choisir une fonction qui colle aux mesures, puis la faire parler. Distance de freinage sur route mouillée : 25 m à 50 km/h, 100 m à 100 km/h : le carré de la vitesse, d = v²/100, v en km/h, d en mètres. Pour s'arrêter en 50 m : 71 km/h. À 130 km/h, juste au-delà des mesures, il prévoit 169 m, à vérifier ; loin de ce qu'on a mesuré (route verglacée, 300 km/h), il ne garantit plus rien.",
        p: "En 1686, Leibniz soutient que la « force » d'un corps en mouvement vaut m v² ; Descartes tenait pour m v. Cinquante ans de dispute, et les deux avaient raison : m v est la quantité de mouvement, ½ m v² l'énergie. C'est le carré qui fait qu'à vitesse double, la distance de freinage quadruple.",
        pastille: "1740 : Émilie du Châtelet, dans ses Institutions de physique, tranche pour Leibniz avec les billes de 's Gravesande lâchées dans l'argile : deux fois plus vite, quatre fois plus profond.",
        pont: "Le compteur de vitesse : la distance en fonction du temps est une courbe qui raconte le trajet. Sa pente dira la vitesse, l'année d'après." },
    ],
  });
}

// Range les cartes du lycée dans leur île : chaque carte doit porter le titre d'une étape « L » de l'île.
// Elle reçoit son niveau (« n ») et prend la place d'une éventuelle carte du cran 1 de même titre.
function rangerAuLycee(LYCEE) {
for (const [id, cartes] of Object.entries(LYCEE)) {
  const ile = [MATHS, PHYSIQUE, CHIMIE, MACHINES].map((s) => s[id]).find(Boolean);
  const rang = (c) => ile.etapes.findIndex((e) => e[0] === c.t);
  for (const c of cartes) {
    if (rang(c) < 0) throw new Error("carte du lycée sans étape : " + id + " · " + c.t);
    if (ile.etapes[rang(c)][2] !== "L") throw new Error("pas une étape du lycée : " + id + " · " + c.t);
    c.n = "L"; c.neuf = true;
    const ancienne = ile.cartes.find((x) => x.t === c.t);
    if (ancienne) { c.plat = ancienne.f; ile.cartes = ile.cartes.filter((x) => x !== ancienne); }
  }
  ile.cartes = [...ile.cartes, ...cartes].sort((a, b) => rang(a) - rang(b));
}
}

rangerAuLycee(LYCEE_1);
