// Les cartes du collège, lot 13 : les six îles de la mer d'école qui n'ont pas de carte du primaire (6 décembre 2026). Seize
// cartes, une par étape « C » : « La pente » 2, « La grande roue » 1, « Le grand tableau » 6, « La douzaine du chimiste » 1,
// « La rouille et la pile » 5, « Les chaînes de carbone » 1. Depuis ce jour, une île peut entrer sur la carte sans carte du
// primaire (décision de Jérôme) : ces six îles arrivent avec ce lot, toutes leurs étapes en construction. Six cartes
// existaient au cran 1 (iles-maths.js, iles-chimie.js) : réécrites, elles remplacent l'ancienne. Deux refs (Titanic, LEGO).
const COLLEGE_13 = {};
{
  // Une flamme colorée, pointe en haut
  const flamme = (cx, base, h, k) => `<path d="M${cx} ${base}q${-h * .34} ${-h * .5} 0 ${-h}q${h * .34} ${h * .5} 0 ${h}z" fill="${k}" stroke="#141210" stroke-width="3"/>`;
  // Une case du tableau périodique
  const caseDe = (x, y, s, cls = "w") => boite(x, y, 56, 40, cls, s);
  // Des bulles qui montent dans un verre
  const bulles = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" stroke="#141210" stroke-width="1.5"/>`).join("");

  Object.assign(COLLEGE_13, {
    pente: [
      { t: "Le compteur de vitesse", c: "Distinguer vitesse moyenne et vitesse à un instant", v: "voix",
        f: P.fond() + `<path class="e" d="M40 20V160H300"/>` + `<path class="d" d="M40 160L260 60"/>` + F.trace((t) => [40 + 220 * t, 160 - 100 * t * t], 0, 1, 30) + `<path class="t" d="M100 163L260 76"/>` + F.ronds([[172, 124]], 6, "o") +
          T(236, 34, "la tangente :", "s") + T(236, 54, "maintenant", "s") + T(120, 186, "la corde : la moyenne", "s") + T(26, 32, "d", "s") + T(290, 180, "t", "s"),
        r: "La vitesse moyenne, c'est la distance divisée par la durée : 120 km en 2 h, 60 km/h. Sur le graphique de la distance en fonction du temps, c'est la pente de la corde entre le départ et l'arrivée. La vitesse à un instant, celle du compteur, est la pente de la courbe en ce point, sa tangente : une moyenne sur une durée si courte qu'elle ne change plus.",
        p: "« Je suis le compteur de vitesse. Je ne connais pas ta moyenne : je dis la vitesse de maintenant, celle du dernier dixième de seconde, et je l'oublie aussitôt. Sur ce trajet j'ai affiché 130, 0 et 48 ; ta moyenne, 62, je ne l'ai jamais montrée. Ce n'est pas mon métier. »" },
      { t: "Le zoom qui redresse", c: "Voir la tangente en zoomant", v: "pince",
        f: P.fond() + `<path class="e" d="M18 164Q90 152 142 36"/><path class="t" d="M97 96L235 38M97 128L235 162"/><circle class="w" cx="235" cy="100" r="62"/><path class="a" d="M190 136Q238 102 280 62"/><circle class="t" cx="97" cy="112" r="16"/>`,
        r: "Zoome sur une courbe autour d'un point : elle se redresse, et de très près elle ne se distingue plus d'une droite. Cette droite est la tangente en ce point, et sa pente est le nombre dérivé. Une courbe lisse a une tangente partout ; un angle, une pointe, n'en a pas : le zoom ne les redresse jamais.",
        p: "La Terre aussi a l'air plate quand on la regarde de près. Même raison, et mêmes gens pour en conclure qu'elle l'est." },
    ],
    roue: [
      { t: "La nacelle", c: "Lire le sinus comme une hauteur", v: "pince",
        f: P.fond() + `<circle class="w" cx="78" cy="100" r="58"/><path class="t" d="M10 100H306"/><path class="e" d="M78 100L122.4 62.7"/><path class="a" d="M122.4 100V62.7"/><path class="d" d="M122.4 62.7H173.6"/>` +
          F.trace((t) => [158 + 140 * t, 100 - 58 * Math.sin(2 * Math.PI * t)], 0, 1, 48, "e") + F.ronds([[122.4, 62.7]], 8, "o") + F.ronds([[173.6, 62.7]], 6, "o"),
        r: "Sur une grande roue de rayon 1, la hauteur de la nacelle au-dessus de l'axe est le sinus de l'angle parcouru : 0 au départ, 1 tout en haut, 0 en face, − 1 tout en bas. Un tour complet dessine une vague qui recommence. Dans un triangle rectangle, c'est la même chose : le côté opposé divisé par l'hypoténuse.",
        p: "Le sinus n'est pas une touche de calculatrice. C'est un tour de manège, et la calculatrice n'a jamais eu le vertige." },
    ],
    tableau: [
      { t: "Presque rien dedans", c: "Se représenter la taille du noyau", v: "pince",
        f: P.fond() + `<circle class="d" cx="160" cy="88" r="76"/><circle class="n" cx="160" cy="88" r="3"/>` + F.ronds([[101.8, 39.1], [218.2, 136.9]], 7, "f") + `<path class="t" d="M165 86L246 50"/>` + T(280, 46, "le noyau", "s") + T(160, 192, "100 000 fois plus petit que l'atome", "s"),
        r: "Un atome, c'est un noyau minuscule, cent mille fois plus petit que l'atome entier, qui porte presque toute la masse, et des électrons qui tournent loin autour. Si l'atome était un stade, le noyau serait une tête d'épingle au milieu du terrain. Rutherford l'a découvert en 1911 en bombardant une feuille d'or : presque tout passait.",
        p: "Vous êtes fait de vide à plus de 99,9 %. Ça ne vous empêche pas de vous cogner dans la table, qui est faite de vide aussi." },
      { t: "Le numéro de la maison", c: "Lire le numéro atomique", v: "voix",
        f: P.fond() + P.pave(90, 40, 120, 120, "w", 8) + T(108, 66, "6", "s") + T(150, 124, "C", "X") + T(150, 148, "carbone", "s") + F.ronds([[258, 72], [276, 72], [249, 90], [267, 90], [285, 90], [267, 108]], 7, "o") + T(267, 138, "6 protons", "s") + T(160, 190, "le numéro, c'est les protons", "s"),
        r: "Chaque élément a un numéro, de 1 à 118 : c'est le nombre de protons dans son noyau, et il suffit à dire qui c'est. Un proton de plus, c'est un autre élément. Le carbone en a 6, l'azote 7, l'oxygène 8, le fer 26, l'or 79. Les neutrons, eux, peuvent varier sans changer l'élément, et les électrons sont aussi nombreux que les protons.",
        p: "« Je suis un atome de carbone, numéro 6, six protons. Enlève-m'en un, je deviens du bore ; ajoute-m'en un, de l'azote. Un seul proton sépare le crayon de l'air qu'on respire. On ne me laisse pas changer de numéro comme ça : il faut une étoile pour ça. »" },
      { t: "La réussite du chimiste", c: "Comprendre comment le tableau a été rangé", v: "histoire",
        f: P.fond() + [["Li", 34, 30, "o"], ["Be", 100, 30], ["B", 166, 30], ["C", 232, 30], ["Na", 34, 80, "o"], ["Mg", 100, 80], ["Al", 166, 80], ["Si", 232, 80], ["K", 34, 130, "o"], ["Ca", 100, 130], ["Ga", 166, 130], ["Ge", 232, 130]].map(([s, x, y, k]) => caseDe(x, y, s, k)).join("") + T(160, 190, "par masse, et une colonne par famille", "s"),
        r: "En 1869, Mendeleïev range les 63 éléments connus par masse croissante, et va à la ligne chaque fois que les propriétés recommencent : le lithium, le sodium, le potassium, qui réagissent pareil, se retrouvent l'un sous l'autre. Les lignes sont les périodes, les colonnes les familles. Aujourd'hui on range par numéro atomique, et le tableau a 118 cases.",
        p: "Mendeleïev avait écrit chaque élément sur une carte, avec sa masse et ses manières, et il les disposait sur sa table comme une réussite, des heures durant. Le tableau est sorti d'un jeu de cartes. La légende dit qu'il l'a vu en rêve ; les cartes, elles, sont sûres." },
      { t: "Les cases vides", c: "Prévoir un élément inconnu", v: "annonce",
        f: P.fond() + [["B", "C", "N", "O", "F"], ["Al", "Si", "P", "S", "Cl"], ["?", "?", "As", "Se", "Br"]].map((rang, j) =>
          F.cases(40, 12 + j * 50, 5, 48, 44, (i) => (rang[i] === "?" ? "o" : "w")) + rang.map((s, i) => T(64 + i * 48, 41 + j * 50, s)).join("")).join("") + T(160, 190, "1869 : deux cases laissées vides", "s"),
        r: "Quand un élément manque pour que la colonne tienne, Mendeleïev laisse la case vide et décrit l'absent : sa masse, sa densité, ce avec quoi il réagit. Le gallium est trouvé en 1875, le germanium en 1886, tels qu'annoncés. C'est ce qui a convaincu tout le monde : un bon rangement prédit ce qu'on n'a pas encore vu.",
        p: "Petite annonce, 1871. Case vide sous l'aluminium cherche élément, masse autour de 68, métal fondant facilement, oxyde en Ga₂O₃. Réponse en 1875 : le gallium, masse 69,7, qui fond dans la main. Le chercheur français qui l'a trouvé a d'abord cru que Mendeleïev s'était trompé sur la densité. C'était lui." },
      { t: "Les cousins", c: "Reconnaître une famille d'éléments", v: "question",
        f: P.fond() + P.verre(30, 50, 70, 110, 80) + P.verre(125, 50, 70, 110, 80) + P.verre(220, 50, 70, 110, 80) + bulles([[65, 130], [70, 110]]) + bulles([[150, 130], [160, 110], [170, 90], [145, 96], [165, 140]]) +
          bulles([[245, 130], [255, 110], [265, 90], [240, 96], [260, 140], [275, 120], [250, 76], [270, 66], [242, 60], [262, 150]]) + T(65, 184, "Li", "s") + T(160, 184, "Na", "s") + T(255, 184, "K", "s") + T(160, 36, "même colonne, même caractère", "s"),
        r: "Les éléments d'une même colonne du tableau sont une famille : ils réagissent de la même façon, de plus en plus fort en descendant. Première colonne, les alcalins : lithium, sodium, potassium, mous et avides d'eau. Dernière colonne, les gaz nobles : hélium, néon, argon, qui ne réagissent avec presque rien.",
        p: "Un grain de lithium dans l'eau pétille, le sodium file en crachant, le potassium s'enflamme, et deux cases plus bas, le césium fait exploser le bocal : plus on descend, plus ça déborde. Alors, que ferait le francium, tout en bas de la colonne, si on en avait assez pour le voir ?" },
      { t: "La flamme qui signe", c: "Reconnaître un élément à la couleur de sa flamme", v: "defi",
        f: P.fond() + flamme(70, 150, 90, "#f2b705") + flamme(160, 150, 90, "#9b5de5") + flamme(250, 150, 90, "#2fbf71") + T(70, 180, "sodium", "s") + T(160, 180, "potassium", "s") + T(250, 180, "cuivre", "s") + T(160, 36, "chaque élément a sa couleur", "s"),
        r: "Chauffé dans une flamme, chaque élément émet des couleurs qui lui sont propres : le sodium du sel de table fait une flamme jaune, le potassium violette, le cuivre verte, le strontium rouge. C'est la signature de ses électrons. Les feux d'artifice sont faits ainsi, et on lit de la même façon de quoi sont faites les étoiles.",
        p: "Avec un adulte, trempe le bout d'un fil de fer dans l'eau, puis dans le sel, et mets-le dans la flamme bleue de la gazinière : elle devient jaune. Essaie avec du sel de régime, qui contient du potassium : un éclair violet. Le sel de la soupe est passé par là : la flamme ne se trompe jamais." },
    ],
    douzaine: [
      { t: "Compter en pesant", c: "Compter des objets trop petits en les pesant", v: "defi",
        f: P.fond() + P.pave(40, 70, 90, 90, "o", 8) + T(85, 122, "1 kg", "G") + F.fl(140, 115, 186, 115, true) + T(246, 78, "100 grains", "s") + T(246, 98, "pèsent 2,5 g", "s") + T(246, 136, "donc 1 kg", "s") + T(246, 156, "= 40 000 grains", "s"),
        r: "Pour compter mille vis, on en pèse dix, on pèse le tas, on divise. Compter en pesant marche dès que tous les objets ont la même masse. Le chimiste n'a rien d'autre pour compter ses atomes, trop petits et trop nombreux : il connaît la masse d'un paquet d'atomes, il pèse, il divise. Le paquet s'appelle la mole.",
        p: "Compte 100 grains de riz et pèse-les : autour de 2,5 g. Pèse le paquet d'un kilo et calcule combien de grains il contient : quarante mille, sans en compter un de plus. Puis demande-toi combien de grains de sucre il y a dans la boîte, et pourquoi personne ne les a jamais comptés." },
    ],
    rouille: [
      { t: "Le clou qui rougit", c: "Reconnaître un échange d'électrons", v: "pince",
        f: P.fond() + `<rect class="b" x="80" y="62" width="160" height="88"/><path class="e" d="M80 24V150H240V24"/><rect class="g" x="144" y="6" width="32" height="9"/><rect class="g" x="154" y="14" width="12" height="118"/><rect class="g"${coul(CUIVRE)} x="151" y="66" width="18" height="66" rx="4"/>` +
          `<path class="t" d="M172 100H250M150 38H70"/>` + T(280, 106, "cuivre", "s") + T(46, 44, "fer", "s") + T(160, 186, "Fe + Cu²⁺ → Fe²⁺ + Cu"),
        r: "Un clou en fer plongé dans une solution bleue de sulfate de cuivre se couvre de cuivre rouge, et la solution pâlit. Le fer cède deux électrons et passe dans l'eau sous forme d'ion ; l'ion cuivre les prend et redevient du métal. Une réaction où des électrons changent de propriétaire s'appelle une oxydoréduction : la rouille, le feu et la pile en sont.",
        p: "Le fer a donné deux électrons au cuivre. Enfin, donné… Le cuivre les a pris. C'était un pickpocket, et le fer l'a laissé faire : dans ce couple, c'est toujours lui qui paie." },
      { t: "Le classement des métaux", c: "Prévoir quel métal chasse l'autre", v: "annonce",
        f: P.fond() + boite(96, 30, 100, 32, "o", "zinc") + boite(96, 70, 100, 32, "g", "fer") + boite(96, 110, 100, 32, "g", "cuivre") + boite(96, 150, 100, 32, "w", "argent") + F.fl(60, 36, 60, 176, true) +
          T(32, 44, "cède", "s") + T(32, 64, "vite", "s") + T(32, 170, "garde", "s") + T(258, 50, "le zinc", "s") + T(258, 70, "chasse le fer", "s") + T(258, 130, "le cuivre", "s") + T(258, 150, "chasse l'argent", "s"),
        r: "On trempe des lames dans des solutions de sels de métaux et on note qui se couvre de quoi. Il en sort un classement : le zinc cède ses électrons plus volontiers que le fer, le fer plus que le cuivre, le cuivre plus que l'argent, l'argent plus que l'or. Un métal chasse de sa solution tout métal classé après lui. L'or, dernier, n'est chassé par personne : c'est pour ça qu'on le trouve pur.",
        p: "Petite annonce. Zinc, métal généreux, cède ses électrons à tout venant, cherche solution de cuivre pour échange immédiat. Or, en bas du classement, ne cède rien, ne rouille pas, ne répond pas aux annonces : c'est ce qui le rend si cher." },
      { t: "Deux métaux dans un citron", c: "Fabriquer une pile", v: "chiffre",
        f: P.fond() + `<ellipse class="o"${coul(JAUNE)} cx="160" cy="138" rx="96" ry="46"/><rect class="g" x="114" y="62" width="14" height="88"/><rect class="g"${coul(CUIVRE)} x="192" y="62" width="14" height="88"/><path class="e" d="M121 62V28H130M190 28H199V62"/><rect class="w" x="130" y="10" width="60" height="36" rx="5"/>` +
          T(160, 34, "0,9 V", "s") + T(74, 72, "zinc", "s") + T(250, 72, "cuivre", "s"),
        r: "Une lame de zinc et une lame de cuivre plantées dans un citron : les électrons quittent le zinc, passent par le fil et rejoignent le cuivre. Entre les deux, presque un volt. Une pile, c'est deux métaux de rangs différents et un liquide qui conduit : la réaction est obligée de passer par le fil, et c'est le courant. Quand le zinc est mangé, la pile est morte.",
        p: "Un citron donne 0,9 V et un millième d'ampère. Un téléphone veut 3,7 V et mille fois plus de courant : il faudrait des milliers de citrons, à changer toutes les heures. La pile du commerce fait pareil avec du zinc et de l'oxyde de manganèse, sans les pépins." },
      { t: "Le vélo oublié", c: "Expliquer la corrosion et savoir la ralentir", v: "histoire", ref: "Titanic",
        f: P.fond() + F.ronds([[80, 132], [210, 132]], 30, "w") + `<path class="e" d="M80 132L120 70H170L210 132M120 70L140 132M170 70L160 132M80 132L140 132"/>` + [[96, 118], [112, 140], [220, 110], [204, 150], [130, 90], [166, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#b7410e"/>`).join("") +
          T(160, 36, "fer + eau + air = rouille", "s") + T(160, 188, "l'oxygène prend les électrons", "s"),
        r: "La rouille est une oxydoréduction lente : l'oxygène de l'air prend les électrons du fer, l'eau fait passer le courant, et le métal devient une poudre rouge qui s'effrite. Le sel accélère tout, d'où les voitures au bord de la mer. On ralentit en couvrant le fer : peinture, zinc, ou un métal qui se sacrifie à sa place.",
        p: "Le Titanic rouille au fond de l'Atlantique depuis 1912, et des bactéries mangent sa coque : on lui donne quelques dizaines d'années. La tour Eiffel, elle, ne rouille pas : on la repeint tous les sept ans, soixante tonnes de peinture. Tout le fer du monde finit en poudre, sauf celui qu'on surveille." },
      { t: "Le feu", c: "Savoir ce qu'il faut pour qu'une chose brûle", v: "question",
        f: P.fond() + `<path class="w" d="M160 30L290 170H30Z"/>` + flamme(160, 150, 70, "#f2b705") + T(160, 22, "chaleur", "s") + T(60, 190, "combustible", "s") + T(262, 190, "oxygène", "s"),
        r: "Brûler, c'est réagir avec le dioxygène de l'air en dégageant de la chaleur : le combustible cède ses électrons à l'oxygène. Le bois, le gaz, l'essence, une bougie donnent du dioxyde de carbone et de l'eau. Il faut trois choses, le triangle du feu : un combustible, de l'oxygène, et assez de chaleur pour démarrer. Enlève l'une des trois, le feu s'éteint.",
        p: "On souffle sur une bougie pour l'éteindre, et on souffle sur un feu de camp pour l'attiser. C'est le même souffle, le même oxygène. Qu'est-ce qui change, et pourquoi le pompier arrose-t-il la maison plutôt que de souffler dessus ?" },
    ],
    carbone: [
      { t: "Quatre bras", c: "Savoir que le carbone fait quatre liaisons", v: "voix", ref: "LEGO",
        f: P.fond() + `<path class="e" d="M160 100L160 44M160 100L212 130M160 100L108 130M160 100L160 156"/>` + P.boule(160, 100, 24, "n", ` style="fill:#2b2b2b"`) + T(160, 108, "C", "W") + F.ronds([[160, 44], [212, 130], [108, 130], [160, 156]], 13, "w") +
          [[160, 50], [212, 136], [108, 136], [160, 162]].map(([x, y]) => T(x, y, "H", "s")).join("") + T(260, 60, "méthane", "s") + T(260, 80, "CH₄", "s") + T(60, 60, "quatre", "s") + T(60, 80, "liaisons", "s"),
        r: "Un atome de carbone a quatre électrons à partager : il fait toujours quatre liaisons, avec de l'hydrogène, de l'oxygène, de l'azote, ou un autre carbone. Un carbone et quatre hydrogènes : le méthane, le gaz de ville. Les carbones se tiennent la main en chaînes, en anneaux, en arbres : c'est la chimie du vivant, du pétrole et des plastiques.",
        p: "« Je suis un atome de carbone, et j'ai quatre bras. L'hydrogène n'en a qu'un : il tient, il ne construit rien. Moi je suis la brique LEGO à quatre tenons : avec mes semblables on fait une chaîne, un anneau, un ballon, et tous les vivants depuis trois milliards d'années. Sans notice. »" },
    ],
  });
}

rangerAuCollege(COLLEGE_13);
