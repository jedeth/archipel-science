/*
  LA RÉVISION : LA BOÎTE À CARTES
  ===============================
  (16 décembre 2026, REVISION.md.) Les règles de la boîte (les quatre cases, les intervalles,
  les cartes du jour, la phrase de la suite) sont écrites UNE fois, dans le dossier commun, à
  la racine du dépôt : commun/boite-a-cartes.js. La page du parent, dans l'appli de la
  famille, les lit aussi (tranche A3) : elle compte ainsi les cartes dues comme le jeu.

  « export * » : ce fichier rend tout ce que la boîte commune exporte, sous les mêmes noms.
  Le reste du jeu continue d'écrire « import { cartesDuJour } from "../revision/boite.js" ».
  Les essais sont à côté : boite.test.js.
*/
export * from "../../../commun/boite-a-cartes.js";