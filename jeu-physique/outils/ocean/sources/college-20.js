// Les cartes du collège, lot 20 : trois étapes neuves du collège en géométrie (14 décembre 2026, la nuit), pour trois
// notions de la colonne « 5e » des repères de 2019 que la carte n'avait pas (audit du parcours de 5e) : « Règle et
// compas » 14, 15 et 16, au bout de son île. Aucune ref. Les formes : le défi, la pique et l'annonce, les trois qui
// restaient au collège de l'île.
const COLLEGE_20 = {};
{
  const rad = (a) => (a * Math.PI) / 180;
  // Le point à la distance d de [x, y], dans la direction a (en degrés, 0 vers la droite, 90 vers le haut)
  const vers = ([x, y], d, a) => [r1(x + d * Math.cos(rad(a))), r1(y - d * Math.sin(rad(a)))];
  const poly = (pts, cls) => `<path class="${cls}" d="M${pts.map(([x, y]) => `${x} ${y}`).join("L")}Z"/>`;
  const seg = ([x1, y1], [x2, y2], cls = "t") => `<path class="${cls}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  // Une part de disque, de l'angle a0 à l'angle a1 (a1 > a0), au sens du rapporteur
  const part = (c, r, a0, a1, cls) => { const [x0, y0] = vers(c, r, a0), [x1, y1] = vers(c, r, a1);
    return `<path class="${cls}" d="M${c[0]} ${c[1]}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x1} ${y1}Z"/>`; };
  // Un petit trait de codage au milieu de [PQ]
  const code = ([x1, y1], [x2, y2], n = 1) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    let s = ""; for (let k = 0; k < n; k++) { const ox = mx + ux * 5 * (k - (n - 1) / 2), oy = my + uy * 5 * (k - (n - 1) / 2);
      s += `<path class="t" d="M${r1(ox - uy * 7)} ${r1(oy + ux * 7)}L${r1(ox + uy * 7)} ${r1(oy - ux * 7)}"/>`; } return s; };

  // Le parallélogramme : les diagonales se coupent en O, leur milieu
  const O = [118, 104], A = vers(O, 98, 180), C = vers(O, 98, 0), B = vers(O, 58, 230), D = vers(O, 58, 50);
  // Les parallèles et la sécante : 65° au premier carrefour, et son alterne-interne
  const P1 = [136, 64], P2 = [r1(136 + 80 / Math.tan(rad(65))), 144];
  // Le triangle et ses hauteurs : le pied de la hauteur issue de P sur la droite (QR), et l'orthocentre
  const pied = ([px, py], [qx, qy], [rx, ry]) => { const ux = rx - qx, uy = ry - qy, t = ((px - qx) * ux + (py - qy) * uy) / (ux * ux + uy * uy); return [r1(qx + t * ux), r1(qy + t * uy)]; };
  const TA = [34, 170], TB = [226, 170], TC = [160, 34];
  const HA = pied(TA, TB, TC), HB = pied(TB, TA, TC), HC = pied(TC, TA, TB);
  // L'orthocentre : sur la hauteur issue de C (verticale x = TC[0]), là où elle croise la hauteur issue de A
  const H = (() => { const t = (TC[0] - TA[0]) / (HA[0] - TA[0]); return [TC[0], r1(TA[1] + t * (HA[1] - TA[1]))]; })();

  Object.assign(COLLEGE_20, {
    compas: [
      { t: "Les baguettes croisées", c: "Reconnaître un parallélogramme par ses diagonales", v: "defi",
        f: P.fond() + P.ombre(122, 172, 104, 6) + poly([A, B, C, D], "f") + P.lum(`M${[A, B, C, D].map(([x, y]) => `${x} ${y}`).join("L")}Z`) +
          seg(A, C, "d") + seg(B, D, "d") + code(A, O) + code(O, C) + code(B, O, 2) + code(O, D, 2) + P.boule(O[0], O[1], 6, "w") +
          T(A[0] - 2, A[1] - 12, "A", "s") + T(B[0] - 6, B[1] + 20, "B", "s") + T(C[0] + 4, C[1] - 12, "C", "s") + T(D[0] + 8, D[1] - 8, "D", "s") + T(O[0] + 4, O[1] + 26, "O", "s") +
          T(270, 80, "même", "s") + T(270, 102, "milieu :", "s") + T(270, 136, "parallé-", "s") + T(270, 156, "logramme", "s"),
        r: "Un parallélogramme est un quadrilatère dont les côtés opposés sont parallèles. Ses diagonales se coupent en leur milieu, son centre de symétrie : ses côtés opposés ont donc la même longueur. Et un quadrilatère dont les diagonales se coupent en leur milieu est toujours un parallélogramme.",
        p: "Croise deux crayons de longueurs différentes en leur milieu, et tends un élastique autour de leurs quatre bouts. Tourne l'un des crayons, ouvre, ferme : l'élastique dessine toujours un parallélogramme. Essaie d'en faire autre chose." },
      { t: "Le Z des parallèles", c: "Utiliser les angles alternes-internes et correspondants", v: "pique",
        f: P.fond() + seg([16, 64], [304, 64], "e") + seg([16, 144], [304, 144], "e") +
          part(P1, 30, 295, 360, "o") + part(P2, 30, 115, 180, "o") + seg(vers(P1, 52, 115), vers(P2, 52, 295), "e") +
          `<path class="a" d="M${P2[0] - 44} 144L${P2[0]} 144L${P1[0]} 64L${P1[0] + 44} 64"/>` +
          T(190, 92, "65°", "s") + T(108, 136, "65°", "s") + T(64, 40, "parallèles", "s") + T(84, 186, "angles en Z : égaux", "s"),
        r: "Une sécante coupe deux droites. Deux angles alternes-internes, entre les deux droites et de part et d'autre de la sécante, dessinent un Z ; deux angles correspondants, à la même place à chaque carrefour, un F. Si les droites sont parallèles, ces angles sont égaux ; s'ils sont égaux, elles sont parallèles.",
        p: "Deux droites aux angles alternes-internes de 70° et de 71° : « presque parallèles », dit celui qui les a tracées. Prolongées, elles se croisent à quelques mètres de sa feuille. En géométrie, presque parallèles, ça veut dire sécantes." },
      { t: "Trois hauteurs, un point", c: "Tracer les hauteurs d'un triangle", v: "annonce",
        f: P.fond() + P.ombre(132, 180, 100, 6) + poly([TA, TB, TC], "w") +
          seg(TA, HA, "d") + seg(TB, HB, "d") + seg(TC, HC, "d") + F.ronds([TA, TB, TC], 5, "n") + P.boule(H[0], H[1], 7, "o") +
          `<path class="t" d="M${HC[0] - 10} ${HC[1]}V${HC[1] - 10}H${HC[0]}"/>` +
          T(TA[0] - 6, TA[1] + 24, "A", "s") + T(TB[0] + 8, TB[1] + 24, "B", "s") + T(TC[0], TC[1] - 12, "C", "s") + T(H[0] + 20, H[1] + 6, "H", "s") +
          T(276, 80, "trois", "s") + T(276, 102, "hauteurs,", "s") + T(276, 136, "un seul", "s") + T(276, 158, "point", "s"),
        r: "Une hauteur d'un triangle passe par un sommet et coupe le côté opposé, ou son prolongement, à angle droit. Les trois hauteurs se croisent en un même point, l'orthocentre. Avec n'importe quel côté pour base et sa hauteur, l'aire est base × hauteur ÷ 2 : toujours la même.",
        p: "Petite annonce. Triangle cherche ses trois hauteurs, pour se faire mesurer. Chacune part d'un sommet et tombe d'aplomb sur le côté d'en face. Rendez-vous au même point, toutes les trois. Triangle obtus s'abstenir : deux d'entre elles devraient sortir." },
    ],
  });
}

rangerAuCollege(COLLEGE_20);
