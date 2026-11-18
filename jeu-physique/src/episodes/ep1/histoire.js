/*
  ÉPISODE 1 — L'HISTOIRE, LES MOTS, LES SOURCES
  =============================================
  Ce fichier rassemble ce qui, dans l'épisode, n'est pas de la physique mesurée par le
  joueur : l'anecdote historique, les pastilles étymologiques, et les sources qui les
  justifient.

  RÈGLES DU CADRAGE :
    - « Vérifier chaque anecdote et chaque image sur une source avant intégration. »
    - « Chaque pastille doit être vérifiée dans un dictionnaire de référence avant intégration. »
  Chaque élément ci-dessous porte donc sa source et la date à laquelle elle a été consultée.
  Rien de ce fichier n'a été écrit de mémoire sans vérification.

  Logique pure : ni écran, ni Giac. Vérifié par histoire.test.js.
*/

// ---- Le message codé ----------------------------------------------------------

// Les quatorze lettres publiées en 1676, dans l'ordre alphabétique.
export const ANAGRAMME = "ceiiinosssttuv";

// La phrase latine qu'elles cachaient, révélée en 1678, et sa traduction.
export const SOLUTION = "ut tensio, sic vis";
export const TRADUCTION = "telle extension, telle force";

// L'auteur. Son nom n'est donné au joueur qu'à la trouvaille (« découverte avant le nom »).
export const SAVANT = { nom: "Robert Hooke", naissance: 1635, mort: 1703 };

// Rend les lettres d'un texte, sans espaces ni ponctuation, rangées par ordre alphabétique.
// Sert à vérifier que la solution est bien faite des lettres de l'anagramme.
//   "ut tensio, sic vis"  →  "ceiiinosssttuv"
export function lettresRangees(texte) {
  return texte
    .toLowerCase()
    .split("")                                        // découpe le texte en lettres
    .filter((lettre) => lettre >= "a" && lettre <= "z")   // ne garde que les lettres
    .sort()                                           // les range par ordre alphabétique
    .join("");                                        // les recolle
}

// ---- Les pastilles étymologiques ----------------------------------------------
// « Tout terme introduit dans le jeu reçoit sa pastille étymologique, au moment de la
// trouvaille. » Type 1 : le mot dit le sens. Type 2 : le mot garde la trace d'une histoire.
// Toutes ont été vérifiées dans le Dictionnaire de l'Académie française, 9e édition,
// consulté le 17 novembre 2026. « Élastique » a été recoupée le 18 novembre 2026 avec le
// Trésor de la langue française (voir SOURCES, en bas de ce fichier).
export const PASTILLES = [
  {
    terme: "ressort",
    type: 1,
    origine:
      "Du verbe « ressortir » : sortir de nouveau. Un ressort que l'on enfonce ou que " +
      "l'on étire ressort, il revient. Le mot existe depuis le Moyen Âge."
  },
  {
    terme: "élastique",
    type: 1,
    origine:
      "Mot savant du XVIIe siècle, le siècle du message codé : du latin des savants " +
      "« elasticus », tiré du grec « elastos », étiré, ductile, lui-même du verbe " +
      "« elaunô », pousser. Est élastique ce qui se laisse étirer… et qui repousse."
  },
  {
    terme: "force",
    type: 1,
    origine:
      "Du latin « fortia », qui désignait des actes de bravoure, lui-même tiré de " +
      "« fortis » : courageux, robuste. En physique, le mot ne garde que l'idée " +
      "d'une action qui tire ou qui pousse."
  },
  {
    terme: "vecteur",
    type: 1,
    origine:
      "Du latin « vector », celui qui transporte. C'est le nom savant des flèches que " +
      "tu as tracées : une flèche transporte une grandeur d'un point vers un autre, " +
      "avec un sens et une longueur."
  }
];

// ---- La carte « vrai ou légende ? » -------------------------------------------
export const VRAI_OU_LEGENDE = {
  affirmation: "Newton, son grand rival, a fait disparaître le seul portrait de Hooke.",
  reponse: "legende",
  explication:
    "Rien ne le prouve. Ce qui est sûr : on ne connaît aujourd'hui aucun portrait " +
    "authentifié de Robert Hooke. Un seul visiteur, en 1710, a écrit avoir vu son " +
    "portrait à la Royal Society, et il a pu le confondre avec celui d'un autre savant. " +
    "Quant au portrait souvent publié sous le nom de Hooke, il représente très " +
    "probablement le chimiste Jan Baptist van Helmont."
};

// ---- Les sources ----------------------------------------------------------------
// Pour chaque affirmation historique de l'épisode, où elle a été vérifiée.
export const SOURCES = [
  {
    affirmation: "L'anagramme ceiiinosssttuv paraît en 1676, à la fin de « A Description of Helioscopes ».",
    source: "Dictionary of National Biography, article « Hooke, Robert » (vol. 27)",
    consulteLe: "17 novembre 2026"
  },
  {
    affirmation: "La solution, « ut tensio, sic vis », paraît en 1678 dans « Lectures de Potentia Restitutiva, or of Spring » (Londres, John Martyn).",
    source: "Notices de bibliothèques : Wellcome Collection, Eton College, Oxford Text Archive",
    consulteLe: "17 novembre 2026"
  },
  {
    affirmation: "Aucun portrait authentifié de Hooke n'est connu ; le rôle de Newton n'est pas établi.",
    source: "Royal Society, F. Henderson, « Hooke, Newton and the missing portrait » (2010) ; Université d'Oxford, « Cabinet »",
    consulteLe: "17 novembre 2026"
  },
  {
    affirmation: "Étymologies de ressort, élastique, force et vecteur.",
    source: "Dictionnaire de l'Académie française, 9e édition",
    consulteLe: "17 novembre 2026"
  },
  {
    affirmation: "« Élastique » : le grec « elastos », étiré, ductile, vient du verbe « elaunô », pousser.",
    source: "Trésor de la langue française informatisé (CNRTL), article « élastique » ; Wiktionnaire, article « élastique », pour le verbe",
    consulteLe: "18 novembre 2026"
  }
];
