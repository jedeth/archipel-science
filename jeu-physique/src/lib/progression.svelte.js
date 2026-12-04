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

  DEPUIS LE 3 DÉCEMBRE 2026, LA LISTE DES ÉTAPES TRAVERSÉES VIENT DU JOURNAL (journal.js).
  Les écrans n'ont rien à savoir de ce changement : ils lisent toujours
  progression.traverses, et appellent toujours progression.marquerTraverse("air1").
  Ce qui change est derrière :
    - chaque traversée est notée dans le journal, avec sa date ;
    - la liste des étapes traversées est recalculée à partir du journal ;
    - l'ancien carnet continue d'être tenu à jour, en double. Il sert encore à retenir le
      dernier épisode ouvert, et il permet de revenir à une version précédente du jeu
      sans que le joueur perde sa carte.

  DEPUIS LE 4 DÉCEMBRE 2026, LE CARNET NE FAIT QUE REDIRE LE JOURNAL. Chaque fois qu'on
  l'écrit, sa liste d'étapes est d'abord remise d'accord avec celle du journal (voir
  « changer »). Avant, il tenait sa propre liste, et pouvait ramener une étape que le
  journal savait effacée : un « Tout effacer » reçu d'un autre appareil, ou fait dans un
  autre onglet.
*/
import { untrack } from "svelte";
import { journal } from "./journal.svelte.js";
import {
  lireLeParcours,
  ecrireLeParcours,
  avecUnEpisodeTraverse,
  avecCeDernier,
  avecCesTraverses,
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

// Remplace le parcours et le recopie dans le carnet, APRÈS L'AVOIR ACCORDÉ AU JOURNAL.
//   1. On relit le journal du stockage : un autre onglet a pu y écrire (un « Tout
//      effacer », une étape). Sans cela, cet onglet réécrirait un carnet en retard.
//   2. La liste des étapes du carnet devient celle du journal.
// UNE EXCEPTION : si le journal n'a pas pu être écrit (un stockage plein), le carnet garde
// sa propre liste. Il est alors la seule trace sur l'appareil de ce que le joueur a fait,
// et il ne doit pas non plus retenir des faits venus d'ailleurs que le journal n'a pas
// gardés : au démarrage suivant, la reprise les prendrait pour des faits d'ici.
// « untrack » : si un épisode appelle ces fonctions depuis un $effect, on ne veut pas que
// cet effet se mette à surveiller le parcours et se relance à chaque changement.
function changer(nouveau) {
  untrack(() => {
    journal.relire();
    const accorde = journal.garde ? avecCesTraverses(nouveau, journal.etapes) : nouveau;
    if (accorde === parcours) return;      // rien n'a changé : inutile d'écrire
    parcours = accorde;
    ecrireLeParcours(carnet(), accorde);
  });
}

// AU DÉMARRAGE : le carnet est remis d'accord avec le journal, s'il ne l'était plus.
changer(untrack(() => parcours));

export const progression = {
  // La liste des épisodes traversés, telle que le journal la donne. « get » : on lit
  // progression.traverses comme une simple valeur, mais c'est toujours la liste du moment.
  get traverses() {
    return journal.etapes;
  },

  // Le dernier épisode ouvert, ou null.
  get dernier() {
    return parcours.dernier;
  },

  // À appeler quand le joueur arrive à la porte d'un épisode.
  marquerTraverse(nom) {
    journal.noterUneTraversee(nom);
    changer(avecUnEpisodeTraverse(untrack(() => parcours), nom));
  },

  // À appeler quand le joueur ouvre un épisode.
  noterLeDernier(nom) {
    changer(avecCeDernier(untrack(() => parcours), nom));
  },

  // Efface tout : la carte redevient grise. Le journal, lui, n'efface rien : il note
  // l'effacement, et ne montre plus à la carte ce qui le précède.
  toutEffacer() {
    journal.noterUnEffacement();
    changer(parcoursVide());
  },

  // Accorde le carnet au journal. À appeler quand le journal vient de recevoir des faits
  // d'un autre appareil : le carnet, tenu en double, redit alors la même chose que lui.
  accorder() {
    changer(untrack(() => parcours));
  },
};
