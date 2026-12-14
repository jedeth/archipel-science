// Les dix-neuf îles de mathématiques (dix-sept, puis « La boîte noire » le 11 décembre 2026, puis « La maquette » le 14). Chaque carte porte sa figure, dessinée dans un cadre de 320 × 200.
Object.assign(F, {
  // Un disque coupé en n parts, dont k sont coloriées.
  part(cx, cy, r, n, k, cls = "f") {
    const pt = (i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))]; };
    let s = `<circle class="w" cx="${cx}" cy="${cy}" r="${r}"/>`;
    if (k > 0) { const [x, y] = pt(k); s += `<path class="${cls}" d="M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 ${k * 2 > n ? 1 : 0} 1 ${x} ${y}Z"/>`; }
    for (let i = 0; i < n; i++) { const [x, y] = pt(i); s += `<path class="e" d="M${cx} ${cy}L${x} ${y}"/>`; }
    return s;
  },
  cases(x, y, n, w, h, cls) {
    let s = "";
    for (let i = 0; i < n; i++) s += `<rect class="${typeof cls === "function" ? cls(i) : cls}" x="${x + i * w}" y="${y}" width="${w}" height="${h}"/>`;
    return s;
  },
  cube(x, y, s, o, cls = "f") {
    return `<path class="${cls}" d="M${x} ${y}h${s}v${s}h${-s}Z"/><path class="w" d="M${x} ${y}l${o} ${-o}h${s}l${-o} ${o}Z"/><path class="g" d="M${x + s} ${y}l${o} ${-o}v${s}l${-o} ${o}Z"/>`;
  },
  trace(fn, t0, t1, n, cls = "a") {
    let d = "";
    for (let i = 0; i <= n; i++) { const [x, y] = fn(t0 + (t1 - t0) * i / n); d += (i ? "L" : "M") + r1(x) + " " + r1(y); }
    return `<path class="${cls}" d="${d}"/>`;
  },
  txt(x, y, t, cls) { return `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ""}>${t}</text>`; },
});
const T = F.txt;

