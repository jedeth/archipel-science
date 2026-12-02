/*
  LES PARTS DU GÂTEAU : LE MONDE DES FRACTIONS
  ============================================
  Ce fichier est « le monde » de l'île « Les parts du gâteau » (étapes parts1 à parts5).
  Tout ce que les écrans affichent de vrai sur les fractions est calculé ici, puis vérifié
  par parts.test.js. Les écrans ne font que dessiner.

  UNE FRACTION est un petit objet { haut, bas } : « haut » est le numérateur (combien de
  parts on prend), « bas » le dénominateur (en combien de parts égales on a coupé).
  Les deux sont des nombres ENTIERS. On ne passe jamais par un nombre à virgule pour
  comparer deux fractions : 1/3 s'écrit 0,333… et l'ordinateur l'arrondit. On compare donc
  « en croix », avec des entiers : a/b et c/d sont égales quand a × d = c × b. Exact.

  QUATRE CHAPITRES :
    1. les fractions (égales, plus grandes, recoupées, simplifiées) ;
    2. le disque (un gâteau, une tarte, une pizza vus de dessus), compté en TOURS ;
    3. la bande qui va de 0 à 1 ;
    4. la fraction d'un nombre (les trois quarts de 24 élèves).

  LES TOURS. Sur un disque, on repère un coup de couteau par la part de tour qu'il faut
  faire pour l'atteindre, en partant du haut et en tournant comme les aiguilles d'une
  montre : 0 est en haut, 0,25 à droite, 0,5 en bas, 0,75 à gauche. Un tiers de gâteau
  couvre un tiers de tour : avec cette unité, la taille d'une part EST sa fraction.

  Logique pure : ni écran, ni Giac.
*/

// ---- 1. Les fractions ----------------------------------------------------------------------

/**
 * Le plus grand nombre qui divise à la fois a et b (méthode d'Euclide).
 * Reçoit : deux entiers positifs ou nuls. Renvoie : leur plus grand diviseur commun.
 */
export function pgcd(a, b) {
  while (b !== 0) { [a, b] = [b, a % b]; }
  return a;
}

/**
 * Fabrique une fraction, en refusant ce qui n'en est pas une.
 * Reçoit : haut (entier, 0 ou plus), bas (entier, 1 ou plus).
 * Renvoie : { haut, bas }.
 */
export function fraction(haut, bas) {
  if (!Number.isInteger(haut) || !Number.isInteger(bas) || haut < 0 || bas < 1) {
    throw new Error("Ce n'est pas une fraction : " + haut + "/" + bas);
  }
  return { haut, bas };
}

/** Écrit une fraction sur une ligne : { haut: 3, bas: 4 } donne "3/4". */
export function ecrire(f) {
  return f.haut + "/" + f.bas;
}

/**
 * Deux fractions disent-elles la même quantité ? On compare en croix, avec des entiers.
 * Reçoit : deux fractions. Renvoie : true ou false.
 */
export function sontEgales(a, b) {
  return a.haut * b.bas === b.haut * a.bas;
}

/**
 * Compare deux fractions d'un même tout.
 * Renvoie : -1 si a est plus petite que b, 0 si elles sont égales, 1 si a est plus grande.
 */
export function comparer(a, b) {
  return Math.sign(a.haut * b.bas - b.haut * a.bas);
}

/**
 * Recoupe chaque part en plusieurs : le haut et le bas sont multipliés par le même nombre.
 * La quantité ne change pas (c'est la trouvaille de l'étape 2).
 * Reçoit : une fraction, et en combien on recoupe chaque part (2 si on ne dit rien).
 */
export function recouper(f, fois = 2) {
  return fraction(f.haut * fois, f.bas * fois);
}

/** La même fraction, écrite avec les plus petits nombres possibles : 4/8 donne 1/2. */
export function simplifier(f) {
  const diviseur = pgcd(f.haut, f.bas);
  return fraction(f.haut / diviseur, f.bas / diviseur);
}

/**
 * Range des fractions de la plus petite à la plus grande, sans toucher à la liste reçue.
 */
export function ranger(fractions) {
  return [...fractions].sort(comparer);
}

// Le nom d'une part selon le nombre de parts égales du tout.
const NOMS_DES_PARTS = {
  2: "un demi", 3: "un tiers", 4: "un quart", 5: "un cinquième", 6: "un sixième", 7: "un septième",
  8: "un huitième", 9: "un neuvième", 10: "un dixième", 11: "un onzième", 12: "un douzième",
};

