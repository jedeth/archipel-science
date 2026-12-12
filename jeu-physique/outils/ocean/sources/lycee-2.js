// Les cartes du lycée, lot 2 : l'archipel « Les Ondes et la Lumière » (13 décembre 2026). Neuf cartes du lycée, une par étape
// « L » des deux îles (Le tambour 5, Le rayon 4), et les deux cartes du collège du tambour (le riz qui saute, l'écho), qui
// n'avaient pas de carte : l'île en a ainsi sept, une par étape. Règles de CARTES-POKEMON.md, comme lycee-1.js : les formes
// d'humour (sept sur le tambour, une fois chacune ; quatre sur le rayon parmi les cartes du lycée), les refs (Les Dents de la
// mer, Pink Floyd, The dress : avec Lucky Luke, quatre sur dix-neuf cartes de l'archipel), la pastille datée, le pont pris mot
// pour mot dans une lanterne de l'étape. Cinq cartes n'ont pas de lanterne : elles n'ont que la pastille.
const LYCEE_2 = {};
const COLLEGE_15 = {};
{
  const BLEU = "#2b78c5";
  // Un micro sur son pied.
  const micro = (x, base) => `<rect class="g" x="${x - 7}" y="${base - 80}" width="14" height="30" rx="5"/><path class="t" d="M${x} ${base - 50}V${base}M${x - 16} ${base}H${x + 16}"/>`;
  // Un éclat : une étoile à huit branches, pour un bruit sec.
  const eclat = (cx, cy, r) => `<path class="o" d="${Array.from({ length: 16 }, (_, i) => { const [x, y] = P.pt(cx, cy, i % 2 ? r : r * 0.45, i * 22.5); return (i ? "L" : "M") + x + " " + y; }).join("")}Z"/>`;
  // Une bande d'arc-en-ciel, du violet au rouge, entre deux abscisses.
  const COULEURS = ["#6a3fa0", "#2b78c5", "#2a9d8f", "#7cbf3c", "#f2b705", "#f4a261", "#e63946"];
  const arcEnCiel = (x, y, w, h) => COULEURS.map((k, i) => `<rect x="${r1(x + i * w / 7)}" y="${y}" width="${r1(w / 7 + 1)}" height="${h}" fill="${k}"/>`).join("") + `<rect class="e" style="fill:none" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  // Une raie noire dans la bande.
  const raie = (x, y, h, l = 4) => `<rect class="n" x="${x}" y="${y}" width="${l}" height="${h}"/>`;

  Object.assign(COLLEGE_15, {
    tambour: [
      { t: "Le riz qui saute", c: "Montrer qu'un son est une vibration", v: "defi",
        f: P.fond() + P.ombre(150, 176, 100, 8) + `<path class="f" d="M60 118V156Q150 198 240 156V118"/>` + `<ellipse class="w" cx="150" cy="118" rx="90" ry="26"/>` +
          F.ronds([[112, 96], [140, 84], [172, 92], [128, 106], [160, 76], [190, 104]], 4, "o") + `<path class="t" d="M262 36L222 88"/>` + P.boule(266, 32, 10, "g") + T(150, 32, "frappe à côté : les grains sautent", "s"),
        r: "Un son est une vibration qui se propage : la peau du tambour, la corde, la gorge tremblent très vite, et l'air transmet ce tremblement jusqu'au tympan, qui tremble à son tour. Les grains de riz sautent parce que la peau monte et descend des centaines de fois par seconde, trop vite pour l'œil. Plus fort, plus haut : c'est l'amplitude.",
        p: "Tends un film plastique sur un saladier, pose dessus quelques grains de riz et chante une note bien forte à côté, sans toucher. Les grains dansent. Change de note : dansent-ils autant ? Essaie avec un haut-parleur en face du saladier.",
        pastille: "1787 : Chladni saupoudre du sable sur une plaque de cuivre et la fait chanter à l'archet : le sable se range sur les lignes où la plaque ne vibre pas. Montré à Napoléon en 1809 (à vérifier)." },

      { t: "L'écho de la falaise", c: "Expliquer un écho et le principe du sonar", v: "question",
        f: P.fond() + `<path class="g" d="M236 30H300V170H236Z"/>` + P.bonhomme(50, 170, 64, "w") + F.onde(84, 96, 224, 96, 7, 9, BLEU) + F.onde(84, 124, 224, 124, 7, 9, BLEU) + F.fl(200, 80, 228, 80) + F.fl(108, 140, 80, 140) +
          `<path class="d" d="M60 40H236"/>` + T(148, 32, "170 m", "s") + T(148, 190, "aller-retour en une seconde", "s"),
        r: "Le son rebondit sur un obstacle : c'est l'écho. Face à une falaise à 170 m, un cri revient 1 s plus tard : 340 m aller-retour, à 340 m/s. Le sonar fait pareil avec des ultrasons : il envoie un signal, chronomètre l'écho et calcule la distance, d = v × Δt ÷ 2. Le dauphin et la chauve-souris n'ont pas attendu les sous-marins.",
        p: "Dans une grande salle vide, tu entends ton écho ; dans ta chambre, jamais, et pourtant les murs y sont bien plus proches. À partir de quel retard l'oreille sépare-t-elle deux sons ? Et à quelle distance du mur faut-il être pour entendre son nom revenir ?",
        pastille: "1794 : Spallanzani bouche les oreilles de chauves-souris : elles se cognent partout ; les yeux bandés, non. En 1938, Griffin et un micro à ultrasons : elles crient et écoutent l'écho." },
    ],
  });

  Object.assign(LYCEE_2, {
    tambour: [
      { t: "Le tic-tac", c: "Mesurer la période et la fréquence d'un signal périodique", v: "chiffre", ref: "Les Dents de la mer",
        f: P.fond() + `<path class="t" d="M30 100H290"/>` + F.onde(30, 100, 290, 100, 8, 34, BLEU) + `<path class="d" d="M62.5 46V154M127.5 46V154"/>` + F.fl(62.5, 40, 127.5, 40) + T(95, 30, "T", "s") +
          T(160, 180, "T = 2,27 ms, f = 440 Hz", "s") + T(258, 158, "le la", "s"),
        r: "Un signal est périodique quand le même motif se répète. La période T est la durée d'un motif, en secondes ; la fréquence f est le nombre de motifs par seconde, en hertz : f = 1/T. Le la du diapason : f = 440 Hz, T = 1/440 s = 2,27 ms. Plus la fréquence est haute, plus le son est aigu : la hauteur d'un son, c'est sa fréquence.",
        p: "Dans Les Dents de la mer, deux notes qui se répondent, mi et fa, 82 et 87 hertz : cinq hertz d'écart, de plus en plus vite, et toute une plage qui sort de l'eau. La période raccourcit. La peur est un tempo.",
        pastille: "1636 : Mersenne, dans l'Harmonie universelle, mesure la fréquence d'une corde en la comparant à une corde si longue qu'on la voit vibrer. Le hertz honore Hertz depuis 1930 (à vérifier).",
        pont: "Le la du diapason vibre 440 fois par seconde : sa période est 1/440 de seconde, et sa courbe est une vague qui revient, une fonction périodique." },

      { t: "Le coup de pistolet", c: "Mesurer la vitesse du son", v: "pique",
        f: P.fond() + micro(50, 160) + micro(270, 160) + eclat(96, 74, 22) + `<path class="d" d="M50 178H270"/>` + T(160, 194, "100 m", "s") + T(196, 60, "0,29 s plus tard", "s") + T(160, 120, "v = 100 ÷ 0,29 ≈ 345 m/s", "s"),
        r: "Le son met du temps à voyager : dans l'air, environ 340 mètres par seconde, un peu plus quand il fait chaud. Pour le mesurer, deux micros éloignés de d et un bruit sec : le second l'entend avec un retard Δt, et v = d ÷ Δt, 100 m en 0,29 s, 345 m/s. La lumière, un million de fois plus rapide, arrive tout de suite : l'éclair d'abord, le tonnerre après.",
        p: "Compter les secondes entre l'éclair et le tonnerre, puis annoncer « trois secondes, trois kilomètres », c'est charmant, et c'est trois fois trop : à 340 m/s, trois secondes font un kilomètre. L'orage est plus près que l'oncle ne le dit.",
        pastille: "1738 : des académiciens de Paris tirent au canon entre Montmartre et Montlhéry et chronomètrent l'éclair, puis le bruit : 337 m/s (à vérifier). Florence, vers 1660, avait trouvé 350 m/s.",
        pont: "Le robot envoie un cri d'ultrasons et chronomètre l'écho : 340 mètres par seconde, aller et retour. Mesurer la vitesse du son, c'est lui apprendre à voir." },

      { t: "Le mur du bruit", c: "Lire et comparer des niveaux sonores en décibels", v: "absurde",
        f: P.fond() + F.barres([24, 54, 84, 114], 40, 66, 40, 160) + `<path class="e" d="M28 160H300"/>` + [["30 dB", "chuchoter"], ["60 dB", "parler"], ["90 dB", "tondre"], ["110 dB", "concert"]].map(([d, m], i) => T(60 + 66 * i, 182, d, "s") + T(60 + 66 * i, 128 - 30 * i, m, "s")).join("") +
          T(236, 40, "+ 10 dB : × 10", "s"),
        r: "Le niveau sonore se mesure en décibels (dB) : 0 dB, le plus faible son audible ; 30, un chuchotement ; 60, une conversation ; 90, une tondeuse ; 110, un concert. C'est une échelle qui compte les zéros : + 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques ne font pas le double de décibels : + 3 dB seulement.",
        p: "Deux haut-parleurs à 60 dB font 63 dB, pas 120. Pour atteindre 120 dB avec des haut-parleurs de 60, il en faut un million. Le voisin du dessus en possède au moins deux, c'est certain, et il tient à vérifier le million.",
        pastille: "1924 : les Bell Labs créent une unité pour les pertes des lignes téléphoniques ; en 1928 elle devient le décibel, un dixième de bel, pour Graham Bell. Le bel n'a jamais servi (à vérifier).",
        pont: "Dix décibels de plus, dix fois plus de puissance ; un pH de moins, dix fois plus d'acide. Deux échelles qui comptent les zéros." },

      { t: "La même note, deux voix", c: "Distinguer hauteur et timbre, lire un spectre", v: "voix",
        f: P.fond() + `<path class="t" d="M30 60H270M30 140H270"/>` + F.trace((t) => [30 + 240 * t, 60 - 18 * Math.sin(2 * Math.PI * 4 * t)], 0, 1, 120) +
          F.trace((t) => [30 + 240 * t, 140 - 14 * Math.sin(2 * Math.PI * 4 * t) - 7 * Math.sin(2 * Math.PI * 8 * t) - 4 * Math.sin(2 * Math.PI * 12 * t)], 0, 1, 160) + T(292, 64, "flûte", "s") + T(292, 144, "piano", "s") + T(150, 188, "même période, autre forme", "s"),
        r: "Deux instruments qui jouent la même note ont la même fréquence fondamentale, donc la même hauteur. Ce qui les distingue, c'est le timbre : la forme du signal, c'est-à-dire le dosage des harmoniques, les fréquences multiples de la fondamentale (440, 880, 1 320 Hz…). Le spectre d'un son dessine ce dosage : une barre par harmonique, plus ou moins haute.",
        p: "« Je suis le la de la flûte. Mon frère du piano et moi avons la même hauteur, 440 fois par seconde. Lui emmène toute sa famille d'harmoniques ; moi, je viens presque seule. On nous reconnaît de dos. »",
        pastille: "1863 : Helmholtz explique le timbre par le dosage des harmoniques, en collant à son oreille des résonateurs de verre accordés un par un. Fourier avait écrit la somme de sinus en 1822.",
        pont: "La corde pincée chante sa note et ses harmoniques : c'est leur dosage qui fait le timbre. Le spectre du piano et celui de la flûte diffèrent par là." },

      { t: "Ce que l'oreille n'entend pas", c: "Situer le domaine audible, les infrasons et les ultrasons", v: "annonce",
        f: P.fond() + `<path class="e" d="M24 120H296"/>` + `<rect class="f" x="84" y="104" width="130" height="32" rx="6"/>` + T(149, 126, "l'oreille", "s W") + T(84, 156, "20 Hz", "s") + T(214, 156, "20 kHz", "s") +
          T(50, 96, "infrasons", "s") + T(258, 96, "ultrasons", "s") + T(258, 180, "chien 45 kHz, chauve-souris 100 kHz", "s") + T(50, 180, "éléphant, séisme", "s"),
        r: "L'oreille humaine entend de 20 Hz à 20 000 Hz, et le plafond baisse avec l'âge : vers quarante ans, on perd le dessus. En dessous de 20 Hz, les infrasons, qu'on sent plus qu'on ne les entend ; au-dessus de 20 kHz, les ultrasons : le chien monte à 45 kHz, la chauve-souris crie vers 100 kHz, l'échographie travaille à plusieurs mégahertz.",
        p: "PETITE ANNONCE. Sifflet à 25 000 hertz, parfait état, inaudible. Convient au chien, à la chauve-souris et au dauphin. Vendu avec une notice que vous ne pourrez pas écouter. Les adolescents entendent encore le modèle à 17 000 : ne pas l'offrir à un professeur.",
        pastille: "1876 : Francis Galton fabrique un sifflet réglable pour chercher la limite de l'oreille : les chiens l'entendent encore quand les humains ne l'entendent plus. Un savant, un sifflet à chien." },
    ],

    rayon: [
      { t: "La loi du verre", c: "Utiliser la loi de Snell-Descartes", v: "pince",
        f: P.fond() + `<rect class="b" x="20" y="100" width="280" height="80"/>` + `<path class="d" d="M160 20V180"/>` + `<path class="a" d="M64 20L160 100L206 180"/>` + F.fl(170, 118, 199, 168) +
          T(124, 64, "i₁ = 50°", "s") + T(206, 150, "i₂ = 31°", "s") + T(258, 44, "air, n = 1", "s") + T(250, 170, "verre, n = 1,5", "s"),
        r: "Quand la lumière passe de l'air dans le verre, elle se rapproche de la normale : n₁ sin i₁ = n₂ sin i₂, avec n l'indice du milieu (1 pour l'air, 1,5 pour le verre, 1,33 pour l'eau) et i l'angle avec la normale. À 50° dans l'air, 31° dans le verre : sin 50° = 0,77, et 0,77 ÷ 1,5 = 0,51 = sin 31°. La paille cassée, enfin mesurée.",
        p: "La lumière choisit toujours le chemin le plus rapide, et dans le verre elle va plus lentement : elle coupe au plus court là où c'est lent, comme un maître-nageur qui court sur le sable avant de nager. Personne ne lui a appris. Elle n'hésite jamais.",
        pastille: "1621 : Snell trouve la loi des sinus et ne la publie pas ; 1637 : Descartes la publie dans la Dioptrique. Vers 984, Ibn Sahl, à Bagdad, l'avait écrite pour ses lentilles (à vérifier).",
        pont: "La loi du verre s'écrit avec des sinus : n₁ sin i₁ = n₂ sin i₂. La table des cordes d'Hipparque est la première table de sinus, deux mille ans avant Snell." },

      { t: "Le rayon prisonnier", c: "Reconnaître la réflexion totale et expliquer la fibre optique", v: "absurde",
        f: P.fond() + `<path d="M20 60Q160 60 160 110T300 160" fill="none" stroke="#141210" stroke-width="32" stroke-linecap="round"/><path d="M20 60Q160 60 160 110T300 160" fill="none" stroke="#9bd0ee" stroke-width="26" stroke-linecap="round"/>` +
          `<path class="a" style="stroke-width:4" d="M24 52L66 70L108 48L146 92L178 124L216 122L254 152L296 150"/>` + T(100, 172, "il ne sort plus : il rebondit", "s") + T(240, 40, "la fibre", "s"),
        r: "Du verre vers l'air, la lumière s'éloigne de la normale. Au-delà d'un angle limite (42° pour le verre : sin i = 1 ÷ 1,5), aucun rayon réfracté ne peut sortir : tout est réfléchi, c'est la réflexion totale. Une fibre optique s'en sert : le rayon rebondit sur les parois sans jamais sortir et suit le fil sur des kilomètres. Internet passe par là.",
        p: "Un rayon de lumière entre dans une fibre à Marseille, rebondit des milliards de fois contre les parois et ressort à New York sans une égratignure, trente millisecondes plus tard. À la douane, personne ne lui demande rien : il n'est jamais sorti du verre.",
        pastille: "1841 : Daniel Colladon, à Genève, fait suivre à la lumière un jet d'eau courbe : le premier guide de lumière. 1966 : Kao calcule qu'un verre assez pur la porterait loin ; Nobel 2009." },

      { t: "Le code-barres des étoiles", c: "Lire un spectre de raies et reconnaître un élément", v: "chiffre", ref: "Pink Floyd",
        f: P.fond() + arcEnCiel(30, 56, 260, 64) + raie(96, 56, 64) + raie(142, 56, 64) + raie(206, 56, 64) + raie(214, 56, 64) + raie(262, 56, 64) + T(160, 40, "la lumière d'une étoile", "s") +
          T(160, 148, "les raies manquantes", "s") + T(160, 180, "sodium : deux raies jaunes serrées", "s"),
        r: "La lumière d'une étoile, étalée par un prisme, donne un arc-en-ciel strié de raies noires : les atomes de son atmosphère absorbent chacun des couleurs précises. Chaque élément a son code-barres : deux raies jaunes serrées pour le sodium, une rouge et une bleu-vert pour l'hydrogène. Lire les raies, c'est lire la composition d'une étoile à des années-lumière.",
        p: "Le prisme de Pink Floyd étale sept couleurs sur la pochette. Fraunhofer, en 1814, avait compté 574 raies noires dans le spectre du Soleil, et les avait toutes dessinées à la main. On en connaît aujourd'hui des milliers. La pochette n'en montre aucune.",
        pastille: "1814 : Fraunhofer compte 574 raies noires dans le spectre du Soleil, nommées par des lettres. 1859 : Kirchhoff et Bunsen montrent que chaque raie signe un élément : du sodium dans le Soleil.",
        pont: "Les raies noires du spectre d'une étoile disent les atomes qu'elle contient : les poussières d'étoiles se lisent dans un arc-en-ciel." },

      { t: "L'œil, un appareil photo", c: "Modéliser l'œil par une lentille et un écran", v: "question", ref: "The dress",
        f: P.fond() + `<circle class="w" cx="170" cy="100" r="70"/>` + `<ellipse class="b" cx="112" cy="100" rx="12" ry="30"/>` + `<path class="a" style="stroke-width:4" d="M30 56L112 100L236 120M30 56L112 70L236 120M30 56L112 130L236 120"/>` +
          F.fl(30, 120, 30, 56, true) + F.fl(236, 80, 236, 120) + T(30, 150, "l'arbre", "s") + T(112, 40, "cristallin", "s") + T(238, 150, "rétine", "s") + T(160, 188, "l'image est à l'envers, 17 mm derrière", "s"),
        r: "L'œil est un appareil photo : le cristallin est une lentille convergente, la pupille le diaphragme, la rétine l'écran, 17 mm derrière. L'image s'y forme à l'envers et le cerveau la redresse. Pour voir net de loin comme de près, le cristallin change de forme : il accommode ; quand il n'y arrive plus, une lentille de lunettes fait le reste.",
        p: "The dress : la même photo, bleue et noire pour les uns, blanche et dorée pour les autres, et des millions de disputes. Les yeux reçoivent la même lumière ; c'est le cerveau qui décide de l'éclairage. Alors la couleur, elle est où : dans la robe, dans l'œil, ou derrière ?",
        pastille: "1604 : Kepler comprend que l'image se forme sur la rétine, renversée. 1625 : Scheiner le montre en grattant le fond d'un œil de bœuf : l'image y est, à l'envers (date à vérifier)." },
    ],
  });
}

rangerAuCollege(COLLEGE_15);
rangerAuLycee(LYCEE_2);
