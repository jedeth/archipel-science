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

  Rien ici ne change la progression : on la lit.
*/
import { ILES } from "../ocean/catalogue.js";
import { cartesDeLIle, etapesDeLIle } from "../ocean/ocean.js";
import { rangeesDeLIle, ileToutEnBriques, estUneBrique } from "../ocean/brique.js";

/**
 * L'ordre des sections : celui du catalogue (l'ordre où les îles ont été écrites).
 * Une seule ligne à changer si l'on préfère un jour l'ordre de l'écran de l'océan (mer, archipel, île).
 */
const ORDRE_DES_ILES = ILES.map((ile) => ile.cle);

/**
 * La section d'une île dans l'album, ou null si aucune de ses cartes n'est gagnée.
 * Reçoit : la clé de l'île ("parts") et la liste des étapes traversées.
 * Renvoie : { cle, nom, couleur, gagnees, total, grille, rangees, ileEnBriques } ou null.
 *   couleur      : la couleur de l'île, celle de sa pastille (ILE[cle].couleur) ;
 *   gagnees      : combien de ses cartes sont gagnées, tous moules confondus ; total : combien elle en a ;
 *   grille       : ses anciennes cartes gagnées, dans l'ordre de ses étapes ;
 *   rangees      : ses rangées de briques qui ont au moins une brique gagnée (rangeesDeLIle) ;
 *   ileEnBriques : toutes ses cartes sont-elles des briques ? (comme dans la fiche : dans une île
 *                  mêlée, une brique pas encore gagnée montre son dos, comme ses voisines).
 */
export function sectionDeLIle(cle, traverses = []) {
  const cartes = cartesDeLIle(cle);
  const gagnees = cartes.filter((carte) => traverses.includes(carte.etape)).length;
  if (gagnees === 0) return null;
  const ile = ILES.find((i) => i.cle === cle);
  // Les étapes qui se jouent, comme la fiche de l'île les passe à rangeesDeLIle.
  const jouables = etapesDeLIle(cle).filter((etape) => etape.construite).map((etape) => etape.nom);
  const rangees = rangeesDeLIle(cartes, traverses, jouables).rangees.filter((rangee) => rangee.briques.some((brique) => brique.gagnee));
  const grille = cartes.filter((carte) => !estUneBrique(carte) && traverses.includes(carte.etape));
  return { cle, nom: ile.nom, couleur: ile.couleur, gagnees, total: cartes.length, grille, rangees, ileEnBriques: ileToutEnBriques(cartes) };
}

/**
 * L'album de l'enfant : toutes ses cartes gagnées, île par île.
 * Reçoit : la liste des étapes traversées (comme l'océan la calcule : progression, laboratoire,
 *          parenthèses).
 * Renvoie : { gagnees, ilesCommencees, sections }
 *   gagnees        : le nombre total de cartes gagnées ;
 *   ilesCommencees : le nombre d'îles où au moins une carte est gagnée ;
 *   sections       : une par île commencée, dans l'ordre du catalogue (voir sectionDeLIle).
 */
export function monAlbum(traverses = []) {
  const sections = ORDRE_DES_ILES.map((cle) => sectionDeLIle(cle, traverses)).filter((section) => section !== null);
  return {
    gagnees: sections.reduce((somme, section) => somme + section.gagnees, 0),
    ilesCommencees: sections.length,
    sections,
  };
}
