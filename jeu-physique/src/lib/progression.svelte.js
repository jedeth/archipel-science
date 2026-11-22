/*
  LA MÉMOIRE DU PARCOURS : LA PARTIE VIVANTE
  ==========================================
  Un seul objet, « progression », partagé par toute l'application :
    - chaque épisode le prévient quand le joueur arrive à sa porte ;
    - la carte de l'accueil le lit pour colorer les sentiers.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state en dehors
  d'un composant. Grâce à $state, tout écran qui lit progression.traverses se redessine
  quand la liste change.

  Les calculs et l'écriture dans le carnet sont dans progression.js.
*/
import { untrack } from "svelte";
import {
  lireLeParcours,
  ecrireLeParcours,
  avecUnEpisodeTraverse,
  avecCeDernier,
  parcoursVide,
} from "./progression.js";

// Le carnet du navigateur. Y accéder peut déjà échouer (certains réglages l'interdisent) :
// dans ce cas on rend null, et le jeu tourne sans mémoire.
function carnet() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// Le parcours, lu une fois au démarrage.
let parcours = $state(lireLeParcours(carnet()));

// Remplace le parcours et le recopie dans le carnet.
// « untrack » : si un épisode appelle ces fonctions depuis un $effect, on ne veut pas que
// cet effet se mette à surveiller le parcours et se relance à chaque changement.
function changer(nouveau) {
  untrack(() => {
    if (nouveau === parcours) return;      // rien n'a changé : inutile d'écrire
    parcours = nouveau;
    ecrireLeParcours(carnet(), nouveau);
  });
}

export const progression = {
  // La liste des épisodes traversés. « get » : on lit progression.traverses comme une
  // simple valeur, mais c'est toujours la liste du moment.
  get traverses() {
    return parcours.traverses;
  },

  // Le dernier épisode ouvert, ou null.
  get dernier() {
    return parcours.dernier;
  },

  // À appeler quand le joueur arrive à la porte d'un épisode.
  marquerTraverse(nom) {
    changer(avecUnEpisodeTraverse(untrack(() => parcours), nom));
  },

  // À appeler quand le joueur ouvre un épisode.
  noterLeDernier(nom) {
    changer(avecCeDernier(untrack(() => parcours), nom));
  },

  // Efface tout : la carte redevient grise.
  toutEffacer() {
    changer(parcoursVide());
  },
};
