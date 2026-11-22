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

  SECONDE PARTIE (22 novembre 2026, à la fin de ce fichier) : les pastilles, la carte
  souvenir, la méthode des deux cordes. Chaque fait a été relu le 22 sur les extraits d'une
  recherche en ligne ; les sources sont dans la liste SOURCES_DE_LA_CARTE.
    - LES ÉLÉMENTS IMPRIMÉS : Erhard Ratdolt, à Venise, en mai 1482. C'est la première
      édition imprimée, et l'un des premiers livres imprimés à porter des figures de
      géométrie (plus de quatre cents). Plus de mille éditions ont suivi.
    - LES SURNOMS DE LA FIGURE de la proposition 47 : « chaise de la mariée », « moulin à
      vent », « queue du paon ».
    - « PAS DE VOIE ROYALE » : Proclus (Ve siècle de notre ère) raconte que le roi Ptolémée
      demanda à Euclide un chemin plus court, et reçut cette réponse. Stobée raconte la même
      chose d'Alexandre et de Ménechme. Une source lue dit de Proclus qu'il écrit « plus de
      six siècles » après Euclide ; le scénario disait sept. Le jeu écrit « plus de six ».
    - LE BŒUF DE THALÈS : Diogène Laërce (I, 24-25) cite Pamphila ; il ajoute que d'autres
      racontent l'histoire de Pythagore.
    - LES DEUX CORDES : méthode décrite par Paulus Gerdes pour le Mozambique.

  CE QUI N'EST PAS DANS L'ÉPISODE : la phrase de Proclus sur l'auteur des Éléments
  (LIGNE-MESURE.md, 5.1, étape 10), relevée le 19 novembre et non relue le 22 ; la méthode
  des Kwakiutl (étape 8), non relue non plus ; les « six systèmes » (5.4).

  LES CINQ DEMANDES D'EUCLIDE (donnees.js, ADMIS_DE_LA_PREUVE) sont dites en mots simples.
  La cinquième y est donnée sous sa forme moderne (une seule parallèle par un point), qui
  n'est pas la phrase d'Euclide mais lui est équivalente. C'est un savoir de cours, non relu
  sur une source le 22 : À VALIDER par Jérôme.

  LA PORTE : le scénario écrit « cent ans avant lui, Ménechme coupait des cônes ». Les
  dates lues le 22 (Ménechme, vers 380-320 avant notre ère ; Euclide, vers 300) donnent
  plutôt un demi-siècle. Le jeu écrit « quelques dizaines d'années avant lui ».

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


// ============================================================================================
// SECONDE PARTIE (22 novembre 2026) : la trouvaille, la carte souvenir, le défi
// ============================================================================================

// Les pastilles : d'où viennent les mots de la trouvaille. Étymologies relevées le
// 19 novembre 2026 dans le Trésor de la langue française et le dictionnaire de l'Académie
// (LIGNE-MESURE.md, section 11).
export const PASTILLES = [
  { terme: "Théorème", origine: "Du grec theôrêma, « ce qu'on peut contempler, objet d'étude » ; de theôrein, « observer, contempler ». Un théorème se regarde avant de se prouver." },
  { terme: "Démonstration", origine: "Du latin demonstratio, « action de montrer, description ». Le mot est en français depuis le XIIIe siècle." },
  { terme: "Axiome", origine: "Du grec axiôma, « ce qui paraît juste », puis « principe évident de lui-même ». En français depuis 1547." }
];

// La carte du livre.
export const ELEMENTS = {
  titre: "Les Éléments, d'Euclide",
  texte: "Treize livres, écrits à Alexandrie vers 300 avant notre ère. Chaque résultat y est prouvé à partir de ceux qui le précèdent, jusqu'aux cinq demandes du début.",
  imprime: "En mai 1482, à Venise, Erhard Ratdolt en tire la première édition imprimée : l'un des premiers livres imprimés qui portent des figures de géométrie, plus de quatre cents. Plus de mille éditions ont suivi.",
  surnoms: "La figure de la proposition 47, celle de tes trois gestes, a reçu des surnoms : « la chaise de la mariée », « le moulin à vent », « la queue du paon »."
};

