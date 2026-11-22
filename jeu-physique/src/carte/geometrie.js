/*
  LA GÉOMÉTRIE DE LA CARTE
  ========================
  La carte de l'accueil est vue « de trois quarts », comme dans un jeu de plateau : c'est
  la vue isométrique. Elle donne du relief sans aucun calcul de 3D.

  L'idée
  - Le sol est un damier. Une case a deux numéros, u et v.
  - ecran(u, v) dit où cette case tombe sur l'image. Avancer en u, c'est descendre vers la
    droite ; avancer en v, c'est descendre vers la gauche.
  - On dessine les cases de l'arrière vers l'avant. Une case de devant recouvre ainsi
    celle de derrière : c'est tout le secret du relief.

  Ce fichier ne dessine rien. Il fabrique les îles : leur sentier, leur terre, leurs
  collines, leur décor. Le dessin est dans dessin.js, les îles du jeu dans monde.js.

  Aucun hasard véritable : chaque île a une « graine », et la même graine redonne
  toujours la même île. Sinon la carte changerait à chaque ouverture du jeu.
*/

// ---------------------------------------------------------------------------------------
// 1. Les mesures d'une case, en points de l'image
// ---------------------------------------------------------------------------------------
export const A = 24;   // demi-largeur d'une case
export const B = 12;   // demi-hauteur d'une case
export const H = 12;   // hauteur d'un « étage » de bloc

// Rend la place [x, y] du centre de la case (u, v), posée à la hauteur z (en étages).
export function ecran(u, v, z = 0) {
  return [(u - v) * A, (u + v) * B - z * H];
}

// Passe d'une place « colonne, rangée » de l'écran aux numéros [u, v] du damier.
// Plus commode pour poser un décor : la colonne compte vers la droite, la rangée vers le
// bas. La somme colonne + rangée doit être paire, sinon on tombe entre deux cases.
export function cr(colonne, rangee) {
  return [(rangee + colonne) / 2, (rangee - colonne) / 2];
}

// Une case sert souvent de clé dans un dictionnaire. Un tableau [u, v] ne peut pas servir
// de clé : on l'écrit donc en texte, "3,-2", et on le relit au besoin.
export function cle(u, v) {
  return u + "," + v;
}
export function decle(texte) {
  return texte.split(",").map(Number);
}

