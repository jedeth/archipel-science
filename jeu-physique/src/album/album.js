/*
  « MON ALBUM » : LE RASSEMBLEMENT (19 décembre 2026, V2-C, le troisième lieu)
  ============================================================================
  PROCHAINE-TRANCHE.md du 19/12, partie B. Jusqu'ici, chaque île rangeait ses cartes dans sa fiche
  (l'océan). « Mon album » les rassemble : toutes les cartes gagnées, île par île, sur une seule page.
  Ce fichier ne fait que CALCULER (aucun écran, aucun DOM) : MonAlbum.svelte affiche ce qu'il rend.

      monAlbum(traverses) → { gagnees, ilesCommencees, sections }

  UN ALBUM-TROPHÉE. On montre ce que l'enfant a gagné, pas une liste de choses à faire :
    - une île n'a sa section que si au moins une de ses cartes est gagnée ;
    - les sections suivent l'ordre du catalogue (ILES de catalogue.js) : stable, calme ;
    - les BRIQUES (les cartes au moule de la brique) se rangent par lignée, comme dans la fiche de
      l'île (rangeesDeLIle, brique.js). On ne garde que les rangées qui ont au moins une brique
      gagnée ; dans une rangée gardée, les ancêtres pas encore gagnés restent pâles ou en
      silhouette, et le talon « à 1 brique » de bout de rangée reste : il encourage, il n'oblige pas ;
    - LES ANCIENNES CARTES (celles qui ne sont pas encore au moule de la brique : 293 sur 376 le
      19 décembre 2026) n'ont pas de lignée : on garde celles qui sont gagnées, dans l'ordre des
      étapes de l'île (« grille »). Sans elles, l'enfant qui a gagné les cinq cartes des parts du
      gâteau trouverait une section vide.

  LES CARTES GRISES (26 décembre 2026, V3). Une carte de notion lue (ocean/carte-de-notion.js) entre dans
  l'album en gris, sans compter parmi les cartes gagnées. Sa place, dans cet ordre :
    1. en bout de la rangée où sa silhouette se montrait (rangeesDeLIle) ;
    2. dans son île d'accueil, au-dessus de la première rangée dont elle prolonge la lignée ;
    3. à défaut, dans son île d'accueil, sous les rangées (« lues »).
  UNE ÎLE OÙ L'ENFANT N'A QUE LU entre dans l'album : la carte qu'il vient de lire doit s'y retrouver.
  Elle n'est pas comptée parmi les îles commencées.

  À LIRE. aLire(classe, lecture) donne les cartes pas encore lues de la classe de l'enfant, par île d'accueil.
  Une classe qui a ses parcours (jusqu'à la seconde) prend les notions que ses parcours laissent sans étape ;
  la première et la terminale n'ont pas de parcours : elles prennent les cartes par le CYCLE de leur notion
  (31 décembre 2026 ; sans cela, 296 cartes validées n'étaient à lire pour personne).
  PLUS LOIN QUE MA CLASSE. plusLoinQueMaClasse(classe, lecture) donne les cartes des classes d'après, par
  classe puis par île : la classe reste ce qu'on voit d'abord. Elle ne s'ouvre qu'à partir de la 4e.

  Rien ici ne change la progression : on la lit.
*/
import { ILES } from "../ocean/catalogue.js";
import { cartesDeLIle, etapesDeLIle } from "../ocean/ocean.js";
import { rangeesDeLIle, ileToutEnBriques, estUneBrique } from "../ocean/brique.js";
import { SANS_LECTURE, cartesDeNotionVisibles } from "../ocean/carte-de-notion.js";
import { avantTout } from "../notions/notions.js";
import { trousDuParcours } from "../parcours/index.js";
import { CLASSES, CYCLES, cycleDeLaClasse, parcoursDeLaClasse } from "../seance/aujourdhui.js";
import { NOTIONS } from "../notions/notions.js";

/**
 * L'ordre des sections : celui du catalogue (l'ordre où les îles ont été écrites).
 * Une seule ligne à changer si l'on préfère un jour l'ordre de l'écran de l'océan (mer, archipel, île).
 */
const ORDRE_DES_ILES = ILES.map((ile) => ile.cle);

