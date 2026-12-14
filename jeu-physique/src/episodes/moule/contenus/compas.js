/*
  ÎLE « RÈGLE ET COMPAS » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DE LA SECONDE
  ============================================================================
  Six étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    compas1 « La fleur à six pétales »  : reporter une longueur au compas ;
    compas2 « Le milieu sans mesurer »  : tracer la médiatrice d'un segment ;
    compas3 « Le pliage »               : reconnaître un axe de symétrie ;
    compas4 « Le coin partagé »         : couper un angle en deux angles égaux ;
    compas5 « Les trois coins déchirés » : trouver la somme des angles d'un triangle ;
    compas6 « Trois baguettes »         : savoir si trois longueurs font un triangle.

  Une étape du collège (14 décembre 2026), qui manquait au parcours de maths de seconde :
    compas10 « Le cercle voit tout »    : le triangle rectangle et son cercle, la médiane.
  Sa scène est un dessin ; ses gestes se jouent dans l'atelier du repère (le mode « cercle »).

  Et une étape de la seconde (9 décembre 2026), jouée dans l'ATELIER DU REPÈRE (un quadrillage,
  un sol et un poteau, src/ateliers/mondes/repere.js) :
    compas12 « L'ombre au pied du mur » : le projeté orthogonal, le point le plus proche.

  Et une étape du collège ajoutée au bout de l'île (14 décembre 2026), pour la 4e :
    compas13 « Le triangle au téléphone » : les cas d'égalité des triangles.

  Le fil de l'île : on construit d'abord, sans lire un seul nombre sur la règle, et on
  regarde ensuite ce que le dessin a d'exact. Les arcs de compas sont de la couleur de
  l'île, ce qu'on vient de trouver est en rouge.

  Les dessins sont calculés par les petites fonctions du début (un point à telle distance
  dans telle direction, un arc, un secteur) : aucune coordonnée n'est posée à l'œil.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departSurLeSol } from "../../../ateliers/mondes/repere.js";

// L'ATELIER DU REPÈRE (la seconde) : le sol, le poteau, et le point M qu'on promène sur le sol.
// Et depuis le 14 décembre 2026, pour compas10 (le collège), le cercle de diamètre [AB] et le
// point M qu'on promène dessus, ou sur la droite y = 3.
// « depart » : la valeur où le curseur part ; departSurLeSol (dans repere.js) la place dans la vue.
function auSol(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departSurLeSol(donnee, depart);
  const nom = { projete: "le point M", cercle: "le point M" }[donnee.mode];
  const figure = { type: "atelier", monde: "repere", vue: [320, 280], repere: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LE_TERRAIN = { cle: "terrain", nom: "Le sol" };
const LA_PROMENADE = { cle: "promenade", nom: "La promenade" };

// ---------------------------------------------------------------------------------------
// De quoi dessiner
// ---------------------------------------------------------------------------------------

// Une coordonnée, arrondie au dixième.
const dixieme = (n) => Math.round(n * 10) / 10;
const sin = (angle) => Math.sin((angle * Math.PI) / 180);
const cos = (angle) => Math.cos((angle * Math.PI) / 180);

// Le point à « distance » du point [x, y], dans la direction « angle » (en degrés : 0 vers
// la droite, 90 vers le haut, comme sur un rapporteur).
function vers([x, y], distance, angle) {
  return [dixieme(x + distance * cos(angle)), dixieme(y - distance * sin(angle))];
}

// Un trait droit entre deux points.
function trait([x1, y1], [x2, y2], classe = "t") {
  return `<line class="${classe}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

// Un arc de cercle de centre « centre », de l'angle « de » à l'angle « a » (a > de).
function arc(centre, rayon, de, a, classe = "t t-accent") {
  const [x1, y1] = vers(centre, rayon, de);
  const [x2, y2] = vers(centre, rayon, a);
  return `<path class="${classe}" d="M${x1} ${y1}A${rayon} ${rayon} 0 ${a - de > 180 ? 1 : 0} 0 ${x2} ${y2}"/>`;
}

// Une part de disque, pleine : le coin d'un triangle.
function secteur(centre, rayon, de, a, classe) {
  const [x1, y1] = vers(centre, rayon, de);
  const [x2, y2] = vers(centre, rayon, a);
  return `<path class="${classe}" d="M${centre[0]} ${centre[1]}L${x1} ${y1}A${rayon} ${rayon} 0 ${a - de > 180 ? 1 : 0} 0 ${x2} ${y2}Z"/>`;
}

// Un gros point.
function point([x, y], classe = "e", rayon = 4) {
  return `<circle class="${classe}" cx="${x}" cy="${y}" r="${rayon}"/>`;
}

// Un mot posé en [x, y]. « ancre » : "start", "middle" ou "end".
function mot([x, y], texte, classe = "", ancre = "middle") {
  return `<text${classe ? ` class="${classe}"` : ""} x="${x}" y="${y}" text-anchor="${ancre}">${texte}</text>`;
}

// ---- Étape 1 : le cercle et ses six marques ---------------------------------------------
const CENTRE = [150, 96];
const RAYON = 62;
// La marque de rang k sur le cercle : 0 est le départ, 6 retombe dessus.
const marque = (k) => vers(CENTRE, RAYON, 60 * k);

function cercle(contenu, alt) {
  return {
    type: "dessin",
    vue: [300, 190],
    alt,
    svg: `<circle class="t" cx="${CENTRE[0]}" cy="${CENTRE[1]}" r="${RAYON}"/>` + contenu + point(CENTRE, "e", 3),
  };
}

// La figure à six côtés qui relie les six marques.
const SIX_COTES = `<polygon class="t t-rouge" points="${[0, 1, 2, 3, 4, 5].map((k) => marque(k).join(",")).join(" ")}"/>`;
const SIX_POINTS = [0, 1, 2, 3, 4, 5].map((k) => point(marque(k), "rouge")).join("");

// ---- Étape 2 : le segment et ses deux arcs ----------------------------------------------
// Le segment [AB] va de « a » à « b », à la hauteur 100. Les arcs ont pour rayons « ra »
// (depuis A) et « rb » (depuis B). Rend les deux croisements, celui du haut d'abord.
function croisements(a, b, ra, rb) {
  const x = (ra * ra - rb * rb + (b - a) * (b - a)) / (2 * (b - a));
  const y = Math.sqrt(ra * ra - x * x);
  return [[dixieme(a + x), dixieme(100 - y)], [dixieme(a + x), dixieme(100 + y)]];
}

// « etapes » : 1, l'arc depuis A ; 2, les deux arcs et leurs croisements ; 3, la droite.
function segment(etapes, alt) {
  const A = [70, 100];
  const B = [230, 100];
  const [haut, bas] = croisements(70, 230, 110, 110);
  let svg = trait(A, B, "t epais") + point(A) + point(B) + mot([54, 105], "A", "gras", "end") + mot([246, 105], "B", "gras", "start");
  if (etapes >= 1) svg += arc(A, 110, -51, 51);
  if (etapes >= 2) svg += arc(B, 110, 129, 231) + point(haut, "rouge") + point(bas, "rouge");
  if (etapes >= 3) {
    svg += trait([150, 14], [150, 186], "t t-rouge") + `<path class="t fin" d="M150 90H160V100"/>`
      + point([150, 100], "rouge") + mot([137, 119], "M", "gras rouge");
  }
  return { type: "dessin", vue: [300, 200], alt, svg };
}

// ---- Étape 3 : la feuille sur ses carreaux ----------------------------------------------
// La feuille est un rectangle de 6 carreaux sur 4, posé sur un quadrillage de 8 sur 6.
const FEUILLE = [[1, 0], [7, 0], [7, 4], [1, 4]];
function feuille(reste, alt) {
  return { type: "grille", de: [0, 0], colonnes: 8, lignes: 6, quadrillage: true, alt, ...reste };
}

// ---- Étape 4 : l'angle et ses trois coups de compas -------------------------------------
// « etapes » : 1, l'arc depuis la pointe ; 2, les deux arcs qui se croisent ; 3, le trait.
function angle(etapes, alt) {
  const S = [40, 160];            // la pointe
  const ouverture = 50;
  const P = vers(S, 90, 0);       // la marque du côté du bas
  const Q = vers(S, 90, ouverture);
  // Le croisement des deux arcs de rayon 70 : il est sur le trait du milieu, à la distance t.
  const demi = ouverture / 2;
  const t = 90 * cos(demi) + Math.sqrt(70 * 70 - 90 * 90 * sin(demi) * sin(demi));
  const R = vers(S, t, demi);
  let svg = trait(S, [280, 160], "t epais") + trait(S, vers(S, 175, ouverture), "t epais") + point(S);
  if (etapes >= 1) svg += arc(S, 90, -8, ouverture + 8) + point(P, "rouge") + point(Q, "rouge");
  if (etapes >= 2) svg += arc(P, 70, 38, 78) + arc(Q, 70, -28, 12);
  if (etapes >= 3) svg += trait(S, vers(S, 215, demi), "t t-rouge") + point(R, "rouge");
  return { type: "dessin", vue: [300, 180], alt, svg };
}

// ---- Étape 5 : le triangle et ses trois coins -------------------------------------------
// Un triangle posé sur sa base, de « ax » à « bx », à la hauteur « y ». « angleA » et
// « angleB » sont ses deux angles du bas. Rend le dessin (sans cadre) : les trois coins
// coloriés, et un mot sur chacun si « noms » en donne ([coin A, coin B, coin du haut]).
function triangle(angleA, angleB, { ax = 50, bx = 250, y = 150, rayon = 30, noms = null } = {}) {
  const A = [ax, y];
  const B = [bx, y];
  const angleC = 180 - angleA - angleB;
  const C = vers(A, ((bx - ax) * sin(angleB)) / sin(angleC), angleA);
  let svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + secteur(A, rayon, 0, angleA, "rouge") + secteur(B, rayon, 180 - angleB, 180, "bleu") + secteur(C, rayon, 180 + angleA, 360 - angleB, "vert");
  if (noms) {
    const [xa, ya] = vers(A, rayon + 20, angleA / 2);
    const [xb, yb] = vers(B, rayon + 20, 180 - angleB / 2);
    const [xc, yc] = vers(C, rayon + 16, 180 + angleA + angleC / 2);
    svg += mot([xa, ya + 5], noms[0], "gras") + mot([xb, yb + 5], noms[1], "gras") + mot([xc, yc + 5], noms[2], "gras");
  }
  return svg;
}

// Les trois coins rassemblés, pointe contre pointe, autour du point « centre ».
function eventail(angleA, angleB, centre, rayon) {
  const [x, y] = centre;
  return trait([x - rayon - 24, y], [x + rayon + 24, y], "d")
    + secteur(centre, rayon, 0, angleA, "rouge") + secteur(centre, rayon, angleA, angleA + angleB, "bleu") + secteur(centre, rayon, angleA + angleB, 180, "vert");
}

// ---- Étape 6 : les baguettes --------------------------------------------------------------
// Un centimètre de baguette fait 22 points sur le dessin.
const CM = 22;
const COULEURS = ["t t-rouge epais", "t t-bleu epais", "t epais"];

// Trois baguettes rangées l'une sous l'autre, de la plus courte à la plus longue.
function baguettes(longueurs, alt) {
  const svg = longueurs.map((longueur, rang) => {
    const y = 24 + rang * 30;
    return trait([40, y], [40 + longueur * CM, y], COULEURS[rang]) + mot([52 + longueur * CM, y + 5], longueur + " cm", "gras", "start");
  }).join("");
  return { type: "dessin", vue: [300, 108], alt, svg };
}

// ---- Étape 10 : le cercle et ses promeneurs -----------------------------------------------
// Un cercle de centre O_DU_CERCLE. Une place sur le cercle se dit par un angle, en degrés comme
// sur un rapporteur : 0 à droite, 90 en haut, 180 à gauche.
const O_DU_CERCLE = [150, 100];
const R_DU_CERCLE = 74;
const surLeCercle = (place) => vers(O_DU_CERCLE, R_DU_CERCLE, place);

// La direction où l'on voit le point p depuis le point q, en degrés comme sur un rapporteur
// (de 0 à 360 ; le haut du dessin a des y plus petits, d'où le « q[1] − p[1] »).
function direction(q, p) {
  return ((Math.atan2(q[1] - p[1], p[0] - q[0]) * 180) / Math.PI + 360) % 360;
}

// L'angle sous lequel on voit A et B depuis le point P : un petit arc rouge entre les deux
// directions, du côté où il fait moins de 180° (l'angle du triangle), et « texte » au milieu.
function angleVu(P, A, B, texte) {
  const versA = direction(P, A);
  const versB = direction(P, B);
  const ecart = (versB - versA + 360) % 360;
  const de = ecart < 180 ? versA : versB;
  const a = de + (ecart < 180 ? ecart : 360 - ecart);
  const [x, y] = vers(P, 28, (de + a) / 2);
  return arc(P, 14, de, a, "t t-rouge") + mot([x, dixieme(y + 5)], texte, "gras rouge");
}

// Le cercle, de la couleur de l'île, et la corde [AB] entre les places « a » et « b » (180 et
// 0 : le diamètre). Chaque promeneur { place, nom } est relié à A et à B, son angle marqué
// d'un « ? ». « centre » : marquer le centre O. Les noms sont posés hors du cercle.
function promenade({ a = 180, b = 0, promeneurs = [], centre = false }, alt) {
  const A = surLeCercle(a);
  const B = surLeCercle(b);
  const nom = (place, texte) => { const [x, y] = vers(O_DU_CERCLE, R_DU_CERCLE + 14, place); return mot([x, dixieme(y + 5)], texte, "gras"); };
  let svg = `<circle class="t t-accent" cx="${O_DU_CERCLE[0]}" cy="${O_DU_CERCLE[1]}" r="${R_DU_CERCLE}"/>`;
  for (const { place } of promeneurs) svg += trait(A, surLeCercle(place)) + trait(surLeCercle(place), B);
  svg += trait(A, B, "t epais");
  for (const { place, nom: texte } of promeneurs) svg += angleVu(surLeCercle(place), A, B, "?") + point(surLeCercle(place)) + nom(place, texte);
  svg += point(A) + point(B) + nom(a, "A") + nom(b, "B");
  if (centre) svg += point(O_DU_CERCLE, "e", 3) + mot([O_DU_CERCLE[0], O_DU_CERCLE[1] - 8], "O", "gras");
  return { type: "dessin", vue: [300, 200], alt, svg };
}

// ---- Étape 13 (14 décembre 2026) : le triangle dicté au téléphone ---------------------------
// Le triangle de la scène a pour côtés AB = 6 cm, AC = 5 cm et BC = 4 cm. Ses angles en A et
// en B se calculent par la loi des cosinus, pour que le dessin soit exact :
// cos A = (36 + 25 − 16) ÷ 60 = 0,75, A ≈ 41,4° ; cos B = (36 + 16 − 25) ÷ 48 = 0,5625, B ≈ 55,8°.
const EN_A = (Math.acos(45 / 60) * 180) / Math.PI;
const EN_B = (Math.acos(27 / 48) * 180) / Math.PI;

// Un mot centré sur le point [x, y] (le bas des lettres un peu plus bas que le point).
const motSur = ([x, y], texte, classe) => mot([x, dixieme(y + 4)], texte, classe);

// La scène : ton triangle ABC à gauche, le téléphone de ton ami à droite, qui attend.
function auTelephone(alt) {
  const A = [30, 150];
  const B = vers(A, 6 * CM, 0);
  const C = vers(A, 5 * CM, EN_A);
  const svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + point(A) + point(B) + point(C)
    + mot([A[0], A[1] + 20], "A", "gras") + mot([B[0], B[1] + 20], "B", "gras") + mot([C[0], C[1] - 10], "C", "gras")
    + `<path class="t" d="M190 80q8 12 0 24M180 72q14 20 0 40"/>`
    + `<rect class="e" x="216" y="30" width="72" height="128" rx="12"/><rect class="c" x="224" y="44" width="56" height="96" rx="4"/>`
    + `<text class="gras rouge" x="252" y="104" text-anchor="middle" font-size="34">?</text>`;
  return { type: "dessin", vue: [320, 180], alt, svg };
}

// Les trois côtés dictés : [AB] de 6 cm, un arc de 5 cm autour de A, un arc de 4 cm autour de
// B. Les arcs se croisent deux fois, de part et d'autre de [AB] : le même triangle, retourné.
function troisCotes(alt) {
  const A = [94, 100];
  const B = [94 + 6 * CM, 100];
  const [haut, bas] = croisements(A[0], B[0], 5 * CM, 4 * CM);
  const svg = `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${haut.join(",")}"/>`
    + `<polygon class="d" points="${A.join(",")} ${B.join(",")} ${bas.join(",")}"/>`
    + arc(A, 5 * CM, EN_A - 14, EN_A + 14) + arc(A, 5 * CM, -EN_A - 14, -EN_A + 14)
    + arc(B, 4 * CM, 180 - EN_B - 16, 180 - EN_B + 16) + arc(B, 4 * CM, 180 + EN_B - 16, 180 + EN_B + 16)
    + point(A) + point(B) + point(haut, "rouge") + point(bas, "rouge")
    + mot([A[0] - 10, A[1] + 5], "A", "gras", "end") + mot([B[0] + 10, B[1] + 5], "B", "gras", "start")
    + mot([160, 94], "6 cm", "petit") + mot([134, 58], "5 cm", "petit", "end") + mot([206, 58], "4 cm", "petit", "start");
  return { type: "dessin", vue: [320, 200], alt, svg };
}

// Les deux autres dictées, côte à côte, à 20 points le centimètre. À gauche, [AB] de 6 cm et
// les angles de 50° et 60° à ses bouts : les deux demi-droites ne se croisent qu'en un point.
// À droite, deux côtés de 5 cm et 4 cm, et l'angle de 70° entre eux : on ferme le triangle.
function deuxDictees(alt) {
  const U = 20;
  const A = [24, 150];
  const B = vers(A, 6 * U, 0);
  const C = vers(A, (6 * U * sin(60)) / sin(70), 50);
  const D = [184, 150];
  const E = vers(D, 5 * U, 0);
  const F = vers(D, 4 * U, 70);
  const svg = trait(A, vers(A, 140, 50), "d") + trait(B, vers(B, 128, 120), "d")
    + `<polygon class="c" points="${A.join(",")} ${B.join(",")} ${C.join(",")}"/>`
    + secteur(A, 18, 0, 50, "rouge") + secteur(B, 18, 120, 180, "bleu") + point(C, "rouge")
    + motSur(vers(A, 36, 25), "50°", "petit") + motSur(vers(B, 36, 150), "60°", "petit") + mot([A[0] + 3 * U, 168], "6 cm", "petit")
    + `<polygon class="c" points="${D.join(",")} ${E.join(",")} ${F.join(",")}"/>`
    + secteur(D, 18, 0, 70, "vert") + trait(E, F, "t t-rouge epais")
    + motSur(vers(D, 36, 35), "70°", "petit") + mot([D[0] + 2.5 * U, 168], "5 cm", "petit") + mot([190, 112], "4 cm", "petit", "end")
    + mot([84, 22], "un côté, deux angles", "petit doux") + mot([234, 22], "deux côtés, l'angle entre eux", "petit doux");
  return { type: "dessin", vue: [320, 180], alt, svg };
}

// Trois angles dictés, 50°, 60° et 70° : deux triangles qui les ont tous les trois, un petit
// et un grand. Même forme, pas même taille.
function troisAngles(alt) {
  const svg = triangle(50, 60, { ax: 24, bx: 104, y: 160, rayon: 14 })
    + triangle(50, 60, { ax: 136, bx: 300, y: 160, rayon: 24, noms: ["50°", "60°", "70°"] })
    + mot([64, 182], "celui-ci ?", "petit doux") + mot([218, 182], "ou celui-là ?", "petit doux");
  return { type: "dessin", vue: [320, 192], alt, svg };
}

// Le piège : [AB] de 6 cm, une demi-droite qui part de A à 30° de [AB], et C quelque part
// dessus, à 4 cm de B.
function dicteePiegee(alt) {
  const A = [36, 150];
  const B = vers(A, 6 * CM, 0);
  const svg = trait(A, vers(A, 250, 30)) + secteur(A, 26, 0, 30, "rouge") + trait(A, B, "t epais")
    + point(A) + point(B)
    + mot([A[0] - 8, A[1] + 5], "A", "gras", "end") + mot([B[0] + 8, B[1] + 5], "B", "gras", "start")
    + motSur(vers(A, 44, 15), "30°", "petit") + mot([A[0] + 3 * CM, 170], "6 cm", "petit")
    + mot([190, 128], "BC = 4 cm", "gras", "start");
  return { type: "dessin", vue: [320, 180], alt, svg };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  compas1: {
    accroche: [
      "Pour dessiner une fleur au compas, on trace d'abord un cercle.",
      "Puis, sans changer l'écartement, on pique la pointe sur le cercle et on fait une marque un peu plus loin, sur le cercle.",
      "On pique sur cette marque, on en fait une autre, et ainsi de suite, tout autour.",
      "Combien de marques faudra-t-il pour revenir au point de départ ?",
    ],
    figure: cercle(
      trait(CENTRE, marque(0), "t t-rouge") + arc(marque(0), RAYON, 106, 134) + point(marque(0), "rouge")
        + mot([222, 101], "départ", "gras", "start") + mot([168, 113], "l'écartement", "petit rouge"),
      "Un cercle et son centre. Un trait rouge va du centre au point de départ, sur le cercle. Un petit arc fait une première marque sur le cercle.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Ça dépend de la taille du cercle" },
        { id: "b", texte: "Six, et la sixième retombe pile sur le départ" },
        { id: "c", texte: "À peu près six, mais jamais pile" },
      ],
      bonne: "b",
      relectures: {
        a: "Un grand cercle est plus long à parcourir, c'est vrai. Mais pour le tracer, on a ouvert le compas plus grand : les pas grandissent avec le cercle. Il en faut toujours six.",
        b: "Gagné. L'écartement du compas tient exactement six fois sur le cercle, quelle que soit sa taille.",
        c: "Sur le papier, un petit écart peut venir du compas qui a bougé. Mais avec un écartement bien gardé, la sixième marque tombe pile sur le départ.",
      },
    },
    gestes: [
      {
        bouton: "Faire la première marque",
        figure: cercle(
          trait(CENTRE, marque(0), "t t-rouge") + trait(CENTRE, marque(1), "d") + trait(marque(0), marque(1), "t t-rouge epais")
            + point(marque(0), "rouge") + point(marque(1), "rouge")
            + mot([222, 101], "départ", "gras", "start") + mot([181, 113], "un rayon", "petit rouge") + mot([207, 64], "un rayon", "petit rouge", "start"),
          "Le cercle, avec le départ et la première marque. Le trait qui les relie est aussi long que le trait qui va du centre au départ.",
        ),
        texte: "L'écartement du compas, c'est la distance du centre au cercle : le rayon. En ligne droite, du départ à la première marque, il y a donc exactement un rayon.",
      },
      {
        bouton: "Faire tout le tour",
        figure: cercle(
          SIX_COTES + SIX_POINTS
            + [1, 2, 3, 4, 5].map((k) => { const [x, y] = vers(CENTRE, RAYON + 15, 60 * k); return mot([x, y + 4.5], String(k), "gras"); }).join("")
            + mot([223, 96], "6", "gras", "start") + mot([223, 112], "départ", "petit doux", "start"),
          "Le cercle porte six marques à égale distance, numérotées de 1 à 6. La sixième est sur le départ. Les marques voisines sont reliées par six traits rouges.",
        ),
        texte: "Une marque, deux, trois… À la sixième, on retombe pile sur le départ. Le rayon se reporte exactement six fois sur le cercle. Avec un cercle plus grand, le rayon est plus grand lui aussi : c'est encore six.",
      },
      {
        bouton: "Tracer les pétales",
        figure: cercle(
          [0, 1, 2, 3, 4, 5].map((k) => arc(marque(k), RAYON, 60 * k + 120, 60 * k + 240, "t t-rouge")).join("") + SIX_POINTS,
          "Dans le cercle, six arcs rouges partent des six marques et passent tous par le centre. Ils dessinent une fleur à six pétales.",
        ),
        texte: "Depuis chaque marque, toujours avec le même écartement, on trace un arc d'un bord à l'autre du cercle. Il passe par le centre. Six marques, six arcs : la fleur a six pétales.",
      },
    ],
    aRefaire: "Trace un cercle au compas. Sans changer l'écartement, fais les six marques, puis trace les six arcs qui passent par le centre. Attention à la pointe du compas : elle pique.",
    defis: [
      {
        type: "choix",
        consigne: "Un compas est ouvert à 4 cm. On trace un cercle, puis on fait les marques tout autour sans changer l'écartement. En ligne droite, quelle distance sépare deux marques voisines ?",
        reponses: [{ id: "a", texte: "4 cm" }, { id: "b", texte: "6 cm" }, { id: "c", texte: "8 cm" }],
        bonne: "a",
        relectures: {
          a: "Oui : chaque marque est faite avec l'écartement du compas, donc à 4 cm de la précédente.",
          b: "6, c'est le nombre de marques. La distance entre deux marques, c'est l'écartement du compas.",
          c: "8 cm, c'est deux fois l'écartement : la largeur du cercle. Entre deux marques voisines, il y a juste l'écartement du compas.",
        },
      },
      {
        type: "nombre",
        consigne: "Le rayon de ce cercle mesure 5 cm. On a fait les six marques, puis on a relié les marques voisines à la règle. Combien mesure le tour complet de la figure rouge ?",
        figure: cercle(
          SIX_COTES + trait(CENTRE, marque(0), "t") + SIX_POINTS + mot([181, 89], "5 cm", "gras"),
          "Un cercle et, dedans, une figure rouge à six côtés égaux dont les six pointes touchent le cercle. Le rayon mesure 5 cm.",
        ),
        attendu: 30,
        unite: "cm",
        reussi: "Oui : six côtés, et chacun mesure un rayon. 6 × 5 = 30 cm.",
        rate: "Combien la figure rouge a-t-elle de côtés ? Et combien mesure chacun, puisqu'il a été reporté au compas ?",
        indices: {
          "5": "5 cm, c'est un seul côté. Le tour complet en compte six.",
          "11": "Tu as ajouté 6 et 5. Il y a six côtés de 5 cm chacun : c'est une multiplication.",
          "10": "10 cm, c'est la largeur du cercle. Le tour de la figure rouge, ce sont ses six côtés mis bout à bout.",
        },
      },
      {
        type: "nombre",
        consigne: "Sur un petit cercle de rayon 2 cm, il faut 6 marques pour revenir au départ. On recommence sur un grand cercle de rayon 20 cm, en ouvrant le compas à 20 cm. Combien de marques faut-il ?",
        attendu: 6,
        unite: "marques",
        reussi: "Oui, six encore. Le cercle est dix fois plus grand, mais chaque pas de compas aussi.",
        rate: "Le cercle a grandi, mais l'écartement du compas aussi. Combien de fois le rayon se reporte-t-il sur son cercle ?",
        indices: {
          "60": "Le cercle est dix fois plus grand, mais le compas est ouvert dix fois plus grand lui aussi. Le nombre de pas ne change pas.",
          "20": "20 cm, c'est la longueur d'un pas. On demande combien de pas font le tour.",
        },
      },
    ],
    mots: [
      { mot: "Le rayon", texte: "La distance du centre au cercle. C'est l'écartement du compas qui a tracé le cercle." },
      { mot: "Reporter une longueur", texte: "Garder l'écartement du compas et le poser ailleurs. On recopie une longueur sans la mesurer. Le rayon se reporte exactement six fois sur son cercle." },
      { mot: "L'hexagone régulier", texte: "La figure à six côtés égaux qu'on obtient en reliant les six marques. Chacun de ses côtés mesure un rayon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas2: {
    accroche: [
      "Un segment est tracé sur une feuille. Tu veux marquer son milieu, exactement.",
      "Ta règle est si usée qu'on n'y lit plus aucune graduation : elle ne sert plus qu'à tracer des traits droits. Il te reste un compas.",
      "Peux-tu quand même le trouver ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 80],
      alt: "Un segment horizontal, du point A au point B. Un point d'interrogation est posé au-dessus de son milieu.",
      svg: trait([70, 50], [230, 50], "t epais") + point([70, 50]) + point([230, 50])
        + mot([54, 55], "A", "gras", "end") + mot([246, 55], "B", "gras", "start") + mot([150, 36], "?", "gras rouge"),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Non : sans graduations, on ne peut rien mesurer" },
        { id: "b", texte: "Oui, mais à peu près seulement, à vue d'œil" },
        { id: "c", texte: "Oui, et pile au milieu, grâce au compas" },
      ],
      bonne: "c",
      relectures: {
        a: "On ne peut rien mesurer, c'est vrai. Mais on n'en a pas besoin : le compas et la règle trouvent le milieu sans aucune mesure.",
        b: "À vue d'œil, on tombe presque toujours un peu à côté. Le compas fait mieux : deux arcs, un trait, et le milieu est exact.",
        c: "Gagné. Deux arcs de compas et un trait de règle suffisent, sans rien mesurer.",
      },
    },
    gestes: [
      {
        bouton: "Tracer un arc depuis A",
        figure: segment(1, "Le segment de A à B. Un grand arc de cercle, centré sur A, passe au-dessus et au-dessous du segment et le coupe au-delà de son milieu."),
        texte: "On pique la pointe en A. On ouvre le compas plus grand que la moitié du segment, à vue d'œil, et on trace un grand arc, au-dessus et au-dessous du segment.",
      },
      {
        bouton: "Tracer le même arc depuis B",
        figure: segment(2, "Deux grands arcs de même rayon, l'un centré sur A, l'autre sur B. Ils se croisent en deux points rouges, l'un au-dessus du segment, l'autre au-dessous."),
        texte: "Sans changer l'écartement, on pique en B et on trace le même arc. Les deux arcs se croisent en deux points : un au-dessus du segment, un au-dessous.",
      },
      {
        bouton: "Relier les deux croisements",
        figure: segment(3, "Une droite rouge passe par les deux croisements des arcs. Elle coupe le segment au point M, à égale distance de A et de B, en faisant un angle droit."),
        texte: "À la règle, on relie les deux croisements. Cette droite coupe le segment au point M, pile en son milieu, et à angle droit. Chacun de ses points est aussi loin de A que de B.",
      },
    ],
    aRefaire: "Trace un segment sans le mesurer, puis trouve son milieu au compas. Vérifie ensuite avec une règle graduée : les deux moitiés ont-elles bien la même longueur ?",
    defis: [
      {
        type: "cocher",
        consigne: "On a tracé deux arcs de même rayon, un depuis chaque bout d'un segment, puis la droite qui passe par leurs deux croisements. Coche tout ce qui est vrai pour cette droite.",
        elements: [
          { id: "a", texte: "Elle passe par le milieu du segment" },
          { id: "b", texte: "Elle passe par un des bouts du segment" },
          { id: "c", texte: "Elle coupe le segment à angle droit" },
          { id: "d", texte: "Elle ne touche pas le segment" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui : elle passe pile par le milieu, et elle coupe le segment à angle droit.",
        rate: "Revois le dernier dessin : où la droite rouge coupe-t-elle le segment, et quel coin fait-elle avec lui ?",
      },
      {
        type: "choix",
        consigne: "Le segment mesure 6 cm. Depuis A, l'arc a un rayon de 5 cm. Mais avant de piquer en B, on a un peu refermé le compas : 4 cm. La droite rouge passe par les deux croisements. Où coupe-t-elle le segment ?",
        figure: (() => {
          const A = [84, 100];
          const B = [216, 100];
          const [haut, bas] = croisements(84, 216, 110, 88);
          return {
            type: "dessin",
            vue: [300, 200],
            alt: "Un segment de A à B, son milieu marqué d'un petit trait. Un grand arc est centré sur A, un arc plus petit sur B. La droite rouge qui passe par leurs croisements est à droite du milieu.",
            svg: trait(A, B, "t epais") + point(A) + point(B) + mot([70, 105], "A", "gras", "end") + mot([230, 105], "B", "gras", "start")
              + arc(A, 110, -50, 50) + arc(B, 88, 105, 255)
              + trait([150, 92], [150, 108], "t") + mot([126, 121], "milieu", "petit doux", "end")
              + trait([haut[0], 14], [haut[0], 186], "t t-rouge") + point(haut, "rouge") + point(bas, "rouge"),
          };
        })(),
        reponses: [
          { id: "a", texte: "Au milieu : deux arcs suffisent toujours" },
          { id: "b", texte: "Plus près de B que de A" },
          { id: "c", texte: "Plus près de A que de B" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde le petit trait du milieu : la droite rouge passe à côté. Deux arcs ne suffisent pas, il faut deux arcs de même rayon.",
          b: "Oui. L'arc tracé depuis B est plus petit, alors les croisements se rapprochent de B. Pour tomber au milieu, il faut garder le même écartement des deux côtés.",
          c: "C'est l'inverse. L'arc tracé depuis B est le plus petit : les croisements sont tirés vers B, et la droite rouge aussi.",
        },
      },
      {
        type: "nombre",
        consigne: "Un segment mesure 10 cm. Pour tracer les deux arcs, on a ouvert le compas à 7 cm, des deux côtés. À combien de centimètres du point A la droite des croisements coupe-t-elle le segment ?",
        attendu: 5,
        unite: "cm",
        reussi: "Oui : 5 cm, la moitié de 10. L'écartement du compas n'y change rien, tant qu'il est le même des deux côtés.",
        rate: "L'écartement sert seulement à tracer les arcs. En quel point du segment la droite passe-t-elle toujours ?",
        indices: {
          "7": "7 cm, c'est l'écartement du compas : la distance de A à chaque croisement. La droite, elle, coupe le segment en son milieu.",
          "3.5": "Tu as pris la moitié de l'écartement. C'est le segment que la droite partage en deux.",
          "3": "10 − 7 = 3, mais l'écartement n'entre pas dans le calcul. La droite coupe le segment en son milieu.",
        },
      },
    ],
    mots: [
      { mot: "Le milieu", texte: "Le point d'un segment qui est à la même distance de ses deux bouts." },
      { mot: "La médiatrice", texte: "La droite qui coupe un segment en son milieu, à angle droit. Deux arcs de même rayon, un depuis chaque bout : elle passe par leurs deux croisements." },
      { mot: "À égale distance", texte: "Chaque point de la médiatrice est aussi loin d'un bout du segment que de l'autre. C'est pour cela que les deux arcs doivent avoir le même rayon." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas3: {
    accroche: [
      "Une feuille de papier a la forme d'un rectangle, plus long que large.",
      "Tu la plies le long d'une diagonale : le pli va d'un coin au coin opposé.",
      "Les deux moitiés vont-elles se recouvrir exactement ?",
    ],
    figure: feuille(
      { polygones: [{ points: FEUILLE, classe: "q" }], segments: [{ de: [1, 0], a: [7, 4], classe: "t-rouge" }] },
      "Une feuille rectangulaire de 6 carreaux sur 4. Un trait rouge la traverse d'un coin au coin opposé.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Non : des coins vont dépasser" },
        { id: "b", texte: "Oui : la diagonale coupe la feuille en deux moitiés pareilles" },
        { id: "c", texte: "Oui, mais seulement si on plie avec beaucoup de soin" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les deux moitiés ont la même forme, mais le pliage ne les pose pas l'une sur l'autre : un coin dépasse de chaque côté.",
        b: "Les deux moitiés sont bien pareilles : deux triangles de même forme. Mais en pliant, elles ne tombent pas l'une sur l'autre. Deux moitiés pareilles, cela ne suffit pas.",
        c: "Le soin n'y change rien : même avec un pli parfait, des coins dépassent. Ce pli-là ne peut pas marcher.",
      },
    },
    gestes: [
      {
        bouton: "Plier le long de la diagonale",
        figure: feuille(
          {
            polygones: [{ points: [[1, 0], [1, 4], [7, 4]], classe: "q" }, { points: [[1, 0], [7, 4], [3.31, 5.54]], classe: "rouge" }],
            segments: [{ de: [1, 0], a: [7, 0], classe: "d" }, { de: [7, 0], a: [7, 4], classe: "d" }],
          },
          "La feuille pliée le long de sa diagonale. La moitié rabattue, en rouge, dépasse en haut. Un coin de l'autre moitié dépasse à gauche.",
        ),
        texte: "La moitié du bas se rabat par-dessus, en rouge. Elle ne tombe pas sur l'autre moitié : sa pointe dépasse en haut, et un coin de la feuille dépasse à gauche. Les deux moitiés ne se recouvrent pas.",
      },
      {
        bouton: "Plier par le milieu",
        figure: feuille(
          {
            polygones: [{ points: FEUILLE, classe: "q" }],
            segments: [{ de: [4, 0], a: [4, 4], classe: "t-rouge" }, { de: [1, 2], a: [7, 2], classe: "t-bleu" }],
          },
          "La feuille dépliée, avec deux plis : un trait rouge debout, au milieu de la longueur, et un trait bleu couché, au milieu de la largeur.",
        ),
        texte: "On déplie, et on plie autrement : le long du trait rouge, qui passe par le milieu des deux grands côtés. Cette fois, les deux moitiés se recouvrent bord à bord. Le trait bleu marche aussi. Le rectangle a deux plis qui marchent, pas plus.",
      },
      {
        bouton: "Suivre un point",
        figure: feuille(
          {
            polygones: [{ points: FEUILLE, classe: "q" }],
            segments: [{ de: [4, 0], a: [4, 4], classe: "t-rouge" }, { de: [1, 4], a: [7, 4], classe: "d" }, { de: [2, 1], a: [6, 1], classe: "d" }],
            points: [{ x: 1, y: 4, texte: "A", classe: "bleu" }, { x: 7, y: 4, texte: "A'", classe: "bleu" }, { x: 2, y: 1, texte: "B", classe: "vert" }, { x: 6, y: 1, texte: "B'", classe: "vert" }],
          },
          "La feuille et son pli rouge, debout au milieu. Le coin A est à 3 carreaux à gauche du pli, le point A' à 3 carreaux à droite. B est à 2 carreaux à gauche, B' à 2 carreaux à droite.",
        ),
        texte: "Quand on plie le long du trait rouge, le coin A arrive sur A', et le point B sur B'. Compte les carreaux : A est à 3 carreaux du pli, A' aussi. B est à 2 carreaux, B' aussi. Chaque point arrive juste en face, à la même distance du pli.",
      },
    ],
    aRefaire: "Prends une feuille rectangulaire. Plie-la le long d'une diagonale, puis par le milieu, et compare. Essaie ensuite avec une feuille carrée : cette fois, combien de plis posent une moitié exactement sur l'autre ?",
    defis: [
      {
        type: "cocher",
        consigne: "Imagine ces lettres majuscules, découpées dans du papier. Coche celles qu'on peut plier en deux moitiés qui se recouvrent exactement.",
        elements: [
          { id: "a", texte: "A" },
          { id: "b", texte: "F" },
          { id: "c", texte: "M" },
          { id: "d", texte: "R" },
          { id: "e", texte: "T" },
          { id: "f", texte: "G" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : A, M et T se plient en deux le long d'un trait debout, au milieu. F, R et G n'ont aucun pli qui marche.",
        rate: "Pour chaque lettre, cherche un pli, debout ou couché, qui pose une moitié exactement sur l'autre. Certaines lettres n'en ont aucun.",
      },
      {
        type: "nombre",
        consigne: "On plie la feuille le long du trait rouge. Le point P est à 4 carreaux du pli. Combien de carreaux séparent P du point où il arrive ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 10, lignes: 4, quadrillage: true,
          segments: [{ de: [5, 0], a: [5, 4], classe: "t-rouge" }],
          points: [{ x: 1, y: 2, texte: "P", classe: "bleu" }],
          alt: "Un quadrillage de 10 carreaux sur 4. Un trait rouge debout le coupe en son milieu. Le point P est à 4 carreaux à gauche du trait.",
        },
        attendu: 8,
        unite: "carreaux",
        reussi: "Oui : 4 carreaux jusqu'au pli, et encore 4 de l'autre côté. P et son point d'arrivée sont à la même distance du pli.",
        rate: "P arrive de l'autre côté du pli, aussi loin de lui qu'au départ. Compte le chemin entier, d'un point à l'autre.",
        indices: {
          "4": "4 carreaux, c'est la distance de P au pli. Son point d'arrivée est de l'autre côté, encore 4 carreaux plus loin.",
          "0": "P ne reste pas sur place : il passe de l'autre côté du pli.",
          "5": "Compte les carreaux entre P et le trait rouge : il y en a 4. Puis continue de l'autre côté.",
        },
      },
      {
        type: "choix",
        consigne: "Le trait rouge coupe cette figure penchée en deux moitiés exactement pareilles. Si on plie le long du trait rouge, les deux moitiés se recouvrent-elles ?",
        figure: {
          type: "grille", de: [0, 0], colonnes: 8, lignes: 3, quadrillage: true,
          polygones: [{ points: [[1, 0], [5, 0], [7, 3], [3, 3]], classe: "q" }],
          segments: [{ de: [4, 0], a: [4, 3], classe: "t-rouge" }],
          alt: "Une figure à quatre côtés, penchée vers la droite : ses côtés du haut et du bas sont couchés, les deux autres sont penchés. Un trait rouge debout la coupe en deux moitiés pareilles.",
        },
        reponses: [
          { id: "a", texte: "Oui : deux moitiés pareilles se recouvrent toujours" },
          { id: "b", texte: "Non : en pliant, des pointes dépassent" },
          { id: "c", texte: "On ne peut pas le savoir sans découper la figure" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Les deux moitiés sont pareilles, mais pour les poser l'une sur l'autre il faudrait en faire tourner une, pas la plier. Au pliage, une pointe dépasse de chaque côté.",
          b: "Oui. La pointe du bas, à gauche, se rabat en bas à droite, là où il n'y a pas de papier. Deux moitiés pareilles ne suffisent pas : il faut qu'elles se recouvrent au pliage.",
          c: "On peut le savoir en suivant un coin. La pointe du bas, à gauche, se rabat en bas à droite : là, il n'y a pas de papier. Les moitiés ne se recouvrent pas.",
        },
      },
    ],
    mots: [
      { mot: "Axe de symétrie", texte: "Une droite le long de laquelle on peut plier une figure pour que ses deux moitiés se recouvrent exactement. Le rectangle en a deux." },
      { mot: "L'image d'un point", texte: "Le point sur lequel il arrive quand on plie. Un point et son image sont à la même distance de l'axe, juste en face l'un de l'autre." },
      { mot: "Deux moitiés pareilles ne suffisent pas", texte: "La diagonale coupe le rectangle en deux moitiés pareilles, mais elles ne se recouvrent pas au pliage : ce n'est pas un axe de symétrie." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas4: {
    accroche: [
      "Sur une feuille, deux traits partent du même point : ils forment un coin.",
      "Tu veux partager ce coin en deux coins exactement égaux, d'un seul trait qui part de la pointe.",
      "Tu n'as pas de rapporteur, l'outil qui mesure les angles : seulement un compas et une règle sans graduations.",
      "Peux-tu y arriver ?",
    ],
    figure: angle(0, "Deux traits épais partent du même point, à gauche, et s'écartent : l'un est couché, l'autre monte vers la droite."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : pour partager un angle, il faut d'abord le mesurer" },
        { id: "b", texte: "Oui, exactement, avec le compas et la règle" },
        { id: "c", texte: "Oui, mais à peu près seulement" },
      ],
      bonne: "b",
      relectures: {
        a: "Mesurer puis diviser par deux, c'est une façon de faire. Mais elle n'est pas obligatoire : le compas partage l'angle sans qu'on connaisse sa mesure.",
        b: "Gagné. Trois coups de compas et un trait de règle : l'angle est partagé en deux, exactement.",
        c: "À vue d'œil, ce serait à peu près. Mais le compas fait mieux : le trait tombe exactement au milieu de l'angle.",
      },
    },
    gestes: [
      {
        bouton: "Premier coup de compas",
        figure: angle(1, "L'angle. Un arc centré sur la pointe coupe ses deux côtés. Les deux points où il les coupe sont marqués en rouge."),
        texte: "On pique sur la pointe de l'angle et on trace un arc qui coupe les deux côtés. Les deux marques rouges sont à la même distance de la pointe : une sur chaque côté.",
      },
      {
        bouton: "Deux autres coups de compas",
        figure: angle(2, "L'angle et ses deux marques rouges. Deux petits arcs de même rayon, un depuis chaque marque, se croisent à l'intérieur de l'angle."),
        texte: "On pique sur une marque et on trace un petit arc, à l'intérieur de l'angle. Sans changer l'écartement, on fait pareil depuis l'autre marque. Les deux arcs se croisent.",
      },
      {
        bouton: "Tracer le trait",
        figure: angle(3, "Un trait rouge part de la pointe de l'angle et passe par le croisement des deux petits arcs. Il partage l'angle en deux angles égaux."),
        texte: "À la règle, on relie la pointe au croisement. Ce trait partage l'angle en deux angles égaux. Trois coups de compas ont suffi, et on n'a lu aucun nombre.",
      },
    ],
    aRefaire: "Trace un angle sur une feuille et partage-le en deux au compas. Puis plie la feuille le long de ton trait : les deux côtés de l'angle doivent tomber l'un sur l'autre.",
    defis: [
      {
        type: "choix",
        consigne: "Dans lequel de ces trois dessins le trait rouge partage-t-il l'angle en deux angles égaux ?",
        figure: (() => {
          const penches = [15, 42, 30];
          const svg = penches.map((penche, rang) => {
            const S = [18 + rang * 108, 104];
            return trait(S, vers(S, 84, 0), "t epais") + trait(S, vers(S, 84, 60), "t epais") + trait(S, vers(S, 84, penche), "t t-rouge")
              + mot([S[0] + 42, 124], "ABC"[rang], "gras");
          }).join("");
          return { type: "dessin", vue: [330, 134], alt: "Trois angles pareils, A, B et C. Dans A, le trait rouge est près du côté du bas. Dans B, il est près du côté du haut. Dans C, il est au milieu.", svg };
        })(),
        reponses: [{ id: "a", texte: "Le dessin A" }, { id: "b", texte: "Le dessin B" }, { id: "c", texte: "Le dessin C" }],
        bonne: "c",
        relectures: {
          a: "Dans le dessin A, le trait rouge est couché vers le côté du bas : l'angle du bas est bien plus petit que celui du haut.",
          b: "Dans le dessin B, le trait rouge est collé vers le côté du haut : l'angle du haut est bien plus petit que celui du bas.",
          c: "Oui : dans le dessin C, le trait rouge est aussi loin d'un côté que de l'autre. Les deux angles sont égaux.",
        },
      },
      {
        type: "ranger",
        consigne: "Remets dans l'ordre les gestes qui partagent un angle en deux angles égaux.",
        elements: [
          { id: "a", texte: "Un trait de règle, de la pointe au croisement des arcs" },
          { id: "b", texte: "Un arc depuis la pointe, qui coupe les deux côtés" },
          { id: "c", texte: "Un arc depuis chacune des deux marques, même écartement" },
        ],
        ordre: ["b", "c", "a"],
        reussi: "Oui : un arc depuis la pointe, deux arcs depuis les marques, puis le trait. Trois coups de compas et un coup de règle.",
        rate: "Par quoi commence-t-on ? Il faut d'abord deux marques à la même distance de la pointe, une sur chaque côté.",
      },
      {
        type: "choix",
        consigne: "Ici, on a posé les deux marques sans compas : l'une à 2 cm de la pointe, l'autre à 6 cm. Le trait rouge part de la pointe et passe par le milieu des deux marques. Partage-t-il l'angle en deux angles égaux ?",
        figure: (() => {
          const S = [44, 160];
          const P = vers(S, 50, 0);
          const Q = vers(S, 150, 60);
          const M = [dixieme((P[0] + Q[0]) / 2), dixieme((P[1] + Q[1]) / 2)];
          const pente = (Math.atan2(S[1] - M[1], M[0] - S[0]) * 180) / Math.PI;
          return {
            type: "dessin",
            vue: [300, 190],
            alt: "Un angle. Une marque est à 2 cm de la pointe sur le côté du bas, l'autre à 6 cm sur le côté du haut. Le trait rouge passe par leur milieu : il est bien plus près du côté du haut.",
            svg: trait(S, [270, 160], "t epais") + trait(S, vers(S, 170, 60), "t epais") + trait(P, Q, "d")
              + trait(S, vers(S, 170, pente), "t t-rouge") + point(S) + point(P, "bleu") + point(Q, "bleu") + point(M, "rouge")
              + mot([P[0], 178], "2 cm", "petit", "middle") + mot([Q[0] - 12, Q[1] + 2], "6 cm", "petit", "end") + mot([M[0] + 10, M[1] + 14], "milieu", "petit rouge", "start"),
          };
        })(),
        reponses: [
          { id: "a", texte: "Oui : il passe par le milieu des deux marques" },
          { id: "b", texte: "Non : il penche vers l'un des deux côtés" },
          { id: "c", texte: "On ne peut pas le savoir sans rapporteur" },
        ],
        bonne: "b",
        relectures: {
          a: "Passer par le milieu ne suffit pas. Les deux marques ne sont pas à la même distance de la pointe : le trait est tiré vers la plus lointaine. Voilà à quoi sert le premier coup de compas.",
          b: "Oui. Le trait est tiré vers la marque la plus lointaine. Pour qu'il tombe juste, les deux marques doivent être à la même distance de la pointe : c'est le travail du premier coup de compas.",
          c: "Pas besoin de rapporteur : sur le dessin, l'angle du haut est bien plus petit que celui du bas. Les deux marques ne sont pas à la même distance de la pointe.",
        },
      },
    ],
    mots: [
      { mot: "Le sommet", texte: "La pointe d'un angle : le point où ses deux côtés se rejoignent." },
      { mot: "La bissectrice", texte: "Le trait qui part du sommet d'un angle et le partage en deux angles égaux." },
      { mot: "Trois coups de compas", texte: "Un arc depuis le sommet, puis deux arcs de même rayon depuis les deux marques. Ils suffisent pour tracer la bissectrice, sans rapporteur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas5: {
    accroche: [
      "On dessine un triangle sur une feuille et on colorie ses trois coins.",
      "On le découpe, puis on déchire les trois coins et on les rassemble, pointe contre pointe, bord contre bord.",
      "Que vont-ils former, tous les trois ensemble ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 170],
      alt: "Un triangle. Ses trois coins sont coloriés : celui de gauche en rouge, celui de droite en bleu, celui du haut en vert.",
      svg: triangle(50, 60, { ax: 60, bx: 240, y: 150 }),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un tour complet, comme un disque" },
        { id: "b", texte: "Ça dépend du triangle : pointu, aplati, grand, petit" },
        { id: "c", texte: "Un demi-tour, avec un bord tout droit" },
      ],
      bonne: "c",
      relectures: {
        a: "Un tour complet, ce serait deux fois trop. Les trois coins ne remplissent qu'un demi-tour : leur bord forme une ligne droite.",
        b: "On pourrait le croire, tant les triangles sont différents. Pourtant, quand un coin s'ouvre, les deux autres se referment d'autant. Les trois ensemble font toujours un demi-tour.",
        c: "Gagné. Les trois coins rassemblés font un demi-tour, avec un bord tout droit. Et c'est vrai pour tous les triangles.",
      },
    },
    gestes: [
      {
        bouton: "Rassembler les trois coins",
        figure: {
          type: "dessin",
          vue: [300, 130],
          alt: "Les trois coins, rouge, bleu et vert, posés pointe contre pointe. Ensemble, ils forment un demi-disque : leur bord du bas suit une ligne droite.",
          svg: eventail(50, 60, [150, 104], 80),
        },
        texte: "Pointe contre pointe, les trois coins se rangent côte à côte, sans trou et sans se chevaucher. Leur bord du bas suit une ligne bien droite : à eux trois, ils font un demi-tour.",
      },
      {
        bouton: "Essayer un triangle aplati",
        figure: {
          type: "dessin",
          vue: [300, 190],
          alt: "En haut, un triangle très aplati : deux coins pointus, rouge et bleu, et un coin vert très ouvert. En bas, ses trois coins rassemblés forment encore un demi-disque.",
          svg: triangle(20, 30, { ax: 30, bx: 270, y: 76, rayon: 36 }) + eventail(20, 30, [150, 174], 70),
        },
        texte: "Un triangle très aplati : deux coins pointus et un coin très ouvert. Rassemblés, ils font encore un demi-tour. Le grand coin vert prend la place que les deux petits laissent libre.",
      },
      {
        bouton: "Compter en degrés",
        figure: {
          type: "tableau",
          entetes: ["Triangle", "Ses trois angles", "En tout"],
          lignes: [["le premier", "50° + 60° + 70°", "180°"], ["l'aplati", "20° + 30° + 130°", "180°"]],
          surligner: [[0, 2], [1, 2]],
          alt: "Un tableau. Premier triangle : 50 degrés plus 60 degrés plus 70 degrés, 180 degrés en tout. Triangle aplati : 20 plus 30 plus 130, 180 degrés en tout.",
        },
        texte: "Les angles se mesurent en degrés. Un angle droit, comme le coin d'une feuille, mesure 90°. Le demi-tour en vaut deux : 180°. Les trois angles d'un triangle font donc toujours 180° en tout.",
      },
    ],
    aRefaire: "Avec un adulte pour les ciseaux, découpe un triangle dans une feuille. Colorie ses trois coins, déchire-les et pose-les pointe contre pointe. Recommence avec un triangle très pointu, puis avec un triangle très aplati.",
    defis: [
      {
        type: "nombre",
        consigne: "Dans ce triangle, deux angles mesurent 40° et 60°. Combien mesure le troisième ?",
        figure: {
          type: "dessin",
          vue: [300, 170],
          alt: "Un triangle. L'angle de gauche mesure 40 degrés, l'angle de droite 60 degrés. L'angle du haut porte un point d'interrogation.",
          svg: triangle(40, 60, { ax: 50, bx: 250, y: 150, noms: ["40°", "60°", "?"] }),
        },
        attendu: 80,
        unite: "°",
        reussi: "Oui : 40 + 60 = 100, et il manque 80 pour arriver à 180. Le troisième angle mesure 80°.",
        rate: "Additionne les deux angles connus, puis cherche ce qui manque pour arriver au total des trois angles.",
        indices: {
          "100": "100°, c'est ce que font les deux angles connus ensemble. Le troisième est ce qui manque pour arriver à 180°.",
          "260": "Tu es parti de 360°, un tour complet. Les trois angles d'un triangle ne font qu'un demi-tour : 180°.",
        },
      },
      {
        type: "cocher",
        consigne: "Voici cinq trios d'angles. Coche ceux qui peuvent être les trois angles d'un triangle.",
        elements: [
          { id: "a", texte: "60°, 60° et 60°" },
          { id: "b", texte: "90°, 60° et 40°" },
          { id: "c", texte: "100°, 50° et 30°" },
          { id: "d", texte: "90°, 90° et 10°" },
          { id: "e", texte: "120°, 40° et 20°" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : dans ces trois trios, le total fait 180°. Dans les deux autres, il fait 190° : un tel triangle n'existe pas.",
        rate: "Additionne les trois angles de chaque trio. Un seul total donne un triangle.",
      },
      {
        type: "nombre",
        consigne: "Une équerre a trois angles de 30°, 60° et 90°. Une équerre géante, pour le tableau de la classe, a la même forme, avec des côtés trois fois plus longs. Combien font ses trois angles, en tout ?",
        attendu: 180,
        unite: "°",
        reussi: "Oui : 180°, comme pour tous les triangles. Agrandir un triangle allonge ses côtés, pas ses angles.",
        rate: "Les côtés ont grandi. Mais les coins de l'équerre sont-ils plus ouverts pour autant ?",
        indices: {
          "540": "Les côtés sont trois fois plus longs, pas les angles. L'équerre géante garde les mêmes coins : 30°, 60° et 90°.",
          "360": "360°, c'est un tour complet. Les trois angles d'un triangle, même géant, font un demi-tour.",
        },
      },
    ],
    mots: [
      { mot: "Le degré", texte: "L'unité qui mesure les angles. On l'écrit avec un petit rond : un angle droit mesure 90°." },
      { mot: "L'angle plat", texte: "Un angle ouvert en demi-tour : ses deux côtés forment une ligne droite. Il mesure 180°, deux angles droits." },
      { mot: "La somme des angles", texte: "Les trois angles d'un triangle, mis bout à bout, font toujours un angle plat : 180°. Grand ou petit, pointu ou aplati, cela ne change pas." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas6: {
    accroche: [
      "Tu as trois baguettes : une de 3 cm, une de 4 cm et une de 8 cm.",
      "Tu veux en faire un triangle, en les faisant se toucher par les bouts.",
      "Vas-tu y arriver ?",
    ],
    figure: baguettes([3, 4, 8], "Trois baguettes rangées l'une sous l'autre : une rouge de 3 cm, une bleue de 4 cm et une noire de 8 cm."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : les deux petites ne pourront pas se rejoindre" },
        { id: "b", texte: "Oui : avec trois baguettes, on fait toujours un triangle" },
        { id: "c", texte: "Oui, mais un triangle très aplati" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Les deux petites, même mises bout à bout, sont trop courtes pour aller d'un bout à l'autre de la grande.",
        b: "Trois côtés ne suffisent pas toujours. Ici, les deux petites baguettes font 7 cm à elles deux, et la grande en fait 8 : elles ne peuvent pas se rejoindre.",
        c: "Même tout aplati, le triangle ne se ferme pas : couchées bout à bout, les deux petites font 7 cm, et il en faudrait plus de 8.",
      },
    },
    gestes: [
      {
        bouton: "Poser la grande baguette",
        figure: (() => {
          const A = [62, 150];
          const B = [62 + 8 * CM, 150];
          return {
            type: "dessin",
            vue: [300, 180],
            alt: "La baguette de 8 cm est posée à plat. La baguette rouge de 3 cm part de son bout gauche, la bleue de 4 cm de son bout droit. Elles se penchent l'une vers l'autre sans se toucher.",
            svg: arc(A, 3 * CM, 0, 90, "d") + arc(B, 4 * CM, 90, 180, "d")
              + trait(A, B, COULEURS[2]) + trait(A, vers(A, 3 * CM, 40), COULEURS[0]) + trait(B, vers(B, 4 * CM, 145), COULEURS[1])
              + mot([150, 171], "8 cm", "gras") + mot([70, 112], "3 cm", "gras rouge", "end") + mot([226, 98], "4 cm", "gras bleu", "start"),
          };
        })(),
        texte: "On pose la baguette de 8 cm. On accroche celle de 3 cm à un bout, celle de 4 cm à l'autre, et on les fait tourner l'une vers l'autre. Leurs pointes ne se rencontrent jamais.",
      },
      {
        bouton: "Les coucher bout à bout",
        figure: (() => {
          const x = 62;
          return {
            type: "dessin",
            vue: [300, 96],
            alt: "Les baguettes de 3 cm et de 4 cm sont couchées bout à bout au-dessus de celle de 8 cm. Elles s'arrêtent 1 cm avant le bout de la grande.",
            svg: trait([x, 62], [x + 8 * CM, 62], COULEURS[2]) + trait([x, 46], [x + 3 * CM - 3, 46], COULEURS[0]) + trait([x + 3 * CM + 3, 46], [x + 7 * CM, 46], COULEURS[1])
              + trait([x + 7 * CM, 36], [x + 7 * CM, 70], "d") + trait([x + 8 * CM, 36], [x + 8 * CM, 70], "d")
              + mot([x + 1.5 * CM, 30], "3 cm", "gras rouge") + mot([x + 5 * CM, 30], "4 cm", "gras bleu") + mot([x + 7.5 * CM, 28], "1 cm", "petit") + mot([150, 86], "8 cm", "gras"),
          };
        })(),
        texte: "Même couchées bout à bout sur la grande, les deux petites ne font que 3 + 4 = 7 cm. Il manque 1 cm pour atteindre l'autre bout. Le triangle ne peut pas se fermer.",
      },
      {
        bouton: "Changer la 3 cm pour une 6 cm",
        figure: (() => {
          const A = [62, 100];
          const B = [62 + 8 * CM, 100];
          // Le sommet : à « x » cm du bout gauche le long de la grande baguette (6² − 4² + 8²) / (2 × 8).
          const x = (36 - 16 + 64) / 16;
          const C = [dixieme(62 + x * CM), dixieme(100 - Math.sqrt(36 - x * x) * CM)];
          return {
            type: "dessin",
            vue: [300, 130],
            alt: "Un triangle fermé : la baguette de 8 cm en bas, une baguette rouge de 6 cm à gauche et la bleue de 4 cm à droite. Leurs pointes se touchent en haut.",
            svg: trait(A, B, COULEURS[2]) + trait(A, C, COULEURS[0]) + trait(B, C, COULEURS[1])
              + mot([150, 121], "8 cm", "gras") + mot([112, 58], "6 cm", "gras rouge", "end") + mot([218, 64], "4 cm", "gras bleu", "start"),
          };
        })(),
        texte: "Avec une baguette de 6 cm à la place de celle de 3 cm, les deux font 6 + 4 = 10 cm bout à bout : plus que 8. Cette fois, les pointes se rejoignent et le triangle se ferme.",
      },
    ],
    aRefaire: "Casse des spaghettis crus en morceaux de 3 cm, 4 cm et 8 cm, mesurés à la règle, et essaie de fermer le triangle. Puis change un morceau jusqu'à ce que ça marche.",
    defis: [
      {
        type: "choix",
        consigne: "Tu as une baguette de 10 cm. Avec quelles deux autres baguettes peux-tu fermer un triangle ?",
        reponses: [{ id: "a", texte: "4 cm et 5 cm" }, { id: "b", texte: "2 cm et 7 cm" }, { id: "c", texte: "6 cm et 7 cm" }],
        bonne: "c",
        relectures: {
          a: "4 + 5 = 9 cm : c'est moins que 10. Ces deux baguettes ne se rejoignent pas.",
          b: "2 + 7 = 9 cm : c'est moins que 10. Ces deux baguettes ne se rejoignent pas.",
          c: "Oui : 6 + 7 = 13 cm, c'est plus que 10. Les deux baguettes se rejoignent.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche les trios de baguettes avec lesquels on peut fermer un triangle.",
        elements: [
          { id: "a", texte: "2 cm, 2 cm et 9 cm" },
          { id: "b", texte: "5 cm, 5 cm et 5 cm" },
          { id: "c", texte: "1 cm, 6 cm et 10 cm" },
          { id: "d", texte: "3 cm, 4 cm et 5 cm" },
          { id: "e", texte: "6 cm, 7 cm et 12 cm" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. 5 + 5 = 10, plus que 5. 3 + 4 = 7, plus que 5. 6 + 7 = 13, plus que 12. Dans les deux autres trios, les petites sont trop courtes.",
        rate: "Dans chaque trio, repère la plus longue baguette, puis mets les deux autres bout à bout. Sont-elles plus longues qu'elle ?",
      },
      {
        type: "choix",
        consigne: "Trois baguettes : 3 cm, 5 cm et 8 cm. Peut-on fermer un triangle ?",
        figure: baguettes([3, 5, 8], "Trois baguettes rangées l'une sous l'autre : une rouge de 3 cm, une bleue de 5 cm et une noire de 8 cm."),
        reponses: [
          { id: "a", texte: "Oui : 3 + 5 = 8, ça tombe juste" },
          { id: "b", texte: "Non : les deux petites se couchent à plat sur la grande" },
          { id: "c", texte: "Oui, un triangle très pointu" },
        ],
        bonne: "b",
        relectures: {
          a: "Ça tombe juste, et c'est bien le problème : pour se rejoindre, les deux petites doivent se coucher sur la grande. Il ne reste aucune place pour un triangle.",
          b: "Oui. 3 + 5 = 8 : les deux petites ne se rejoignent que couchées sur la grande. Pour un vrai triangle, il faut qu'elles soient plus longues qu'elle, pas égales.",
          c: "Pour se rejoindre, les deux petites doivent se coucher complètement sur la grande : on obtient un trait, pas un triangle.",
        },
      },
    ],
    mots: [
      { mot: "Bout à bout", texte: "Mettre deux longueurs à la suite l'une de l'autre, c'est les additionner : 3 cm et 4 cm bout à bout font 7 cm." },
      { mot: "L'inégalité triangulaire", texte: "Un triangle ne se ferme que si son plus long côté est plus court que les deux autres mis bout à bout. Avec 3, 4 et 8, c'est raté." },
      { mot: "Quand ça tombe juste", texte: "Si les deux petits côtés font exactement la longueur du grand, ils se couchent sur lui : on obtient un trait, pas un triangle." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // L'étape du collège (14 décembre 2026), pour le parcours de maths de seconde. La scène est un
  // dessin : à l'atelier, le compteur écrirait 90° avant qu'on ait parié. Les gestes et le
  // premier défi se jouent dans l'atelier du repère (le mode « cercle », voir repere.js).
  compas10: {
    accroche: [
      "Plante deux piquets A et B, et tends un fil entre eux : c'est le diamètre d'un cercle.",
      "Promène-toi sur ce cercle en regardant les deux piquets à la fois.",
      "Sous quel angle les vois-tu, quand tu changes de place ?",
    ],
    figure: promenade(
      { promeneurs: [{ place: 125, nom: "M" }, { place: 290, nom: "N" }] },
      "Un cercle et son diamètre [AB], un fil tendu entre deux piquets. Deux promeneurs, M et N, sont sur le cercle, reliés à A et à B. L'angle sous lequel chacun les voit porte un point d'interrogation.",
    ),
    pari: {
      reponses: [
        { id: "a", texte: "Plus ouvert tout en haut, face au milieu du fil" },
        { id: "b", texte: "Plus ouvert près d'un piquet" },
        { id: "c", texte: "Toujours le même : un angle droit" },
      ],
      bonne: "c",
      relectures: {
        a: "Tout en haut, l'angle vaut 90°. Sur le côté aussi, et sous le fil : promène M, le compteur dit 90° partout. Le triangle AMB est rectangle en M, où que soit M sur le cercle.",
        b: "Près d'un piquet, le fil vers lui raccourcit et l'autre s'allonge, mais l'angle entre les deux reste 90°. Au piquet lui-même, il n'y a plus de triangle : le curseur saute par-dessus.",
        c: "Gagné. Partout sur le cercle, l'angle AMB vaut 90° : le triangle AMB est rectangle en M. Son côté [AB] est un diamètre du cercle qui passe par ses trois sommets.",
      },
    },
    gestes: [
      {
        bouton: "Faire le tour",
        figure: auSol({ mode: "cercle" }, { depart: 135, alt: "Un quadrillage, le cercle de diamètre [AB], et un point M qui en fait le tour, relié à A et à B ; le compteur mesure l'angle AMB." }),
        texte: "Promène M sur le cercle, tout autour, au-dessus du fil comme en dessous. Le compteur mesure l'angle AMB : 90° partout. Le triangle AMB est toujours rectangle en M. Son côté [AB] est un diamètre de son cercle circonscrit, le cercle qui passe par A, M et B.",
      },
      {
        bouton: "Mesurer OM",
        figure: auSol({ mode: "cercle" }, { depart: 60, alt: "Le cercle, le triangle AMB rectangle en M, et la médiane [OM] en pointillés, du centre O au point M." }),
        texte: "O, le centre, est le milieu de [AB] : OA = OB = 5. M est sur le cercle, donc OM = 5 aussi, la moitié de AB = 10. Dans le triangle rectangle AMB, [OM] est la médiane issue de l'angle droit : elle vaut la moitié de l'hypoténuse.",
      },
      {
        bouton: "Quitter le cercle",
        figure: auSol({ mode: "cercle", promenade: 2 }, { depart: 0, reglages: [{ ...LA_PROMENADE, valeurs: [{ nom: "une droite", valeur: 2 }, { nom: "le cercle", valeur: 1 }] }], alt: "Le cercle, et une droite en pointillés qui le traverse ; M se promène sur la droite. Un réglage le ramène sur le cercle." }),
        texte: "Promène M sur la droite y = 3. Dans le cercle, l'angle AMB s'ouvre : environ 118° en (0 ; 3). Hors du cercle, il se ferme : environ 56° en (6 ; 3). Il n'est droit qu'à deux endroits. Réciproquement : si l'angle en M est droit, M est sur le cercle.",
      },
    ],
    aRefaire: "Trace au compas un cercle de 5 cm de rayon, et à la règle un diamètre [AB]. Place trois points M sur le cercle, n'importe où, et relie chacun à A et à B. Glisse le coin d'une feuille dans chaque angle en M : épouse-t-il l'angle exactement ?",
    defis: [
      {
        type: "atelier",
        consigne: "M se promène sur la droite y = 3. Arrête-le là où l'angle AMB est droit.",
        figure: auSol({ mode: "cercle", promenade: 2 }, { depart: 0, objectif: { corps: "x", mode: "arreter", mesure: { cle: "droit", min: 1 } }, alt: "Le cercle de diamètre [AB] et la droite y = 3 ; M glisse sur la droite, relié à A et à B." }),
        reussi: "Oui : en (4 ; 3) ou en (−4 ; 3), là où la droite coupe le cercle. OM = 5 : M est bien sur le cercle de diamètre [AB].",
        rate: "Dans le cercle, l'angle est trop ouvert ; dehors, trop fermé. Cherche l'endroit où la droite traverse le cercle.",
      },
      {
        type: "nombre",
        consigne: "Un triangle est rectangle, et son hypoténuse mesure 13 cm. Combien mesure la médiane issue de l'angle droit, en centimètres ?",
        attendu: 6.5,
        unite: "cm",
        reussi: "Oui : 6,5 cm. Le cercle de diamètre l'hypoténuse passe par le sommet de l'angle droit : la médiane est un rayon, la moitié de 13.",
        rate: "La médiane va du sommet de l'angle droit au milieu de l'hypoténuse, le centre du cercle. Ce sommet est sur le cercle.",
        indices: {
          "13": "13 cm, c'est toute l'hypoténuse, le diamètre. La médiane va du sommet de l'angle droit au centre du cercle : c'est un rayon.",
          "26": "26 cm, c'est le double. La médiane est un rayon du cercle de diamètre l'hypoténuse : la moitié de 13, pas le double.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. A, B et C sont sur un cercle de centre O, mais la corde [AB] ne passe pas par O. Le triangle ABC est-il rectangle en C ?",
        figure: promenade(
          { a: 200, b: 340, promeneurs: [{ place: 100, nom: "C" }], centre: true },
          "Un cercle de centre O. La corde [AB] passe sous le centre, sans le toucher. Le point C, en haut du cercle, est relié à A et à B ; son angle porte un point d'interrogation.",
        ),
        reponses: [
          { id: "a", texte: "Oui : ses trois sommets sont sur un cercle" },
          { id: "b", texte: "Non : [AB] n'est pas un diamètre" },
          { id: "c", texte: "Ça dépend de la place de C sur le cercle" },
        ],
        bonne: "b",
        relectures: {
          a: "Trois points d'un cercle font toujours un triangle, mais pas forcément rectangle : il faudrait qu'un côté soit un diamètre. [AB] ne passe pas par le centre O : l'angle en C n'est pas droit.",
          b: "Oui. La règle demande qu'un côté soit un diamètre. [AB] ne passe pas par le centre O : ce n'est qu'une corde, et l'angle en C n'est pas droit.",
          c: "Où que soit C sur le cercle, l'angle en C n'est droit que si [AB] est un diamètre. Ici, [AB] ne passe pas par O : l'angle en C n'est droit nulle part.",
        },
      },
    ],
    mots: [
      { mot: "Le triangle dans le demi-cercle", texte: "Si un côté d'un triangle est un diamètre de son cercle circonscrit, le triangle est rectangle au troisième sommet. Le cercle circonscrit passe par les trois sommets." },
      { mot: "La réciproque", texte: "Réciproquement, le cercle de diamètre l'hypoténuse d'un triangle rectangle passe par le sommet de l'angle droit. Sur la droite y = 3, l'angle n'était droit que sur le cercle." },
      { mot: "La médiane", texte: "La médiane issue de l'angle droit va de ce sommet au milieu de l'hypoténuse, le centre du cercle : elle vaut la moitié de l'hypoténuse. Pour AB = 10, OM = 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  compas12: {
    accroche: [
      "Le soleil est juste au-dessus d'un sol plat. Un poteau penché projette son ombre.",
      "Ses rayons tombent tout droit : l'ombre du sommet A tombe juste en dessous de lui.",
      "Le point du sol le plus proche de A est-il cette ombre, ou le pied du poteau ?",
    ],
    figure: auSol({ mode: "projete", terrain: 1 }, { depart: 6, alt: "Un sol plat, un poteau penché de sommet A, le soleil au-dessus et l'ombre au sol. Un point M glisse sur le sol, relié à A par un fil." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le pied du poteau : le poteau touche le sol là" },
        { id: "b", texte: "L'ombre du sommet : le fil y tombe à angle droit" },
        { id: "c", texte: "Un point entre les deux" },
      ],
      bonne: "b",
      relectures: {
        a: "Au pied du poteau, AM = 5, la longueur du poteau penché. Glisse M vers l'ombre : AM raccourcit jusqu'à 4, quand le fil tombe à angle droit sur le sol. Le plus court, c'est la perpendiculaire.",
        b: "Oui. Le point H où la perpendiculaire au sol passant par A touche le sol est le plus proche : AH = 4. Pour tout autre point M, le triangle AHM est rectangle en H, et AM, son hypoténuse, est plus long.",
        c: "Entre les deux, AM vaut encore plus que 4. Le plus court est pile à l'ombre H, là où l'angle en M est droit : AH = 4.",
      },
    },
    gestes: [
      {
        bouton: "Promener M",
        figure: auSol({ mode: "projete", terrain: 1 }, { depart: 8, alt: "Le sol plat, le poteau, et le point M relié au sommet A ; le compteur donne AM et l'angle en M." }),
        texte: "Glisse M sur le sol et regarde AM. Il raccourcit, puis rallonge : son plus petit, 4, tombe en H, pile sous A, là où le fil fait un angle droit avec le sol. H est le projeté orthogonal de A sur le sol.",
      },
      {
        bouton: "Pythagore le prouve",
        figure: auSol({ mode: "projete", terrain: 1 }, { depart: 5, alt: "Le point M à deux carreaux de H : le triangle AHM est rectangle en H." }),
        texte: "Pour M à 2 de H, le triangle AHM est rectangle en H : AM² = AH² + HM² = 16 + 4 = 20, et AM ≈ 4,47. Dès que M quitte H, HM² s'ajoute : AM est plus long que AH. La distance de A au sol, c'est AH = 4.",
      },
      {
        bouton: "Sur une pente",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1.5, reglages: [{ ...LE_TERRAIN, valeurs: [{ nom: "en pente", valeur: 2 }, { nom: "plat", valeur: 1 }] }], alt: "Un sol en pente : l'ombre du sommet tombe juste en dessous de A, mais le point le plus proche est ailleurs." }),
        texte: "Sur une pente, le soleil met encore l'ombre juste en dessous de A. Mais le point le plus proche n'y est plus : c'est H, au pied de la perpendiculaire à la pente. Le projeté orthogonal se fait toujours à angle droit avec la droite.",
      },
    ],
    aRefaire: "Le soir, pose une lampe juste au-dessus d'une table. Tiens un crayon penché, la pointe sur la table, et regarde l'ombre de son autre bout. Redresse-le, penche-le : l'ombre du crayon est-elle jamais plus longue que le crayon ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le poteau est maintenant sur une pente. Trouve le point M du sol le plus proche du sommet A.",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1, objectif: { corps: "x", mode: "arreter", mesure: { cle: "pied", min: 1 } }, alt: "Le sol en pente, le poteau, le sommet A et le point M qu'on glisse sur la pente." }),
        reussi: "Oui : M est en H, AM = 5, et l'angle en M est droit. Ce n'est pas le point juste sous A : sur une pente, la perpendiculaire penche avec le sol.",
        rate: "Fais grandir l'angle en M jusqu'à 90° : c'est là que AM est le plus court.",
      },
      {
        type: "nombre",
        consigne: "Le sommet d'un mât est à 12 m d'un sol plat. Un câble tendu va du sommet à un point du sol situé à 5 m du pied H de la perpendiculaire. Quelle est la longueur du câble, en mètres ?",
        attendu: 13,
        unite: "m",
        reussi: "Oui : le triangle est rectangle en H. AM² = 12² + 5² = 144 + 25 = 169, et AM = 13 m, plus long que les 12 m de AH.",
        rate: "Le câble est l'hypoténuse du triangle rectangle en H : AM² = AH² + HM².",
        indices: {
          "17": "12 + 5 = 17 serait le chemin qui descend, puis longe le sol. Le câble coupe tout droit : √(12² + 5²) = 13.",
          "12": "12 m, c'est la distance la plus courte, AH. Le câble arrive 5 m plus loin : il est plus long, √(144 + 25) = 13.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la pente, l'ombre du sommet tombe en V, juste en dessous de A, et AV = 6,25. La distance de A à la pente vaut-elle 6,25 ?",
        figure: auSol({ mode: "projete", terrain: 2 }, { depart: 1.5, alt: "Le sol en pente : l'ombre V, juste sous A, et le point M posé tout près." }),
        reponses: [
          { id: "a", texte: "Oui : l'ombre tombe tout droit, c'est le plus court" },
          { id: "b", texte: "Non : elle se mesure à angle droit avec la pente, AH = 5" },
          { id: "c", texte: "Oui : une distance au sol se mesure à la verticale" },
        ],
        bonne: "b",
        relectures: {
          a: "Tout droit vers le bas n'est pas à angle droit avec une pente. Le triangle AHV est rectangle en H : AV est son hypoténuse, plus longue que AH = 5. La distance de A à la pente, c'est AH.",
          b: "Oui. La distance d'un point à une droite se mesure sur la perpendiculaire : AH = 5. AV = 6,25 est l'hypoténuse du triangle AHV, rectangle en H. Sur un sol plat, H et l'ombre se confondent ; sur une pente, non.",
          c: "À la verticale, seulement quand le sol est horizontal. Sur la pente, la perpendiculaire penche avec le sol : AH = 5, plus court que AV = 6,25.",
        },
      },
    ],
    mots: [
      { mot: "Le projeté orthogonal", texte: "Le projeté orthogonal du point A sur la droite d est le point H de d tel que (AH) est perpendiculaire à d." },
      { mot: "Le point le plus proche", texte: "Pour tout autre point M de d, le triangle AHM est rectangle en H : AM² = AH² + HM², donc AM est plus long que AH." },
      { mot: "La distance à une droite", texte: "La distance du point A à la droite d, c'est la longueur AH, mesurée sur la perpendiculaire, jamais en biais." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Ajoutée le 14 décembre 2026, au bout de l'île : les cas d'égalité des triangles (la 4e).
  compas13: {
    accroche: [
      "Ton ami doit tracer exactement le même triangle que toi, mais il ne le voit pas.",
      "Tu le lui dictes au téléphone : des longueurs, des angles.",
      "Combien de mesures faut-il lui donner, et lesquelles ?",
    ],
    figure: auTelephone("À gauche, ton triangle ABC, posé sur son côté AB. À droite, le téléphone de ton ami, avec un point d'interrogation : il attend tes mesures, sans voir le triangle."),
    pari: {
      reponses: [
        { id: "a", texte: "Les six : les trois côtés et les trois angles" },
        { id: "b", texte: "Trois, mais pas n'importe lesquelles" },
        { id: "c", texte: "Trois, n'importe lesquelles" },
      ],
      bonne: "b",
      relectures: {
        a: "Les six marchent, mais c'est trop : trois mesures bien choisies fixent déjà tout le reste. Dicte seulement les trois côtés, et regarde : les angles viennent tout seuls.",
        b: "Gagné. Trois mesures suffisent, si elles sont bien choisies : les trois côtés, ou un côté et les deux angles à ses bouts, ou deux côtés et l'angle entre eux. Trois angles, non. Regarde pourquoi.",
        c: "Pas n'importe lesquelles : avec trois angles, ton ami trace un triangle de la bonne forme, mais grand comme il veut. Il faut au moins une longueur, et des mesures bien placées.",
      },
    },
    gestes: [
      {
        bouton: "Dicter les trois côtés",
        figure: troisCotes("Le côté AB de 6 cm. Un arc de 5 cm autour de A et un arc de 4 cm autour de B se croisent deux fois : au-dessus de AB, un triangle plein ; au-dessous, le même en pointillés, retourné."),
        texte: "Tu dictes 6 cm, 5 cm et 4 cm. Ton ami trace [AB] de 6 cm, puis un arc de 5 cm autour de A et un arc de 4 cm autour de B. Les arcs se croisent deux fois : c'est le même triangle, retourné. Les angles, il ne les a pas choisis : ils sont venus tout seuls.",
      },
      {
        bouton: "Dicter un ou deux angles",
        figure: deuxDictees("À gauche, un côté de 6 cm et des angles de 50° et 60° à ses bouts : les demi-droites se croisent en un point. À droite, deux côtés de 5 cm et 4 cm, et l'angle de 70° entre eux."),
        texte: "Un côté et les deux angles à ses bouts : de chaque bout, une demi-droite au rapporteur, et elles ne se croisent qu'en un point. Deux côtés et l'angle entre eux : on trace l'angle, on reporte les deux longueurs, on ferme. Chaque fois, un seul triangle.",
      },
      {
        bouton: "Dicter trois angles",
        figure: troisAngles("Deux triangles aux mêmes angles, 50°, 60° et 70°, coloriés pareil : un petit à gauche, un grand à droite."),
        texte: "Tu dictes 50°, 60° et 70°. Ton ami peut tracer un triangle grand comme un timbre, ou comme un mur : même forme, pas même taille, et ils ne se superposent pas. Le troisième angle ne lui apprend d'ailleurs rien : 180 − 50 − 60 = 70.",
      },
    ],
    aRefaire: "Trace au compas et à la règle un triangle de 6 cm, 5 cm et 4 cm. Dicte ces trois longueurs à quelqu'un, qui le trace sur une autre feuille sans voir le tien. Superposez les deux feuilles contre une vitre, en plein jour : les triangles se recouvrent, quitte à retourner une feuille.",
    defis: [
      {
        type: "cocher",
        consigne: "Au téléphone, quelles dictées permettent à ton ami de tracer un triangle, et un seul ? Coche-les.",
        elements: [
          { id: "a", texte: "7 cm, 5 cm et 4 cm" },
          { id: "b", texte: "[AB] de 6 cm, 50° en A et 60° en B" },
          { id: "c", texte: "Trois angles : 40°, 60° et 80°" },
          { id: "d", texte: "AB = 5 cm, AC = 4 cm et 70° en A" },
          { id: "e", texte: "3 cm, 4 cm et 8 cm" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. Trois côtés ; un côté et les deux angles à ses bouts ; deux côtés et l'angle entre eux : un seul triangle. Trois angles laissent la taille libre, et 3 cm, 4 cm et 8 cm ne ferment pas : 3 + 4 est plus court que 8.",
        rate: "Une dictée suffit quand ton ami n'a plus aucun choix, ni de forme ni de taille. Repense aux trois dictées qui marchent, et vérifie aussi que le triangle existe.",
      },
      {
        type: "nombre",
        consigne: "Tu dictes [AB] de 6 cm, un angle de 40° en A et un angle de 75° en C. Pour tracer au rapporteur, ton ami veut l'angle en B. Combien mesure-t-il ?",
        attendu: 65,
        unite: "°",
        reussi: "Oui : 180 − 40 − 75 = 65°. Avec [AB] et ses deux angles, 40° en A et 65° en B, ton ami trace le triangle. Deux angles et un côté suffisent toujours : le troisième angle s'en déduit.",
        rate: "Les trois angles d'un triangle font 180° : retire de 180 les deux angles dictés.",
        indices: {
          "115": "115, c'est la somme des deux angles dictés. Les trois angles d'un triangle font 180° : il reste 180 − 115.",
          "140": "180 − 40 = 140 : il manque encore l'angle en C. 180 − 40 − 75.",
          "105": "180 − 75 = 105 : il manque encore l'angle en A. 180 − 40 − 75.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Tu dictes : « AB = 6 cm, BC = 4 cm, et l'angle en A mesure 30° ». Trois mesures, dont un angle : ton ami tracera-t-il à coup sûr ton triangle ?",
        figure: dicteePiegee("Le côté AB de 6 cm, et une demi-droite qui part de A en faisant un angle de 30° avec AB. Le point C est quelque part sur cette demi-droite, à 4 cm de B."),
        reponses: [
          { id: "a", texte: "Oui : trois mesures, dont un angle, c'est assez" },
          { id: "b", texte: "Non : l'arc de 4 cm coupe la demi-droite deux fois" },
          { id: "c", texte: "Non : seules trois longueurs fixent un triangle" },
        ],
        bonne: "b",
        relectures: {
          a: "Trace-le : un arc de 4 cm autour de B coupe la demi-droite deux fois, à environ 2,6 cm et 7,8 cm de A. Deux triangles différents : l'angle dicté n'est pas entre les deux côtés dictés.",
          b: "Oui. L'angle de 30° est en A, mais les côtés dictés se rejoignent en B : il n'est pas entre eux. L'arc de 4 cm autour de B coupe la demi-droite à environ 2,6 cm et 7,8 cm de A : deux triangles.",
          c: "Trois longueurs suffisent, mais pas seulement : un côté et ses deux angles, ou deux côtés et l'angle entre eux, marchent aussi. Ici, l'angle n'est pas entre les deux côtés : deux triangles possibles.",
        },
      },
    ],
    mots: [
      { mot: "Des triangles égaux", texte: "Deux triangles qui se superposent, quitte à retourner l'un : mêmes trois côtés, mêmes trois angles." },
      { mot: "Les trois dictées qui suffisent", texte: "Les trois côtés ; un côté et les deux angles à ses bouts ; deux côtés et l'angle entre eux. Chacune ne laisse qu'un triangle." },
      { mot: "Ce qui ne suffit pas", texte: "Trois angles : la forme, sans la taille. Deux côtés et un angle qui n'est pas entre eux : parfois deux triangles." },
    ],
  },
};
