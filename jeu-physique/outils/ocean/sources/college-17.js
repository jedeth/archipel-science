// Les cartes du collège, lot 17 : l'île neuve « La maquette » (14 décembre 2026), l'espace. Six cartes, une par
// étape : celle du « Dé à plat » est du primaire (niveau « P », comme les cartes de primaire-*.js), les cinq autres
// du collège. Aucune ref. Les nombres sont recalculés : les faces opposées d'un dé font 7 (1 et 6, 2 et 5, 3 et 4) ;
// le cube a onze patrons ; la mouche en (3 ; 1 ; 2) est dans la boîte de 5 sur 4 sur 3 ; un cornet de 3 cm de rayon et
// de 12 cm de côté se déplie en un secteur de 360 × 3 ÷ 12 = 90°, un quart de disque, dont l'arc vaut 2 × π × 3 ≈ 18,8 cm,
// le quart de 2 × π × 12 ; une tranche de boule à 10 de son centre, rayon 40, est un disque de rayon √(40² − 10²) ≈ 38,7.
const COLLEGE_17 = {};
{
  // Les points d'un dé, sur une face carrée de 40 de côté dont le coin haut-gauche est (x, y)
  const POINTS = {
    1: [[20, 20]], 2: [[10, 10], [30, 30]], 3: [[10, 10], [20, 20], [30, 30]], 4: [[10, 10], [30, 10], [10, 30], [30, 30]],
    5: [[10, 10], [30, 10], [20, 20], [10, 30], [30, 30]], 6: [[10, 10], [30, 10], [10, 20], [30, 20], [10, 30], [30, 30]],
  };
  const face = (x, y, n, cls) => `<rect class="${cls}" x="${x}" y="${y}" width="40" height="40"/>` + F.ronds(POINTS[n].map(([a, b]) => [x + a, y + b]), 4, "n");
  // La croix du dé : une rangée de quatre faces (1, 2, 6, 5), le 3 au-dessus du 2, le 4 en dessous. Le 1 et le 6, opposés, en couleur.
  const croix = face(24, 80, 1, "f") + face(64, 80, 2, "w") + face(104, 80, 6, "f") + face(144, 80, 5, "w") + face(64, 40, 3, "w") + face(64, 120, 4, "w");

  // La perspective cavalière : fuyantes à 45°, réduites de moitié. Une unité de profondeur avance de k vers la droite et monte de k.
  const k = (p) => r1(p * Math.SQRT1_2);

  // La mouche : unité 24 en long et en haut, 12 en profondeur (8,5 à droite et 8,5 vers le haut). Origine O = (60, 170).
  const O = [60, 170], u = 24, f = k(12);
  const pt = (x, y, z) => [r1(O[0] + u * x + f * y), r1(O[1] - u * z - f * y)];
  const seg = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  const A = pt(0, 0, 0), B = pt(5, 0, 0), C = pt(5, 4, 0), D = pt(0, 4, 0), E = pt(0, 0, 3), G = pt(5, 0, 3), H = pt(5, 4, 3), I = pt(0, 4, 3);
  const M = pt(3, 1, 2), M1 = pt(3, 0, 0), M2 = pt(3, 1, 0);

  // Le cornet : 12 de côté pour 3 de rayon, à l'échelle de 10 points par centimètre. Le quart de disque a son sommet en (172, 172).
  const S = [172, 172], g = 120, r = 30;
  const [ax, ay] = P.pt(S[0], S[1], g, 45), [cx, cy] = P.pt(S[0], S[1], g + r, 45);
  // Le cône du cornet, debout : 30 de rayon, sa hauteur √(120² − 30²) ≈ 116
  const hC = r1(Math.sqrt(g * g - r * r));

  // La tranche de la boule : à 10 au-dessus du centre d'une boule de rayon 40
  const rT = r1(Math.sqrt(40 * 40 - 10 * 10));

  Object.assign(COLLEGE_17, {
    maquette: [
      { t: "La boîte qui penche", c: "Dessiner un pavé en perspective cavalière", v: "absurde",
        f: P.fond() + `<path class="f" d="M40 80h120v80H40Z"/><path class="w" d="M40 80l${k(40)} ${-k(40)}h120l${-k(40)} ${k(40)}Z"/>` +
          `<path class="g" d="M160 80l${k(40)} ${-k(40)}v80l${-k(40)} ${k(40)}Z"/>` +
          `<path class="d" d="M${40 + k(40)} ${160 - k(40)}V${80 - k(40)}M${40 + k(40)} ${160 - k(40)}H${160 + k(40)}M${40 + k(40)} ${160 - k(40)}L40 160"/>` +
          T(100, 188, "vraie grandeur", "s") + T(258, 72, "fuyantes", "s") + T(258, 96, "à 45°, × 0,5", "s") + T(258, 150, "cachées", "s") + `<path class="d" d="M226 166H290"/>`,
        r: "En perspective cavalière, la face de devant garde sa vraie forme et sa vraie taille. Les arêtes qui s'enfoncent, les fuyantes, sont toutes parallèles, souvent à 45° et réduites de moitié. Les arêtes cachées se tracent en pointillés.",
        p: "Sur ton dessin, les faces du dessus et du côté ont perdu leurs angles droits, et leurs côtés ont rétréci de moitié. La boîte ne porte pas plainte : elle sait très bien qu'en vrai, elle est droite." },
      { t: "La mouche dans la boîte", c: "Se repérer dans un pavé droit", v: "question",
        f: P.fond() + `<path class="d" d="${seg(D, A)}${seg(D, C)}${seg(D, I)}"/>` +
          `<path class="a" d="M${A[0]} ${A[1]}L${M1[0]} ${M1[1]}L${M2[0]} ${M2[1]}L${M[0]} ${M[1]}"/>` +
          `<path class="e" d="${seg(A, B)}${seg(B, G)}${seg(G, E)}${seg(E, A)}${seg(B, C)}${seg(C, H)}${seg(H, I)}${seg(I, E)}${seg(G, H)}"/>` +
          `<ellipse class="w" cx="${M[0] - 7}" cy="${M[1] - 6}" rx="7" ry="4"/><ellipse class="w" cx="${M[0] + 7}" cy="${M[1] - 6}" rx="7" ry="4"/>` +
          `<circle class="n" cx="${M[0]}" cy="${M[1]}" r="6"/>` + T(48, 188, "O", "s") +
          T(268, 72, "3 en long", "s") + T(268, 98, "1 en large", "s") + T(268, 124, "2 en haut", "s") + T(160, 194, "(3 ; 1 ; 2)"),
        r: "Dans un pavé droit, un coin sert d'origine. Trois nombres situent un point : l'abscisse (en long), l'ordonnée (en large), l'altitude (en haut). La mouche en (3 ; 1 ; 2) est à 3 en long, 1 en large, 2 en hauteur.",
        p: "Un avion donne sa place avec trois nombres : latitude, longitude, altitude. Un sous-marin aussi, avec une altitude négative. Et toi, en ce moment, quels sont tes trois nombres dans ta chambre, en partant d'un coin du sol ?" },
      { t: "Le cornet déplié", c: "Construire le patron d'un cône et d'une pyramide", v: "chiffre",
        f: P.fond() + `<path class="f" d="M40 160L70 ${160 - hC}L100 160A30 9 0 0 1 40 160Z"/><path class="d" d="M40 160A30 9 0 0 1 100 160"/>` +
          F.fl(112, 110, 148, 110) + P.sect(S[0], S[1], g, 0, 90, "f") + `<circle class="w" cx="${cx}" cy="${cy}" r="${r}"/>` +
          `<path class="a" d="M${S[0]} ${S[1] - g}A${g} ${g} 0 0 1 ${S[0] + g} ${S[1]}"/>` + `<circle class="n" cx="${ax}" cy="${ay}" r="4"/>` +
          T(158, 118, "12", "s") + T(cx, cy + 6, "3", "s") + T(70, 192, "3 et 12", "s") + T(232, 194, "un quart de disque", "s"),
        r: "Le patron d'une pyramide : sa base, et un triangle par côté, qui se referment en un seul sommet. Celui d'un cône : un disque pour la base, et une part de disque pour le reste. L'arc de cette part a la longueur du tour de la base, 2 × π × r.",
        p: "Un cornet de 3 cm de rayon et de 12 cm de côté se déplie en un quart de disque, pile. Le rayon est le quart du côté, la part est le quart du disque. Le marchand de glaces n'a jamais eu besoin d'un rapporteur." },
      { t: "Trancher le fromage", c: "Reconnaître la section d'un solide par un plan", v: "pince",
        f: P.fond() + `<path class="o" d="M30 80h70v60H30Z"/>` +
          `<path class="e" d="M20 90h70v60H20ZM40 70h70v60M20 90l20-20M90 90l20-20M90 150l20-20"/>` +
          `<path class="w" d="M130 70V150A30 9 0 0 0 190 150V70Z"/><ellipse class="w" cx="160" cy="70" rx="30" ry="9"/><ellipse class="o" cx="160" cy="110" rx="30" ry="9"/>` +
          P.boule(260, 110, 40, "w") + `<ellipse class="o" cx="260" cy="100" rx="${rT}" ry="10"/>` +
          T(64, 186, "rectangle", "s") + T(160, 186, "disque", "s") + T(260, 186, "disque", "s"),
        r: "Un plan coupe un solide selon une figure plane : la section. Un pavé coupé parallèlement à une face donne un rectangle. Un cylindre coupé parallèlement à sa base donne un disque, et le long de son axe, un rectangle. Une boule donne toujours un disque.",
        p: "Coupe une boule où tu veux, comme tu veux : tu obtiens un disque. C'est le seul solide qui ne fait jamais de surprise au couteau. Le cube, lui, peut te sortir un triangle, un carré, et même un hexagone." },
      { t: "Vu du ciel", c: "Associer un solide à ses vues de face et de dessus", v: "annonce",
        f: P.fond() + `<path class="w" d="M36 150L70 50L104 150A34 10 0 0 1 36 150Z"/><path class="d" d="M36 150A34 10 0 0 1 104 150"/>` +
          F.fl(116, 110, 150, 110) + `<path class="f" d="M164 170L196 104L228 170Z"/>` +
          `<circle class="f" cx="276" cy="137" r="30"/><circle class="n" cx="276" cy="137" r="4"/>` +
          T(70, 186, "le cône", "s") + T(196, 192, "de face", "s") + T(276, 192, "de dessus", "s"),
        r: "Regardé de face, de dessus ou de côté, un solide donne trois dessins à plat : ses vues. Un cylindre debout : un rectangle de face, un disque de dessus. Un cône debout : un triangle de face, un disque de dessus. Il faut souvent deux vues pour reconnaître un solide.",
        p: "Recherche objet perdu. De face : un triangle. De dessus : un rond, avec un point au milieu. Répond au nom de cornet, ou de chapeau de sorcière. Forte récompense." },
    ],
  });

  // La carte du primaire : elle rejoint son île comme celles de primaire-9.js, sans marque de niveau.
  MATHS.maquette.cartes.push({ t: "Le dé à plat", c: "Déplier un cube en patron", v: "defi", neuf: true,
    f: P.fond() + croix + F.fl(192, 100, 222, 100) + F.cube(234, 86, 52, 22, "f") +
      T(160, 186, "1 et 6, opposés une fois plié", "s"),
    r: "Un patron, c'est la boîte dépliée à plat, d'un seul morceau. Le cube en a onze, tous de six carrés. Sur un dé, les faces opposées font 7 : sur le patron, elles ne se touchent jamais.",
    p: "Découpe une croix de six carrés et plie-la : c'est un dé. Puis cherche les dix autres patrons. Indice : six carrés en ligne, ça ne ferme jamais. Un bloc de quatre carrés en carré non plus." });
}

rangerAuCollege(COLLEGE_17);
