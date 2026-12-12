/*
  LE DÉFI DE CHAQUE ÉTAPE, POUR LE REGISTRE
  =========================================
  Le fond d'une carte, c'est son texte ET son défi : ce qu'on demande au joueur, et ce
  qu'on attend de lui (voir fonds.js). Le texte des cartes est rangé au même endroit pour
  toutes. Le défi, lui, est écrit dans le dossier de chaque épisode, sous des formes qui
  changent d'une île à l'autre (un pari, un partage, un calcul…).

  Ce fichier fait le pont : pour chaque étape QUI SE JOUE, il dit quelles données de
  l'épisode sont son défi. Ce sont ces données-là que le registre gèle le jour où Jérôme
  valide la carte.

  LES ÉTAPES DU MOULE (cent étapes du primaire écrites comme des fiches) n'ont rien à
  déclarer ici : leur défi est lu dans leur fiche par defis-du-moule.js.

  POUR AJOUTER UNE ÉTAPE FAITE SUR MESURE : importer ses données, puis ajouter une ligne à DEFIS. On n'y
  met que des données (textes, nombres, listes) : jamais une fonction, jamais une couleur,
  jamais un dessin. Les couleurs et les dessins sont l'habillage, qui reste libre.

  Une étape absente de DEFIS n'a pas de défi déclaré : sa carte ne peut pas être validée.
*/
import {
  DIAMETRE_DU_VERRE, HAUTEUR_DU_VERRE,
  EXPRESSION_DE_L_OUVERTURE, EXPRESSION_DE_LA_POUSSEE, EXPRESSION_DE_L_EAU,
  REPONSES_DU_PARI, RELECTURE_DU_PARI,
  REPONSES_DU_TROU, RELECTURE_DU_TROU,
  REPONSES_DE_LA_PESEE, RELECTURE_DE_LA_PESEE,
  REPONSES_DE_LA_PORTE,
  ADMIS_DU_VERRE, ADMIS_DU_TROU, ADMIS_DE_LA_PESEE,
} from "../episodes/air1/donnees.js";
import { DEFIS_DU_MOULE } from "./defis-du-moule.js";

export const DEFIS = {
  // Les cent étapes du primaire écrites comme des fiches : leur défi se lit dans la fiche.
  ...DEFIS_DU_MOULE,
  // « Le verre retourné » : trois paris, puis la pesée calculée par Giac, puis la porte.
  air1: {
    // Le verre de l'expérience, en centimètres : tous les calculs en découlent.
    verre: { diametre: DIAMETRE_DU_VERRE, hauteur: HAUTEUR_DU_VERRE },
    // Ce que l'on demande à Giac : l'ouverture du verre, la poussée de l'air, le poids de l'eau.
    calculs: {
      ouverture: EXPRESSION_DE_L_OUVERTURE,
      poussee: EXPRESSION_DE_LA_POUSSEE,
      eau: EXPRESSION_DE_L_EAU,
    },
    // Chaque question : les réponses proposées, et ce que le jeu répond à chacune.
    questions: {
      pari: { reponses: REPONSES_DU_PARI, relecture: RELECTURE_DU_PARI },
      trou: { reponses: REPONSES_DU_TROU, relecture: RELECTURE_DU_TROU },
      pesee: { reponses: REPONSES_DE_LA_PESEE, relecture: RELECTURE_DE_LA_PESEE },
      porte: { reponses: REPONSES_DE_LA_PORTE },
    },
    // Ce que l'étape admet sans le montrer : les limites de l'expérience, dites au joueur.
    admis: { verre: ADMIS_DU_VERRE, trou: ADMIS_DU_TROU, pesee: ADMIS_DE_LA_PESEE },
  },
};
