/*
  ÉPISODE 7a — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 20 novembre 2026 (sources ouvertes, voir SOURCES) :
    - Herschel, Philosophical Transactions, vol. 90 (1800) : deux articles signés « Slough,
      near Windsor », lus le 27 mars et le 24 avril 1800. Thermomètres aux bulbes noircis
      (« their balls were blacked »). Le rouge chauffe environ trois fois et demie plus que le
      violet (« as 55 to 16 »). L'essai au-delà du rouge est DÉLIBÉRÉ : dès mars, il soupçonne
      que le maximum de chaleur est un peu au-delà du rouge ; en avril, il l'y cherche et l'y
      trouve (« the maximum of the heating power is vested among the invisible rays »).
    - Tyndall, 1859 (source secondaire, NASA Earth Observatory) ; Foote, 1856 (texte original).
  Pas d'image : aucune n'a été trouvée sous une licence compatible.
*/

export const PASTILLES = [
  {
    terme: "liaison",
    origine:
      "De « lier ». Son premier emploi connu, vers 1260, est un mot de maçon, dans l'album de " +
      "Villard de Honnecourt : la liaison, c'est ce qui assemble les pierres d'un pilier. La " +
      "liaison chimique assemble des atomes."
  },
  {
    terme: "molécule",
    origine:
      "Formé en 1674 sur le latin « moles », la masse, sur le modèle de « corpuscule » : une " +
      "« petite masse »."
  },
  {
    terme: "spectre",
    origine:
      "Du latin « spectrum », de « specere », regarder : d'abord une apparition, un fantôme " +
      "(en français dès 1524). En 1672, Newton appelle « spectrum » l'image colorée et allongée " +
      "que donne un prisme ; le français suit en 1720, dans la traduction de son Optique. Le " +
      "même mot veut dire fantôme et arc-en-ciel de laboratoire."
  },
  {
    terme: "infrarouge",
    origine:
      "« Infra », au-dessous, et rouge. Le mot apparaît en 1873, chez le physicien Edmond " +
      "Becquerel. Herschel avait posé son thermomètre au-delà du rouge, sur la table ; « en " +
      "dessous » veut dire ici en dessous en fréquence : cette lumière vibre moins vite que la rouge."
  },
  {
    terme: "nombre d'onde (comment l'écrivent les chimistes)",
    origine:
      "Sur les spectres du lycée, on ne lit pas 3,465 µm mais 2886 cm⁻¹ : le nombre de " +
      "longueurs d'onde dans un centimètre, 1 cm divisé par 3,465 µm. Même lumière, autre façon de la compter."
  }
];

export const HERSCHEL = {
  texte:
    "1800, à Slough, près de Windsor. William Herschel, l'astronome qui a découvert la planète " +
    "Uranus, fait passer la lumière du Soleil dans un prisme et pose des thermomètres aux bulbes " +
    "noircis dans chaque couleur. Le rouge chauffe environ trois fois et demie plus que le " +
    "violet. Herschel soupçonne alors que la chaleur continue au-delà du rouge, là où l'on ne " +
    "voit plus rien. Il y place un thermomètre pour le vérifier : il monte encore. Il l'écrit " +
    "en avril 1800 : le plus grand pouvoir de chauffer est logé parmi les rayons invisibles.",
  aRefaire:
    "Un prisme, trois thermomètres aux bulbes peints en noir, une boîte en carton au soleil, à " +
    "deux. Un thermomètre dans le bleu, un dans le jaune, un juste après le rouge, là où l'on ne " +
    "voit rien. Attends quelques minutes. Ne regarde jamais le Soleil, ni à travers le prisme."
};

export const TYNDALL = {
  affirmation: "L'azote et l'oxygène, qui font presque tout l'air, arrêtent la lumière infrarouge.",
  reponse: "legende",
  explication:
    "C'est une légende. En 1859, à Londres, John Tyndall montre que l'oxygène, l'azote et " +
    "l'hydrogène laissent passer presque toute la chaleur rayonnante, alors que la vapeur d'eau " +
    "et le gaz carbonique l'arrêtent. La lumière ne pousse une molécule que si sa vibration fait " +
    "bouger des charges séparées : dans l'azote ou l'oxygène, faits de deux atomes identiques, " +
    "jamais ; dans le gaz carbonique, oui, quand il plie ou s'étire de travers. Ce sont donc " +
    "quelques gaz rares dans l'air qui arrêtent l'infrarouge. Trois ans plus tôt, " +
    "en 1856, l'Américaine Eunice Foote avait montré qu'au soleil, le gaz carbonique et l'air " +
    "humide s'échauffent davantage que l'air sec. C'est une porte vers le climat.",
  commentaires: {
    vrai: "Non.",
    legende: "Légende, en effet.",
    presque: "Pas même presque."
  }
};

export const SOURCES = [
  {
    affirmation: "Herschel, 1800 : Slough, thermomètres noircis, rapport 55 à 16, essai délibéré au-delà du rouge, conclusion sur les rayons invisibles.",
    source: "W. Herschel, Philosophical Transactions, vol. 90 (1800), « Investigation of the Powers of the Prismatic Colours to Heat and Illuminate Objects » (lu le 27 mars) et « Experiments on the Refrangibility of the Invisible Rays of the Sun » (lu le 24 avril), texte numérisé (corpus OCR des Philosophical Transactions, J. Clifford)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "L'expérience à refaire chez soi.",
    source: "Caltech/IPAC, « The Herschel experiment »",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Tyndall, 1859 : l'oxygène, l'azote et l'hydrogène presque transparents, la vapeur d'eau et le gaz carbonique absorbants.",
    source: "NASA Earth Observatory, « John Tyndall » (source secondaire)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Eunice Foote, 1856 : au soleil, le gaz carbonique et l'air humide s'échauffent davantage.",
    source: "E. Foote, « Circumstances affecting the heat of the sun's rays », American Journal of Science, vol. 22 (1856), p. 382-383, texte numérisé sur archive.org",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La raie de H–Cl à 2886 cm⁻¹ (3,465 µm) ; la vitesse de la lumière.",
    source: "NIST Chemistry WebBook, constantes de HCl (Huber et Herzberg, 1979), fondamentale calculée à partir de ωe et ωe xe",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les pastilles liaison (1260), molécule (1674), spectre (1524 ; Newton 1672 ; 1720), infrarouge (1873).",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie ; Newton, lettre du 6 février 1671/72, Philosophical Transactions",
    consulteLe: "20 novembre 2026"
  }
];
