/*
  LE CHIMIODEX : LES CARTES QUE LE JOUEUR POSSÈDE (zone Chimiodex, étape 3)
  ========================================================================
  La collection est une simple liste d'identifiants de cartes, dans l'ordre où elles ont
  été gagnées : ["hydrogene-0", "oxygene-0", …, "mol-h2", "mol-h2o"].

  Elle est gardée dans la mémoire du navigateur (localStorage), sous sa propre clé. Elle
  ne dépend donc pas de l'atelier des formules : « Recommencer l'atelier » remet les défis
  à zéro, pas les cartes. Une carte gagnée est gagnée pour de bon.

  Comme partout dans le jeu, la mémoire peut manquer ou refuser d'écrire (navigation
  privée, stockage plein). Rien ne casse : le joueur garde ses cartes le temps de la
  visite, et retrouve les cartes de départ la fois suivante.

  Logique pure : la mémoire est passée en paramètre, ce qui permet de tout vérifier avec
  une fausse mémoire (chimiodex-collection.test.js).
*/
import { CARTE_PAR_ID } from "./chimiodex.js";

export const CLE_DU_CHIMIODEX = "jeu-physique:chimiodex:v1";

/*
  LES CARTES DE DÉPART. ZONE-CHIMIODEX.md, section 3.1 : le joueur commence avec les quatre
  éléments de base. On y ajoute la carte Chaleur : dès la première réaction, c'est elle
  qui allume la flamme.
*/
export const CARTES_DE_DEPART = ["hydrogene-0", "oxygene-0", "carbone-0", "azote-0", "energie-chaleur"];

// Garde les identifiants de vraies cartes, une seule fois chacun, cartes de départ en tête.
function nettoyer(ids) {
  const connus = (Array.isArray(ids) ? ids : []).filter((id) => typeof id === "string" && Object.hasOwn(CARTE_PAR_ID, id));
  return [...new Set([...CARTES_DE_DEPART, ...connus])];
}

/**
  La collection d'après le journal : les cartes de départ, puis les cartes gagnées.
  Reçoit : la liste des cartes gagnées que donne le journal (journal.cartes).
  Renvoie : la collection complète, sans doublon, sans carte inconnue.
  Depuis le 4 décembre 2026, la carte du jeu et la liste lisent la collection par ici :
  quand le journal reçoit des cartes gagnées sur un autre appareil, elles apparaissent.
*/
export function collectionAvec(gagnees) {
  return nettoyer(gagnees);
}

// Lit la collection. Une mémoire absente, vide ou abîmée rend les cartes de départ.
export function lireLaCollection(stockage) {
  try {
    return nettoyer(JSON.parse(stockage.getItem(CLE_DU_CHIMIODEX))?.cartes);
  } catch {
    return nettoyer([]);
  }
}

// Écrit la collection. Rend false si la mémoire a refusé, sans jamais lever d'erreur.
export function ecrireLaCollection(stockage, ids) {
  try {
    stockage.setItem(CLE_DU_CHIMIODEX, JSON.stringify({ cartes: nettoyer(ids) }));
    return true;
  } catch {
    return false;
  }
}

/*
  Ajoute une carte. Rend la nouvelle liste, et « nouvelle » : true si le joueur ne l'avait
  pas encore. C'est ce qui permet d'écrire « Nouvelle carte ! » la première fois, et
  « Déjà dans ton Chimiodex » quand il rejoue un défi.
  La liste d'origine n'est pas modifiée : on en rend une autre.
*/
export function ajouterLaCarte(ids, id) {
  if (!Object.hasOwn(CARTE_PAR_ID, id) || ids.includes(id)) { return { ids, nouvelle: false }; }
  return { ids: [...ids, id], nouvelle: true };
}
