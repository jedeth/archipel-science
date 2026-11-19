/*
  ÉPISODE 3a — LES MOTS ET LEURS SOURCES
  ======================================
  L'épisode 3a n'a ni accroche historique ni carte souvenir (décision de Jérôme,
  19 novembre 2026). Il introduit pourtant un mot nouveau, « inertie », qui reçoit sa
  pastille étymologique à la trouvaille.

  RÈGLE DU CADRAGE : « Chaque pastille doit être vérifiée dans un dictionnaire de
  référence avant intégration. » La source et sa date de consultation sont en bas.
*/

// ---- Les pastilles étymologiques ----------------------------------------------
// Type 1 : le mot dit le sens. Type 2 : le mot garde la trace d'une histoire.
// Vérifiée le 19 novembre 2026 dans le Trésor de la langue française (voir SOURCES).
export const PASTILLES = [
  {
    terme: "inertie",
    type: 1,
    origine:
      "Du latin « inertia », inaction, paresse, tiré de « iners », inerte, sans activité. " +
      "Le mot entre en physique au XVIIe siècle : en 1648, Descartes parle d'« une sorte " +
      "d'inertie qui dépend de la quantité de la matière ». Plus il y a de matière, plus " +
      "elle est « paresseuse » : difficile à mettre en mouvement, difficile à arrêter."
  }
];

// ---- Les sources ----------------------------------------------------------------
export const SOURCES = [
  {
    affirmation:
      "« Inertie » vient du latin « inertia » (inaction, paresse, incapacité), dérivé de " +
      "« iners ». Descartes l'emploie en 1648 pour « une sorte d'inertie qui dépend de la " +
      "quantité de la matière » ; « force d'inertie » apparaît en 1720 dans la traduction " +
      "de l'Optique de Newton par Coste.",
    source: "Trésor de la langue française informatisé (CNRTL), rubrique « étymologie » du mot « inertie »",
    consulteLe: "19 novembre 2026"
  }
];
