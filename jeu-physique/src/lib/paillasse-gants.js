/*
  LA PAILLASSE DES GANTS (zone Chimiodex, étape 4, seconde moitié)
  ================================================================
  ZONE-CHIMIODEX.md, section 3.3 : « Faux : rien n'est perdu. Sur écran, la paillasse
  s'ouvre et le joueur accroche les boules jusqu'à ce qu'il ne reste plus de trou. »

  Dans l'atelier des formules, après une réponse fausse à un défi d'assemblage, le joueur
  peut ESSAYER AVEC LES MAINS : les atomes de la table deviennent des boules, il en touche
  deux, elles se serrent la main. Chaque atome a des GANTS (H 1, O 2, N 3, C 4) ; une
  poignée de main en prend un à chacun. Le but : plus aucun gant libre, et tous les atomes
  dans une seule molécule.

  CE FICHIER EST DE LA LOGIQUE PURE : pas d'écran, pas de phrases. Il sait
    - poser les atomes, serrer deux mains, en lâcher une (l'état de la paillasse) ;
    - faire le point : c'est une molécule, ou il reste des gants, ou le joueur est coincé ;
    - dire OÙ DESSINER chaque boule et chaque gant libre (la disposition).
  L'écran est src/episodes/labo/PaillasseDesGants.svelte ; les mots sont dans phrases.js.
  Tout est vérifié par paillasse-gants.test.js.

  L'ÉTAT a la même forme que celui de la paillasse de la ligne de l'eau (paillasse.js),
  pour réutiliser ses comptes (trousLibres, morceaux) : un « trou » de là-bas est un
  « gant » d'ici.
      { atomes: [{ id: 1, element: "H" }, …], liaisons: [{ id: 4, a: 1, b: 3, ordre: 1 }], prochainId: 5 }
  « ordre » est le nombre de poignées de main entre les deux atomes : 1, 2 ou 3.
  L'état n'est jamais modifié : chaque geste en rend un NOUVEAU. C'est ce qui permet à
  l'écran de se redessiner tout seul, et aux tests de comparer avant et après.

  CE QUE CE FICHIER NE SAIT PAS : si la molécule construite existe dans le jeu. C'est un
  compte de gants, pas de la chimie complète (voir pourquoiImpossible, dans chimiodex.js).
*/
import { ELEMENTS, trousLibres, morceaux } from "./paillasse.js";

// Entre deux atomes, le jeu s'arrête à la liaison triple (comme le jugement « quadruple »).
export const LIAISON_LA_PLUS_FORTE = 3;

// ---- L'état, et les gestes ----------------------------------------------------------------

// Pose les atomes d'un défi, sans aucune liaison : ["H", "H", "O"] → trois boules.
export function poserLesAtomes(symboles) {
  return {
    atomes: symboles.map((element, i) => ({ id: i + 1, element })),
    liaisons: [],
    prochainId: symboles.length + 1
  };
}

// Les gants libres d'un atome : ses gants, moins ceux qui tiennent déjà une main.
export function gantsLibres(etat, idAtome) {
  return trousLibres(etat, idAtome);
}

// Tous les gants libres de la paillasse.
export function gantsEnLAir(etat) {
  return etat.atomes.reduce((somme, atome) => somme + trousLibres(etat, atome.id), 0);
}

// La liaison entre deux atomes, ou null s'ils ne se tiennent pas.
export function liaisonEntre(etat, idA, idB) {
  return etat.liaisons.find((l) => (l.a === idA && l.b === idB) || (l.a === idB && l.b === idA)) ?? null;
}

/*
  SERRER LA MAIN. Rend { etat, refus, atome }.
  Si c'est possible : refus vaut null, et « etat » est le nouvel état. Deux atomes qui se
  tiennent déjà se serrent une main de plus : la liaison devient double, puis triple.
  Sinon l'état est rendu tel quel, avec la raison du refus (un mot, pas une phrase) :
    "meme"          c'est le même atome des deux côtés ;
    "plus-de-gant"  un des deux n'a plus de gant libre (« atome » dit lequel) ;
    "triple"        ils se serrent déjà trois fois.
*/
export function serrer(etat, idA, idB) {
  if (idA === idB) { return { etat, refus: "meme", atome: idA }; }
  for (const id of [idA, idB]) {
    if (trousLibres(etat, id) < 1) { return { etat, refus: "plus-de-gant", atome: id }; }
  }
  const deja = liaisonEntre(etat, idA, idB);
  if (deja === null) {
    const liaison = { id: etat.prochainId, a: idA, b: idB, ordre: 1 };
    return { etat: { ...etat, liaisons: [...etat.liaisons, liaison], prochainId: etat.prochainId + 1 }, refus: null, atome: null };
  }
  if (deja.ordre >= LIAISON_LA_PLUS_FORTE) { return { etat, refus: "triple", atome: null }; }
  const liaisons = etat.liaisons.map((l) => (l === deja ? { ...l, ordre: l.ordre + 1 } : l));
  return { etat: { ...etat, liaisons }, refus: null, atome: null };
}

