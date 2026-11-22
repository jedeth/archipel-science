/*
  ÉPISODE M2 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  LA PYRAMIDE. La grande pyramide de Gizeh, en Égypte, a été bâtie vers 2600 avant notre
  ère. À l'origine, elle mesurait 146,6 m de haut (280 coudées) ; elle est restée la plus
  haute construction humaine pendant plus de 3 800 ans. Elle a perdu depuis la plus
  grande partie de son revêtement lisse, et mesure aujourd'hui 138,5 m.

  LE CÔTÉ DE LA BASE. Le scénario (LIGNE-MESURE.md, 4.1 et 10.8) prend 230,3 m, d'où la
  demi-base de 115,15 m. La page Wikipédia lue le 22 novembre 2026 écrit 230,33 m
  (440 coudées). Le jeu garde 230,3 m : l'écart est de 3 cm sur 230 m. À VALIDER par Jérôme.

  THALÈS. Thalès de Milet a vécu vers 624–547 avant notre ère. Deux récits anciens disent
  qu'il a mesuré la hauteur des pyramides par leur ombre :
    - Diogène Laërce (IIIe siècle de notre ère), qui cite Hiéronyme de Rhodes (IIIe siècle
      avant) : Thalès aurait pris la mesure à l'heure où notre ombre est aussi longue que
      nous. C'est la PREMIÈRE MÉTHODE de l'épisode ;
    - Plutarque (vers 100 de notre ère), « Le Banquet des sept sages » : Thalès aurait
      planté un bâton au bout de l'ombre de la pyramide, et comparé les deux ombres.
      C'est la SECONDE MÉTHODE.

  CE QU'ON NE SAIT PAS : si Thalès l'a vraiment fait. Le premier témoin écrit environ
  trois siècles après lui. L'accroche dit donc « on raconte que », et le bloc « ce qu'on
  admet » le précise. Les deux récits, côte à côte, sont pour la carte souvenir, dans une
  tranche suivante.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas (liste SOURCES), et non sur les pages entières. Les
  mêmes faits avaient été relevés le 19 novembre 2026 par l'auteur du scénario
  (LIGNE-MESURE.md, sections 4.4 et 10.8).
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Gizeh, en Égypte";
export const DATE = "vers 600 avant notre ère";

// Les sources des faits de cette tranche. La carte souvenir les affichera.
export const SOURCES = [
  {
    affirmation: "La grande pyramide mesurait à l'origine 146,6 m de haut ; elle en mesure 138,5 aujourd'hui. Elle a été bâtie vers 2600 avant notre ère, et elle est restée la plus haute construction humaine pendant plus de 3 800 ans.",
    source: "Wikipédia (en anglais), « Great Pyramid of Giza »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le côté de la base mesure 230,3 m dans le jeu ; la source écrit 230,33 m.",
    source: "Wikipédia (en anglais), « Great Pyramid of Giza » ; LIGNE-MESURE.md, section 10.8",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Hiéronyme dit que Thalès a mesuré la hauteur des pyramides par leur ombre, à l'heure où notre ombre est aussi longue que nous.",
    source: "Diogène Laërce, « Vies des philosophes illustres », livre I, traduction anglaise de R. D. Hicks (site de B. Thayer, université de Chicago)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Plutarque raconte la même mesure avec un bâton planté au bout de l'ombre ; Hiéronyme de Rhodes, au IIIe siècle avant notre ère, est la source la plus ancienne du récit.",
    source: "M. Molinsky, « Some Original Sources for Modern Tales of Thales », Mathematical Association of America",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Thalès de Milet a vécu vers 624–547 avant notre ère.",
    source: "H. K. Strick, « Thales of Miletus », archive MacTutor, université de St Andrews",
    consulteLe: "22 novembre 2026"
  }
];
