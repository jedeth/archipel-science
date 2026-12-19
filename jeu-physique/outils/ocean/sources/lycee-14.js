// Les cartes de la première, lot 14 : l'algèbre et les probabilités (19 décembre 2026, tranche P3 de PREMIERE.md). Sept
// cartes, directement au moule de la brique :
//   Les escaliers 9 (la suite définie par récurrence) ; La boule de neige 5 (la fonction exponentielle) ;
//   La balance 9 (la somme et le produit des racines) ; La carte au trésor 8 et 9 (le produit scalaire, l'équation du cercle) ;
//   Les dés 7 et 10 (les probabilités conditionnelles, l'espérance et l'écart-type).
// PAS DE BRIEF DE CLAUDE.AI pour P3 : Jérôme a dit « lance le contenu (P3, P5) ». Tout le texte des cartes est donc de Claude
// Code, à relire (journal 2026-12-19-premiere-p3.md) : le résumé, l'adresse, la règle, la formule, la pastille, la compétence,
// la forme d'humour et sa phrase. Deux phrases viennent de l'ébauche (humour.js) : celle de tresor8, telle quelle, et l'anecdote
// des trois portes (des7), récrite au chiffre parce que la forme « histoire » est déjà prise au lycée sur Les dés (des11). Le
// dessin de tresor8 est celui de l'ébauche (iles-maths.js), qui tient déjà au cran 3. Aucune ref.
// LES FORMES, différentes de celles déjà prises au lycée dans chaque île : Les escaliers n'avaient aucune carte du lycée
//   (escaliers9 : question) ; La boule de neige non plus (boule5 : chiffre) ; La balance avait defi, chiffre, absurde (balance9 :
//   pince) ; La carte au trésor avait voix, annonce, pique, absurde (tresor8 : question, tresor9 : defi) ; Les dés avaient
//   histoire (des7 : chiffre, des10 : pique).
// LES PASTILLES, de faits connus, que claude.ai et Jérôme recouperont : Héron d'Alexandrie, Metrica, Ier siècle, la racine de 720
//   par la moyenne répétée ; Euler, Institutionum calculi integralis, tome I, 1768, la méthode qui porte son nom ; Viète, De
//   aequationum recognitione et emendatione, publié en 1615 par Alexander Anderson (Viète est mort en 1603) ; Gibbs, Elements of
//   Vector Analysis, imprimé pour ses étudiants de Yale en 1881 et 1884, le point du « direct product » ; Descartes, La Géométrie,
//   1637, les inconnues x, y, z ; Bayes (mort en 1761), An Essay towards solving a Problem in the Doctrine of Chances, lu par
//   Richard Price à la Royal Society le 23 décembre 1763 ; Huygens, De ratiociniis in ludo aleae, 1657, traduit en latin par
//   van Schooten, qui écrit « expectatio ».
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; la mesure en pointillé violet (classe m) ; un mot au plus par étiquette.
const LYCEE_14 = {};
{
  // Les marches de la recette u ÷ 2 + 3, parties de 100 : un pas de 30 en largeur par rang, la hauteur à 1,4 pixel par unité.
  const Y9 = (v) => r1(175 - 1.4 * v);
  const marches = [100];
  for (let i = 0; i < 8; i++) marches.push(marches[i] / 2 + 3);
  const escalier = marches.map((v, i) => (i === 0 ? `M30 ${Y9(v)}` : `V${Y9(v)}`) + `H${30 + 30 * (i + 1)}`).join("");

  // L'exponentielle de 0 à 2 : 100 pixels par unité en largeur, 20 en hauteur.
  const Xe = (x) => r1(40 + 100 * x), Ye = (y) => r1(180 - 20 * y);

  // Le produit x (10 − x) : 24 pixels par unité en largeur, 6,4 par unité de produit en hauteur.
  const Xp = (x) => r1(40 + 24 * x), Yp = (p) => r1(180 - 6.4 * p);

  Object.assign(LYCEE_14, {
    escaliers: [
      { t: "La recette du suivant", c: "Calculer les termes d'une suite définie par récurrence, repérer un point fixe", v: "question",
        moule: "brique",
        resume: "Une suite peut se donner par une recette : chaque terme se calcule avec le précédent, uₙ₊₁ = f(uₙ). Un point fixe de f attire l'escalier, ou le repousse.",
        adresse: "Un prêt immobilier se calcule mois après mois : ce qui reste dû égale ce qui restait, plus les intérêts, moins la mensualité.",
        formule: "u_{n+1} = f(u_n)",
        // L'escalier de u ÷ 2 + 3 parti de 100 : chaque marche plus courte que la précédente, tassée contre la mesure du 6.
        f: `<path class="e" d="M30 20V180H304"/>` + `<path class="m" d="M30 ${Y9(6)}H304"/>` + `<path class="a" d="${escalier}"/>` +
          F.ronds(marches.slice(0, 4).map((v, i) => [30 + 30 * i, Y9(v)]), 5, "f") +
          T(62, 34, "100", "s") + T(14, Y9(6) + 6, "6", "s") + T(236, 74, "÷ 2 + 3", "s"),
        r: "Une suite définie par récurrence est donnée par son premier terme u₀ et une relation uₙ₊₁ = f(uₙ) : chaque terme se calcule avec le précédent. Si la suite converge vers ℓ et que f est continue, alors f(ℓ) = ℓ : ℓ est un point fixe. Un point fixe ne suffit pas : la recette doit en rapprocher.",
        p: "Coupe en deux, ajoute 3, recommence. De 100 comme de 0, on finit sur 6. Et si l'on partait d'un milliard ?",
        pastille: "Au Ier siècle, Héron d'Alexandrie calcule √720 en répétant une recette : la moyenne d'un nombre et de 720 divisé par ce nombre. À chaque tour, on s'approche davantage." },
    ],

    boule: [
      { t: "La courbe qui est sa propre pente", c: "Connaître la fonction exponentielle : sa propre dérivée, qui vaut 1 en 0", v: "chiffre",
        moule: "brique",
        resume: "Une seule fonction vaut 1 en 0 et monte partout aussi fort qu'elle est haute : l'exponentielle. Elle est sa propre dérivée, et grimpe de plus en plus vite.",
        adresse: "Une culture de bactéries bien nourrie croît comme l'exponentielle : plus il y en a, plus il en naît, et la courbe s'envole.",
        formule: "\\exp' = \\exp,\\quad \\exp(0) = 1",
        // La courbe de eˣ de 0 à 2 ; en x = 1, sa hauteur e (mesurée) et sa pente e (le triangle d'un pas de 1).
        f: `<path class="e" d="M40 20V180H300"/>` + F.trace((x) => [Xe(x), Ye(Math.exp(x))], 0, 2, 40, "a") +
          `<path class="t" d="M${Xe(0.6)} ${Ye(Math.E * 0.6)}L${Xe(2.1)} ${Ye(Math.E * 2.1)}"/>` +
          `<path class="m" d="M${Xe(1)} 180V${Ye(Math.E)}H${Xe(2)}V${Ye(2 * Math.E)}"/>` +
          F.ronds([[Xe(0), Ye(1)]], 5, "f") + F.ronds([[Xe(1), Ye(Math.E)]], 7, "f") +
          T(26, Ye(1) + 6, "1", "s") + T(Xe(1) - 14, 160, "e", "s") + T(Xe(1.5), Ye(Math.E) + 20, "1", "s") + T(Xe(2) + 14, Ye(1.5 * Math.E) + 6, "e", "s"),
        r: "La fonction exponentielle est l'unique fonction dérivable sur ℝ telle que exp′ = exp et exp(0) = 1. On la note eˣ, avec e = exp(1) ≈ 2,718. Elle est strictement positive et croissante, et elle change les sommes en produits : exp(a + b) = exp(a) × exp(b).",
        p: "En x = 10, la courbe vaut déjà plus de 22 000 ; en x = 20, près de 500 millions. Partie de 1, elle n'a fait que suivre sa pente.",
        pastille: "1768 : dans ses Institutions de calcul intégral, Euler trace une courbe pas à pas en suivant sa pente. La méthode porte son nom ; les ordinateurs s'en servent encore." },
    ],

    balance: [
      { t: "La somme et le produit", c: "Trouver deux nombres connaissant leur somme et leur produit", v: "pince",
        moule: "brique",
        resume: "Deux nombres de somme S et de produit P sont les solutions de X² − SX + P = 0. Plus besoin de tâtonner : le discriminant les trouve, ou dit qu'il n'y en a pas.",
        adresse: "Un automaticien juge la stabilité d'un drone par deux racines : il suffit que leur somme soit négative et leur produit positif.",
        formule: "X^2 - SX + P = 0",
        // La courbe du produit x (10 − x), la droite du 21 qu'elle coupe en 3 et en 7.
        f: `<path class="e" d="M40 180H292M40 180V14"/>` + F.trace((x) => [Xp(x), Yp(x * (10 - x))], 0, 10, 40, "a") +
          `<path class="m" d="M40 ${Yp(21)}H292"/>` + `<path class="d" d="M${Xp(3)} ${Yp(21)}V180M${Xp(7)} ${Yp(21)}V180"/>` +
          F.ronds([[Xp(3), Yp(21)], [Xp(7), Yp(21)]], 7, "f") +
          T(Xp(3), 198, "3", "s") + T(Xp(7), 198, "7", "s") + T(26, Yp(21) + 6, "21", "s"),
        r: "Si un trinôme ax² + bx + c a deux racines x₁ et x₂, leur somme vaut −b ÷ a et leur produit c ÷ a. Réciproquement, deux nombres de somme S et de produit P sont les solutions de X² − SX + P = 0 : ils existent si et seulement si S² − 4P ≥ 0.",
        p: "On t'a donné la somme et le produit. Tu tâtonnes encore ? Le discriminant, lui, a déjà fini.",
        pastille: "1615 : douze ans après la mort de François Viète paraît son traité des équations, qui relie les racines aux coefficients. Au second degré : leur somme et leur produit." },
    ],

    tresor: [
      { t: "L'équerre invisible", c: "Tester un angle droit par le produit scalaire", v: "question",
        moule: "brique",
        resume: "Le produit scalaire de deux flèches se calcule avec leurs coordonnées : xx′ + yy′. Nul, l'angle est droit. C'est une équerre faite d'un calcul.",
        adresse: "Un jeu vidéo éclaire chaque face d'un décor par un produit scalaire : tournée vers la lampe, elle brille ; de biais, elle s'assombrit.",
        formule: "\\vec u \\cdot \\vec v = xx' + yy'",
        // Le dessin de l'ébauche : u = (2 ; 1) et v = (−1 ; 2), l'angle droit marqué, le calcul qui tombe sur zéro.
        f: F.fl(140, 140, 220, 100) + F.fl(140, 140, 100, 60, true) + `<path class="e" d="M152.5 133.7L146.3 121.2L133.7 127.5"/>` +
          T(256, 92, "(2 ; 1)") + T(76, 42, "(−1 ; 2)") + T(160, 186, "2 × (−1) + 1 × 2 = 0", "s"),
        r: "Dans un repère orthonormé, le produit scalaire de u(x ; y) et v(x′ ; y′) est le nombre u · v = xx′ + yy′. Il vaut aussi ‖u‖ × ‖v‖ × cos θ, où θ est l'angle entre les deux flèches. u et v sont orthogonaux si et seulement si u · v = 0.",
        p: "Deux flèches sont perpendiculaires quand ce petit calcul tombe sur zéro. Et quand il tombe sur autre chose, que mesure-t-il ?",
        pastille: "1881 : à Yale, Josiah Willard Gibbs fait imprimer pour ses étudiants un cours d'analyse vectorielle. Il y écrit le produit scalaire avec un point, u · v, comme aujourd'hui." },

      { t: "Le rond sur la carte", c: "Écrire et lire l'équation d'un cercle", v: "defi",
        moule: "brique",
        resume: "Un cercle, c'est tous les points à la même distance du centre. Par Pythagore, cette distance s'écrit avec x et y : (x − a)² + (y − b)² = r².",
        adresse: "Un téléphone sans GPS se situe par ses antennes : à chaque distance mesurée correspond un cercle, et il est au croisement.",
        formule: "(x-a)^2 + (y-b)^2 = r^2",
        // Le cercle de centre Ω et de rayon 5 ; le point M à 4 vers l'est et 3 vers le nord, le triangle de Pythagore mesuré.
        f: `<circle class="e" style="fill:none" cx="130" cy="110" r="75"/>` + `<path class="m" d="M130 110H190V65"/>` + `<path class="a" d="M130 110L190 65"/>` +
          F.ronds([[130, 110]], 5, "n") + F.ronds([[190, 65]], 7, "f") +
          T(160, 130, "4", "s") + T(206, 94, "3", "s") + T(150, 78, "5", "s") + T(116, 130, "Ω", "s") + T(206, 56, "M", "s"),
        r: "Dans un repère orthonormé, le cercle de centre Ω(a ; b) et de rayon r est l'ensemble des points M(x ; y) tels que ΩM = r, soit (x − a)² + (y − b)² = r². Le point M est dans le disque si (x − a)² + (y − b)² < r², dehors si c'est plus grand.",
        p: "Attache une ficelle de 1 m à un piquet et trace un rond au sol en la gardant tendue. Puis, du piquet, fais 60 cm vers l'est et 80 cm vers le nord : tu tombes pile sur le trait.",
        pastille: "1637 : dans La Géométrie, Descartes décrit les courbes par des équations entre deux longueurs, qu'il nomme x et y. Un cercle n'est plus un tracé au compas, mais une relation." },
    ],

    des: [
      { t: "Les trois portes", c: "Réviser une probabilité avec une information, sur un arbre", v: "chiffre",
        moule: "brique",
        resume: "Une information change les chances : la probabilité de B sachant A ne compte que les cas où A est arrivé. Aux trois portes, changer gagne deux fois sur trois.",
        adresse: "Un médecin lit un test positif avec ces calculs : sachant le test positif, la chance d'être malade dépend aussi de la maladie elle-même.",
        formule: "P_A(B) = \\dfrac{P(A \\cap B)}{P(A)}",
        // Trois portes : celle qu'on a choisie (⅓), celle qui reste (⅔), celle que le meneur a ouverte, vide (0).
        f: `<rect class="g" x="36" y="26" width="72" height="118" rx="5"/><rect class="f" x="124" y="26" width="72" height="118" rx="5"/><rect class="w" x="212" y="26" width="72" height="118" rx="5"/>` +
          F.ronds([[98, 90], [186, 90]], 4, "n") + T(72, 96, "toi", "s") + T(248, 96, "vide", "s") +
          T(72, 180, "⅓") + T(160, 180, "⅔") + T(248, 180, "0"),
        r: "La probabilité de B sachant A, notée P_A(B), vaut P(A ∩ B) ÷ P(A), avec P(A) ≠ 0 : on ne compte que parmi les cas où A s'est produit. Sur un arbre, on multiplie le long d'une branche, P(A ∩ B) = P(A) × P_A(B), et on ajoute les branches qui mènent au même résultat.",
        p: "Dix mille lettres : c'est ce qu'a reçu en 1990 la chroniqueuse américaine qui conseillait de changer de porte. Près de mille venaient de docteurs, sûrs qu'elle se trompait. Elle avait raison.",
        pastille: "1763 : deux ans après la mort de Thomas Bayes, son ami Richard Price fait lire son essai à la Royal Society. On y révise une probabilité quand une information arrive." },

      { t: "Le jeu qui rapporte", c: "Calculer l'espérance et l'écart-type d'un gain", v: "pique",
        moule: "brique",
        resume: "L'espérance d'un gain est la moyenne des gains pesés par leurs probabilités : ce qu'une partie rapporte à la longue. L'écart-type dit de combien on s'en écarte.",
        adresse: "Une assurance fixe le prix d'un contrat par l'espérance : la somme moyenne qu'elle versera par client, plus de quoi payer ses frais.",
        formule: "E(X) = \\sum x_i\\,p_i",
        // Le dé tombé sur 6 ; le gain du joueur, qui saute, puis suit la droite de l'espérance, en descente.
        f: `<rect class="w" x="24" y="22" width="48" height="48" rx="7"/>` + F.ronds([[36, 34], [36, 46], [36, 58], [60, 34], [60, 46], [60, 58]], 3.5, "n") +
          `<path class="e" d="M90 100H304M90 30V180"/>` + `<path class="m" d="M90 100L304 150"/>` +
          `<path class="a" d="M90 100L104 108L116 88L130 96L144 104L154 84L168 96L184 106L198 112L210 94L224 106L240 118L254 102L268 122L286 128L304 134"/>` +
          T(270, 176, "E = −⅙", "s"),
        r: "Une variable aléatoire X prend les valeurs x₁, …, xₙ avec les probabilités p₁, …, pₙ. Son espérance E(X) = x₁p₁ + … + xₙpₙ est la moyenne des valeurs pesées par leurs chances. La variance V(X) = E((X − E(X))²) mesure la dispersion, et l'écart-type vaut σ = √V(X).",
        p: "Le forain n'a jamais lancé un dé de sa vie. Il n'en a pas besoin : l'espérance travaille pour lui, partie après partie.",
        pastille: "1657 : Christiaan Huygens publie le premier traité de calcul des chances. La valeur d'un jeu y est la moyenne des gains pesés par leurs chances ; son traducteur latin écrit « expectatio »." },
    ],
  });
}

rangerAuLycee(LYCEE_14);
