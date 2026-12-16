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
  // LE CRAN 3 (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 5, tranche M4a) : ces neuf cartes sortent
  // au moule de la brique. Leurs dessins sont refaits : deux couleurs (l'encre, la couleur de l'île),
  // le violet des MESURES en pointillé (classe « m »), une seule chose dessinée, les nombres utiles
  // et rien d'autre comme texte ; ni fond de papier, ni ombre, ni reflet, ni dégradé (plus de
  // P.fond, P.ombre, P.pave, P.lum). Le sujet de chaque dessin ne change pas ; le trait, si.
  // Une machine à nombres : une boîte à la couleur de l'île, une fente de chaque côté.
  const machine = (x, y, w, h) => `<rect class="f" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<rect class="n" x="${x - 4}" y="${y + h / 2 - 5}" width="12" height="10" rx="2"/><rect class="n" x="${x + w - 8}" y="${y + h / 2 - 5}" width="12" height="10" rx="2"/>`;
  // Un point posé sur une courbe : un rond blanc cerclé d'encre.
  const point = (x, y, r = 6) => `<circle class="w" cx="${x}" cy="${y}" r="${r}"/>`;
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
        f: machine(104, 58, 112, 84) + T(160, 114, "f", "G") + T(44, 74, "3") + F.fl(60, 68, 98, 68) + T(44, 124, "5") + F.fl(60, 118, 98, 118) +
          F.fl(222, 68, 258, 68) + T(278, 74, "7") + F.fl(222, 118, 258, 118) + T(280, 124, "11"),
        r: "Une fonction est une machine : à chaque nombre qui entre, elle fait sortir un seul nombre. La sortie de 3 s'appelle l'image de 3, notée f(3) ; 3 est un antécédent de f(3). Pour f(x) = 2x + 1 : f(3) = 7, f(5) = 11, et 21 a pour antécédent 10. Une entrée n'a qu'une image ; une sortie peut avoir plusieurs antécédents.",
        p: "« Je suis la boîte. Glisse 3, je rends 7 ; glisse 5, je rends 11. Tu crois m'avoir percée à jour ? Glisse −½. Je rends 0, et je ne dirai pas comment. »",
        pastille: "1837 : Dirichlet donne la définition qu'on apprend encore : une sortie pour chaque entrée, peu importe la recette. Avant lui, Euler (1748) exigeait une formule." },

      { moule: "brique",
        resume: "La courbe d'une fonction, c'est tous ses points (x ; f(x)) : une image se lit en montant jusqu'à la courbe, un antécédent en partant de l'axe vertical.",
        adresse: "Un électrocardiogramme est une courbe du temps : le médecin y lit l'instant d'un pic (un antécédent) et sa hauteur (une image).",
        t: "Le portrait de la machine", c: "Lire une image et des antécédents sur une courbe", v: "pince", ref: "Animal Crossing",
        f: axes(48, 170, 300, 20) + F.trace((t) => [48 + 50 * t, 150 - 18 * t - 40 * Math.sin(1.6 * t)], 0, 5, 50) + `<path class="m" d="M248 170V74M248 74H48"/>` +
          point(248, 74, 7) + T(248, 192, "4", "s") + T(26, 79, "f(4)", "s"),
        r: "La courbe d'une fonction est l'ensemble des points (x ; f(x)) : à chaque entrée son point, l'entrée en abscisse, la sortie en ordonnée. Lire f(4) : monter de 4 jusqu'à la courbe, puis lire à gauche. Trouver les antécédents de 2 : partir de 2 sur l'axe vertical, aller jusqu'à la courbe autant de fois qu'elle passe, et redescendre.",
        p: "Dans Animal Crossing, le cours des navets change deux fois par jour. Des joueurs relèvent chaque prix et posent les points. C'est le seul endroit du jeu où un navet devient une fonction, et le portrait est ressemblant.",
        pastille: "1637 : Descartes, dans la Géométrie, relie une courbe à une équation en x et y. Le mot « fonction » vient de Leibniz, dès 1673 ; il se fixe en 1694, dans ses lettres à Jean Bernoulli.",
        pont: "La caractéristique d'un dipôle est le portrait d'une machine : on entre une tension, il sort un courant. Pour la résistance, une droite ; pour la lampe, une courbe qui se couche." },

      { moule: "brique",
        resume: "Résoudre f(x) = k ou f(x) < g(x) avec les courbes : on cherche où elles croisent la droite d'ordonnée k, ou bien où l'une passe sous l'autre.",
        adresse: "Le seuil de rentabilité d'une entreprise : le point où la courbe des recettes croise celle des coûts. Avant, elle perd ; après, elle gagne.",
        t: "Là où les courbes se croisent", c: "Résoudre f(x) = k et f(x) < g(x) avec les courbes", v: "defi",
        f: axes(40, 170, 300, 20) + `<path class="e" d="M40 170L296 38"/>` + `<path class="a" d="M40 148L296 60"/>` + `<path class="m" d="M168 170V104"/>` + point(168, 104, 7) +
          T(168, 192, "40", "s") + T(96, 112, "10 + 0,5x", "s") + T(226, 54, "0,75x", "s"),
        r: "Les solutions de f(x) = k sont les abscisses des points où la courbe de f croise la droite horizontale d'ordonnée k. Celles de f(x) < g(x) : les abscisses où la courbe de f passe sous celle de g. Deux forfaits, 10 + 0,5x et 0,75x, se croisent en x = 40 : au-delà de 40 minutes, l'abonnement est le moins cher. La courbe répond, le calcul précise.",
        p: "Relève les tarifs de deux forfaits de téléphone, trace les deux droites sur une même feuille, et trouve le nombre de minutes où elles se croisent. Puis regarde ta propre consommation du mois : es-tu du bon côté du croisement ?",
        pastille: "Vers 250 av. J.-C., Archimède coupe une parabole par une droite et calcule l'aire entre les deux. 1637 : avec Descartes, croiser deux courbes devient résoudre deux équations.",
        pont: "Le message codé du ressort : force et allongement font une droite. Lire la courbe, c'est lire le ressort sans le toucher." },

      { moule: "brique",
        resume: "Croissante quand la courbe monte vers la droite, décroissante quand elle descend ; le tableau de variations résume tout : des flèches, les valeurs aux bouts.",
        adresse: "La courbe de température d'un bulletin météo monte jusqu'au milieu de l'après-midi, puis redescend : un tableau de variations sans le nom.",
        t: "Ça monte, ça descend", c: "Dresser un tableau de variations", v: "absurde",
        f: axes(40, 170, 300, 20) + F.trace((t) => [40 + 80 * t, 170 - 20 * (7.5 * t - 2.5 * t * t)], 0, 3, 40) + `<path class="m" d="M160 170V57.5M160 57.5H40"/>` + point(160, 57.5, 7) +
          F.fl(70, 150, 128, 86, true) + F.fl(192, 86, 250, 150, true) + T(160, 192, "1,5", "s") + T(22, 62, "5,6", "s"),
        r: "Une fonction est croissante sur un intervalle quand sa courbe monte en allant vers la droite : plus x est grand, plus f(x) est grand. Décroissante quand elle descend. Le tableau de variations résume la courbe : des flèches qui montent et descendent, les valeurs aux bouts, le maximum, le minimum. Une balle lancée : hauteur croissante jusqu'à 1,5 s, puis décroissante.",
        p: "Un tableau de variations, c'est une randonnée racontée par quelqu'un qui n'a jamais regardé le paysage : « ça monte jusqu'à 1 200, ça descend jusqu'à 800, ça remonte ». On ne sait rien de la forêt. On sait exactement où l'on a eu mal aux jambes.",
        pastille: "1684 : Leibniz publie six pages, « une nouvelle méthode pour les maxima et les minima » : où une courbe cesse de monter. Le tableau à flèches est une habitude française, rare en Allemagne.",
        pont: "Le sable et la mer : la température du sable monte le matin et redescend le soir. Son tableau de variations se lit sur le thermomètre." },

      { moule: "brique",
        resume: "x² dessine une parabole, un bol posé sur l'origine ; 1/x dessine une hyperbole, deux branches qui s'approchent des axes sans jamais les toucher.",
        adresse: "Une antenne parabolique, un phare de voiture : la forme de x² tournée sur elle-même. Ce qui arrive parallèle à l'axe se concentre au foyer.",
        t: "La parabole et l'hyperbole", c: "Reconnaître les courbes de x² et de 1/x", v: "chiffre", ref: "Super Mario",
        f: `<path class="e" d="M30 166H150M90 176V20"/>` + F.trace((t) => [90 + 28 * t, 166 - 15 * t * t], -2, 2, 30) + `<path class="e" d="M170 100H300M230 176V24"/>` +
          F.trace((t) => [230 + 20 * t, 100 - 20 / t], 0.3, 3.3, 30) + F.trace((t) => [230 - 20 * t, 100 + 20 / t], 0.3, 3.3, 30) + T(56, 40, "x²", "s") + T(290, 56, "1/x", "s"),
        r: "La fonction carré, x ↦ x², a pour courbe une parabole : un bol posé sur l'origine, symétrique, qui descend puis monte. La fonction inverse, x ↦ 1/x, définie pour x ≠ 0, a pour courbe une hyperbole : deux branches qui s'approchent des axes sans jamais les toucher. x² est décroissante puis croissante ; 1/x est décroissante sur chacun de ses deux morceaux.",
        p: "Dans Super Mario, un saut, c'est la courbe de x² la tête en bas… en deux morceaux : le jeu tire Mario plus fort vers le bas à la descente qu'à la montée. 1/x, lui, fait un million à l'entrée 0,000 001 : aucun jeu ne l'a jamais dessiné en entier.",
        pastille: "Vers 200 av. J.-C., Apollonius nomme la parabole et l'hyperbole en coupant un cône. 1609 : Kepler trouve leur sœur, l'ellipse, dans le ciel ; 1662 : Boyle, dans un tube en J, p × V constant.",
        pont: "La seringue bouchée : pression fois volume reste constant. La courbe de Boyle-Mariotte est l'hyperbole de 1/x." },

      { moule: "brique",
        resume: "x³ monte partout, en traversant l'origine à plat ; √x n'existe qu'à partir de 0 et monte de moins en moins vite. Entre 0 et 1, l'ordre des courbes s'inverse.",
        adresse: "Près de la plage, une vague avance à la racine carrée de la profondeur : c'est √x qui dit pourquoi les vagues ralentissent en arrivant.",
        t: "Le cube et la racine", c: "Reconnaître les courbes de x³ et de √x", v: "pique",
        f: axes(40, 170, 300, 20) + F.trace((x) => [40 + 120 * x, 170 - 56 * x * x], 0, 1.6, 30, "t") + F.trace((x) => [40 + 120 * x, 170 - 56 * x * x * x], 0, 1.33, 30, "e") +
          F.trace((x) => [40 + 120 * x, 170 - 56 * Math.sqrt(x)], 0, 2.1, 40) + `<path class="m" d="M160 170V114"/>` + point(160, 114, 7) + T(160, 192, "1", "s") + T(196, 34, "x³", "s") + T(240, 28, "x²", "s") + T(298, 82, "√x", "s"),
        r: "La fonction cube, x ↦ x³, est croissante partout : sa courbe traverse l'origine en s'aplatissant, et passe du négatif au positif. La racine carrée, x ↦ √x, n'existe que pour x ≥ 0 : sa courbe part de l'origine et monte de moins en moins vite. Entre 0 et 1, √x est au-dessus de x² et x³ en dessous ; après 1, l'ordre s'inverse.",
        p: "Les gens confondent « partir vite » et « aller loin ». Entre 0 et 1, la racine carrée est devant tout le monde ; passé 1, le cube la laisse sur place. Ça ne dit rien du départ. Demande à la tortue.",
        pastille: "1525 : Christoph Rudolff écrit pour la première fois le signe √, un r allongé, celui de radix, la racine. Archimède savait déjà qu'une sphère remplit les deux tiers de son cylindre." },

      { moule: "brique",
        resume: "Paire : f(−x) = f(x), un miroir vertical, comme x². Impaire : f(−x) = −f(x), un demi-tour la remet en place, comme x³. La plupart n'ont ni l'un ni l'autre.",
        adresse: "L'énergie d'un ressort est paire en x : étirer ou comprimer coûte pareil. Sa force de rappel est impaire : elle change de sens avec x.",
        t: "La courbe dans le miroir", c: "Reconnaître une fonction paire ou impaire", v: "question",
        f: `<path class="e" d="M20 156H150"/><path class="m" d="M85 180V18"/>` + F.trace((t) => [85 + 28 * t, 156 - 22 * t * t], -2.2, 2.2, 30) + `<path class="e" d="M170 100H300M235 180V20"/>` +
          F.trace((t) => [235 + 30 * t, 100 - 8 * t * t * t], -1.9, 1.9, 40) + `<circle class="n" cx="235" cy="100" r="6"/>` + `<path class="m" d="M262 72A38 38 0 0 1 262 128"/>` +
          T(40, 40, "x²", "s") + T(286, 40, "x³", "s"),
        r: "Une fonction est paire quand f(−x) = f(x) : sa courbe est symétrique par rapport à l'axe vertical, comme x². Elle est impaire quand f(−x) = −f(x) : sa courbe est symétrique par rapport à l'origine, un demi-tour la remet en place, comme x³ et 1/x. La plupart des fonctions ne sont ni l'une ni l'autre : x² + x n'a pas de miroir.",
        p: "x² est paire, x³ impaire, x⁴ paire, x⁵ impaire : les exposants pairs donnent des fonctions paires, le mot vient de là. Et x⁰ ? Et une fonction à la fois paire et impaire : existe-t-elle, et à quoi ressemble sa courbe ?",
        pastille: "Les Grecs classaient déjà les figures par leurs miroirs. 1727 : Euler appelle ces fonctions « pares » et « impares », d'après les exposants de x² et de x³." },

      { moule: "brique",
        resume: "Le signe d'un produit : une ligne par facteur, un signe par intervalle, un zéro sous chaque valeur qui annule, puis la règle des signes colonne par colonne.",
        adresse: "Giac, le calculateur du jeu, résout une inéquation en cherchant d'abord où chaque facteur s'annule : un tableau de signes par la machine.",
        formule: "(x-2)(x+3)",
        t: "Le tableau des signes", c: "Dresser un tableau de signes d'un produit ou d'un quotient", v: "annonce",
        // « −∞ » ne touche plus le trait vertical : il est décalé de 6 unités vers la droite (réponse 7 de claude.ai).
        f: `<rect class="o" x="172" y="144" width="28" height="24" rx="4"/>` + `<path class="e" d="M28 44H300M28 76H300M28 108H300M28 140H300M28 44V172M108 44V172M300 44V172"/>` +
          T(70, 66, "x", "s") + T(126, 66, "−∞", "s") + T(164, 66, "−3", "s") + T(208, 66, "2", "s") + T(256, 66, "+∞", "s") +
          ligne(98, "x + 3", ["−", "0", "+", "", "+"]) + ligne(130, "x − 2", ["−", "", "−", "0", "+"]) + ligne(162, "produit", ["+", "0", "−", "0", "+"]),
        r: "Une fonction affine ax + b change de signe une seule fois, en x = −b/a. Pour le signe d'un produit, on dresse un tableau : une ligne par facteur, le signe de chaque facteur sur chaque intervalle, puis la règle des signes colonne par colonne. (x − 2)(x + 3) est négatif entre −3 et 2. Pour un quotient, une double barre marque la valeur interdite.",
        p: "PETITE ANNONCE. Cherche signe de (x − 2)(x + 3) entre −3 et 2. Perdu dans un tableau. Reconnaissable à son air négatif. Récompense : deux zéros, en −3 et en 2, offerts.",
        pastille: "Vers 628, Brahmagupta pose la règle des signes avec des dettes et des biens : une dette par une dette fait un bien. La double barre est une habitude de l'école française." },

      { moule: "brique",
        resume: "Modéliser, c'est choisir la fonction qui colle aux mesures et la faire parler : elle prévoit juste à côté de ce qu'on a mesuré, et ne garantit rien loin de là.",
        adresse: "Les distances d'arrêt du code de la route sortent d'un modèle en v² : de 50 à 100 km/h, pas deux fois plus de freinage, quatre.",
        t: "La courbe qui raconte", c: "Modéliser une situation par une fonction, et savoir jusqu'où", v: "histoire",
        // Les deux mesures (50 et 100 km/h) sont des points pleins ; la prévision (130 km/h), au-delà des mesures, un point creux.
        f: axes(40, 170, 300, 20) + F.trace((v) => [40 + 1.85 * v, 170 - 0.8 * v * v / 100], 0, 135, 40) + F.ronds([[132.5, 150], [225, 90]], 7, "n") + point(280.5, 34.8, 7) +
          `<path class="m" d="M280.5 170V34.8"/>` + T(132, 192, "50", "s") + T(225, 192, "100", "s") + T(280, 192, "130", "s") + T(106, 44, "d = v² / 100", "s") + T(244, 32, "169", "s"),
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