const MATHS = {
  parts: { nom: "Les parts du gâteau", arch: "nombres", sym: "½", sous: "Les fractions",
    idee: "Une fraction n'est pas deux nombres empilés : c'est une part. On coupe, on compare, on recolle, et les règles de calcul sortent du couteau.",
    jeu: "Un coupe-pizza et une bande graduée. On coupe en parts égales, on pose deux pizzas l'une sur l'autre pour voir si elles nourrissent autant, on aligne les parts sur la bande.",
    fais: ["mini", "Un petit jeu nouveau, le coupe-pizza. Les séries de calcul viennent ensuite, dans algebre."],
    etapes: [["La dernière part", "partager en parts égales, nommer une part", "P"], ["Deux pizzas, la même faim", "les fractions égales", "P"], ["Le plus gros morceau", "comparer deux fractions", "P"],
      ["Entre zéro et un", "placer une fraction sur une droite graduée", "P"], ["Trois quarts de la classe", "prendre une fraction d'une quantité", "P"], ["Les restes du frigo", "additionner avec des dénominateurs différents", "C"],
      ["La moitié du tiers", "multiplier deux fractions", "C"], ["Combien de verres dans la bouteille ?", "diviser par une fraction", "C"], ["Dix parts, cent parts", "les nombres décimaux", "C"], ["Sept tiers", "la fraction-quotient", "C"]],
    cartes: [
      { t: "Deux pizzas, la même faim", c: "Reconnaître deux fractions égales",
        f: F.part(58, 88, 42, 2, 1) + F.part(160, 88, 42, 4, 2) + F.part(262, 88, 42, 8, 4) + T(109, 96, "=") + T(211, 96, "=") + T(58, 168, "1/2") + T(160, 168, "2/4") + T(262, 168, "4/8"),
        r: "1/2 = 2/4 = 4/8. Recouper chaque part en deux double le haut et le bas. La quantité de pizza ne change pas.",
        p: "Demander huit parts au lieu de quatre ne donne pas plus de pizza. Le pizzaïolo a vérifié." },
      { t: "Les restes du frigo", c: "Additionner deux fractions",
        f: F.cases(22, 76, 6, 46, 62, (i) => i < 3 ? "f" : i < 5 ? "o" : "w") + T(91, 60, "1/2") + T(206, 60, "1/3") + T(275, 115, "?") + T(160, 176, "1/2 + 1/3 = 5/6", "X"),
        r: "1/2 + 1/3 = 3/6 + 2/6 = 5/6. On recoupe tout en parts de même taille, puis on compte les parts.",
        p: "Une demi-tarte plus un tiers de tarte : il manque un sixième pour refaire une tarte entière. Quelqu'un s'est servi." },
    ], hp: [] },

  zero: { nom: "Sous zéro", arch: "nombres", sym: "−3", sous: "Les nombres relatifs",
    idee: "Les nombres négatifs existent déjà dans la vie : le sous-sol, le thermomètre, la dette. On les fait sentir avant de les calculer.",
    jeu: "Un ascenseur à piloter le long d'une droite. Chaque calcul est un trajet : on part d'un étage, on monte ou on descend, on regarde où l'on arrive.",
    fais: ["serie", "Des séries courtes dans algebre, avec l'ascenseur dessiné au-dessus du calcul."],
    etapes: [["Le parking du sous-sol", "rencontrer les nombres négatifs", "P"], ["Plus froid que froid", "comparer deux nombres relatifs", "P"], ["L'ascenseur", "additionner deux relatifs", "P"],
      ["La bataille navale", "se repérer dans les quatre quadrants", "P"], ["Rendre une dette", "soustraire, c'est ajouter l'opposé", "C"], ["Le miroir du zéro", "opposé et distance à zéro", "C"], ["Moins par moins", "la règle des signes", "C"],
      ["Entre deux crochets", "les intervalles", "L"], ["La distance, sans le signe", "la valeur absolue", "L"]],
    cartes: [
      { t: "L'ascenseur", c: "Additionner deux nombres relatifs",
        f: `<path class="e" d="M20 120H300"/>` + [-4, -3, -2, -1, 0, 1, 2, 3].map((n) => `<path class="e" d="M${176 + 36 * n} 110v20"/>` + T(176 + 36 * n, 156, String(n).replace("-", "−"), "s")).join("") +
          F.fl(248, 78, 72, 78) + T(160, 58, "− 5") + F.ronds([[248, 120]], 9, "o") + F.ronds([[68, 120]], 9, "f"),
        r: "2 + (−5) = −3. Ajouter un nombre négatif, c'est descendre.",
        p: "Monter de moins cinq étages : la seule façon de monter qui fait arriver au parking." },
      { t: "Moins par moins", c: "Multiplier deux nombres relatifs",
        f: F.car(74, 16, 3, 3, 58, (i, j) => i === 0 || j === 0 ? "g" : i === 2 && j === 2 ? "o" : "w") +
          [["×", 0, 0], ["+", 1, 0], ["−", 2, 0], ["+", 0, 1], ["−", 0, 2], ["+", 1, 1], ["−", 2, 1], ["−", 1, 2], ["+", 2, 2]].map(([s, i, j]) => T(101 + 58 * i, 56 + 58 * j, s, "X")).join(""),
        r: "(−3) × (−2) = +6. Deux signes pareils donnent plus. Deux signes contraires donnent moins.",
        p: "L'ennemi de mon ennemi est mon ami. En maths, c'est même garanti." },
    ], hp: [] },

  recette: { nom: "La même recette", arch: "nombres", sym: "%", sous: "La proportionnalité",
    idee: "Doubler une recette, lire une carte, comprendre une remise : c'est le même geste. Deux grandeurs avancent ensemble, liées par un nombre caché.",
    jeu: "Des tableaux à compléter, déguisés en recettes, en plans, en étiquettes de prix. On cherche le nombre caché, puis on s'en sert.",
    fais: ["serie", "Des séries dans algebre. L'exercice type est simple à fabriquer : un tableau, une case vide."],
    etapes: [["Des crêpes pour douze", "reconnaître une situation de proportionnalité", "P"], ["Le nombre caché", "le coefficient de proportionnalité", "P"], ["La carte au 1/25 000", "les échelles", "P"],
      ["La quatrième case", "le produit en croix", "C"], ["Vingt pour cent de plus", "appliquer un pourcentage", "C"], ["Les soldes qui mentent", "enchaîner deux évolutions", "C"],
      ["Le lièvre et le chronomètre", "vitesse moyenne et grandeurs quotients", "C"], ["La droite qui passe par zéro", "la fonction linéaire", "C"],
      ["Le chemin du retour", "taux d'évolution et évolution réciproque", "L"]],
    cartes: [
      { t: "Le nombre caché", c: "Trouver le coefficient de proportionnalité",
        f: F.cases(16, 34, 1, 104, 50, "g") + F.cases(120, 34, 3, 52, 50, "w") + F.cases(16, 84, 1, 104, 50, "g") + F.cases(120, 84, 3, 52, 50, "o") +
          T(68, 65, "personnes", "s") + T(68, 115, "œufs", "s") + [4, 6, 12].map((n, i) => T(146 + 52 * i, 66, n) + T(146 + 52 * i, 116, n / 2)).join("") +
          F.fl(296, 48, 296, 122) + T(160, 178, "× 0,5", "X"),
        r: "Œufs = 0,5 × personnes. Le même nombre fait passer de chaque case du haut à la case du bas.",
        p: "Pour 1 000 personnes : 500 œufs, et une poêle qu'il vaut mieux commander maintenant." },
      { t: "Les soldes qui mentent", c: "Enchaîner deux pourcentages",
        f: `<rect class="w" x="14" y="76" width="70" height="52" rx="8"/><rect class="w" x="125" y="76" width="70" height="52" rx="8"/><rect class="o" x="236" y="76" width="70" height="52" rx="8"/>` +
          T(49, 110, "100") + T(160, 110, "120") + T(271, 110, "96") + F.fl(90, 102, 120, 102) + F.fl(201, 102, 231, 102) + T(105, 62, "+ 20 %", "s") + T(216, 62, "− 20 %", "s") + T(160, 176, "100 × 1,2 × 0,8", "s"),
        r: "100 × 1,2 × 0,8 = 96. Monter de 20 % puis baisser de 20 % ne ramène pas au prix de départ.",
        p: "Le magasin a monté le prix avant les soldes. Il appelle ça une affaire. Pour lui, c'en est une." },
    ], hp: [] },

  briques: { nom: "Les briques", arch: "nombres", sym: "7", sous: "Multiples, diviseurs, nombres premiers",
    idee: "Tout nombre entier est fait de briques qu'on ne peut plus casser : les nombres premiers. On les trouve en rangeant des carrés de chocolat.",
    jeu: "Un établi. On reçoit des carrés de chocolat et on cherche tous les rectangles possibles. Certains nombres n'en acceptent qu'un seul. Ce sont les têtus.",
    fais: ["atelier", "Un atelier comme ceux du ressort : des objets à ranger, une question, une réponse à découvrir."],
    etapes: [["Les tablettes de chocolat", "multiples et diviseurs", "P"], ["Les nombres têtus", "les nombres premiers", "P"], ["La passoire", "le crible d'Ératosthène", "P"], ["Coup d'œil", "les critères de divisibilité", "P"],
      ["Casser jusqu'au bout", "décomposer en facteurs premiers", "C"], ["Le plus grand carreau", "le plus grand diviseur commun", "C"], ["Les deux phares", "le plus petit multiple commun", "C"], ["Jamais deux sans trois", "pair, impair, premières démonstrations", "C"], ["Deux cents minutes", "la division euclidienne et les durées", "C"]],
    cartes: [
      { t: "Les nombres têtus", c: "Reconnaître un nombre premier",
        f: F.car(24, 24, 4, 3, 28, "f") + F.car(24, 140, 7, 1, 28, "o") + T(224, 74, "12 = 3 × 4") + T(266, 160, "7 = 1 × 7", "s"),
        r: "Un nombre premier n'a que deux diviseurs : 1 et lui-même. 12 se range en 3 × 4. 7 ne se range qu'en une seule ligne.",
        p: "Sept carrés de chocolat : impossible de partager sans dispute, sauf à être sept. Ou tout seul." },
      { t: "Le plus grand carreau", c: "Trouver le plus grand diviseur commun",
        f: F.car(70, 22, 3, 2, 62, "f", 0) + T(163, 174, "18") + T(48, 92, "12") + T(101, 62, "6", "W") + `<path class="e" d="M70 152v8M256 152v8M54 22h8M54 146h8"/>`,
        r: "PGCD(18 ; 12) = 6. C'est le plus grand carreau carré qui pave la pièce sans rien couper.",
        p: "Six grands carreaux à poser au lieu de 216 petits. Le carreleur vous remercie." },
    ], hp: [] },

  geants: { nom: "Géants et minuscules", arch: "nombres", sym: "10ⁿ", sous: "Puissances et ordres de grandeur",
    idee: "Multiplier dix fois par dix emmène plus loin que toute intuition. On apprend à écrire l'immense et le minuscule sans s'y perdre.",
    jeu: "Un zoom. On part d'une main, on recule jusqu'à la galaxie, on plonge jusqu'à l'atome. À chaque cran, on parie sur ce qu'on va voir.",
    fais: ["atelier", "Un atelier de zoom, puis des séries de calcul sur les exposants."],
    etapes: [["L'échiquier du roi", "doubler encore et encore", "P"], ["Le petit chiffre en l'air", "la notation puissance", "P"], ["Compter les zéros", "les puissances de dix", "P"], ["Le voyage du zoom", "les ordres de grandeur", "P"],
      ["Les minuscules", "les exposants négatifs", "C"], ["Empiler les exposants", "les règles de calcul sur les puissances", "C"], ["Le nombre en valise", "l'écriture scientifique", "C"], ["À la louche", "estimer sans calculatrice", "C"],
      ["Du nano au giga", "les préfixes de nano à giga", "C"],
      ["Les chiffres qui comptent", "arrondir, encadrer, les chiffres significatifs", "L"], ["Huit milliards", "les grands nombres entiers", "C"]],
    cartes: [
      { t: "L'échiquier du roi", c: "Mesurer la force d'un doublement",
        f: F.cases(16, 40, 5, 50, 50, (i) => i % 2 ? "g" : "w") + [1, 2, 4, 8, 16].map((n, i) => T(41 + 50 * i, 73, n)).join("") + T(290, 72, "…") + T(160, 150, "case 64 : 2⁶³", "G"),
        r: "Un grain sur la première case, puis on double à chaque case : 2⁶³ grains sur la dernière. Neuf milliards de milliards.",
        p: "Le roi a dit oui avant de compter. Ne faites jamais ça." },
      { t: "Le nombre en valise", c: "Écrire un nombre en écriture scientifique",
        f: `<path class="e" d="M128 72V52h64v20"/><rect class="f" x="52" y="72" width="216" height="94" rx="14"/>` + T(160, 130, "1,5 × 10⁸", "G W") + T(160, 36, "150 000 000 km", "s"),
        r: "150 000 000 km = 1,5 × 10⁸ km. Un nombre entre 1 et 10, et une puissance de dix qui dit sa taille.",
        p: "La distance de la Terre au Soleil tient dans une valise. Les zéros voyagent en soute." },
    ], hp: [["alg3.html", "les exposants"], ["Math/logplot.html", "les grandeurs qui s'étalent sur des puissances de dix"]] },

  racine: { nom: "Le côté du carré", arch: "nombres", sym: "√", sous: "Carrés et racines carrées",
    idee: "La racine carrée répond à une question d'enfant : j'ai un carré de telle aire, combien mesure son côté ? Avec une corde à nœuds et un quadrillage, la question se pose dès dix ans.",
    jeu: "Un géoplan : des clous, un élastique. On construit des carrés droits, puis des carrés penchés, et on compte leurs carreaux.",
    fais: ["atelier", "Un atelier sur quadrillage. C'est une des trois îles que je construirais en premier."],
    etapes: [["La corde à treize nœuds", "le triangle 3-4-5", "P"], ["Le chemin à l'envers", "carrés parfaits et racines entières", "P"], ["Le carré penché", "un carré d'aire 2", "P"], ["Entre 1,4 et 1,5", "encadrer une racine", "P"],
      ["Le nombre qui ne finit pas", "√2 n'est pas une fraction", "C"], ["Sortir du carré", "simplifier : √50 = 5√2", "C"], ["Le piège de l'addition", "√(a + b) n'est pas √a + √b", "C"], ["L'escargot", "construire √3, √4, √5 à la règle", "C"],
      ["Un tiers n'a pas de virgule", "les familles de nombres : ℕ, ℤ, 𝔻, ℚ, ℝ", "L"]],
    cartes: [
      { t: "La corde à treize nœuds", c: "Fabriquer un angle droit avec 3, 4 et 5",
        f: `<path class="a" d="M70 160H230L70 40Z"/><path class="e" d="M70 144h16v16"/>` +
          F.ronds([[70, 160], [110, 160], [150, 160], [190, 160], [230, 160], [198, 136], [166, 112], [134, 88], [102, 64], [70, 40], [70, 80], [70, 120]], 7, "o") + T(150, 190, "4") + T(46, 107, "3") + T(172, 84, "5"),
        r: "3² + 4² = 5², car 9 + 16 = 25. Un triangle de côtés 3, 4 et 5 a toujours un angle droit.",
        p: "Aucune équerre dans les bagages des bâtisseurs. Juste une ficelle et une bonne idée." },
      { t: "Le carré penché", c: "Trouver un côté dont le carré vaut 2",
        f: `<path class="w" d="M80 20h160v160h-160Z"/><path class="f" d="M160 20L240 100L160 180L80 100Z"/><path class="t" d="M160 20v160M80 100h160"/>` + T(160, 96, "aire 2", "W") + T(222, 46, "√2", "s") + T(120, 14, "1", "s") + T(200, 14, "1", "s"),
        r: "Ce carré penché vaut 2 carreaux. Son côté, multiplié par lui-même, donne 2 : c'est √2, à peu près 1,414.",
        p: "Un nombre dont les décimales ne finissent jamais. Il tient pourtant dans un carreau." },
    ], hp: [] },

  balance: { nom: "La balance", arch: "inconnue", sym: "x", sous: "Équations et inéquations",
    idee: "Une équation est une balance en équilibre. Tout ce qu'on fait d'un côté, on le fait de l'autre, jusqu'à ce que le sac mystère soit seul sur son plateau.",
    jeu: "Une balance, des sacs fermés et des poids. On retire, on partage, et la balance doit rester droite. Ensuite, les mêmes gestes à l'écrit.",
    fais: ["serie", "La suite naturelle de l'île des parenthèses : des séries dans algebre, avec la balance dessinée pour les premières."],
    etapes: [["Le sac mystère", "trouver un nombre inconnu", "P"], ["La même chose des deux côtés", "résoudre ax + b = c", "P"], ["Des sacs sur les deux plateaux", "l'inconnue des deux côtés", "C"], ["L'énigme en phrases", "mettre un problème en équation", "C"],
      ["La balance penchée", "les inéquations", "C"], ["Deux inconnues, deux indices", "les systèmes de deux équations", "C"], ["Deux droites se croisent", "résoudre un système par le dessin", "C"],
      ["Deux solutions, une ou zéro", "l'équation du second degré", "L"], ["La somme et le produit", "les racines d'un trinôme", "L"],
      ["Changer de vedette", "exprimer une lettre en fonction des autres", "L"], ["Le sens qui se retourne", "additionner et multiplier une inégalité", "L"],
      ["Quel que soit le sac", "une identité, vraie pour tous les nombres ; le contre-exemple", "C"]],
    cartes: [
      { t: "La même chose des deux côtés", c: "Résoudre une équation du premier degré",
        f: `<path class="g" d="M160 130L138 172H182Z"/><path class="e" d="M24 130H296"/>` + [30, 60, 90].map((x) => `<path class="f" d="M${x} 128v-26q13 -12 26 0v26Z"/>` + T(x + 13, 123, "x", "s W")).join("") +
          F.ronds([[128, 118], [150, 118]], 10, "o") + `<rect class="o" x="196" y="84" width="76" height="44" rx="6"/>` + T(234, 114, "14") + T(160, 40, "3x + 2 = 14", "X"),
        r: "3x + 2 = 14. On retire 2 de chaque côté : 3x = 12. On partage en trois : x = 4.",
        p: "La balance ne sait pas ce qu'il y a dans le sac. Elle sait juste que vous n'avez pas triché." },
      { t: "Deux inconnues, deux indices", c: "Résoudre un système de deux équations",
        f: F.ronds(Array.from({ length: 10 }, (_, i) => [34 + 28 * i, 32]), 10, "o") + T(160, 70, "10 têtes", "s") +
          `<path class="e" d="${Array.from({ length: 28 }, (_, i) => `M${38.5 + 9 * i} 88v22`).join("")}"/>` + T(160, 136, "28 pattes", "s") + T(160, 182, "poules ? lapins ?", "X"),
        r: "Si tout le monde était poule : 20 pattes. Il en manque 8, donc 4 lapins. Restent 6 poules.",
        p: "On n'a compté que des têtes et des pattes. Les lapins sont priés de ne pas en lever une pendant le recensement." },
    ], hp: [["alg2.html", "les propriétés du calcul algébrique"]] },

  robot: { nom: "Le robot", arch: "inconnue", sym: "01", sous: "Algorithmes et logique",
    idee: "Un robot fait exactement ce qu'on lui dit, et c'est bien le problème. On apprend à donner des ordres sans trou, puis à raisonner sans trou.",
    jeu: "Des cartes d'ordres à poser dans le bon ordre pour guider un robot sur un quadrillage. Puis des énigmes de logique, où l'on cherche la phrase qui ne tient pas.",
    fais: ["mini", "Un petit jeu nouveau, le robot à cartes. Pas de clavier, pas de code à taper avant le lycée."],
    etapes: [["La tartine", "écrire une suite d'ordres sans trou", "P"], ["Encore, encore, encore", "les boucles", "P"], ["Si le mur, alors tourne", "les conditions", "P"], ["La boîte à étiquette", "les variables", "P"],
      ["Devine mon nombre", "la recherche par dichotomie", "P"], ["Ranger les cartes", "les algorithmes de tri", "C"], ["Zéro et un", "l'écriture binaire", "C"], ["Si… alors…", "implication, réciproque, contre-exemple", "C"],
      ["Les dominos", "le raisonnement par récurrence", "L"], ["La recette nommée", "les fonctions en Python", "L"],
      ["Dedans ou dehors", "les ensembles : appartenir, être inclus", "L"], ["Pour tous, ou pour un seul", "les quantificateurs et le contre-exemple", "L"],
      ["Un cas, puis l'autre", "le raisonnement par disjonction des cas", "L"]],
    cartes: [
      { t: "Devine mon nombre", c: "Chercher en coupant en deux",
        f: `<rect class="f" x="20" y="22" width="280" height="28"/><rect class="f" x="20" y="62" width="140" height="28"/><rect class="f" x="20" y="102" width="70" height="28"/><rect class="f" x="20" y="142" width="35" height="28"/>` +
          T(160, 42, "100 nombres", "s W") + T(186, 82, "50", "s") + T(116, 122, "25", "s") + T(80, 162, "13", "s") + T(200, 162, "puis 7, 4, 2, 1", "s"),
        r: "Proposer le milieu, garder la bonne moitié, recommencer. Sept questions suffisent pour un nombre entre 1 et 100.",
        p: "Proposer 1, puis 2, puis 3 marche aussi. Prévoyez un goûter." },
      { t: "Si… alors…", c: "Ne pas confondre une implication et sa réciproque",
        f: `<rect class="b" x="22" y="56" width="96" height="60" rx="10"/><rect class="w" x="202" y="56" width="96" height="60" rx="10"/>` + T(70, 93, "pluie") + T(250, 82, "sol", "s") + T(250, 102, "mouillé", "s") +
          F.fl(126, 72, 194, 72) + `<path class="d" d="M194 102H132"/><path class="n" d="M122 102l16 -8v16Z"/>` + T(160, 158, "?", "X"),
        r: "S'il pleut, alors le sol est mouillé : vrai. Si le sol est mouillé, alors il a plu : pas forcément.",
        p: "Le sol est mouillé et il n'a pas plu. Quelqu'un a un arrosoir et un alibi fragile." },
    ], hp: [] },

  compas: { nom: "Règle et compas", arch: "formes", sym: "∠", sous: "Géométrie plane",
    idee: "Deux outils, aucune graduation, et toute la géométrie des figures sort de là. On construit d'abord. On comprend pourquoi ça marche ensuite.",
    jeu: "Un compas et une règle à l'écran. Chaque étape est un défi de construction : trouver le milieu sans mesurer, couper un angle en deux, refaire la fleur.",
    fais: ["mini", "Un petit jeu nouveau, le compas. C'est le plus long à construire des cinq, et sans doute le plus beau."],
    etapes: [["La fleur à six pétales", "le cercle et le report de longueur", "P"], ["Le milieu sans mesurer", "la médiatrice", "P"], ["Le pliage", "la symétrie axiale", "P"], ["Le coin partagé", "la bissectrice", "P"],
      ["Les trois coins déchirés", "la somme des angles d'un triangle", "P"], ["Trois baguettes", "l'inégalité triangulaire", "P"], ["Demi-tour", "la symétrie centrale", "C"], ["Glisser, tourner", "translations et rotations", "C"],
      ["Le sol sans trou", "les pavages", "C"], ["Le cercle voit tout", "le triangle rectangle et son cercle", "C"], ["La photocopieuse", "triangles semblables et homothéties", "C"],
      ["L'ombre au pied du mur", "le projeté orthogonal", "L"], ["Le triangle au téléphone", "les cas d'égalité des triangles", "C"],
      ["Les baguettes croisées", "le parallélogramme", "C"], ["Le Z des parallèles", "les angles alternes-internes et correspondants", "C"], ["Trois hauteurs, un point", "les hauteurs d'un triangle", "C"]],
    cartes: [
      { t: "Les trois coins déchirés", c: "Trouver la somme des angles d'un triangle",
        f: `<path class="w" d="M20 150H130L60 40Z"/><path class="f" d="M20 150L44 150A24 24 0 0 0 28.2 127.4Z"/><path class="o" d="M130 150L106 150A24 24 0 0 1 117.1 129.8Z"/><path class="b" d="M60 40L51.8 62.6A24 24 0 0 0 72.9 60.2Z"/>` +
          `<path class="e" d="M168 150H302"/><path class="f" d="M235 150L290 150A55 55 0 0 0 253.8 98.3Z"/><path class="o" d="M235 150L253.8 98.3A55 55 0 0 0 201.5 106.4Z"/><path class="b" d="M235 150L201.5 106.4A55 55 0 0 0 180 150Z"/>` + T(235, 182, "180°"),
        r: "Les trois angles d'un triangle, mis bout à bout, font toujours un angle plat : 180°.",
        p: "Marche avec n'importe quel triangle. Ne marche pas avec le devoir du voisin." },
      { t: "Le cercle voit tout", c: "Reconnaître un triangle rectangle dans un demi-cercle",
        f: `<circle class="w" cx="160" cy="105" r="80"/><path class="f" d="M80 105H240L200 35.7Z"/><path class="e" d="M187.9 42.7L194.9 54.8L207 47.8"/>` + F.ronds([[160, 105]], 5, "n") + T(160, 132, "diamètre", "s"),
        r: "Un triangle dont un côté est un diamètre, et dont le troisième sommet est sur le cercle, est toujours rectangle.",
        p: "Promenez le sommet où vous voulez sur le cercle : l'angle reste droit. Le cercle a déjà gagné." },
    ], hp: [["geofm.html", "les formes géométriques et leurs formules"]] },

  plein: { nom: "Le plein et le creux", arch: "formes", sym: "π", sous: "Périmètres, aires, volumes",
    idee: "Le tour, la surface, le contenu : trois grandeurs qu'on confond tant qu'on ne les a pas remplies soi-même. Ici on pave, on déroule, on transvase.",
    jeu: "Un atelier de remplissage. On pave une figure avec des carreaux, on déroule une roue sur une règle, on verse un cône dans un cylindre pour compter combien il en faut.",
    fais: ["atelier", "Un atelier par étape, dans le moule de ceux du ressort."],
    etapes: [["La clôture et le gazon", "périmètre et aire, deux choses différentes", "P"], ["Le triangle est un demi-rectangle", "l'aire du triangle et du parallélogramme", "P"], ["Le tour de la roue", "le nombre π", "P"],
      ["La pizza en bandes", "l'aire du disque", "P"], ["Empiler les étages", "volume du pavé, du prisme, du cylindre", "P"], ["Changer de bouteille", "litres, décimètres cubes, conversions", "P"],
      ["Trois pour remplir", "volume du cône et de la pyramide", "C"], ["La boule dans la boîte", "volume et aire de la sphère", "C"], ["Le géant ne tient pas debout", "l'effet d'un agrandissement", "C"]],
    cartes: [
      { t: "Le tour de la roue", c: "Découvrir π en déroulant un cercle",
        f: `<path class="e" d="M16 102H304"/><path class="a" d="M50 102H225.9"/><circle class="w" cx="50" cy="72" r="28"/><path class="e" d="M22 72h56"/><circle class="d" cx="225.9" cy="72" r="28"/>` +
          `<path class="e" d="M50 94v16M106 94v16M162 94v16M218 94v16M225.9 94v16"/>` + T(78, 132, "1", "s") + T(134, 132, "2", "s") + T(190, 132, "3", "s") + T(160, 178, "π ≈ 3,14", "G"),
        r: "Le tour d'un cercle vaut π fois son diamètre, avec π ≈ 3,14. Trois diamètres, et un petit bout.",
        p: "Vrai pour une roue de vélo, une pizza et Saturne. Le petit bout, lui, a des décimales qui ne finissent jamais." },
      { t: "Le géant ne tient pas debout", c: "Agrandir : longueurs, aires et volumes",
        f: F.cube(40, 112, 40, 14) + F.cube(150, 72, 80, 28) + T(160, 188, "côté × 2   aire × 4   volume × 8", "s"),
        r: "Tout doubler multiplie les longueurs par 2, les aires par 4 et les volumes par 8.",
        p: "Un géant deux fois plus grand pèse huit fois plus lourd, sur des os seulement quatre fois plus solides. Le géant existe, mais il reste assis." },
    ], hp: [["geofm.html", "aires et volumes des formes usuelles"]] },

  tresor: { nom: "La carte au trésor", arch: "formes", sym: "✕", sous: "Repères, vecteurs, droites",
    idee: "Dire où est une chose avec deux nombres, et comment y aller avec une flèche. De la bataille navale au produit scalaire, c'est la même carte qui se précise.",
    jeu: "Une carte quadrillée et un trésor. On donne des déplacements, on les enchaîne, on cherche la route la plus courte. Au lycée, la carte gagne des équations.",
    fais: ["atelier", "Un atelier sur quadrillage pour les premières étapes, des séries pour les dernières."],
    etapes: [["Touché, coulé", "se repérer avec deux nombres", "P"], ["Trois pas à l'est, deux au nord", "le vecteur comme déplacement", "P"], ["Le tour du monde", "latitude et longitude sur la sphère", "C"],
      ["Bout à bout", "la somme de deux vecteurs", "C"], ["Le milieu du pont", "milieu et distance dans un repère", "C"], ["La pente du toit", "l'équation d'une droite", "C"], ["Les rails", "colinéarité et droites parallèles", "L"],
      ["L'équerre invisible", "le produit scalaire", "L"], ["Le rond sur la carte", "l'équation d'un cercle", "L"], ["Un étage de plus", "droites et plans de l'espace", "L"],
      ["La flèche étirée", "coordonnées d'un vecteur, produit par un nombre", "L"], ["La droite en trois nombres", "l'équation cartésienne d'une droite", "L"],
      ["Le parallélogramme écrasé", "le déterminant de deux vecteurs", "L"]],
    cartes: [
      { t: "Trois pas à l'est, deux au nord", c: "Lire et tracer un vecteur",
        f: F.ronds([0, 1, 2, 3, 4, 5, 6].flatMap((i) => [0, 1, 2, 3].map((j) => [40 + 40 * i, 30 + 40 * j])), 3, "n") + `<path class="d" d="M60 150H180V70"/>` + F.fl(60, 150, 180, 70) +
          `<path class="e" d="M170 60l20 20M190 60l-20 20"/>` + T(120, 178, "3") + T(194, 98, "2") + T(262, 48, "(3 ; 2)", "X"),
        r: "Un vecteur est un déplacement : 3 vers l'est, 2 vers le nord. On le note (3 ; 2), d'où qu'on parte.",
        p: "Le pirate n'a pas écrit où creuser. Il a écrit comment y aller. C'est moins poétique, mais on retrouve le coffre." },
      { t: "L'équerre invisible", c: "Tester un angle droit par le produit scalaire",
        f: F.fl(140, 140, 220, 100) + F.fl(140, 140, 100, 60, true) + `<path class="e" d="M152.5 133.7L146.3 121.2L133.7 127.5"/>` + T(256, 92, "(2 ; 1)") + T(76, 42, "(−1 ; 2)") + T(160, 186, "2 × (−1) + 1 × 2 = 0", "s"),
        r: "(2 ; 1) · (−1 ; 2) = 2 × (−1) + 1 × 2 = 0. Produit scalaire nul : les deux flèches sont perpendiculaires.",
        p: "Pas besoin d'équerre : une multiplication, une addition, et l'angle droit est démasqué." },
    ], hp: [["vect.html", "les opérations de base sur les vecteurs"]] },
  // L'île de l'espace (14 décembre 2026) : « Représenter l'espace » était le seul thème des maths du cycle 4 sans île.
  maquette: { nom: "La maquette", arch: "formes", sym: "3D", sous: "L'espace : patrons, perspective, repérage",
    idee: "Une boîte en carton qu'on déplie, qu'on dessine, qu'on tranche : l'espace à trois dimensions sur une feuille qui n'en a que deux.",
    jeu: "Un atelier de carton. On déplie un dé, on redessine une boîte de travers, on cherche une mouche avec trois nombres, on ouvre un cornet, on tranche, on regarde d'en haut.",
    fais: ["atelier", "Un atelier par étape, dans le moule des autres îles des Formes."],
    etapes: [["Le dé à plat", "le patron du cube et du pavé", "P"], ["La boîte qui penche", "la perspective cavalière d'un pavé", "C"],
      ["La mouche dans la boîte", "se repérer dans un pavé : abscisse, ordonnée, altitude", "C"], ["Le cornet déplié", "le patron d'une pyramide et d'un cône", "C"],
      ["Trancher le fromage", "les sections planes du pavé, du cylindre, de la boule", "C"], ["Vu du ciel", "les vues de face, de dessus, de côté", "C"]],
    cartes: [], hp: [] },

  des: { nom: "Les dés", arch: "hasard", sym: "1/6", sous: "Probabilités",
    idee: "Le hasard a des lois, et elles se découvrent en lançant. On parie d'abord, on lance mille fois, on compare. L'intuition perd souvent, et c'est ça qui est drôle.",
    jeu: "Un lanceur qui jette mille dés d'un coup et trace les résultats. Avant chaque lancer, on parie. Les paris perdus sont les meilleurs.",
    fais: ["atelier", "Un atelier avec un lanceur. Facile à construire, très rejouable. Une des trois îles que je construirais en premier."],
    etapes: [["Possible, probable, certain", "le vocabulaire du hasard", "P"], ["Le dé honnête", "l'équiprobabilité", "P"], ["Mille lancers", "les fréquences se stabilisent", "P"], ["Le sept gagne", "compter les cas avec deux dés", "P"],
      ["L'arbre des possibles", "les arbres de probabilités", "C"], ["La pièce sans mémoire", "l'indépendance", "C"], ["Les trois portes", "les probabilités conditionnelles", "L"], ["Les poignées de main", "dénombrer : arrangements, combinaisons", "L"],
      ["La planche à clous", "la loi binomiale", "L"], ["Le jeu qui rapporte", "l'espérance d'un gain", "L"],
      ["Ou bien, et aussi", "événements : contraire, réunion, intersection", "L"], ["Gagner, c'est ne pas perdre", "l'événement contraire", "C"]],
    cartes: [
      { t: "Le sept gagne", c: "Compter les cas avec deux dés",
        f: F.car(84, 22, 6, 6, 26, (i, j) => i + j === 5 ? "o" : "w") + T(42, 96, "6", "X") + T(42, 122, "sur 36", "s") + T(280, 108, "7", "X"),
        r: "Avec deux dés, 36 résultats possibles. Six donnent un total de 7 : c'est le plus fréquent, une fois sur six.",
        p: "Pariez sur le 7. Laissez le 12 à votre petit frère." },
      { t: "Les trois portes", c: "Réviser une probabilité avec une information",
        f: `<rect class="f" x="36" y="26" width="72" height="118" rx="5"/><rect class="o" x="124" y="26" width="72" height="118" rx="5"/><rect class="w" x="212" y="26" width="72" height="118" rx="5"/>` +
          F.ronds([[98, 118], [186, 118]], 4, "n") + T(72, 76, "mon", "s W") + T(72, 96, "choix", "s W") + T(248, 92, "chèvre", "s") + T(72, 176, "1/3") + T(160, 176, "2/3") + T(248, 176, "0"),
        r: "On choisit une porte : une chance sur trois. L'animateur ouvre une porte perdante. Changer de porte fait alors gagner deux fois sur trois.",
        p: "Tout le monde jure que c'est une chance sur deux. Ceux qui gardent leur porte perdent deux fois sur trois." },
    ], hp: [["Math/probas.html", "les probabilités"], ["Math/dice.html", "la statistique d'un lancer de dés"], ["Math/permut.html", "les permutations"], ["Math/binex.html", "un exemple de loi binomiale"]] },

  sondage: { nom: "Le sondage", arch: "hasard", sym: "≈", sous: "Statistiques",
    idee: "Résumer cent nombres par un seul est toujours un mensonge utile. On apprend lequel choisir, et comment un graphique peut tricher sans donner un seul chiffre faux.",
    jeu: "Des enquêtes. On reçoit des données, un journal veut un titre : quel nombre le mérite ? Puis le jeu inverse : repérer la tricherie dans un graphique.",
    fais: ["atelier", "Un atelier d'enquêtes, plus des séries de calcul de moyennes et de médianes."],
    etapes: [["Le sondage de la cantine", "recueillir et ranger des données", "P"], ["Le partage équitable", "la moyenne", "P"], ["Celui du milieu", "la médiane", "P"], ["Le milliardaire entre dans le café", "moyenne ou médiane ?", "P"],
      ["Le graphique menteur", "lire un graphique avec méfiance", "P"], ["Serrés ou éparpillés", "étendue, quartiles, écart-type", "C"], ["Les deux courbes qui montent", "une corrélation n'est pas une cause", "C"], ["Mille personnes pour un pays", "échantillon et marge d'erreur", "L"],
      ["Cent pièces, cent résultats", "la fluctuation d'échantillonnage", "L"],
      ["Les notes qui pèsent plus", "la moyenne pondérée", "L"], ["Des classes de même largeur", "l'histogramme, des classes de même amplitude", "C"]],
    cartes: [
      { t: "Le milliardaire entre dans le café", c: "Choisir entre moyenne et médiane",
        f: F.barres([24, 27, 25, 28, 25, 27, 24, 26, 25], 22, 25, 17, 172, "g") + `<path class="f" d="M254 172V6h30v166Z"/><path class="d" d="M14 142H300M14 58H300"/>` + T(96, 50, "moyenne", "s") + T(96, 134, "médiane", "s"),
        r: "Neuf clients ont 2 000 € en banque. Un milliardaire entre : la moyenne dépasse cent millions, la médiane reste à 2 000 €.",
        p: "En moyenne, chaque client du café est maintenant multimillionnaire. Personne n'a de quoi payer la tournée." },
      { t: "Le graphique menteur", c: "Lire l'axe avant de lire les barres",
        f: `<path class="e" d="M24 160H146M176 160H298"/><rect class="f" x="42" y="120" width="36" height="40"/><rect class="f" x="92" y="40" width="36" height="120"/><rect class="g" x="194" y="45" width="36" height="115"/><rect class="g" x="244" y="35" width="36" height="125"/>` +
          T(60, 112, "48", "s") + T(110, 32, "52", "s") + T(212, 37, "48", "s") + T(262, 27, "52", "s") + T(85, 184, "axe à 46", "s") + T(237, 184, "axe à 0", "s"),
        r: "Mêmes nombres, 48 et 52. Si l'axe commence à 46, une barre paraît trois fois plus haute que l'autre.",
        p: "Aucun chiffre n'est faux. C'est l'axe qui a menti, et il n'a même pas rougi." },
    ], hp: [["Math/statcon.html", "les notions de statistique appliquée"], ["Math/stdev.html", "l'écart-type"], ["Math/mean.html", "la moyenne, ou espérance"]] },

  escaliers: { nom: "Les escaliers", arch: "courbes", sym: "uₙ", sous: "Les suites",
    idee: "Une suite est un escalier : chaque marche se déduit de la précédente. Marches égales ou marches qui grandissent, on apprend à prévoir la centième sans monter les quatre-vingt-dix-neuf autres.",
    jeu: "Des suites à continuer, puis à démasquer : quelle est la règle ? Puis les grands classiques, racontés comme des énigmes.",
    fais: ["serie", "Des séries dans algebre : un générateur d'exercices de ce genre est court à écrire."],
    etapes: [["La suite logique", "trouver la règle d'une suite", "P"], ["Toujours la même marche", "la suite arithmétique", "P"], ["L'écolier qui additionnait vite", "la somme 1 + 2 + … + n", "P"], ["Le nénuphar", "le doublement", "P"],
      ["Les lapins", "la suite de Fibonacci", "P"], ["Toujours le même zoom", "la suite géométrique", "C"], ["La balle qui rebondit", "la somme d'une suite géométrique", "L"], ["La tortue imbattable", "la limite d'une suite", "L"],
      ["La recette du suivant", "les suites définies par récurrence", "L"]],
    cartes: [
      { t: "L'écolier qui additionnait vite", c: "Additionner les entiers de 1 à 100",
        f: `<path class="a" d="M30 100Q160 -34 290 100M70 100Q160 10 250 100M110 100Q160 54 210 100"/>` + [[30, "1"], [70, "2"], [110, "3"], [160, "…"], [210, "98"], [250, "99"], [290, "100"]].map(([x, s]) => T(x, 126, s, "s")).join("") + T(160, 178, "50 × 101 = 5 050", "X"),
        r: "1 + 100, 2 + 99, 3 + 98 : cinquante paires qui valent chacune 101. Total : 5 050.",
        p: "Le maître voulait une heure de calme. Il a eu dix secondes." },
      { t: "Le nénuphar", c: "Sentir ce que veut dire doubler",
        f: `<rect class="b" x="40" y="28" width="240" height="112" rx="22"/><path class="f" d="M160 28H62a22 22 0 0 0 -22 22v68a22 22 0 0 0 22 22h98Z"/>` + T(100, 92, "jour 29", "W") + T(220, 92, "jour 30 ?") + T(160, 176, "il double chaque jour", "s"),
        r: "Un nénuphar double chaque jour et couvre tout l'étang le 30ᵉ jour. Il en couvrait la moitié le 29ᵉ.",
        p: "La veille de la catastrophe, il restait encore la moitié de la place. Tout allait bien." },
    ], hp: [["Math/interest.html", "le calcul des intérêts, une suite qui ne dit pas son nom"]] },

  pente: { nom: "La pente", arch: "courbes", sym: "f′", sous: "Dérivées et intégrales",
    idee: "À quelle vitesse ça change, là, maintenant ? Et combien ça fait, en tout ? Deux questions, et tout le calcul du lycée. On y entre par le compteur de vitesse et par le zoom.",
    jeu: "Une courbe et une loupe. On zoome jusqu'à ce que la courbe devienne droite, on lit sa pente, on la reporte. Puis on découpe l'aire en bandes de plus en plus fines.",
    fais: ["atelier", "Un atelier avec une loupe sur une courbe. Les règles de calcul passent ensuite en séries."],
    etapes: [["Le compteur de vitesse", "vitesse moyenne et vitesse à un instant", "C"], ["Le zoom qui redresse", "la tangente", "C"], ["Le nombre de la pente", "le nombre dérivé", "L"], ["La courbe des pentes", "la fonction dérivée", "L"],
      ["Monter, descendre", "signe de la dérivée et variations", "L"], ["La plus grande boîte", "chercher un maximum", "L"], ["Les règles du jeu", "dériver un produit, un quotient, une composée", "L"], ["La courbe qui se penche", "convexité et point d'inflexion", "L"],
      ["Les bandes sous la courbe", "l'intégrale comme une aire", "L"], ["Le chemin à rebours", "les primitives", "L"], ["La distance sous le compteur", "le lien entre dérivée et intégrale", "L"]],
    cartes: [
      { t: "Le zoom qui redresse", c: "Voir la tangente en zoomant",
        f: `<path class="e" d="M18 164Q90 152 142 36"/><path class="t" d="M97 96L235 38M97 128L235 162"/><circle class="w" cx="235" cy="100" r="62"/><path class="a" d="M190 136Q238 102 280 62"/><circle class="t" cx="97" cy="112" r="16"/>`,
        r: "De très près, une courbe ressemble à une droite. La pente de cette droite s'appelle le nombre dérivé.",
        p: "La Terre aussi a l'air plate quand on la regarde de près. Même raison." },
      { t: "La plus grande boîte", c: "Trouver un maximum",
        f: `<rect class="w" x="26" y="40" width="120" height="120"/>` + [[26, 40], [126, 40], [26, 140], [126, 140]].map(([x, y]) => `<rect class="g" x="${x}" y="${y}" width="20" height="20"/>`).join("") + T(86, 184, "12", "s") + T(36, 32, "2", "s") +
          `<path class="e" d="M186 36V160H306"/>` + F.trace((x) => [186 + 19 * x, 160 - 0.8 * x * (12 - 2 * x) ** 2], 0, 6, 36) + F.ronds([[224, 57.6]], 7, "o") + T(254, 42, "128 cm³", "s") + T(246, 184, "taille du coin", "s"),
        r: "Feuille de 12 cm, coins de x cm : le volume vaut x(12 − 2x)². Il est maximal pour x = 2 : 128 cm³.",
        p: "Des coins trop petits : une assiette. Trop grands : un tube à essai. Entre les deux, la dérivée s'annule." },
    ], hp: [["deriv.html", "la dérivée"], ["integ.html", "l'intégrale"], ["Math/maxmin.html", "maximums et minimums par le calcul"], ["Math/derint.html", "dérivées et intégrales, le formulaire"]] },

  boule: { nom: "La boule de neige", arch: "courbes", sym: "eˣ", sous: "Exponentielle et logarithme",
    idee: "Quand ce qui s'ajoute dépend de ce qu'on a déjà, ça fait boule de neige. Une rumeur, des intérêts, un virus, une tasse qui refroidit : même courbe. Le logarithme est l'outil qui la redresse.",
    jeu: "Une rumeur à lancer dans un collège de mille élèves : chacun la répète à deux autres. On parie sur l'heure où tout le monde saura. Puis on change la règle.",
    fais: ["atelier", "Un atelier de simulation, simple à dessiner : des points qui changent de couleur."],
    etapes: [["La rumeur", "une croissance qui s'emballe", "P"], ["Les intérêts des intérêts", "la croissance exponentielle", "C"], ["Le temps qui double", "le temps de doublement", "C"], ["La moitié, toujours la moitié", "la décroissance exponentielle", "C"],
      ["La courbe qui est sa propre pente", "la fonction exponentielle", "L"], ["Le nombre 2,718…", "le nombre e", "L"], ["Compter les zéros, version luxe", "le logarithme", "L"], ["La règle qui multiplie en additionnant", "les propriétés du logarithme", "L"],
      ["Les échelles tassées", "les échelles logarithmiques", "L"], ["La tasse qui refroidit", "l'équation y′ = ay + b", "L"]],
    cartes: [
      { t: "Les intérêts des intérêts", c: "Reconnaître une croissance exponentielle",
        f: F.barres(Array.from({ length: 9 }, (_, n) => 60 * 1.1 ** n), 28, 30, 22, 164) + `<path class="d" d="M14 44H306"/>` + T(70, 34, "le double", "s") + T(39, 186, "0", "s") + T(249, 186, "7 ans", "s"),
        r: "+ 10 % par an, c'est × 1,1 chaque année. La somme double en un peu plus de 7 ans, pas en 10.",
        p: "Les intérêts rapportent des intérêts. On raconte qu'Einstein y voyait la huitième merveille du monde. Il ne l'a sans doute jamais dit." },
      { t: "La règle qui multiplie en additionnant", c: "Changer un produit en somme",
        f: `<rect class="w" x="14" y="44" width="292" height="44"/><rect class="o" x="74" y="88" width="232" height="44"/>` +
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<path class="t" d="M${r1(30 + 200 * Math.log10(n))} 70v18"/>`).join("") + [1, 2, 3, 4, 5].map((n) => `<path class="t" d="M${r1(90.2 + 200 * Math.log10(n))} 88v18"/>`).join("") +
          [1, 2, 4, 8].map((n) => T(r1(30 + 200 * Math.log10(n)), 64, n, "s")).join("") + [1, 2, 4].map((n) => T(r1(90.2 + 200 * Math.log10(n)), 124, n, "s")).join("") + `<path class="a" d="M210.6 40V136"/>` + T(160, 178, "2 × 4 = 8", "X"),
        r: "log(a × b) = log a + log b. Le logarithme change les multiplications en additions : log(100 × 1 000) = 2 + 3 = 5.",
        p: "Pendant trois siècles, les ingénieurs ont multiplié en faisant glisser deux réglettes. Il y en avait encore une à bord des missions vers la Lune." },
    ], hp: [["logm.html", "les logarithmes"], ["exp.html", "les exposants"], ["Math/interest.html", "le calcul des intérêts"]] },

  roue: { nom: "La grande roue", arch: "courbes", sym: "sin", sous: "Trigonométrie et fonctions périodiques",
    idee: "Le sinus n'est pas né sur une calculatrice : il tourne. Une nacelle sur une grande roue monte, descend, revient, et sa hauteur dessine la vague de toute la physique.",
    jeu: "Une grande roue qu'on fait tourner à la main. La hauteur de la nacelle se trace toute seule à côté. On règle la taille, la vitesse, le départ, et on regarde la vague changer.",
    fais: ["atelier", "Un atelier à une seule manette. Le lien avec l'île du ressort est direct."],
    etapes: [["La nacelle", "le sinus comme une hauteur", "C"], ["Le tour en rayons", "le radian", "L"], ["Le cercle de rayon un", "le cercle trigonométrique", "L"], ["Les angles qu'on connaît par cœur", "les valeurs remarquables", "L"],
      ["Toujours un", "cos² + sin² = 1", "L"], ["La vague qui revient", "les fonctions périodiques", "L"], ["Plus haut, plus vite, plus tôt", "amplitude, période, phase", "L"], ["La pente de la vague", "dériver sinus et cosinus", "L"],
      ["Le nombre qui fait tourner", "un aperçu des nombres complexes", "L", "prime"]],
    cartes: [
      { t: "La nacelle", c: "Lire le sinus comme une hauteur",
        f: `<circle class="w" cx="78" cy="100" r="58"/><path class="t" d="M10 100H306"/><path class="e" d="M78 100L122.4 62.7"/><path class="a" d="M122.4 100V62.7"/><path class="d" d="M122.4 62.7H173.6"/>` +
          F.trace((t) => [158 + 140 * t, 100 - 58 * Math.sin(2 * Math.PI * t)], 0, 1, 48, "e") + F.ronds([[122.4, 62.7]], 8, "o") + F.ronds([[173.6, 62.7]], 6, "o"),
        r: "Sur une roue de rayon 1, la hauteur de la nacelle est le sinus de l'angle. Un tour complet dessine une vague.",
        p: "Le sinus n'est pas une touche de calculatrice. C'est un tour de manège." },
      { t: "Le tour en rayons", c: "Mesurer un angle en radians",
        f: `<circle class="w" cx="160" cy="84" r="62"/><path class="e" d="M160 84H222M160 84L193.5 31.8"/><path class="a" d="M222 84A62 62 0 0 0 193.5 31.8"/>` +
          [2, 3, 4, 5, 6].map((k) => `<path class="e" d="M${r1(160 + 56 * Math.cos(k))} ${r1(84 - 56 * Math.sin(k))}L${r1(160 + 68 * Math.cos(k))} ${r1(84 - 68 * Math.sin(k))}"/>`).join("") + T(190, 104, "r", "s") + T(228, 50, "r", "s") + T(160, 188, "un tour = 2π ≈ 6,28", "G"),
        r: "Un radian est l'angle qui découpe sur le cercle un arc long comme le rayon. Un tour complet en contient 2π, soit environ 6,28.",
        p: "360 est un choix des Babyloniens. 2π est un choix du cercle." },
    ], hp: [["trig.html", "la trigonométrie"], ["trid.html", "les identités trigonométriques"], ["cplxcon.html", "les nombres complexes"]] },

  // Une île de la seconde (11 décembre 2026) : les fonctions n'avaient pas d'île. Pas encore de carte :
  // « preparee » la garde sur la carte du jeu, toutes ses étapes en construction.
  boite: { nom: "La boîte noire", arch: "courbes", sym: "f(x)", sous: "Les fonctions", preparee: true,
    idee: "Une fonction est une machine : un nombre entre, un nombre sort, toujours le même pour la même entrée. Sa courbe est son portrait. On apprend à lire le portrait avant d'ouvrir la machine, et à reconnaître de loin les cinq machines que tout le lycée réutilise.",
    jeu: "Une boîte à deux fentes. On y glisse des nombres, on note ce qui sort, on pose les points, et la courbe se dessine. Ensuite on ouvre la boîte, on règle ses rouages, et on regarde le portrait changer.",
    fais: ["atelier", "Un atelier avec une boîte et un repère : la machine à gauche, sa courbe à droite."],
    etapes: [["La machine à nombres", "une fonction : un nombre entre, un nombre sort ; image, antécédent", "L"], ["Le portrait de la machine", "la courbe d'une fonction : lire, tracer", "L"],
      ["Là où les courbes se croisent", "résoudre avec la courbe : f(x) = k, f(x) < g(x)", "L"], ["Ça monte, ça descend", "variations, maximum, minimum, tableau de variations", "L"],
      ["La parabole et l'hyperbole", "les fonctions carré et inverse", "L"], ["Le cube et la racine", "les fonctions cube et racine carrée", "L"], ["La courbe dans le miroir", "fonction paire, fonction impaire", "L"],
      ["Le tableau des signes", "le signe d'une fonction affine, d'un produit, d'un quotient", "L"], ["La courbe qui raconte", "modéliser une situation par une fonction", "L"]],
    cartes: [], hp: [] },
};
