// Les cartes du lycée, lot 7 : six talons de seconde en maths reçoivent leur étape (14 décembre 2026), chacune au bout de
// son île : La balance 10 et 11 (isoler une lettre, multiplier une inégalité), Géants et minuscules 10 (les chiffres
// significatifs), Le sondage 10 (la moyenne pondérée), Le robot 13 (la disjonction des cas), La carte au trésor 13 (le
// déterminant). Règles de CARTES-POKEMON.md, comme lycee-1.js. Les formes d'humour : sur chaque île, une forme que les
// cartes du lycée n'ont pas encore prise (La balance avait defi : chiffre et absurde ; Le sondage n'avait plus que question de libre, sur ses neuf cartes : question ;
// Le robot avait voix et pique : defi ; La carte au trésor avait voix, annonce et pique : absurde ; Géants et minuscules
// n'avait pas de carte du lycée : question). Aucune ref, aucun pont : la pastille seule.
// Les nombres sont recalculés : 12 = 4 × 3 et 3 = 12 ÷ 4 ; −2 × 2 = −4 > −2 × 5 = −10 ; 3 + 10/71 ≈ 3,1408 et 3 + 1/7 ≈ 3,1429 ;
// (2 × 16 + 10 + 7) ÷ 4 = 12,25 ; 3 × 2 − 1 × 5 = 1 et 3 × 2 − 1 × 6 = 0.
// LES PASTILLES SONT RECOUPÉES (14 décembre 2026) :
//   Ohm, Die galvanische Kette, Berlin, 1827, sa démission de Cologne et la médaille Copley de 1841 (MacTutor, « Georg Simon
//   Ohm ») ; Harriot, Artis analyticae praxis, Londres, 1631, dix ans après sa mort, les signes < et > ; Bouguer, 1734, le
//   signe « inférieur ou égal » (F. Cajori, A History of Mathematical Notations) ; Archimède, De la mesure du
//   cercle, le polygone de 96 côtés et 3 + 10/71 < π < 3 + 1/7 ; Laspeyres, « Die Berechnung einer mittleren
//   Warenpreissteigerung », Jahrbücher für Nationalökonomie und Statistik, 1871 (Organisation internationale du travail,
//   manuel de l'indice des prix, chapitre 15) ; Appel et Haken, 1976, 1 936 configurations et 1 200 heures de calcul
//   (MacTutor, « The four colour theorem ») ; Seki Takakazu, 1683, Leibniz, 1693, Gauss, Disquisitiones arithmeticae, 1801,
//   Cauchy, 1812 (MacTutor, « Matrices and determinants »).
// LE MOULE DE LA BRIQUE (tranche M4e, 17 décembre 2026, PROCHAINE-TRANCHE.md de 12 h 10, § 2) : les cartes de ce lot
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.2, ses formules), et leurs dessins au CRAN 3 :
// ni fond, ni ombre, ni reflet, ni voile, ni couleur écrite à la main ; deux couleurs, l'encre et celle de l'île ; la mesure
// en pointillé violet (classe m) ; un mot au plus par étiquette. Le sujet de chaque dessin ne change pas.
const LYCEE_7 = {};
{
  // Une case de chiffre, 26 sur 34 : à la couleur de l'île si le chiffre compte (M4e : en pâle, son chiffre blanc ne se lisait pas).
  const caseDeChiffre = (x, chiffre, compte) => `<rect class="${compte ? "f" : "w"}" x="${x}" y="70" width="26" height="34" rx="3"/>` + T(x + 13, 95, chiffre, compte ? "s W" : "s");
  const CHIFFRES_DE_PI = ["3", "1", "4", "1", "5", "9", "2", "6"];
  // La règle des notes : x = 30 + 13 × note.
  const note = (n) => 30 + 13 * n;
  const jeton = (n, etage, cls) => `<rect class="${cls}" x="${note(n) - 8}" y="${126 - 14 * etage}" width="16" height="12" rx="2"/>`;
  // Le repère du déterminant : l'origine en (40 ; 170), 20 points par unité.
  const R = ([x, y]) => [40 + 20 * x, 170 - 20 * y];
  const [ux, uy] = R([3, 1]), [vx, vy] = R([5, 2]), [wx, wy] = R([8, 3]);
  let grille = "";
  for (let x = 40; x <= 220; x += 20) grille += `M${x} 70V170`;
  for (let y = 70; y <= 170; y += 20) grille += `M40 ${y}H220`;

  Object.assign(LYCEE_7, {
    balance: [
      { t: "Changer de vedette", c: "Exprimer une lettre en fonction des autres", v: "chiffre",
        moule: "brique",
        resume: "Isoler une lettre, c'est la laisser seule d'un côté du signe égal, en faisant la même chose des deux côtés. De U = R × I, diviser par R donne I = U ÷ R.",
        adresse: "Un tableur qui calcule la mensualité d'un prêt isole l'inconnue dans la formule ; tu changes le taux, il en déduit le reste.",
        f: T(105, 62, "U = R × I", "G") + F.fl(105, 80, 105, 122, true) + T(140, 106, "÷ R", "s") + T(105, 160, "I = U ÷ R", "G") +
          T(250, 62, "12 = 4 × 3", "s") + T(250, 106, "÷ 4", "s") + T(250, 160, "3 = 12 ÷ 4", "s"),
        r: "Isoler une lettre, c'est la laisser seule d'un côté du signe égal, en faisant la même chose des deux côtés. De U = R × I, on divise les deux côtés par R : U ÷ R = I, donc I = U ÷ R. De même, d = v × t donne t = d ÷ v. On vérifie avec des nombres : 12 = 4 × 3, et 3 = 12 ÷ 4.",
        p: "Une formule apprise, trois formules sues : de U = R × I sortent I = U ÷ R et R = U ÷ I, en une ligne chacune. Les physiciens retiennent une formule sur trois. Les deux autres, ils les fabriquent en dix secondes.",
        pastille: "1827 : Georg Ohm publie sa loi à Berlin. Elle est si mal reçue qu'il quitte son poste de professeur à Cologne ; Londres lui remet la médaille Copley en 1841." },
      { t: "Le sens qui se retourne", c: "Additionner, multiplier une inégalité selon le signe du nombre", v: "absurde",
        moule: "brique",
        resume: "On garde le sens d'une inégalité en ajoutant un nombre, ou en multipliant par un nombre positif. Par un nombre négatif, le sens se retourne : −2 × 2 > −2 × 5.",
        adresse: "Un solveur d'inéquations, dans un logiciel de calcul, applique cette règle : multiplier les deux côtés par un négatif retourne le signe, sinon le résultat est faux.",
        f: `<path class="e" d="M20 64H300M20 140H300M160 58V70M160 134V146"/>` + `<path class="d" d="M184 64L112 140M220 64L40 140"/>` +
          F.ronds([[184, 64], [112, 140]], 7, "w") + F.ronds([[220, 64], [40, 140]], 7, "o") +
          T(184, 46, "2", "s") + T(220, 46, "5", "s") + T(160, 88, "0", "s") + T(112, 166, "−4", "s") + T(40, 166, "−10", "s") +
          T(66, 40, "2 < 5") + T(268, 104, "× (−2)", "X") + T(236, 190, "−4 > −10"),
        r: "On peut ajouter un même nombre aux deux côtés d'une inégalité, ou les multiplier par un même nombre positif : le sens reste. Les multiplier par un nombre négatif retourne le sens : 2 < 5, mais −2 × 2 = −4 est plus grand que −2 × 5 = −10. Diviser par un négatif le retourne aussi.",
        p: "Deux amis ont 2 € et 5 €. Ils les changent en dettes : −2 € et −5 €. Celui qui était le plus pauvre devient le moins endetté, donc le plus riche des deux. Multiplier par −1, c'est retourner tout le classement.",
        pastille: "1631 : dix ans après la mort de Thomas Harriot paraît son livre d'algèbre, avec deux signes neufs, < et >. Le signe « inférieur ou égal » attendra 1734 et Pierre Bouguer." },
    ],
    geants: [
      { t: "Les chiffres qui comptent", c: "Arrondir avec un nombre de chiffres significatifs adapté, encadrer", v: "question",
        moule: "brique",
        resume: "Les chiffres significatifs sont ceux écrits à partir du premier non nul : 0,0734 en a trois. Un résultat n'est pas plus précis que la moins précise des mesures.",
        adresse: "Une balance de cuisine donne trois chiffres ; annoncer un gâteau à 253,7 g après l'avoir pesé à 254 g invente une précision qu'elle n'a pas.",
        f: T(36, 50, "π =", "s") + CHIFFRES_DE_PI.map((c, i) => caseDeChiffre(30 + 32 * i + (i > 0 ? 10 : 0), c, i < 3)).join("") + T(64, 102, ",", "G") +
          T(300, 96, "…", "s") + T(160, 150, "π ≈ 3,14", "G") + T(160, 186, "3,14 ≤ π < 3,15", "s"),
        r: "Les chiffres significatifs d'un nombre sont ceux qu'on écrit à partir du premier qui n'est pas zéro : 0,0734 en a trois. Arrondir à 3 chiffres, c'est garder le nombre le plus proche : π ≈ 3,14. Encadrer au même pas : 3,14 ≤ π < 3,15. Un résultat n'a pas plus de chiffres sûrs que les mesures qui l'ont donné.",
        p: "Ta calculatrice affiche 3,333333333 pour 10 ÷ 3. Mais si ton 10 était une longueur mesurée à la règle, 10,0 cm au millimètre près, combien de ces chiffres sont vrais ? Trois, au plus. Les autres, ta calculatrice les invente.",
        pastille: "Vers 250 av. J.-C., Archimède encadre π avec un polygone de 96 côtés : entre 3 + 10/71 et 3 + 1/7, soit entre 3,1408 et 3,1429. Deux décimales sûres : 3,14." },
    ],
    sondage: [
      { t: "Les notes qui pèsent plus", c: "Calculer une moyenne pondérée, utiliser la linéarité de la moyenne", v: "question",
        moule: "brique",
        resume: "Dans une moyenne pondérée, chaque valeur compte autant de fois que son coefficient, et l'on divise par la somme des coefficients : (2×16 + 10 + 7) ÷ 4 = 12,25.",
        adresse: "La note du bac est une moyenne pondérée : chaque épreuve a son coefficient, et les matières à gros coefficient pèsent plus dans le total.",
        formule: "\\bar{x} = \\dfrac{\\sum n_i x_i}{\\sum n_i}",
        f: T(160, 40, "(2 × 16 + 10 + 7) ÷ 4 = 12,25", "s") + jeton(16, 0, "o") + jeton(16, 1, "o") + jeton(10, 0, "w") + jeton(7, 0, "w") +
          `<rect class="g" x="30" y="140" width="260" height="8"/>` + `<path class="h" d="M${note(12.25)} 149L${note(12.25) - 10} 170H${note(12.25) + 10}Z"/>` +
          T(note(7), 190, "7", "s") + T(note(10), 190, "10", "s") + T(note(16), 190, "16", "s") + T(note(12.25), 104, "12,25", "s") + T(268, 104, "coef 2", "s"),
        r: "Dans une moyenne pondérée, chaque valeur compte autant de fois que son coefficient, et l'on divise par la somme des coefficients : (2 × 16 + 10 + 7) ÷ (2 + 1 + 1) = 49 ÷ 4 = 12,25. Si l'on ajoute 2 points à chaque note, la moyenne gagne 2 points ; si on les double, elle double : la moyenne est linéaire.",
        p: "Comment ta moyenne peut-elle monter sans qu'une seule note change ? Par les coefficients. 16 en maths, coefficient 2, puis 10 et 7 : 12,25 au lieu de 11. Et si les maths passaient au coefficient 5, jusqu'où monterait-elle ?",
        pastille: "1871 : l'économiste Étienne Laspeyres mesure la hausse des prix par une moyenne pondérée : chaque produit y compte selon ce qu'on en achète. L'inflation se calcule encore ainsi." },
    ],
    robot: [
      { t: "Un cas, puis l'autre", c: "Raisonner par disjonction des cas", v: "defi",
        moule: "brique",
        resume: "Pour prouver une propriété pour tous les entiers, on les range en cas qui n'oublient personne et on la prouve dans chacun : n(n+1) est pair, que n soit pair ou impair.",
        adresse: "Un programme qui doit traiter toutes les entrées sans faute se teste de même : vide, négatif, zéro, très grand — on couvre les cas pour n'en oublier aucun.",
        f: T(160, 38, "n(n + 1)", "G") + `<rect class="w" x="20" y="58" width="130" height="96" rx="6"/><rect class="w" x="170" y="58" width="130" height="96" rx="6"/>` +
          T(85, 84, "n pair", "s") + T(85, 114, "n = 2k", "s") + T(85, 138, "→ pair", "s") +
          T(235, 84, "n impair", "s") + T(235, 114, "n + 1 = 2k", "s") + T(235, 138, "→ pair", "s") + T(160, 184, "∀ n ∈ ℕ", "s"),
        r: "Pour prouver qu'une propriété vaut pour tous les entiers, on les range en cas qui n'oublient personne, et on la prouve dans chacun. n × (n + 1) est pair : si n est pair, le produit l'est ; si n est impair, n + 1 est pair, et le produit aussi. Aucun entier n'échappe aux deux cas.",
        p: "Défi : prouve qu'un carré ne finit jamais par 2, 3, 7 ou 8. Indice : le dernier chiffre d'un carré ne dépend que du dernier chiffre du nombre. Dix cas, de 0 × 0 à 9 × 9, et pas un de plus. Tu as cinq minutes.",
        pastille: "1976 : Appel et Haken prouvent que quatre couleurs suffisent à colorier toute carte. Leur preuve est une disjonction des cas : 1 936 cas, vérifiés en 1 200 heures d'ordinateur." },
    ],
    tresor: [
      { t: "Le parallélogramme écrasé", c: "Calculer le déterminant de deux vecteurs, tester leur colinéarité", v: "absurde",
        moule: "brique",
        resume: "Le déterminant de u(a ; b) et v(c ; d) vaut ad − bc. Sa valeur absolue est l'aire du parallélogramme qu'ils tendent ; nul, les vecteurs sont colinéaires, écrasés.",
        adresse: "Un logiciel de dessin calcule l'aire d'un triangle par un déterminant ; nul, les trois points sont alignés et il n'y a pas de triangle.",
        formule: "\\det(\\vec u, \\vec v) = ad - bc",
        f: `<path class="q" d="${grille}"/>` + `<path class="f" d="M40 170L${ux} ${uy}L${wx} ${wy}L${vx} ${vy}Z"/>` +
          F.fl(40, 170, ux, uy, true) + F.fl(40, 170, vx, vy) + T(84, 176, "u", "s") + T(76, 140, "v", "s") +
          T(248, 62, "det = 3 × 2 − 1 × 5", "s") + T(248, 86, "= 1 carreau", "s") + T(248, 140, "v (6 ; 2) :", "s") + T(248, 164, "det = 0", "s"),
        r: "Le déterminant de u (a ; b) et v (c ; d) vaut ad − bc. Sa valeur absolue est l'aire du parallélogramme que tendent u et v, en carreaux du repère. Il vaut 0 exactement quand u et v sont colinéaires : le parallélogramme s'écrase. Pour u (3 ; 1) et v (6 ; 2) : 3 × 2 − 1 × 6 = 0.",
        p: "Un parallélogramme d'aire zéro, ça existe : il est tout plat, ses quatre sommets sur une même droite. Les mathématiciens l'adorent. C'est lui qui crie, chaque fois, que deux vecteurs sont parallèles.",
        pastille: "1683 : au Japon, Seki Takakazu calcule des déterminants pour résoudre des systèmes ; Leibniz les retrouve en 1693. Le mot vient de Gauss, en 1801, et son sens actuel de Cauchy, en 1812." },
    ],
  });
}
rangerAuLycee(LYCEE_7);
