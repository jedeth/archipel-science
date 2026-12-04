/*
  L'OUTIL DES TITRES
  ==================
  Il écrit commun/titres-du-jeu.js, à la racine du dépôt : le titre de chaque étape et le
  nom de chaque carte, pour la page du parent de l'appli de la famille (voir
  src/lib/titres.js, qui raconte pourquoi).

  POUR LE LANCER, depuis le dossier jeu-physique, après avoir ajouté une étape ou changé
  un titre :

      npm run titres

  Toute la logique est dans src/lib/titres.js. Ici, on lit les catalogues du jeu, on
  appelle la logique, on écrit le fichier.

  POURQUOI LIRE LE YAML ICI ? Dans le jeu, c'est Vite qui traduit les cartes du Chimiodex
  (vite.config.js). Cet outil tourne sans Vite, avec Node seul : il lit donc les mêmes
  quatre fichiers avec la bibliothèque « yaml », dans le même ordre que src/lib/chimiodex.js.
  Si une cinquième planche arrive un jour, le test (src/lib/titres.test.js), qui passe par
  le vrai catalogue du jeu, échouera tant qu'elle n'est pas ajoutée ici.
*/
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { EPISODE } from "../../src/carte/episodes.js";
import { titresDuJeu, texteDesTitres } from "../../src/lib/titres.js";

// Les quatre planches du Chimiodex, dans l'ordre de src/lib/chimiodex.js.
const PLANCHES = ["lignees", "molecules", "molecules-evolution", "systeme"];

/** Lit une planche du Chimiodex et rend ses cartes. */
function cartesDeLaPlanche(nom) {
  const fichier = fileURLToPath(new URL(`../../../chimiodex/donnees/${nom}.yaml`, import.meta.url));
  return parse(readFileSync(fichier, "utf8")).cartes;
}

const cartes = PLANCHES.flatMap(cartesDeLaPlanche);
const titres = titresDuJeu(EPISODE, cartes);
const FICHIER = fileURLToPath(new URL("../../../commun/titres-du-jeu.js", import.meta.url));

writeFileSync(FICHIER, texteDesTitres(titres));
console.log(`commun/titres-du-jeu.js : ${Object.keys(titres.etapes).length} étapes, ${Object.keys(titres.cartes).length} cartes.`);
