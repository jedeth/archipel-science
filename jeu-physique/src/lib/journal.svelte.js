/*
  LE JOURNAL DU JOUEUR : LA PARTIE VIVANTE
  ========================================
  Un seul objet, « journal », partagé par toute l'application. Il garde en mémoire la
  liste des faits, et la recopie dans le stockage à chaque fait nouveau.

  Les écrans ne s'adressent pas à lui directement : ils continuent de passer par
  « progression » (progression.svelte.js), qui lui transmet. Seul le laboratoire lui parle,
  pour noter une carte gagnée.

  DEPUIS LE 4 DÉCEMBRE 2026, le journal sait aussi deux choses du dépôt (depot.js) :
    - QUI JOUE : le compte connecté chez l'appli de la famille. Un fait noté pendant
      qu'il est connecté porte son nom ; sinon, celui de l'enfant à qui l'appareil est
      rattaché ; sinon, aucun.
    - RECEVOIR : les faits que l'enfant a notés sur un autre appareil arrivent ici, et
      s'ajoutent à la liste. La carte se redessine toute seule.

  AU DÉMARRAGE, DEUX CHOSES :
    1. on relit le journal du stockage ;
    2. LA REPRISE : les étapes de l'ancien carnet et les cartes déjà gagnées du Chimiodex
       entrent dans le journal si elles n'y sont pas. Personne ne repart de zéro.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state et $derived en
  dehors d'un composant. Tous les calculs sont dans journal.js.
*/
import { untrack } from "svelte";
import {
  lireLeJournal, ecrireLeJournal, identifiantDeLAppareil, lireLeJoueur, etapesTraversees,
  cartesGagnees, faitsDUneTraversee, faitsDUneCarteGagnee, faitsDeLaReprise,
  faitsDUnEffacement, faitsARecevoir, instantDUnNouveauFait,
} from "./journal.js";
import { lireLeParcours } from "./progression.js";
import { CARTES_DE_DEPART, lireLaCollection } from "./chimiodex-collection.js";

// Le stockage du navigateur. Y accéder peut déjà échouer (certains réglages l'interdisent) :
// dans ce cas on rend null, et le journal ne vit que le temps de la visite.
function stockage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// Sur quel appareil on joue : lu une fois au démarrage.
const appareil = identifiantDeLAppareil(stockage());

// Le compte connecté chez l'appli de la famille, ou null. Au démarrage on ne le sait pas
// encore : c'est le dépôt (depot.svelte.js) qui le dit, dès que l'appli a répondu.
let compteConnecte = null;

// Qui joue en ce moment : le compte connecté ; à défaut, l'enfant à qui l'appareil est
// rattaché (relu à chaque fois : un rattachement peut se faire pendant la visite) ; à
// défaut, personne (null).
function quiJoue() {
  return compteConnecte ?? lireLeJoueur(stockage());
}

// Les faits. « $state.raw » : la liste n'est jamais modifiée sur place, elle est remplacée
// par une liste plus longue. Svelte n'a donc qu'à surveiller le remplacement.
let faits = $state.raw(lireLeJournal(stockage()).faits);

// Les étapes traversées, recalculées chaque fois que la liste des faits change.
let etapes = $derived(etapesTraversees(faits));

// Les cartes gagnées au laboratoire, recalculées de la même façon.
let cartes = $derived(cartesGagnees(faits));

/*
  Ajoute des faits au journal.
    fabriquer : une fonction de journal.js, qui reçoit les faits du moment et le contexte
                (l'instant, l'enfant, l'appareil) et rend les faits à ajouter.
  « untrack » : si un épisode note un fait depuis un $effect, on ne veut pas que cet effet
  se mette à surveiller le journal et se relance à chaque fait nouveau.
*/
function ajouter(fabriquer) {
  untrack(() => {
    const contexte = { quand: instantDUnNouveauFait(faits, new Date()), qui: quiJoue(), appareil };
    const nouveaux = fabriquer(faits, contexte);
    if (nouveaux.length === 0) return;
    // ecrireLeJournal rend la liste réunie : la nôtre, plus ce qu'un autre onglet aurait écrit.
    faits = ecrireLeJournal(stockage(), [...faits, ...nouveaux], contexte.quand).faits;
  });
}

// LA REPRISE, à chaque démarrage. La deuxième fois, elle ne trouve plus rien à ajouter.
ajouter((dejaNotes, contexte) => faitsDeLaReprise(dejaNotes, {
  etapes: lireLeParcours(stockage()).traverses,
  cartes: lireLaCollection(stockage()).filter((carte) => !CARTES_DE_DEPART.includes(carte)),
}, contexte));

export const journal = {
  // Tous les faits, du plus ancien au plus récent.
  get faits() {
    return faits;
  },

  // Les étapes traversées depuis le dernier « Tout effacer ».
  get etapes() {
    return etapes;
  },

  // Le joueur arrive à la porte d'une étape.
  noterUneTraversee(etape) {
    ajouter((dejaNotes, contexte) => faitsDUneTraversee(dejaNotes, etape, contexte));
  },

  // Le joueur gagne une carte du Chimiodex.
  noterUneCarteGagnee(carte) {
    ajouter((dejaNotes, contexte) => faitsDUneCarteGagnee(dejaNotes, carte, contexte));
  },

  // Le joueur appuie sur « Tout effacer ».
  noterUnEffacement() {
    ajouter((dejaNotes, contexte) => faitsDUnEffacement(contexte));
  },

  // Les cartes gagnées depuis le dernier « Tout effacer » (sans les cartes de départ).
  get cartes() {
    return cartes;
  },

  // Le dépôt dit qui est connecté chez l'appli de la famille ("lelio"), ou null.
  // Ne change rien aux faits déjà notés : seuls les suivants porteront ce nom.
  direQuiJoue(nom) {
    compteConnecte = typeof nom === "string" && nom !== "" ? nom : null;
  },

  // Le dépôt apporte des faits venus d'ailleurs. Reçoit : ce que le réseau a rendu.
  // Renvoie : ceux qui étaient nouveaux ici (une liste vide s'il n'y en avait pas).
  recevoir(recus) {
    return untrack(() => {
      const neufs = faitsARecevoir(faits, recus);
      if (neufs.length === 0) return neufs;
      // ecrireLeJournal réunit et range par date : un fait reçu prend sa place dans le
      // temps, il ne se met pas forcément au bout.
      faits = ecrireLeJournal(stockage(), [...faits, ...neufs], new Date().toISOString()).faits;
      return neufs;
    });
  },
};
