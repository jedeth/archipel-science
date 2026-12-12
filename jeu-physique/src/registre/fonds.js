/*
  LE FOND DES CARTES
  ==================
  Décision de Jérôme des 2 et 3 décembre 2026 : une carte qu'il a validée ne bouge plus.
  Plus exactement, une carte a deux parts.

    LE FOND      : ce que la carte dit et ce qu'elle demande. Son titre, sa notion, sa règle,
                   sa phrase, son défi et la réponse attendue. Gelé le jour de la validation.
    L'HABILLAGE  : comment la carte se présente. Son image, ses couleurs, son animation, sa
                   place sur le sentier. Libre de changer : refaire un dessin ne trahit pas
                   l'enfant qui a gagné la carte.

  Ce fichier dit, pour chaque carte du jeu, QUEL EST SON FOND. C'est une simple fiche de
  données. Le registre (registre.js) en calcule une empreinte, et un test refuse tout
  changement du fond d'une carte validée.

  LES FAMILLES DE CARTES. Les cartes du jeu ne sont pas toutes écrites de la même façon :
    - « ocean »       : les cartes de l'océan (ocean/cartes.js) : 106 du primaire, 23 du collège.
                        Leur défi se joue dans le jeu : il doit être déclaré dans defis.js.
    - « parentheses » : les 11 cartes de l'île « Les parenthèses » (carte/cartes-parentheses.js).
                        Leur défi se joue dans l'appli de la famille : il n'est pas ici.
  Les cartes du Chimiodex ne sont pas encore branchées : leur fichier mêle le texte et les
  couleurs, et il faudra dire avec Jérôme ce qui est le fond.

  L'IDENTIFIANT d'une carte est le nom de son étape : "parts1", "air1", "p5". Il ne change
  jamais : c'est lui que les journaux des enfants retiennent.

  Logique pure : rien ici ne touche à l'écran. Vérifié par registre.test.js.
*/
import { CARTES } from "../ocean/cartes.js";
import { CARTES_DES_PARENTHESES } from "../carte/cartes-parentheses.js";
import { DEFIS } from "./defis.js";

/**
 * Le fond d'une carte de l'océan.
 * Reçoit : une carte de ocean/cartes.js, et le dictionnaire des défis (defis.js).
 * Renvoie : { titre, notion, regle, phrase }, plus « defi » si son étape en a déclaré un.
 * Ce qui n'y est PAS, parce que c'est de l'habillage : la forme d'humour (elle choisit
 * la couleur et le titre de la case du verso), le dessin, l'île et le numéro sur le sentier.
 */
export function fondDUneCarteDeLOcean(carte, defis = DEFIS) {
  const fond = {
    titre: carte.titre,
    notion: carte.competence,
    regle: carte.regle,
    phrase: carte.phrase,
  };
  if (Object.hasOwn(defis, carte.etape)) fond.defi = defis[carte.etape];
  return fond;
}

// Recolle les morceaux d'une ligne de texte : [{ texte: "k" }, { texte: "(a + b)" }] → "k(a + b)".
// Que le morceau soit en italique ou non est de l'habillage : seul le texte compte.
function recoller(morceaux) {
  return morceaux.map((morceau) => morceau.texte).join("");
}

/**
 * Le fond d'une carte de l'île « Les parenthèses ».
 * Reçoit : une carte de carte/cartes-parentheses.js.
 * Renvoie : { titre, notion, famille, regle, mots, dit }.
 *   regle : les lignes de la règle, en texte ; mots : la règle dite en mots, ou null.
 */
export function fondDUneCarteDesParentheses(carte) {
  return {
    titre: carte.titre,
    notion: carte.geste,
    famille: carte.famille,
    regle: carte.regle.map(recoller),
    mots: carte.mots,
    dit: recoller(carte.dit),
  };
}

/**
 * Toutes les cartes du jeu, avec leur fond.
 * Reçoit : rien (ou, dans les tests, un autre dictionnaire de défis).
 * Renvoie : une liste de { id, famille, fond, manque }.
 *   manque : null si la carte peut être validée ; sinon la phrase qui dit ce qui lui manque.
 */
export function fondsDesCartes(defis = DEFIS) {
  const ocean = CARTES.map((carte) => ({
    id: carte.etape,
    famille: "ocean",
    fond: fondDUneCarteDeLOcean(carte, defis),
    manque: Object.hasOwn(defis, carte.etape)
      ? null
      : "son étape n'a pas de défi déclaré dans src/registre/defis.js (elle ne se joue pas encore, ou la déclaration a été oubliée)",
  }));
  const parentheses = CARTES_DES_PARENTHESES.map((carte) => ({
    id: carte.etape,
    famille: "parentheses",
    fond: fondDUneCarteDesParentheses(carte),
    manque: null,
  }));
  return [...ocean, ...parentheses];
}
