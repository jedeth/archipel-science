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
    2. LA REPRISE, seulement si ce journal est VIDE : les étapes de l'ancien carnet et les
       cartes déjà gagnées du Chimiodex y entrent. Personne ne repart de zéro.
       Pourquoi « seulement s'il est vide » : dès que le journal a un fait, c'est lui qui
       sait. Le carnet n'est plus qu'un double, qui peut être en retard (un « Tout
       effacer » reçu d'un autre appareil, un autre onglet). Le reprendre à chaque
       démarrage ferait revenir ce qui a été effacé. Corrigé le 4 décembre 2026.

  DEUX ONGLETS DU MÊME NAVIGATEUR partagent le stockage, pas la mémoire vive. Chaque
  écriture réunit ce que l'autre a écrit (ecrireLeJournal), et « relire » permet de
  rattraper l'autre sans rien écrire.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state et $derived en
  dehors d'un composant. Tous les calculs sont dans journal.js.
*/
import { untrack } from "svelte";
import {
  lireLeJournal, ecrireLeJournal, identifiantDeLAppareil, lireLeJoueur, etapesTraversees,
  cartesGagnees, cartesLues, faitsDUneCarteLue, faitsDUneTraversee, faitsDUneCarteGagnee, faitsDUneSerie, faitsDUneSeance, faitsDUneRevision, faitsDeLaReprise, faitsDUnePartieDArcade,
  faitsDUneEtapeEnConstruction, faitsDUnEffacement, faitsARecevoir, instantDUnNouveauFait, reunir,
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

// LE JOURNAL EST-IL GARDÉ ? Vrai tant que la dernière écriture dans le stockage a réussi :
// tout ce qui est en mémoire est alors aussi sur l'appareil. Faux si elle a échoué (un
// stockage plein, ou interdit) : les faits ne vivent que le temps de la visite. Le dépôt
// et le carnet s'en servent pour ne pas prendre d'avance sur un journal qui ne tient pas.
let garde = true;

// Écrit la liste dans le stockage, et retient si cela a tenu.
// Reçoit : la liste complète, et l'instant (il sert à nommer la copie d'un journal abîmé).
// Renvoie : la liste réunie avec ce qu'un autre onglet aurait écrit entre-temps.
function ecrire(liste, quand) {
  const resultat = ecrireLeJournal(stockage(), liste, quand);
  garde = resultat.ecrit;
  return resultat.faits;
}

// Les étapes traversées, recalculées chaque fois que la liste des faits change.
let etapes = $derived(etapesTraversees(faits));

// Les cartes gagnées au laboratoire, recalculées de la même façon.
let cartes = $derived(cartesGagnees(faits));

// Les notions dont la carte a été lue (26 décembre 2026).
let lues = $derived(cartesLues(faits));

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
    // « ecrire » rend la liste réunie : la nôtre, plus ce qu'un autre onglet aurait écrit.
    faits = ecrire([...faits, ...nouveaux], contexte.quand);
  });
}

// LA REPRISE, une seule fois : sur un appareil dont le journal est encore vide (un jeu
// d'avant le journal, ou un journal perdu). Voir l'en-tête.
if (faits.length === 0) {
  ajouter((dejaNotes, contexte) => faitsDeLaReprise(dejaNotes, {
    etapes: lireLeParcours(stockage()).traverses,
    cartes: lireLaCollection(stockage()).filter((carte) => !CARTES_DE_DEPART.includes(carte)),
  }, contexte));
}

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

  // Le joueur a lu la carte d'une notion qui n'a pas encore d'étape (26 décembre 2026).
  noterUneCarteLue(notion) {
    ajouter((dejaNotes, contexte) => faitsDUneCarteLue(dejaNotes, notion, contexte));
  },

  // Les notions dont la carte a été lue, depuis le dernier « Tout effacer ».
  get lues() {
    return lues;
  },

  // Le joueur finit une série de l'Olympiade (14 décembre 2026).
  noterUneSerie(domaine, justes, total) {
    ajouter((dejaNotes, contexte) => faitsDUneSerie(dejaNotes, domaine, justes, total, contexte));
  },

  // « Ma séance » est allée jusqu'au bilan (la séance commune, 20 décembre 2026).
  noterUneSeance(programme, justes, total) {
    ajouter((dejaNotes, contexte) => faitsDUneSeance(dejaNotes, programme, justes, total, contexte));
  },

  // Une partie de la salle d'arcade est finie (23 décembre 2026) : « sur » vaut « 120:4 ».
  noterUnePartieDArcade(sur) {
    ajouter((dejaNotes, contexte) => faitsDUnePartieDArcade(dejaNotes, sur, contexte));
  },

  // Qui joue en ce moment (le compte connecté, sinon le propriétaire de l'appareil), ou null : la salle
  // d'arcade lit le record de ce joueur-là.
  get joueur() {
    return quiJoue();
  },

  // Le joueur a retourné une carte en révision et dit s'il savait (16 décembre 2026).
  // resultat : "su", "a-moitie" ou "oublie".
  noterUneRevision(carte, resultat) {
    ajouter((dejaNotes, contexte) => faitsDUneRevision(dejaNotes, carte, resultat, contexte));
  },

  // Le joueur a touché, sur la carte, une étape en construction (19 décembre 2026, V2-F).
  noterUneEtapeEnConstruction(etape) {
    ajouter((dejaNotes, contexte) => faitsDUneEtapeEnConstruction(dejaNotes, etape, contexte));
  },

  // Le joueur appuie sur « Tout effacer ».
  noterUnEffacement() {
    ajouter((dejaNotes, contexte) => faitsDUnEffacement(contexte));
  },

  // Les cartes gagnées depuis le dernier « Tout effacer » (sans les cartes de départ).
  get cartes() {
    return cartes;
  },

  // Vrai si tout ce que le journal sait est écrit sur l'appareil (voir « garde », plus haut).
  get garde() {
    return garde;
  },

  // RELIT le stockage : un autre onglet du même navigateur a pu y écrire des faits que
  // celui-ci n'a pas en mémoire. On les prend, sans rien écrire.
  // Renvoie : les faits qui étaient nouveaux ici (une liste vide s'il n'y en avait pas).
  relire() {
    return untrack(() => {
      const neufs = faitsARecevoir(faits, lireLeJournal(stockage()).faits);
      if (neufs.length > 0) faits = reunir(faits, neufs);
      return neufs;
    });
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
      faits = ecrire([...faits, ...neufs], new Date().toISOString());
      return neufs;
    });
  },
};
