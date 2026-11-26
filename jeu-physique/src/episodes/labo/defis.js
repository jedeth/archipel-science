/*
  L'ATELIER DES FORMULES : LA LISTE DES DÉFIS
  ===========================================
  L'atelier (voir EpisodeLabo.svelte) est l'écran de l'île « Le laboratoire ». Il sert à
  éprouver la saisie de formule sur de vraies questions, avant de construire la table de jeu
  complète.

  Ses défis ne sont pas écrits ici : ils sont FABRIQUÉS à partir des cartes
  (src/lib/chimiodex.js, qui lit chimiodex/donnees). Le sentier de l'île donne l'ordre, la
  recette de chaque molécule donne les atomes à poser, chaque réaction donne ses réactifs.
  Ajouter une molécule aux données et au sentier, c'est ajouter un défi, sans rien changer ici.

  Un défi a l'une de ces deux formes :
    { sorte: "assemblage", id, atomes: ["H", "H", "O"], compte: { H: 2, O: 1 }, molecule }
        Des atomes sont sur la table, le joueur écrit la molécule. « molecule » est la
        molécule attendue, ou null pour le piège : là, aucune molécule ne tient.
    { sorte: "reaction", id, reaction }
        Les réactifs sont sur la table, le joueur écrit ce qui sort, avec les coefficients.

  UN SEUL DÉFI EST AJOUTÉ À LA MAIN : le piège « H + O », repris de la maquette. Un hydrogène
  et un oxygène ont trois gants à eux deux : il en reste un sans partenaire. La bonne
  réponse est « aucune ». Il arrive après l'ammoniac, quand le joueur a pris le pli.
*/
import { SENTIER, ELEMENTS_DU_CHIMIODEX, moleculeDId, reactionDId, moleculeDesAtomes } from "../../lib/chimiodex.js";

export const PIEGE = { sorte: "assemblage", id: "piege-ho", atomes: ["H", "O"], compte: { H: 1, O: 1 }, molecule: null };

// Les produits qui n'ont pas encore de carte : le jeu donne leur formule au joueur, puisqu'il
// ne peut pas l'avoir gagnée. Le glucose attend une décision (ZONE-CHIMIODEX.md, section 9).
export const SANS_CARTE = { C6H12O6: "glucose" };

function defiDe(id) {
  const molecule = moleculeDId(id);
  if (molecule !== null) {
    // La recette [["H", 2], ["O", 1]] devient la liste des atomes à poser : H, H, O.
    const atomes = molecule.recette.flatMap(([element, nombre]) => Array(nombre).fill(element));
    return { sorte: "assemblage", id, atomes, compte: Object.fromEntries(molecule.recette), molecule };
  }
  return { sorte: "reaction", id, reaction: reactionDId(id) };
}

export const DEFIS = SENTIER.flatMap((id) => (id === "mol-nh3" ? [defiDe(id), PIEGE] : [defiDe(id)]));

// ---- Les phrases qui dépendent du défi ----------------------------------------------------

const NOMBRES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];

// « Deux hydrogènes et un oxygène » : ce qu'il y a sur la table, en toutes lettres.
export function atomesEnLettres(compte) {
  const groupes = Object.entries(compte).map(([element, nombre]) =>
    (NOMBRES[nombre] ?? String(nombre)) + " " + ELEMENTS_DU_CHIMIODEX[element].nom + (nombre > 1 ? "s" : ""));
  const phrase = groupes.length > 1 ? groupes.slice(0, -1).join(", ") + " et " + groupes[groupes.length - 1] : groupes[0];
  return phrase[0].toUpperCase() + phrase.slice(1);
}

// La question posée en haut de l'écran.
export function questionDe(defi) {
  if (defi.sorte === "assemblage") { return atomesEnLettres(defi.compte) + ". Quelle molécule forment-ils ?"; }
  return "Les réactifs sont sur la table. Écris ce qui sort, avec les coefficients.";
}

// Les produits d'une réaction dont il faut donner la formule : [{ formule: "C6H12O6", nom: "glucose" }].
export function produitsSansCarte(reaction) {
  return reaction.produits
    .filter((terme) => moleculeDesAtomes(terme.atomes) === null)
    .map((terme) => ({ formule: terme.formule, nom: SANS_CARTE[terme.formule] ?? null }));
}

// Le nom courant des molécules qui sortent d'une réaction, pour l'indice donné après une
// réponse fausse : ["dioxyde de carbone", "eau"]. Les noms, jamais les coefficients.
export function nomsDesProduits(reaction) {
  return reaction.produits.map((terme) => moleculeDesAtomes(terme.atomes)?.nomCourant ?? SANS_CARTE[terme.formule] ?? terme.formule);
}

// ---- Reprendre où on s'était arrêté -------------------------------------------------------

/*
  L'atelier retient le rang du prochain défi dans la mémoire du navigateur (localStorage),
  sous une clé à lui, pas dans la mémoire du parcours (src/lib/progression.js). Sur la carte
  du jeu, une étape du laboratoire est « traversée » quand le joueur possède sa carte : c'est
  la collection qui fait foi (src/carte/laboratoire.js), pas ce rang.

  « stockage » est localStorage, ou un faux dans les tests. Tout est entouré de try/catch :
  en navigation privée, lire ou écrire peut échouer, et l'atelier doit marcher quand même.
*/
export const CLE_DE_MEMOIRE = "jeu-physique:atelier-formules:v1";

export function lireLeRang(stockage) {
  try {
    const rang = JSON.parse(stockage.getItem(CLE_DE_MEMOIRE))?.rang;
    return Number.isInteger(rang) && rang >= 0 && rang <= DEFIS.length ? rang : 0;
  } catch {
    return 0;
  }
}

export function ecrireLeRang(stockage, rang) {
  try {
    stockage.setItem(CLE_DE_MEMOIRE, JSON.stringify({ rang }));
    return true;
  } catch {
    return false;
  }
}

// Le raccourci de développement « #labo-12 » ouvre le douzième défi. Rend son rang (11),
// ou null si ce qui suit le tiret n'est pas un numéro de défi.
export function rangDemande(etapeDeDepart) {
  if (!/^\d+$/.test(etapeDeDepart ?? "")) { return null; }
  const numero = parseInt(etapeDeDepart, 10);
  return numero >= 1 && numero <= DEFIS.length ? numero - 1 : null;
}