// LÂCHER UNE MAIN : une liaison double redevient simple, une simple disparaît.
// Une liaison inconnue : l'état est rendu tel quel.
export function lacher(etat, idLiaison) {
  const liaison = etat.liaisons.find((l) => l.id === idLiaison);
  if (!liaison) { return etat; }
  const liaisons = liaison.ordre > 1
    ? etat.liaisons.map((l) => (l === liaison ? { ...l, ordre: l.ordre - 1 } : l))
    : etat.liaisons.filter((l) => l !== liaison);
  return { ...etat, liaisons };
}

// TOUT LÂCHER : les atomes restent, plus personne ne se tient.
export function toutLacher(etat) {
  return { ...etat, liaisons: [] };
}

// Reste-t-il un geste possible ? Il faut deux atomes différents, un gant libre chacun, et
// qui ne se serrent pas déjà trois fois.
export function resteUnGeste(etat) {
  const libres = etat.atomes.filter((atome) => trousLibres(etat, atome.id) > 0);
  return libres.some((a, i) => libres.slice(i + 1).some((b) => (liaisonEntre(etat, a.id, b.id)?.ordre ?? 0) < LIAISON_LA_PLUS_FORTE));
}

/*
  FAIRE LE POINT. Rend { verdict, libres, groupes, mains } :
    libres   le nombre de gants libres ;
    groupes  le nombre de morceaux séparés (un atome seul en est un) ;
    mains    le nombre de poignées de main (une liaison double en compte deux) ;
    verdict  "molecule"  plus aucun gant libre, un seul morceau : c'est gagné ;
             "morceaux"  plus aucun gant libre, mais plusieurs morceaux (deux H2, par exemple) ;
             "coince"    des gants libres, et plus aucun geste possible : il faut défaire,
                         ou conclure que ces atomes ne font pas une molécule ;
             "en-cours"  des gants libres, et encore des gestes à tenter.
*/
export function faireLePoint(etat) {
  const libres = gantsEnLAir(etat);
  const groupes = morceaux(etat).length;
  const mains = etat.liaisons.reduce((somme, l) => somme + l.ordre, 0);
  let verdict = "en-cours";
  if (etat.atomes.length > 0) {
    if (libres === 0) { verdict = groupes === 1 ? "molecule" : "morceaux"; }
    else if (!resteUnGeste(etat)) { verdict = "coince"; }
  }
  return { verdict, libres, groupes, mains };
}

// ---- Où dessiner : la disposition ---------------------------------------------------------
/*
  Le dessin est fait dans un cadre de LARGEUR × HAUTEUR points (le « viewBox » du dessin
  SVG : l'écran l'agrandit ou le rétrécit à sa taille).

  L'IDÉE : chaque atome a des BRAS, un par voisin qu'il tient et un par gant libre, écartés
  régulièrement autour de lui. Un carbone a toujours quatre bras quand il ne fait que des
  liaisons simples : en croix. Un gant libre se voit donc comme un bras tendu dans le vide,
  avec son point doré au bout : c'est « le gant qui reste en l'air ».
  Une liaison double ou triple ne prend qu'un bras : le carbone du CO2 en a deux, opposés.

  Chaque MORCEAU (des atomes qui se tiennent) est dessiné à partir de son plus gros atome,
  de proche en proche. Puis les morceaux sont rangés côte à côte, en rangées, comme des mots
  dans un paragraphe. Quand deux atomes se serrent la main, leurs morceaux n'en font plus
  qu'un : à l'écran, ils se rapprochent.
*/
export const LARGEUR = 360;
export const HAUTEUR = 240;
export const LONGUEUR_DE_LIAISON = 76;   // d'un centre de boule à l'autre
export const TIGE_DU_GANT = 11;          // du bord de la boule au centre du gant libre
export const RAYON_DU_GANT = 6;
const MARGE = 5;                         // le vide autour de chaque morceau
const BORD = 8;                          // le vide le long du cadre
// L'eau est coudée : les deux bras d'un oxygène font 104,5°, pas 180° (c'est admis, et dit
// sur la carte EAU). Le dessin y gagne : on reconnaît la molécule.
const COUDE_DE_L_OXYGENE = (104.5 * Math.PI) / 180;

