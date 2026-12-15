// Les huit îles de chimie. La copie d'HyperPhysics n'a presque rien sur la chimie : les fiches le disent.
const CUIVRE = "#c8733a", ROSE = "#e8707f", JAUNE = "#f4d35e";
const coul = (k) => ` style="fill:${k}"`;
const verre = (x, y, w, h, niveau, k) => `<rect class="b"${k ? coul(k) : ""} x="${x}" y="${y + h - niveau}" width="${w}" height="${niveau}"/><path class="e" d="M${x} ${y}V${y + h}H${x + w}V${y}"/>`;
const CHIMIE = {
  tri: { nom: "Le grand tri", arch: "matiere", sym: "ρ", sous: "États de la matière et mélanges",
    idee: "Avant de transformer la matière, il faut savoir la trier. Presque tout ce qui nous entoure est un mélange, et chaque mélange a son point faible : un filtre, une ébullition, une goutte d'eau qui grimpe.",
    jeu: "Une paillasse de cuisine. On reçoit un mélange louche et quelques outils. À la fin, chaque chose doit être dans son bocal.",
    fais: ["atelier", "Un atelier de tri, avec des outils qu'on gagne d'étape en étape. Tout se refait à la maison le soir même."],
    etapes: [["Solide, liquide, gaz", "les trois états, et ce que font les grains", "P"], ["Le glaçon ne pèse pas moins", "la masse ne change pas quand l'état change", "P"], ["Où est passé le sucre ?", "dissoudre n'est pas faire disparaître", "P"],
      ["Le café et le filtre", "décanter et filtrer", "P"], ["L'encre qui grimpe", "la chromatographie", "P"], ["Le verre à étages", "la masse volumique", "P"], ["Faire bouillir pour trier", "la distillation", "C"],
      ["Trop, c'est trop", "la saturation et la solubilité", "C"], ["Sirop léger, sirop corsé", "la concentration en masse", "C"], ["La balance du percepteur", "rien ne se perd : la masse se conserve", "C"],
      ["L'air n'est pas un seul gaz", "la composition de l'air", "C"], ["Démasquer un gaz", "les tests caractéristiques", "C"], ["Allonger le sirop", "la dilution et la fiole jaugée", "L"],
      ["Pur ou mélangé ?", "corps purs et mélanges, homogènes ou hétérogènes", "C"], ["Ce que l'aimant attrape", "trier les matériaux, et ce que la nature en fait", "C"]],
    cartes: [
      { t: "L'encre qui grimpe", c: "Séparer les colorants d'une encre",
        f: `<rect class="b" x="70" y="148" width="180" height="28"/><path class="e" d="M70 36V176H250V36"/><rect class="w" x="138" y="10" width="44" height="152"/><path class="t" d="M138 136H182"/><circle class="n" cx="160" cy="136" r="5"/>` +
          `<ellipse cx="160" cy="48" rx="13" ry="8" fill="#2b78c5"/><ellipse cx="160" cy="78" rx="13" ry="8" fill="${ROSE}"/><ellipse cx="160" cy="106" rx="13" ry="8" fill="#f2b705"/>` + F.fl(216, 138, 216, 52) + T(104, 96, "l'eau", "s") + T(104, 116, "monte", "s") + T(160, 196, "un feutre noir, trois couleurs", "s"),
        r: "L'eau monte dans le papier et emporte les colorants de l'encre. Chacun grimpe à sa vitesse : le noir se sépare en plusieurs couleurs.",
        p: "Le feutre noir n'est pas noir. Il vous a menti depuis la maternelle." },
      { t: "Le verre à étages", c: "Ranger des liquides par densité",
        f: `<rect class="o" x="110" y="36" width="110" height="40"/><rect class="b" x="110" y="76" width="110" height="50"/><rect class="f"${coul("#d1495b")} x="110" y="126" width="110" height="50"/><path class="e" d="M110 16V176H220V16"/>` +
          T(266, 62, "huile", "s") + T(266, 106, "eau", "s") + T(266, 156, "sirop", "s") + F.fl(78, 44, 78, 168, true) + T(36, 100, "plus", "s") + T(36, 120, "dense", "s"),
        r: "Versés doucement, les liquides se rangent tout seuls. Le plus dense va au fond : le sirop sous l'eau, l'eau sous l'huile.",
        p: "Secouez tant que vous voulez, l'huile remonte toujours. La vinaigrette est un combat perdu d'avance." },
    ], hp: [["Tables/density.html", "une table de masses volumiques"], ["thermo/phase.html", "les changements d'état"]] },

  tableau: { nom: "Le grand tableau", arch: "matiere", sym: "Z", sous: "Atomes et classification périodique",
    idee: "Une centaine de pièces suffisent à construire tout l'univers. Un chimiste les a rangées comme une réussite, et le rangement était si bon qu'il a prédit les cartes qui manquaient.",
    jeu: "Un jeu de cartes, justement. On reçoit des éléments en vrac et on cherche l'ordre : par poids, par caractère, par famille. Les cartes du Chimiodex retrouvent ici leur maison.",
    fais: ["atelier", "Un atelier de rangement qui s'appuie sur les cartes du Chimiodex, déjà dans le jeu."],
    etapes: [["Presque rien dedans", "l'atome est presque vide, le noyau est minuscule", "C"], ["Le numéro de la maison", "le numéro atomique : compter les protons", "C"], ["La réussite du chimiste", "ranger les éléments comme un jeu de cartes", "C"],
      ["Les cases vides", "prévoir des éléments jamais vus", "C"], ["Les cousins", "les familles : une colonne, un même caractère", "C"], ["La flamme qui signe", "reconnaître un élément à la couleur de sa flamme", "C"],
      ["Les pelures de l'oignon", "les couches d'électrons", "L"], ["Huit, le nombre du bonheur", "la règle de l'octet et les ions", "L"], ["Le sel de table", "la liaison ionique", "L"], ["Les faux jumeaux", "les isotopes", "L"],
      ["Qui tire le plus fort ?", "l'électronégativité et la liaison polarisée", "L"]],
    cartes: [
      { t: "Presque rien dedans", c: "Se représenter la taille du noyau",
        f: `<circle class="d" cx="160" cy="88" r="76"/><circle class="n" cx="160" cy="88" r="3"/>` + F.ronds([[101.8, 39.1], [218.2, 136.9]], 7, "f") + `<path class="t" d="M165 86L246 50"/>` + T(280, 46, "le noyau", "s") + T(160, 192, "100 000 fois plus petit que l'atome", "s"),
        r: "Le noyau est cent mille fois plus petit que l'atome, et il porte presque toute sa masse. Si l'atome était un stade, le noyau serait une tête d'épingle au milieu du terrain.",
        p: "Vous êtes fait de vide à plus de 99,9 %. Ça ne vous empêche pas de vous cogner dans la table." },
      { t: "Les cases vides", c: "Prévoir un élément inconnu",
        f: [["B", "C", "N", "O", "F"], ["Al", "Si", "P", "S", "Cl"], ["?", "?", "As", "Se", "Br"]].map((rang, j) =>
            F.cases(40, 12 + j * 50, 5, 48, 44, (i) => (rang[i] === "?" ? "o" : "w")) + rang.map((s, i) => T(64 + i * 48, 41 + j * 50, s)).join("")).join("") + T(160, 190, "1869 : deux cases laissées vides", "s"),
        r: "En 1869, Mendeleïev range les éléments connus et laisse des cases vides là où il manque quelqu'un. Il décrit même les absents à l'avance.",
        p: "Les éléments manquants ont été trouvés dans les vingt ans qui suivent, à peu près comme annoncé. Rarement un trou dans un tableau a eu autant raison." },
    ], hp: [["rutsca.html", "l'expérience de Rutherford : le noyau est minuscule"], ["Tables/spectra.html", "les spectres des atomes"], ["vision/candle.html", "pourquoi la flamme d'une bougie est jaune"],
      ["pertab/pertab2.html", "le tableau périodique"], ["pertab/alkmet.html", "les métaux alcalins"], ["pertab/nobgas.html", "les gaz nobles"]] },

  coeur: { nom: "Le cœur de l'atome", arch: "matiere", sym: "α", sous: "Le noyau et la radioactivité",
    idee: "Certains noyaux tiennent pour toujours, d'autres lâchent sans prévenir. Personne ne sait quand, et pourtant on date un mammouth à quelques siècles près. Dans le jeu, c'est une des deux îles encore dans la brume.",
    jeu: "Un laboratoire à dés. Chaque noyau lance le sien à chaque tour. On compte les survivants, on trace, et la courbe est toujours la même.",
    fais: ["atelier", "Un atelier fondé sur le hasard : des lancers, une courbe. Le pont avec l'île des dés est tout fait."],
    etapes: [["La plaque dans le tiroir", "la découverte de la radioactivité", "C"], ["Mille dés", "un hasard qui suit une loi : la demi-vie", "P"], ["Poussières d'étoiles", "d'où viennent les atomes", "C"], ["Le noyau trop gros", "la stabilité des noyaux", "L"],
      ["Trois façons de partir", "alpha, bêta, gamma", "L"], ["L'âge du mammouth", "dater au carbone 14", "L"], ["Le compteur qui crépite", "l'activité, et comment s'en protéger", "L"], ["La masse qui manque", "E = mc² et l'énergie de liaison", "L"],
      ["Casser les gros", "la fission", "L"], ["Coller les petits", "la fusion", "L"]],
    cartes: [
      { t: "Mille dés", c: "Lire une demi-vie",
        f: [120, 60, 30, 15].map((h, i) => `<rect class="f" x="${46 + i * 66}" y="${150 - h}" width="40" height="${h}"/>` + T(66 + i * 66, 142 - h, ["1", "1/2", "1/4", "1/8"][i], "s") + T(66 + i * 66, 172, ["0", "5 730", "11 460", "17 190"][i], "s")).join("") +
          `<path class="e" d="M26 150H300"/>` + T(160, 195, "années, pour le carbone 14", "s"),
        r: "Personne ne peut dire quand un noyau va se désintégrer. Mais sur des milliards, la moitié disparaît en un temps fixe, la demi-vie. Pour le carbone 14 : 5 730 ans.",
        p: "Chaque noyau joue aux dés dans son coin. Tous ensemble, ils sont ponctuels comme un train suisse." },
      { t: "Coller les petits", c: "Comprendre d'où le Soleil tire sa lumière",
        f: F.ronds([[40, 62], [72, 62], [40, 94], [72, 94]], 13, "f") + F.fl(98, 78, 138, 78, true) + F.ronds([[164, 68], [164, 88]], 11, "f") + F.ronds([[184, 68], [184, 88]], 11, "g") + T(212, 86, "+") + F.onde(230, 78, 304, 78, 8, 10, "#f2b705") +
          T(56, 134, "4 hydrogènes", "s") + T(174, 134, "1 hélium", "s") + T(268, 134, "lumière", "s") + T(160, 182, "un peu de masse a disparu", "s"),
        r: "Au cœur du Soleil, des noyaux d'hydrogène se collent pour faire de l'hélium. L'hélium pèse un peu moins que ses pièces : la masse qui manque est partie en lumière.",
        p: "Le Soleil maigrit de quatre millions de tonnes par seconde. Il lui reste de quoi tenir cinq milliards d'années. Pas d'urgence." },
    ], hp: [["Nuclear/radact.html", "la radioactivité"], ["Nuclear/halfli.html", "la demi-vie"], ["Nuclear/cardat.html", "la datation au carbone 14"], ["Nuclear/nucuni.html", "les unités du noyau"], ["Nuclear/rutsca2.html", "la diffusion de Rutherford"]] },

  douzaine: { nom: "La douzaine du chimiste", arch: "reactions", sym: "mol", sous: "La mole et les quantités de matière",
    idee: "Le boulanger compte par douzaines, le chimiste par moles : un paquet, en beaucoup plus gros. Une fois le paquet accepté, une réaction se lit comme une recette, avec ses proportions et son ingrédient qui manque.",
    jeu: "Des séries courtes, autour d'une balance. On pèse pour compter, on ajuste une recette, on cherche l'ingrédient qui s'épuise le premier.",
    fais: ["serie", "Des séries d'exercices, dans le moule de l'île des parenthèses. C'est l'île la plus scolaire : elle s'ouvre quand on en a besoin."],
    etapes: [["Compter en pesant", "compter des objets trop petits en les pesant", "C"], ["Le paquet géant", "la mole", "L"], ["Le poids du paquet", "la masse molaire", "L"], ["Paquets par litre", "la concentration en quantité de matière", "L"],
      ["La recette exacte", "l'équation de réaction et ses proportions", "L"], ["Le pain qui manque", "le réactif limitant", "L"], ["Le carnet de bord", "le tableau d'avancement", "L"], ["La goutte de trop", "le titrage", "L"],
      ["La couleur qui dose", "doser par la couleur", "L"], ["Le volume du paquet", "le volume molaire d'un gaz", "L"]],
    cartes: [
      { t: "Le paquet géant", c: "Se représenter une mole",
        f: verre(34, 50, 70, 110, 66) + T(69, 186, "18 g d'eau", "s") + T(128, 110, "=") + T(224, 104, `6,02 × 10<tspan dy="-14" font-size="22">23</tspan>`, "X") + T(224, 136, "molécules", "s"),
        r: "Une mole, c'est un paquet de 6,02 × 10²³ objets. Comme une douzaine, en plus gros. Dix-huit grammes d'eau, une gorgée, en contiennent un paquet entier.",
        p: "Une mole d'œufs recouvrirait la Terre entière sur des dizaines de kilomètres d'épaisseur. Une mole d'eau, vous la buvez d'une gorgée." },
      { t: "Le pain qui manque", c: "Trouver le réactif limitant",
        f: F.car(14, 34, 3, 2, 30, "o") + F.ronds([[27, 116], [57, 116], [87, 116], [27, 146], [57, 146]], 12, "w").replace(/class="w"/g, `class="w"${coul(ROSE)}`) + F.fl(112, 90, 150, 90, true) +
          [164, 216, 268].map((x) => `<rect class="o" x="${x}" y="40" width="44" height="14" rx="3"/><rect class="w"${coul(ROSE)} x="${x - 3}" y="54" width="50" height="8"/><rect class="o" x="${x}" y="62" width="44" height="14" rx="3"/>`).join("") +
          T(238, 104, "3 sandwichs", "s") + F.ronds([[190, 142], [220, 142]], 12, "w").replace(/class="w"/g, `class="w"${coul(ROSE)}`) + T(270, 148, "en trop", "s") + T(57, 22, "6 pains", "s") + T(57, 184, "5 jambons", "s"),
        r: "Un sandwich : deux tranches de pain, une de jambon. Avec 6 tranches de pain et 5 de jambon, on fait 3 sandwichs. Le pain manque en premier : c'est le réactif limitant.",
        p: "Une réaction s'arrête quand un ingrédient manque. Les deux tranches de jambon en trop ne feront jamais un sandwich de plus." },
    ], hp: [] },

  chou: { nom: "Le chou rouge", arch: "reactions", sym: "pH", sous: "Acides et bases",
    idee: "Un légume sert d'instrument de mesure. Le jus de chou rouge vire du rose au vert selon ce qu'on y verse, et toute l'échelle des acides et des bases se découvre dans la cuisine.",
    jeu: "Un atelier de potions. Un jus violet, des flacons de cuisine, et une couleur à atteindre. Plus tard, une burette et une goutte de trop.",
    fais: ["atelier", "Un atelier de potions, cousin du laboratoire déjà en ligne. Les premières étapes se refont dans une vraie cuisine."],
    etapes: [["La potion qui change de couleur", "un indicateur coloré", "P"], ["Le citron et le savon", "acide ou basique : trier la cuisine", "P"], ["L'échelle de 0 à 14", "le pH", "C"], ["Diluer ne suffit pas", "diluer rapproche de 7, sans jamais le traverser", "C"],
      ["Le duel", "un acide et une base se neutralisent", "C"], ["L'acide qui ronge", "un acide attaque un métal ou le calcaire", "C"], ["Dix fois plus à chaque marche", "le pH est un logarithme", "L"], ["Le couple", "l'acide, sa base, et le proton qu'ils s'échangent", "L"],
      ["Le vinaigre résiste", "acides forts et acides faibles", "L"], ["Le saut", "le titrage suivi au pH-mètre", "L"], ["Le sang ne change pas d'avis", "les solutions tampons", "L"], ["Les losanges rouges", "les pictogrammes de danger, les produits ménagers", "C"],
      ["Le compte des ions", "les ions H⁺ et HO⁻ : acide ou basique", "C"]],
    cartes: [
      { t: "La potion qui change de couleur", c: "Reconnaître un acide et une base",
        f: verre(36, 46, 64, 104, 72, "#e85d8a") + verre(128, 46, 64, 104, 72, "#8e3fb5") + verre(220, 46, 64, 104, 72, "#2a9d8f") + T(68, 176, "citron", "s") + T(160, 176, "rien", "s") + T(252, 176, "savon", "s") + T(160, 28, "le même jus de chou", "s"),
        r: "Le jus de chou rouge change de couleur selon ce qu'on y verse : rose avec un acide, violet tout seul, vert avec une base.",
        p: "Le chou rouge est un instrument de mesure. C'est aussi, de loin, ce qu'il fait de mieux." },
      { t: "Dix fois plus à chaque marche", c: "Comparer deux pH",
        f: `<path class="f" d="M24 178V150H116V110H208V70H300V178Z"/>` + T(70, 140, "pH 4") + T(162, 100, "pH 3") + T(254, 60, "pH 2") + T(70, 172, "× 1", "W") + T(162, 152, "× 10", "W") + T(254, 132, "× 100", "W"),
        r: "Chaque marche de pH vaut dix fois plus d'acide. De pH 4 à pH 2, deux marches : cent fois plus acide.",
        p: "Le jus de citron, vers pH 2, est cent mille fois plus acide que l'eau pure. Sur l'échelle, ça ne fait que cinq petites marches." },
    ], hp: [] },

  rouille: { nom: "La rouille et la pile", arch: "reactions", sym: "e⁻", sous: "Oxydoréduction",
    idee: "La rouille, le feu et la pile sont la même histoire : des électrons qui changent de propriétaire. Quand on les laisse faire, ça rouille. Quand on les oblige à passer par un fil, ça éclaire.",
    jeu: "Un atelier de métaux et de bains. On trempe, on observe qui se couvre de quoi, on classe. Puis on plante deux lames dans un citron et on mesure.",
    fais: ["atelier", "Un atelier, avec un pont naturel vers l'établi de circuits : la pile fabriquée ici alimente les montages de là-bas."],
    etapes: [["Le clou qui rougit", "un métal en chasse un autre", "C"], ["Le classement des métaux", "certains métaux cèdent plus volontiers que d'autres", "C"], ["Deux métaux dans un citron", "la pile", "C"], ["Le vélo oublié", "la corrosion", "C"],
      ["Le feu", "la combustion", "C"], ["Le voleur d'électrons", "oxydant et réducteur", "L"], ["Les demi-équations", "écrire un échange d'électrons", "L"], ["Le pont", "la pile en deux compartiments et son pont salin", "L"],
      ["À l'envers", "l'électrolyse", "L"], ["La pile qui ne s'use que si…", "la capacité d'une pile", "L"]],
    cartes: [
      { t: "Le clou qui rougit", c: "Reconnaître un échange d'électrons",
        f: `<rect class="b" x="80" y="62" width="160" height="88"/><path class="e" d="M80 24V150H240V24"/><rect class="g" x="144" y="6" width="32" height="9"/><rect class="g" x="154" y="14" width="12" height="118"/><rect class="g"${coul(CUIVRE)} x="151" y="66" width="18" height="66" rx="4"/>` +
          `<path class="t" d="M172 100H250M150 38H70"/>` + T(280, 106, "cuivre", "s") + T(46, 44, "fer", "s") + T(160, 186, "Fe + Cu²⁺ → Fe²⁺ + Cu"),
        r: "Un clou en fer plongé dans une solution bleue de sulfate de cuivre se couvre de cuivre rouge. Le fer cède deux électrons, l'ion cuivre les prend.",
        p: "Le fer a donné deux électrons au cuivre. Enfin, donné… Le cuivre les a pris. C'était un pickpocket." },
      { t: "Deux métaux dans un citron", c: "Fabriquer une pile",
        f: `<ellipse class="o"${coul(JAUNE)} cx="160" cy="138" rx="96" ry="46"/><rect class="g" x="114" y="62" width="14" height="88"/><rect class="g"${coul(CUIVRE)} x="192" y="62" width="14" height="88"/><path class="e" d="M121 62V28H130M190 28H199V62"/><rect class="w" x="130" y="10" width="60" height="36" rx="5"/>` +
          T(160, 34, "0,9 V", "s") + T(74, 72, "zinc", "s") + T(250, 72, "cuivre", "s"),
        r: "Une lame de zinc et une lame de cuivre plantées dans un citron. Les électrons quittent le zinc, passent par le fil et rejoignent le cuivre : presque un volt.",
        p: "Il faudrait des milliers de citrons pour recharger un téléphone. La pile du commerce fait pareil, sans les pépins." },
    ], hp: [["electric/battery.html", "la pile"], ["electric/leadacid.html", "la batterie au plomb"]] },

  carbone: { nom: "Les chaînes de carbone", arch: "reactions", sym: "C", sous: "Chimie organique",
    idee: "Le carbone a quatre bras et il adore se tenir la main. Avec une poignée de pièces, il fabrique le gaz du briquet, l'odeur de la banane, le savon et le plastique. C'est un jeu de construction.",
    jeu: "Un constructeur de molécules. Des atomes aimantés, des bras à relier, une commande à honorer : fabrique-moi quelque chose qui sent la banane.",
    fais: ["mini", "Un petit jeu nouveau, le constructeur de molécules. C'est le plus gros morceau de la chimie, et le plus amusant."],
    etapes: [["Quatre bras", "le carbone fait quatre liaisons", "C"], ["Un, deux, trois, quatre", "méthane, éthane, propane, butane", "L"], ["Les mêmes pièces, un autre meuble", "les isomères", "L"], ["L'écriture rapide", "les formules semi-développée et topologique", "L"],
      ["Le petit bout qui change tout", "les groupes caractéristiques", "L"], ["L'odeur de banane", "les esters", "L"], ["Le savon", "une molécule à deux goûts : l'eau et le gras", "L"], ["Le collier de perles", "les polymères", "L"],
      ["La colonne à trier", "la distillation fractionnée", "L"], ["Ce qui reste dans le ballon", "le rendement d'une synthèse", "L"], ["La main gauche", "les molécules en miroir", "L", "prime"], ["Des points et des traits", "le schéma de Lewis : doublets liants et non liants", "L"]],
    cartes: [
      { t: "Les mêmes pièces, un autre meuble", c: "Reconnaître deux isomères",
        f: `<path class="e" d="M28 104L60 76L92 104L124 76M200 104H284M242 104V58"/>` + F.ronds([[28, 104], [60, 76], [92, 104], [124, 76], [200, 104], [242, 104], [284, 104], [242, 58]], 13, "f") + T(160, 100, "≠", "X") +
          T(76, 146, "en ligne", "s") + T(242, 146, "en Y", "s") + T(160, 186, "quatre carbones, deux molécules", "s"),
        r: "Quatre carbones et dix hydrogènes s'assemblent de deux façons : en ligne ou en Y. Même formule, C₄H₁₀, et deux molécules différentes. Ce sont des isomères.",
        p: "Mêmes pièces, deux meubles différents. Le carbone fait ça sans notice, et sans vis en trop." },
      { t: "L'odeur de banane", c: "Reconnaître la fabrication d'un ester",
        f: `<path class="o"${coul(JAUNE)} d="M30 50Q44 160 178 136Q186 132 180 124Q96 122 56 44Q40 36 30 50Z"/><path class="e" d="M34 46L28 30"/>` + T(246, 46, "acide", "s") + T(246, 68, "+ alcool", "s") + F.fl(246, 80, 246, 112, true) + T(246, 138, "ester") + T(246, 160, "+ eau", "s") +
          T(104, 186, "acétate d'isoamyle", "s"),
        r: "Un acide et un alcool s'assemblent en un ester, en libérant de l'eau. L'ester qui sent la banane s'appelle l'acétate d'isoamyle.",
        p: "Le bonbon à la banane n'a jamais vu une banane. Il a vu un chimiste." },
    ], hp: [["Organic/carboncon.html", "la carte de la chimie du carbone"], ["Organic/hydrocarbon.html", "les hydrocarbures"], ["Organic/alkane.html", "les alcanes"], ["Organic/alcohol.html", "les alcools"], ["Organic/ester.html", "les esters"],
      ["Organic/carbacid.html", "les acides carboxyliques"], ["Organic/fatacid.html", "les acides gras"]] },

  vite: { nom: "Vite ou jamais", arch: "reactions", sym: "t½", sous: "Vitesse, énergie et équilibre des réactions",
    idee: "Une réaction peut être possible et ne jamais se faire, ou se faire à moitié et s'arrêter là. Trois questions pour finir le voyage : à quelle vitesse, avec quelle énergie, et jusqu'où.",
    jeu: "Un atelier de courses. Deux verres, un chronomètre, et un seul réglage à changer : la température, la taille des grains, un coup de pouce.",
    fais: ["atelier", "Un atelier de courses chronométrées. Les dernières étapes sont du pur programme de terminale."],
    etapes: [["La course des comprimés", "ce qui accélère une réaction", "P"], ["Chaud ou froid dans la main", "des réactions qui chauffent, d'autres qui refroidissent", "C"], ["Le chrono de la réaction", "suivre une réaction dans le temps", "L"],
      ["La moitié du chemin", "le temps de demi-réaction", "L"], ["Le coup de pouce", "le catalyseur", "L"], ["Le col à franchir", "l'énergie d'activation", "L"], ["Le carburant", "l'énergie d'une combustion", "L"], ["Le match nul", "l'équilibre chimique", "L"],
      ["Dans quel sens ?", "le quotient de réaction", "L"], ["Forcer la main", "déplacer un équilibre", "L"]],
    cartes: [
      { t: "La course des comprimés", c: "Comparer deux vitesses de réaction",
        f: verre(50, 40, 80, 110, 84) + verre(190, 40, 80, 110, 84, "#f4a261") + `<ellipse class="w" cx="90" cy="140" rx="20" ry="6"/><ellipse class="w" cx="230" cy="141" rx="8" ry="3"/>` + F.ronds([[82, 118], [98, 100], [90, 82]], 4, "w") +
          F.ronds([[204, 126], [216, 104], [228, 120], [240, 96], [252, 124], [210, 84], [226, 78], [246, 76], [258, 100], [234, 104], [202, 102], [220, 132]], 4, "w") + T(90, 176, "eau froide", "s") + T(230, 176, "eau chaude", "s") + T(160, 26, "le même comprimé", "s"),
        r: "Le même comprimé se dissout bien plus vite dans l'eau chaude. Chauffer agite les grains de matière : les chocs sont plus nombreux et plus forts.",
        p: "Le frigo ne fait rien d'autre : il ralentit les réactions qui abîment la nourriture. Le yaourt oublié au fond prouve que ralentir n'est pas arrêter." },
      { t: "Le match nul", c: "Reconnaître un équilibre",
        f: `<rect class="f" x="26" y="52" width="96" height="70" rx="8"/><rect class="o" x="198" y="52" width="96" height="70" rx="8"/>` + T(74, 95, "A + B", "W") + T(246, 95, "C + D") + F.fl(130, 74, 190, 74, true) + F.fl(190, 100, 130, 100, true) +
          T(160, 36, "même vitesse", "s") + T(160, 158, "plus rien ne change,", "s") + T(160, 180, "tout continue", "s"),
        r: "Dans beaucoup de réactions, les produits se retransforment en réactifs. Quand les deux sens vont à la même vitesse, plus rien ne change en apparence : c'est l'équilibre.",
        p: "Ça réagit toujours, dans les deux sens, à la même vitesse. Score stable, joueurs épuisés." },
    ], hp: [] },
};