// ---------------------------------------------------------------------------------------
// 2. Le hasard à graine
// ---------------------------------------------------------------------------------------
// Rend une fonction qui, à chaque appel, donne un nombre entre 0 et 1, comme Math.random().
// Mais la suite des nombres ne dépend que de la graine : même graine, même suite.
// (La recette s'appelle « mulberry32 » ; ses opérations mélangent les 32 bits d'un entier.)
export function creerHasard(graine) {
  let a = graine >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------
// 3. Le sentier
// ---------------------------------------------------------------------------------------
// Les quatre pas possibles, et la lettre qui les désigne dans l'écriture d'un sentier.
export const PAS = {
  D: [1, 0],    // descend vers la droite
  G: [0, 1],    // descend vers la gauche
  d: [0, -1],   // monte vers la droite
  g: [-1, 0],   // monte vers la gauche
};

/*
  Lit un sentier écrit en lettres.
    texte     : par exemple "*ddd*ggg*(gg*)ddg*". Une lettre de PAS avance d'une case ;
                « * » pose une étape sur la case où l'on se trouve ; « ( » retient la
                place et « ) » y revient : c'est ainsi qu'on écrit un embranchement.
    noms      : les noms des épisodes, dans l'ordre des « * ».
    traverses : des chemins de traverse, sans étape, ajoutés après coup. Chacun part d'une
                étape : { depuis: "ep2", pas: "ddggg" }. S'il rejoint le sentier, il forme
                une boucle.

  Rend :
    parent     : pour chaque case du sentier, la case d'où l'on vient (null au départ) ;
    stations   : nom de l'épisode -> case [u, v] ;
    caseDe     : clé de la case -> nom de l'épisode qui s'y trouve ;
    precedente : nom de l'épisode -> nom de l'épisode d'avant sur le sentier (ou null) ;
    troncon    : pour chaque case, à quoi elle sert : { mene: "ep2" } si elle conduit à
                 une étape, { depuis: "ep2" } si c'est un chemin de traverse.
*/
export function lireLeChemin(texte, noms, traverses = []) {
  let place = [0, 0];
  const retenues = [];
  const parent = new Map([[cle(0, 0), null]]);
  const stations = {};
  let rang = 0;

  // Avance d'un pas. Une case déjà connue garde son parent : le premier passage compte.
  function avancer(lettre) {
    const [du, dv] = PAS[lettre];
    const suivante = [place[0] + du, place[1] + dv];
    const k = cle(...suivante);
    if (!parent.has(k)) parent.set(k, cle(...place));
    place = suivante;
  }

  for (const lettre of texte) {
    if (lettre in PAS) avancer(lettre);
    else if (lettre === "*") stations[noms[rang++]] = place;
    else if (lettre === "(") retenues.push(place);
    else if (lettre === ")") place = retenues.pop();
  }
  for (const traverse of traverses) {
    place = stations[traverse.depuis];
    for (const lettre of traverse.pas) avancer(lettre);
  }

  const caseDe = new Map(Object.entries(stations).map(([nom, c]) => [cle(...c), nom]));

  // Pour chaque étape, on remonte le sentier jusqu'à croiser l'étape d'avant. Toutes les
  // cases rencontrées en route « mènent » à cette étape.
  const precedente = {};
  const troncon = new Map();
  for (const [nom, c] of Object.entries(stations)) {
    troncon.set(cle(...c), { mene: nom });
    let k = parent.get(cle(...c));
    while (k !== null && !caseDe.has(k)) {
      troncon.set(k, { mene: nom });
      k = parent.get(k);
    }
    precedente[nom] = k === null ? null : caseDe.get(k);
  }
  // Les cases restantes ne mènent à aucune étape : ce sont les chemins de traverse.
  // On note de quelle étape ils partent.
  for (const k of parent.keys()) {
    if (troncon.has(k)) continue;
    let p = parent.get(k);
    while (p !== null && !caseDe.has(p)) p = parent.get(p);
    troncon.set(k, { depuis: p === null ? null : caseDe.get(p) });
  }
  return { parent, stations, caseDe, precedente, troncon };
}

// ---------------------------------------------------------------------------------------
// 4. L'île autour du sentier
// ---------------------------------------------------------------------------------------
// Les cases que la case T cache quand elle est surélevée : celles qui sont derrière elle.
const DERRIERE_PROCHE = [[-1, 0], [0, -1], [-1, -1]];
const DERRIERE_LOIN = [];
for (let a = 0; a < 3; a++) {
  for (let b = 0; b < 3; b++) {
    if (a !== 0 || b !== 0) DERRIERE_LOIN.push([-a, -b]);
  }
}
// Les six voisines qui épaississent le sentier en île sans trop l'élargir à l'écran.
const VOISINES_ILE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]];
const VOISINES_4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Range des clés de cases dans un ordre fixe (par u, puis par v). Sans cela, l'ordre
// dépendrait de la façon dont les cases ont été ajoutées, et le hasard à graine ne
// redonnerait pas toujours la même île.
function ranger(cles) {
  return [...cles].map(decle).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
}

// Les voisines d'un ensemble de cases qui n'en font pas encore partie.
function bordDe(terre) {
  const bord = new Set();
  for (const k of terre) {
    const [u, v] = decle(k);
    for (const [du, dv] of VOISINES_4) {
      const voisine = cle(u + du, v + dv);
      if (!terre.has(voisine)) bord.add(voisine);
    }
  }
  return bord;
}