// Le rayon de la boule d'un élément, en points du dessin. L'hydrogène est plus petit.
export function rayonDe(element) {
  return Math.max(16, Math.round(ELEMENTS[element].rayon * 48));
}

/*
  LES ANGLES DES BRAS d'un atome, en radians (0 : vers la droite ; π/2 : vers le bas, parce
  que sur un écran l'axe vertical descend). « versParent » est l'angle du bras qui tient
  l'atome d'où l'on vient, ou null pour le premier atome du morceau.
*/
export function anglesDesBras(element, nombre, versParent = null) {
  if (nombre <= 0) { return []; }
  if (element === "O" && nombre === 2) {
    return versParent === null
      ? [Math.PI / 2 + COUDE_DE_L_OXYGENE / 2, Math.PI / 2 - COUDE_DE_L_OXYGENE / 2]
      : [versParent, versParent + COUDE_DE_L_OXYGENE];
  }
  // Un nombre impair de bras : le premier pointe vers le haut (l'azote et ses trois bras).
  const depart = versParent ?? (nombre > 1 && nombre % 2 === 1 ? -Math.PI / 2 : 0);
  return Array.from({ length: nombre }, (_, i) => depart + (i * 2 * Math.PI) / nombre);
}

// Où est le bout d'un bras : à « distance » du centre « p », dans la direction « angle ».
export function auBoutDuBras(p, angle, distance) {
  return { x: p.x + distance * Math.cos(angle), y: p.y + distance * Math.sin(angle) };
}

const elementDe = (etat, id) => etat.atomes.find((atome) => atome.id === id).element;

// Les voisins d'un atome : ceux qu'il tient. Les plus gros d'abord (deux carbones se
// mettent côte à côte, les hydrogènes autour), puis dans l'ordre où ils ont été posés.
function voisinsDe(etat, id) {
  return etat.liaisons
    .filter((l) => l.a === id || l.b === id)
    .map((l) => (l.a === id ? l.b : l.a))
    .sort((x, y) => ELEMENTS[elementDe(etat, y)].trous - ELEMENTS[elementDe(etat, x)].trous || x - y);
}

// Dessine UN morceau autour du point (0, 0). Rend la place de chaque atome, les gants
// libres (l'atome et l'angle du bras), et la boîte qui contient le tout.
function disposerLeMorceau(etat, ids) {
  // Le départ : l'atome qui a le plus de gants (le carbone avant l'hydrogène).
  const depart = ids.reduce((meilleur, id) =>
    (ELEMENTS[elementDe(etat, id)].trous > ELEMENTS[elementDe(etat, meilleur)].trous ? id : meilleur));
  const places = {};
  const gants = [];
  const boite = { gauche: Infinity, droite: -Infinity, haut: Infinity, bas: -Infinity };
  const agrandir = (p, rayon) => {
    boite.gauche = Math.min(boite.gauche, p.x - rayon);
    boite.droite = Math.max(boite.droite, p.x + rayon);
    boite.haut = Math.min(boite.haut, p.y - rayon);
    boite.bas = Math.max(boite.bas, p.y + rayon);
  };

  // Une fonction qui s'appelle elle-même : elle pose un atome, puis chacun de ses voisins.
  function poser(id, p, versParent, parent) {
    places[id] = p;
    const element = elementDe(etat, id);
    agrandir(p, rayonDe(element));
    const voisins = voisinsDe(etat, id).filter((voisin) => voisin !== parent);
    const libres = trousLibres(etat, id);
    const angles = anglesDesBras(element, (parent === null ? 0 : 1) + voisins.length + libres, versParent);
    let rang = parent === null ? 0 : 1;      // le premier bras tient le parent
    for (const voisin of voisins) {
      const angle = angles[rang];
      rang += 1;
      // Déjà posé : les atomes font une boucle. On ne le repose pas, la liaison sera
      // tracée d'un centre à l'autre.
      if (places[voisin] === undefined) {
        poser(voisin, auBoutDuBras(p, angle, LONGUEUR_DE_LIAISON), angle + Math.PI, id);
      }
    }
    for (let g = 0; g < libres; g += 1) {
      const angle = angles[rang];
      rang += 1;
      gants.push({ atome: id, angle });
      agrandir(auBoutDuBras(p, angle, rayonDe(element) + TIGE_DU_GANT), RAYON_DU_GANT);
    }
  }
  poser(depart, { x: 0, y: 0 }, null, null);
  return { places, gants, boite, largeur: boite.droite - boite.gauche + 2 * MARGE, hauteur: boite.bas - boite.haut + 2 * MARGE };
}

