/*
  LA CALCULATRICE PARTOUT : L'ÉTAT PARTAGÉ (22 décembre 2026, PROCHAINE-TRANCHE.md, partie A)
  ==========================================================================================
  Jusqu'au 22/12, la calculatrice n'était montée que dans les défis du moule (DefiDuMoule.svelte,
  correctif B du 17/12) : Jérôme a dû sortir de l'appli pour calculer dans un exercice de Côme.
  Elle est désormais UN SEUL OUTIL, monté une fois par App.svelte (OutilCalculatrice.svelte), sur
  tous les écrans où l'enfant résout quelque chose.

  Ce fichier ne tient que l'état du tiroir, partagé : la pastille de l'outil et le raccourci d'un
  défi (« Calculatrice », quand le défi la propose) ouvrent le MÊME tiroir.

      import { outilCalculatrice, basculerLaCalculatrice } from "../clavier/outil-calculatrice.svelte.js";
      outilCalculatrice.ouvert          // le tiroir est-il ouvert ?
      basculerLaCalculatrice()          // l'ouvre ou le ferme

  LA PLACE DANS LE PAVÉ (25 décembre 2026). La pastille flotte en bas à gauche ; pendant une saisie au pavé
  (« Ma séance », l'Olympiade), elle passait sur les touches « 1 » et « 0 » dès qu'on faisait défiler.
  Une saisie qui le demande pose donc son propre bouton, juste au-dessus du pavé (SaisieMath.svelte,
  raccourciCalculatrice), et la pastille se retire tant qu'il y en a un :
      outilCalculatrice.monte           // l'outil est-il sur cet écran ? (posé par OutilCalculatrice.svelte)
      outilCalculatrice.places          // combien de saisies ont posé leur bouton (0 : la pastille flotte)
*/

// $state : un objet vivant ; tout écran qui lit « ouvert » se redessine quand il change.
export const outilCalculatrice = $state({ ouvert: false, monte: false, places: 0 });

/** Ouvre le tiroir de la calculatrice. */
export function ouvrirLaCalculatrice() {
  outilCalculatrice.ouvert = true;
}

/** Ferme le tiroir (ce qui y est écrit reste : on le retrouve en le rouvrant). */
export function fermerLaCalculatrice() {
  outilCalculatrice.ouvert = false;
}

/** Ouvre le tiroir s'il est fermé, le ferme s'il est ouvert. */
export function basculerLaCalculatrice() {
  outilCalculatrice.ouvert = !outilCalculatrice.ouvert;
}