/*
  Fabrique une île à partir de sa description (voir monde.js pour les descriptions).
  Rend un objet qui contient tout ce qu'il faut pour la dessiner :
    haut   : clé de case -> hauteur en étages (1 = le sol ordinaire) ;
    solDe  : clé de case -> nature du sol ("herbe", "sable", "eau"…) ;
    decor  : clé de case -> nom du petit dessin posé dessus ("conifere", "phare"…) ;
  et tout ce que rend lireLeChemin().
*/
export function fabriquerLIle(description) {
  const {
    sol = "herbe", graine = 1, plage = false, arbres = ["conifere"], montagne = null,
    etang = [], reperes = [], collines = 0.22, bosquet = 0.5,
  } = description;
  const hasard = creerHasard(graine);
  const chemin = lireLeChemin(description.chemin, description.episodes, description.traverses);
  const sentier = new Set(chemin.parent.keys());

  // 4.1 La terre : le sentier épaissi…
  const terre = new Set();
  for (const k of sentier) {
    const [u, v] = decle(k);
    terre.add(k);
    for (const [du, dv] of VOISINES_ILE) terre.add(cle(u + du, v + dv));
  }
  // … puis une côte qui pousse un peu, au hasard, sans dépasser deux colonnes de chaque
  // côté du sentier : l'île doit tenir dans la largeur d'un téléphone.
  const colonnes = [...sentier].map((k) => decle(k)).map(([u, v]) => u - v);
  const gauche = Math.min(...colonnes) - 2;
  const droite = Math.max(...colonnes) + 2;
  for (let passe = 0; passe < 2; passe++) {
    for (const [u, v] of ranger(bordDe(terre))) {
      if (u - v >= gauche && u - v <= droite && hasard() < 0.38) terre.add(cle(u, v));
    }
  }
  // La place des repères (pyramide, phare…) et de l'étang, avec un peu de terre autour.
  for (const repere of reperes) {
    for (const [u, v] of repere.cases) {
      terre.add(cle(u, v));
      for (const [du, dv] of VOISINES_4) terre.add(cle(u + du, v + dv));
    }
  }
  for (const [u, v] of etang) {
    terre.add(cle(u, v));
    for (const [du, dv] of VOISINES_ILE) terre.add(cle(u + du, v + dv));
  }
  // On bouche les trous : une case de mer presque entourée de terre devient terre.
  for (let passe = 0; passe < 2; passe++) {
    for (const [u, v] of ranger(bordDe(terre))) {
      let voisinesDeTerre = 0;
      for (const [du, dv] of VOISINES_4) {
        if (terre.has(cle(u + du, v + dv))) voisinesDeTerre++;
      }
      if (voisinesDeTerre >= 3) terre.add(cle(u, v));
    }
  }

  // 4.2 Les hauteurs et les sols.
  const haut = new Map();
  const solDe = new Map();
  for (const k of terre) {
    haut.set(k, 1);
    solDe.set(k, sol);
  }
  const reserve = new Set();     // les cases où rien d'autre ne doit pousser
  for (const repere of reperes) {
    for (const [u, v] of repere.cases) reserve.add(cle(u, v));
  }
  for (const [u, v] of etang) {
    solDe.set(cle(u, v), "eau");
    reserve.add(cle(u, v));
  }

  // Les collines : une case peut monter d'un étage si elle ne cache pas le sentier.
  for (const [u, v] of ranger(terre)) {
    const k = cle(u, v);
    if (sentier.has(k) || reserve.has(k)) continue;
    const cache = DERRIERE_PROCHE.some(([du, dv]) => sentier.has(cle(u + du, v + dv)));
    if (!cache && hasard() < collines) haut.set(k, 2);
  }

  // La montagne : un massif à étages. On le place derrière tout le sentier, pour qu'il
  // ne cache aucune étape.
  if (montagne !== null) {
    const [cu, cv] = montagne.centre;
    const rayon = montagne.rayon ?? 2;
    for (let du = -rayon; du <= rayon; du++) {
      for (let dv = -rayon; dv <= rayon; dv++) {
        const k = cle(cu + du, cv + dv);
        if (sentier.has(k)) continue;
        const ecart = Math.max(Math.abs(du), Math.abs(dv));
        let etage = montagne.sommet - 2 * ecart;       // deux étages de moins à chaque pas
        if (ecart > 0 && hasard() < 0.45) etage += 1;  // un peu d'irrégularité
        if (etage < 1) continue;
        haut.set(k, Math.max(haut.get(k) ?? 0, etage));
        solDe.set(k, etage >= 5 ? "neige" : etage >= 3 ? "roche" : sol);
        if (etage >= 3) reserve.add(k);
      }
    }
  }

  // La plage : au bord de l'eau, le sol bas devient du sable.
  if (plage) {
    for (const k of haut.keys()) {
      const [u, v] = decle(k);
      const auBord = VOISINES_4.some(([du, dv]) => !haut.has(cle(u + du, v + dv)));
      if (auBord && haut.get(k) === 1 && !sentier.has(k) && solDe.get(k) !== "eau") {
        solDe.set(k, "sable");
      }
    }
  }

  // 4.3 Le décor : d'abord les repères, à leur place ; puis des arbres et des rochers,
  // là où ils ne cachent pas le sentier.
  const decor = new Map();
  for (const repere of reperes) decor.set(cle(...repere.ancre), repere.dessin);
  for (const [u, v] of ranger(haut.keys())) {
    const k = cle(u, v);
    if (sentier.has(k) || reserve.has(k) || decor.has(k)) continue;
    if (["neige", "roche", "eau"].includes(solDe.get(k))) continue;
    const cache = DERRIERE_LOIN.some(([du, dv]) => sentier.has(cle(u + du, v + dv)));
    if (cache) continue;
    const tirage = hasard();
    if (tirage < bosquet) decor.set(k, arbres[Math.floor(hasard() * arbres.length)]);
    else if (tirage < bosquet + 0.1) decor.set(k, "rocher");
  }

  return { ...description, ...chemin, haut, solDe, decor };
}