/*
  LA DISPOSITION DE TOUTE LA PAILLASSE. Rend
    { places: { 1: { x, y }, … },                     le centre de chaque boule
      gants:  [{ atome: 3, angle: 0.66 }, …],          les gants libres : l'atome, et l'angle du bras
      cadre:  { largeur: 360, hauteur: 240 } }         la taille du dessin
  Le cadre vaut LARGEUR × HAUTEUR. Il ne grandit que si les morceaux n'y tiennent pas : le
  dessin entier paraît alors plus petit, mais rien n'est coupé. Avec les défis de l'atelier,
  cela n'arrive que pour l'éthane, quand ses deux moitiés sont construites séparément.
*/
export function disposer(etat) {
  const blocs = morceaux(etat).map((morceau) => disposerLeMorceau(etat, morceau.ids));

  // Ranger les morceaux en rangées, comme des mots : on passe à la ligne quand ça déborde.
  const largeurMaxi = LARGEUR - 2 * BORD;
  const rangees = [];
  let rangee = { blocs: [], largeur: 0, hauteur: 0 };
  for (const bloc of blocs) {
    if (rangee.blocs.length > 0 && rangee.largeur + bloc.largeur > largeurMaxi) {
      rangees.push(rangee);
      rangee = { blocs: [], largeur: 0, hauteur: 0 };
    }
    rangee.blocs.push(bloc);
    rangee.largeur += bloc.largeur;
    rangee.hauteur = Math.max(rangee.hauteur, bloc.hauteur);
  }
  if (rangee.blocs.length > 0) { rangees.push(rangee); }

  const largeurDeTout = Math.max(0, ...rangees.map((r) => r.largeur));
  const hauteurDeTout = rangees.reduce((somme, r) => somme + r.hauteur, 0);
  const cadre = {
    largeur: Math.max(LARGEUR, Math.ceil(largeurDeTout + 2 * BORD)),
    hauteur: Math.max(HAUTEUR, Math.ceil(hauteurDeTout + 2 * BORD))
  };

  // Poser chaque morceau à sa place : les rangées centrées dans le cadre, chaque morceau
  // centré dans la hauteur de sa rangée.
  const arrondi = (nombre) => Math.round(nombre * 10) / 10;
  const places = {};
  const gants = [];
  let y = (cadre.hauteur - hauteurDeTout) / 2;
  for (const r of rangees) {
    let x = (cadre.largeur - r.largeur) / 2;
    for (const bloc of r.blocs) {
      const decalageX = x + MARGE - bloc.boite.gauche;
      const decalageY = y + (r.hauteur - bloc.hauteur) / 2 + MARGE - bloc.boite.haut;
      for (const [id, p] of Object.entries(bloc.places)) {
        places[id] = { x: arrondi(p.x + decalageX), y: arrondi(p.y + decalageY) };
      }
      gants.push(...bloc.gants);
      x += bloc.largeur;
    }
    y += r.hauteur;
  }
  return { places, gants, cadre };
}

/*
  LE DESSIN D'UNE LIAISON entre deux boules dont les centres sont pA et pB. Rend
    { traits: [{ x1, y1, x2, y2 }, …],   un trait par poignée de main, côte à côte
      gants:  [{ x, y }, …] }            deux gants par trait, qui se touchent au milieu
  Les gants ne disparaissent pas quand deux atomes se tiennent : on les voit serrés, au
  milieu du trait. Une liaison prend deux gants, un de chaque atome : ça se compte.
*/
const ECARTS_DES_TRAITS = { 1: [0], 2: [-5.5, 5.5], 3: [-10, 0, 10] };
export const RAYON_DU_GANT_SERRE = 4.5;

export function dessinDeLaLiaison(pA, pB, ordre) {
  const longueur = Math.hypot(pB.x - pA.x, pB.y - pA.y) || 1;
  // (ux, uy) : un pas le long de la liaison ; (nx, ny) : un pas de côté.
  const ux = (pB.x - pA.x) / longueur;
  const uy = (pB.y - pA.y) / longueur;
  const nx = -uy;
  const ny = ux;
  const milieu = { x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2 };
  const traits = [];
  const gants = [];
  for (const ecart of ECARTS_DES_TRAITS[ordre] ?? ECARTS_DES_TRAITS[1]) {
    traits.push({ x1: pA.x + nx * ecart, y1: pA.y + ny * ecart, x2: pB.x + nx * ecart, y2: pB.y + ny * ecart });
    for (const cote of [-1, 1]) {
      gants.push({
        x: milieu.x + nx * ecart + ux * cote * RAYON_DU_GANT_SERRE,
        y: milieu.y + ny * ecart + uy * cote * RAYON_DU_GANT_SERRE
      });
    }
  }
  return { traits, gants };
}
