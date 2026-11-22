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

/* ==============================================================================================
   DEUXIÈME PARTIE DE L'ÉPISODE (22 novembre 2026) : LA TROUVAILLE ET LA CARTE SOUVENIR
   ==============================================================================================
   Relu le 22 novembre 2026, par une recherche en ligne, sur des extraits de pages :
     - dans les pays de langue anglaise et en Allemagne, le « théorème de Thalès » dit qu'un
       angle inscrit dans un demi-cercle est droit (Wikipédia en anglais, MathWorld,
       H. K. Strick). En France, ce nom désigne la propriété des triangles de l'épisode ;
     - Hérodote, environ 150 ans après les faits, écrit que Thalès avait annoncé aux Ioniens
       une éclipse ; beaucoup d'historiens y reconnaissent l'éclipse de Soleil du 28 mai 585
       avant notre ère. On ne sait pas comment il l'aurait prévue ; certains doutent qu'il
       l'ait prévue.
   Les deux récits (Hiéronyme chez Diogène Laërce, Plutarque) ont été relus le même jour
   pour la première partie (voir SOURCES, plus haut).

   LA PASTILLE « proportion » vient du scénario (LIGNE-MESURE.md, section 11), relevée le
   19 novembre 2026 dans le Trésor de la langue française et le dictionnaire de
   l'Académie ; elle n'a pas été relue le 22.
*/

export const PASTILLES = [
  { terme: "Proportion", origine: "Du latin proportio, « rapport, analogie » ; de pro, « devant, selon », et portio, « part » : « selon la part ». Le sens « égalité de deux rapports » est déjà chez Oresme, vers 1370." }
];

// Les deux récits, côte à côte.
export const RECITS = [
  {
    titre: "Le récit d'Hiéronyme",
    date: "écrit environ trois siècles après Thalès, rapporté par Diogène Laërce",
    texte: "Thalès aurait mesuré la hauteur des pyramides par leur ombre, à l'heure où notre ombre est aussi longue que nous.",
    methode: "C'est ta première méthode : attendre le bon moment. Elle ne demande aucun calcul de rapport."
  },
  {
    titre: "Le récit de Plutarque",
    date: "écrit plus de six siècles après Thalès",
    texte: "Thalès aurait planté son bâton au bout de l'ombre de la pyramide, et montré que la pyramide est au bâton ce qu'une ombre est à l'autre.",
    methode: "C'est ta seconde méthode : à n'importe quelle heure. Elle demande une proportion."
  }
];

export const VRAI_OU_LEGENDE = {
  affirmation: "Thalès a mesuré la grande pyramide avec son ombre.",
  reponse: "inconnu",
  explication: "Le premier récit date de trois siècles après lui, le second de plus de six. Et le récit s'est enrichi en vieillissant : le plus ancien ne demande aucune proportion, le plus récent en demande une."
};

export const BONUS = {
  titre: "Bonus : un nom, deux théorèmes",
  texte: "En France, la propriété de cet épisode s'appelle le théorème de Thalès. En Allemagne et en Angleterre, le « théorème de Thalès » en est un autre : un triangle inscrit dans un demi-cercle a un angle droit.",
  suite: "Thalès est aussi l'homme d'une éclipse : selon Hérodote, il l'avait annoncée aux Ioniens. Beaucoup d'historiens y voient l'éclipse de Soleil du 28 mai 585 avant notre ère. On ne sait pas comment il l'aurait prévue."
};

export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "En anglais et en allemand, le « théorème de Thalès » est celui de l'angle inscrit dans un demi-cercle.",
    source: "Wikipédia (en anglais), « Thales's theorem » ; MathWorld, « Thales' Theorem » ; H. K. Strick, archive MacTutor",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Selon Hérodote, Thalès avait annoncé une éclipse aux Ioniens ; beaucoup d'historiens y voient celle du 28 mai 585 avant notre ère ; la façon dont il l'aurait prévue reste incertaine.",
    source: "Wikipédia (en anglais), « Eclipse of Thales »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "L'étymologie de « proportion ».",
    source: "Trésor de la langue française et dictionnaire de l'Académie (CNRTL), relevé du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
