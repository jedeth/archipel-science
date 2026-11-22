/*
  ÉPISODE M3 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  LES ÉLÉMENTS. Vers 300 avant notre ère, à Alexandrie, en Égypte, Euclide rassemble la
  géométrie de son temps en treize livres. On y compte 465 propositions (une autre source
  lue le même jour dit « environ 467 » : le compte change un peu selon les éditions,
  parce que des copistes anciens ont retouché le texte).
    - La proposition 1 du livre I construit un triangle aux trois côtés égaux sur un
      segment donné : c'est la construction du DISPOSITIF.
    - La proposition 47 du livre I est le théorème de l'épisode M1 ; la 48, sa réciproque.

  EUCLIDE. On ne sait presque rien de lui, sinon qu'il a vécu à Alexandrie vers 300 avant
  notre ère.

  CE QUI N'EST PAS DANS CETTE TRANCHE : le surnom de la figure de la proposition 47
  (« la chaise de la mariée »), l'édition imprimée de 1482, la phrase de Proclus. Ces
  faits, relevés le 19 novembre 2026 par l'auteur du scénario (LIGNE-MESURE.md, 10.9),
  attendent la tranche suivante et n'ont pas été relus le 22.

  LE CERCLE AUX 31 RÉGIONS n'est pas une anecdote : c'est un calcul, vérifié par les tests
  (src/lib/regions.test.js). Aucun nom de mathématicien ne lui est attaché dans le jeu.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas (liste SOURCES), et non sur les pages entières.
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Alexandrie, en Égypte";
export const DATE = "vers 300 avant notre ère";

// Les sources des faits de cette tranche. La carte souvenir les affichera.
export const SOURCES = [
  {
    affirmation: "Les Éléments d'Euclide comptent treize livres ; ils ont été écrits à Alexandrie vers 300 avant notre ère.",
    source: "Wikiquote (en anglais), « Euclid's Elements » ; Wikipédia (en anglais), « Euclid's Elements »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les treize livres contiennent 465 propositions.",
    source: "R. Gardner, notes de cours d'après H. Eves, « Content of the Elements », East Tennessee State University",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La proposition I.1 construit un triangle équilatéral ; I.47 est le théorème de Pythagore ; I.48, sa réciproque.",
    source: "A. Kontorovich, notes de cours, université Rutgers (2024)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "On sait peu de chose d'Euclide, sinon qu'il a vécu à Alexandrie vers 300 avant notre ère.",
    source: "R. Fitzpatrick, « Euclid's Elements of Geometry », université du Texas à Austin",
    consulteLe: "22 novembre 2026"
  }
];