/**
 * Le nom d'une seule part d'un tout coupé en « bas » parts égales : 6 donne "un sixième".
 * Reçoit : un entier de 2 à 12. Renvoie : le nom, ou null au-delà de ce que le jeu coupe.
 */
export function nomDUnePart(bas) {
  return NOMS_DES_PARTS[bas] ?? null;
}

// ---- 2. Le disque --------------------------------------------------------------------------

/**
 * Coupe un disque en parts égales.
 * Reçoit : le nombre de parts (1 ou plus).
 * Renvoie : la liste des parts, { debut, fin } en tours, la première partant du haut.
 */
export function partsEgales(nombre) {
  return Array.from({ length: nombre }, (_, i) => ({ debut: i / nombre, fin: (i + 1) / nombre }));
}

/**
 * Les parts que dessinent des coups de couteau donnés à la main, du centre vers le bord.
 * Reçoit : la liste des coups, chacun en tours (entre 0 et 1), dans n'importe quel ordre.
 * Renvoie : les parts, dans le sens des aiguilles d'une montre. Sans coup, ou avec un seul,
 *           le gâteau est encore d'un seul morceau.
 */
export function partsDesCoupes(coupes) {
  if (coupes.length === 0) return [{ debut: 0, fin: 1 }];
  const triees = [...coupes].sort((a, b) => a - b);
  return triees.map((coupe, i) => ({
    debut: coupe,
    // La dernière part fait le tour et s'arrête au premier coup, un tour plus loin.
    fin: i + 1 < triees.length ? triees[i + 1] : triees[0] + 1,
  }));
}

/** La taille d'une part, en tours : c'est aussi sa fraction du disque. */
export function tailleDeLaPart(part) {
  return part.fin - part.debut;
}

/** Le rang de la plus petite part d'une liste (la première, s'il y en a plusieurs). */
export function rangDeLaPlusPetite(parts) {
  let rang = 0;
  parts.forEach((part, i) => { if (tailleDeLaPart(part) < tailleDeLaPart(parts[rang])) rang = i; });
  return rang;
}

/** Le rang de la plus grosse part d'une liste (la première, s'il y en a plusieurs). */
export function rangDeLaPlusGrosse(parts) {
  let rang = 0;
  parts.forEach((part, i) => { if (tailleDeLaPart(part) > tailleDeLaPart(parts[rang])) rang = i; });
  return rang;
}

/**
 * Les parts sont-elles égales, à l'œil ? Une main ne coupe jamais au millième de tour près :
 * on accepte un écart d'un centième de tour (3,6 degrés) entre la plus grosse et la plus
 * petite. Au-delà, un invité voit la différence.
 */
export function sontDesPartsEgales(parts, tolerance = 0.01) {
  const tailles = parts.map(tailleDeLaPart);
  return Math.max(...tailles) - Math.min(...tailles) <= tolerance;
}

/**
 * L'écart entre deux directions, en tours, par le plus court chemin (0,95 et 0,05 sont à
 * 0,1 tour l'une de l'autre, pas à 0,9).
 */
export function ecartEnTours(a, b) {
  const ecart = Math.abs(a - b) % 1;
  return Math.min(ecart, 1 - ecart);
}

/**
 * Le point du bord d'un disque, dans la direction donnée.
 * Reçoit : le centre (cx, cy), le rayon, la direction en tours (0 en haut).
 * Renvoie : { x, y }, dans le repère de l'écran (y vers le bas).
 */
export function pointDuBord(cx, cy, rayon, tour) {
  const angle = tour * 2 * Math.PI;
  return { x: cx + rayon * Math.sin(angle), y: cy - rayon * Math.cos(angle) };
}

/**
 * La direction d'un point vu du centre d'un disque : l'inverse de pointDuBord.
 * Renvoie : un nombre de tours, de 0 (compris) à 1 (non compris).
 */
export function tourDuPoint(cx, cy, x, y) {
  const tour = Math.atan2(x - cx, cy - y) / (2 * Math.PI);
  return ((tour % 1) + 1) % 1;
}

// Un nombre écrit court, pour le dessin : deux chiffres après la virgule suffisent à l'écran.
function court(nombre) {
  return String(Math.round(nombre * 100) / 100);
}

/**
 * Le tracé d'une part de disque, pour une image SVG (l'attribut « d » d'un <path>).
 * Reçoit : le centre, le rayon, le début et la fin de la part, en tours.
 * Renvoie : le texte du tracé. Une part d'un tour entier est le disque lui-même.
 */
