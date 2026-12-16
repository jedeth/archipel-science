// Les cartes du lycée, lot 2 : l'archipel « Les Ondes et la Lumière » (13 décembre 2026). Neuf cartes du lycée, une par étape
// « L » des deux îles (Le tambour 5, Le rayon 4), et les deux cartes du collège du tambour (le riz qui saute, l'écho), qui
// n'avaient pas de carte : l'île en a ainsi sept, une par étape. Règles de CARTES-POKEMON.md, comme lycee-1.js : les formes
// d'humour (sept sur le tambour, une fois chacune ; quatre sur le rayon parmi les cartes du lycée), les refs (Les Dents de la
// mer, Pink Floyd, The dress : avec Lucky Luke, quatre sur dix-neuf cartes de l'archipel), la pastille datée, le pont pris mot
// pour mot dans une lanterne de l'étape. Cinq cartes n'ont pas de lanterne : elles n'ont que la pastille.
//
// LE MOULE DE LA BRIQUE (tranche M4b, 16 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, § 2.3) : les neuf cartes du lycée
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.4), et leurs dessins au CRAN 3 : ni fond, ni
// ombre, ni dégradé ; deux couleurs, l'encre et la couleur de l'île (l'arc-en-ciel du code-barres devient une bande pâle
// striée d'encre) ; la mesure en pointillé violet (classe m) ; des nombres, des signes, un mot au plus par étiquette. Les deux
// cartes du collège du tambour ne bougent pas.
const LYCEE_2 = {};
const COLLEGE_15 = {};
{
  const BLEU = "#2b78c5";
  // Un micro sur son pied.
  const micro = (x, base) => `<rect class="g" x="${x - 7}" y="${base - 80}" width="14" height="30" rx="5"/><path class="t" d="M${x} ${base - 50}V${base}M${x - 16} ${base}H${x + 16}"/>`;
  // Un éclat : une étoile à huit branches, pour un bruit sec (ou une étoile, sur le rayon).
  const eclat = (cx, cy, r, cls = "o") => `<path class="${cls}" d="${Array.from({ length: 16 }, (_, i) => { const [x, y] = P.pt(cx, cy, i % 2 ? r : r * 0.45, i * 22.5); return (i ? "L" : "M") + x + " " + y; }).join("")}Z"/>`;
  // Une sinusoïde, de x0 à x1, autour de y, d'amplitude a et de période p, à la couleur de l'île (classe a).
  const sinus = (x0, x1, y, a, p) => F.trace((t) => [x0 + (x1 - x0) * t, y - a * Math.sin(2 * Math.PI * (x1 - x0) * t / p)], 0, 1, 160, "a");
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
        moule: "brique",
        resume: "Un signal périodique répète un motif. Sa période T : la durée du motif ; sa fréquence f = 1/T, en hertz : les motifs par seconde. Plus f monte, plus c'est aigu.",
        adresse: "Le courant de la prise alterne à 50 Hz, période 20 ms. Le processeur d'un téléphone bat à 3 GHz : trois milliards de motifs par seconde.",
        formule: "f = \\frac{1}{T}",
        // Le motif qui revient : deux sommets successifs, mesurés ; la période entre eux.
        f: `<path class="t" d="M30 110H290"/>` + sinus(30, 290, 110, 40, 65) + `<path class="m" d="M46.3 70V36M111.3 70V36"/>` + F.fl(50, 40, 107, 40, true) + F.fl(107, 40, 50, 40, true) +
          T(79, 28, "T", "G") + T(230, 186, "f = 1/T", "G") + T(80, 186, "440 Hz", "s"),
        r: "Un signal est périodique quand le même motif se répète. La période T est la durée d'un motif, en secondes ; la fréquence f est le nombre de motifs par seconde, en hertz : f = 1/T. Le la du diapason : f = 440 Hz, T = 1/440 s = 2,27 ms. Plus la fréquence est haute, plus le son est aigu : la hauteur d'un son, c'est sa fréquence.",
        p: "Dans Les Dents de la mer, deux notes qui se répondent, mi et fa, 82 et 87 hertz : cinq hertz d'écart, de plus en plus vite, et toute une plage qui sort de l'eau. La période raccourcit. La peur est un tempo.",
        pastille: "1636 : Mersenne, dans l'Harmonie universelle, mesure la fréquence d'une corde en la comparant à une corde si longue qu'on la voit vibrer. Le hertz honore Hertz depuis 1930 (à vérifier).",
        pont: "Le la du diapason vibre 440 fois par seconde : sa période est 1/440 de seconde, et sa courbe est une vague qui revient, une fonction périodique." },

      { t: "Le coup de pistolet", c: "Mesurer la vitesse du son", v: "pique",
        moule: "brique",
        resume: "Le son voyage à environ 340 m/s dans l'air. Deux micros, un bruit sec, le retard entre les deux : v = d ÷ Δt. La lumière, elle, arrive tout de suite.",
        adresse: "Le capteur de recul d'une voiture envoie un ultrason et chronomètre l'écho : à 340 m/s, six millièmes de seconde aller-retour font un mètre.",
        // Le bruit sec près du premier micro ; la distance mesurée entre les deux ; le retard ; la vitesse.
        f: micro(50, 150) + micro(270, 150) + eclat(96, 74, 22, "f") + `<path class="m" d="M50 172H270"/>` + `<path class="t" d="M50 164V180M270 164V180"/>` +
          T(160, 192, "100 m", "s") + T(214, 48, "Δt = 0,29 s", "s") + T(170, 120, "≈ 345 m/s", "G"),
        r: "Le son met du temps à voyager : dans l'air, environ 340 mètres par seconde, un peu plus quand il fait chaud. Pour le mesurer, deux micros éloignés de d et un bruit sec : le second l'entend avec un retard Δt, et v = d ÷ Δt, 100 m en 0,29 s, 345 m/s. La lumière, un million de fois plus rapide, arrive tout de suite : l'éclair d'abord, le tonnerre après.",
        p: "Compter les secondes entre l'éclair et le tonnerre, puis annoncer « trois secondes, trois kilomètres », c'est charmant, et c'est trois fois trop : à 340 m/s, trois secondes font un kilomètre. L'orage est plus près que l'oncle ne le dit.",
        pastille: "1738 : des académiciens de Paris tirent au canon entre Montmartre et Montlhéry et chronomètrent l'éclair, puis le bruit : 337 m/s (à vérifier). Florence, vers 1660, avait trouvé 350 m/s.",
        pont: "Le robot envoie un cri d'ultrasons et chronomètre l'écho : 340 mètres par seconde, aller et retour. Mesurer la vitesse du son, c'est lui apprendre à voir." },

      { t: "Le mur du bruit", c: "Lire et comparer des niveaux sonores en décibels", v: "absurde",
        moule: "brique",
        resume: "Le décibel compte les zéros : + 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques : + 3 dB seulement. 0 dB, le plus faible son.",
        adresse: "Au travail, en France, dès 80 dB sur huit heures l'employeur fournit des protections ; à 85, les porter devient obligatoire (à vérifier).",
        // Quatre niveaux en barres (30, 60, 90, 110 dB) ; la mesure de 80 dB, le seuil de l'adresse.
        f: [30, 60, 90, 110].map((d, i) => `<rect class="f" x="${44 + 66 * i}" y="${160 - 1.2 * d}" width="40" height="${1.2 * d}"/>` + T(64 + 66 * i, 182, String(d), "s")).join("") +
          `<path class="e" d="M28 160H300"/>` + `<path class="m" d="M40 64H300"/>` + T(20, 69, "80", "s") + T(110, 40, "+ 10 dB : × 10", "s"),
        r: "Le niveau sonore se mesure en décibels (dB) : 0 dB, le plus faible son audible ; 30, un chuchotement ; 60, une conversation ; 90, une tondeuse ; 110, un concert. C'est une échelle qui compte les zéros : + 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques ne font pas le double de décibels : + 3 dB seulement.",
        p: "Deux haut-parleurs à 60 dB font 63 dB, pas 120. Pour atteindre 120 dB avec des haut-parleurs de 60, il en faut un million. Le voisin du dessus en possède au moins deux, c'est certain, et il tient à vérifier le million.",
        pastille: "1924 : les Bell Labs créent une unité pour les pertes des lignes téléphoniques ; en 1928 elle devient le décibel, un dixième de bel, pour Graham Bell. Le bel n'a jamais servi (à vérifier).",
        pont: "Dix décibels de plus, dix fois plus de puissance ; un pH de moins, dix fois plus d'acide. Deux échelles qui comptent les zéros." },

      { t: "La même note, deux voix", c: "Distinguer hauteur et timbre, lire un spectre", v: "voix",
        moule: "brique",
        resume: "Même note, même fondamentale, donc même hauteur. Ce qui change d'un instrument à l'autre, c'est le timbre : le dosage des harmoniques, que le spectre dessine.",
        adresse: "Shazam reconnaît une chanson à son spectre : les pics d'harmoniques de quelques secondes, comparés à ceux de sa base. Une empreinte sonore.",
        // Deux signaux de même période (mesurée sur les deux à la fois), de formes différentes.
        f: `<path class="t" d="M30 60H270M30 140H270"/>` + F.trace((t) => [30 + 240 * t, 60 - 20 * Math.sin(2 * Math.PI * 4 * t)], 0, 1, 120, "a") +
          F.trace((t) => [30 + 240 * t, 140 - 16 * Math.sin(2 * Math.PI * 4 * t) - 8 * Math.sin(2 * Math.PI * 8 * t) - 5 * Math.sin(2 * Math.PI * 12 * t)], 0, 1, 160, "a") +
          `<path class="m" d="M30 28V176M90 28V176"/>` + F.fl(34, 100, 86, 100, true) + F.fl(86, 100, 34, 100, true) + T(60, 194, "T", "s") +
          T(292, 64, "flûte", "s") + T(292, 144, "piano", "s"),
        r: "Deux instruments qui jouent la même note ont la même fréquence fondamentale, donc la même hauteur. Ce qui les distingue, c'est le timbre : la forme du signal, c'est-à-dire le dosage des harmoniques, les fréquences multiples de la fondamentale (440, 880, 1 320 Hz…). Le spectre d'un son dessine ce dosage : une barre par harmonique, plus ou moins haute.",
        p: "« Je suis le la de la flûte. Mon frère du piano et moi avons la même hauteur, 440 fois par seconde. Lui emmène toute sa famille d'harmoniques ; moi, je viens presque seule. On nous reconnaît de dos. »",
        pastille: "1863 : Helmholtz explique le timbre par le dosage des harmoniques, en collant à son oreille des résonateurs de verre accordés un par un. Fourier avait écrit la somme de sinus en 1822.",
        pont: "La corde pincée chante sa note et ses harmoniques : c'est leur dosage qui fait le timbre. Le spectre du piano et celui de la flûte diffèrent par là." },

      { t: "Ce que l'oreille n'entend pas", c: "Situer le domaine audible, les infrasons et les ultrasons", v: "annonce",
        moule: "brique",
        resume: "L'oreille entend de 20 Hz à 20 kHz, et le plafond baisse avec l'âge. En dessous, les infrasons ; au-dessus, les ultrasons : chien, chauve-souris, échographie.",
        adresse: "L'échographie d'un bébé avant sa naissance : des ultrasons de plusieurs mégahertz, renvoyés en écho, dessinent une image sans rien ouvrir.",
        // L'axe des fréquences ; la bande que l'oreille entend, entre ses deux bornes mesurées ; de part et d'autre, ce qu'elle n'entend pas.
        f: `<path class="e" d="M24 120H296"/>` + F.fl(286, 120, 300, 120, true) + `<rect class="f" x="84" y="100" width="130" height="40" rx="6"/>` +
          `<path class="m" d="M84 40V160M214 40V160"/>` + T(84, 180, "20 Hz", "s") + T(214, 180, "20 kHz", "s") +
          T(46, 90, "infrasons", "s") + T(258, 90, "ultrasons", "s"),
        r: "L'oreille humaine entend de 20 Hz à 20 000 Hz, et le plafond baisse avec l'âge : vers quarante ans, on perd le dessus. En dessous de 20 Hz, les infrasons, qu'on sent plus qu'on ne les entend ; au-dessus de 20 kHz, les ultrasons : le chien monte à 45 kHz, la chauve-souris crie vers 100 kHz, l'échographie travaille à plusieurs mégahertz.",
        p: "PETITE ANNONCE. Sifflet à 25 000 hertz, parfait état, inaudible. Convient au chien, à la chauve-souris et au dauphin. Vendu avec une notice que vous ne pourrez pas écouter. Les adolescents entendent encore le modèle à 17 000 : ne pas l'offrir à un professeur.",
        pastille: "1876 : Francis Galton fabrique un sifflet réglable pour chercher la limite de l'oreille : les chiens l'entendent encore quand les humains ne l'entendent plus. Un savant, un sifflet à chien." },
    ],

    rayon: [
      { t: "La loi du verre", c: "Utiliser la loi de Snell-Descartes", v: "pince",
        moule: "brique",
        resume: "De l'air au verre, la lumière se rapproche de la normale : n₁ sin i₁ = n₂ sin i₂, l'indice de chaque milieu, l'angle avec la normale. La paille cassée, mesurée.",
        adresse: "Chaque lentille d'un objectif photo dévie la lumière selon cette loi ; le logiciel du fabricant empile les surfaces jusqu'à l'image nette.",
        formule: "n_1 \\sin i_1 = n_2 \\sin i_2",
        // Le verre en pâle sous l'air ; la normale, mesurée ; le rayon qui se rapproche d'elle ; les deux angles.
        f: `<rect class="o" x="20" y="100" width="280" height="80"/>` + `<path class="m" d="M160 20V180"/>` + `<path class="a" d="M64 20L160 100L206 180"/>` + F.fl(170, 118, 199, 168) +
          `<path class="t" d="M160 66A34 34 0 0 0 134 78.1M160 140A40 40 0 0 0 179.9 134.7"/>` +
          T(132, 58, "50°", "s") + T(220, 140, "31°", "s") + T(262, 60, "n₁ = 1", "s") + T(256, 160, "n₂ = 1,5", "s"),
        r: "Quand la lumière passe de l'air dans le verre, elle se rapproche de la normale : n₁ sin i₁ = n₂ sin i₂, avec n l'indice du milieu (1 pour l'air, 1,5 pour le verre, 1,33 pour l'eau) et i l'angle avec la normale. À 50° dans l'air, 31° dans le verre : sin 50° = 0,77, et 0,77 ÷ 1,5 = 0,51 = sin 31°. La paille cassée, enfin mesurée.",
        p: "La lumière choisit toujours le chemin le plus rapide, et dans le verre elle va plus lentement : elle coupe au plus court là où c'est lent, comme un maître-nageur qui court sur le sable avant de nager. Personne ne lui a appris. Elle n'hésite jamais.",
        pastille: "1621 : Snell trouve la loi des sinus et ne la publie pas ; 1637 : Descartes la publie dans la Dioptrique. Vers 984, Ibn Sahl, à Bagdad, l'avait écrite pour ses lentilles (à vérifier).",
        pont: "La loi du verre s'écrit avec des sinus : n₁ sin i₁ = n₂ sin i₂. La table des cordes d'Hipparque est la première table de sinus, deux mille ans avant Snell." },

      { t: "Le rayon prisonnier", c: "Reconnaître la réflexion totale et expliquer la fibre optique", v: "absurde",
        moule: "brique",
        resume: "Du verre vers l'air, au-delà d'un angle limite, rien ne sort : tout est réfléchi. La fibre optique en vit : le rayon rebondit dans le fil sur des kilomètres.",
        adresse: "Les câbles sous-marins qui portent Internet entre les continents sont des fibres : la lumière y rebondit sur des milliers de kilomètres.",
        // La fibre, droite, en pâle ; le rayon qui rebondit sur ses parois ; à un rebond, la normale mesurée et l'angle, plus grand que l'angle limite.
        f: `<rect class="o" x="16" y="70" width="288" height="64" rx="10"/>` +
          `<path class="a" d="M16 102L70 72L130 132L190 72L250 132L304 102"/>` + `<path class="m" d="M130 132V78"/>` +
          `<path class="t" d="M130 102A30 30 0 0 0 108.8 110.8"/>` + T(160, 40, "45° > 42°", "G") + T(160, 170, "n = 1,5", "s"),
        r: "Du verre vers l'air, la lumière s'éloigne de la normale. Au-delà d'un angle limite (42° pour le verre : sin i = 1 ÷ 1,5), aucun rayon réfracté ne peut sortir : tout est réfléchi, c'est la réflexion totale. Une fibre optique s'en sert : le rayon rebondit sur les parois sans jamais sortir et suit le fil sur des kilomètres. Internet passe par là.",
        p: "Un rayon de lumière entre dans une fibre à Marseille, rebondit des milliards de fois contre les parois et ressort à New York sans une égratignure, trente millisecondes plus tard. À la douane, personne ne lui demande rien : il n'est jamais sorti du verre.",
        pastille: "1841 : Daniel Colladon, à Genève, fait suivre à la lumière un jet d'eau courbe : le premier guide de lumière. 1966 : Kao calcule qu'un verre assez pur la porterait loin ; Nobel 2009." },

      { t: "Le code-barres des étoiles", c: "Lire un spectre de raies et reconnaître un élément", v: "chiffre", ref: "Pink Floyd",
        moule: "brique",
        resume: "La lumière d'une étoile, étalée par un prisme, est striée de raies noires : chaque élément absorbe ses couleurs. Lire les raies, c'est lire l'étoile.",
        adresse: "Le télescope James Webb lit l'atmosphère des exoplanètes dans les raies de la lumière de leur étoile qui la traverse : eau, CO₂, méthane.",
        // L'étoile, le prisme, et son spectre en pâle strié de raies d'encre ; dessous, le code du sodium : ses deux raies
        // serrées, reliées par la mesure à celles de l'étoile. (Le cran 3 n'a que deux couleurs : plus d'arc-en-ciel.)
        f: eclat(36, 62, 22, "f") + F.fl(60, 62, 76, 62, true) + `<path class="w" d="M80 84L98 40L116 84Z"/>` +
          `<rect class="o" x="124" y="40" width="180" height="44"/>` + raie(150, 40, 44) + raie(186, 40, 44) + raie(230, 40, 44) + raie(238, 40, 44) + raie(278, 40, 44) +
          `<rect class="o" x="124" y="124" width="180" height="36"/>` + raie(230, 124, 36) + raie(238, 124, 36) +
          `<path class="m" d="M232 84V124M240 84V124"/>` + T(98, 148, "Na", "G") + T(236, 186, "589 nm", "s"),
        r: "La lumière d'une étoile, étalée par un prisme, donne un arc-en-ciel strié de raies noires : les atomes de son atmosphère absorbent chacun des couleurs précises. Chaque élément a son code-barres : deux raies jaunes serrées pour le sodium, une rouge et une bleu-vert pour l'hydrogène. Lire les raies, c'est lire la composition d'une étoile à des années-lumière.",
        p: "Le prisme de Pink Floyd étale sept couleurs sur la pochette. Fraunhofer, en 1814, avait compté 574 raies noires dans le spectre du Soleil, et les avait toutes dessinées à la main. On en connaît aujourd'hui des milliers. La pochette n'en montre aucune.",
        pastille: "1814 : Fraunhofer compte 574 raies noires dans le spectre du Soleil, nommées par des lettres. 1859 : Kirchhoff et Bunsen montrent que chaque raie signe un élément : du sodium dans le Soleil.",
        pont: "Les raies noires du spectre d'une étoile disent les atomes qu'elle contient : les poussières d'étoiles se lisent dans un arc-en-ciel." },

      { t: "L'œil, un appareil photo", c: "Modéliser l'œil par une lentille et un écran", v: "question", ref: "The dress",
        moule: "brique",
        resume: "Le cristallin est une lentille, la pupille un diaphragme, la rétine un écran où l'image se forme à l'envers. Pour voir net de près, le cristallin accommode.",
        adresse: "La chirurgie de la myopie au laser rabote la cornée de quelques dizaines de micromètres, pour ramener l'image exactement sur la rétine.",
        // L'œil en coupe, le cristallin en pâle ; l'objet debout, son image renversée sur la rétine ; les 17 mm, mesurés.
        f: `<circle class="w" cx="170" cy="100" r="70"/>` + `<ellipse class="o" cx="112" cy="100" rx="12" ry="30"/>` + `<path class="a" style="stroke-width:4" d="M30 56L112 100L236 120M30 56L112 70L236 120M30 56L112 130L236 120"/>` +
          F.fl(30, 120, 30, 56, true) + F.fl(236, 80, 236, 120, true) + `<path class="m" d="M112 184H236M112 176V192M236 176V192"/>` +
          T(112, 24, "cristallin", "s") + T(270, 40, "rétine", "s") + T(76, 190, "17 mm", "s"),
        r: "L'œil est un appareil photo : le cristallin est une lentille convergente, la pupille le diaphragme, la rétine l'écran, 17 mm derrière. L'image s'y forme à l'envers et le cerveau la redresse. Pour voir net de loin comme de près, le cristallin change de forme : il accommode ; quand il n'y arrive plus, une lentille de lunettes fait le reste.",
        p: "The dress : la même photo, bleue et noire pour les uns, blanche et dorée pour les autres, et des millions de disputes. Les yeux reçoivent la même lumière ; c'est le cerveau qui décide de l'éclairage. Alors la couleur, elle est où : dans la robe, dans l'œil, ou derrière ?",
        pastille: "1604 : Kepler comprend que l'image se forme sur la rétine, renversée. 1625 : Scheiner le montre en grattant le fond d'un œil de bœuf : l'image y est, à l'envers (date à vérifier)." },
    ],
  });
}

rangerAuCollege(COLLEGE_15);
rangerAuLycee(LYCEE_2);