/**
 * La section d'une île dans l'album, ou null si aucune de ses cartes n'est gagnée.
 * Reçoit : la clé de l'île ("parts"), la liste des étapes traversées et la lecture (carte-de-notion.js).
 * Renvoie : { cle, nom, couleur, gagnees, total, grille, rangees, ileEnBriques, lues } ou null.
 *   couleur      : la couleur de l'île, celle de sa pastille (ILE[cle].couleur) ;
 *   gagnees      : combien de ses cartes sont gagnées, tous moules confondus ; total : combien elle en a ;
 *   grille       : ses anciennes cartes gagnées, dans l'ordre de ses étapes ;
 *   rangees      : ses rangées de briques qui ont au moins une brique gagnée (rangeesDeLIle) ;
 *   ileEnBriques : toutes ses cartes sont-elles des briques ? (comme dans la fiche : dans une île
 *                  mêlée, une brique pas encore gagnée montre son dos, comme ses voisines).
 */
export function sectionDeLIle(cle, traverses = [], lecture = SANS_LECTURE) {
  const cartes = cartesDeLIle(cle);
  const gagnees = cartes.filter((carte) => traverses.includes(carte.etape)).length;
  if (gagnees === 0) return null;
  const ile = ILES.find((i) => i.cle === cle);
  // Les étapes qui se jouent, comme la fiche de l'île les passe à rangeesDeLIle.
  const jouables = etapesDeLIle(cle).filter((etape) => etape.construite).map((etape) => etape.nom);
  const rangees = rangeesDeLIle(cartes, traverses, jouables, lecture).rangees.filter((rangee) => rangee.briques.some((brique) => brique.gagnee));
  const grille = cartes.filter((carte) => !estUneBrique(carte) && traverses.includes(carte.etape));
  return { cle, nom: ile.nom, couleur: ile.couleur, gagnees, total: cartes.length, grille, rangees, ileEnBriques: ileToutEnBriques(cartes), lues: [] };
}

// La section d'une île où l'enfant n'a encore rien gagné, mais où il a lu une carte.
function sectionSansGain(cle) {
  const ile = ILES.find((i) => i.cle === cle);
  const cartes = cartesDeLIle(cle);
  return { cle, nom: ile.nom, couleur: ile.couleur, gagnees: 0, total: cartes.length, grille: [], rangees: [], ileEnBriques: ileToutEnBriques(cartes), lues: [] };
}

/**
 * L'album de l'enfant : toutes ses cartes gagnées, île par île.
 * Reçoit : la liste des étapes traversées (comme l'océan la calcule : progression, laboratoire,
 *          parenthèses) ; la lecture (carte-de-notion.js).
 * Renvoie : { gagnees, ilesCommencees, lues, sections }
 *   gagnees        : le nombre total de cartes gagnées ;
 *   ilesCommencees : le nombre d'îles où au moins une carte est gagnée ;
 *   lues           : le nombre de cartes grises, à part ;
 *   sections       : une par île commencée ou lue, dans l'ordre du catalogue (voir sectionDeLIle).
 */
export function monAlbum(traverses = [], lecture = SANS_LECTURE) {
  const parIle = new Map(ORDRE_DES_ILES.map((cle) => [cle, sectionDeLIle(cle, traverses, lecture)]));
  const lues = cartesDeNotionVisibles(lecture).filter((carte) => lecture.lues.includes(carte.notion));
  // 1. Celles qui ont déjà pris la place de leur silhouette, en bout de rangée.
  const placees = new Set([...parIle.values()].flatMap((section) => section?.rangees ?? []).flatMap((rangee) => rangee.lues.map((lue) => lue.cle)));
  for (const carte of lues.filter((c) => !placees.has(c.notion))) {
    if (!parIle.get(carte.ileProposee)) parIle.set(carte.ileProposee, sectionSansGain(carte.ileProposee));
    const section = parIle.get(carte.ileProposee);
    const lue = { cle: carte.notion, carte };
    // 2. Au-dessus de la rangée dont elle prolonge la lignée ; 3. sinon, sous les rangées.
    const avant = avantTout(carte.notion);
    const rangee = section.rangees.find((r) => avant.includes(r.tete));
    (rangee ?? section).lues.push(lue);
  }
  // L'ordre du catalogue : une Map garde l'ordre où ses clés sont entrées.
  const sections = [...parIle.values()].filter((section) => section !== null);
  return {
    gagnees: sections.reduce((somme, section) => somme + section.gagnees, 0),
    ilesCommencees: sections.filter((section) => section.gagnees > 0).length,
    lues: lues.length,
    sections,
  };
}