export function cheminDeLaPart(cx, cy, rayon, debut, fin) {
  if (fin - debut >= 1 - 1e-9) {
    // Un cercle complet ne se trace pas d'un seul arc : on en met deux, bout à bout.
    return `M${court(cx)} ${court(cy - rayon)}A${court(rayon)} ${court(rayon)} 0 1 1 ${court(cx)} ${court(cy + rayon)}` +
           `A${court(rayon)} ${court(rayon)} 0 1 1 ${court(cx)} ${court(cy - rayon)}Z`;
  }
  const a = pointDuBord(cx, cy, rayon, debut);
  const b = pointDuBord(cx, cy, rayon, fin);
  const grandArc = fin - debut > 0.5 ? 1 : 0;   // au-delà d'un demi-tour, on prend le grand arc
  return `M${court(cx)} ${court(cy)}L${court(a.x)} ${court(a.y)}` +
         `A${court(rayon)} ${court(rayon)} 0 ${grandArc} 1 ${court(b.x)} ${court(b.y)}Z`;
}

// ---- 3. La bande -----------------------------------------------------------------------------

/**
 * Les traits d'une bande qui va de 0 à 1, partagée en pas égaux.
 * Reçoit : le nombre de pas (4 pour des quarts).
 * Renvoie : la liste des fractions des traits, de 0/4 à 4/4, bords compris.
 */
export function traitsDeLaBande(pas) {
  return Array.from({ length: pas + 1 }, (_, i) => fraction(i, pas));
}

/** Où se trouve une fraction sur la bande : 0 au bord gauche, 1 au bord droit. */
export function placeSurLaBande(f) {
  return f.haut / f.bas;
}

/** En combien de pas égaux la bande est partagée après l'avoir pliée en deux « plis » fois. */
export function pasApresLesPlis(plis) {
  return 2 ** plis;
}

/**
 * Juge une marque posée au doigt sur la bande.
 * Reçoit : la marque et la cible (deux nombres entre 0 et 1), et l'écart qu'on pardonne.
 * Renvoie : "juste", "gauche" (la marque est trop à gauche) ou "droite".
 */
export function jugerLaMarque(marque, cible, tolerance = 0.04) {
  if (Math.abs(marque - cible) <= tolerance) return "juste";
  return marque < cible ? "gauche" : "droite";
}

// ---- 4. La fraction d'un nombre ----------------------------------------------------------------

/**
 * Range des objets en groupes égaux.
 * Reçoit : le nombre d'objets, le nombre de groupes.
 * Renvoie : { parGroupe, reste } : combien dans chaque groupe, combien n'ont pas de groupe.
 */
export function partager(total, groupes) {
  return { parGroupe: Math.floor(total / groupes), reste: total % groupes };
}

/**
 * La fraction d'un nombre d'objets qu'on ne peut pas couper (des élèves, des œufs).
 * Reçoit : une fraction, le nombre d'objets.
 * Renvoie : le nombre d'objets pris, ou null si le partage en groupes égaux est impossible.
 *           Les 3/4 de 24 : 24 se range en 4 groupes de 6, on en prend 3, cela fait 18.
 */
export function fractionDUnNombre(f, total) {
  if (total % f.bas !== 0) return null;
  return (total / f.bas) * f.haut;
}

/**
 * La fraction d'une quantité qu'on peut couper (des pizzas).
 * Reçoit : une fraction, le nombre d'objets.
 * Renvoie : { entiers, morceau } : le nombre d'objets entiers, puis la fraction d'objet qui
 *           reste à ajouter. Les 3/4 de 10 pizzas : 7 pizzas et 1/2.
 */
export function fractionDUneQuantite(f, total) {
  const parts = f.haut * total;   // en parts de taille 1/bas
  return { entiers: Math.floor(parts / f.bas), morceau: simplifier(fraction(parts % f.bas, f.bas)) };
}

/**
 * À quelle équipe donner le prochain élève, quand on distribue un par un ?
 * Reçoit : la liste des effectifs des équipes.
 * Renvoie : le rang de l'équipe la moins nombreuse (la première, en cas d'égalité).
 */
export function equipeLaMoinsNombreuse(effectifs) {
  let rang = 0;
  effectifs.forEach((effectif, i) => { if (effectif < effectifs[rang]) rang = i; });
  return rang;
}
