/*
  PARCOURS ANALYTIQUE — PETITS OUTILS COMMUNS AUX STATIONS
  ========================================================
  Des fonctions dont se servent les fichiers « donnees.js » des stations A2 et B3 :
  écrire un nombre à la française, comparer deux nombres « à peu près », dire en clair
  pourquoi une case du tableur n'affiche pas de nombre.

  (La station A1 a ses propres copies de ces fonctions dans src/episodes/a1/donnees.js :
  elle a été écrite avant ce fichier.)
*/
import { formaterNombre } from "../../lib/valeurs.js";
import { ERREURS } from "../../lib/tableur.js";

// Écrit un nombre à la française, avec le VRAI signe moins (« − ») quand il est négatif.
// Le clavier donne un trait d'union (« - »), plus court ; les livres écrivent « − ».
export function ecrire(nombre, decimales) {
  return formaterNombre(nombre, decimales).replace("-", "−");
}

// Deux nombres sont-ils égaux, à « tolerance » près ? (Par défaut : à un millième près.)
// Un ordinateur ne calcule pas exactement avec les nombres à virgule : comparer avec
// « === » échouerait pour 0,1 + 0,2 et 0,3.
export function presque(a, b, tolerance = 0.001) {
  return Math.abs(a - b) <= tolerance;
}

// Une case contient-elle un nombre (et non rien, ou une erreur) ?
export function estUnNombre(valeur) {
  return typeof valeur === "number";
}

// Quand une case n'affiche pas de nombre, dit pourquoi, en clair. Rend null si la case
// contient bien un nombre.
//   valeur  : ce que vaut la case (rendu par calculerLaFeuille) ;
//   cellule : son nom, pour le message (« C4 »).
export function messageSansNombre(valeur, cellule) {
  if (valeur === null || valeur === undefined) return "La case " + cellule + " est vide.";
  if (valeur === ERREURS.formule) return "La formule n'est pas comprise. Vérifie qu'elle commence par =, et que chaque parenthèse ouverte est refermée.";
  if (valeur === ERREURS.vide) return "La formule cite une case où rien n'est écrit.";
  if (valeur === ERREURS.division) return "La formule divise par zéro.";
  if (valeur === ERREURS.cycle) return "La formule cite sa propre case.";
  if (valeur === ERREURS.racine) return "La formule demande la racine d'un nombre négatif.";
  return null;
}

// Les points d'une colonne du tableur, pour le graphique : pour chaque ligne qui contient
// un nombre, un point { x, y }.
//   valeurs   : ce que valent les cases ;
//   lettre    : la colonne des ordonnées ("C") ;
//   premiere, derniere : les numéros de la première et de la dernière ligne ;
//   abscisse  : une fonction qui donne l'abscisse d'une ligne (souvent : son instant).
export function pointsDUneColonne(valeurs, lettre, premiere, derniere, abscisse) {
  const points = [];
  for (let ligne = premiere; ligne <= derniere; ligne = ligne + 1) {
    const valeur = valeurs[lettre + ligne];
    if (estUnNombre(valeur)) points.push({ x: abscisse(ligne), y: valeur });
  }
  return points;
}
