// client/js/hasard.js — un générateur de nombres aléatoires à graine.
//
// Rôle : tirer des entiers au hasard, mais de façon REPRODUCTIBLE quand on le
// souhaite. C'est le premier fichier à lire : tout ce qui tire des coefficients
// passe par lui.
//
// Pourquoi ne pas se contenter de Math.random() ? Parce qu'on veut parfois
// rejouer la même suite : dans les tests (cent tirages identiques à chaque
// exécution, donc un test qui échoue est un test qu'on peut rejouer) et, plus
// tard, pour le défi hebdomadaire (même série d'exercices pour les deux
// comptes). Math.random() ne se règle pas ; celui-ci, oui : donnez-lui la même
// graine, il donnera la même suite.
//
// L'algorithme s'appelle mulberry32 : douze lignes, du domaine public, de
// qualité largement suffisante pour tirer des coefficients d'exercices.

/**
 * Crée un générateur.
 * Reçoit : une graine entière (facultative ; sinon tirée au hasard, et c'est
 *          alors comme Math.random, mais on garde la graine pour pouvoir
 *          rejouer).
 * Renvoie : un objet avec `graine`, `entier`, `entierSauf`, `choisir`.
 */
export function creerHasard(graine = Math.floor(Math.random() * 4294967296)) {
  // `>>> 0` force un entier non signé sur 32 bits : c'est ce que l'algorithme attend.
  let etat = graine >>> 0;

  // Le cœur de mulberry32 : à chaque appel, l'état avance d'un pas et on en
  // tire un réel dans [0, 1[. Les opérations bit à bit (^, >>>, Math.imul)
  // mélangent les bits de l'état ; inutile de les comprendre pour utiliser
  // le générateur.
  function suivant() {
    etat = (etat + 0x6D2B79F5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    graine,

    /**
     * Un entier entre min et max, bornes incluses.
     * `suivant()` donne un réel dans [0, 1[ ; multiplié par le nombre de
     * valeurs possibles puis tronqué, il donne un décalage dans [0, max − min].
     */
    entier(min, max) {
      return min + Math.floor(suivant() * (max - min + 1));
    },

    /**
     * Comme `entier`, mais en retirant les valeurs de `exclus` (par exemple
     * 0 et 1 pour un coefficient multiplicateur). On retire tant qu'on tombe
     * sur une valeur exclue : simple, et les listes d'exclusion sont courtes.
     */
    entierSauf(min, max, exclus) {
      let valeur;
      do {
        valeur = this.entier(min, max);
      } while (exclus.includes(valeur));
      return valeur;
    },

    /** Un élément de `liste`, au hasard. */
    choisir(liste) {
      return liste[this.entier(0, liste.length - 1)];
    },
  };
}
