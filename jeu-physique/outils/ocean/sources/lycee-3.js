// Les cartes du lycée, lot 3 : les archipels « Les Nombres » et « L'Inconnue » (13 décembre 2026). Sept cartes, une par
// étape « L » que le parcours de seconde en maths traverse : Sous zéro 2 (les intervalles, la valeur absolue), Le côté du
// carré 1 (les familles de nombres), La même recette 1 (l'évolution réciproque), La balance 1 (x² = a), Le robot 2 (les
// ensembles, les quantificateurs). Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : sur une île de neuf
// cartes ou moins, chacune une fois (Sous zéro, Le côté du carré et La même recette arrivent à neuf : les formes qui restaient).
// Refs : Toy Story, Daft Punk (les Nombres n'en avaient aucune), Chuck Norris (L'Inconnue : quatre sur dix-huit).
const LYCEE_3 = {};
{
  // Un crochet d'intervalle sur la droite des nombres : « [ » ou « ] », tourné vers la droite ou vers la gauche.
  // « y » : la hauteur de la droite (100 par défaut ; 110 pour la carte au cran 3).
  const crochet = (x, versLaDroite, y = 100) => `<path class="e" d="M${x} ${y - 18}V${y + 18}M${x} ${y - 18}h${versLaDroite ? 10 : -10}M${x} ${y + 18}h${versLaDroite ? 10 : -10}"/>`;
  // La droite des nombres, graduée.
  const droite = (y, x0, x1, pas) => `<path class="e" d="M${x0} ${y}H${x1}"/>` + Array.from({ length: Math.floor((x1 - x0) / pas) + 1 }, (_, i) => `<path class="t" d="M${x0 + i * pas} ${y - 5}v10"/>`).join("");
  // LE CRAN 3 (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 5, tranche M4a) : ces sept cartes sortent
  // au moule de la brique. Dessins refaits : deux couleurs (l'encre, la couleur de l'île), le violet
  // des mesures en pointillé (« m »), une seule chose dessinée, les nombres et les signes utiles, rien
  // d'autre comme texte ; ni fond de papier, ni ombre, ni dégradé. Le sujet ne change pas.
  // Les cinq familles de nombres, emboîtées.
  const familles = () => [[150, 88, "ℝ", 26], [122, 72, "ℚ", 44], [94, 56, "𝔻", 60], [66, 40, "ℤ", 76], [38, 24, "ℕ", 92]]
    .map(([rx, ry, lettre, y]) => `<ellipse class="w" cx="160" cy="100" rx="${rx}" ry="${ry}"/>` + T(160, y + 6, lettre, "s")).join("");

  Object.assign(LYCEE_3, {
    zero: [
      { moule: "brique",
        resume: "Un intervalle est un morceau de la droite des nombres : [−2 ; 3[ va de −2 compris à 3 exclu. Le crochet tourné vers le dedans prend le bord ; l'infini, jamais.",
        adresse: "La plage « 100–240 V » d'un chargeur est un intervalle fermé ; en Python, range(0, 10) est un intervalle d'entiers : 0 compris, 10 exclu.",
        t: "Entre deux crochets", c: "Écrire et lire un intervalle", v: "question", ref: "Toy Story",
        f: droite(110, 24, 296, 34) + `<path class="a" d="M92 110H228"/>` + crochet(92, true, 110) + crochet(228, true, 110) + `<circle class="n" cx="92" cy="110" r="6"/>` + `<circle class="w" cx="228" cy="110" r="6"/>` +
          T(92, 152, "−2", "s") + T(228, 152, "3", "s") + T(160, 56, "[−2 ; 3[", "G"),
        r: "Un intervalle est un morceau de la droite des nombres, écrit avec deux crochets : [−2 ; 3[ contient tous les nombres de −2 à 3, −2 compris, 3 exclu. Un crochet tourné vers l'intérieur prend le bord, tourné vers l'extérieur le laisse. L'infini n'est jamais pris : [0 ; +∞[ est l'ensemble des nombres positifs ou nuls, ]−∞ ; 0[ celui des nombres strictement négatifs.",
        p: "Buzz l'Éclair crie « vers l'infini et au-delà ! ». Dans [0 ; +∞[, le crochet de l'infini est tourné vers l'extérieur : l'infini n'est pas dedans, et il n'y a pas d'au-delà. Alors où va Buzz ? Et [0 ; +∞] voudrait dire quoi ?",
        pastille: "Les crochets tournés vers l'extérieur, ]0 ; 1[, viennent de Bourbaki, un mathématicien qui n'a jamais existé : un groupe de Français, fondé en 1934. Ailleurs, on écrit (0, 1)." },

      { moule: "brique",
        resume: "La valeur absolue oublie le signe : |−3| = 3. Plus largement, |a − b| est la distance entre a et b. Dire |x − 5| ≤ 2, c'est dire que x est à moins de 2 de 5.",
        adresse: "Les tolérances d'usinage : une pièce « 20 mm ± 0,05 » est bonne si |mesure − 20| ≤ 0,05. Le contrôle en usine calcule exactement cela.",
        formule: "|a-b|",
        t: "La distance, sans le signe", c: "Utiliser la valeur absolue comme une distance", v: "annonce",
        f: droite(116, 24, 296, 40) + `<path class="m" d="M80 92H158M162 92H240"/>` + `<path class="t" d="M80 84V100M160 84V100M240 84V100"/>` + `<circle class="n" cx="80" cy="116" r="6"/><circle class="n" cx="160" cy="116" r="6"/><circle class="n" cx="240" cy="116" r="6"/>` +
          T(80, 156, "−3", "s") + T(160, 156, "0", "s") + T(240, 156, "3", "s") + T(120, 80, "3", "s") + T(200, 80, "3", "s") + T(160, 48, "|−3| = |3| = 3", "G"),
        r: "La valeur absolue d'un nombre est sa distance à zéro : |3| = 3, |−3| = 3, |0| = 0. Elle oublie le signe. Plus généralement, |a − b| est la distance entre a et b sur la droite : |2 − 7| = |7 − 2| = 5. Dire que |x − 5| ≤ 2, c'est dire que x est à moins de 2 de 5 : x est dans [3 ; 7].",
        p: "PETITE ANNONCE. Nombre négatif, −8, cherche à être pris pour ce qu'il vaut : à huit du zéro, comme son voisin d'en face. Valeur absolue acceptée. Ne pas me demander mon signe, je l'ai laissé à la maison.",
        pastille: "1841 : Weierstrass écrit |x| avec deux barres, dans un texte imprimé en 1894 seulement. Argand appelait déjà « module » la distance au zéro, en 1806, pour les nombres complexes.",
        pont: "Serrés ou éparpillés : pour dire de combien une valeur s'écarte de la moyenne, on oublie le signe. La valeur absolue est faite pour ça." },
    ],

    racine: [
      { moule: "brique",
        resume: "ℕ, ℤ, 𝔻, ℚ, ℝ : les entiers, puis avec le signe, puis la virgule qui s'arrête, puis toutes les fractions, puis toute la droite. Chacun contient le précédent.",
        adresse: "Un ordinateur calcule en binaire avec des décimaux finis, et 0,1 n'en est pas un : en Python, 0.1 + 0.2 donne 0.30000000000000004.",
        t: "Un tiers n'a pas de virgule", c: "Ranger un nombre dans ℕ, ℤ, 𝔻, ℚ ou ℝ", v: "pince",
        // Les familles emboîtées, sans leurs lettres en haut (elles s'y serraient) : chaque lettre est
        // écrite à gauche, dans sa bande, et chaque nombre à droite, dans la bande de sa famille.
        // La plus petite, ℕ, est à la couleur pâle de l'île.
        f: [[150, 88], [122, 72], [94, 56], [66, 40], [38, 24]].map(([rx, ry]) => `<ellipse class="${rx === 38 ? "o" : "w"}" cx="160" cy="100" rx="${rx}" ry="${ry}"/>`).join("") +
          T(24, 106, "ℝ", "s") + T(52, 106, "ℚ", "s") + T(80, 106, "𝔻", "s") + T(108, 106, "ℤ", "s") + T(148, 106, "ℕ", "s") +
          T(174, 106, "7", "s") + T(212, 106, "−3", "s") + T(240, 106, "0,5", "s") + T(268, 106, "1/3", "s") + T(296, 106, "√2", "s"),
        r: "ℕ : les entiers naturels, 0, 1, 2… ℤ : les entiers relatifs, −3 aussi. 𝔻 : les décimaux, ceux dont l'écriture à virgule s'arrête, 0,5 et −2,75. ℚ : les rationnels, toutes les fractions, 1/3 compris. ℝ : les réels, tout ce qui a sa place sur la droite, √2 et π aussi. Chaque famille contient la précédente : 7 est dans les cinq.",
        p: "Un tiers vaut 0,333… et ça ne s'arrête jamais : ce n'est pas un décimal. Un tiers d'heure, pourtant, dure exactement vingt minutes. La virgule n'y est pour rien. C'est le dix qui a un problème avec le trois.",
        pastille: "1872 : Dedekind définit les réels par des coupures, et la droite n'a plus de trou. Il note N les entiers en 1888 ; Z et Q, de l'allemand Zahl et Quotient, viennent de Bourbaki.",
        pont: "Deux pizzas, la même faim : 1/2 et 2/4 sont le même rationnel, et 0,5 est son écriture décimale. Un tiers, lui, n'en a pas." },
    ],

    recette: [
      { moule: "brique",
        resume: "Augmenter de 20 %, c'est multiplier par 1,2 ; revenir, c'est diviser par 1,2, pas retirer 20 %. Deux hausses de 10 % font + 21 %, pas + 20 %.",
        adresse: "Aux soldes, « −30 % puis −20 % » ne font pas −50 % : 0,7 × 0,8 = 0,56, soit −44 %. L'inflation se compose de même, année après année.",
        formule: "\\times 1{,}2",
        t: "Le chemin du retour", c: "Calculer un taux d'évolution et son évolution réciproque", v: "annonce", ref: "Daft Punk",
        // En haut, l'aller (× 1,2) puis le faux retour (× 0,8) : 96. En bas, le vrai retour (÷ 1,2) : 100.
        f: T(50, 78, "100") + F.fl(82, 70, 134, 70) + T(108, 52, "× 1,2", "s") + T(160, 78, "120") + F.fl(192, 70, 244, 70) + T(218, 52, "× 0,8", "s") + T(272, 78, "96") +
          `<path class="m" d="M160 92V128"/>` + T(160, 156, "120") + `<path class="e" d="M134 148H82"/>` + `<path class="n" d="M66 148L82 140V156Z"/>` + T(108, 136, "÷ 1,2", "s") + T(50, 156, "100"),
        r: "Augmenter de 20 %, c'est multiplier par 1,2 ; baisser de 20 %, par 0,8. Le taux d'évolution de 100 à 120 est (120 − 100) ÷ 100 = + 20 %. Pour revenir en arrière, on ne retire pas 20 % : 120 × 0,8 = 96. L'évolution réciproque divise par 1,2 : 120 ÷ 1,2 = 100, soit − 16,7 %. Deux hausses de 10 % font + 21 %, pas + 20 %.",
        p: "PETITE ANNONCE. Daft Punk cherche robot capable de faire « harder, better, faster, stronger », soit + 20 % à chaque mesure. Au bout de quatre, le robot vaut 2,07 fois le robot de départ. Prévoir le chemin du retour : − 52 %, pas − 80 %.",
        pastille: "1202 : Fibonacci, dans le Liber abaci, enseigne les intérêts aux marchands de Pise. Le signe % naît au XVᵉ siècle de « p cº », l'abréviation italienne de « per cento »." },
    ],

    balance: [
      { moule: "brique",
        resume: "x² = a : deux solutions si a > 0, √a et −√a ; une si a = 0 ; aucune si a < 0, un carré n'est jamais négatif. Une horizontale coupe la parabole 2, 1 ou 0 fois.",
        adresse: "La vitesse d'un objet lâché d'une hauteur h vaut √(2gh) : une seule réponse positive par hauteur, la racine négative n'est pas une vitesse.",
        formule: "x^2 = a",
        t: "Deux solutions, une ou zéro", c: "Résoudre x² = a", v: "defi",
        f: `<path class="e" d="M40 150H280M160 196V20"/>` + F.trace((t) => [160 + 30 * t, 150 - 13 * t * t], -3.1, 3.1, 40) + `<path class="m" d="M40 33H280M40 178H280"/>` +
          `<circle class="w" cx="70" cy="33" r="6"/><circle class="w" cx="250" cy="33" r="6"/><circle class="w" cx="160" cy="150" r="6"/>` +
          T(294, 38, "9", "s") + T(294, 183, "−4", "s") + T(70, 21, "−3", "s") + T(250, 21, "3", "s") + T(26, 38, "2", "s") + T(26, 155, "1", "s") + T(26, 183, "0", "s"),
        r: "L'équation x² = a a deux solutions quand a > 0, √a et −√a : x² = 9 donne 3 et −3, x² = 2 donne √2 et −√2. Une seule quand a = 0 : x = 0. Aucune quand a < 0 : un carré n'est jamais négatif. Sur la courbe de x², une droite horizontale coupe deux fois, touche une fois, ou passe en dessous.",
        p: "Trouve un nombre qui, multiplié par lui-même, donne 2. La calculatrice dit 1,414213562 ; vérifie en multipliant : 1,999999999. Ajoute des chiffres, recommence. Tu n'y arriveras jamais exactement, et pourtant √2 existe : c'est la diagonale du carré de côté 1.",
        pastille: "Vers 1800 av. J.-C., la tablette babylonienne YBC 7289 donne √2 avec six décimales justes. Comment ? On l'ignore : la « méthode de la moyenne » qu'on lui prête est une hypothèse.",
        pont: "Combien dure une chute de 44 m ? On résout un carré : t² = 2 × 44 ÷ 9,8, donc t ≈ 3 s. Et la solution négative ne sert à rien." },
    ],

    robot: [
      { moule: "brique",
        resume: "Un ensemble est un sac : x ∈ E, dedans. A ⊂ B : A est inclus dans B. A ∩ B : dans les deux ; A ∪ B : dans l'un ou l'autre. Les sacs se dessinent en ronds.",
        adresse: "Une recherche dans une base ou un moteur : « chat ET noir » est une intersection, « chat OU chien » une réunion, « SAUF » un complémentaire.",
        formule: "A \\cap B \\qquad A \\cup B",
        t: "Dedans ou dehors", c: "Utiliser les ensembles : appartenir, être inclus, intersection, réunion", v: "voix",
        f: `<rect class="w" x="20" y="20" width="280" height="160" rx="8"/>` + `<circle class="w" cx="125" cy="100" r="62"/><circle class="w" cx="195" cy="100" r="62"/>` +
          `<path class="f" d="M160 48.8A62 62 0 0 1 160 151.2A62 62 0 0 1 160 48.8Z"/>` + T(96, 108, "A", "G") + T(226, 108, "B", "G") + T(160, 108, "∩", "G W") + T(40, 46, "E", "s"),
        r: "Un ensemble est un sac d'éléments : x ∈ E, x est dedans. A ⊂ B : tout élément de A est dans B, A est inclus dans B. A ∩ B, l'intersection : ce qui est dans les deux. A ∪ B, la réunion : ce qui est dans l'un ou l'autre, ou les deux. Le complémentaire de A dans E : ce qui est dans E sans être dans A. Les sacs se dessinent : des ronds qui se chevauchent.",
        p: "« Je suis l'intersection. On me croit petite : je suis seulement exigeante. Pour entrer chez moi, il faut faire du foot ET de la musique. Mon cousin la réunion est moins difficile : le foot ou la musique, et il prend même ceux qui font les deux. »",
        pastille: "1880 : John Venn dessine ses ronds qui se chevauchent pour montrer les zones d'un raisonnement ; Euler le faisait en 1768 pour une princesse d'Allemagne. 1874 : Cantor fonde les ensembles." },

      { moule: "brique",
        resume: "« Pour tout » demande une démonstration et tombe d'un seul contre-exemple ; « il existe » se prouve d'un seul exemple. Un million d'essais ne prouvent rien.",
        adresse: "Les tests d'un logiciel vérifient des exemples ; la preuve formelle établit un « pour tout » : ainsi fut vérifié le pilotage de la ligne 14.",
        t: "Pour tous, ou pour un seul", c: "Distinguer « pour tout » et « il existe », prouver et réfuter", v: "pique", ref: "Chuck Norris",
        // À gauche, « pour tout » : 2, 4, 6, 8… et le 6 qui le démolit. À droite, « il existe » : le 8 qui le prouve.
        f: `<path class="t" d="M160 24V176"/>` + T(80, 70, "∀", "X") + T(240, 70, "∃", "X") +
          T(38, 132, "2", "G") + T(66, 132, "4", "G") + T(94, 132, "6", "G") + T(122, 132, "8", "G") + `<path class="a" d="M82 110L106 140M106 110L82 140"/>` +
          T(240, 132, "8", "G") + `<circle class="m" cx="240" cy="122" r="22"/>`,
        r: "« Pour tout x » (∀) affirme quelque chose de chaque élément : pour le prouver, il faut un raisonnement ; pour le réfuter, un seul contre-exemple suffit. « Il existe x » (∃) affirme qu'au moins un élément convient : un seul exemple le prouve ; le réfuter demande de montrer qu'aucun ne marche. Un million d'essais ne prouvent pas un « pour tout ».",
        p: "« Quelqu'un a compté jusqu'à l'infini : Chuck Norris, deux fois. » C'est un « il existe » : un seul exemple suffit, encore faut-il qu'il soit vrai. « Tous les nombres pairs sont divisibles par 4 » est un « pour tout » : le 6 le démolit tout seul, sans avoir compté jusqu'à l'infini.",
        pastille: "1879 : Frege invente, dans la Begriffsschrift, la première écriture du « pour tout ». Le signe ∃ est de Peano (1897), le signe ∀ de Gentzen (1935).",
        pont: "Un million d'essais ne font pas une preuve : « pour tout » demande une démonstration, « il existe » se contente d'un exemple." },
    ],
  });
}

rangerAuLycee(LYCEE_3);
