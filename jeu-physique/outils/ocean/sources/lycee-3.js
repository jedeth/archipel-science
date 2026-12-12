// Les cartes du lycée, lot 3 : les archipels « Les Nombres » et « L'Inconnue » (13 décembre 2026). Sept cartes, une par
// étape « L » que le parcours de seconde en maths traverse : Sous zéro 2 (les intervalles, la valeur absolue), Le côté du
// carré 1 (les familles de nombres), La même recette 1 (l'évolution réciproque), La balance 1 (x² = a), Le robot 2 (les
// ensembles, les quantificateurs). Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : sur une île de neuf
// cartes ou moins, chacune une fois (Sous zéro, Le côté du carré et La même recette arrivent à neuf : les formes qui restaient).
// Refs : Toy Story, Daft Punk (les Nombres n'en avaient aucune), Chuck Norris (L'Inconnue : quatre sur dix-huit).
const LYCEE_3 = {};
{
  // Un crochet d'intervalle sur la droite des nombres : « [ » ou « ] », tourné vers la droite ou vers la gauche.
  const crochet = (x, versLaDroite) => `<path class="e" d="M${x} 82V118M${x} 82h${versLaDroite ? 10 : -10}M${x} 118h${versLaDroite ? 10 : -10}"/>`;
  // La droite des nombres, graduée.
  const droite = (y, x0, x1, pas) => `<path class="e" d="M${x0} ${y}H${x1}"/>` + Array.from({ length: Math.floor((x1 - x0) / pas) + 1 }, (_, i) => `<path class="t" d="M${x0 + i * pas} ${y - 5}v10"/>`).join("");
  // Les cinq familles de nombres, emboîtées.
  const familles = () => [[150, 88, "ℝ", 26], [122, 72, "ℚ", 44], [94, 56, "𝔻", 60], [66, 40, "ℤ", 76], [38, 24, "ℕ", 92]]
    .map(([rx, ry, lettre, y]) => `<ellipse class="w" cx="160" cy="100" rx="${rx}" ry="${ry}"/>` + T(160, y + 6, lettre, "s")).join("");

  Object.assign(LYCEE_3, {
    zero: [
      { t: "Entre deux crochets", c: "Écrire et lire un intervalle", v: "question", ref: "Toy Story",
        f: P.fond() + droite(100, 24, 296, 34) + `<path class="a" d="M92 100H228"/>` + crochet(92, true) + crochet(228, true) + F.ronds([[92, 100]], 6, "n") + `<circle class="w" cx="228" cy="100" r="6"/>` +
          T(92, 142, "−2", "s") + T(228, 142, "3", "s") + T(160, 48, "[−2 ; 3[", "G") + T(160, 184, "−2 est dedans, 3 est dehors", "s"),
        r: "Un intervalle est un morceau de la droite des nombres, écrit avec deux crochets : [−2 ; 3[ contient tous les nombres de −2 à 3, −2 compris, 3 exclu. Un crochet tourné vers l'intérieur prend le bord, tourné vers l'extérieur le laisse. L'infini n'est jamais pris : [0 ; +∞[ est l'ensemble des nombres positifs ou nuls, ]−∞ ; 0[ celui des nombres strictement négatifs.",
        p: "Buzz l'Éclair crie « vers l'infini et au-delà ! ». Dans [0 ; +∞[, le crochet de l'infini est tourné vers l'extérieur : l'infini n'est pas dedans, et il n'y a pas d'au-delà. Alors où va Buzz ? Et [0 ; +∞] voudrait dire quoi ?",
        pastille: "Les crochets tournés vers l'extérieur, ]0 ; 1[, viennent de Bourbaki, un mathématicien qui n'a jamais existé : un groupe de Français, fondé en 1934. Ailleurs, on écrit (0, 1)." },

      { t: "La distance, sans le signe", c: "Utiliser la valeur absolue comme une distance", v: "annonce",
        f: P.fond() + droite(100, 24, 296, 40) + `<path class="a" d="M80 100H160M160 100H240"/>` + F.ronds([[80, 100], [160, 100], [240, 100]], 6, "n") + T(80, 142, "−3", "s") + T(160, 142, "0", "s") + T(240, 142, "3", "s") +
          T(120, 80, "3", "s") + T(200, 80, "3", "s") + T(160, 48, "|−3| = |3| = 3", "G") + T(160, 184, "la distance oublie le signe", "s"),
        r: "La valeur absolue d'un nombre est sa distance à zéro : |3| = 3, |−3| = 3, |0| = 0. Elle oublie le signe. Plus généralement, |a − b| est la distance entre a et b sur la droite : |2 − 7| = |7 − 2| = 5. Dire que |x − 5| ≤ 2, c'est dire que x est à moins de 2 de 5 : x est dans [3 ; 7].",
        p: "PETITE ANNONCE. Nombre négatif, −8, cherche à être pris pour ce qu'il vaut : à huit du zéro, comme son voisin d'en face. Valeur absolue acceptée. Ne pas me demander mon signe, je l'ai laissé à la maison.",
        pastille: "1841 : Weierstrass écrit |x| avec deux barres, dans un texte imprimé en 1894 seulement. Argand appelait déjà « module » la distance au zéro, en 1806, pour les nombres complexes.",
        pont: "Serrés ou éparpillés : pour dire de combien une valeur s'écarte de la moyenne, on oublie le signe. La valeur absolue est faite pour ça." },
    ],

    racine: [
      { t: "Un tiers n'a pas de virgule", c: "Ranger un nombre dans ℕ, ℤ, 𝔻, ℚ ou ℝ", v: "pince",
        f: P.fond() + familles() + T(160, 110, "7", "s") + T(218, 106, "−3", "s") + T(250, 106, "0,5", "s") + T(278, 106, "1/3", "s") + T(302, 106, "√2", "s"),
        r: "ℕ : les entiers naturels, 0, 1, 2… ℤ : les entiers relatifs, −3 aussi. 𝔻 : les décimaux, ceux dont l'écriture à virgule s'arrête, 0,5 et −2,75. ℚ : les rationnels, toutes les fractions, 1/3 compris. ℝ : les réels, tout ce qui a sa place sur la droite, √2 et π aussi. Chaque famille contient la précédente : 7 est dans les cinq.",
        p: "Un tiers vaut 0,333… et ça ne s'arrête jamais : ce n'est pas un décimal. Un tiers d'heure, pourtant, dure exactement vingt minutes. La virgule n'y est pour rien. C'est le dix qui a un problème avec le trois.",
        pastille: "1872 : Dedekind définit les réels par des coupures, et la droite n'a plus de trou. Il note N les entiers en 1888 ; Z et Q, de l'allemand Zahl et Quotient, viennent de Bourbaki.",
        pont: "Deux pizzas, la même faim : 1/2 et 2/4 sont le même rationnel, et 0,5 est son écriture décimale. Un tiers, lui, n'en a pas." },
    ],

    recette: [
      { t: "Le chemin du retour", c: "Calculer un taux d'évolution et son évolution réciproque", v: "annonce", ref: "Daft Punk",
        f: P.fond() + T(50, 108, "100") + F.fl(82, 100, 134, 100) + T(108, 84, "+ 20 %", "s") + T(160, 108, "120") + F.fl(192, 100, 244, 100) + T(218, 84, "− 20 %", "s") + T(272, 108, "96") +
          T(160, 40, "× 1,2 puis × 0,8 : pas de retour", "s") + T(160, 160, "pour revenir : ÷ 1,2, soit − 16,7 %", "s") + T(160, 186, "deux hausses de 10 % font + 21 %", "s"),
        r: "Augmenter de 20 %, c'est multiplier par 1,2 ; baisser de 20 %, par 0,8. Le taux d'évolution de 100 à 120 est (120 − 100) ÷ 100 = + 20 %. Pour revenir en arrière, on ne retire pas 20 % : 120 × 0,8 = 96. L'évolution réciproque divise par 1,2 : 120 ÷ 1,2 = 100, soit − 16,7 %. Deux hausses de 10 % font + 21 %, pas + 20 %.",
        p: "PETITE ANNONCE. Daft Punk cherche robot capable de faire « harder, better, faster, stronger », soit + 20 % à chaque mesure. Au bout de quatre, le robot vaut 2,07 fois le robot de départ. Prévoir le chemin du retour : − 52 %, pas − 80 %.",
        pastille: "1202 : Fibonacci, dans le Liber abaci, enseigne les intérêts aux marchands de Pise. Le signe % naît au XVᵉ siècle de « p cº », l'abréviation italienne de « per cento »." },
    ],

    balance: [
      { t: "Deux solutions, une ou zéro", c: "Résoudre x² = a", v: "defi",
        f: P.fond() + `<path class="e" d="M40 150H280M160 196V20"/>` + F.trace((t) => [160 + 30 * t, 150 - 13 * t * t], -3.1, 3.1, 40) + `<path class="d" d="M40 33H280M40 176H280"/>` + F.ronds([[70, 33], [250, 33], [160, 150]], 6, "o") +
          T(292, 38, "9", "s") + T(292, 181, "−4", "s") + T(70, 58, "−3", "s") + T(250, 58, "3", "s") + T(116, 120, "deux", "s") + T(200, 170, "aucune", "s") + T(120, 164, "une", "s"),
        r: "L'équation x² = a a deux solutions quand a > 0, √a et −√a : x² = 9 donne 3 et −3, x² = 2 donne √2 et −√2. Une seule quand a = 0 : x = 0. Aucune quand a < 0 : un carré n'est jamais négatif. Sur la courbe de x², une droite horizontale coupe deux fois, touche une fois, ou passe en dessous.",
        p: "Trouve un nombre qui, multiplié par lui-même, donne 2. La calculatrice dit 1,414213562 ; vérifie en multipliant : 1,999999999. Ajoute des chiffres, recommence. Tu n'y arriveras jamais exactement, et pourtant √2 existe : c'est la diagonale du carré de côté 1.",
        pastille: "Vers 1800 av. J.-C., la tablette babylonienne YBC 7289 donne √2 avec six décimales justes. Comment ? On l'ignore : la « méthode de la moyenne » qu'on lui prête est une hypothèse.",
        pont: "Combien dure une chute de 44 m ? On résout un carré : t² = 2 × 44 ÷ 9,8, donc t ≈ 3 s. Et la solution négative ne sert à rien." },
    ],

    robot: [
      { t: "Dedans ou dehors", c: "Utiliser les ensembles : appartenir, être inclus, intersection, réunion", v: "voix",
        f: P.fond() + `<rect class="w" x="20" y="20" width="280" height="160" rx="8"/>` + `<circle class="w" cx="125" cy="100" r="62"/><circle class="w" cx="195" cy="100" r="62"/>` +
          `<path class="f" d="M160 48.8A62 62 0 0 1 160 151.2A62 62 0 0 1 160 48.8Z"/>` + T(96, 106, "foot", "s") + T(226, 106, "musique", "s") + T(160, 106, "les deux", "s W") + T(60, 40, "la classe", "s") + T(240, 170, "ni l'un ni l'autre", "s"),
        r: "Un ensemble est un sac d'éléments : x ∈ E, x est dedans. A ⊂ B : tout élément de A est dans B, A est inclus dans B. A ∩ B, l'intersection : ce qui est dans les deux. A ∪ B, la réunion : ce qui est dans l'un ou l'autre, ou les deux. Le complémentaire de A dans E : ce qui est dans E sans être dans A. Les sacs se dessinent : des ronds qui se chevauchent.",
        p: "« Je suis l'intersection. On me croit petite : je suis seulement exigeante. Pour entrer chez moi, il faut faire du foot ET de la musique. Mon cousin la réunion est moins difficile : le foot ou la musique, et il prend même ceux qui font les deux. »",
        pastille: "1880 : John Venn dessine ses ronds qui se chevauchent pour montrer les zones d'un raisonnement ; Euler le faisait en 1768 pour une princesse d'Allemagne. 1874 : Cantor fonde les ensembles." },

      { t: "Pour tous, ou pour un seul", c: "Distinguer « pour tout » et « il existe », prouver et réfuter", v: "pique", ref: "Chuck Norris",
        f: P.fond() + `<path class="t" d="M160 30V170"/>` + T(80, 76, "∀", "G") + T(240, 76, "∃", "G") + T(80, 112, "tous les pairs", "s") + T(80, 132, "sont divisibles par 4", "s") + T(80, 164, "un seul 6 le démolit", "s") +
          T(240, 112, "il existe un pair", "s") + T(240, 132, "divisible par 4", "s") + T(240, 164, "un seul 8 le prouve", "s") + `<path class="a" style="stroke-width:5" d="M60 178L100 198M100 178L60 198"/>`,
        r: "« Pour tout x » (∀) affirme quelque chose de chaque élément : pour le prouver, il faut un raisonnement ; pour le réfuter, un seul contre-exemple suffit. « Il existe x » (∃) affirme qu'au moins un élément convient : un seul exemple le prouve ; le réfuter demande de montrer qu'aucun ne marche. Un million d'essais ne prouvent pas un « pour tout ».",
        p: "« Quelqu'un a compté jusqu'à l'infini : Chuck Norris, deux fois. » C'est un « il existe » : un seul exemple suffit, encore faut-il qu'il soit vrai. « Tous les nombres pairs sont divisibles par 4 » est un « pour tout » : le 6 le démolit tout seul, sans avoir compté jusqu'à l'infini.",
        pastille: "1879 : Frege invente, dans la Begriffsschrift, la première écriture du « pour tout ». Le signe ∃ est de Peano (1897), le signe ∀ de Gentzen (1935).",
        pont: "Un million d'essais ne font pas une preuve : « pour tout » demande une démonstration, « il existe » se contente d'un exemple." },
    ],
  });
}

rangerAuLycee(LYCEE_3);
