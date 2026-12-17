// Les cartes du lycée, lot 4 : « La Matière » et « Les Réactions » (14 décembre 2026). Douze cartes, une par étape « L »
// que le parcours de seconde en physique-chimie traverse sur ces îles : Le grand tableau 7 à 10 (les couches d'électrons,
// l'octet et les ions, le sel, les isotopes), Le cœur de l'atome 9 et 10 (la fission, la fusion), La douzaine du chimiste
// 2 à 6 et 9 (la mole, la masse molaire, la concentration, l'équation, le réactif limitant, la gamme de teintes).
// Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : Le grand tableau passe à dix cartes ; ses six cartes
// du collège ont pris pince, voix, histoire, annonce, question et defi, ses cartes du lycée prennent absurde, pique et
// chiffre, les trois qui restaient, puis question une seconde fois, ce que la règle niveau par niveau permet. Le cœur de
// l'atome (cinq cartes) et La douzaine (sept cartes) n'ont jamais deux fois la même forme. Les cartes du cran 1 « Coller les
// petits », « Le paquet géant » et « Le pain qui manque » cèdent leur place (rangerAuLycee, lycee-1.js).
// Refs : Les Simpson (Homer, inspecteur de la sécurité du secteur 7G), Rubik's Cube (43 252 003 274 489 856 000 positions,
// 8! × 3⁷ × 12! × 2¹¹ ÷ 2). Une sur trois au plus sur chaque archipel, et aucun univers deux fois.
// LES PASTILLES SONT RECOUPÉES, aucune ne garde « à vérifier » (14 décembre 2026) :
//   Barkla 1911, les lettres K et L (Phil. Mag. 22, p. 406 ; W. B. Jensen, J. Chem. Educ. 80, 996, 2003) ; Kossel 1916
//   (Annalen der Physik 49, 229, trad. chemteam.info) ; Bragg 1913 et Armstrong, « Poor common salt! », Nature 120, 478, 1927
//   (A. Authier, blog d'Oxford University Press, 2013 ; Science Museum) ; Soddy, Nature 92, 399, 1913, le mot de Margaret
//   Todd (The Hexagon, Alpha Chi Sigma ; Chemistry World) ; Meitner et Frisch, Noël 1938 (APS News, « This Month in Physics
//   History ») ; Eddington, Cardiff, 1920, « about 1 part in 120 » (Nature 106, 14, transcription du JILA) ; Perrin, Le Radium
//   6, 353, 1909, « Ce nombre N peut s'appeler constante d'Avogadro » (texte numérisé) et le SI du 20 mai 2019 (BIPM) ;
//   Karlsruhe, 3 au 5 septembre 1860, le Sunto de Cannizzaro (Linda Hall Library ; Science History Institute) ; van 't Hoff,
//   premier Nobel de chimie, 1901 (nobelprize.org) ; Lavoisier, Traité élémentaire de chimie, 1789, tome 1, chapitre XIII
//   (Projet Gutenberg n° 52487) ; Sprengel 1828 et Liebig 1840, la loi du minimum (van der Ploeg, Böhm et Kirkham, Soil Sci.
//   Soc. Am. J. 63, 1055, 1999) ; Forel 1890 et Ule 1892 (Wernand et van der Woerd, J. Eur. Opt. Soc. 5, 10014s, 2010).
// Trois ponts, mot pour mot la phrase d'une route du parcours de seconde : tableau10 (ep7b), douzaine2 (geants7), douzaine6
// (balance1). Les neuf autres étapes n'ont pas de route : leur carte n'a que la pastille.
const LYCEE_4 = {};
{
  // Une couche d'électrons : un cercle beige autour du noyau.
  const couche = (cx, cy, r) => `<circle class="q" cx="${cx}" cy="${cy}" r="${r}"/>`;
  // Des électrons sur une couche de rayon r, aux angles donnés (0° en haut, dans le sens des aiguilles d'une montre).
  const electrons = (cx, cy, r, angles, cls = "w") => F.ronds(angles.map((a) => P.pt(cx, cy, r, a)), 6, cls);
  // Les angles de n électrons répartis sur une couche, à partir de l'angle « depart ».
  const enRond = (n, depart = 0) => Array.from({ length: n }, (_, i) => depart + i * 360 / n);
  // Un noyau en grappe : les nucléons en quinconce, « par » sur chaque rang ; les protons (couleur de l'île) en damier
  // avec les neutrons (gris), tant qu'il en reste.
  const grappe = (cx, cy, protons, neutrons, par = 4, d = 18) => {
    const n = protons + neutrons, rangs = Math.ceil(n / par), h = d * 0.87;
    let reste = protons, s = "";
    for (let i = 0; i < n; i++) {
      const rang = Math.floor(i / par), col = i % par, dans = Math.min(par, n - rang * par);
      const x = r1(cx + (col - (dans - 1) / 2) * d + (rang % 2 ? d / 4 : -d / 4)), y = r1(cy + (rang - (rangs - 1) / 2) * h);
      const proton = reste > 0 && (col + rang) % 2 === 0;
      if (proton) reste--;
      s += `<circle class="${proton ? "f" : "g"}" cx="${x}" cy="${y}" r="10"/>`;
    }
    return s;
  };
  // Des molécules en boules : H₂, O₂ (on peut changer sa couleur) et H₂O.
  const h2 = (x, y) => F.ronds([[x - 7, y], [x + 7, y]], 8, "w");
  const o2 = (x, y, cls = "f") => F.ronds([[x - 9, y], [x + 9, y]], 10, cls);
  const eau = (x, y) => F.ronds([[x - 12, y + 9], [x + 12, y + 9]], 7, "w") + F.ronds([[x, y]], 11, "f");
  // LE CRAN 3 (tranche M4d, 17 décembre 2026, PROCHAINE-TRANCHE.md de 11 h 15, § 2.2) : les douze cartes passent au moule
  // de la brique, leurs dessins au cran 3. Ni fond, ni reflet (P.boule devient rond), ni voile de lumière (P.pave, P.verre
  // deviennent pave, verre) ; deux couleurs, l'encre et celle de l'île : le Rubik's Cube perd ses six couleurs (trois
  // classes en damier), la gamme de teintes devient la couleur de l'île plus ou moins dense (fill-opacity), l'onde de
  // lumière du Soleil est à la couleur de l'île ; un mot au plus par étiquette. Le sujet de chaque dessin ne change pas.
  const rond = (cx, cy, r, cls = "f") => `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const pave = (x, y, w, h, cls = "f", rx = 4) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  // Un verre : sa paroi à l'encre, le liquide en pâle jusqu'à « niveau ».
  const verre = (x, y, w, h, niveau) => `<rect class="o" x="${x}" y="${y + h - niveau}" width="${w}" height="${niveau}"/>` + `<path class="e" d="M${x} ${y}V${y + h}H${x + w}V${y}"/>`;
  // Une face mélangée d'un cube à trois couleurs du dessin (l'île, le blanc, le pâle).
  const FACE = ["f", "w", "o", "o", "f", "w", "w", "o", "f"];
  // Un tube de la gamme : la couleur de l'île, d'autant plus dense que la solution est concentrée (t de 0 à 1).
  const tube = (x, t, nom) => (t === 0 ? `<rect class="w" x="${x}" y="40" width="30" height="104" rx="13"/>`
    : `<rect class="f" style="fill-opacity:${t}" x="${x}" y="40" width="30" height="104" rx="13"/>`) + T(x + 15, 168, nom, "s");

  Object.assign(LYCEE_4, {
    tableau: [
      { t: "Les pelures de l'oignon", c: "Écrire la configuration électronique, repérer les électrons de valence", v: "absurde",
        moule: "brique",
        resume: "Les électrons se rangent par couches autour du noyau : 2 au plus sur la première, 8 sur la deuxième. Ceux de la dernière couche, les électrons de valence, font la chimie.",
        adresse: "Une diode qui éclaire ta chambre émet sa lumière quand un électron de valence saute d'une couche à l'autre dans son cristal.",
        f: couche(92, 100, 26) + couche(92, 100, 48) + couche(92, 100, 72) + rond(92, 100, 15, "f") + T(92, 106, "Na", "s W") +
          electrons(92, 100, 26, [90, 270]) + electrons(92, 100, 48, enRond(8, 22.5)) + electrons(92, 100, 72, [45], "o") +
          T(92, 132, "K", "s") + T(92, 154, "L", "s") + T(92, 178, "M", "s") +
          T(248, 50, "sodium", "s") + T(248, 88, "2, 8, 1", "G") + T(248, 130, "1s² 2s² 2p⁶ 3s¹", "s") + F.ronds([[214, 165]], 6, "o") + P.tg(226, 171, "valence", "s"),
        r: "Les électrons se rangent en couches autour du noyau : 2 au plus sur la première (1s), 8 sur la deuxième (2s, 2p), puis la troisième se remplit, 8 jusqu'à l'argon. Le sodium, Z = 11 : 1s² 2s² 2p⁶ 3s¹, soit 2, 8, 1. Ceux de la dernière couche, les électrons de valence, font la chimie ; dans une colonne, tous en ont autant.",
        p: "Le sodium range ses onze électrons comme un oignon ses pelures : 2 près du cœur, 8 autour, et 1 tout seul dehors, qui prend l'air. Lui seul fera la chimie du sodium. Les dix autres ne sortent jamais.",
        pastille: "1911 : Barkla nomme K et L deux familles de rayons X, en gardant libres les lettres d'avant et d'après. Les couches d'électrons ont pris ses lettres : K près du noyau, puis L, M." },

      { t: "Huit, le nombre du bonheur", c: "Prévoir l'ion d'un atome avec la règle de l'octet", v: "pique",
        moule: "brique",
        resume: "Un gaz noble a huit électrons sur sa dernière couche et ne réagit presque pas. Pour l'imiter, un atome en gagne ou en perd : il devient un ion, chargé + ou −.",
        adresse: "Le sel de déneigement, le chlorure de calcium, est fait d'ions ; sur la route, ils abaissent la température où l'eau gèle.",
        f: [78, 242].map((x) => couche(x, 96, 22) + couche(x, 96, 40) + couche(x, 96, 58) + rond(x, 96, 12, "f") + electrons(x, 96, 22, [0, 180]) + electrons(x, 96, 40, enRond(8, 22.5))).join("") +
          electrons(78, 96, 58, [90], "o") + electrons(242, 96, 58, [0, 45, 90, 135, 180, 225, 315]) + `<circle class="d" cx="184" cy="96" r="6"/>` + F.fl(144, 96, 176, 96) +
          T(78, 24, "Na : 2, 8, 1", "s") + T(242, 24, "Cl : 2, 8, 7", "s") + T(78, 190, "Na⁺ : 2, 8", "s") + T(242, 190, "Cl⁻ : 2, 8, 8", "s"),
        r: "Les gaz nobles, néon, argon, ont 8 électrons sur leur dernière couche et ne réagissent presque pas. Les autres atomes s'en rapprochent en perdant ou gagnant des électrons : le sodium (2, 8, 1) perd le sien, Na⁺ ; le chlore (2, 8, 7) en gagne un, Cl⁻. De même Mg²⁺ et O²⁻. Le lithium vise l'hélium, 2 électrons : la règle du duet.",
        p: "On dit que le sodium « rêve » de ressembler au néon. Un atome ne rêve de rien : perdre un électron lui coûte moins que d'en gagner sept, voilà tout. Le bonheur à huit, c'est de la comptabilité.",
        pastille: "1916 : Kossel explique les sels. Le métal alcalin cède son électron le plus extérieur, l'halogène le prend pour fermer sa couche : chacun prend la forme stable du gaz noble voisin." },

      { t: "Le sel de table", c: "Expliquer la liaison ionique, écrire la formule d'un solide ionique", v: "chiffre",
        moule: "brique",
        resume: "Le sel n'a pas de molécules : des ions Na⁺ et Cl⁻ s'empilent en cubes, chacun entouré de six voisins de signe opposé. C'est ce qui le rend dur et cassant.",
        adresse: "Un adoucisseur d'eau échange les ions calcium de l'eau dure contre des ions sodium retenus sur une résine : moins de tartre dans les tuyaux.",
        f: [0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3].map((j) => ((i + j) % 2 ? rond(30 + 38 * i, 40 + 38 * j, 10, "f") : rond(30 + 38 * i, 40 + 38 * j, 17, "g"))).join("")).join("") +
          rond(226, 52, 10, "f") + P.tg(244, 58, "Na⁺", "s") + rond(226, 96, 17, "g") + P.tg(250, 102, "Cl⁻", "s") + T(262, 146, "NaCl", "G") + T(262, 184, "fond à 801 °C", "s"),
        r: "Le sel n'a pas de molécules : des ions Na⁺ et Cl⁻ s'empilent en cubes, chacun entouré de six ions de signe opposé qui l'attirent. C'est la liaison ionique, solide : le sel ne fond qu'à 801 °C. Le cristal est neutre, autant de charges + que de charges − : NaCl. Avec Mg²⁺, il faut deux Cl⁻ pour un : MgCl₂.",
        p: "Un grain de sel de 1 mm de côté aligne trois millions et demi d'ions par arête, 45 milliards de milliards en tout, rangés en damier dans les trois directions. On le jette sur les frites sans y penser.",
        pastille: "1913 : aux rayons X, Lawrence Bragg voit six chlores autour de chaque sodium, pas de molécule. En 1927, le chimiste Armstrong trouve cela « plus que répugnant pour le bon sens »." },

      { t: "Les faux jumeaux", c: "Reconnaître des isotopes, lire l'écriture ¹⁴₆C", v: "question",
        moule: "brique",
        resume: "Deux isotopes sont des atomes du même élément, même nombre de protons Z, mais pas le même nombre de neutrons : même case du tableau, masse différente.",
        adresse: "La datation au carbone 14 compte dans un os les atomes de cet isotope, qui disparaît lentement : leur proportion donne l'âge.",
        formule: "^{14}_{6}\\text{C}",
        f: `<rect class="w" x="136" y="10" width="48" height="54" rx="4"/>` + P.tg(141, 28, "6", "s") + T(160, 56, "C", "G") +
          `<path class="d" d="M146 66L104 92M174 66L216 92"/>` + grappe(84, 120, 6, 6) + grappe(236, 120, 6, 8) +
          T(84, 174, "carbone 12", "s") + T(84, 194, "6 p, 6 n", "s") + T(236, 174, "carbone 14", "s") + T(236, 194, "6 p, 8 n", "s"),
        r: "Des isotopes sont des atomes d'un même élément, même nombre de protons Z, mais pas le même nombre de neutrons : leur nombre de masse A diffère. Le carbone 12 (6 protons, 6 neutrons) et le carbone 14 (6 protons, 8 neutrons) ont la même case du tableau et la même chimie, pas la même masse. On écrit ¹⁴₆C : A en haut, Z en bas.",
        p: "Un glaçon d'eau lourde, où chaque hydrogène porte un neutron de plus, coule au fond d'un verre d'eau ordinaire. Même formule, même chimie, même forme de glaçon. Qu'est-ce qui l'entraîne au fond ?",
        pastille: "1913 : Soddy appelle « isotopes » les atomes qui partagent une même case du tableau, du grec isos, même, et topos, lieu. Le mot lui a été soufflé par une médecin, Margaret Todd.",
        pont: "L'hydrogène lourd a un neutron de plus : même case du tableau, autre masse. La liaison-ressort vibre plus lentement avec le faux jumeau." },
    ],

    coeur: [
      { t: "Casser les gros", c: "Écrire l'équation d'une fission, dire d'où vient son énergie", v: "annonce", ref: "Les Simpson",
        moule: "brique",
        resume: "Un neutron casse un noyau d'uranium 235 en deux morceaux et libère deux ou trois neutrons, qui cassent d'autres noyaux : une réaction en chaîne, et de l'énergie.",
        adresse: "Une centrale nucléaire règle cette réaction en chaîne avec des barres qui avalent les neutrons ; sa chaleur fait la vapeur qui tourne les turbines.",
        f: F.ronds([[20, 104]], 8, "g") + F.fl(30, 104, 56, 104, true) + rond(98, 104, 36, "f") + T(98, 111, "²³⁵U", "W") + T(98, 52, "uranium 235", "s") +
          F.fl(140, 104, 174, 104) + rond(214, 62, 26, "f") + T(214, 69, "Xe", "s W") + rond(212, 150, 23, "f") + T(212, 157, "Sr", "s W") +
          F.fl(244, 96, 272, 82, true) + F.fl(244, 114, 272, 128, true) + F.ronds([[284, 76], [284, 134]], 8, "g") + T(276, 30, "200 MeV", "s") +
          T(160, 192, "²³⁵U + n → ¹⁴⁰Xe + ⁹⁴Sr + 2 n", "s"),
        r: "Un neutron frappe un noyau d'uranium 235, qui se casse en deux noyaux moyens et libère 2 ou 3 neutrons : ²³⁵U + n donne ¹⁴⁰Xe + ⁹⁴Sr + 2 n. De chaque côté, 236 nucléons et 92 protons. Les morceaux pèsent un peu moins que le noyau ; la masse perdue devient énergie. En centrale, une fission en déclenche en moyenne une autre.",
        p: "Centrale de Springfield cherche inspecteur de la sécurité, secteur 7G. Mission : qu'une fission n'en allume qu'une autre, jamais trois. Poste occupé par Homer Simpson. Candidatures toujours ouvertes.",
        pastille: "Noël 1938 : Lise Meitner et son neveu Otto Frisch, lui à skis, elle à pied, comprennent dans la neige que le noyau d'uranium s'est cassé en deux : 200 MeV, par E = mc²." },

      { t: "Coller les petits", c: "Écrire une fusion, relier la masse perdue à l'énergie du Soleil", v: "chiffre",
        moule: "brique",
        resume: "Dans la fusion, deux petits noyaux se collent en un plus gros. La masse perdue devient de l'énergie, E = mc². C'est ce qui fait briller le Soleil.",
        adresse: "Le réacteur ITER, en construction à Cadarache, chauffe un gaz à 150 millions de degrés pour coller des noyaux d'hydrogène, comme le Soleil.",
        formule: "E = mc^2",
        f: F.ronds([[34, 72], [58, 72], [34, 96], [58, 96]], 12, "f") + [[34, 72], [58, 72], [34, 96], [58, 96]].map(([x, y]) => T(x, y + 6, "+", "s W")).join("") +
          F.fl(82, 84, 122, 84, true) + F.ronds([[146, 72], [170, 96]], 12, "f") + F.ronds([[170, 72], [146, 96]], 12, "g") + T(146, 78, "+", "s W") + T(170, 102, "+", "s W") +
          T(204, 92, "+") + F.onde(220, 84, 304, 84, 8, 10, "").replace(/ fill="none" stroke="" stroke-width="5" stroke-linecap="round"/, ' class="a"') +
          T(56, 136, "4 hydrogènes", "s") + T(158, 136, "1 hélium", "s") + T(262, 136, "lumière", "s") + T(160, 172, "masse − 0,7 %", "s") + T(160, 196, "15 × 10⁶ °C", "s"),
        r: "Dans la fusion, deux petits noyaux se collent en un plus gros. Chargés +, ils se repoussent : il faut 15 millions de degrés et une pression énorme, comme au cœur du Soleil. Là, l'hydrogène devient de l'hélium : 4 ¹₁H donnent ⁴₂He + 2 ⁰₁e. L'hélium pèse 0,7 % de moins que les quatre hydrogènes : cette masse part en lumière.",
        p: "Chaque seconde, le Soleil change 600 millions de tonnes d'hydrogène en hélium, et plus de 4 millions de tonnes manquent à l'arrivée, parties en lumière. Il fait ça depuis 4,6 milliards d'années.",
        pastille: "1920, à Cardiff : Eddington remarque qu'un hélium pèse moins que quatre hydrogènes, d'environ 1 part sur 120. Il y voit, par E = mc², la source de l'énergie des étoiles." },
    ],

    douzaine: [
      { t: "Le paquet géant", c: "Passer d'un nombre d'entités à une quantité de matière", v: "chiffre", ref: "Rubik's Cube",
        moule: "brique",
        resume: "Une mole est un paquet de 6,02 × 10²³ entités, le nombre d'Avogadro. La quantité de matière n compte les paquets : n = N ÷ 6,02 × 10²³, en moles.",
        adresse: "On ne compte pas les atomes un par un, on les pèse : 18 g d'eau, c'est une mole, soit 602 000 milliards de milliards de molécules.",
        formule: "n = \\dfrac{N}{N_A}",
        f: F.cube(24, 84, 72, 22, "n") + F.car(26, 86, 3, 3, 24, (i, j) => FACE[3 * j + i], 4) +
          T(222, 62, "4,3 × 10¹⁹", "G") + T(222, 86, "positions", "s") + T(222, 136, "6,02 × 10²³", "G") + T(222, 160, "1 mol", "s") + T(222, 190, "× 14 000", "s"),
        r: "Une mole est un paquet de 6,02 × 10²³ entités, le nombre d'Avogadro. La quantité de matière n compte les paquets : N entités font n = N ÷ (6,02 × 10²³) moles. 1,2 × 10²⁴ molécules d'eau, c'est 2 mol. Une mole d'eau pèse 18 g, une molécule 18 g ÷ (6,02 × 10²³) ≈ 3,0 × 10⁻²³ g. Le paquet est géant car les atomes sont minuscules.",
        p: "Un Rubik's Cube a 43 252 003 274 489 856 000 positions. À une par seconde, il faudrait cent fois l'âge de l'univers pour les voir toutes. Le nombre d'Avogadro est encore 14 000 fois plus grand.",
        pastille: "1909 : Jean Perrin écrit que le nombre de molécules d'une mole « peut s'appeler constante d'Avogadro ». Depuis le 20 mai 2019, il vaut exactement 6,022 140 76 × 10²³ par mole.",
        pont: "Une mole, 6,02 × 10²³ : le nombre en valise sert d'abord à écrire celui-là. Dix-huit grammes d'eau, une gorgée, en contiennent une." },

      { t: "Le poids du paquet", c: "Calculer une masse molaire, passer de la masse aux moles", v: "voix",
        moule: "brique",
        resume: "La masse molaire M est la masse d'une mole, en g/mol ; celle d'une molécule est la somme de celles de ses atomes, lues sur le tableau. On passe de la masse aux moles : m = n × M.",
        adresse: "Pour fabriquer un médicament, on pèse chaque ingrédient d'après sa masse molaire, pour que les molécules réagissent dans les bonnes proportions.",
        formule: "m = n \\times M",
        f: `<path class="e" d="M84 64H136"/>` + rond(72, 64, 20, "f") + rond(110, 64, 17, "n") + rond(148, 64, 20, "f") + T(72, 70, "O", "s W") + T(110, 70, "C", "s W") + T(148, 70, "O", "s W") +
          T(72, 112, "16") + T(91, 112, "+") + T(110, 112, "12") + T(129, 112, "+") + T(148, 112, "16") + T(110, 150, "44 g/mol", "G") +
          pave(226, 80, 56, 36, "b", 6) + T(254, 104, "1 mol", "s") + `<path class="e" d="M198 118H310M254 118V128"/>` + pave(206, 128, 96, 44, "w", 8) +
          `<rect class="n" x="226" y="140" width="56" height="22" rx="3"/>` + T(254, 157, "44 g", "s W") + T(160, 194, "n = m ÷ M", "s"),
        r: "La masse molaire M est la masse d'une mole, en g/mol. Celle d'une molécule est la somme de celles de ses atomes : C 12 g/mol, O 16 g/mol, donc M(CO₂) = 12 + 2 × 16 = 44 g/mol, et M(H₂O) = 2 × 1 + 16 = 18 g/mol. Pour compter en pesant : n = m ÷ M. 88 g de dioxyde de carbone, c'est 88 ÷ 44 = 2 mol.",
        p: "« Je suis une molécule de dioxyde de carbone : 7,3 × 10⁻²³ g. Aucune balance ne me sent passer. Mais réunis 6,02 × 10²³ d'entre nous, et nous pesons 44 g : la balance de cuisine nous voit très bien. »",
        pastille: "1860, à Karlsruhe, premier congrès international de chimistes : on y distribue un texte de Cannizzaro qui met de l'ordre dans les masses atomiques. Mendeleïev, 26 ans, y assiste." },

      { t: "Paquets par litre", c: "Calculer une concentration en quantité de matière", v: "question",
        moule: "brique",
        resume: "La concentration en quantité de matière compte les moles de soluté dans un litre de solution : C = n ÷ V, en mol/L. Diluer, c'est ajouter de l'eau sans changer n.",
        adresse: "Une poche de perfusion affiche la concentration de chaque produit en mol/L ou g/L, pour que la dose reçue par le patient soit exacte.",
        formule: "C = \\dfrac{n}{V}",
        f: verre(36, 44, 92, 120, 100) + F.ronds([[54, 84], [92, 76], [112, 100], [70, 110], [100, 128], [56, 144], [86, 150], [114, 144]], 6, "o") +
          F.fl(142, 104, 178, 104, true) + verre(192, 44, 92, 120, 50) + F.ronds([[210, 132], [246, 126], [226, 150], [266, 150]], 6, "o") +
          T(82, 30, "1 L, 1 mol", "s") + T(238, 30, "0,5 L, 0,5 mol", "s") + T(160, 192, "C = 1 mol/L", "s"),
        r: "La concentration en quantité de matière dit combien de moles de soluté contient un litre de solution : C = n ÷ V, en mol/L. 58,5 g de sel, soit 1 mol, dans 1 L de solution : C = 1 mol/L, et la concentration en masse vaut C × M = 58,5 g/L. En verser la moitié ne change pas C : n et V sont divisés par deux ensemble.",
        p: "Le sérum physiologique contient 9 g de sel par litre, soit 0,15 mol/L. Pourquoi les soignants ne perfusent-ils jamais d'eau pure, qui serait pourtant plus simple à préparer ?",
        pastille: "1901 : premier prix Nobel de chimie, van 't Hoff. Il a montré qu'en solution diluée, la pression osmotique ne dépend que du nombre de particules par litre et de la température." },

      { t: "La recette exacte", c: "Ajuster une équation de réaction, lire ses proportions", v: "pince",
        moule: "brique",
        resume: "Une équation de réaction est une recette : CH₄ + 2 O₂ → CO₂ + 2 H₂O. Les coefficients ajustent les quantités pour qu'aucun atome n'apparaisse ni ne disparaisse.",
        adresse: "Le pot catalytique d'une voiture équilibre ses réactions pour transformer les gaz brûlés du moteur en CO₂, eau et azote, moins toxiques.",
        f: F.ronds([[46, 42], [46, 90], [22, 66], [70, 66]], 8, "w") + rond(46, 66, 14, "n") + F.ronds([[106, 50], [126, 50], [106, 84], [126, 84]], 11, "f") + F.fl(146, 67, 178, 67, true) +
          F.ronds([[206, 46], [250, 46]], 11, "f") + rond(228, 46, 12, "n") + eau(214, 92) + eau(270, 92) +
          T(76, 144, "1 C, 4 H, 4 O", "s") + T(160, 144, "=", "G") + T(244, 144, "1 C, 4 H, 4 O", "s") + T(160, 190, "CH₄ + 2 O₂ → CO₂ + 2 H₂O", "s"),
        r: "Une équation de réaction est une recette : CH₄ + 2 O₂ donne CO₂ + 2 H₂O. Les nombres placés devant, les coefficients, l'ajustent : de chaque côté, 1 atome de carbone, 4 d'hydrogène, 4 d'oxygène. Ils disent aussi les proportions : 1 mol de méthane réclame 2 mol de dioxygène, et donne 1 mol de dioxyde de carbone et 2 mol d'eau.",
        p: "Une réaction est un bal : les atomes changent de partenaire, aucun ne quitte la salle. L'équation est la liste des couples, avant et après, et le compte doit tomber juste.",
        pastille: "1789 : Lavoisier écrit « le moût de raisin = acide carbonique + alkool ». Car, dit-il, « rien ne se crée » : dans toute opération, il y a autant de matière avant qu'après." },

      { t: "Le pain qui manque", c: "Trouver le réactif limitant et ce qui reste en excès", v: "absurde",
        moule: "brique",
        resume: "Un sandwich, c'est 2 pains et 1 jambon. Avec 6 pains et 5 jambons : 3 sandwichs, 2 jambons de reste. Le pain est le réactif limitant, celui qui s'épuise d'abord.",
        adresse: "Une usine dose ses réactifs pour que le plus cher soit le limitant : rien de précieux ne reste inutilisé au fond de la cuve.",
        f: [[28, 44], [70, 44], [28, 84], [70, 84], [28, 124], [70, 124]].map(([x, y]) => h2(x, y)).join("") + [36, 72, 108, 144].map((y) => o2(120, y)).join("") + F.fl(148, 90, 178, 90, true) +
          [[204, 40], [250, 40], [204, 84], [250, 84], [204, 128], [250, 128]].map(([x, y]) => eau(x, y)).join("") + o2(294, 84, "o") +
          T(80, 188, "6 H₂ + 4 O₂", "s") + T(228, 188, "6 H₂O", "s") + T(294, 120, "reste", "s"),
        r: "Un sandwich, c'est 2 pains et 1 jambon : avec 6 pains et 5 jambons, 3 sandwichs, et 2 jambons de reste. Le pain est le réactif limitant. En chimie aussi : 2 H₂ + O₂ donne 2 H₂O ; avec 3 mol de dihydrogène et 2 mol de dioxygène, H₂ s'épuise le premier. Il se forme 3 mol d'eau, et 0,5 mol de dioxygène reste en excès.",
        p: "Le réactif limitant, c'est l'invité qui part le premier en éteignant la lumière : la fête s'arrête pour tout le monde, même s'il reste du jambon.",
        pastille: "1828 : Sprengel énonce la loi du minimum : une plante pousse au rythme de l'élément nutritif qui lui manque le plus. Liebig la répand en 1840. Le réactif limitant des jardiniers.",
        pont: "Six pains, cinq jambons, trois sandwichs : trouver l'ingrédient qui manque, c'est trouver le sac mystère de la balance." },

      { t: "La couleur qui dose", c: "Doser une solution colorée avec une gamme de teintes", v: "pique",
        moule: "brique",
        resume: "Plus une solution colorée est concentrée, plus sa teinte est foncée. Pour trouver une concentration inconnue, on la compare à une gamme étalon, ou on mesure la lumière qu'elle absorbe.",
        adresse: "Une bandelette de test, piscine ou santé, se lit par sa couleur comparée à une échelle : plus la teinte est foncée, plus c'est concentré.",
        f: [0, 2, 4, 6, 8, 10].map((c, i) => tube(16 + 44 * i, c / 10, String(c))).join("") + `<path class="d" d="M274 30V156"/>` + tube(282, 0.5, "?") +
          T(141, 194, "étalon, g/L", "s"),
        r: "Plus une solution colorée est concentrée, plus sa teinte est foncée. On prépare une gamme étalon, des solutions de concentrations connues, par dilution : 2 mL d'un sirop à 10 g/L complétés à 10 mL donnent 2 g/L. On glisse la solution à doser dans la gamme : sa concentration est entre celles des deux teintes qui l'encadrent.",
        p: "Ton œil est un piètre instrument de mesure : il ne sait dire ni combien, ni à quel point. Mais il sait très bien dire « pareil ». Le dosage par la couleur ne lui demande que ça.",
        pastille: "1890 : Forel mêle un bleu, le sulfate de cuivre, et un jaune, le chromate de potassium, à doses croissantes : une gamme de tubes pour la couleur des lacs. Ule la prolonge en 1892." },
    ],
  });

  // Les espaces fines insécables (U+202F), comme lycee-5.js : un guillemet ne commence pas une ligne. Le pont n'est pas
  // touché : il doit rester, mot pour mot, la phrase de sa route.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »");
  for (const cartes of Object.values(LYCEE_4)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_4);
