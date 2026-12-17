// Les cartes de la première, lot 10 : la dérivation (17 décembre 2026, PROCHAINE-TRANCHE.md de 14 h 10, § 2.3, tranche P1
// de PREMIERE.md). Cinq cartes, directement au moule de la brique : La pente 3 à 6 (le nombre dérivé, la fonction dérivée,
// le signe et les variations, l'optimisation) et La chute 6 (l'accélération). Le résumé, l'adresse, la règle, la formule et
// la pastille sont ceux de claude.ai, mot pour mot ; la compétence, la forme d'humour et sa phrase, que le brief ne donnait
// pas, sont de Claude Code (journal 2026-12-17-premiere-p1.md) ; la phrase de « La plus grande boîte » reprend celle de
// l'ébauche (iles-maths.js). Aucune ref.
// Les formes : La pente avait voix (pente1) et pince (pente2) ; ses cartes du lycée prennent question, chiffre, pique et
// absurde. La chute avait au lycée pique et voix : annonce.
// LES PASTILLES SONT RECOUPÉES (17 décembre 2026) : Lagrange, la notation f′ dans la Théorie des fonctions analytiques,
//   1797 (MAA Convergence ; C. Fraser, université de Toronto) ; Fermat, Methodus ad disquirendam maximam et minimam et de
//   tangentibus linearum curvarum, circulé en 1636, imprimé en 1679 ; Leibniz, Nova methodus pro maximis et minimis, Acta
//   Eruditorum, octobre 1684, et les manuscrits de Newton de 1665-1666 (Newton Project, université d'Oxford) ; Rolle,
//   Démonstration d'une méthode pour résoudre les égalités de tous les degrés, 1691 (MacTutor, St Andrews) ; Kepler, mariage
//   à Linz le 30 octobre 1613, Nova stereometria doliorum vinariorum, Linz, 1615 (MAA Convergence, « Kepler: The Volume of a
//   Wine Barrel ») ; Galilée, Discorsi, 1638, la distance comme le carré du temps, vérifiée au plan incliné.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; la mesure en pointillé violet (classe m) ; le point mesuré plein,
// la prévision creuse ; un mot au plus par étiquette.
const LYCEE_10 = {};
{
  // pente4 : la parabole en haut (y = 85 − 6,5 x²), la droite 2x en bas (y = 150 − 12 x), x de −3 à 3, 40 points par unité.
  const X = (x) => r1(160 + 40 * x), HAUT = (x) => r1(85 - 6.5 * x * x), BAS = (x) => r1(150 - 12 * x);
  // pente5 : f(x) = x³ − 3x, x de −2,1 à 2,1, 45 points par unité ; un sommet en −1, un creux en 1.
  const X5 = (x) => r1(160 + 45 * x), Y5 = (x) => r1(70 - 8 * (x ** 3 - 3 * x));

  Object.assign(LYCEE_10, {
    pente: [
      { t: "Le nombre de la pente", c: "Lire le nombre dérivé comme la pente de la tangente", v: "question",
        moule: "brique",
        resume: "En un point, on zoome sur la courbe jusqu'à ce qu'elle devienne droite : la pente de cette droite est un nombre, le nombre dérivé f′(a).",
        adresse: "Le compteur de vitesse d'une voiture affiche un nombre dérivé : la pente, à cet instant précis, de la courbe de la distance parcourue.",
        formule: "f'(a)=\\lim_{h\\to 0}\\dfrac{f(a+h)-f(a)}{h}",
        // La courbe, la loupe sur le point d'abscisse a ; à droite, le même morceau zoomé, devenu droit, sa pente mesurée.
        f: F.trace((t) => [20 + 130 * t, 170 - 140 * t * t], 0, 1, 30, "e") + `<rect class="t" x="82" y="104" width="32" height="32"/>` +
          F.ronds([[98, 119.6]], 6, "f") + `<path class="d" d="M114 104L190 40M114 136L190 150"/>` + `<rect class="w" x="190" y="40" width="110" height="110"/>` +
          `<path class="a" d="M204 132L288 58"/>` + `<path class="m" d="M204 132H288V58"/>` + T(246, 146, "Δx", "s") + T(274, 100, "Δy", "s") +
          T(98, 190, "a", "s") + T(245, 184, "f′(a) = Δy ÷ Δx", "s"),
        r: "Le nombre dérivé de f en a, noté f′(a), est la pente de la tangente à la courbe au point d'abscisse a. On l'approche par le taux (f(a+h)−f(a))/h quand h devient petit. Positif, la courbe monte ; négatif, elle descend ; nul, elle est plate.",
        p: "Une courbe n'a pas une pente : elle en a une en chaque point. Mais en un point tout seul, sans voisin, de quoi la pente est-elle faite ?",
        pastille: "Lagrange donne à la dérivée sa notation f′ dans la Théorie des fonctions analytiques (1797) ; Fermat cherchait déjà les tangentes par sa méthode « de maximis et minimis » vers 1636." },

      { t: "La courbe des pentes", c: "Construire la courbe des pentes, dériver xⁿ", v: "chiffre",
        moule: "brique",
        resume: "En glissant la loupe tout le long de f, chaque pente lue se pose dans un second repère : elle dessine f′, la courbe des pentes de f.",
        adresse: "Un logiciel de retouche photo accentue les contours en dérivant la lumière : la pente est grande là où l'image change vite.",
        formule: "(x^n)'=n\\,x^{\\,n-1}",
        // Deux repères empilés : x² en haut, 2x en bas ; trois pentes lues en haut, posées en bas (pointillés).
        f: `<path class="e" d="M30 85H290M160 90V10M30 150H290M160 190V110"/>` + F.trace((x) => [X(x), HAUT(x)], -3, 3, 40) + F.trace((x) => [X(x), BAS(x)], -3, 3, 2) +
          [-2, 1, 2.5].map((x) => `<path class="d" d="M${X(x)} ${HAUT(x)}V${BAS(x)}"/>` + F.ronds([[X(x), HAUT(x)]], 5, "w") + F.ronds([[X(x), BAS(x)]], 6, "f")).join("") +
          T(296, 30, "x²", "s") + T(296, 118, "2x", "s"),
        r: "La fonction dérivée f′ associe à chaque x le nombre dérivé f′(x) ; on la lit comme la courbe des pentes de f. Pour les fonctions de référence, on la calcule : la dérivée de x² est 2x, celle de xⁿ est n·xⁿ⁻¹, celle d'une constante est nulle.",
        p: "Glisse la loupe sur la parabole de x = −3 à x = 3 : la pente passe de −6 à 6, et elle vaut zéro une seule fois, tout au fond du bol.",
        pastille: "Leibniz publie le calcul des différences — le dx, le dy — dans les Acta Eruditorum (1684) ; Newton l'avait développé de son côté dès les années 1660." },

      { t: "Monter, descendre", c: "Relier le signe de la dérivée aux variations", v: "pique",
        moule: "brique",
        resume: "Au-dessus de zéro, f′ fait monter f ; au-dessous, elle la fait descendre ; là où elle s'annule, f fait un sommet ou un creux.",
        adresse: "Un régulateur de chauffage lit le signe de la dérivée de la température : elle monte encore, il coupe ; elle redescend, il rallume.",
        formule: "f'(x)>0 \\Rightarrow f \\text{ croissante}",
        // La courbe de x³ − 3x, son sommet et son creux ; dessous, le tableau de signes de f′ et les flèches de variation.
        f: `<path class="e" d="M50 70H270"/>` + F.trace((x) => [X5(x), Y5(x)], -2.1, 2.1, 40) + F.ronds([[X5(-1), Y5(-1)], [X5(1), Y5(1)]], 6, "f") +
          `<path class="t" d="M20 128H300M20 160H300M60 128V196"/>` + T(38, 150, "f′", "s") + T(38, 184, "f", "s") +
          [["+", 88], ["0", X5(-1)], ["−", 160], ["0", X5(1)], ["+", 232]].map(([s, x]) => T(x, 150, s, "s")).join("") +
          F.fl(72, 190, 104, 170, true) + F.fl(130, 170, 190, 190, true) + F.fl(216, 190, 248, 170, true),
        r: "Le signe de f′ gouverne les variations de f : où f′>0, f croît ; où f′<0, f décroît. On dresse le tableau de signes de f′, et le tableau de variations de f s'en déduit ; les sommets et les creux sont là où f′ change de signe.",
        p: "Pour savoir si ta courbe monte, inutile de la regarder en entier : demande à sa dérivée. Elle répond par un signe, et elle ne se trompe jamais.",
        pastille: "Rolle démontre en 1691 qu'entre deux racines d'une fonction sa dérivée s'annule — l'ancêtre du lien entre pente nulle et sommet." },

      { t: "La plus grande boîte", c: "Trouver un maximum en résolvant f′(x) = 0", v: "absurde",
        moule: "brique",
        resume: "Pour trouver le plus grand volume ou le moindre coût, on cherche où la pente s'annule : au sommet, f′(x)=0. C'est l'optimisation.",
        adresse: "Une usine d'emballage cherche la boîte qui tient le plus avec le moins de carton : elle résout f′(x)=0, exactement comme ici.",
        formule: "f'(x)=0",
        // La feuille de 12, ses coins de côté x ; à droite, la courbe du volume, son maximum mesuré (plein), sa tangente horizontale.
        f: `<rect class="w" x="26" y="40" width="120" height="120"/>` + [[26, 40], [126, 40], [26, 140], [126, 140]].map(([x, y]) => `<rect class="g" x="${x}" y="${y}" width="20" height="20"/>`).join("") +
          T(86, 184, "12", "s") + T(36, 32, "x", "s") + `<path class="e" d="M186 36V160H306"/>` + F.trace((x) => [186 + 19 * x, 160 - 0.8 * x * (12 - 2 * x) ** 2], 0, 6, 36) +
          `<path class="m" d="M200 57.6H248"/>` + F.ronds([[224, 57.6]], 7, "f") + T(262, 42, "128 cm³", "s") + T(224, 184, "x = 2", "s"),
        r: "Optimiser, c'est chercher le maximum ou le minimum d'une grandeur qui dépend d'une variable. On l'écrit comme une fonction, on dérive, on résout f′(x)=0, et le tableau de variations dit si le point trouvé est un sommet (maximum) ou un creux (minimum).",
        p: "Des coins trop petits : une assiette. Trop grands : un tube à essai. Entre les deux, la dérivée s'annule.",
        pastille: "Kepler, devant le prix du vin de ses noces en 1613, calcule la forme de tonneau qui tient le plus (Nova stereometria doliorum, 1615) — l'optimisation avant la dérivée." },
    ],

    chute: [
      { t: "De plus en plus vite", c: "Reconnaître l'accélération comme la pente de la vitesse", v: "annonce",
        moule: "brique",
        resume: "La vitesse d'une chute est la pente de la courbe position-temps ; l'accélération, la pente de la vitesse. En chute libre elle est constante : g ≈ 9,8 m/s².",
        adresse: "L'accéléromètre d'un téléphone mesure l'accélération : il compte les pas, détecte une chute et sait dans quel sens tourner l'écran.",
        formule: "a=\\dfrac{\\mathrm{d}v}{\\mathrm{d}t}=v'(t)",
        // Trois repères empilés : la position (une parabole), la vitesse (une droite), l'accélération (constante) ; d'un cran
        // à l'autre, la pente descend.
        f: `<path class="e" d="M30 60H290M30 125H290M30 190H290M30 10V60M30 75V125M30 140V190"/>` +
          F.trace((t) => [30 + 250 * t, 58 - 46 * t * t], 0, 1, 30) + F.trace((t) => [30 + 250 * t, 123 - 46 * t], 0, 1, 2) + `<path class="a" d="M30 164H280"/>` +
          T(16, 40, "x", "s") + T(16, 105, "v", "s") + T(16, 170, "a", "s") + T(296, 196, "t", "s") + T(220, 156, "g ≈ 9,8", "s") +
          F.fl(300, 40, 300, 92, true) + F.fl(300, 106, 300, 156, true),
        r: "L'accélération mesure comment la vitesse change : a = Δv/Δt, en m/s². C'est la dérivée de la vitesse, donc la pente de la pente de la position. En chute libre, sans air, elle est la même pour tous les corps : g ≈ 9,8 m/s², ce que Galilée a montré au plan incliné.",
        p: "PETITE ANNONCE. Bille cherche chute libre, sans air. Promet de gagner 9,8 m/s chaque seconde, quelle que soit sa masse. Frottements s'abstenir.",
        pastille: "Galilée établit que la chute est uniformément accélérée — la distance croît comme le carré du temps — dans les Discorsi (1638), après ses plans inclinés." },
    ],
  });

  // Les espaces fines insécables (U+202F), comme lycee-4.js : un guillemet ne commence pas une ligne.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »");
  for (const cartes of Object.values(LYCEE_10)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_10);
