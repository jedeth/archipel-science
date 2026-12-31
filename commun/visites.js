/*
  LES VISITES ÉCRITES À LA MAIN
  =============================
  Tranche T2 de la visite guidée (30/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md

  POURQUOI CE FICHIER EST DANS commun/ ET PAS DANS journal/ : le conteneur ne voit pas journal/.
  Son Dockerfile ne copie que serveur.js, client/, prive/, outils/ et commun/. Tout ce qu'une visite
  doit dire se range donc ici, ou se fabrique au build — jamais lu dans le dépôt depuis le serveur.

  UN ARRÊT POSE LE DÉCOR, IL NE MONTRE PAS DU DOIGT (décision 8). Il amène le jeu sur un VRAI écran,
  et un bandeau en bas dit quoi regarder. Chaque arrêt porte un champ « cible » laissé vide : le
  jour où il faut un halo, il s'ajoute pour cet arrêt-là sans rien reprendre ailleurs.

  PLUSIEURS VISITES COURTES, MAIS UNE SEULE POUR COMMENCER (décision 7). Trois ou quatre arrêts
  chacune, à choisir selon qui est en face. Le menu existe dès le premier jour avec une seule entrée
  dedans ; l'usage dira lesquelles manquent.

  LES MOTS DES ARRÊTS SONT À SOUMETTRE À JÉRÔME. La conception le dit : c'est lui qui parlera
  par-dessus, devant un collègue ou un parent. Ceux d'ici sont une première écriture, pas un acquis.
*/

/**
 * Un arrêt : où le jeu va, et ce que le bandeau lit.
 *   adresse  une adresse du jeu (« #ocean-ile-parts »), ou NULL pour un arrêt qui ne se joue pas
 *            dans le jeu — le dernier du tour, la page du parent, qui s'atteint par un lien ;
 *   phrase   ce que lit le bandeau ;
 *   cible    null partout dans cette version : la place réservée au halo ;
 *   lien     seulement sur un arrêt sans adresse : le chemin du site où il conduit.
 */
const arret = (adresse, phrase, lien = null) => ({ adresse, phrase, cible: null, lien });

/** Les visites écrites à la main. Une seule pour commencer : le tour du propriétaire. */
export const VISITES = [
  {
    cle: "tour",
    titre: "Le tour du propriétaire",
    arrets: [
      // « LES TROIS PORTES » ÉTAIT FAUX, et la capture du banc l'a montré : l'accueil en affiche
      // QUATRE pour un compte qui a une séance du jour. La phrase nomme donc ce qui est toujours là.
      arret("#portes", "L’accueil : ce que l’enfant voit en ouvrant le jeu. Explorer pour la carte, S’entraîner pour les séries, Réviser pour le cours — et sa séance du jour, quand il y en a une."),
      arret("#carte", "La carte : les îles où l’on joue pour de bon. Une étape dorée est une étape réussie."),
      arret("#ocean", "De plus loin, l’océan montre TOUT ce qui est prévu — les mers, les archipels, les îles à venir."),
      arret(null, "Et le suivi, côté parent : ce que l’enfant a fait, ses devoirs, le chapitre du moment. La visite s’arrête ici.", "/parent"),
    ],
  },
];

/**
 * Les arrêts d'une visite.
 * Reçoit : sa clé.
 * Renvoie : la liste de ses arrêts, ou une liste VIDE si la clé est inconnue. Jamais d'erreur : un
 *           lien se partage, et une visite retirée un jour ne doit pas casser la page de celui qui
 *           garde l'ancien lien dans ses favoris.
 */
export function arretsDeLaVisite(cle) {
  return VISITES.find((visite) => visite.cle === cle)?.arrets ?? [];
}