// Les cartes « vrai ou légende ? ».
//   reponse : "vrai" ou "legende" ;  verdict : les premiers mots de la réponse du jeu.
export const VRAI_OU_LEGENDE = [
  {
    id: "voie",
    affirmation: "Le roi Ptolémée demanda un chemin plus court pour apprendre la géométrie. Euclide répondit : il n'y a pas de voie royale vers la géométrie.",
    reponse: "legende",
    verdict: "Légende probable.",
    explication: "Proclus le raconte plus de six siècles après Euclide. Et un autre auteur, Stobée, prête presque la même réponse à un autre géomètre, Ménechme, devant un autre roi, Alexandre."
  },
  {
    id: "inconnu",
    affirmation: "On ne sait presque rien de la vie d'Euclide.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "On sait qu'il a vécu à Alexandrie vers 300 avant notre ère, et guère plus. Son livre a connu plus de mille éditions ; son auteur reste presque inconnu."
  }
];

export const BONUS = {
  titre: "Bonus : un bœuf pour deux théorèmes",
  texte: "Selon Pamphila, que cite Diogène Laërce, Thalès aurait sacrifié un bœuf après avoir, le premier, inscrit un triangle à angle droit dans un cercle : c'est la figure de ton défi.",
  suite: "Diogène Laërce ajoute que d'autres racontent cette histoire de Pythagore. La même légende sert donc pour deux hommes et pour deux théorèmes."
};

// La méthode des deux cordes, pour le défi « chez soi ».
export const METHODE_DES_DEUX_CORDES = {
  titre: "Deux cordes pour un rectangle",
  texte: "Au Mozambique, selon Paulus Gerdes, qui a étudié la géométrie des bâtisseurs, on trace le rectangle d'une maison avec deux cordes de même longueur, nouées en leur milieu. Un bâton tient un bout de chaque corde : c'est un côté. On tend les cordes, et leurs deux autres bouts donnent les deux autres coins.",
  raison: "Pourquoi ça marche : les quatre bouts sont à la même distance du nœud. Ils sont donc sur un même cercle, dont chaque corde est un diamètre. C'est ton demi-cercle, deux fois."
};

// Les sources de la seconde partie.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "La première édition imprimée des Éléments sort à Venise en mai 1482, chez Erhard Ratdolt ; elle porte les premières figures de géométrie imprimées, plus de quatre cents.",
    source: "F. Swetz, « Mathematical Treasure: Ratdolt's Euclid's Elements », MAA Convergence ; St John's College, Cambridge, notice de l'édition de 1482",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les Éléments ont connu plus de mille éditions.",
    source: "J. Norman, HistoryofInformation.com, « Editio Princeps of Euclid's Elements »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La figure de la proposition I.47 est surnommée « chaise de la mariée », « moulin à vent », « queue du paon ».",
    source: "Wikipédia (en anglais), « Bride's Chair » ; MathWorld, « Windmill »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Pas de voie royale vers la géométrie » : Proclus le raconte d'Euclide et de Ptolémée, Stobée d'Alexandre et de Ménechme ; Proclus écrit plus de six siècles après Euclide.",
    source: "T. L. Heath, notes aux Éléments (bibliothèque Perseus) ; I. Bulmer-Thomas, « Euclid », Dictionary of Scientific Biography (copie de l'archive MacTutor)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Selon Pamphila, Thalès sacrifia un bœuf après avoir inscrit un triangle rectangle dans un cercle ; d'autres racontent cette histoire de Pythagore.",
    source: "Diogène Laërce, Vies, I, 24-25, traduction anglaise de R. D. Hicks (site LacusCurtius, université de Chicago)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Au Mozambique, on trace un rectangle avec deux cordes de même longueur nouées en leur milieu et un bâton.",
    source: "J. Beery, « Sticks, Stones, and Rope Activity », université de Redlands, d'après P. Gerdes (pages 94-95)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Ménechme, élève d'Eudoxe, a étudié des paraboles et une hyperbole, quelques dizaines d'années avant Euclide.",
    source: "T. L. Heath, A History of Greek Mathematics, tome I, « From Thales to Euclid » (extrait lu en ligne) ; Proclus, résumé de l'histoire de la géométrie (archive MacTutor)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les étymologies de « théorème », « démonstration » et « axiome ».",
    source: "Trésor de la langue française et dictionnaire de l'Académie (CNRTL), relevé du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
