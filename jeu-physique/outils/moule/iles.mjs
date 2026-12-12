// Ce que les outils du moule ont besoin de savoir sur les îles, lu dans le catalogue de
// l'océan (src/ocean/catalogue.js) sans passer par la carte du jeu.
import { ILES } from "../../src/ocean/catalogue.js";
import { CARTES } from "../../src/ocean/cartes.js";

// Les îles qui ont au moins une carte du primaire : clé -> île du catalogue.
const avecCartes = new Set(CARTES.map((carte) => carte.ile));
export const CATALOGUE_DES_ILES = Object.fromEntries(ILES.filter((ile) => avecCartes.has(ile.cle)).map((ile) => [ile.cle, ile]));

// Les 22 îles posées sur la carte le 4 décembre 2026 : leurs résumés et leurs pictogrammes
// sont rangés dans src/carte/iles/.
export const ILES_NOUVELLES = ["balance", "robot", "des", "sondage", "escaliers", "boule", "chute", "pousser", "ciel", "chaud", "circuit", "aimant", "rayon", "tri", "coeur", "chou", "vite", "paquet", "cadenas", "machine", "python", "mbot"];
