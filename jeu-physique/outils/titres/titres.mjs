/*
  L'OUTIL DES TITRES
  ==================
  Il écrit commun/titres-du-jeu.js, à la racine du dépôt : le titre de chaque étape, le
  nom de chaque carte et les noms de « Ma séance » (compétences, façons, libellés des erreurs), pour la page du parent de l'appli de la famille (voir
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
import { EPISODE, LIGNES } from "../../src/carte/episodes.js";
import { titresDuJeu, texteDesTitres, seanceDuJeu } from "../../src/lib/titres.js";
// La séance (tranche E4) : ses compétences, leurs gabarits, les façons de répondre admises.
import { COMPETENCES_DE_LA_SEANCE } from "../../src/seance/seance.js";
import { GABARIT_VECTEUR } from "../../src/olympiade/vecteurs.js";
import { faconsAdmises } from "../../src/seance/modes.js";
// La révision (tranche A3) : les cartes de l'océan, pour dire quelles étapes se révisent.
import { CARTES as CARTES_DE_L_OCEAN } from "../../src/ocean/cartes.js";
// Les cartes de l'île des parenthèses : une par compétence validée dans l'appli.
import { ETAPES_DES_PARENTHESES } from "../../src/carte/parentheses.js";

// Les quatre planches du Chimiodex, dans l'ordre de src/lib/chimiodex.js.
const PLANCHES = ["lignees", "molecules", "molecules-evolution", "systeme"];

/** Lit une planche du Chimiodex et rend ses cartes. */
function cartesDeLaPlanche(nom) {
  const fichier = fileURLToPath(new URL(`../../../chimiodex/donnees/${nom}.yaml`, import.meta.url));
  return parse(readFileSync(fichier, "utf8")).cartes;
}

const cartes = PLANCHES.flatMap(cartesDeLaPlanche);
const seance = seanceDuJeu(COMPETENCES_DE_LA_SEANCE, GABARIT_VECTEUR, faconsAdmises);
const titres = titresDuJeu(EPISODE, cartes, seance, CARTES_DE_L_OCEAN, ETAPES_DES_PARENTHESES, LIGNES);
const FICHIER = fileURLToPath(new URL("../../../commun/titres-du-jeu.js", import.meta.url));

writeFileSync(FICHIER, texteDesTitres(titres));
console.log(`commun/titres-du-jeu.js : ${Object.keys(titres.etapes).length} étapes, ${Object.keys(titres.cartes).length} cartes, ${Object.keys(titres.seance).length} compétences de la séance, ${titres.revisables.length} cartes à réviser, ${Object.keys(titres.iles).length} îles.`);
