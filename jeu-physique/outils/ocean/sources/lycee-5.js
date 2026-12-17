// Les cartes du lycée, lot 5 : « Les Formes », « Le Hasard » et la mer des machines (9 décembre 2026). Huit cartes, une par
// étape « L » que le parcours de seconde en maths traverse sur ces îles : La carte au trésor 3 (les rails, la flèche
// étirée, la droite en trois nombres), Règle et compas 1 (le projeté orthogonal), Les dés 1 (réunion, intersection,
// contraire), Le sondage 1 (la fluctuation), Le python 2 (la liste, la simulation). Le lot 4 (La Matière et Les Réactions)
// n'est pas encore écrit : le numéro suit le tableau de CARTES-POKEMON.md § 6, pas l'ordre d'écriture.
// Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : sur une île de neuf cartes ou moins, chacune une
// fois (La carte au trésor arrive à neuf : voix, annonce, pique, les trois qui restaient ; Les dés, Le sondage et Le python
// prennent parmi celles qui restaient). Règle et compas passe à douze cartes : la règle n'y vaut que niveau par niveau.
// Refs : Pac-Man (le fantôme rose vise quatre cases devant), Star Wars (3 720 contre 1), Human Resource Machine (la
// première case du sol porte le numéro 0). Une sur trois au plus sur chaque archipel, et aucun univers deux fois.
// LES PASTILLES SONT RECOUPÉES, aucune ne garde « à vérifier » (9 décembre 2026, sources dans COLLEGE-ET-LYCEE.md § 55) :
//   Seki 1683 et Leibniz 1693 (MacTutor, « Matrices and determinants ») ; Hamilton, 11 novembre 1844, « vector » et
//   « scalar », vehere (MacTutor, « Earliest Known Uses », V) ; Fermat, l'Isagoge vers 1636, publiée en 1679 (Britannica,
//   Wikisource) ; Euclide, Éléments I, 12 (Heath 1908, Joyce) ; Méré et Pascal, 1654 (MathWorld, lettre du 29 juillet 1654) ;
//   Buffon, 4 040 lancers et 2 048 faces, Essai d'arithmétique morale, 1777 (Poisson 1837, trad. Pulskamp) ; Dijkstra,
//   EWD831 du 11 août 1982 (archives de l'université du Texas) ; la RAND, A Million Random Digits, 1955 (rand.org).
// Trois ponts, mot pour mot la phrase d'une lanterne : tresor11 (chute11), sondage9 (coeur2), python12 (des3).
// Les cinq autres étapes n'ont pas de lanterne : leur carte n'a que la pastille.
//
// LE MOULE DE LA BRIQUE (tranche M4c, 17 décembre 2026, PROCHAINE-TRANCHE.md du 16/12 à 22 h, § 2.3) : les huit cartes
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.4 de la version du 16/12 à 20 h 15, quatre
// formules), et leurs dessins au CRAN 3 : ni fond, ni ombre, ni reflet, ni dégradé ; deux couleurs, l'encre et la couleur de
// l'île ; la mesure en pointillé violet (classe m) ; des nombres, des signes, un mot au plus par étiquette. Le sujet de
// chaque dessin est gardé : l'ombre au pied du mur perd sa lampe et son crayon (le récit de la phrase), et garde le
// projeté ; la liste perd sa phrase « le premier porte le numéro 0 » (les numéros sont écrits sous les cases).
const LYCEE_5 = {};
{
  // Une face de dé, de côté 36, centrée en (cx, cy), avec ses n points.
  const POINTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const de = (cx, cy, n, cls = "w") => `<rect class="${cls}" x="${cx - 18}" y="${cy - 18}" width="36" height="36" rx="6"/>` +
    F.ronds(POINTS[n].map(([i, j]) => [cx + 9 * i, cy + 9 * j]), 3.5, "n");
  // Un quadrillage de petits points beiges, au pas donné, sur un rectangle.
  const points = (x0, y0, colonnes, rangees, pas) => F.ronds(Array.from({ length: colonnes * rangees }, (_, k) => [x0 + pas * (k % colonnes), y0 + pas * Math.floor(k / colonnes)]), 2, "q");
  // Une rangée de résultats d'échantillons, dessinés en points sur l'axe des fréquences (0,4 à gauche, 0,6 à droite) :
  // un pas d'écart vers le haut ou le bas, pour que deux points voisins ne se cachent pas.
  const xDeLaFrequence = (f) => r1(160 + (f - 0.5) * 1000);
  const echantillons = (frequences, y, r = 4.5) => F.ronds(frequences.map((f, i) => [xDeLaFrequence(f), y + ((i * 3) % 5 - 2) * 5]), r, "f");
  // Une case d'une liste : son contenu dedans, son numéro dessous.
  const casier = (i, nom, cls = "w") => { const x = 22 + 72 * i; return `<rect class="${cls}" x="${x}" y="${80}" width="62" height="46" rx="6"/>` + T(x + 31, 109, nom, "s") + T(x + 31, 160, String(i), "G"); };

  Object.assign(LYCEE_5, {
    tresor: [
      { t: "Les rails", c: "Reconnaître deux vecteurs colinéaires par le déterminant", v: "voix",
        moule: "brique",
        resume: "Deux vecteurs sont colinéaires quand l'un est un multiple de l'autre. Un calcul le dit, le déterminant : xy′ − x′y = 0. Parallèles, alignés : même test.",
        adresse: "Un GPS teste avec ce déterminant si un point est sur une route : zéro, il est dessus ; sinon, le signe dit de quel côté il se trouve.",
        formule: "xy' - x'y = 0",
        // Deux rails parallèles ; sur l'un la flèche (2 ; 3), sur l'autre la flèche (6 ; 9), trois fois plus longue ; le calcul qui le dit.
        f: `<path class="d" d="M40 160L140 10M180 160L280 10"/>` + F.fl(52, 142, 84, 94, true) + F.fl(184, 154, 280, 10) +
          T(112, 128, "(2 ; 3)", "s") + T(196, 64, "(6 ; 9)", "s") + T(160, 190, "2 × 9 − 6 × 3 = 0", "s"),
        r: "Deux vecteurs u(x ; y) et v(x′ ; y′) sont colinéaires quand l'un est un multiple de l'autre : (6 ; 9) = 3 × (2 ; 3). Un seul calcul le dit, le déterminant : xy′ − x′y = 0. Ici, 2 × 9 − 6 × 3 = 0. Deux droites aux vecteurs directeurs colinéaires sont parallèles, et trois points A, B, C sont alignés quand AB et AC sont colinéaires.",
        p: "« Je suis le rail (6 ; 9). Mon voisin (2 ; 3) me trouve long : je suis seulement trois fois lui. 2 × 9 − 6 × 3 = 0, c'est notre contrat. On ne se croisera jamais, et on ne se quittera jamais non plus. »",
        pastille: "1683 : Seki, au Japon ; 1693 : Leibniz, dans une lettre à L'Hôpital. Chacun de son côté invente le déterminant, ce calcul xy′ − x′y qui dit si deux flèches sont parallèles." },

      { t: "La flèche étirée", c: "Multiplier un vecteur par un nombre, calculer sa longueur", v: "annonce", ref: "Pac-Man",
        moule: "brique",
        resume: "Multiplier un vecteur par un nombre multiplie ses deux coordonnées ; −1 le retourne. Sa longueur, la norme, sort de Pythagore : √(3² + 2²) = √13.",
        adresse: "Dans un jeu vidéo, la vitesse du personnage est un vecteur : « courir » le multiplie par 2, et sa norme est ce que le compteur affiche.",
        formule: "\\|\\vec u\\| = \\sqrt{x^2 + y^2}",
        // Le quadrillage ; la flèche (3 ; 2), ses deux pas mesurés ; la même, étirée deux fois ; sa longueur.
        f: points(40, 26, 11, 7, 24) + `<path class="m" d="M40 170H112V122"/>` + F.fl(40, 170, 184, 74) + F.fl(40, 170, 112, 122, true) +
          T(76, 192, "3", "s") + T(126, 152, "2", "s") + T(152, 134, "(3 ; 2)", "s") + T(234, 80, "(6 ; 4)", "s") + T(250, 140, "× 2", "X") + T(236, 190, "√13 ≈ 3,6", "s"),
        r: "Le vecteur (3 ; 2) se lit dans le quadrillage : 3 vers la droite, 2 vers le haut. Le multiplier par un nombre multiplie ses deux coordonnées : 2 × (3 ; 2) = (6 ; 4), 1,5 × (3 ; 2) = (4,5 ; 3), et −1 le retourne. Sa longueur, la norme, sort de Pythagore : √(3² + 2²) = √13 ≈ 3,6. Doubler le vecteur double sa longueur.",
        p: "PETITE ANNONCE. Fantôme rose cherche Pac-Man. Méthode : prendre sa position, ajouter 4 fois le vecteur de sa direction, foncer. Quand il monte, un bug m'envoie aussi 4 cases à gauche. Réclamations au programmeur, en 1980.",
        pastille: "1844, à Dublin : Hamilton lance les mots « vecteur », du latin vehere, transporter, et « scalaire », de scala, l'échelle des réels, les nombres qui étirent les flèches.",
        pont: "La vitesse est une flèche : deux coordonnées, une longueur. Doubler la vitesse, c'est multiplier le vecteur par 2, la flèche étirée de la carte au trésor." },

      { t: "La droite en trois nombres", c: "Lire et utiliser l'équation cartésienne d'une droite", v: "pique",
        moule: "brique",
        resume: "Toute droite a une équation ax + by + c = 0 : un point est dessus quand l'égalité tient, et (−b ; a) la dirige. Pas unique ; la verticale a la sienne.",
        adresse: "Quand un logiciel recadre une image, chaque bord du cadre est une équation ax + by + c = 0, et son signe dit de quel côté est chaque pixel.",
        formule: "ax + by + c = 0",
        // Le repère : l'origine en (60 ; 186), 20 points par unité. Le rail passe par (0 ; 1) et (3 ; 3) ; la flèche (3 ; 2) va
        // de l'un à l'autre, et le point (6 ; 4) reste un cran sous le rail (point sur la droite plein, point hors d'elle creux).
        f: `<path class="e" d="M40 186H300M60 190V12"/>` + `<path class="a" d="M60 166L270 26"/>` + F.fl(60, 166, 120, 126, true) +
          F.ronds([[120, 126]], 7, "f") + F.ronds([[180, 106]], 7, "w") + T(98, 108, "(3 ; 3)", "s") + T(112, 166, "(3 ; 2)", "s") + T(218, 120, "(6 ; 4)", "s") + T(228, 146, "2x − 3y + 3 = 0"),
        r: "Toute droite a une équation ax + by + c = 0. Le rail 2x − 3y + 3 = 0 passe par (3 ; 3), car 6 − 9 + 3 = 0, et pas par (6 ; 4), car 12 − 12 + 3 = 3. Le vecteur (−b ; a), ici (3 ; 2), dirige la droite. L'équation n'est pas unique : 4x − 6y + 6 = 0 décrit le même rail. Et la verticale x = 3 a la sienne.",
        p: "On t'a appris y = mx + p, et tu te croyais tranquille. Puis arrive x = 3, la droite verticale : pas de pente, pas d'équation réduite. L'équation cartésienne l'accueille sans faire d'histoires, 1x + 0y − 3 = 0. Elle ne laisse personne dehors.",
        pastille: "Vers 1636, Fermat écrit l'équation d'une droite, un an avant la Géométrie de Descartes. Il ne publie rien : son texte paraît en 1679, quatorze ans après sa mort." },
    ],

    compas: [
      { t: "L'ombre au pied du mur", c: "Construire le projeté orthogonal d'un point sur une droite", v: "defi",
        moule: "brique",
        resume: "Le projeté orthogonal de A sur la droite d est le pied H de la perpendiculaire : le point de d le plus proche de A. La distance de A à d, c'est AH.",
        adresse: "L'appli de randonnée mesure ton écart au sentier en projetant ta position sur le tracé : la distance au sentier, c'est AH.",
        // La droite d ; le point A ; la perpendiculaire, mesurée, jusqu'à son pied H (l'angle droit marqué) ; un autre point M de d, plus loin.
        f: `<path class="e" d="M20 160H300"/>` + `<path class="m" d="M130 52V160"/>` + `<path class="t" d="M130 52L230 160"/>` + `<path class="e" d="M130 146H144V160"/>` +
          F.ronds([[130, 52]], 7, "f") + F.ronds([[130, 160], [230, 160]], 6, "w") +
          T(110, 50, "A", "G") + T(130, 186, "H", "s") + T(230, 186, "M", "s") + T(290, 150, "d", "s") + T(232, 92, "AH < AM", "s"),
        r: "Le projeté orthogonal du point A sur la droite d est le pied H de la perpendiculaire à d qui passe par A. C'est le point de d le plus proche de A : pour tout autre point M de d, le triangle AHM est rectangle en H, et AM² = AH² + HM² > AH². La distance du point A à la droite d, c'est AH.",
        p: "Ce soir, tiens un crayon penché sous une lampe placée juste au-dessus. Son ombre sur la table va de son pied au pied de la pointe. Redresse-le : l'ombre rétrécit jusqu'à un point. Penche-le : l'ombre est-elle jamais plus longue que le crayon ?",
        pastille: "Vers 300 av. J.-C., Euclide (Éléments, I, 12) abaisse une perpendiculaire à la règle et au compas : un cercle centré au point coupe la droite deux fois, le pied est au milieu." },
    ],

    des: [
      { t: "Ou bien, et aussi", c: "Calculer la probabilité d'une réunion, d'une intersection, d'un contraire", v: "histoire", ref: "Star Wars",
        moule: "brique",
        resume: "« A ou B », la réunion ; « A et B », l'intersection. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois. Le contraire de A : 1 − P(A).",
        adresse: "Un avion à deux moteurs : la panne des deux, c'est P(A ∩ B), minuscule ; « au moins un moteur qui tourne », son contraire, 1 − P(A ∩ B).",
        formule: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
        // Les six faces ; « pair » entouré en pointillé, « plus de 4 » en trait plein ; le 6, dans les deux, en pâle.
        f: `<rect class="d" x="106" y="66" width="144" height="64" rx="14"/><rect class="e" style="fill:none" x="202" y="76" width="100" height="66" rx="14"/>` +
          de(34, 102, 1) + de(82, 102, 3) + de(130, 102, 2) + de(178, 102, 4) + de(226, 102, 6, "o") + de(274, 102, 5) +
          T(178, 56, "pair", "s") + T(252, 166, "plus de 4", "s") + T(150, 192, "3/6 + 2/6 − 1/6 = 4/6", "s"),
        r: "« A ou B », la réunion A ∪ B, réussit quand l'un des deux au moins se produit ; « A et B », l'intersection A ∩ B, quand les deux arrivent ensemble. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois. Sur un dé, pair ou plus de 4 : 3/6 + 2/6 − 1/6 = 4/6. Le contraire de A, noté Ā : P(Ā) = 1 − P(A).",
        p: "Dans L'Empire contre-attaque, C-3PO annonce 3 720 contre 1 pour traverser un champ d'astéroïdes. Han Solo ne veut pas le savoir. Le droïde aurait pu dire le contraire : 3 720 chances sur 3 721 de s'écraser. Ils passent quand même.",
        pastille: "1654 : Méré demande à Pascal pourquoi un six en 4 lancers est un bon pari, et un double six en 24 un mauvais. Le contraire répond : 1 − (5/6)⁴ ≈ 0,52 et 1 − (35/36)²⁴ ≈ 0,49." },
    ],

    sondage: [
      { t: "Cent pièces, cent résultats", c: "Mesurer la fluctuation d'échantillonnage", v: "chiffre",
        moule: "brique",
        resume: "D'un échantillon à l'autre, la fréquence change : la fluctuation. Plus l'échantillon est grand, moins elle s'écarte de p : au plus 1/√n, dans 95 % des cas.",
        adresse: "Un sondage sur 1 000 personnes est donné « à 3 points près » : 1/√1 000 ≈ 0,03. Diviser l'erreur par deux demande quatre fois plus de gens.",
        // L'axe des fréquences, de 0,4 à 0,6 ; p = 0,5 mesuré ; vingt échantillons de 100 lancers, étalés ; douze de 10 000, serrés.
        f: `<path class="m" d="M160 26V176"/>` + `<path class="t" d="M40 178H280M60 172V184M160 172V184M260 172V184"/>` +
          echantillons([0.53, 0.46, 0.51, 0.48, 0.55, 0.44, 0.5, 0.52, 0.47, 0.58, 0.49, 0.45, 0.54, 0.51, 0.42, 0.56, 0.5, 0.47, 0.53, 0.49], 64) + `<path class="a" d="M60 92H260"/>` +
          echantillons([0.502, 0.497, 0.5, 0.505, 0.494, 0.499, 0.503, 0.496, 0.501, 0.508, 0.498, 0.493], 138, 3) + `<path class="a" d="M150 160H170"/>` +
          P.tg(14, 34, "100 lancers", "s") + P.tg(14, 116, "10 000 lancers", "s") + T(292, 98, "± 0,1", "s") + T(292, 166, "± 0,01", "s") + T(60, 198, "0,4", "s") + T(160, 198, "0,5", "s") + T(260, 198, "0,6", "s"),
        r: "D'un échantillon à l'autre, la fréquence observée change : c'est la fluctuation d'échantillonnage. Plus l'échantillon est grand, moins elle s'écarte de la proportion p : pour des échantillons de taille n, l'écart entre la fréquence et p reste au plus 1/√n dans environ 95 % des cas. Cent lancers : à 0,1 près ; dix mille : à 0,01 près.",
        p: "Pour diviser la fluctuation par 10, il faut 100 fois plus de lancers. 100 lancers : à 0,1 près. 10 000 : à 0,01 près. Un million : à 0,001 près. Un sondage de 1 000 personnes se trompe d'environ 3 points, et il le sait.",
        pastille: "1777 : Buffon publie 4 040 lancers d'une pièce, et 2 048 faces : 0,507. Avec 1/√4 040 ≈ 0,016, l'écart à 0,5 reste bien dans la fourchette.",
        pont: "Mille dés qui tombent, la moitié qui part à chaque tour : d'un lancer à l'autre le compte fluctue, comme les noyaux qui se désintègrent." },
    ],

    python: [
      { t: "La liste", c: "Créer une liste, lire un élément par son indice, la parcourir", v: "pique", ref: "Human Resource Machine",
        moule: "brique",
        resume: "Une liste range plusieurs valeurs dans une seule variable ; chaque élément a un indice, à partir de 0 ; len() compte, for parcourt, append() ajoute au bout.",
        adresse: "Une liste de lecture est une liste : la chanson d'indice 0 démarre, « suivante » passe à l'indice d'après, l'ajout arrive au bout.",
        // La ligne de code, à l'encre ; les quatre cases et leurs indices, à partir de 0 ; la case lue, en pâle, sous une flèche.
        f: `<rect class="n" x="16" y="14" width="288" height="44" rx="8"/>` + T(160, 43, "classe[2]", "W G") +
          casier(0, "Ana") + casier(1, "Bilal") + casier(2, "Chloé", "o") + casier(3, "Dina") + F.fl(197, 62, 197, 78, true),
        r: "Une liste range plusieurs valeurs dans une seule variable : classe = ['Ana', 'Bilal', 'Chloé']. Chaque élément a un indice, qui commence à 0 : classe[0] vaut 'Ana', classe[2] vaut 'Chloé'. len(classe) donne 3. Pour passer sur chacun : for prenom in classe. Et classe.append('Dina') en ajoute un au bout.",
        p: "En Python, le premier élément d'une liste est l'élément 0. Les informaticiens trouvent ça naturel ; les autres se trompent d'un, souvent, et l'erreur a même un nom : off by one. Human Resource Machine fait pareil : la première case du sol porte le numéro 0.",
        pastille: "11 août 1982 : Dijkstra explique pourquoi numéroter à partir de 0. Une liste de N éléments va de 0 à N − 1, et le numéro d'un élément compte ceux qui le précèdent." },

      { t: "Le dé dans la machine", c: "Simuler une expérience aléatoire en Python", v: "defi",
        moule: "brique",
        resume: "randint(1, 6) imite un dé ; une boucle en lance mille, un compteur garde les six. Le résultat bouge autour de 167 : la fluctuation. Mille gestes, une boucle.",
        adresse: "La météo à dix jours : des milliers de simulations lancées avec de petits hasards au départ ; « 70 % de pluie » compte celles où il pleut.",
        // La ligne de code ; les comptes des six faces sur mille lancers ; la prévision, 167, mesurée en travers.
        f: `<rect class="n" x="16" y="12" width="288" height="44" rx="8"/>` + T(160, 45, "randint(1, 6)", "W G") +
          F.barres([171, 158, 166, 180, 160, 165].map((v) => r1(v * 0.55)), 40, 44, 32, 170) + `<path class="m" d="M34 78.3H298"/>` + P.tg(4, 74, "167", "s") +
          [1, 2, 3, 4, 5, 6].map((n, i) => T(56 + 44 * i, 192, String(n), "s")).join(""),
        r: "Le module random tire des nombres au hasard : randint(1, 6) imite un dé. Une boucle en lance mille, un compteur garde les six. Le résultat change à chaque exécution, autour de 1 000 ÷ 6 ≈ 167 : c'est la fluctuation. Plus on lance, plus la fréquence des six s'approche de 1/6. Simuler, c'est remplacer mille gestes par une boucle.",
        p: "Ce soir, tape dans Python : from random import randint, puis une boucle de mille randint(1, 6) qui compte les six. Lance-la dix fois et note les comptes. Tournent-ils autour de 167 ? Tombent-ils deux fois sur le même nombre ?",
        pastille: "1955 : la RAND Corporation publie un livre d'un million de chiffres au hasard, tirés en 1947 par une roulette électronique : 400 pages. Python en tire autant en une ligne.",
        pont: "Mille lancers à la main, c'est long. Le programme en fait un million, et les fréquences se stabilisent sous tes yeux." },
    ],
  });

  // Les espaces fines insécables (U+202F) : un guillemet ne commence pas une ligne, une coordonnée comme (3 ; 2) ne se coupe
  // pas en deux, et 1/√n reste d'un seul tenant (U+2060, le « joint de mots », ne se voit pas). Le pont n'est pas touché :
  // il doit rester, mot pour mot, la phrase de sa lanterne.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »").replace(/\((\S+) ; (\S+)\)/g, "($1 ; $2)").replace(/1\/√/g, "1/⁠√");
  for (const cartes of Object.values(LYCEE_5)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_5);
