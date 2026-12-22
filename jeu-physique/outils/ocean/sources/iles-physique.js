// Les neuf îles de physique. Les vidéos citées sont celles de la copie d'HyperPhysics : seuls leurs chemins figurent ici.
const ROUGE = "#e63946", VIOLET = "#8e3fb5";
const PHYSIQUE = {
  chute: { nom: "La chute", arch: "mouvement", sym: "g", sous: "Le mouvement et la chute des corps",
    idee: "Tout tombe pareil, et personne ne le croit. On filme, on mesure image par image, et la même loi sort pour la bille, le jet d'eau et le saut depuis l'espace.",
    jeu: "Un atelier de chronophotographie. On lâche, on lance, et l'écran garde une image tous les dixièmes de seconde. On mesure les écarts à la règle.",
    fais: ["atelier", "Un atelier dans le moule de ceux du ressort. Le moteur de chute tient en dix lignes."],
    etapes: [["Qui bouge, au juste ?", "le mouvement dépend de celui qui regarde", "P"], ["Image par image", "la vitesse, lue sur des positions successives", "P"], ["Le marteau et la plume", "sans air, tout tombe ensemble", "P"],
      ["Un, trois, cinq, sept", "la distance de chute grandit comme le carré du temps", "C"], ["La pente qui ralentit le temps", "le plan incliné de Galilée", "C"], ["De plus en plus vite", "l'accélération", "L"],
      ["Le boulet et le mât", "avancer n'empêche pas de tomber", "C"], ["La courbe du jet d'eau", "la trajectoire parabolique", "L"], ["Le singe et le chasseur", "la balle et la cible tombent ensemble", "L"],
      ["Le saut depuis l'espace", "la résistance de l'air et la vitesse limite", "L"], ["La flèche de la vitesse", "le vecteur vitesse et sa variation", "L"], ["Dix lâchers, dix temps", "la variabilité de la mesure : moyenne, écart-type", "L"]],
    cartes: [
      { t: "Le marteau et la plume", c: "Comparer deux chutes sans air",
        f: `<path class="g" d="M-4 164H324V204H-4Z"/><rect class="w" x="96" y="56" width="9" height="46"/><rect class="g" x="80" y="42" width="41" height="18" rx="3"/><path class="o" d="M220 44Q242 72 220 102Q198 72 220 44Z"/><path class="t" d="M220 44V112"/>` +
          F.fl(100, 110, 100, 152, true) + F.fl(220, 118, 220, 152, true) + T(160, 84, "=", "X") + T(160, 190, "Lune, 1971", "s"),
        r: "Sans air, tout tombe à la même vitesse. Sur la Lune, en 1971, un marteau et une plume lâchés ensemble touchent le sol ensemble.",
        p: "La plume n'a jamais été lente. C'est l'air qui la retenait. L'air lui doit des excuses." },
      { t: "Un, trois, cinq, sept", c: "Lire la loi de la chute dans les écarts",
        f: `<path class="e" d="M30 96H286M30 86v20M46 86v20M94 86v20M174 86v20M286 86v20"/>` + F.ronds([[30, 62], [46, 62], [94, 62], [174, 62], [286, 62]], 9, "f") +
          T(38, 130, "1", "s") + T(70, 130, "3", "s") + T(134, 130, "5", "s") + T(230, 130, "7", "s") + T(160, 180, "1 + 3 + 5 + 7 = 16", "X"),
        r: "À chaque battement, la bille parcourt 1, puis 3, puis 5, puis 7 longueurs. Depuis le départ : 1, 4, 9, 16. La distance grandit comme le carré du temps.",
        p: "Galilée n'avait pas de chronomètre. Il pesait l'eau qui s'écoulait d'un seau percé. La loi de la chute a été trouvée avec un seau." },
    ], hp: [["traj.html", "les trajectoires"], ["mot.html", "décrire un mouvement"], ["acca.html", "l'accélération"], ["vel2.html", "la vitesse"]] },

  pousser: { nom: "Pousser, tirer", arch: "mouvement", sym: "F", sous: "Forces, leviers, énergie mécanique",
    idee: "Une force ne sert pas à avancer : elle sert à changer le mouvement. Une fois ça admis, la patinoire, le skate, le levier et le carambolage racontent la même histoire.",
    jeu: "Un atelier de poussées : des palets sur la glace, des flèches à poser, des leviers à équilibrer. On prédit où va le palet avant de le lâcher.",
    fais: ["atelier", "Un atelier de palets et de flèches. Deux vidéos d'HyperPhysics ouvrent chacune une étape."],
    etapes: [["La patinoire", "l'inertie : sans force, le mouvement continue", "P"], ["Les flèches", "représenter une force, en ajouter deux", "C"], ["Poids n'est pas masse", "le poids et la masse, sur Terre et sur la Lune", "C"],
      ["Plus lourd, plus dur à lancer", "la deuxième loi de Newton", "L"], ["Le skate et le mur", "l'action et la réaction", "C"], ["Ça frotte", "les frottements", "C"], ["Soulever le monde", "le levier", "P"],
      ["La corde et les poulies", "le travail : gagner en force, perdre en distance", "C"], ["Le carambolage", "la quantité de mouvement", "L"], ["La petite balle qui s'envole", "un choc qui transfère l'énergie", "C", "vidéo"],
      ["L'anneau ou le disque ?", "l'énergie de rotation", "L", "prime vidéo"], ["Sans toucher", "les actions de contact et à distance", "C"]],
    cartes: [
      { t: "Soulever le monde", c: "Équilibrer un levier",
        f: `<path class="g" d="M220 124L202 160H238Z"/><path class="e" d="M60 122H292"/><circle class="o" cx="100" cy="102" r="18"/><rect class="f" x="234" y="68" width="52" height="52" rx="4"/>` + T(100, 108, "20", "s") + T(260, 101, "60", "W") +
          `<path class="t" d="M100 174H260M100 166v16M220 166v16M260 166v16"/>` + T(160, 196, "3 pas", "s") + T(244, 196, "1 pas", "s"),
        r: "Force × distance au pivot : le même produit des deux côtés. Trois fois plus loin du pivot, il suffit de trois fois moins de force.",
        p: "Donnez-moi un point d'appui et je soulèverai le monde. Archimède n'a jamais précisé où trouver le point d'appui." },
      { t: "Le skate et le mur", c: "Reconnaître l'action et la réaction",
        f: `<rect class="g" x="270" y="24" width="34" height="146"/><path class="e" d="M16 170H304M172 150H250M210 82V122L196 148M210 122L226 148M210 98H268"/><circle class="w" cx="210" cy="68" r="14"/>` + F.ronds([[186, 159], [236, 159]], 7, "n") +
          F.fl(214, 36, 266, 36) + F.fl(206, 36, 154, 36, true) + T(86, 42, "le mur sur moi", "s") + T(96, 106, "moi sur", "s") + T(96, 126, "le mur", "s") + `<path class="h" d="M132 110h22v-6l12 10l-12 10v-6h-22Z"/>`,
        r: "Quand vous poussez le mur, le mur vous pousse autant, dans l'autre sens. Les forces vont toujours par deux.",
        p: "Le mur pousse aussi fort que vous. Lui, il est attaché à la Terre. Vous, vous êtes sur un skate. Bonne route." },
    ], hp: [["Newt.html", "les lois de Newton"], ["frict.html", "les frottements"], ["torq.html", "le moment d'une force"], ["Mechanics/lever.html", "le levier"], ["work.html", "le travail"], ["mom.html", "la quantité de mouvement"],
      ["doubal.html", "deux balles lâchées l'une sur l'autre"], ["imgmec/balls.mp4", "la vidéo des deux balles"], ["hoocyl.html", "le cerceau et le cylindre sur un plan incliné"], ["Hoocyl.mp4", "la vidéo de la course du cerceau et du cylindre"]] },

  ciel: { nom: "Le ciel", arch: "mouvement", sym: "☾", sous: "Gravitation et astronomie",
    idee: "Avec un bâton, une ombre et de la patience, on mesure la Terre. Avec une pomme et la Lune, on comprend pourquoi rien ne tombe du ciel. Ou plutôt pourquoi tout y tombe sans arrêt.",
    jeu: "Un observatoire de poche. On plante un bâton, on promène la Lune autour de la Terre, on tire un boulet de plus en plus fort depuis une montagne.",
    fais: ["atelier", "Un atelier par étape. Le canon sur la montagne est un jeu à lui tout seul."],
    etapes: [["L'ombre du bâton", "mesurer le tour de la Terre", "P"], ["Le croissant", "les phases de la Lune", "P"], ["La Terre penchée", "les saisons", "P"], ["Le petit pois et le ballon", "le système solaire à l'échelle", "P"],
      ["Le canon sur la montagne", "une orbite est une chute qui rate le sol", "C"], ["La pomme et la Lune", "la gravitation universelle", "C"], ["La mer qui monte", "les marées", "C"], ["Les lunes en retard", "la lumière met du temps à venir", "C"],
      ["Les ovales", "les orbites sont des ellipses", "L"], ["Le carré et le cube", "la troisième loi de Kepler", "L"], ["Peser la Terre", "déduire une masse d'une orbite", "L"],
      ["Une année de chemin", "l'année-lumière, une distance", "C"], ["L'ombre de la Lune", "les éclipses", "C"], ["Un tour, un jour", "le jour, l'année : rotation et révolution", "C"]],
    cartes: [
      { t: "L'ombre du bâton", c: "Mesurer la Terre avec une ombre",
        f: `<circle class="b" cx="160" cy="190" r="100"/><path class="t" d="M160 190V90M160 190L110 103.4M160 160A30 30 0 0 0 145 164"/><path class="d" d="M95 6V114M160 6V86"/><path class="e" d="M110 103.4L95 77.4"/><path class="a" d="M110 103.4L95 114"/><rect class="n" x="153" y="86" width="14" height="9"/>` +
          T(131, 152, "7,2°", "s") + T(246, 44, "7,2°", "X") + T(246, 68, "un 50ᵉ de tour", "s") + T(128, 70, "800 km", "s") + `<path class="t" d="M118 92Q138 78 156 82"/>`,
        r: "L'ombre fait un angle de 7,2°, soit un cinquantième de tour. Les deux villes sont à 800 km : le tour de la Terre vaut 50 × 800 = 40 000 km.",
        p: "Tour de la Terre mesuré il y a vingt-deux siècles avec un bâton, un puits et des arpenteurs à pied. Budget recherche : serré." },
      { t: "Le canon sur la montagne", c: "Comprendre une orbite comme une chute",
        f: `<circle class="a" cx="160" cy="105" r="68"/><circle class="b" cx="160" cy="105" r="50"/><path class="g" d="M148 58L160 37L172 58Z"/><path class="e" d="M160 37Q178 38 185 61.7M160 37Q226 40 209.2 113.7"/>` + T(276, 100, "8 km/s") + T(40, 100, "trop", "s") + T(40, 120, "lent", "s") + T(160, 194, "assez vite : il ne retombe plus", "s"),
        r: "Lancé à 8 km par seconde, un boulet tombe sans jamais toucher le sol : la Terre s'arrondit sous lui aussi vite qu'il tombe. C'est une orbite.",
        p: "La Lune tombe depuis quatre milliards d'années. Elle rate la Terre à chaque fois." },
    ], hp: [["grav.html", "la gravitation"], ["kepler.html", "les lois de Kepler"], ["orbv.html", "les vitesses d'orbite"], ["tide.html", "les marées"], ["Solar/soldata.html", "les données du système solaire"], ["Astro/astcon.html", "la carte de l'astrophysique"]] },

  air: { nom: "Le poids de l'air", arch: "souffle", sym: "Pa", sous: "Pression et fluides",
    idee: "On vit au fond d'un océan d'air et on ne le sent pas. Il appuie pourtant de dix tonnes sur chaque mètre carré. Cette île le prouve avec un verre, un bidon et seize chevaux.",
    jeu: "Un atelier de mise sous pression. On pompe, on plonge, on bouche, et un manomètre dit ce qui se passe. Chaque étape part d'une expérience qu'on peut refaire dans la cuisine.",
    fais: ["atelier", "L'île pilote, celle que je construirais en premier : les expériences sont spectaculaires et se refont à la maison. HyperPhysics a quatre vidéos pour elle, mais dans ta copie une seule est lisible."],
    etapes: [["Le verre retourné", "l'air appuie dans tous les sens", "P"], ["Le bidon qui se froisse", "la pression de l'air peut écraser", "P", "manque"], ["Seize chevaux", "les hémisphères de Magdebourg", "P", "manque"],
      ["Eurêka", "la poussée d'Archimède", "P"], ["Flotte ou coule", "masse volumique et flottaison", "P"], ["Le clou et la raquette", "pression = force ÷ surface", "C"], ["La colonne de dix mètres", "le baromètre", "C"],
      ["Plus profond, plus fort", "la pression dans un liquide", "C"], ["Le fond qui tombe", "un liquide transmet la pression", "C", "vidéo"], ["La seringue bouchée", "pression et volume d'un gaz", "C"],
      ["La montagne et le ballon", "la pression baisse avec l'altitude", "C"], ["Le souffle qui aspire", "l'effet Venturi", "L", "manque"]],
    cartes: [
      { t: "Le bidon qui se froisse", c: "Voir l'air écraser un bidon",
        f: `<rect class="g" x="66" y="34" width="22" height="14"/><rect class="w" x="42" y="46" width="70" height="104" rx="8"/><path class="t" d="M62 30q-6 -8 0 -14M77 26q-6 -8 0 -14M92 30q-6 -8 0 -14"/>` + F.fl(124, 98, 168, 98, true) +
          `<rect class="g" x="222" y="36" width="22" height="14"/><path class="g" d="M204 50L262 48L246 82L264 108L250 150L208 150L220 112L200 84Z"/><path class="t" d="M246 82L226 96M220 112L240 124"/>` + F.fl(180, 76, 202, 82) + F.fl(292, 104, 268, 106) + F.fl(186, 132, 212, 126) +
          T(77, 178, "plein de vapeur", "s") + T(236, 178, "bouché, refroidi", "s"),
        r: "On chasse l'air du bidon avec de la vapeur, on bouche, on refroidit. Dedans, plus rien ne pousse. Dehors, l'air pousse toujours.",
        p: "Personne n'a touché le bidon. Le coupable est partout autour de vous, et il a un alibi : il est invisible." },
      { t: "Seize chevaux", c: "Mesurer la force de l'air",
        f: `<path class="o" d="M155 58A42 42 0 0 0 155 142Z"/><path class="o" d="M165 58A42 42 0 0 1 165 142Z"/>` + F.fl(113, 100, 28, 100, true) + F.fl(207, 100, 292, 100, true) + F.fl(160, 14, 160, 52) + F.fl(160, 186, 160, 148) +
          T(66, 82, "8 chevaux", "s") + T(254, 82, "8 chevaux", "s") + T(200, 30, "l'air", "s") + T(200, 178, "l'air", "s"),
        r: "On vide l'air entre deux demi-sphères. L'air du dehors les plaque l'une contre l'autre : dix tonnes par mètre carré.",
        p: "Au XVIIᵉ siècle, le maire de Magdebourg attelle huit chevaux de chaque côté. Les chevaux ont perdu. Contre de l'air." },
      { t: "Eurêka", c: "Comprendre pourquoi un objet flotte",
        f: `<rect class="b" x="60" y="80" width="200" height="100"/><path class="e" d="M60 44V180H260V44"/><rect class="o" x="128" y="54" width="64" height="56" rx="4"/>` + F.fl(160, 168, 160, 116) + F.fl(160, 8, 160, 48, true) + T(206, 30, "poids", "s") + T(214, 150, "poussée", "s"),
        r: "Un objet plongé dans l'eau reçoit une poussée vers le haut, égale au poids de l'eau dont il prend la place.",
        p: "Archimède aurait trouvé ça dans son bain, puis couru tout nu dans les rues de Syracuse. La science avance parfois sans serviette." },
    ], hp: [["Kinetic/patm.html", "la pression atmosphérique"], ["Kinetic/barfor.html", "la pression et l'altitude"], ["press.html", "la pression"], ["pasc.html", "le principe de Pascal"], ["pasc4.html", "le fond d'une bouteille qui tombe"],
      ["pbuoy.html", "la poussée d'Archimède"], ["pber.html", "l'équation de Bernoulli"], ["Fluids/aspir.html", "l'aspirateur à effet Venturi"],
      ["Kinetic/crushcan.mp4", "un bidon écrasé, d'après le nom du fichier"], ["Kinetic/madgeburg.mp4", "les hémisphères de Magdebourg, d'après le nom du fichier"], ["BPascal.mp4", "la bouteille de la page pasc4.html"], ["Fluids/aspirate.mp4", "l'aspirateur de la page aspir.html"]] },

  chaud: { nom: "Le chaud et le froid", arch: "souffle", sym: "°C", sous: "Température, chaleur, énergie thermique",
    idee: "La chaleur n'est pas la température, et presque toutes les surprises de cette île viennent de là. La glace qui fond refuse de dépasser zéro degré. Le sable brûle les pieds à côté d'une mer fraîche.",
    jeu: "Une cuisine de laboratoire. On chauffe, on mélange, on isole, avec un thermomètre qui trace sa courbe. On parie sur la température finale avant de verser.",
    fais: ["atelier", "Un atelier avec un thermomètre traceur. Le moteur est simple : des bilans d'énergie."],
    etapes: [["Tiède, c'est combien ?", "repérer une température", "P"], ["Le rail trop long", "la dilatation", "P"], ["L'eau qui refuse de chauffer", "les paliers de changement d'état", "P"], ["Le mélange", "l'équilibre thermique", "P"],
      ["La cuillère brûlante", "conduction, convection, rayonnement", "C"], ["Le sable et la mer", "la capacité thermique", "C"], ["Les grains qui gigotent", "la température est une agitation", "C"], ["Le froid a un fond", "le zéro absolu", "C"],
      ["Le fouet qui chauffe l'eau", "le travail devient chaleur", "L"], ["Le ballon dans le congélateur", "la loi des gaz parfaits", "L"], ["Rien ne se perd, tout s'éparpille", "le premier principe, et ce qui ne revient pas", "L"],
      ["La couverture de la Terre", "le bilan radiatif et l'effet de serre", "L"], ["Le prix du glaçon", "l'énergie d'un changement d'état", "L"],
      ["Le téléphone qui chauffe", "les formes de l'énergie et leurs conversions", "C"], ["Les gaz qui tiennent chaud", "l'effet de serre", "C"], ["Ce qui ne s'épuise pas", "les ressources en énergie, renouvelables ou non", "C"]],
    cartes: [
      { t: "L'eau qui refuse de chauffer", c: "Lire un palier de changement d'état",
        f: `<path class="e" d="M40 16V170H304"/><path class="a" d="M40 122L49 110H119L207 50H296"/>` + F.car(64, 122, 2, 1, 22, "b") + T(86, 98, "0 °C", "s") + T(252, 38, "100 °C", "s") + T(172, 192, "temps de chauffe", "s"),
        r: "Tant qu'il reste de la glace, le mélange reste à 0 °C. La chaleur reçue ne fait pas monter la température : elle fait fondre.",
        p: "On chauffe, on chauffe, et le thermomètre fait grève jusqu'au dernier glaçon." },
      { t: "Le froid a un fond", c: "Situer le zéro absolu",
        f: `<rect class="w" x="60" y="12" width="20" height="172" rx="10"/><rect class="f" x="60" y="70" width="20" height="114" rx="10"/><path class="e" d="M80 30h14M80 70h14M80 148h14M80 179h14M40 186H110"/>` +
          T(196, 36, "100 °C : l'eau bout", "s") + T(196, 76, "0 °C : la glace fond", "s") + T(196, 154, "−196 °C : l'azote liquide", "s") + T(196, 185, "−273,15 °C : le fond", "s"),
        r: "Refroidir, c'est ralentir les grains de matière. À −273,15 °C, ils sont presque à l'arrêt. On ne peut pas descendre plus bas.",
        p: "Le chaud n'a pas de plafond connu. Le froid, lui, a un plancher. On s'en approche à un milliardième de degré, sans jamais le toucher." },
    ], hp: [["thermo/temper.html", "la température"], ["thermo/heat.html", "la chaleur"], ["thermo/spht.html", "la capacité thermique"], ["thermo/phase.html", "les changements d'état"], ["thermo/heatra.html", "les transferts de chaleur"],
      ["thermo/thexp.html", "la dilatation"], ["thermo/firlaw.html", "le premier principe"], ["Kinetic/idegas.html", "la loi des gaz parfaits"], ["Kinetic/kinthe.html", "la théorie cinétique"]] },

  circuit: { nom: "Le circuit", arch: "etincelle", sym: "Ω", sous: "Électricité",
    idee: "Le courant, c'est de l'eau dans des tuyaux : un débit, une hauteur de chute, des étranglements. L'image tient très longtemps, et HyperPhysics la dessine exactement ainsi.",
    jeu: "Un établi : une pile, des fils, des ampoules, un interrupteur. On branche à la main et l'ampoule dit tout de suite si on a raison. Les appareils de mesure viennent ensuite.",
    fais: ["mini", "Un petit jeu nouveau, l'établi de circuits. Construit une fois, il sert onze étapes."],
    etapes: [["La boucle", "le circuit fermé", "P"], ["Ça passe ou ça ne passe pas", "conducteurs et isolants", "P"], ["La guirlande de Noël", "série et dérivation", "P"], ["Le débit", "l'intensité du courant", "C"],
      ["La hauteur de chute", "la tension", "C"], ["Le frein", "la résistance et la loi d'Ohm", "C"], ["La facture", "puissance et énergie électriques", "C"], ["Le fil qui chauffe", "l'effet Joule", "C"],
      ["Le citron", "une pile : deux métaux et un acide", "C"], ["Le réservoir qui se vide", "le condensateur et sa décharge", "L"], ["Le capteur", "le pont diviseur et les capteurs", "L"],
      ["Ce qui entre ressort", "les lois des nœuds et des mailles", "L"], ["La carte d'identité du dipôle", "la caractéristique tension-courant", "L"], ["La courbe qui donne la température", "le capteur et sa courbe d'étalonnage", "L"]],
    cartes: [
      { t: "La guirlande de Noël", c: "Distinguer série et dérivation",
        f: `<path class="e" d="M20 80V40H140V130H20V92M8 80h24M13 92h14M180 80V40H286V130H180V92M168 80h24M173 92h14M215 40V130M250 40V130"/>` + F.ronds([[50, 40], [110, 40]], 11, "w") + F.ronds([[80, 40], [250, 85]], 11, "g") + F.ronds([[215, 85], [286, 85]], 11, "o") +
          `<path class="t" d="M74 34l12 12M86 34l-12 12M244 79l12 12M256 79l-12 12"/>` + T(80, 166, "en série", "s") + T(233, 166, "en dérivation", "s") + T(80, 188, "tout s'éteint", "s") + T(233, 188, "les autres brillent", "s"),
        r: "En série, le courant n'a qu'un chemin : une ampoule grille, tout s'éteint. En dérivation, chaque ampoule a le sien.",
        p: "Une seule ampoule grille et tout le sapin s'éteint. Le montage en série est un complot contre Noël." },
      { t: "Le frein", c: "Utiliser la loi d'Ohm",
        f: `<path class="e" d="M70 82V40H270V150H70V96M56 82h28M62 96h16"/><rect class="w" x="134" y="26" width="72" height="28" rx="4"/>` + T(170, 46, "3 Ω", "s") + T(30, 96, "6 V", "s") + F.fl(206, 150, 136, 150) + T(170, 180, "2 A", "s") + T(170, 110, "U = R × I", "X"),
        r: "U = R × I. Avec 6 volts et un frein de 3 ohms, il passe 2 ampères. Doublez le frein : il n'en passe plus qu'un.",
        p: "Une résistance freine le courant et chauffe en échange. Le grille-pain en a fait un métier." },
    ], hp: [["electric/elecur.html", "le courant électrique"], ["electric/ohmlaw.html", "la loi d'Ohm"], ["electric/watcir.html", "le circuit comparé à un circuit d'eau"], ["electric/dccircon.html", "la carte des circuits en courant continu"], ["electric/capac.html", "le condensateur"]] },

  aimant: { nom: "L'aimant", arch: "etincelle", sym: "N·S", sous: "Magnétisme et induction",
    idee: "Un aimant agit sans toucher, et c'est déjà étrange. La vraie surprise est ailleurs : un courant fait un aimant, et un aimant qui bouge fait du courant. Presque toute l'électricité du monde sort de là.",
    jeu: "Une table d'aimants : de la limaille à saupoudrer, des boussoles à poser, une bobine et une manivelle. On tourne, l'ampoule s'allume.",
    fais: ["atelier", "Un atelier avec des champs à dessiner. La limaille est un joli problème de dessin, et il est faisable."],
    etapes: [["Le ballon et les cheveux", "l'électricité statique", "P"], ["Le dessin de la limaille", "le champ magnétique rendu visible", "P"], ["L'aimant cassé", "deux pôles, toujours", "P"], ["La Terre est un aimant", "la boussole", "P"],
      ["Le clou qui attrape", "l'électroaimant", "P"], ["L'aiguille qui sursaute", "un courant dévie une boussole", "C"], ["Ça tourne", "le moteur électrique", "C"], ["Bouger pour allumer", "l'induction", "C"],
      ["Monter et descendre la tension", "le transformateur", "L"],
      // 19/12/2026 (PROCHAINE-TRANCHE.md, P5 et l'île « Les charges ») : « Les lignes invisibles » (le champ électrique) et « La particule
      // dans le couloir » (une charge dans un champ uniforme), de l'électrostatique et non du magnétisme, partent sur l'île des charges ;
      // « L'étincelle à distance » remonte de la place 12 à la place 10. Rien de cela n'était construit : aimant1 à aimant8 ne bougent pas.
      ["L'étincelle à distance", "les ondes électromagnétiques", "L"]],
    cartes: [
      { t: "L'aimant cassé", c: "Chercher un pôle tout seul",
        f: `<rect class="f" x="80" y="18" width="80" height="38"/><rect class="w" x="160" y="18" width="80" height="38"/>` + T(120, 45, "N", "W") + T(200, 45, "S") + F.fl(160, 64, 160, 94, true) +
          `<rect class="f" x="30" y="104" width="58" height="38"/><rect class="w" x="88" y="104" width="58" height="38"/><rect class="f" x="174" y="104" width="58" height="38"/><rect class="w" x="232" y="104" width="58" height="38"/>` +
          T(59, 131, "N", "W") + T(117, 131, "S") + T(203, 131, "N", "W") + T(261, 131, "S") + T(160, 180, "toujours deux pôles", "s"),
        r: "Un aimant a toujours un nord et un sud. Coupez-le en deux : vous obtenez deux aimants complets, jamais un pôle isolé.",
        p: "Les physiciens cherchent un pôle nord tout seul depuis près d'un siècle. La nature ne vend pas le nord au détail." },
      { t: "Bouger pour allumer", c: "Fabriquer du courant avec un aimant",
        f: `<rect class="f" x="22" y="84" width="42" height="34"/><rect class="w" x="64" y="84" width="42" height="34"/>` + T(43, 108, "N", "W") + T(85, 108, "S") + F.fl(40, 60, 112, 60) +
          [146, 162, 178, 194, 210].map((x) => `<ellipse class="e" cx="${x}" cy="101" rx="9" ry="34"/>`).join("") + `<path class="e" d="M146 135V168H272V122M210 67V34H272V82"/><circle class="o" cx="272" cy="102" r="20"/><path class="t" d="M300 102h12M294 78l9 -8M294 126l9 8"/>`,
        r: "Un aimant immobile près d'une bobine ne fait rien. Un aimant qui bouge y fait naître un courant. C'est l'induction.",
        p: "Barrage, éolienne, centrale : au bout, c'est presque toujours quelque chose qui agite un aimant près d'un fil. Le panneau solaire est le seul à tricher." },
    ], hp: [["magnetic/magfie.html", "le champ magnétique"], ["magnetic/elemag.html", "l'électroaimant"], ["magnetic/motdc.html", "le moteur à courant continu"], ["electric/farlaw.html", "la loi de Faraday"], ["magnetic/transf.html", "le transformateur"],
      ["electric/elefie.html", "le champ électrique"], ["ems1.html", "le spectre électromagnétique"]] },

  // L'ÎLE DES CHARGES (19/12/2026, PROCHAINE-TRANCHE.md, P5) : l'électrostatique, la troisième île de L'Étincelle, après le
  // circuit (le courant) et l'aimant (le magnétisme). charges1 reprend l'ancienne étape aimant10, charges3 l'ancienne aimant11 ;
  // charges2 est l'étape de l'aCreer aimant13 du parcours de physique-chimie de première (la loi de Coulomb, un talon).
  charges: { nom: "Les charges", arch: "etincelle", sym: "±", sous: "Électrostatique : charges et champ",
    idee: "Frotte un objet et il attire sans toucher : il porte des charges. Autour de chaque charge, l'espace n'est plus neutre — un champ y attend, prêt à pousser ou tirer la charge suivante. C'est l'autre moitié de l'électricité, celle d'avant le courant.",
    jeu: "Une table d'électrostatique : un bâton à frotter, des confettis, des charges + et − à poser, deux plaques à brancher. On saupoudre une poudre légère et les lignes du champ apparaissent.",
    fais: ["atelier", "Un atelier d'électrostatique : on pose des charges et on regarde les lignes du champ."],
    etapes: [["Les lignes invisibles", "le champ électrique", "L"], ["La force entre deux charges", "la loi de Coulomb", "L"],
      ["La particule dans le couloir", "une charge dans un champ uniforme", "L"]],
    cartes: [], hp: [["electric/elefie.html", "le champ électrique"], ["electric/charry.html", "la loi de Coulomb"]] },
  rayon: { nom: "Le rayon", arch: "ondes", sym: "c", sous: "Optique : la lumière et les couleurs",
    idee: "La lumière va tout droit, sauf quand elle rebondit, quand elle tourne, quand elle s'étale en couleurs. Trois règles simples expliquent l'ombre, le miroir, la loupe et l'arc-en-ciel.",
    jeu: "Un banc d'optique : une lampe, des miroirs, des blocs de verre, des lentilles à glisser. On vise une cible, et le rayon obéit aux vraies lois.",
    fais: ["atelier", "Un atelier, le banc d'optique. Tracer un rayon se calcule bien, et c'est joli tout de suite."],
    etapes: [["Le théâtre d'ombres", "la lumière va en ligne droite", "P"], ["Le billard", "la réflexion", "P"], ["La paille cassée", "la réfraction", "P"], ["Sept couleurs dans le blanc", "la dispersion et le spectre", "P"],
      ["Rouge plus vert", "additionner des lumières colorées", "P"], ["Le verre qui rassemble", "la lentille convergente et son foyer", "C"], ["L'image à l'envers", "construire une image", "C"], ["Huit minutes de retard", "la vitesse de la lumière", "C"],
      ["La loi du verre", "la loi de Snell-Descartes", "L"], ["Le rayon prisonnier", "la réflexion totale et la fibre optique", "L"], ["Le code-barres des étoiles", "les spectres de raies", "L"], ["La sirène qui passe", "l'effet Doppler", "L"],
      ["La lunette", "la lunette astronomique", "L"], ["L'œil, un appareil photo", "l'œil : une lentille, un diaphragme, un écran", "L"], ["Voir dans le noir", "source primaire ou objet diffusant", "C"]],
    cartes: [
      { t: "La paille cassée", c: "Voir un rayon changer de direction",
        f: `<rect class="b" x="92" y="82" width="136" height="88"/><path class="e" d="M92 30V170H228V30"/><path class="a" d="M208 8L178 82M152 82L104 164"/>` + T(274, 60, "air", "s") + T(274, 134, "eau", "s"),
        r: "En passant de l'eau à l'air, la lumière change de direction. L'œil croit qu'elle est venue tout droit, et voit la paille ailleurs.",
        p: "La paille va très bien. C'est votre cerveau qui refuse d'admettre que la lumière a tourné." },
      { t: "Sept couleurs dans le blanc", c: "Décomposer la lumière blanche",
        f: [[ROUGE, 82], ["#f4a261", 97], ["#f2b705", 112], ["#2a9d8f", 127], ["#2b78c5", 142], [VIOLET, 157]].map(([k, y]) => `<path d="M178 100L304 ${y}" stroke="${k}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("") +
          `<path class="e" d="M16 134L144 100H178"/><path class="w" d="M124 152H196L160 44Z"/><path class="t" d="M144 100H178"/>` + T(62, 104, "blanc", "s"),
        r: "Le blanc est un mélange. Le prisme dévie chaque couleur un peu différemment : le violet plus que le rouge.",
        p: "Newton en a compté sept, pour faire comme les sept notes de la gamme. L'indigo est là pour faire le compte." },
    ], hp: [["geoopt/refr.html", "la réfraction"], ["geoopt/mirray.html", "les rayons sur un miroir"], ["geoopt/lenscon.html", "la carte des lentilles"], ["geoopt/raydiag.html", "les tracés de rayons"], ["geoopt/prism.html", "le prisme"],
      ["atmos/rainbowcon.html", "la carte de l'arc-en-ciel"], ["vision/colcon.html", "la carte de la couleur"]] },

  // Une île de la seconde (12 décembre 2026) : le son n'avait pas d'île, et le programme de seconde lui
  // consacre un chapitre entier. Pas encore de carte : « preparee » la garde sur la carte du jeu.
  tambour: { nom: "Le tambour", arch: "ondes", sym: "dB", sous: "Le son", preparee: true,
    idee: "Un son, c'est quelque chose qui tremble et de l'air qui porte le tremblement. Avec un micro et un écran, on voit la vague du son, on la chronomètre, on la compare. La corde de la vague chante déjà ; ici on mesure.",
    jeu: "Un studio de poche : un micro, un écran qui dessine la vague, un diapason, une sirène. On frappe, on parle, on siffle, et l'écran montre la période, la hauteur, la force et le timbre.",
    fais: ["atelier", "Un atelier avec un micro et un oscilloscope dessiné : le vrai micro du téléphone peut servir."],
    etapes: [["Le riz qui saute", "le son est une vibration", "C"], ["Le tic-tac", "un signal périodique : période et fréquence", "L"], ["Le coup de pistolet", "mesurer la vitesse du son", "L"],
      ["Le mur du bruit", "le niveau sonore en décibels", "L"], ["La même note, deux voix", "le timbre et le spectre", "L"],
      ["L'écho de la falaise", "le son rebondit : l'écho et le sonar", "C"], ["Ce que l'oreille n'entend pas", "de 20 à 20 000 hertz : infrasons et ultrasons", "L"], ["Trois courts, trois longs", "des signaux pour transmettre une information", "C"]],
    cartes: [], hp: [["Sound/sound.html", "le son"], ["Sound/db.html", "les décibels"], ["Sound/souspe.html", "la vitesse du son"], ["Sound/timbre.html", "le timbre"]] },

  grains: { nom: "Les grains de lumière", arch: "ondes", sym: "hν", sous: "Quantique et relativité, en horizon",
    idee: "Ici la carte prévient : terrain étrange. La lumière arrive par grains, les atomes ont des marches, et le temps ne coule pas pareil pour tout le monde. Sept étapes de lycée, pour savoir que ça existe.",
    jeu: "Des expériences de pensée à manipuler. On règle la couleur d'une lampe, on envoie les grains un par un, on fait partir une fusée avec une horloge à bord.",
    fais: ["atelier", "Des ateliers courts. C'est l'île que je ferais en dernier : elle récompense tout le reste."],
    etapes: [["La couleur qui arrache", "l'effet photoélectrique", "L"], ["Le grain", "le photon", "L"], ["L'escalier de l'atome", "les niveaux d'énergie", "L"], ["Un par un", "onde et particule à la fois", "L"],
      ["Le panneau sur le toit", "la cellule photovoltaïque", "L"], ["La lumière au pas", "la même vitesse pour tout le monde", "L"], ["L'horloge dans la fusée", "la dilatation du temps", "L", "prime"]],
    cartes: [
      { t: "La couleur qui arrache", c: "Comprendre l'effet photoélectrique",
        f: `<rect class="g" x="24" y="136" width="272" height="30"/>` + F.onde(40, 22, 96, 132, 8, 8, ROUGE) + F.onde(190, 22, 226, 132, 12, 7, VIOLET) + F.fl(240, 128, 274, 86, true) + F.ronds([[284, 72], [70, 151], [130, 151], [190, 151]], 9, "o") +
          T(78, 190, "rouge : rien", "s") + T(232, 190, "violet : un électron", "s"),
        r: "Une lumière rouge, même très forte, n'arrache aucun électron au métal. Une lumière violette, même faible, y arrive. La lumière frappe par grains.",
        p: "Mille balles de ping-pong ne cassent pas une vitre. Un seul caillou, si." },
      { t: "L'escalier de l'atome", c: "Relier une couleur à une marche",
        f: `<path class="e" d="M44 168H170M44 104H170M44 64H170M44 40H170"/>` + T(24, 174, "1", "s") + T(24, 110, "2", "s") + T(24, 70, "3", "s") + T(24, 46, "4", "s") + F.fl(108, 66, 108, 100, true) + F.ronds([[108, 104]], 9, "o") +
          F.onde(176, 84, 300, 84, 10, 9, ROUGE) + T(236, 140, "une marche,", "s") + T(236, 160, "une couleur", "s"),
        r: "Dans un atome, l'électron ne tient que sur certaines marches. Quand il en descend une, il rend l'écart en un grain de lumière, d'une couleur précise.",
        p: "C'est pour ça que le néon est rouge orangé et le sodium des vieux lampadaires jaune. Chaque atome signe avec ses couleurs." },
    ], hp: [["mod1.html", "le rayonnement et les quanta"], ["mod2.html", "l'effet photoélectrique"], ["hyde.html", "les niveaux de l'hydrogène"], ["Bohr.html", "le modèle de Bohr"], ["Relativ/tdil.html", "la dilatation du temps"], ["Relativ/releng.html", "l'énergie relativiste"]] },
  // L'ARCHIPEL DU COURANT (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md et MER-INTERIEURE-PRO-TECHNO.md) : le premier archipel de
  // l'océan des notions appliquées, l'électricité du métier. Quatre îles ; leurs notions étaient des talons des audits du 15/12
  // (AUDIT-FILIERES-TECHNIQUES.md). La première, « Le courant qui tourne », se construit tout de suite (ses cartes : lycee-16.js) ;
  // les trois autres sont « preparee » : leur nom et leurs étapes, rien à jouer, dans l'ordre de construction du brief.
  alternatif: { nom: "Le courant qui tourne", arch: "courant", sym: "∿", sous: "L'alternatif : valeur efficace, puissance, Fresnel",
    idee: "Une prise n'est pas une pile : sa tension monte et descend cinquante fois par seconde. 230 V n'est pas la crête, la facture compte des voltampères, et la flèche qui tourne pour dessiner la sinusoïde est un nombre complexe.",
    jeu: "Un oscilloscope de poche : une flèche qu'on fait tourner autour d'une roue, et sa hauteur tracée à côté. On règle la crête, la fréquence, la phase ; on décale le courant ; on ajoute deux flèches.",
    fais: ["atelier", "Un monde neuf, la sinusoïde, dérivé de la roue de la trigonométrie : la nacelle y devient la pointe du vecteur de Fresnel."],
    etapes: [["La prise qui respire", "la grandeur sinusoïdale : amplitude, période, fréquence, phase", "L"], ["230, ce n'est pas la crête", "la valeur efficace", "L"],
      ["Ce que paie l'usine", "les puissances active, réactive et apparente", "L"], ["La flèche qui tourne", "le vecteur de Fresnel", "L"],
      ["Deux vagues font une vague", "deux sinusoïdes de même fréquence font une sinusoïde", "L"]],
    cartes: [], hp: [] },
  fer: { nom: "Le fer qui aimante", arch: "courant", sym: "⌁", sous: "Induction, transformateur, moteur, triphasé", preparee: true,
    idee: "Un aimant qui bouge près d'une bobine y fait naître un courant. Deux bobines autour d'un même fer transforment la tension ; trois bobines à 120° font un champ qui tourne sans que rien ne tourne : le moteur de presque toutes les usines.",
    jeu: "Un banc de bobines : un aimant à pousser, un transformateur dont on règle les spires, trois bobines en étoile et le champ qui tourne au milieu.",
    fais: ["atelier", "Le monde de l'aimant, étendu au champ tournant ; un transformateur-jouet à curseur."],
    etapes: [["Le courant qui résiste", "la loi de Lenz", "L"], ["Monter et descendre la tension", "le transformateur et la haute tension", "L"],
      ["Trois tensions à un tiers de tour", "le réseau triphasé", "L"], ["Le rotor qui court après", "le moteur asynchrone et le glissement", "L"]],
    cartes: [], hp: [] },
  interrupteur: { nom: "L'interrupteur électronique", arch: "courant", sym: "⎓", sous: "Redresseur, onduleur, hacheur", preparee: true,
    idee: "Passer du continu d'une batterie à l'alternatif d'un moteur, ou l'inverse, sans aucune pièce qui bouge : des interrupteurs qui s'ouvrent et se ferment des milliers de fois par seconde. Le chargeur du téléphone, l'onduleur du panneau solaire, le variateur du TGV.",
    jeu: "Un signal alternatif qu'on redresse, puis qu'on lisse avec un condensateur ; des interrupteurs qu'on ouvre et qu'on ferme pour fabriquer une pseudo-sinusoïde.",
    fais: ["atelier", "Un monde léger, ou une extension du monde du circuit."],
    etapes: [["Le courant à sens unique", "le redressement et le filtrage", "L"], ["Découper pour transformer", "l'onduleur et le hacheur", "U1"]],
    cartes: [], hp: [] },
  plombs: { nom: "Les plombs", arch: "courant", sym: "⊝", sous: "La protection : surintensité, différentiel, terre", preparee: true,
    idee: "L'électricité tue. Trois gardiens veillent dans le tableau : le disjoncteur contre la surintensité, le différentiel contre la fuite par un corps, la terre comme chemin de secours. Chaque règle de la norme est un accident qu'on ne veut plus revoir.",
    jeu: "Une balance « ce qui part, ce qui revient » : on fait fuir un peu de courant par un bonhomme vers la terre, la balance penche, le différentiel coupe.",
    fais: ["atelier", "Une île instrument, courte : pas de calcul lourd."],
    etapes: [["Ce qui part, ce qui revient", "fusible, disjoncteur, différentiel 30 mA, terre", "L"]],
    cartes: [], hp: [] },
};
