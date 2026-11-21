/*
  ÉPISODE M1 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  LA TABLETTE. Plimpton 322 est une tablette d'argile de la collection G. A. Plimpton, à
  l'université Columbia (New York). Elle a été écrite vers 1800 avant notre ère,
  probablement à Larsa, en Mésopotamie. Elle mesure environ 13 cm de large. Elle porte un
  tableau de quatre colonnes et quinze lignes. Les en-têtes de la deuxième et de la
  troisième colonne se lisent « largeur » et « diagonale » ; la quatrième est le numéro de
  la ligne.

  CE QU'ON NE SAIT PAS : à quoi elle servait. Le scénario (LIGNE-MESURE.md, 3.3) demande de
  le dire au joueur : « on ne sait pas à quoi servait cette tablette ; on sait ce qu'elle
  contient ». Ce sera fait sur la carte souvenir, dans une tranche suivante.

  Vérifié le 21 novembre 2026, sur trois sources qui s'accordent (liste SOURCES, plus bas) :
  ligne 1, largeur 119 (1 ; 59) et diagonale 169 (2 ; 49) ; ligne 5, 65 (1 ; 05) et 97
  (1 ; 37) ; ligne 11, 45 et 75 (1 ; 15).
  Le lieu (Larsa) a été vérifié le 19 novembre 2026 par l'auteur du scénario (LIGNE-MESURE.md,
  section 10.1) ; il n'a pas été relu le 21.
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Larsa, en Mésopotamie";
export const DATE = "vers 1800 avant notre ère";

// Les sources des faits de cette tranche. La carte souvenir les affichera.
export const SOURCES = [
  {
    affirmation: "Une tablette d'argile écrite vers 1800 avant notre ère, large de 13 cm, conservée à l'université Columbia ; un tableau de quatre colonnes et quinze lignes.",
    source: "Wikipédia (en anglais), « Plimpton 322 »",
    consulteLe: "21 novembre 2026"
  },
  {
    affirmation: "Ligne 1 : 119 et 169 ; ligne 5 : 65 et 97 ; ligne 11 : 45 et 75. Les en-têtes des deux colonnes se lisent « largeur » et « diagonale ».",
    source: "Wikipédia (en anglais), « Plimpton 322 » ; D. Joyce, université Clark, « Plimpton 322 » ; A. Phillips, université Stony Brook, « The missing columns in Plimpton 322 »",
    consulteLe: "21 novembre 2026"
  },
  {
    affirmation: "La tablette vient probablement de Larsa.",
    source: "Wikipédia (en anglais), « Plimpton 322 », d'après le marchand Edgar Banks ; relevé dans LIGNE-MESURE.md, section 10.1",
    consulteLe: "19 novembre 2026"
  }
];