// Les classes du lycée, telles qu'« À lire » les nomme, et les cycles de notions que chacune réunit.
// La terminale réunit le tronc et les maths expertes (« TleX »).
const CLASSES_DU_LYCEE = [
  { cle: "2de", nom: "Seconde", cycles: ["2de"] },
  { cle: "1re", nom: "Première", cycles: ["1re"] },
  { cle: "Tle", nom: "Terminale", cycles: ["Tle", "TleX"] },
];
const cycleDeLaCarte = (carte) => NOTIONS[carte.notion]?.cycle ?? null;

/** Les cartes rangées par île d'accueil, dans l'ordre du catalogue : [{ cle, nom, couleur, cartes }]. */
function parIle(cartes) {
  return ILES.map((ile) => ({ cle: ile.cle, nom: ile.nom, couleur: ile.couleur, cartes: cartes.filter((carte) => carte.ileProposee === ile.cle) }))
    .filter((ile) => ile.cartes.length > 0);
}

/**
 * Cette carte est-elle de la classe ? Reçoit : la classe (« 2nde », « Tle »…), jamais null.
 * Une classe qui a des parcours : les notions que ses parcours laissent sans étape. Sinon (la première,
 * la terminale) : les notions du cycle de la classe.
 */
function estDeLaClasse(classe) {
  const parcours = parcoursDeLaClasse(classe);
  if (parcours.length > 0) {
    const trous = new Set(parcours.flatMap(trousDuParcours));
    return (carte) => trous.has(carte.notion);
  }
  const cycles = CLASSES_DU_LYCEE.find((c) => c.cle === cycleDeLaClasse(classe))?.cycles ?? [];
  return (carte) => cycles.includes(cycleDeLaCarte(carte));
}

/**
 * Les cartes de notion à lire : celles de la classe, pas encore lues, rangées par île d'accueil.
 * Reçoit : la classe telle que l'appli la donne (« 2nde »), ou null (un parent, le jeu ouvert seul :
 *          toutes les cartes qu'il a le droit de voir) ; la lecture.
 * Renvoie : [{ cle, nom, couleur, cartes }], dans l'ordre du catalogue ; une liste vide s'il n'y a rien.
 */
export function aLire(classe, lecture = SANS_LECTURE) {
  const deLaClasse = classe === null ? () => true : estDeLaClasse(classe);
  return parIle(cartesDeNotionVisibles(lecture).filter((carte) => !lecture.lues.includes(carte.notion) && deLaClasse(carte)));
}

/**
 * « Plus loin que ma classe » : les cartes pas encore lues des classes d'APRÈS celle de l'enfant.
 * Reçoit : la classe, ou null ; la lecture.
 * Renvoie : [{ cle, nom, iles: [{ cle, nom, couleur, cartes }] }], de la seconde à la terminale ; une liste
 *           vide pour qui n'a pas de classe (« À lire » lui montre déjà tout) et pour la terminale.
 * AVANT LA 4e, RIEN (31 décembre 2026, décidé par Jérôme) : un élève de CE2 n'a pas à trouver les 322 cartes
 * du lycée. La règle porte sur la CLASSE, pas sur le cycle : la 5e et la 4e sont dans le même.
 * Une classe inconnue vaut une classe d'avant la 4e.
 */
const PLUS_LOIN_A_PARTIR_DE = "4e";
export function plusLoinQueMaClasse(classe, lecture = SANS_LECTURE) {
  if (classe === null) return [];
  if (CLASSES.indexOf(classe) < CLASSES.indexOf(PLUS_LOIN_A_PARTIR_DE)) return [];
  const deLaClasse = estDeLaClasse(classe);
  const rang = CYCLES.indexOf(cycleDeLaClasse(classe));
  const cartes = cartesDeNotionVisibles(lecture).filter((carte) => !lecture.lues.includes(carte.notion) && !deLaClasse(carte));
  return CLASSES_DU_LYCEE
    .filter((c) => CYCLES.indexOf(c.cycles[0]) > rang)
    .map((c) => ({ cle: c.cle, nom: c.nom, iles: parIle(cartes.filter((carte) => c.cycles.includes(cycleDeLaCarte(carte)))) }))
    .filter((c) => c.iles.length > 0);
}
