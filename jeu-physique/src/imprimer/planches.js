/*
  LES PLANCHES À IMPRIMER
  =======================
  Range les cartes d'une île sur des feuilles A4, au format du Chimiodex, pour en faire un
  jeu en carton. C'est la mise en page du générateur de planches du Chimiodex
  (generateur-chimiodex/planches.py, hors dépôt), refaite ici pour le navigateur :

    - une carte mesure 70 × 98 mm, la même forme que la carte du jeu (800 × 1120) ;
    - la feuille A4 est posée en paysage (297 × 210 mm) ;
    - 4 colonnes × 2 lignes = 8 cartes par feuille, collées l'une à l'autre (un seul coup
      de ciseaux sépare deux voisines), centrées : 8,5 mm de marge à gauche et à droite,
      7 mm en haut et en bas ;
    - derrière chaque feuille de rectos vient la feuille des versos, EN MIROIR : quand on
      retourne la feuille, chaque verso doit tomber juste derrière son recto.

  DEUX FAÇONS DE RETOURNER UNE FEUILLE, selon l'imprimante :
    - « colonnes » : comme une page de livre (autour d'un axe debout). Le verso de la
      carte de la colonne 0 va dans la colonne 3, et ainsi de suite ;
    - « lignes » : comme un bloc-notes (autour d'un axe couché). Le verso change de ligne,
      et il est tourné d'un demi-tour, sinon il serait à l'envers une fois la feuille
      retournée.

  UN JEU = UNE ÎLE. On imprime les cartes d'une seule île à la fois : chaque paquet garde
  ainsi son unité (sa couleur, son symbole, sa suite d'étapes). Aucune île n'a plus de huit
  cartes aujourd'hui : un jeu tient sur une feuille, recto et verso.

  Tout ici est du calcul pur : ni page, ni navigateur. L'écran qui imprime est
  ImprimerLesCartes.svelte.
*/

import { ARCHIPELS } from "../ocean/catalogue.js";
import { ILE, cartesDeLIle } from "../ocean/ocean.js";

export const COLONNES = 4;
export const LIGNES = 2;
export const PAR_FEUILLE = COLONNES * LIGNES;

// Les mesures, en millimètres.
export const CARTE = { largeur: 70, hauteur: 98 };
export const FEUILLE = { largeur: 297, hauteur: 210 };
export const MARGE = {
  x: (FEUILLE.largeur - COLONNES * CARTE.largeur) / 2,   // 8,5 mm
  y: (FEUILLE.hauteur - LIGNES * CARTE.hauteur) / 2      // 7 mm
};

export const RETOURNEMENTS = ["colonnes", "lignes"];

/**
 * Les jeux qu'on peut imprimer, rangés comme dans l'océan : par archipel, puis par île.
 * Reçoit : rien.
 * Renvoie : [{ cle, nom, couleur, iles: [{ cle, nom, couleur, cartes }] }], où « cartes »
 *           est le nombre de cartes de l'île. Les îles sans carte, et les archipels qui
 *           n'en ont aucune, sont laissés de côté.
 */
export function jeuxAImprimer() {
  return ARCHIPELS.map((archipel) => ({
    cle: archipel.cle,
    nom: archipel.nom,
    couleur: archipel.couleur,
    iles: archipel.iles
      .filter((cle) => ILE[cle] !== undefined)
      .map((cle) => ({ cle, nom: ILE[cle].nom, couleur: ILE[cle].couleur, cartes: cartesDeLIle(cle).length }))
      .filter((ile) => ile.cartes > 0)
  })).filter((archipel) => archipel.iles.length > 0);
}

/**
 * Coupe une liste en paquets.
 * Reçoit : une liste, et la taille d'un paquet.
 * Renvoie : la liste des paquets ; le dernier peut être plus petit.
 */
export function enPaquets(liste, taille) {
  const paquets = [];
  for (let debut = 0; debut < liste.length; debut += taille) paquets.push(liste.slice(debut, debut + taille));
  return paquets;
}