// Rend le cadre d'une île autour de sa case (0, 0) : [gauche, haut, droite, bas].
// On ajoute 36 points en haut : la place des pictogrammes, qui dépassent des étapes.
export function cadreDeLIle(ile) {
  let gauche = Infinity, haut = Infinity, droite = -Infinity, bas = -Infinity;
  for (const [k, h] of ile.haut) {
    const [x, y] = ecran(...decle(k), h);
    gauche = Math.min(gauche, x - A);
    droite = Math.max(droite, x + A);
    haut = Math.min(haut, y - B);
    bas = Math.max(bas, y + B + h * H);
  }
  return [gauche, haut - 36, droite, bas];
}

// ---------------------------------------------------------------------------------------
// 5. L'état des épisodes
// ---------------------------------------------------------------------------------------
/*
  Calcule l'état de chaque épisode d'une île.
    traverses : la liste des épisodes traversés (voir src/lib/progression.js).
  Trois états, ceux de CARTE.md :
    "traverse" : le joueur est allé jusqu'à sa porte ;
    "ouvert"   : c'est le premier de son île, ou l'épisode d'avant est traversé ;
    "envue"    : on le voit, mais le sentier n'y mène pas encore.
  Rend un dictionnaire : nom de l'épisode -> état.
*/
export function etatsDeLIle(ile, traverses) {
  const etats = {};
  for (const nom of Object.keys(ile.stations)) {
    const avant = ile.precedente[nom];
    if (traverses.includes(nom)) etats[nom] = "traverse";
    else if (avant === null || traverses.includes(avant)) etats[nom] = "ouvert";
    else etats[nom] = "envue";
  }
  return etats;
}

// Rend l'état d'une case du sentier, pour choisir sa couleur.
// Une case qui mène à une étape prend l'état de cette étape. Un chemin de traverse
// s'éclaire quand l'étape d'où il part est traversée.
export function etatDeLaCase(ile, k, etats) {
  const role = ile.troncon.get(k);
  if (role.mene !== undefined) return etats[role.mene];
  return etats[role.depuis] === "traverse" ? "traverse" : "envue";
}