/**
 * Où poser le verso d'une carte, sur la feuille des versos.
 * Reçoit : la place du recto (colonne de 0 à 3, ligne de 0 à 1, la ligne 0 en haut) et la
 *          façon de retourner la feuille.
 * Renvoie : { colonne, ligne, tournee } ; « tournee » vaut true si le verso doit être posé
 *           la tête en bas.
 */
export function placeDuVerso(colonne, ligne, retournement = "colonnes") {
  if (retournement === "lignes") return { colonne, ligne: LIGNES - 1 - ligne, tournee: true };
  return { colonne: COLONNES - 1 - colonne, ligne, tournee: false };
}

/**
 * Les feuilles d'un jeu de cartes, dans l'ordre où l'imprimante doit les sortir : une
 * feuille de rectos, puis la feuille de leurs versos, puis la suivante s'il y en a.
 * Reçoit : la liste des cartes, et la façon de retourner la feuille.
 * Renvoie : [{ face: "recto" | "verso", numero, cases: [{ carte, colonne, ligne, tournee }] }] ;
 *           « numero » compte les feuilles de papier (1, 1, 2, 2…).
 */
export function feuillesDuJeu(cartes, retournement = "colonnes") {
  return enPaquets(cartes, PAR_FEUILLE).flatMap((paquet, rang) => {
    const rectos = paquet.map((carte, i) => ({ carte, colonne: i % COLONNES, ligne: Math.floor(i / COLONNES), tournee: false }));
    const versos = rectos.map((recto) => ({ carte: recto.carte, ...placeDuVerso(recto.colonne, recto.ligne, retournement) }));
    return [
      { face: "recto", numero: rang + 1, cases: rectos },
      { face: "verso", numero: rang + 1, cases: versos }
    ];
  });
}

/**
 * La position d'une case sur la feuille, en millimètres depuis le coin en haut à gauche.
 * Reçoit : une case ({ colonne, ligne }).
 * Renvoie : { x, y }.
 */
export function positionDeLaCase({ colonne, ligne }) {
  return { x: MARGE.x + colonne * CARTE.largeur, y: MARGE.y + ligne * CARTE.hauteur };
}

/**
 * Les traits de coupe, dans les marges : ils prolongent chaque bord de carte, commencent à
 * 1 mm des cartes et mesurent 4 mm (comme ceux du générateur).
 * Reçoit : rien.
 * Renvoie : [{ x1, y1, x2, y2 }] en millimètres.
 */
export function traitsDeCoupe() {
  const ECART = 1;
  const LONG = 4;
  const haut = MARGE.y;
  const bas = MARGE.y + LIGNES * CARTE.hauteur;
  const gauche = MARGE.x;
  const droite = MARGE.x + COLONNES * CARTE.largeur;
  const traits = [];
  for (let i = 0; i <= COLONNES; i++) {
    const x = MARGE.x + i * CARTE.largeur;
    traits.push({ x1: x, y1: haut - ECART - LONG, x2: x, y2: haut - ECART });
    traits.push({ x1: x, y1: bas + ECART, x2: x, y2: bas + ECART + LONG });
  }
  for (let j = 0; j <= LIGNES; j++) {
    const y = MARGE.y + j * CARTE.hauteur;
    traits.push({ x1: gauche - ECART - LONG, y1: y, x2: gauche - ECART, y2: y });
    traits.push({ x1: droite + ECART, y1: y, x2: droite + ECART + LONG, y2: y });
  }
  return traits;
}

/**
 * Le nom proposé pour le fichier PDF : le navigateur le reprend du titre de la page.
 * Reçoit : la clé d'une île ("parts").
 * Renvoie : "Cartes - Les parts du gâteau".
 */
export function nomDuFichier(cle) {
  return "Cartes - " + ILE[cle].nom;
}
